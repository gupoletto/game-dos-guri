"""Tudo o que e das alturas: poleiros de gancho, asas de lona, pena dourada, fita de vento e a oficina do Altino.

Poleiros: o chao onde se pisa fica em z = 0 e a escora desce para baixo dele. Asas: a raiz fica na origem.
"""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

k = Kit({
    "madeira": "#9a6a42", "madeira2": "#6a4630", "tabua": "#c9935c", "corda": "#d8c08a", "metal": "#8f98a6", "metal2": "#5a6270", "ouro": "#ffcf4a", "ouro2": "#e89a2c", "bandeira": "#d8432f", "pano": "#f2e3c2", "pano2": "#e0703a", "pano3": "#3f8fb8", "couro": "#7a4a2c",
    "bambu": "#d9b45c", "pedra": "#b3b8b0", "pedra2": "#7f8a86", "grama": "#7fc24a", "grama2": "#5aa33e", "terra": "#8a5f3c", "porta": "#c8452f", "vidro": "#ffe9a0", "preto": "#2a262e", "galo": "#d8432f", "amarelo": "#f2c83a", "azul": "#3a78c0", "vento": "#eaf8ff",
}, 0.9)
cos, sin, pi = math.cos, math.sin, math.pi


def polar(a, r, z=0.0):
    return (cos(a) * r, sin(a) * r, z)


def mastro(p, x, y, alto=2.0, lado=1):
    """Mastro com flamula e a argola onde o gancho agarra."""
    p.capsula("madeira2", (x, y, -0.1), (x, y, alto), 0.055, 0.04, seg=6)
    p.placa("bandeira", [(0, 0.24), (0, -0.24), (0.86, -0.05), (0.62, 0.0), (0.86, 0.1)] if lado > 0 else [(0, 0.24), (0, -0.24), (-0.86, -0.05), (-0.62, 0.0), (-0.86, 0.1)], 0.03, (x + 0.03 * lado, y, alto - 0.28))
    p.esfera("ouro", (x, y, alto + 0.06), 0.085, seg=8)


def argola(p, pos, r=0.24, mat="metal"):
    n = 10
    for i in range(n):
        a, b = i * 2 * pi / n, (i + 1) * 2 * pi / n
        p.capsula(mat, (pos[0] + cos(a) * r, pos[1], pos[2] + sin(a) * r), (pos[0] + cos(b) * r, pos[1], pos[2] + sin(b) * r), 0.04, seg=5)


# ------------------------------------------------------------------ poleiros
with k.peca("poleiro_madeira") as p:
    p.torno("tabua", [(0.0, -0.16), (1.2, -0.16), (1.28, -0.08), (1.24, 0.0), (0.0, 0.0)], seg=9)
    for i in range(4):
        p.caixa("madeira", (0, -0.78 + i * 0.52, 0.012), (1.9 - abs(i - 1.5) * 0.42, 0.44, 0.03), bisel=0.01)
    for i in range(5):
        a = i * 2 * pi / 5 + 0.3
        p.capsula("madeira2", polar(a, 1.02, -0.1), polar(a, 0.22, -1.9), 0.075, 0.06, seg=6)
    for i in range(6):  # beirada de corda, aberta na frente
        a, b = pi * 0.02 + i * pi / 5.7, pi * 0.02 + (i + 1) * pi / 5.7
        p.capsula("madeira2", polar(a, 1.12, -0.05), polar(a, 1.12, 0.52), 0.05, 0.04, seg=5)
        if i < 5:
            p.capsula("corda", polar(a, 1.12, 0.46), polar(b, 1.12, 0.46), 0.028, seg=5)
    mastro(p, 0.0, 1.05)
    argola(p, (0.0, 0.98, 1.05))

