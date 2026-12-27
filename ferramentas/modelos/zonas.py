"""Pecas da cidade no ceu (Varal de Cima) e das ruinas do fundo do lago (Sereno Velho).

Frente das casas e placas para -Y (vira +Z no jogo). Base no chao, medidas em metros.
"""
import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

k = Kit({
    # ceu
    "cal": "#fff4e2", "cal2": "#f3d9b8", "telha": "#3f8fd8", "telha2": "#2f6cb0", "telhab": "#f2b23a", "madeira": "#a8743e", "madeira2": "#6f4a30", "tabua": "#d8a468", "corda": "#e6d6a4", "porta": "#d8482f", "janela": "#ffe7a0", "vidro": "#ffe9a0",
    "pano": "#e8503f", "pano2": "#fff1d6", "pano3": "#f5b83d", "pano4": "#4aa3d8", "pano5": "#7cc26a", "pano6": "#c06ad0", "vime": "#b98548", "vime2": "#8a5c34", "nuvem": "#ffffff", "nuvem2": "#dfeefb", "rosa": "#ffc2dc", "rosa2": "#f59ac4", "ceu": "#a9dcff",
    "marmore": "#f6efe2", "marmore2": "#d8cdbb", "ouro": "#ffcf4a", "ouro2": "#e09a2c", "metal": "#9aa4b4", "metal2": "#5f6878", "cobre": "#d8824a", "brilho": "#8fe6ff", "galho": "#8a6844", "galho2": "#5f4632", "osso": "#f2ead2", "folha": "#8fd06a", "folha2": "#5fae52", "preto": "#2a262e",
    # fundo do lago
    "ruina": "#c9c2a4", "ruina2": "#96a08c", "ruina3": "#6f8478", "limo": "#5fae6a", "limo2": "#3a8a66", "azulejo": "#3f9fd0", "azulejo2": "#eaf6f2", "azulejo3": "#e8b53c", "bronze": "#d99a3a", "bronze2": "#a86a2c", "verdete": "#58b89a", "alga": "#4fbf6a", "alga2": "#2f9a78", "algab": "#c8d84a", "lirio": "#ff9ad0", "agua": "#7fe6f2", "peixe": "#ff8a3c", "peixe2": "#fff1d6", "telhar": "#c86a4a", "lodo": "#5a6a58", "vermelho": "#d8432f",
}, 0.9)
cos, sin, pi = math.cos, math.sin, math.pi
rnd = random.Random(7)


def polar(a, r, z=0.0):
    return (cos(a) * r, sin(a) * r, z)


def anel(p, mat, r, z, esp=0.05, n=14, a0=0.0, a1=2 * pi, seg=5):
    for i in range(n):
        a, b = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
        p.capsula(mat, polar(a, r, z), polar(b, r, z), esp, seg=seg)


def balao(p, x, y, z, r, cores, alto=1.18):
    """Balao de gomos coloridos com a boca embaixo."""
    n = len(cores) * 2
    perfil = [(0.16, -0.98), (0.42, -0.82), (0.78, -0.42), (0.98, 0.05), (0.92, 0.45), (0.62, 0.82), (0.0, 1.0)]
    for i in range(n):
        a = i * 360 / n
        p.torno(cores[i % len(cores)], [(q * r, w * r * alto) for q, w in perfil], seg=2, pos=(x, y, z), rot=(0, 0, a), arco=360 / n)
    p.torno("vime2", [(0.0, -1.06 * r * alto), (0.2 * r, -1.02 * r * alto), (0.2 * r, -0.94 * r * alto), (0.0, -0.94 * r * alto)], seg=8, pos=(x, y, z))


def janela(p, x, y, z, giro=0, l=0.52, h=0.62, mat="janela"):
    p.caixa("madeira2", (x, y, z), (l + 0.14, 0.1, h + 0.14), (0, 0, giro), bisel=0.02)
    p.caixa(mat, (x + sin(math.radians(giro)) * 0.04, y - cos(math.radians(giro)) * 0.04, z), (l, 0.08, h), (0, 0, giro), bisel=0.01)


def porta(p, y, l=0.86, h=1.55, mat="porta", z=0.0):
    p.caixa("madeira2", (0, y, z + h / 2 + 0.03), (l + 0.2, 0.12, h + 0.14), bisel=0.03)
    p.caixa(mat, (0, y - 0.05, z + h / 2), (l, 0.1, h), bisel=0.02)
    p.esfera("ouro", (l * 0.32, y - 0.13, z + h * 0.48), 0.055, seg=6)


# ================================================================== ceu
with k.peca("casa_ceu") as p:  # cabana redonda pendurada num balao de retalhos
    p.torno("cal", [(0.0, 0.0), (1.95, 0.0), (2.0, 0.35), (1.86, 1.9), (0.0, 1.9)], seg=12)
    anel(p, "vime", 1.99, 0.12, 0.13, 12)
    p.torno("telha", [(2.45, 1.72), (2.5, 1.86), (1.25, 2.72), (0.32, 3.1), (0.0, 3.12)], seg=12)
    p.torno("telha2", [(2.36, 1.68), (2.5, 1.8), (2.3, 1.9)], seg=12)
    porta(p, -1.86)
    janela(p, -1.5, -1.15, 1.08, -52); janela(p, 1.5, -1.15, 1.08, 52); janela(p, 0, 1.92, 1.1, 180)
    for i in range(4):
        a = pi / 4 + i * pi / 2
        p.capsula("corda", polar(a, 1.7, 2.2), polar(a, 0.55, 4.05), 0.04, seg=5)
    balao(p, 0, 0, 5.75, 1.85, ["pano", "pano2", "pano3"])
    p.caixa("cal2", (1.15, 0.7, 2.75), (0.42, 0.42, 0.9), bisel=0.03)
    p.esfera("nuvem", (1.2, 0.72, 3.45), 0.3, seg=8); p.esfera("nuvem", (1.42, 0.8, 3.8), 0.22, seg=8)

