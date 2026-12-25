# /// script
# requires-python = "==3.13.*"
# dependencies = [
#   "bpy==5.3.1",
#   "onnxruntime==1.32.0",
#   "scikit-image==0.26.0",
#   "pillow>=11",
#   "huggingface-hub==2.8.0",
# ]
# ///
"""Transforma a imagem de um objeto em um modelo 3D com textura (.glb).

Roda na CPU, sem conta e sem créditos:
  1. BiRefNet lite (MIT) recorta o objeto do fundo
  2. TripoSR (MIT) reconstrói o volume
  3. Blender simplifica a malha, abre as UVs e exporta o GLB

Uso: uv run --script ferramentas/imagem_para_3d.py entrada.png saida.glb
"""
import argparse
import os
import sys
import time
from pathlib import Path

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")

import bpy
import numpy as np
import onnxruntime as ort
from huggingface_hub import hf_hub_download
from PIL import Image
from scipy import ndimage
from skimage.measure import marching_cubes

# Revisões fixas: o mesmo código baixa sempre os mesmos arquivos.
TRIPOSR = ("fernandotonon/QtMeshEditor-triposr-onnx", "01b2f1add36601f964a89fd8a3159919ced4aa40")
BIREFNET = ("onnx-community/BiRefNet_lite-ONNX", "de15b22ba131738a16dff04aab8bdf8dc32e3ac1")

RAIO = 0.87
LIMIAR = 25.0
BLOCO = 262_144


def log(msg):
    print(f"[{time.perf_counter() - INICIO:5.1f}s] {msg}", file=sys.stderr, flush=True)


def sessao(repo, arquivo):
    caminho = hf_hub_download(repo[0], arquivo, revision=repo[1])
    return ort.InferenceSession(caminho, providers=["CPUExecutionProvider"])


def recortar(img):
    """Máscara do objeto (0 a 1), no tamanho da imagem original."""
    if img.mode == "RGBA" and np.asarray(img)[..., 3].min() < 250:
        return np.asarray(img)[..., 3].astype(np.float32) / 255
    s = sessao(BIREFNET, "onnx/model.onnx")
    x = np.asarray(img.convert("RGB").resize((1024, 1024), Image.BILINEAR), np.float32) / 255
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    saida = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None].astype(np.float32)})[-1]
    m = np.squeeze(saida)
    if m.min() < 0 or m.max() > 1:
        m = 1 / (1 + np.exp(-m))
    m = Image.fromarray((m * 255).astype(np.uint8)).resize(img.size, Image.BILINEAR)
    return np.asarray(m, np.float32) / 255


def enquadrar(img, mascara):
    """Objeto centralizado, ocupando 85% de um quadro 512x512 com fundo cinza."""
    ys, xs = np.where(mascara > 0.5)
    if len(xs) < 100:
        raise SystemExit("Não encontrei um objeto na imagem. Use um objeto único em fundo liso.")
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    rgb = np.asarray(img.convert("RGB"), np.float32) / 255
    a = mascara[y0:y1, x0:x1, None]
    recorte = rgb[y0:y1, x0:x1] * a + 0.5 * (1 - a)
    lado = int(round(max(recorte.shape[:2]) / 0.85))
    quadro = np.full((lado, lado, 3), 0.5, np.float32)
    oy, ox = (lado - recorte.shape[0]) // 2, (lado - recorte.shape[1]) // 2
    quadro[oy:oy + recorte.shape[0], ox:ox + recorte.shape[1]] = recorte
    im = Image.fromarray((quadro * 255).round().astype(np.uint8)).resize((512, 512), Image.LANCZOS)
    return np.asarray(im, np.float32).transpose(2, 0, 1)[None] / 255


class Campo:
    """Densidade e cor em qualquer ponto do volume reconstruído."""

    def __init__(self, codigos):
        self.codigos = codigos
        self.s = sessao(TRIPOSR, "triposr_decoder.onnx")
        self.saidas = [o.name for o in self.s.get_outputs()]

    def __call__(self, pontos, qual):
        partes = []
        for i in range(0, len(pontos), BLOCO):
            p = pontos[i:i + BLOCO].astype(np.float32)[None]
            partes.append(self.s.run([qual], {"scene_codes": self.codigos, "points": p})[0][0])
        return np.concatenate(partes)