with k.peca("poleiro_pedra") as p:
    p.casco("pedra", [(cos(a) * r, sin(a) * r * 0.92, z) for a, r in zip([i * 2 * pi / 8 + 0.2 for i in range(8)], [1.3, 1.12, 1.34, 1.2, 1.28, 1.1, 1.3, 1.18]) for z in (-0.2, 0.0)], bisel=0.05)
    p.pedra("pedra2", (0, 0, -0.95), (0.95, 0.9, 0.85), ruido=0.16)
    for i, (r, z) in enumerate([(0.36, 0.12), (0.27, 0.42), (0.19, 0.66), (0.12, 0.84)]):  # montinho de pedra
        p.pedra("pedra2" if i % 2 else "pedra", (0.72 + 0.03 * (-1) ** i, 0.6, z), (r, r * 0.9, r * 0.62), ruido=0.14)
    p.capsula("metal2", (-0.55, 0.75, -0.1), (-0.5, 0.72, 0.62), 0.07, 0.055, seg=6)
    argola(p, (-0.5, 0.7, 0.84), 0.2)
    mastro(p, 0.1, 0.98, 1.7, -1)

with k.peca("poleiro_telhado") as p:
    for i in range(5):
        p.caixa("tabua" if i % 2 else "madeira", (-0.92 + i * 0.46, 0, -0.06), (0.42, 2.1 - (i % 2) * 0.18, 0.1), bisel=0.015)
    for x in (-0.8, 0.8):
        p.caixa("madeira2", (x, 0, -0.18), (0.14, 2.0, 0.16), bisel=0.02)
        for y in (-0.8, 0.8):
            p.capsula("madeira2", (x, y, -0.15), (x * 1.08, y * 1.1, -1.7), 0.07, seg=6)
    p.capsula("metal2", (0, 0.9, -0.1), (0, 0.9, 1.75), 0.05, 0.035, seg=6)  # cata-vento de galo
    for a in (0, pi / 2):
        p.capsula("metal", (cos(a) * -0.42, 0.9 + sin(a) * -0.42, 1.2), (cos(a) * 0.42, 0.9 + sin(a) * 0.42, 1.2), 0.028, seg=5)
    p.placa("galo", [(-0.42, 0.06), (-0.5, 0.42), (-0.24, 0.24), (0.02, 0.2), (0.14, 0.46), (0.3, 0.44), (0.44, 0.34), (0.28, 0.24), (0.2, -0.06), (-0.12, -0.12)], 0.05, (0, 0.9, 1.75))
    p.placa("amarelo", [(0.42, 0.36), (0.56, 0.3), (0.42, 0.26)], 0.04, (0, 0.9, 1.75))
    argola(p, (0.0, 0.84, 0.72))

with k.peca("poleiro_cesto") as p:  # gavea de navio
    p.torno("tabua", [(0.0, -0.12), (0.92, -0.12), (0.92, 0.0), (0.0, 0.0)], seg=10)
    for i in range(10):
        a = i * 2 * pi / 10
        p.capsula("madeira", polar(a, 0.94, -0.1), polar(a, 1.12, 0.62), 0.06, seg=5)
    for r, z in ((1.0, 0.24), (1.13, 0.6)):
        for i in range(10):
            p.capsula("corda" if z < 0.3 else "madeira2", polar(i * 2 * pi / 10, r, z), polar((i + 1) * 2 * pi / 10, r, z), 0.045, seg=5)
    p.cone("madeira2", (0, 0, -0.55), 0.18, 0.5, 0.8, seg=8)
    mastro(p, 0.0, 1.0, 2.2)
    argola(p, (0.0, 0.94, 1.1))

# ------------------------------------------------------------------ equipamento
with k.peca("gancho_ponta") as p:  # aponta para -Y
    p.capsula("metal2", (0, 0.2, 0), (0, -0.16, 0), 0.045, seg=6)
    argola(p, (0, 0.24, 0), 0.06, "metal")
    for i in range(3):
        a = i * 2 * pi / 3 + pi / 2
        q = [(cos(a) * r, y, sin(a) * r) for r, y in ((0.02, -0.14), (0.16, -0.24), (0.25, -0.1), (0.24, 0.06))]
        for u, v, g in zip(q, q[1:], (0.042, 0.036, 0.028)):
            p.capsula("metal", u, v, g, g * 0.72, seg=5)