with k.peca("casa_ceu2") as p:  # sobradinho com um guarda-chuva no lugar do telhado
    p.torno("cal2", [(0.0, 0.0), (1.6, 0.0), (1.62, 0.3), (1.5, 1.75), (1.66, 1.9), (1.66, 2.05), (1.42, 2.1), (1.36, 3.35), (0.0, 3.35)], seg=10)
    anel(p, "madeira", 1.68, 1.96, 0.09, 10)
    for i in range(8):
        p.torno(["pano4", "pano2"][i % 2], [(2.5, 3.1), (2.35, 3.55), (1.7, 4.2), (0.9, 4.55), (0.0, 4.68)], seg=2, rot=(0, 0, i * 45), arco=45)
        p.esfera("ouro", polar(math.radians(i * 45), 2.5, 3.08), 0.08, seg=6)
    p.capsula("madeira2", (0, 0, 4.6), (0, 0, 5.15), 0.07, 0.05, seg=6); p.esfera("ouro", (0, 0, 5.2), 0.12, seg=8)
    porta(p, -1.52, 0.8, 1.45, "pano5")
    janela(p, 0, -1.38, 2.72, 0, 0.7, 0.62); janela(p, 1.3, -0.72, 1.0, 60); janela(p, -1.3, -0.72, 1.0, -60); janela(p, 1.22, 0.55, 2.7, 114)
    for i in range(3):  # floreira
        p.esfera(["rosa2", "pano3", "pano"][i], (-0.28 + i * 0.28, -1.52, 2.36), 0.11, seg=6)
    p.caixa("madeira", (0, -1.5, 2.24), (0.95, 0.26, 0.16), bisel=0.02)

with k.peca("prefeitura_ceu") as p:  # a prefeitura e um cesto de roupa gigante, com o varal saindo dos dois lados
    for i in range(7):
        r = 2.75 + 0.16 * i - (0.1 if i % 2 else 0)
        anel(p, "vime" if i % 2 else "vime2", r, 0.22 + i * 0.4, 0.22, 16)
    p.torno("vime", [(0.0, 0.0), (2.7, 0.0), (3.55, 2.75), (3.3, 2.8), (0.0, 2.5)], seg=16)
    anel(p, "vime2", 3.62, 2.9, 0.2, 16)
    for i, (m, x, y, r) in enumerate([("pano2", -1.4, 0.2, 1.5), ("pano4", 1.2, 0.5, 1.45), ("pano", 0.1, -0.9, 1.3), ("pano3", -0.2, 1.3, 1.35), ("pano5", 1.7, -1.1, 0.95), ("pano6", -1.8, -1.2, 0.9)]):
        p.esfera(m, (x, y, 2.75 + 0.18 * (i % 3)), (r, r * 0.9, r * 0.62), rot=(8 * i, 6 * i, 40 * i), seg=9)
    porta(p, -3.02, 1.25, 1.95, "pano4"); p.caixa("tabua", (0, -3.5, 2.42), (2.5, 0.16, 0.6), (-8, 0, 0), bisel=0.04)
    for x in (-0.8, -0.27, 0.27, 0.8):
        p.caixa("madeira2", (x, -3.6, 2.43), (0.32, 0.05, 0.3), (-8, 0, 0), bisel=0.02)
    for s in (-1, 1):
        janela(p, s * 2.45, -1.95, 1.35, s * 52, 0.62, 0.7)
        p.capsula("madeira2", (s * 3.5, 0, 2.2), (s * 3.7, 0, 5.4), 0.12, 0.09, seg=6)
        p.esfera("ouro", (s * 3.7, 0, 5.5), 0.16, seg=8)
    p.capsula("corda", (-3.7, 0, 5.25), (0, 0, 4.85), 0.045, seg=5); p.capsula("corda", (0, 0, 4.85), (3.7, 0, 5.25), 0.045, seg=5)
    for i, x in enumerate([-2.8, -1.7, -0.6, 0.6, 1.7, 2.8]):
        z = 4.85 + abs(x) * 0.108
        p.placa(["pano", "pano3", "pano4", "pano5", "pano6", "pano2"][i], [(-0.36, 0), (0.36, 0), (0.3, -0.78), (0, -0.62), (-0.3, -0.78)], 0.04, (x, 0, z))


def roupa(p, tipo, x, z, m, m2="pano2"):
    if tipo == 0:  # camisa
        p.placa(m, [(-0.3, 0), (0.3, 0), (0.62, -0.3), (0.45, -0.46), (0.31, -0.32), (0.31, -0.98), (-0.31, -0.98), (-0.31, -0.32), (-0.45, -0.46), (-0.62, -0.3)], 0.05, (x, 0, z))
        p.placa(m2, [(-0.31, -0.6), (0.31, -0.6), (0.31, -0.74), (-0.31, -0.74)], 0.07, (x, 0, z))
    elif tipo == 1:  # calca
        p.placa(m, [(-0.31, 0), (0.31, 0), (0.36, -1.15), (0.07, -1.15), (0, -0.42), (-0.07, -1.15), (-0.36, -1.15)], 0.05, (x, 0, z))
    elif tipo == 2:  # meia
        p.placa(m, [(-0.12, 0), (0.12, 0), (0.12, -0.5), (0.36, -0.62), (0.34, -0.8), (-0.12, -0.78)], 0.05, (x, 0, z)); p.placa(m2, [(-0.13, 0), (0.13, 0), (0.13, -0.14), (-0.13, -0.14)], 0.07, (x, 0, z))
    elif tipo == 3:  # cueca de bolinha
        p.placa(m, [(-0.4, 0), (0.4, 0), (0.36, -0.3), (0.12, -0.52), (-0.12, -0.52), (-0.36, -0.3)], 0.05, (x, 0, z))
        for a, b in ((-0.2, -0.16), (0.12, -0.12), (0.0, -0.36), (0.26, -0.24)):
            p.esfera(m2, (x + a, 0, z + b), (0.05, 0.045, 0.05), seg=6)
    else:  # lencol
        p.placa(m, [(-0.75, 0), (0.75, 0), (0.7, -1.25), (0.35, -1.12), (0, -1.28), (-0.35, -1.12), (-0.7, -1.25)], 0.04, (x, 0, z))
    for d in (-0.2, 0.2) if tipo != 2 else (0,):
        p.caixa("madeira", (x + d, 0, z + 0.02), (0.05, 0.1, 0.16), bisel=0.005)


