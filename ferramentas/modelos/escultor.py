"""Escultura por campos de distancia: formas que se fundem como argila e depois viram malha.

Um campo e uma funcao que recebe pontos (N,3) e devolve a distancia ate a superficie
(negativa por dentro). Frente = -Y, alto = +Z, como no resto dos modelos.
"""
import math

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from skimage.measure import marching_cubes

A = lambda v: np.asarray(v, dtype=np.float32)


# ------------------------------------------------------------------ formas
def rot(x=0, y=0, z=0):
    x, y, z = (math.radians(a) for a in (x, y, z))
    rx = A([[1, 0, 0], [0, math.cos(x), -math.sin(x)], [0, math.sin(x), math.cos(x)]])
    ry = A([[math.cos(y), 0, math.sin(y)], [0, 1, 0], [-math.sin(y), 0, math.cos(y)]])
    rz = A([[math.cos(z), -math.sin(z), 0], [math.sin(z), math.cos(z), 0], [0, 0, 1]])
    return rz @ ry @ rx


def elipse(c, r, giro=None):
    c, r = A(c), A(r if hasattr(r, "__len__") else (r, r, r))
    def f(p):
        q = p - c
        if giro is not None:
            q = q @ giro
        k0 = np.linalg.norm(q / r, axis=1)
        k1 = np.linalg.norm(q / (r * r), axis=1)
        return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
    return f


def capsula(a, b, r1, r2=None):
    a, b, r2 = A(a), A(b), r1 if r2 is None else r2
    d = b - a
    def f(p):
        t = np.clip((p - a) @ d / max(float(d @ d), 1e-12), 0, 1)
        return np.linalg.norm(p - a - t[:, None] * d, axis=1) - (r1 + (r2 - r1) * t)
    return f


def linha(pontos, raios, k=0.004):
    n = len(pontos)
    raios = raios if hasattr(raios, "__len__") else [raios] * n
    return junta(*[capsula(pontos[i], pontos[i + 1], raios[i], raios[i + 1]) for i in range(n - 1)], k=k)


def caixa(c, meio, canto=0.0, giro=None):
    c, meio = A(c), A(meio) - canto
    def f(p):
        q = p - c
        if giro is not None:
            q = q @ giro
        q = np.abs(q) - meio
        return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0) - canto
    return f


def plano(n, d):
    """Meio-espaco: negativo do lado para onde `n` NAO aponta."""
    n = A(n) / np.linalg.norm(n)
    return lambda p: p @ n - d


# ------------------------------------------------------------------ combinacoes
def _smin(a, b, k):
    if k <= 0:
        return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25


def junta(*fs, k=0.02):
    def f(p):
        d = fs[0](p)
        for g in fs[1:]:
            d = _smin(d, g(p), k)
        return d
    return f


def tira(f, *gs, k=0.01):
    def h(p):
        d = f(p)
        for g in gs:
            d = -_smin(-d, g(p), k)
        return d
    return h


def corta(f, g, k=0.004):
    return lambda p: -_smin(-f(p), -g(p), k)


def infla(f, r):
    return (lambda p: f(p) - r(p)) if callable(r) else (lambda p: f(p) - r)


def espelho(f):
    """Simetriza em X: basta modelar o lado +X."""
    def h(p):
        q = p.copy()
        q[:, 0] = np.abs(q[:, 0])
        return f(q)
    return h


# ------------------------------------------------------------------ ruido
def _h(i, j, k):
    n = (i * 374761393 + j * 668265263 + k * 2147483647) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0


def ruido(p, freq=1.0):
    q = p * freq
    b = np.floor(q)
    f = q - b
    b = b.astype(np.int64) + 100000
    u = f * f * (3 - 2 * f)
    r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = np.where(dx, u[:, 0], 1 - u[:, 0]) * np.where(dy, u[:, 1], 1 - u[:, 1]) * np.where(dz, u[:, 2], 1 - u[:, 2])
                r = r + w * _h(b[:, 0] + dx, b[:, 1] + dy, b[:, 2] + dz)
    return r