for nome, s in (("asa_d", -1), ("asa_e", 1)):  # lado do guri: a direita dele fica em -x
    with k.peca(nome) as p:
        ossos = [((0, 0, 0), (0.62, -0.12, 0.2)), ((0.62, -0.12, 0.2), (1.62, 0.12, 0.1)), ((0.62, -0.12, 0.2), (1.3, 0.72, -0.02)), ((0.5, -0.08, 0.16), (0.72, 0.92, -0.04)), ((0.06, 0.0, 0.02), (0.16, 0.86, -0.02))]
        for i, (a, b) in enumerate(ossos):
            p.capsula("bambu", (a[0] * s, a[1], a[2]), (b[0] * s, b[1], b[2]), 0.036 if i < 2 else 0.024, 0.024 if i < 2 else 0.014, seg=6)
        gomos = [("pano", [(0.62, -0.1, 0.19), (1.62, 0.13, 0.1), (1.34, 0.42, 0.08), (1.3, 0.72, -0.02)]), ("pano2", [(0.6, -0.1, 0.19), (1.3, 0.72, -0.02), (0.98, 0.7, 0.05), (0.72, 0.92, -0.04)]), ("pano3", [(0.04, 0.0, 0.03), (0.52, -0.08, 0.17), (0.72, 0.92, -0.04), (0.44, 0.74, 0.03), (0.16, 0.86, -0.02)])]
        for m, l in gomos:  # pano fininho: casca com um tico de espessura
            p.casco(m, [(x * s, y, z + d) for x, y, z in l for d in (0.0, 0.016)])
        p.esfera("couro", (0.62 * s, -0.12, 0.2), 0.06, seg=7)
        for x, y in ((0.86, 0.3), (0.34, 0.42)):  # remendo
            p.caixa("couro", (x * s, y, 0.115), (0.14, 0.14, 0.05), (0, 7 * s, 23), bisel=0.01)

with k.peca("asa_mochila") as p:  # o que segura as asas nas costas
    p.caixa("couro", (0, 0.05, 0), (0.3, 0.12, 0.34), bisel=0.03)
    p.caixa("metal", (0, 0.12, 0.05), (0.12, 0.05, 0.1), bisel=0.02)
    for s in (-1, 1):
        p.capsula("bambu", (s * 0.05, 0.1, 0.1), (s * 0.17, 0.1, 0.16), 0.03, seg=5)

with k.peca("pena_ouro") as p:
    eixo = [(0.0, 0, -0.5), (0.03, 0, -0.1), (0.02, 0, 0.3), (-0.1, 0, 0.66)]
    for a, b in zip(eixo, eixo[1:]):
        p.capsula("ouro2", a, b, 0.03, 0.02, seg=6)
    p.placa("ouro", [(0.02, -0.2), (0.2, -0.06), (0.26, 0.2), (0.18, 0.46), (-0.1, 0.72), (0.0, 0.3)], 0.035)
    p.placa("ouro", [(0.02, -0.2), (0.0, 0.3), (-0.1, 0.72), (-0.22, 0.44), (-0.2, 0.2), (-0.26, 0.12), (-0.14, -0.06)], 0.035)

with k.peca("vento_fita") as p:  # uma volta de fita, 6 m de altura; o jogo empilha e gira
    n = 26
    for i in range(n):
        a, b = i / n, (i + 1) / n
        ga, gb = a * 2.2 * pi, b * 2.2 * pi
        fa, fb = sin(a * pi) * 0.34 + 0.03, sin(b * pi) * 0.34 + 0.03
        p.casco("vento", [(cos(g) * r, sin(g) * r, z * 6 + d) for g, z, f in ((ga, a, fa), (gb, b, fb)) for r in (0.97, 1.0) for d in (-f, f)])