def varal(p, itens, comp=6.4, alto=2.35):
    for s in (-1, 1):
        p.capsula("madeira2", (s * comp / 2, 0, -0.2), (s * comp / 2, 0, alto), 0.085, 0.065, seg=6)
        p.capsula("madeira2", (s * comp / 2, -0.42, alto - 0.12), (s * comp / 2, 0.42, alto - 0.12), 0.05, seg=5)
    n = 8
    f = lambda x: alto - 0.12 - 0.22 * (1 - (2 * x / comp) ** 2)
    for i in range(n):
        a, b = -comp / 2 + comp * i / n, -comp / 2 + comp * (i + 1) / n
        p.capsula("corda", (a, 0, f(a)), (b, 0, f(b)), 0.022, seg=4)
    for t, x, m, m2 in itens:
        roupa(p, t, x, f(x), m, m2)


with k.peca("varal_ceu") as p:
    varal(p, [(0, -2.3, "pano", "pano2"), (1, -1.1, "pano4", "pano2"), (3, 0.1, "pano2", "pano"), (2, 0.95, "pano3", "pano2"), (2, 1.45, "pano3", "pano2"), (0, 2.4, "pano5", "pano3")])
with k.peca("varal_ceu2") as p:
    varal(p, [(4, -2.0, "pano2", "pano2"), (0, -0.4, "pano6", "pano3"), (1, 0.75, "pano", "pano2"), (4, 2.15, "pano4", "pano2")])
with k.peca("roupa_solta") as p:  # montinho de roupa que o urubu deixou cair
    p.esfera("pano4", (0, 0, 0.16), (0.52, 0.42, 0.2), rot=(6, 4, 20), seg=8); p.esfera("pano", (0.18, -0.12, 0.3), (0.34, 0.26, 0.14), rot=(-12, 8, 50), seg=7); p.placa("pano3", [(-0.12, 0), (0.12, 0), (0.12, -0.42), (0.34, -0.54), (0.3, -0.7), (-0.12, -0.66)], 0.06, (-0.2, -0.1, 0.42), (70, 10, 30))
    p.capsula("madeira", (0.4, 0.2, 0.05), (0.5, 0.36, 0.05), 0.04, seg=5)


def tronco(p, pts, r0, r1, mat="galho"):
    for i in range(len(pts) - 1):
        a, b = i / (len(pts) - 1), (i + 1) / (len(pts) - 1)
        p.capsula(mat, pts[i], pts[i + 1], r0 + (r1 - r0) * a, r0 + (r1 - r0) * b, seg=7)


with k.peca("arvore_nuvem") as p:  # no lugar da copa, nuvem
    tronco(p, [(0, 0, -0.2), (0.12, 0.05, 1.1), (-0.1, 0.0, 2.2), (0.15, 0.1, 3.2)], 0.3, 0.14, "galho")
    tronco(p, [(-0.06, 0, 1.9), (-0.85, 0.1, 2.7)], 0.12, 0.06, "galho"); tronco(p, [(0.0, 0, 2.2), (0.8, -0.2, 3.0)], 0.12, 0.06, "galho")
    for x, y, z, r in ((0.1, 0.1, 3.9, 1.15), (-0.95, 0.15, 3.15, 0.78), (0.95, -0.2, 3.35, 0.82), (0.1, -0.75, 3.5, 0.72), (0.0, 0.85, 3.5, 0.72)):
        p.esfera("nuvem", (x, y, z), (r, r * 0.95, r * 0.72), seg=9)
    p.esfera("nuvem2", (0.05, 0, 3.05), (1.25, 1.1, 0.4), seg=9)
with k.peca("arvore_nuvem2") as p:  # algodao-doce
    tronco(p, [(0, 0, -0.2), (-0.15, 0, 1.5), (0.1, 0.1, 3.0), (0, 0, 4.4)], 0.26, 0.1, "galho2")
    for x, y, z, r in ((0, 0, 5.3, 0.8), (0.1, 0.1, 4.5, 1.15), (-0.1, -0.05, 3.55, 1.4)):
        p.esfera("rosa", (x, y, z), (r, r, r * 0.58), seg=9)
    for i in range(5):
        a = i * 2 * pi / 5
        p.esfera("rosa2", (cos(a) * 1.05, sin(a) * 1.05, 3.3), (0.55, 0.55, 0.36), seg=7)
with k.peca("moita_nuvem") as p:
    for x, y, z, r in ((0, 0, 0.3, 0.55), (0.45, 0.1, 0.22, 0.38), (-0.42, 0.05, 0.24, 0.42), (0.05, -0.35, 0.2, 0.34)):
        p.esfera("nuvem" if x <= 0 else "rosa", (x, y, z), (r, r, r * 0.7), seg=8)
    for i in range(4):
        p.esfera("ouro", polar(i * 1.7, 0.42, 0.5), 0.06, seg=6)
with k.peca("catavento_ceu") as p:
    p.capsula("marmore", (0, 0, -0.2), (0, 0, 5.2), 0.13, 0.09, seg=8); p.torno("marmore2", [(0.0, 0.0), (0.55, 0.0), (0.5, 0.18), (0.24, 0.3), (0.0, 0.3)], seg=9)
    p.esfera("ouro", (0, -0.16, 5.2), 0.2, seg=8)
with k.peca("catavento_pas") as p:  # gira em volta do eixo Y; o centro fica na origem
    for i in range(6):
        a = i * pi / 3
        c = ["pano", "pano3", "pano4", "pano5", "pano6", "pano2"][i]
        pts = [(cos(a + d) * r, sin(a + d) * r) for r, d in ((0.12, 0), (0.95, -0.06), (1.55, 0.18), (1.2, 0.5))]
        p.placa(c, pts, 0.06, (0, 0, 0), (0, 0, 0))
