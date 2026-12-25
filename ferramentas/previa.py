# /// script
# requires-python = "==3.13.*"
# dependencies = ["bpy==5.3.1", "pillow>=11"]
# ///
"""Renderiza um .glb ou .blend em 4 ângulos, numa imagem só, para conferir o modelo.

Uso: uv run --script ferramentas/previa.py modelo.glb previa.png
"""
import math
import sys
import tempfile
from pathlib import Path

import bpy
from mathutils import Vector
from PIL import Image

LADO = 384


def main(modelo, saida):
    if modelo.suffix == ".blend":
        bpy.ops.wm.open_mainfile(filepath=str(modelo.resolve()))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(modelo.resolve()))
    cena = bpy.context.scene
    malhas = [o for o in cena.objects if o.type == "MESH" and not o.hide_render]
    if not malhas:
        raise SystemExit("O arquivo não tem nenhuma malha visível.")
    bpy.context.view_layer.update()
    cantos = [o.matrix_world @ Vector(c) for o in malhas for c in o.bound_box]
    lo = Vector(min(c[i] for c in cantos) for i in range(3))
    hi = Vector(max(c[i] for c in cantos) for i in range(3))
    centro, raio = (lo + hi) / 2, max((hi - lo).length / 2, 1e-4)

    for o in [o for o in cena.objects if o.type in {"LIGHT", "CAMERA"}]:
        bpy.data.objects.remove(o)
    mundo = bpy.data.worlds.new("previa")
    mundo.use_nodes = True
    mundo.node_tree.nodes["Background"].inputs[0].default_value = (0.8, 0.85, 0.95, 1)
    mundo.node_tree.nodes["Background"].inputs[1].default_value = 1.0
    cena.world = mundo

    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sol = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
    sol.data.energy = 3
    for o in (cam, sol):
        cena.collection.objects.link(o)
    cam.data.angle = math.radians(35)
    dist = raio / math.sin(cam.data.angle / 2) * 0.85
    cam.data.clip_start, cam.data.clip_end = dist / 100, dist * 10
    cena.camera = cam

    r = cena.render
    r.engine = "CYCLES"
    cena.cycles.device, cena.cycles.samples, cena.cycles.use_denoising = "CPU", 16, True
    r.resolution_x = r.resolution_y = LADO
    r.resolution_percentage = 100
    cena.view_settings.view_transform = "Standard"

    folha = Image.new("RGB", (LADO * 4, LADO))
    with tempfile.TemporaryDirectory() as tmp:
        for i, giro in enumerate((0, 45, 180, 270)):  # frente, 3/4, costas, lado
            a = math.radians(giro - 90)
            direcao = Vector((math.cos(a), math.sin(a), 0.45)).normalized()
            cam.location = centro + direcao * dist
            cam.rotation_euler = (-direcao).to_track_quat("-Z", "Y").to_euler()
            sol.rotation_euler = (math.radians(50), 0, a + math.radians(60))
            r.filepath = f"{tmp}/{i}.png"
            bpy.ops.render.render(write_still=True)
            folha.paste(Image.open(r.filepath).convert("RGB"), (LADO * i, 0))
    saida.parent.mkdir(parents=True, exist_ok=True)
    folha.save(saida)
    tris = sum(len(p.vertices) - 2 for o in malhas for p in o.data.polygons)
    print(f"prévia salva em {saida}: {tris} triângulos, tamanho {tuple(round(v, 2) for v in hi - lo)} (x, y, z)")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