# ------------------------------------------------------------------ a oficina do Altino: enterrada, porque ele tem medo de altura
with k.peca("oficina_altino") as p:
    p.torno("grama", [(4.0, -0.4), (3.7, 0.5), (2.9, 1.5), (1.7, 2.2), (0.0, 2.45)], seg=11)
    for i, a in enumerate((0.4, 1.5, 2.6, 3.4, 5.6)):
        p.pedra("pedra" if i % 2 else "pedra2", polar(a, 3.75, 0.1), (0.62, 0.5, 0.46), ruido=0.18)
        p.saia("grama2", polar(a + 0.5, 2.5, 1.5), 0.42, 0.5, pontas=6)
    p.torno("pedra", [(1.22, -0.2), (1.5, -0.2), (1.5, 0.42), (1.22, 0.42)], seg=12, pos=(0, -3.35, 0.95), rot=(90, 0, 0))  # porta redonda
    p.torno("porta", [(0.0, 0.0), (1.24, 0.0), (1.24, 0.14), (0.0, 0.14)], seg=12, pos=(0, -3.42, 0.95), rot=(90, 0, 0))
    p.esfera("ouro", (0.55, -3.68, 0.95), 0.1, seg=8)
    p.torno("vidro", [(0.0, 0.0), (0.34, 0.0), (0.34, 0.05), (0.0, 0.05)], seg=8, pos=(-0.3, -3.56, 1.3), rot=(90, 0, 0))
    for i in range(3):
        p.caixa("pedra2", (0, -4.15 - i * 0.5, -0.1 + i * 0.03), (1.9 + i * 0.2, 0.46, 0.2), bisel=0.03)
    for a, b, g in (((-1.4, 0.4, 1.9), (-1.4, 0.4, 3.1), 0.2), ((-1.4, 0.4, 3.1), (-2.0, 0.1, 3.5), 0.18)):  # chamine torta
        p.capsula("metal", a, b, g, seg=8)
    p.cone("metal2", (-2.15, 0.05, 3.62), 0.3, 0.16, 0.3, (0, -63, 0), seg=8)
    p.capsula("madeira2", (1.2, 0.4, 2.0), (1.2, 0.4, 3.0), 0.07, seg=6)  # cata-vento de helice
    for i in range(3):
        a = i * 2 * pi / 3 + 0.4
        p.caixa("pano2" if i else "pano3", (1.2 + cos(a) * 0.42, 0.22, 3.0 + sin(a) * 0.42), (0.78, 0.05, 0.26), (0, -a * 180 / pi, 0), bisel=0.02)
    p.esfera("ouro", (1.2, 0.18, 3.0), 0.1, seg=7)
    p.caixa("madeira", (3.1, -3.3, 0.75), (0.12, 0.12, 1.7), bisel=0.02)  # placa apontando para BAIXO
    p.caixa("tabua", (3.1, -3.4, 1.45), (1.15, 0.1, 0.62), (0, 4, 0), bisel=0.03)
    p.placa("porta", [(-0.1, 0.2), (0.1, 0.2), (0.1, -0.02), (0.22, -0.02), (0.0, -0.24), (-0.22, -0.02), (-0.1, -0.02)], 0.05, (3.1, -3.48, 1.45))
    for z in (0.35,):  # escada de um degrau so, que ja e muito
        for s in (-1, 1):
            p.capsula("bambu", (-2.9 + s * 0.3, -3.5, -0.1), (-2.9 + s * 0.24, -3.2, 0.95), 0.05, seg=6)
        p.capsula("bambu", (-3.2, -3.42, z), (-2.6, -3.42, z), 0.045, seg=6)
    for i in range(5):  # mola gigante
        a, b = i * 1.9, i * 1.9 + 1.9
        for j in range(4):
            u, v = a + j * 0.475, a + (j + 1) * 0.475
            p.capsula("metal", (-3.6 + cos(u * 1.65) * 0.3, -1.7 + sin(u * 1.65) * 0.3, 0.1 + u * 0.12), (-3.6 + cos(v * 1.65) * 0.3, -1.7 + sin(v * 1.65) * 0.3, 0.1 + v * 0.12), 0.05, seg=5)
    p.torno("porta", [(0.0, 0.0), (0.4, 0.0), (0.36, 0.1), (0.0, 0.16)], seg=9, pos=(-3.6, -1.7, 1.24))