with k.peca("estatua_voo") as p:  # menino de asas abertas; o rosto foi raspado
    p.torno("marmore2", [(0.0, 0.0), (1.25, 0.0), (1.2, 0.25), (0.95, 0.35), (0.9, 1.0), (1.05, 1.12), (0.0, 1.15)], seg=8)
    p.capsula("marmore", (0.0, 0.05, 1.15), (0.05, 0.0, 2.2), 0.24, 0.3, seg=8); p.capsula("marmore", (0.1, 0.1, 1.2), (0.45, 0.5, 1.9), 0.13, 0.16, seg=7)
    p.esfera("marmore", (0.06, -0.1, 2.85), (0.42, 0.42, 0.44), seg=10); p.capsula("marmore", (0, -0.05, 2.25), (0.05, -0.1, 2.5), 0.24, 0.2, seg=8)
    for s in (-1, 1):
        p.capsula("marmore", (s * 0.25, 0, 2.25), (s * 1.0, -0.15, 2.55), 0.11, 0.08, seg=6)
        for i in range(4):
            p.placa("marmore2" if i % 2 else "marmore", [(0, 0), (s * (1.5 - i * 0.12), 0.75 - i * 0.42), (s * (1.62 - i * 0.12), 0.45 - i * 0.42), (s * 0.2, -0.2)], 0.09, (s * 0.12, 0.3 + i * 0.03, 2.2))
    p.caixa("ouro2", (0, -1.0, 0.68), (0.9, 0.1, 0.36), bisel=0.02)
with k.peca("poste_ceu") as p:
    p.capsula("madeira2", (0, 0, -0.1), (0, 0, 2.5), 0.08, 0.06, seg=6); p.capsula("madeira2", (0, 0, 2.45), (0.5, 0, 2.7), 0.05, 0.04, seg=5)
    p.capsula("corda", (0.5, 0, 2.7), (0.5, 0, 2.42), 0.018, seg=4)
    for i in range(5):
        a = pi / 2 + i * 2 * pi / 5
        p.capsula("vidro", (0.5, 0, 2.2), (0.5 + cos(a) * 0.25, 0, 2.2 + sin(a) * 0.25), 0.09, 0.03, seg=5)
    p.esfera("vidro", (0.5, 0, 2.2), 0.13, seg=7)
with k.peca("ponte_ceu") as p:  # 2 m de ponte, ao longo de Y; o piso fica em z = 0
    for i in range(5):
        p.caixa("tabua" if i % 2 else "madeira", (rnd.uniform(-0.05, 0.05), -0.8 + i * 0.4, -0.05), (2.1, 0.33, 0.09), (0, rnd.uniform(-1.5, 1.5), rnd.uniform(-2, 2)), bisel=0.015)
    for s in (-1, 1):
        p.capsula("corda", (s * 0.98, -1, -0.06), (s * 0.98, 1, -0.06), 0.045, seg=5); p.capsula("corda", (s * 1.05, -1, 0.95), (s * 1.05, 1, 0.95), 0.035, seg=5)
        p.capsula("madeira2", (s * 1.05, -0.6, -0.15), (s * 1.05, -0.6, 1.02), 0.05, seg=5); p.capsula("corda", (s * 1.05, -0.6, 0.0), (s * 1.05, 0.95, 0.95), 0.02, seg=4)
with k.peca("aro_voo") as p:  # aro de passar voando, em pe
    for i in range(18):
        a, b = i * 2 * pi / 18, (i + 1) * 2 * pi / 18
        p.capsula("ouro" if i % 3 else "pano", (cos(a) * 2.1, 0, sin(a) * 2.1), (cos(b) * 2.1, 0, sin(b) * 2.1), 0.13, seg=6)
    for s in (-1, 1):
        for i in range(3):
            p.placa("pano2" if i % 2 else "nuvem", [(0, 0), (s * (0.95 - i * 0.18), 0.42 - i * 0.26), (s * (0.9 - i * 0.18), 0.14 - i * 0.26), (s * 0.05, -0.16)], 0.06, (s * 2.12, 0, 0.1))
with k.peca("para_raio") as p:
    p.torno("marmore2", [(0.0, 0.0), (0.8, 0.0), (0.7, 0.4), (0.35, 0.6), (0.0, 0.6)], seg=8); p.capsula("cobre", (0, 0, 0.5), (0, 0, 5.4), 0.13, 0.05, seg=7)
    for i, z in enumerate((1.6, 2.2, 2.8, 3.4, 4.0)):
        p.torno("cobre" if i % 2 else "metal", [(0.0, z - 0.08), (0.52 - i * 0.06, z - 0.05), (0.52 - i * 0.06, z + 0.05), (0.0, z + 0.08)], seg=9)
    p.esfera("brilho", (0, 0, 5.5), 0.26, seg=8)
with k.peca("ninho_rei") as p:  # ninho do Urubu-Rei: aberto na frente
    r2 = random.Random(3)
    for i in range(64):
        a = 0.5 * pi + (r2.random() - 0.5) * 2 * pi * 0.8
        r, z = 4.2 + r2.uniform(-0.5, 0.5), r2.uniform(0.1, 1.5)
        x, y, _ = polar(a, r); t = a + pi / 2 + r2.uniform(-0.5, 0.5); c = r2.uniform(0.9, 1.7)
        p.capsula(["galho", "galho2", "madeira"][i % 3], (x - cos(t) * c, y - sin(t) * c, z + r2.uniform(-0.25, 0.25)), (x + cos(t) * c, y + sin(t) * c, z + r2.uniform(-0.25, 0.25)), r2.uniform(0.07, 0.13), 0.05, seg=5)
    for i, (a, m) in enumerate([(0.3, "pano"), (1.1, "pano4"), (1.9, "pano3"), (2.7, "pano5"), (3.2, "pano6")]):
        x, y, _ = polar(a, 4.0); p.esfera(m, (x, y, 1.35), (0.55, 0.4, 0.22), rot=(20, 0, math.degrees(a)), seg=7)
    for a in (0.7, 2.3):
        x, y, _ = polar(a, 3.5); p.capsula("osso", (x - 0.35, y, 0.2), (x + 0.35, y + 0.2, 0.25), 0.07, seg=5)