def extrair_malha(campo, res):
    """Marching cubes; só calcula em alta resolução perto da superfície."""
    fator = 4
    n = res // fator
    eixo = np.linspace(-RAIO, RAIO, n)
    grade = np.stack(np.meshgrid(eixo, eixo, eixo, indexing="ij"), -1).reshape(-1, 3)
    grosso = campo(grade, "density").reshape(n, n, n)
    dentro = grosso > LIMIAR
    borda = ndimage.binary_dilation(dentro, iterations=2) & ~ndimage.binary_erosion(dentro, iterations=2)

    eixo_f = np.linspace(-RAIO, RAIO, res)
    perto = np.rint(np.linspace(0, n - 1, res)).astype(int)
    ix = np.ix_(perto, perto, perto)
    fino = grosso[ix].copy()
    idx = np.argwhere(borda[ix])
    if not len(idx):
        raise SystemExit("A reconstrução saiu vazia. Tente outra imagem.")
    fino[tuple(idx.T)] = campo(eixo_f[idx], "density")[:, 0]
    fino = np.pad(fino, 1, constant_values=0)
    v, f, _, _ = marching_cubes(fino, LIMIAR)
    return (v - 1) / (res - 1) * 2 * RAIO - RAIO, f


def malha_blender(v, f, triangulos):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    me = bpy.data.meshes.new("modelo")
    me.from_pydata(v.tolist(), [], f.tolist())
    ob = bpy.data.objects.new("modelo", me)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.separate(type="LOOSE")
    bpy.ops.object.mode_set(mode="OBJECT")
    partes = sorted(bpy.context.selected_objects, key=lambda o: -len(o.data.vertices))
    maior = len(partes[0].data.vertices)
    for p in partes[1:]:  # migalhas soltas da reconstrução
        if len(p.data.vertices) < 0.02 * maior:
            bpy.data.objects.remove(p)
    ob = partes[0]
    bpy.ops.object.select_all(action="DESELECT")
    for p in bpy.context.collection.objects:
        p.select_set(True)
    bpy.context.view_layer.objects.active = ob
    if len(bpy.context.selected_objects) > 1:
        bpy.ops.object.join()

    suave = ob.modifiers.new("suave", "SMOOTH")
    suave.factor, suave.iterations = 0.5, 3
    dec = ob.modifiers.new("reduz", "DECIMATE")
    dec.ratio = min(1.0, triangulos / max(1, len(ob.data.polygons)))
    dec.use_collapse_triangulate = True
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    return ob


def abrir_uv(limite):
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=limite, island_margin=0.004)
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(rotate=True, margin_method="FRACTION", margin=0.004, shape_method="CONCAVE")
    bpy.ops.object.mode_set(mode="OBJECT")