with k.peca("torre_treino") as p:  # 11 m; em cima vai um poleiro
    H, B, T = 11.0, 1.9, 0.85
    cantos = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    em = lambda c, z: (c[0] * (B + (T - B) * z / H), c[1] * (B + (T - B) * z / H), z)
    for c in cantos:
        p.capsula("madeira", em(c, -0.4), em(c, H - 0.1), 0.15, 0.11, seg=7)
        p.pedra("pedra2", (c[0] * B, c[1] * B, 0.0), (0.42, 0.42, 0.34), ruido=0.15)
    for i, z in enumerate((0.9, 3.4, 5.9, 8.4, 10.7)):
        for a, b in zip(cantos, cantos[1:] + cantos[:1]):
            p.capsula("madeira2", em(a, z), em(b, z), 0.075, seg=6)
            if i < 4:
                q, r = (a, b) if i % 2 else (b, a)
                p.capsula("corda" if i % 2 else "madeira2", em(q, z), em(r, z + 2.5), 0.05, seg=5)
    for i in range(12):  # a escada so comeca la em cima
        z = 5.2 + i * 0.45
        w = em((0, -1), z)[1] - 0.12
        p.capsula("bambu", (-0.3, w, z), (0.3, w, z), 0.035, seg=5)
    for s in (-1, 1):
        p.capsula("bambu", (s * 0.3, em((0, -1), 5.0)[1] - 0.12, 5.0), (s * 0.3, em((0, -1), 10.8)[1] - 0.12, 10.8), 0.045, seg=6)
    p.caixa("tabua", (0, -1.75, 3.0), (1.3, 0.09, 0.6), (5, 6, 0), bisel=0.03)
    p.placa("porta", [(-0.3, 0.12), (0.12, 0.12), (0.12, 0.24), (0.36, 0.0), (0.12, -0.24), (0.12, -0.12), (-0.3, -0.12)], 0.05, (0, -1.84, 3.0), (0, -90, 0))

with k.peca("ventilador") as p:  # sopra para cima
    p.torno("metal2", [(2.0, 0.35), (2.35, 0.35), (2.35, 0.95), (2.0, 0.95)], seg=14)
    for i in range(4):
        a = i * pi / 2 + pi / 4
        p.capsula("madeira", polar(a, 2.2, 0.6), polar(a, 2.6, -0.3), 0.14, seg=6)
    for r in (0.7, 1.35):
        for i in range(14):
            p.capsula("metal", polar(i * 2 * pi / 14, r, 1.0), polar((i + 1) * 2 * pi / 14, r, 1.0), 0.035, seg=4)
    for i in range(7):
        a = i * 2 * pi / 7
        p.capsula("metal", polar(a, 0.12, 1.06), polar(a, 2.1, 0.95), 0.035, seg=4)
    p.torno("bandeira", [(0.0, 0.1), (0.5, 0.1), (0.42, 0.5), (0.0, 0.55)], seg=9)
    p.caixa("tabua", (2.75, 0, 0.35), (0.6, 0.8, 0.9), bisel=0.05)
    for y, m in ((-0.2, "bandeira"), (0.2, "ouro")):
        p.esfera(m, (3.06, y, 0.5), 0.1, seg=7)
    p.capsula("metal", (2.75, 0, 0.8), (2.75, 0.3, 1.25), 0.05, seg=6)
    p.esfera("bandeira", (2.75, 0.32, 1.3), 0.12, seg=8)

with k.peca("ventilador_pas") as p:
    for i in range(4):
        a = i * pi / 2
        p.casco("pano2" if i % 2 else "pano", [(cos(a + d) * r, sin(a + d) * r, z) for r, d, z in ((0.25, -0.3, 0.02), (0.25, 0.3, 0.14), (1.85, -0.16, 0.0), (1.8, 0.26, 0.26), (1.85, -0.16, 0.04), (1.8, 0.26, 0.3))])
    p.esfera("ouro", (0, 0, 0.12), 0.3, seg=9)

k.exportar(sys.argv[1] if len(sys.argv) > 1 else "alto.glb")