with k.peca("pilar_ceu") as p:
    p.torno("marmore", [(0.0, 0.0), (0.72, 0.0), (0.72, 0.22), (0.5, 0.34), (0.42, 3.6), (0.62, 3.8), (0.72, 4.05), (0.0, 4.05)], seg=9); anel(p, "ouro", 0.5, 0.42, 0.06, 9); anel(p, "ouro", 0.46, 3.5, 0.06, 9)
with k.peca("pilar_ceu2") as p:  # quebrado
    p.torno("marmore", [(0.0, 0.0), (0.72, 0.0), (0.72, 0.22), (0.5, 0.34), (0.45, 1.9), (0.3, 2.25), (0.0, 2.05)], seg=9); p.torno("marmore2", [(0.0, -0.7), (0.43, -0.7), (0.42, 0.7), (0.0, 0.6)], seg=9, pos=(1.2, 0.3, 0.42), rot=(88, 0, 62)); anel(p, "ouro", 0.5, 0.42, 0.06, 9)
with k.peca("banca_pipa") as p:
    p.caixa("tabua", (0, 0, 0.85), (2.4, 0.9, 0.12), bisel=0.03)
    for x in (-1.05, 1.05):
        p.capsula("madeira2", (x, 0.35, -0.1), (x, 0.35, 2.6), 0.07, 0.055, seg=6); p.capsula("madeira2", (x, -0.32, -0.1), (x, -0.32, 0.82), 0.06, seg=5)
    for i in range(6):
        p.placa(["pano", "pano2"][i % 2], [(-0.21, 0), (0.21, 0), (0.21, -0.1), (0, -0.24), (-0.21, -0.1)], 0.9, (-1.05 + i * 0.42, 0.0, 2.55), (8, 0, 0))
    for i, (x, m, n) in enumerate([(-0.75, "pano4", "pano3"), (0, "pano5", "pano"), (0.75, "pano6", "pano2")]):
        p.placa(m, [(0, 0.42), (0.3, 0), (0, -0.42), (-0.3, 0)], 0.04, (x, 0.3, 1.75)); p.placa(n, [(0, 0.42), (0.3, 0), (0, 0)], 0.055, (x, 0.3, 1.75))
        for q in range(3):
            p.esfera(n, (x + 0.05 * (-1) ** q, 0.28, 1.25 - q * 0.12), (0.07, 0.03, 0.04), seg=5)
    p.esfera("corda", (0.8, -0.1, 1.02), (0.15, 0.15, 0.12), seg=7); p.esfera("pano", (-0.85, -0.1, 1.0), (0.13, 0.13, 0.1), seg=7)
with k.peca("pipa") as p:
    p.placa("pano4", [(0, 0.8), (0.58, 0.1), (0, 0.1)], 0.05); p.placa("pano3", [(0, 0.8), (0, 0.1), (-0.58, 0.1)], 0.05); p.placa("pano", [(0.58, 0.1), (0, -0.8), (0, 0.1)], 0.05); p.placa("pano2", [(0, 0.1), (0, -0.8), (-0.58, 0.1)], 0.05)
    for i in range(6):
        p.placa(["pano", "pano3", "pano4"][i % 3], [(-0.14, 0.08), (0.14, -0.08), (0.14, 0.08), (-0.14, -0.08)], 0.04, (0.12 * sin(i * 1.3), 0, -1.05 - i * 0.3))
with k.peca("nuvem_a") as p:
    for x, y, z, r in ((0, 0, 0.5, 1.5), (1.5, 0.2, 0.3, 1.05), (-1.45, -0.1, 0.35, 1.15), (0.6, -0.9, 0.2, 0.95), (-0.5, 0.95, 0.25, 0.9), (2.4, 0.1, 0.1, 0.6)):
        p.esfera("nuvem", (x, y, z), (r, r * 0.95, r * 0.66), seg=9)
with k.peca("nuvem_b") as p:
    for x, y, z, r in ((0, 0, 0.7, 1.9), (2.1, 0.5, 0.3, 1.3), (-2.2, 0.1, 0.4, 1.4), (0.8, 1.5, 0.2, 1.2), (-0.7, -1.5, 0.2, 1.25), (-3.4, -0.2, 0.1, 0.8), (0.3, 0.1, 1.7, 1.0)):
        p.esfera("nuvem" if z > 0.25 else "nuvem2", (x, y, z), (r, r * 0.95, r * 0.6), seg=9)
with k.peca("placa_ceu") as p:
    p.capsula("madeira2", (0, 0, -0.2), (0, 0, 2.1), 0.075, 0.06, seg=6); p.caixa("tabua", (0.15, -0.08, 1.75), (1.7, 0.1, 0.55), (0, 2, 0), bisel=0.03); p.placa("nuvem", [(0, 0.2), (0.22, 0.12), (0.34, -0.06), (0.2, -0.16), (-0.24, -0.16), (-0.34, -0.02), (-0.2, 0.14)], 0.05, (-0.3, -0.16, 1.76)); p.placa("porta", [(0.0, 0.2), (0.2, 0), (0.07, 0), (0.07, -0.18), (-0.07, -0.18), (-0.07, 0), (-0.2, 0)], 0.05, (0.5, -0.16, 1.74))

# ================================================================== fundo do lago
def limos(p, pts, r=0.22):
    for i, (x, y, z) in enumerate(pts):
        p.esfera("limo" if i % 2 else "limo2", (x, y, z), (r * 1.3, r * 1.1, r * 0.5), seg=6)


with k.peca("ruina_coluna") as p:
    p.torno("ruina", [(0.0, 0.0), (0.85, 0.0), (0.85, 0.28), (0.6, 0.42), (0.5, 4.2), (0.72, 4.42), (0.85, 4.75), (0.0, 4.75)], seg=9); limos(p, [(0.5, -0.3, 0.42), (-0.55, 0.2, 0.44), (0.3, 0.4, 4.78), (-0.4, -0.2, 4.8)]); anel(p, "azulejo", 0.55, 2.3, 0.09, 9)
