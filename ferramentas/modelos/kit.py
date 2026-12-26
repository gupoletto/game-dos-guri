"""Formas basicas para montar modelos por codigo no Blender, em estilo low poly: poucas faces, quinas retas e cor chapada.
A luz por face e feita no jogo (src/materiais.js), entao aqui as normais saem lisas: menos pontos, arquivo menor.

Cada `peca` vira um objeto com nome proprio no GLB, com a origem na articulacao.
No Blender a frente e -Y e o alto e +Z; no jogo a frente vira +Z e o alto +Y.
"""
import colorsys
import math
import random

import bpy  # precisa vir antes: e o bpy que cria os modulos abaixo
import bmesh
from mathutils import Euler, Matrix, Vector
from mathutils.bvhtree import BVHTree


# Pedaços que aparecem aos milhares no mapa ficam com menos lados.
LEVES = ("arvore", "pinheiro", "grama", "flor", "capim", "arbusto", "mato", "folhagem", "tufo", "galho", "toco", "junco", "samambaia", "tronco_caido", "cogumelao", "nenufar", "girassol", "canteiro", "vaso",
         "bambu", "palmeira", "coqueiro", "buriti", "bananeira", "raiz", "penitentes", "planta")
REDONDO = {"pele", "pele2", "sombra", "olho", "branco", "boca", "boca2", "lingua", "lente", "gosma"}  # rosto e pele continuam macios
FACETADO = {"gelo", "gelo2", "brilho", "vidro", "glaciar", "glaciar2", "lilas", "aqua"}  # cristal bonito tem quina


def viva(rgb, nome):
    """Paleta alegre: mais cor e um pouco mais clara. Pele, preto e branco ficam como estao."""
    h, l, s = colorsys.rgb_to_hls(*rgb)
    if nome in REDONDO or nome in ("preto", "neve") or s < 0.06:
        return rgb
    return colorsys.hls_to_rgb(h, min(0.92, l + (0.62 - l) * 0.16), min(0.95, s * 1.22 + 0.03))


class Kit:
    def __init__(self, cores, detalhe=1.0):
        self.detalhe = detalhe
        self.ajuste = None  # funcao nome -> (x, y, z): engrossa um grupo de pecas de uma vez
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.indice = {}
        for i, (nome, cor) in enumerate(cores.items()):
            m = bpy.data.materials.new(nome)
            m.use_nodes = True
            rgb = viva([int(cor[j:j + 2], 16) / 255 for j in (1, 3, 5)], nome)
            linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
            b = m.node_tree.nodes["Principled BSDF"]
            b.inputs["Base Color"].default_value = (*linear, 1)
            b.inputs["Roughness"].default_value = 0.8
            self.indice[nome] = i

    def peca(self, nome):
        return Peca(self, nome)

    def exportar(self, caminho, chao=False):
        """Grava a sombra de contato na cor dos vertices e salva tudo num GLB."""
        for o in bpy.data.objects:
            oclusao(o, chao and not o.name.startswith(("sala", "galinha", "serpente")))
        bpy.ops.export_scene.gltf(filepath=str(caminho), export_format="GLB", export_yup=True, export_texcoords=False,
                                  export_materials="EXPORT", export_vertex_color="ACTIVE", export_all_vertex_colors=False)
        tris = sum(len(p.vertices) - 2 for o in bpy.data.objects for p in o.data.polygons)
        print(f"{caminho}: {len(bpy.data.objects)} pecas, {tris} triangulos")
        conta = sorted(((sum(len(p.vertices) - 2 for p in o.data.polygons), o.name) for o in bpy.data.objects), reverse=True)
        print("  mais pesadas:", ", ".join(f"{n} {t}" for t, n in conta[:12]))