def suave(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ malha
def malhar(f, lo, hi, passo=0.004, tris=1500):
    lo, hi = A(lo), A(hi)
    n = np.ceil((hi - lo) / passo).astype(int) + 1
    eixos = [lo[i] + np.arange(n[i], dtype=np.float32) * passo for i in range(3)]
    vol = np.empty(n, dtype=np.float32)
    yz = np.stack(np.meshgrid(eixos[1], eixos[2], indexing="ij"), -1).reshape(-1, 2)
    p = np.empty((len(yz) * 8, 3), dtype=np.float32)
    for i in range(0, n[0], 8):
        m = min(8, n[0] - i)
        for j in range(m):
            p[j * len(yz):(j + 1) * len(yz), 0] = eixos[0][i + j]
            p[j * len(yz):(j + 1) * len(yz), 1:] = yz
        vol[i:i + m] = f(p[: m * len(yz)]).reshape(m, n[1], n[2])
    # Fecha o que encosta na borda da caixa.
    for ax in range(3):
        for lado in (0, -1):
            s = [slice(None)] * 3
            s[ax] = lado
            vol[tuple(s)] = np.maximum(vol[tuple(s)], passo * 0.5)
    if vol.min() >= 0:
        raise ValueError("forma vazia: confira a caixa")
    v, t, _, _ = marching_cubes(vol, 0.0, gradient_direction="ascent")
    v = v * passo + lo
    if len(t) > tris:
        me = bpy.data.meshes.new("dec")
        me.from_pydata(v.tolist(), [], t.tolist())
        ob = bpy.data.objects.new("dec", me)
        bpy.context.collection.objects.link(ob)
        mod = ob.modifiers.new("d", "DECIMATE")
        mod.ratio = tris / len(t)
        ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        ev.calc_loop_triangles()
        v = np.empty(len(ev.vertices) * 3, dtype=np.float32)
        ev.vertices.foreach_get("co", v)
        v = v.reshape(-1, 3)
        t = np.empty(len(ev.loop_triangles) * 3, dtype=np.int32)
        ev.loop_triangles.foreach_get("vertices", t)
        t = t.reshape(-1, 3)
        bpy.data.objects.remove(ob)
        bpy.data.meshes.remove(me)
    v = v.astype(np.float32)
    nrm = normal(f, v, passo * 0.6)
    v = v - np.clip(f(v), -passo, passo)[:, None] * nrm * 0.8
    nrm = normal(f, v, passo * 0.6)
    face = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (face * nrm[t[:, 0]]).sum() < 0:
        t = t[:, ::-1]
    return v, t, nrm


def normal(f, v, e=0.002):
    g = np.stack([f(v + A([e if i == j else 0 for j in range(3)])) - f(v - A([e if i == j else 0 for j in range(3)])) for i in range(3)], 1)
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)


def oclusao(f, v, n, alcance=0.05):
    o, peso = 0, 1.0
    for i in range(1, 6):
        h = alcance * i / 5
        o = o + (h - f(v + n * h)) * peso
        peso *= 0.75
    return np.clip(1 - 1.4 * o / alcance, 0.12, 1)


# ------------------------------------------------------------------ mechas de cabelo
def tubo(pontos, larg, esp, normais, lados=5, macio=0.0):
    """Mecha: tubo achatado ao longo de um caminho, com `normais` apontando para fora da cabeca."""
    P = A(pontos)
    n = len(P)
    T = np.gradient(P, axis=0)
    T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-9)
    N = A(normais)
    B = np.cross(T, N)
    B /= np.maximum(np.linalg.norm(B, axis=1, keepdims=True), 1e-9)
    N = np.cross(B, T)
    a = np.arange(lados) / lados * 2 * math.pi + math.pi / 2
    v = (P[:, None] + B[:, None] * (np.cos(a)[None, :, None] * A(larg)[:, None, None]) + N[:, None] * (np.sin(a)[None, :, None] * A(esp)[:, None, None]))
    nn = B[:, None] * (np.cos(a)[None, :, None] / A(larg)[:, None, None].clip(1e-4)) + N[:, None] * (np.sin(a)[None, :, None] / A(esp)[:, None, None].clip(1e-4))
    nn /= np.maximum(np.linalg.norm(nn, axis=2, keepdims=True), 1e-9)
    if macio:  # sombreia como parte da cabeleira, nao como canudo solto
        nn = nn * (1 - macio) + N[:, None] * macio
        nn /= np.maximum(np.linalg.norm(nn, axis=2, keepdims=True), 1e-9)
    t = []
    for i in range(n - 1):
        for j in range(lados):
            k = (j + 1) % lados
            x, y, z, w = i * lados + j, i * lados + k, (i + 1) * lados + j, (i + 1) * lados + k
            t += [(x, y, z), (y, w, z)]
    v, nn, t = v.reshape(-1, 3), nn.reshape(-1, 3), np.asarray(t)
    f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (f * (v - np.repeat(P, lados, 0))[t[:, 0]]).sum() < 0:
        t = t[:, ::-1]
    return v.astype(np.float32), t, nn.astype(np.float32), np.repeat(np.linspace(0, 1, n), lados)