with k.peca("ruina_coluna2") as p:
    p.torno("ruina2", [(0.0, 0.0), (0.85, 0.0), (0.85, 0.28), (0.6, 0.42), (0.54, 1.7), (0.38, 2.15), (0.0, 1.9)], seg=9); p.torno("ruina", [(0.0, -0.8), (0.52, -0.8), (0.5, 0.8), (0.0, 0.65)], seg=9, pos=(1.5, 0.5, 0.45), rot=(86, 0, 70)); limos(p, [(0.4, 0.3, 0.44), (1.5, 0.5, 0.95), (-0.2, 0.1, 2.0)])
with k.peca("ruina_arco") as p:
    for s in (-1, 1):
        p.caixa("ruina", (s * 1.95, 0, 1.5), (0.95, 1.0, 3.0), bisel=0.06); p.caixa("ruina2", (s * 1.95, 0, 0.18), (1.2, 1.25, 0.36), bisel=0.05); p.caixa("ruina2", (s * 1.95, 0, 3.05), (1.15, 1.2, 0.26), bisel=0.04)
    for i in range(7):
        a = pi * (i + 0.5) / 7
        p.caixa("ruina" if i % 2 else "ruina2", (cos(a) * 1.9, 0, 3.15 + sin(a) * 1.75), (0.66, 0.95, 0.92), (0, 90 - math.degrees(a), 0), bisel=0.05)
    p.placa("azulejo", [(0, 0.3), (0.3, 0), (0, -0.3), (-0.3, 0)], 1.05, (0, 0, 4.95)); limos(p, [(1.8, 0.2, 3.22), (-2.0, -0.2, 3.22), (-1.2, 0.1, 4.8), (0.8, 0, 5.2)], 0.26)
with k.peca("ruina_casa") as p:  # casinha sem telhado: porta, janela e uma parede no chao
    e = 0.3
    p.caixa("ruina2", (0, 0, 0.06), (5.2, 4.4, 0.2), bisel=0.04)
    p.caixa("ruina", (-1.65, -2.0, 1.2), (1.6, e, 2.3), bisel=0.05); p.caixa("ruina", (1.65, -2.0, 0.95), (1.6, e, 1.8), bisel=0.05); p.caixa("ruina2", (-0.1, -2.0, 2.45), (2.6, e + 0.08, 0.3), (0, 5, 0), bisel=0.04)
    p.caixa("ruina", (-2.35, 0, 1.45), (e, 4.0, 2.8), bisel=0.05); p.caixa("ruina", (2.35, 0.9, 0.8), (e, 2.2, 1.5), bisel=0.05); p.caixa("ruina", (0.2, 2.0, 1.1), (4.6, e, 2.1), bisel=0.05)
    p.caixa("azulejo", (-2.18, -0.2, 0.75), (0.08, 3.2, 0.5), bisel=0.01); p.caixa("azulejo2", (0.2, 1.82, 0.75), (4.0, 0.08, 0.5), bisel=0.01)
    p.caixa("limo2", (-2.52, 0.4, 1.7), (0.06, 0.8, 0.9), bisel=0.01); p.capsula("madeira2", (-2.3, -1.0, 2.8), (1.6, 0.4, 0.5), 0.12, 0.1, seg=6)
    for x, y in ((0.9, 0.6), (1.5, -0.4)):
        p.pedra("ruina2", (x, y, 0.3), 0.36, ruido=0.12)
    limos(p, [(-1.7, -2.0, 2.4), (-2.35, 1.2, 2.9), (0.8, 2.0, 2.2), (2.3, 0.6, 1.58)], 0.28)
with k.peca("ruina_casa2") as p:  # torre partida com o relogio parado
    p.torno("ruina", [(0.0, 0.0), (2.1, 0.0), (2.1, 0.4), (1.8, 0.55), (1.7, 5.0), (1.5, 5.4), (1.2, 5.0), (0.0, 4.6)], seg=9)
    for i in range(5):
        p.caixa("ruina2", (*polar(i * 1.25 + 0.4, 1.68)[:2], 5.1 + 0.3 * (i % 3)), (0.7, 0.45, 0.8 + 0.3 * (i % 2)), (0, 0, math.degrees(i * 1.25 + 0.4) + 90), bisel=0.05)
    p.caixa("madeira2", (0, -1.84, 1.0), (1.1, 0.2, 1.9), bisel=0.03); p.torno("azulejo2", [(0.0, 0.0), (0.82, 0.0), (0.82, 0.14), (0.0, 0.14)], seg=12, pos=(0, -1.66, 3.6), rot=(90, 0, 0)); anel_z = 3.6
    for i in range(12):
        a = i * pi / 6
        p.caixa("bronze", (cos(a) * 0.68, -1.84, anel_z + sin(a) * 0.68), (0.07, 0.05, 0.14), (0, 90 - math.degrees(a), 0), bisel=0.005)
    p.capsula("preto", (0, -1.88, anel_z), (0.0, -1.88, anel_z + 0.52), 0.035, seg=4); p.capsula("preto", (0, -1.88, anel_z), (-0.34, -1.88, anel_z + 0.12), 0.045, seg=4)
    limos(p, [(1.4, -1.0, 0.6), (-1.5, 0.9, 0.62), (1.0, 1.0, 5.2), (-1.2, -0.6, 5.3)], 0.3)
with k.peca("ruina_muro") as p:
    for i, (x, h) in enumerate([(-1.2, 1.7), (-0.4, 1.25), (0.4, 0.85), (1.2, 1.35)]):
        p.caixa("ruina" if i % 2 else "ruina2", (x, 0, h / 2), (0.84, 0.5, h), (0, 0, rnd.uniform(-3, 3)), bisel=0.05)
    p.caixa("azulejo", (-0.8, -0.27, 0.6), (1.5, 0.06, 0.34), bisel=0.01); limos(p, [(-1.2, 0, 1.74), (1.2, 0.1, 1.4)], 0.26)