class Peca:
    """Use com `with`: ao sair, a peca vira um objeto."""

    def __init__(self, kit, nome):
        self.kit, self.nome, self.me = kit, nome, bpy.data.meshes.new(nome)
        self.bm = bmesh.new()
        self.rng = random.Random(nome)
        self.angulo = 0.7
        self.leve = nome.startswith(LEVES)

    def lados(self, seg, mat):
        """Formas de 3 e 4 lados sao assim de proposito; pele e olho tem o dobro para ficarem redondos."""
        if mat in REDONDO:
            return max(8, round(seg * 1.5))
        return seg if seg <= 4 or self.leve or mat in FACETADO else max(5, round(seg * self.kit.detalhe))

    def __enter__(self):
        return self

    def __exit__(self, tipo, *_):
        if tipo:
            return
        esc = self.kit.ajuste and self.kit.ajuste(self.nome)
        if esc:
            self.bm.transform(Matrix.Diagonal((*esc, 1)))
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        self.bm.to_mesh(self.me)
        for nome in self.kit.indice:
            self.me.materials.append(bpy.data.materials[nome])
        self.me.polygons.foreach_set("use_smooth", [True] * len(self.me.polygons))
        bpy.context.collection.objects.link(bpy.data.objects.new(self.nome, self.me))

    def _junta(self, bm, mat, pos=(0, 0, 0), rot=(0, 0, 0), esp=False, ruido=0.0):
        if ruido:
            for v in bm.verts:
                v.co += Vector(self.rng.uniform(-ruido, ruido) for _ in range(3))
        bm.transform(Matrix.Translation(pos) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4())
        for f in bm.faces:
            f.material_index = self.kit.indice[mat]
        for lado in ((1, -1) if esp else (1,)):
            if lado < 0:
                bm.transform(Matrix.Scale(-1, 4, (1, 0, 0)))
                bmesh.ops.reverse_faces(bm, faces=bm.faces)
            tmp = bpy.data.meshes.new("tmp")
            bm.to_mesh(tmp)
            self.bm.from_mesh(tmp)
            bpy.data.meshes.remove(tmp)
        bm.free()

    def esfera(self, mat, pos, raio, rot=(0, 0, 0), seg=12, corte=None, espessura=0.0, **k):
        bm = bmesh.new()
        if corte or mat in REDONDO:
            seg = self.lados(seg, mat)
            bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(5, seg * 2 // 3), radius=1)
        else:
            bmesh.ops.create_icosphere(bm, subdivisions=1 if seg <= 7 else 2, radius=1)
        r = (raio,) * 3 if isinstance(raio, (int, float)) else raio
        bm.transform(Matrix.Diagonal((*r, 1)))
        if corte:
            fora = [f for f in bm.faces if corte(f.calc_center_median() + Vector(pos))]
            bmesh.ops.delete(bm, geom=fora, context="FACES")
            if espessura:
                bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=espessura)
        self._junta(bm, mat, pos, rot, **k)

    def fundidas(self, mat, bolas, seg=16, liga=0.035, **k):
        """Varias bolas (centro, raios) viram uma pele so, sem emenda. A primeira e a principal e da o centro."""
        def dist(q):
            d = None
            for c, r in bolas:
                v = [(q[i] - c[i]) / r[i] for i in range(3)]; n = math.sqrt(sum(x * x for x in v)); g = math.sqrt(sum((v[i] / r[i]) ** 2 for i in range(3))) or 1e-6
                e = n * (n - 1) / g
                if d is None: d = e
                else: h = max(0.0, liga - abs(d - e)) / liga; d = min(d, e) - h * h * liga / 4
            return d
        c0 = bolas[0][0]; bm = bmesh.new(); u = self.lados(seg, mat)
        bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=max(6, u * 2 // 3), radius=1)
        for v in bm.verts:
            n = v.co.normalized(); a, b = 0.02, 2.0
            for _ in range(26):
                m = (a + b) / 2
                if dist([c0[i] + n[i] * m for i in range(3)]) < 0: a = m
                else: b = m
            v.co = n * a
        self._junta(bm, mat, c0, **k)

    def pedra(self, mat, pos, raio, rot=(0, 0, 0), div=2, ruido=0.12, **k):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=div, radius=1)
        r = (raio,) * 3 if isinstance(raio, (int, float)) else raio
        for v in bm.verts:
            v.co *= 1 + self.rng.uniform(-ruido, ruido)
        bm.transform(Matrix.Diagonal((*r, 1)))
        self._junta(bm, mat, pos, rot, **k)

    def casco(self, mat, pontos, pos=(0, 0, 0), rot=(0, 0, 0), bisel=0.0, topo=None, **k):
        """Pedaco solido em volta de uma nuvem de pontos: blocos de gelo, lascas e rochas. `topo` cobre o que olha para cima."""
        bm = bmesh.new()
        for q in pontos:
            bm.verts.new(q)
        r = bmesh.ops.convex_hull(bm, input=bm.verts[:])
        fora = [v for v in {*r["geom_interior"], *r["geom_unused"]} if isinstance(v, bmesh.types.BMVert) and v.is_valid]
        bmesh.ops.delete(bm, geom=fora, context="VERTS")
        bmesh.ops.dissolve_limit(bm, angle_limit=0.09, verts=bm.verts[:], edges=bm.edges[:])
        if bisel:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bisel, segments=1, profile=0.5, affect="EDGES", clamp_overlap=True)
        if topo:
            bm.normal_update(); bm.verts.index_update()
            alto = max(v.co.z for v in bm.verts)
            em = Euler([math.radians(a) for a in rot]).to_matrix()
            cima = [f for f in bm.faces if (em @ f.normal).z > 0.72 and f.calc_center_median().z > alto * 0.35]
            if cima:  # uma capa por cima, com um pouco de espessura
                cp = bmesh.new(); mapa = {}
                for f in cima:
                    for v in f.verts:
                        if v.index not in mapa:
                            mapa[v.index] = cp.verts.new(v.co)
                    cp.faces.new([mapa[v.index] for v in f.verts])
                r = bmesh.ops.extrude_face_region(cp, geom=cp.faces[:])
                esp = 0.05 + alto * 0.035
                for v in r["geom"]:
                    if isinstance(v, bmesh.types.BMVert):
                        v.co.z += esp
                self._junta(cp, topo, pos, rot)
        self._junta(bm, mat, pos, rot, **k)

    def fronde(self, mat, base, az, comp, larg, ergue=0.5, cai=0.9, n=6, serra=0.0, vinco=0.25, gira=0.0, **k):
        """Folha comprida e curva (palmeira, bananeira, samambaia, cipo): nasce em `base` e aponta para `az` graus."""
        a, bm = math.radians(az), bmesh.new()
        d, lado = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), gira))
        ant = None
        passos = n * 2 if serra else n
        for i in range(passos + 1):
            t = i / passos
            c = Vector(base) + d * comp * (t - 0.28 * cai * t * t) + Vector((0, 0, comp * (ergue * t - cai * t * t)))
            w = larg * max(0.0, math.sin(math.pi * min(1, 0.06 + t * 0.94)) ** 0.6) * (1 - serra * (i % 2)) * 0.5
            meio = bm.verts.new(c)
            fila = [meio] if i == passos else [bm.verts.new(c + lado * w - Vector((0, 0, w * vinco * 2))), meio, bm.verts.new(c - lado * w - Vector((0, 0, w * vinco * 2)))]
            if ant:
                if len(fila) == 3:
                    bm.faces.new((ant[0], ant[1], fila[1], fila[0])); bm.faces.new((ant[1], ant[2], fila[2], fila[1]))
                else:
                    bm.faces.new((ant[0], ant[1], meio)); bm.faces.new((ant[1], ant[2], meio))
            ant = fila
        self._junta(bm, mat, **k)

    def caixa(self, mat, pos, tam, rot=(0, 0, 0), bisel=0.028, topo=(1, 1), **k):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            if v.co.z > 0:
                v.co.x *= topo[0]
                v.co.y *= topo[1]
        bm.transform(Matrix.Diagonal((*tam, 1)))
        if bisel:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bisel, min(tam) * 0.45), segments=1, profile=0.5, affect="EDGES")
        self._junta(bm, mat, pos, rot, **k)

    def cone(self, mat, pos, r1, r2, alt, rot=(0, 0, 0), seg=10, esc=(1, 1), **k):
        """Tronco de cone centrado em `pos`, ao longo de Z: r1 embaixo, r2 em cima."""
        bm = bmesh.new()
        seg = self.lados(seg, mat)
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=max(r2, 0.0), depth=alt)
        bm.transform(Matrix.Diagonal((*esc, 1, 1)))
        self._junta(bm, mat, pos, rot, **k)

    def saia(self, mat, pos, raio, alt, pontas=8, cai=0.22, recuo=0.62, giro=0.0, **k):
        """Andar de pinheiro: folhagem em pontas que caem, como um guarda-chuva recortado."""
        bm = bmesh.new()
        topo, miolo = bm.verts.new((0, 0, alt)), bm.verts.new((0, 0, alt * 0.10))
        anel = []
        for i in range(pontas * 2):
            a, fora = math.pi * i / pontas, i % 2 == 0
            r = raio * (1 if fora else recuo) * self.rng.uniform(0.9, 1.08)
            anel.append(bm.verts.new((r * math.cos(a), r * math.sin(a), (-cai * raio if fora else 0.03 * raio) * self.rng.uniform(0.7, 1.2))))
        for x, y in zip(anel, anel[1:] + anel[:1]):
            bm.faces.new((x, y, topo)); bm.faces.new((y, x, miolo))
        self._junta(bm, mat, pos, (0, 0, giro), **k)

    def torno(self, mat, perfil, seg=14, esc=(1, 1), pos=(0, 0, 0), rot=(0, 0, 0), arco=None, **k):
        """Gira um perfil [(raio, z), ...] em volta de Z. `arco` abre uma fresta, em graus."""
        bm = bmesh.new()
        seg = self.lados(seg, mat)
        total = math.radians(360 - (arco or 0))
        n = seg + 1 if arco else seg
        ini = -math.pi / 2 + math.radians((arco or 0) / 2)  # fresta virada para a frente
        aneis = [[bm.verts.new((r * esc[0] * math.cos(ini + total * i / seg),
                                r * esc[1] * math.sin(ini + total * i / seg), z)) for i in range(n)]
                 for r, z in perfil]
        for a, b in zip(aneis, aneis[1:]):
            for i in range(seg):
                j = (i + 1) % n
                bm.faces.new((a[i], a[j], b[j], b[i]))
        if arco:
            bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.015)
        elif perfil[0] == perfil[-1]:  # perfil fechado: e um aro, sem tampa no meio
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        else:
            for anel in (aneis[0], aneis[-1]):
                if (anel[0].co - anel[seg // 2].co).length > 1e-3:
                    bm.faces.new(anel)
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        self._junta(bm, mat, pos, rot, **k)

    def capsula(self, mat, a, b, r1, r2=None, seg=10, **k):
        """Membro arredondado de `a` ate `b`; tambem serve para mechas, galhos e dedos."""
        a, b, r2 = Vector(a), Vector(b), r1 if r2 is None else r2
        d = b - a
        bm = bmesh.new()
        seg = self.lados(seg, mat)
        passos = 4 if mat in REDONDO else 2
        perfil = [(r1 * math.cos(t), r1 * math.sin(t)) for t in
                  (-math.pi / 2 * (1 - i / passos) for i in range(passos + 1))]
        perfil += [(r2 * math.cos(t), d.length + r2 * math.sin(t)) for t in
                   (math.pi / 2 * i / passos for i in range(passos + 1))]
        aneis = [[bm.verts.new((max(r, 1e-5) * math.cos(2 * math.pi * i / seg),
                                max(r, 1e-5) * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)]
                 for r, z in perfil]
        for x, y in zip(aneis, aneis[1:]):
            for i in range(seg):
                bm.faces.new((x[i], x[(i + 1) % seg], y[(i + 1) % seg], y[i]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
        bm.transform(d.to_track_quat("Z", "Y").to_matrix().to_4x4() if d.length else Matrix())
        self._junta(bm, mat, a, **k)

    def placa(self, mat, pontos, esp_y, pos=(0, 0, 0), rot=(0, 0, 0), bisel=0.0, **k):
        """Contorno no plano XZ com espessura em Y: laminas, asas, capas, placas."""
        bm = bmesh.new()
        f = bm.faces.new([bm.verts.new((x, -esp_y / 2, z)) for x, z in pontos])
        r = bmesh.ops.extrude_face_region(bm, geom=[f])
        for v in r["geom"]:
            if isinstance(v, bmesh.types.BMVert):
                v.co.y += esp_y
        bmesh.ops.triangulate(bm, faces=bm.faces[:]) if len(pontos) > 4 else None
        if bisel:
            for v in bm.verts:  # afina a borda para virar fio de lamina
                v.co.y *= bisel
        self._junta(bm, mat, pos, rot, **k)


def oclusao(ob, chao, raios=16):
    """Quanto cada vertice esta escondido da luz do ceu: 1 = livre, perto de 0 = fresta."""
    me = ob.data
    alcance = min(1.6, max(0.10, max(ob.dimensions) * 0.35))
    me.calc_loop_triangles()
    vs, tri = [v.co.copy() for v in me.vertices], [tuple(t.vertices) for t in me.loop_triangles]
    if chao:
        b = len(vs)
        vs += [Vector(c) for c in ((-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0))]
        tri += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
    arvore = BVHTree.FromPolygons(vs, tri)
    dirs = []
    for i in range(raios):
        z = 1 - (i + 0.5) / raios
        r, a = math.sqrt(1 - z * z), i * 2.399963
        dirs.append(Vector((r * math.cos(a), r * math.sin(a), z)))
    at = me.color_attributes.new("oclusao", "BYTE_COLOR", "CORNER")
    cores, vistos = [0.0] * (len(me.loops) * 4), {}
    for f in me.polygons:
        for li in f.loop_indices:
            v, n = me.loops[li].vertex_index, me.loops[li].normal.copy()
            # mede um pouco para dentro da face: no canto exato quase tudo esta encostado em alguma coisa
            q = me.vertices[v].co.lerp(f.center, 0.3)
            chave = (v, round(n.x, 1), round(n.y, 1), round(n.z, 1)) if (me.vertices[v].co - f.center).length < 0.12 else (li,)
            if chave not in vistos:
                giro, bate = Vector((0, 0, 1)).rotation_difference(n), 0.0
                for d in dirs:
                    _, _, _, dist = arvore.ray_cast(q + n * 0.006, giro @ d, alcance)
                    if dist is not None:
                        bate += 1 - 0.7 * dist / alcance
                vistos[chave] = max(0.3, 1 - 0.85 * bate / raios)
            c = vistos[chave]
            cores[li * 4:li * 4 + 4] = (c, c, c, 1)
    at.data.foreach_set("color", cores)
    me.color_attributes.active_color_index = 0
    me.color_attributes.render_color_index = 0