# ------------------------------------------------------------------ peca
class Escultura:
    """Junta malhas de varios materiais num objeto. Mascara por vertice: (oclusao, rubor, barba)."""

    def __init__(self, nome):
        self.nome, self.v, self.t, self.n, self.m, self.c, self.base = nome, [], [], [], [], [], 0

    def malha(self, mat, v, t, n, ao=None, rubor=None, barba=None, esp=False):
        for lado in ((1, -1) if esp else (1,)):
            s = A([lado, 1, 1])
            c = np.stack([np.ones(len(v)) if x is None else np.broadcast_to(x, len(v)) for x in (ao, 0 if rubor is None else rubor, 0 if barba is None else barba)], 1)
            self.v.append(v * s)
            self.n.append(n * s)
            self.t.append((t if lado > 0 else t[:, ::-1]) + self.base)
            self.c.append(c)
            self.m += [mat] * len(t)
            self.base += len(v)
        return self

    def campo(self, mat, f, lo, hi, passo=0.004, tris=1500, alcance=0.05, pinta=None, esp=False):
        v, t, n = malhar(f, lo, hi, passo, tris)
        extra = pinta(v, n) if pinta else {}
        return self.malha(mat, v, t, n, ao=extra.pop("ao", 1) * oclusao(f, v, n, alcance), esp=esp, **extra)

    def finalizar(self):
        v, t, n, c = (np.concatenate(x) for x in (self.v, self.t, self.n, self.c))
        me = bpy.data.meshes.new(self.nome)
        me.from_pydata(v.tolist(), [], t.tolist())
        nomes = list(dict.fromkeys(self.m))
        for m in nomes:
            me.materials.append(material(m))
        me.polygons.foreach_set("material_index", [nomes.index(m) for m in self.m])
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        at = me.color_attributes.new("mascara", "FLOAT_COLOR", "POINT")
        at.data.foreach_set("color", np.concatenate([c, np.ones((len(c), 1))], 1).astype(np.float32).ravel())
        me.normals_split_custom_set_from_vertices(n.tolist())
        ob = bpy.data.objects.new(self.nome, me)
        bpy.context.collection.objects.link(ob)
        return ob


CORES = {}


def material(nome):
    m = bpy.data.materials.get(nome)
    if not m:
        m = bpy.data.materials.new(nome)
        m.use_nodes = True
        cor = CORES.get(nome, "#cccccc")
        rgb = [int(cor[j:j + 2], 16) / 255 for j in (1, 3, 5)]
        m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*[c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb], 1)
    return m


def oclusao_malha(ob, raios=22, alcance=0.6, chao=False):
    """Oclusao por raios, para pecas feitas com o kit de formas."""
    me = ob.data
    me.calc_loop_triangles()
    tri = [tuple(t.vertices) for t in me.loop_triangles]
    vs = [v.co.copy() for v in me.vertices]
    if chao:
        b = len(vs)
        vs += [Vector(c) for c in ((-50, -50, 0), (50, -50, 0), (50, 50, 0), (-50, 50, 0))]
        tri += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
    arv = BVHTree.FromPolygons(vs, tri)
    dirs = []
    for i in range(raios):
        z = 1 - (i + 0.5) / raios
        r, a = math.sqrt(1 - z * z), i * 2.399963
        dirs.append(Vector((r * math.cos(a), r * math.sin(a), z)))
    at = me.color_attributes.new("mascara", "FLOAT_COLOR", "POINT")
    dados = []
    for v in me.vertices:
        q = Vector((0, 0, 1)).rotation_difference(v.normal)
        bate = 0.0
        for d in dirs:
            h = arv.ray_cast(v.co + v.normal * 0.004, q @ d, alcance)
            if h[0] is not None:
                bate += 1 - (h[3] / alcance) * 0.6
        dados += [max(0.18, 1 - 1.05 * bate / raios), 0, 0, 1]
    at.data.foreach_set("color", dados)


def exportar(caminho):
    for o in bpy.data.objects:
        o.data.color_attributes.active_color_index = 0
        o.data.color_attributes.render_color_index = 0
    bpy.ops.export_scene.gltf(filepath=str(caminho), export_format="GLB", export_yup=True, export_texcoords=False, export_materials="EXPORT", export_vertex_color="ACTIVE", export_all_vertex_colors=False)
    print(f"{caminho}: {len(bpy.data.objects)} pecas, {sum(len(o.data.polygons) for o in bpy.data.objects)} faces")