with k.peca("ruina_fonte") as p:  # a fonte que ganhou o premio
    p.torno("ruina", [(0.0, 0.0), (2.9, 0.0), (3.0, 0.7), (2.75, 0.75), (2.6, 0.35), (0.0, 0.3)], seg=12); anel(p, "azulejo", 3.0, 0.36, 0.13, 12)
    p.torno("ruina2", [(0.0, 0.3), (0.55, 0.3), (0.32, 1.6), (1.35, 1.95), (1.4, 2.12), (0.25, 2.0), (0.2, 2.7), (0.7, 2.9), (0.0, 2.95)], seg=10); p.torno("bronze", [(0.0, 0.0), (0.3, 0.0), (0.36, 0.55), (0.0, 0.6)], seg=9, pos=(0, 0, 2.95)); p.caixa("azulejo3", (0, -3.02, 0.36), (0.95, 0.1, 0.42), bisel=0.02); limos(p, [(1.8, 1.8, 0.78), (-2.4, 1.0, 0.8), (0.9, -0.6, 2.14)], 0.3)
with k.peca("torneira_rei") as p:  # seis metros de torneira; a roda e outra peca, no alto
    p.torno("ruina2", [(0.0, 0.0), (2.6, 0.0), (2.6, 0.5), (2.1, 0.75), (1.7, 0.8), (0.0, 0.8)], seg=10); p.capsula("bronze", (0, 0.6, 0.5), (0, 0.6, 5.0), 0.85, 0.72, seg=10); anel_ = [(0.95, 1.4), (0.95, 3.0)]
    for r, z in anel_:
        p.torno("bronze2", [(0.0, z - 0.16), (r, z - 0.14), (r, z + 0.14), (0.0, z + 0.16)], seg=10, pos=(0, 0.6, 0))
    p.capsula("bronze", (0, 0.6, 4.7), (0, -1.6, 4.85), 0.68, 0.62, seg=10); p.capsula("bronze", (0, -1.6, 4.85), (0, -2.35, 3.9), 0.62, 0.55, seg=10); p.torno("bronze2", [(0.0, -0.2), (0.72, -0.2), (0.68, 0.22), (0.0, 0.22)], seg=10, pos=(0, -2.4, 3.55))
    p.capsula("bronze2", (0, 0.6, 5.2), (0, 0.6, 6.15), 0.3, 0.22, seg=8); p.esfera("verdete", (0.45, 0.2, 4.0), (0.42, 0.5, 0.6), seg=8); p.esfera("verdete", (-0.4, -0.7, 5.25), (0.45, 0.6, 0.3), seg=8); limos(p, [(1.6, -1.2, 0.86), (-1.8, 0.8, 0.86), (0.3, -1.3, 5.45)], 0.34)
with k.peca("torneira_roda") as p:  # deitada, centro na origem
    for i in range(12):
        a, b = i * pi / 6, (i + 1) * pi / 6
        p.capsula("vermelho", polar(a, 1.35), polar(b, 1.35), 0.17, seg=6)
    for i in range(3):
        a = i * pi / 3
        p.capsula("vermelho", polar(a, 1.35), polar(a + pi, 1.35), 0.12, seg=6)
    p.esfera("azulejo", (0, 0, 0.1), (0.36, 0.36, 0.22), seg=9)
with k.peca("base_ar") as p:  # solta ar: a bolha em volta e feita no jogo
    p.torno("verdete", [(0.0, 0.0), (1.1, 0.0), (1.15, 0.22), (0.7, 0.34), (0.0, 0.34)], seg=10)
    for i in range(5):
        a = i * 2 * pi / 5
        p.placa("azulejo2", [(-0.42, 0), (0.42, 0), (0.3, 0.72), (0, 0.9), (-0.3, 0.72)], 0.1, polar(a, 1.05, 0.12), (-28, 0, math.degrees(a) + 90))
    p.torno("bronze", [(0.0, 0.0), (0.3, 0.0), (0.2, 0.5), (0.34, 0.62), (0.0, 0.62)], seg=8, pos=(0, 0, 0.3))
with k.peca("alga_fita") as p:
    for i in range(5):
        a = i * 1.27; x, y, _ = polar(a, 0.28); h = 2.6 + (i * 0.73) % 1.9
        pts = [(x + sin(z * 1.7 + i) * 0.22, y + cos(z * 1.4 + i) * 0.16, z * h) for z in (0, 0.25, 0.5, 0.75, 1.0)]
        for q in range(4):
            r = 0.17 - q * 0.03
            p.capsula("alga" if i % 2 else "alga2", pts[q], pts[q + 1], r, r - 0.03, seg=4)
with k.peca("alga_tufo") as p:
    for i in range(8):
        a = i * pi / 4 + 0.2
        p.capsula("algab" if i % 3 == 0 else "alga", polar(a, 0.1), (*polar(a, 0.55)[:2], 0.55 + 0.25 * (i % 3)), 0.09, 0.025, seg=4)
with k.peca("lirio_fundo") as p:
    p.capsula("alga2", (0, 0, 0), (0.06, 0.02, 0.8), 0.05, 0.035, seg=5)
    for i in range(6):
        a = i * pi / 3
        p.capsula("lirio", (0.06, 0.02, 0.82), (0.06 + cos(a) * 0.36, 0.02 + sin(a) * 0.36, 1.08), 0.09, 0.03, seg=5)
    p.esfera("vidro", (0.06, 0.02, 0.98), 0.12, seg=7)
    for a in (0.5, 2.8):
        p.esfera("alga", (*polar(a, 0.34)[:2], 0.06), (0.3, 0.2, 0.04), rot=(0, 0, math.degrees(a)), seg=6)
with k.peca("pedra_lodo") as p:
    p.pedra("ruina3", (0, 0, 0.35), (0.85, 0.7, 0.55), ruido=0.14); p.pedra("lodo", (0.75, 0.3, 0.18), (0.4, 0.36, 0.28), ruido=0.12); limos(p, [(0.1, 0, 0.86), (-0.4, 0.2, 0.66)], 0.28)