def pontos_da_textura(me, lado):
    """Ponto 3D de cada pixel da textura e quantos pixels são disputados por duas partes."""
    vs = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", vs)
    uv = np.empty(len(me.loops) * 2, np.float32)
    me.uv_layers.active.data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 3, 2) * lado - 0.5
    li = np.empty(len(me.loops), np.int32)
    me.loops.foreach_get("vertex_index", li)
    tri = vs.reshape(-1, 3)[li.reshape(-1, 3)]

    pos = np.zeros((lado, lado, 3), np.float32)
    cheio = np.zeros((lado, lado), bool)
    conflitos = 0
    for (a, b, c), p in zip(uv, tri):
        det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(det) < 1e-9:
            continue
        lo = np.clip(np.floor(np.minimum(np.minimum(a, b), c)).astype(int), 0, lado - 1)
        hi = np.clip(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int), 0, lado - 1)
        yy, xx = np.mgrid[lo[1]:hi[1] + 1, lo[0]:hi[0] + 1]
        w1 = ((xx - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (yy - a[1])) / det
        w2 = ((b[0] - a[0]) * (yy - a[1]) - (xx - a[0]) * (b[1] - a[1])) / det
        ok = (w1 >= -0.01) & (w2 >= -0.01) & (w1 + w2 <= 1.01)
        w1, w2, yy, xx = w1[ok], w2[ok], yy[ok], xx[ok]
        novo = p[0] + w1[:, None] * (p[1] - p[0]) + w2[:, None] * (p[2] - p[0])
        longe = np.linalg.norm(pos[yy, xx] - novo, axis=1) > 0.03
        conflitos += int((cheio[yy, xx] & longe).sum())
        pos[yy, xx] = novo
        cheio[yy, xx] = True
    return pos, cheio, conflitos


def pintar(ob, campo, lado):
    """Textura: consulta a cor do volume no ponto 3D de cada pixel da UV."""
    me = ob.data
    for limite in (0.95, 0.8, 0.5):  # ângulo menor separa partes que se sobrepõem
        abrir_uv(limite)
        pos, cheio, conflitos = pontos_da_textura(me, lado)
        if conflitos < 20:
            break
    log(f"UV aberta com limite {limite}: {conflitos} pixels em conflito, {100 * cheio.mean():.0f}% da textura em uso")

    tex = np.zeros((lado, lado, 3), np.float32)
    tex[cheio] = np.clip(campo(pos[cheio], "color"), 0, 1)
    iy, ix = ndimage.distance_transform_edt(~cheio, return_distances=False, return_indices=True)
    tex = tex[iy, ix]  # sangra a cor para fora das ilhas e evita costuras

    img = bpy.data.images.new("cor", lado, lado, alpha=False)
    img.pixels.foreach_set(np.dstack([tex, np.ones((lado, lado), np.float32)]).ravel())
    img.pack()
    mat = bpy.data.materials.new("modelo")
    mat.use_nodes = True
    nos = mat.node_tree
    bsdf = nos.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.85
    no = nos.nodes.new("ShaderNodeTexImage")
    no.image = img
    nos.links.new(no.outputs["Color"], bsdf.inputs["Base Color"])
    me.materials.clear()
    me.materials.append(mat)


def girar(vs, eixo, graus):
    c, s = np.cos(np.radians(graus)), np.sin(np.radians(graus))
    m = {"x": [[1, 0, 0], [0, c, -s], [0, s, c]], "z": [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[eixo]
    return vs @ np.array(m).T


def achar_inclinacao(vs, faces):
    """A imagem costuma ser vista de cima e o modelo sai tombado para a frente.
    Procura o ângulo em que mais área da malha vira uma base plana."""
    angulos = np.arange(-10, 61)
    base = []
    for g in angulos:
        t = girar(vs, "x", -g)[faces]
        n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
        area = np.linalg.norm(n, axis=1)
        base.append(area[n[:, 2] < -0.985 * area].sum() / area.sum())
    base = np.array(base)
    i = int(base.argmax())
    # Sem base plana clara (personagem, bicho, bola) é melhor não mexer.
    return float(angulos[i]) if base[i] > 0.05 and base[i] > 2 * np.median(base) else 0.0


def assentar(ob, altura, inclinacao, giro):
    """De frente (-Y no Blender, +Z no jogo), nivelado, base no chão e na altura pedida."""
    me = ob.data
    vs = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", vs)
    vs = girar(vs.reshape(-1, 3), "z", -90)
    faces = np.empty(len(me.loops), np.int32)
    me.loops.foreach_get("vertex_index", faces)
    if inclinacao is None:
        inclinacao = achar_inclinacao(vs, faces.reshape(-1, 3))
        log(f"inclinação corrigida: {inclinacao:.0f} graus")
    vs = girar(girar(vs, "x", -inclinacao), "z", giro)
    lo, hi = vs.min(0), vs.max(0)
    vs = (vs - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]) * (altura / (hi[2] - lo[2]))
    me.vertices.foreach_set("co", vs.astype(np.float32).ravel())
    me.update()
    bpy.ops.object.shade_smooth_by_angle(angle=0.7)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("imagem", type=Path)
    a.add_argument("saida", type=Path)
    a.add_argument("--triangulos", type=int, default=4000)
    a.add_argument("--textura", type=int, default=1024)
    a.add_argument("--altura", type=float, default=1.0, help="altura final em metros")
    a.add_argument("--resolucao", type=int, default=256)
    a.add_argument("--inclinacao", type=float, default=None, help="graus; sem isso, detecta pela base")
    a.add_argument("--giro", type=float, default=0.0, help="gira em torno do eixo vertical, em graus")
    o = a.parse_args()

    img = Image.open(o.imagem)
    mascara = recortar(img)
    log("fundo removido")
    entrada = enquadrar(img, mascara)
    enc = sessao(TRIPOSR, "triposr_encoder.onnx")
    codigos = enc.run(None, {enc.get_inputs()[0].name: entrada})[0]
    del enc
    log("volume reconstruído")
    campo = Campo(codigos)
    v, f = extrair_malha(campo, o.resolucao)
    log(f"malha bruta: {len(f)} triângulos")
    ob = malha_blender(v, f, o.triangulos)
    pintar(ob, campo, o.textura)
    log(f"malha final: {len(ob.data.polygons)} triângulos, textura {o.textura}px")
    assentar(ob, o.altura, o.inclinacao, o.giro)
    o.saida.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(o.saida.resolve()), export_format="GLB", use_selection=True)
    log(f"salvo em {o.saida} ({o.saida.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    INICIO = time.perf_counter()
    main()