with k.peca("estatua_prefeito") as p:  # aponta para o relogio: ja, ja ele fecha
    p.torno("ruina2", [(0.0, 0.0), (1.3, 0.0), (1.25, 0.3), (1.0, 0.4), (0.95, 1.1), (1.1, 1.25), (0.0, 1.28)], seg=8); p.caixa("bronze", (0, -1.0, 0.72), (1.0, 0.1, 0.4), bisel=0.02)
    for s in (-1, 1):
        p.capsula("ruina", (s * 0.28, 0, 1.28), (s * 0.26, 0, 1.75), 0.2, 0.22, seg=7)
    p.esfera("ruina", (0, 0, 2.3), (0.72, 0.66, 0.74), seg=10); p.esfera("ruina", (0, -0.06, 3.2), (0.44, 0.44, 0.42), seg=10); p.torno("ruina2", [(0.0, 0.0), (0.6, 0.0), (0.6, 0.1), (0.38, 0.12), (0.36, 0.7), (0.0, 0.72)], seg=10, pos=(0, 0, 3.5)); p.capsula("ruina2", (-0.24, -0.5, 3.1), (0.24, -0.5, 3.1), 0.09, seg=6)
    p.capsula("ruina", (-0.62, 0, 2.6), (-0.3, -0.72, 2.45), 0.16, 0.13, seg=7); p.capsula("ruina", (0.62, 0, 2.6), (0.1, -0.86, 2.72), 0.16, 0.12, seg=7); p.torno("bronze", [(0.0, 0.0), (0.15, 0.0), (0.15, 0.08), (0.0, 0.08)], seg=8, pos=(-0.26, -0.82, 2.5), rot=(60, 0, 0)); limos(p, [(0.5, 0, 2.9), (-0.3, 0.2, 4.2), (0.8, -0.3, 1.3)], 0.24)
with k.peca("placa_azulejo") as p:  # mural de azulejo que conta um pedaco da historia
    p.caixa("ruina", (0, 0.06, 1.15), (3.1, 0.3, 2.3), bisel=0.05)
    for i in range(5):
        for j in range(3):
            p.caixa("azulejo2" if (i + j) % 2 else "azulejo", (-1.12 + i * 0.56, -0.12, 0.58 + j * 0.56), (0.52, 0.06, 0.52), bisel=0.01)
    p.placa("bronze", [(-0.5, 0.1), (0.1, 0.1), (0.1, 0.3), (0.3, 0.3), (0.3, -0.05), (0.45, -0.05), (0.45, -0.3), (0.12, -0.3), (0.12, -0.12), (-0.5, -0.12)], 0.06, (0, -0.17, 1.35)); p.placa("agua", [(0.0, 0.2), (0.12, -0.05), (0, -0.16), (-0.12, -0.05)], 0.06, (0.28, -0.17, 0.72)); limos(p, [(1.3, 0, 2.32), (-1.4, 0, 0.1)], 0.26)
with k.peca("poste_ruina") as p:
    p.capsula("verdete", (0, 0, -0.1), (0.35, 0, 2.9), 0.09, 0.07, seg=6); p.torno("verdete", [(0.0, 0.0), (0.4, 0.0), (0.3, 0.25), (0.0, 0.25)], seg=8); p.torno("verdete", [(0.0, 0.34), (0.32, 0.12), (0.3, 0.05), (0.0, 0.05)], seg=8, pos=(0.38, 0, 3.05)); p.esfera("vidro", (0.38, 0, 2.95), (0.2, 0.2, 0.24), seg=8)
with k.peca("banco_ruina") as p:
    p.caixa("ruina", (0, 0, 0.5), (1.9, 0.6, 0.16), (0, 3, 0), bisel=0.03)
    for x in (-0.65, 0.65):
        p.caixa("ruina2", (x, 0, 0.21), (0.3, 0.5, 0.42), bisel=0.03)
    limos(p, [(0.5, 0.1, 0.6)], 0.2)
with k.peca("peixe_lago") as p:
    p.esfera("peixe", (0, 0, 0), (0.1, 0.26, 0.15), seg=8); p.esfera("peixe2", (0, 0.03, 0), (0.105, 0.06, 0.155), seg=7); p.placa("peixe", [(-0.02, 0), (0.17, 0.14), (0.12, 0), (0.17, -0.14)], 0.03, (0, 0.24, 0), (0, 0, 90))
    for s in (-1, 1):
        p.esfera("preto", (s * 0.08, -0.17, 0.03), 0.03, seg=5)
with k.peca("escafandro") as p:  # capacete e tanque no suporte, do lado do Nestor
    p.torno("bronze", [(0.0, 0.0), (0.42, 0.0), (0.46, 0.12), (0.34, 0.24), (0.42, 0.5), (0.3, 0.82), (0.0, 0.92)], seg=10, pos=(0, 0, 0.95)); p.torno("vidro", [(0.0, 0.0), (0.2, 0.0), (0.18, 0.06), (0.0, 0.08)], seg=9, pos=(0, -0.38, 1.42), rot=(90, 0, 0)); p.torno("bronze2", [(0.2, 0.0), (0.26, 0.0), (0.26, 0.08), (0.2, 0.08)], seg=9, pos=(0, -0.37, 1.42), rot=(90, 0, 0))
    p.caixa("madeira", (0, 0, 0.88), (1.0, 0.8, 0.14), bisel=0.03)
    for x in (-0.4, 0.4):
        p.capsula("madeira2", (x, 0, 0), (x * 0.8, 0, 0.85), 0.06, seg=5)
    p.capsula("metal", (0.95, 0.1, 0.25), (0.95, 0.1, 1.05), 0.26, 0.26, seg=9); p.capsula("pano", (0.95, 0.1, 1.2), (0.95, 0.1, 1.34), 0.08, seg=6); p.capsula("corda", (0.92, 0.08, 1.3), (0.3, 0.2, 1.5), 0.045, seg=5)
with k.peca("redemoinho") as p:  # aneis de agua girando na entrada do lago
    for q in range(3):
        for i in range(11):
            a, b = q * 2.1 + i * 0.3, q * 2.1 + (i + 1) * 0.3
            r, s = 3.4 - i * 0.24, 3.4 - (i + 1) * 0.24
            p.capsula("agua" if q % 2 else "azulejo2", polar(a, r, -0.03 * i), polar(b, s, -0.03 * (i + 1)), 0.1 - i * 0.004, seg=4)

k.exportar(sys.argv[1] if len(sys.argv) > 1 else "zonas.glb")
