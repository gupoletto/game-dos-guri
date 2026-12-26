"""Matas, gelos e pedras: cada regiao do mapa tem arvores, plantas e formacoes so dela.

Folhas soltas entram no jogo (src/folhagem.js) por cima das copas feitas com materiais `folha*`, `florada*`, `pinho*` e `neve`.
"""
import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

k = Kit({
    "tronco": "#8a5a38", "tronco2": "#d9d2c3", "tronco3": "#8a7c6a", "tronco4": "#74513a", "casca_palma": "#93805f",
    "folha": "#63a844", "folha2": "#8fc64c", "folha3": "#ec8f34", "folha4": "#d3553a", "folha5": "#f2c645", "folha6": "#3f9a4c", "folha7": "#a9b84a",
    "florada1": "#f8ca22", "florada2": "#ef86b8", "florada3": "#b77ae2", "pinho": "#35854f", "pinho2": "#469a55", "pinho3": "#6f9a48",
    "palma": "#5b9a3b", "palma2": "#8db24c", "bambu": "#8fae48", "bambu2": "#c0b55a", "cipo": "#7a9c42", "musgo": "#7fae44", "grama": "#9ed052",
    "pedra": "#b9bdc6", "pedra2": "#858a96", "pedra3": "#3a3d46", "barro": "#a5694c", "estrato": "#c9b79c", "osso": "#e9e2cf",
    "neve": "#f2f7fb", "gelo": "#a8dcf2", "glaciar": "#56aee0", "glaciar2": "#c2e8f8", "lilas": "#b79cf2", "aqua": "#6fe0d2",
    "brilho": "#86efff", "fogo": "#ff9a3c", "vermelho": "#cf3b3b", "amarelo": "#f2cb4a", "rosa": "#e88bb0", "roxo": "#8f56c9", "tecido2": "#efe3c8", "preto": "#26242b", "madeira": "#8a5c38",
}, 0.9)
cos, sin, pi = math.cos, math.sin, math.pi


def polar(a, r, z=0.0):
    return (cos(a) * r, sin(a) * r, z)


# ---------------------------------------------------------------- arvores de copa
def arvore(nome, tronco, alto, grosso, copas, mats, galhos=0.5, torto=0.12, extra=None, ruido=0.09):
    """copas: [(x, y, z, raio, achatado)]. O tronco faz uma curva e manda um galho para cada copa."""
    with k.peca(nome) as p:
        p.angulo = 3
        r = p.rng
        pts = [(0, 0, -0.15)] + [(r.uniform(-torto, torto) * i, r.uniform(-torto, torto) * i, alto * i / 3) for i in (1, 2, 3)]
        for i in range(3):
            p.capsula(tronco, pts[i], pts[i + 1], grosso * (1 - i * 0.22), grosso * (1 - (i + 1) * 0.22), seg=8)
        for i in range(5):  # raizes que aparecem no chao
            a = i * 1.257 + r.uniform(-0.3, 0.3)
            p.capsula(tronco, polar(a, grosso * 0.5, grosso * 0.9), polar(a, grosso * (1.9 + r.random()), -0.08), grosso * 0.42, grosso * 0.14, seg=5)
        for i, (x, y, z, raio, ch) in enumerate(copas):
            if i and galhos:
                b = pts[2 if i % 2 else 3]
                m = (b[0] * 0.5 + x * 0.5, b[1] * 0.5 + y * 0.5, b[2] * 0.35 + z * 0.65 - raio * 0.3)
                p.capsula(tronco, b, m, grosso * 0.42 * galhos * 2, grosso * 0.26, seg=5)
                p.capsula(tronco, m, (x, y, z - raio * 0.2), grosso * 0.26, grosso * 0.12, seg=5)
            p.pedra(mats[i % len(mats)], (x, y, z), (raio, raio, raio * ch), div=2, ruido=ruido)
        if extra:
            extra(p, pts)


arvore("arvore_carvalho2", "tronco", 2.2, 0.34, [(0.1, 0, 3.6, 1.15, .8), (1.25, .3, 3.0, .85, .7), (-1.2, -.2, 3.1, .9, .7), (.2, 1.15, 3.15, .8, .7), (-.2, -1.2, 2.9, .8, .7), (.7, -.7, 4.0, .7, .8)], ["folha", "folha", "folha2"])
arvore("arvore_carvalho3", "tronco4", 2.9, 0.26, [(0, 0, 4.6, .95, 1.0), (.65, .25, 3.7, .75, .9), (-.6, .3, 3.9, .75, .9), (0, -.7, 3.5, .7, .9), (.15, .2, 5.4, .6, 1.0)], ["folha", "folha2", "folha"])
arvore("arvore_betula2", "tronco2", 3.6, 0.13, [(0.1, 0, 4.6, .62, 1.3), (.4, .2, 3.7, .5, 1.1), (-.38, .1, 3.9, .5, 1.1), (0, -.35, 3.3, .45, 1.0)], ["folha2", "folha2", "folha"])
arvore("arvore_ouro", "tronco2", 3.2, 0.14, [(0, 0, 4.1, .8, 1.15), (.5, .1, 3.3, .6, 1), (-.45, .3, 3.4, .6, 1), (.1, -.5, 3.1, .5, 1)], ["folha5"])
arvore("arvore_outono", "tronco4", 2.3, 0.3, [(0, 0, 3.7, 1.15, .85), (1.05, .2, 3.05, .85, .75), (-1.0, .3, 3.1, .85, .75), (.1, -1.0, 2.95, .8, .75), (.2, 1.0, 3.3, .75, .8)], ["folha3", "folha3", "folha5", "folha3", "folha4"])
arvore("arvore_outono2", "tronco", 2.7, 0.24, [(0, 0, 4.0, .95, .95), (.75, -.3, 3.3, .7, .8), (-.7, -.2, 3.45, .72, .8), (0, .75, 3.2, .7, .8)], ["folha4", "folha4", "folha3"])
arvore("arvore_ipe", "tronco3", 2.6, 0.2, [(0, 0, 4.2, .85, .7), (1.0, .2, 3.7, .75, .6), (-.95, .35, 3.8, .75, .6), (.15, -1.0, 3.6, .7, .6), (.3, 1.05, 3.9, .68, .6), (-.6, -.6, 4.5, .6, .65)], ["florada1"], torto=0.2)
arvore("arvore_ipe_rosa", "tronco3", 2.9, 0.2, [(0, 0, 4.5, .95, .75), (.95, -.3, 3.95, .75, .65), (-1.0, -.1, 4.0, .78, .65), (-.1, 1.0, 3.8, .7, .65), (.4, -1.0, 4.3, .62, .65)], ["florada2"], torto=0.18)
arvore("arvore_ipe_roxo", "tronco3", 2.4, 0.18, [(0, 0, 3.8, .8, .8), (.8, .3, 3.3, .65, .7), (-.75, .2, 3.45, .65, .7), (.05, -.8, 3.2, .6, .7)], ["florada3"], torto=0.22)
arvore("arvore_tropical", "tronco3", 5.2, 0.27, [(0, 0, 6.4, 1.35, .45), (1.5, .3, 5.9, 1.05, .42), (-1.45, .4, 6.0, 1.05, .42), (.2, -1.5, 5.8, 1.0, .42), (-.3, 1.5, 6.1, 1.0, .42)], ["folha6", "folha6", "folha"], torto=0.1,
       extra=lambda p, q: [p.capsula("cipo", (cos(a) * 1.2, sin(a) * 1.2, 5.6), (cos(a) * 1.25, sin(a) * 1.3, 2.4 + (a % 1) * 1.8), 0.025, seg=4) for a in (0.4, 1.9, 2.8, 4.3, 5.5)])
arvore("arvore_cerrado", "tronco4", 1.7, 0.2, [(.3, 0, 2.6, .85, .42), (-.9, .3, 2.3, .75, .4), (.9, -.7, 2.2, .7, .4), (-.2, -.9, 2.75, .55, .42)], ["folha7"], torto=0.34)
arvore("arvore_cerrado2", "tronco3", 2.2, 0.16, [(-.4, .2, 3.1, .7, .5), (.7, .1, 2.8, .6, .45), (0, -.8, 2.5, .55, .45)], ["folha7", "folha5"], torto=0.4)


def gigante(nome, alto, r0, copas):
    with k.peca(nome) as p:
        p.angulo = 3
        r = p.rng
        p.cone("tronco", (0, 0, alto * 0.22), r0 * 1.12, r0 * 0.86, alto * 0.46, seg=14, ruido=0.05)
        p.cone("tronco", (0.05, 0, alto * 0.66), r0 * 0.87, r0 * 0.55, alto * 0.5, seg=12, ruido=0.05)
        for i in range(9):  # raizes altas, como paredes
            a = i * 0.698 + r.uniform(-0.12, 0.12)
            c = 1.5 + r.random() * 1.5
            p.capsula("tronco", polar(a, r0 * 0.6, r0 * (1.3 + r.random() * 0.8)), polar(a + 0.1, r0 + c * 0.45, r0 * 0.4), r0 * 0.34, r0 * 0.2, seg=6)
            p.capsula("tronco", polar(a + 0.1, r0 + c * 0.45, r0 * 0.4), polar(a + r.uniform(-0.2, 0.3), r0 + c, -0.25), r0 * 0.2, r0 * 0.09, seg=6)
            if i % 2:
                p.pedra("musgo", polar(a + 0.1, r0 + c * 0.4, r0 * 0.52), (0.5, 0.36, 0.2), div=1, ruido=0.12)
        for i in range(7):  # orelhas-de-pau e musgo pelo tronco
            a, z = r.uniform(0, 6.28), r.uniform(1.4, alto * 0.45)
            p.esfera("tecido2" if i % 2 else "folha5", polar(a, r0 * 0.98, z), (0.32, 0.32, 0.09), seg=8)
        for i, (x, y, z, raio) in enumerate(copas):
            p.capsula("tronco", (0, 0, alto * (0.62 + 0.05 * (i % 4))), (x * 0.8, y * 0.8, z - raio * 0.35), r0 * 0.3, r0 * 0.1, seg=6)
            p.pedra("folha6" if i % 2 else "folha", (x, y, z), (raio, raio, raio * 0.55), div=2, ruido=0.08)
gigante("arvore_gigante", 14, 1.15, [(0, 0, 15.4, 2.9), (3.1, .6, 13.4, 2.2), (-2.9, 1.1, 13.7, 2.2), (.4, -3.1, 13.0, 2.1), (-.7, 3.1, 14.2, 2.0), (1.8, 1.9, 11.4, 1.3)])
gigante("arvore_gigante2", 11, 0.85, [(0, 0, 12.0, 2.3), (2.3, -.7, 10.6, 1.8), (-2.1, -.9, 10.9, 1.7), (.3, 2.3, 10.3, 1.7)])

# ---------------------------------------------------------------- pinheiros e araucarias
def pinheiro(nome, tronco, mat, fileiras, r0, passo, afina, neve=False, torto=0.0, fino=0.2):
    with k.peca(nome) as p:
        r, alto = p.rng, 1.2 + fileiras * passo
        p.cone(tronco, (0, 0, alto * 0.40), fino * 1.1, fino * 0.4, alto * 0.9, seg=6)
        for i in range(fileiras):
            raio, z = r0 * (1 - i / fileiras) ** afina + 0.2, 1.1 + i * passo
            x, y, n = r.uniform(-torto, torto), r.uniform(-torto, torto), 8 if raio > 0.8 else 6
            p.saia(mat, (x, y, z), raio * 1.1, passo * 1.55, pontas=n, giro=i * 31, cai=0.3)
            if neve:
                p.saia("neve", (x, y, z + passo * 0.22), raio * 0.8, passo * 1.36, pontas=n, giro=i * 31, cai=0.12)
pinheiro("arvore_pinheiro2", "tronco4", "pinho2", 7, 1.05, 0.86, 0.8, fino=0.16)
pinheiro("arvore_pinheiro3", "tronco", "pinho3", 5, 1.75, 0.92, 0.7, torto=0.16, fino=0.26)
pinheiro("arvore_pinheiro_neve2", "tronco4", "pinho", 7, 1.0, 0.84, 0.8, neve=True, fino=0.16)
pinheiro("arvore_pinheiro_neve3", "tronco", "pinho2", 5, 1.7, 0.9, 0.72, neve=True, torto=0.14, fino=0.25)
pinheiro("arvore_pinheirinho_neve", "tronco", "pinho", 3, 0.75, 0.55, 0.8, neve=True, fino=0.09)

def araucaria(nome, alto, camadas):
    with k.peca(nome) as p:
        p.angulo = 3
        r = p.rng
        p.cone("tronco3", (0, 0, alto * 0.25), 0.3, 0.22, alto * 0.54, seg=9)
        p.cone("tronco3", (0, 0, alto * 0.74), 0.22, 0.1, alto * 0.52, seg=8)
        for i, (z, raio, n) in enumerate(camadas):  # candelabro: galhos retos que viram para cima na ponta
            for j in range(n):
                a = j * 6.283 / n + i * 0.5 + r.uniform(-0.12, 0.12)
                R = raio * r.uniform(0.88, 1.1)
                p.capsula("tronco3", polar(a, 0.1, z), polar(a, R * 0.72, z + 0.02), 0.06, 0.045, seg=5)
                p.capsula("tronco3", polar(a, R * 0.72, z + 0.02), polar(a, R, z + 0.42), 0.045, 0.03, seg=5)
                p.pedra("pinho2", polar(a, R, z + 0.55), (0.46, 0.46, 0.3), div=1, ruido=0.07)
        p.pedra("pinho2", (0, 0, alto + 0.35), (0.6, 0.6, 0.34), div=1, ruido=0.07)
araucaria("arvore_araucaria", 8.4, [(6.3, 2.3, 8), (7.3, 1.75, 7), (8.1, 1.05, 5)])
araucaria("arvore_araucaria2", 6.2, [(3.4, 1.3, 6), (4.3, 1.55, 7), (5.2, 1.25, 6), (5.9, .75, 4)])

# ---------------------------------------------------------------- brejo
with k.peca("arvore_salgueiro") as p:
    p.angulo = 3
    p.capsula("tronco4", (0, 0, -0.2), (0.25, 0.05, 1.5), 0.42, 0.3, seg=9)
    p.capsula("tronco4", (0.25, 0.05, 1.5), (0.0, 0.1, 2.9), 0.3, 0.2, seg=8)
    for a in (0.3, 1.7, 2.9, 4.1, 5.3):
        p.capsula("tronco4", (0.05, 0.08, 2.5), polar(a, 1.15, 3.35), 0.13, 0.06, seg=5)
        p.capsula("tronco4", polar(a, 0.25, 0.35), polar(a + 0.2, 1.05, -0.12), 0.16, 0.06, seg=5)
    for x, y, z, r in ((0, 0, 3.8, 1.35), (1.05, .2, 3.45, .95), (-1.0, .3, 3.5, .95), (.1, -1.05, 3.4, .9), (0, 1.1, 3.45, .9)):
        p.pedra("folha2", (x, y, z), (r, r, r * 0.6), div=2, ruido=0.08)
    for i in range(72):  # cortina de ramos finos
        a, R = i * 2.39996, 1.1 + 0.95 * ((i * 7) % 10) / 10
        p.fronde("cipo", polar(a, R, 3.35 + 0.35 * ((i * 3) % 7) / 7), math.degrees(a), 1.7 + 1.0 * ((i * 5) % 9) / 9, 0.1, ergue=0.0, cai=1.02, n=4, vinco=0.1)
with k.peca("arvore_mangue") as p:  # em cima das proprias raizes
    p.angulo = 3
    p.capsula("tronco4", (0, 0, 1.3), (0.15, 0, 2.9), 0.2, 0.13, seg=7)
    for i in range(9):
        a = i * 0.698
        c = 0.9 + 0.5 * ((i * 4) % 5) / 5
        m = polar(a, c * 0.62, 1.05)
        p.capsula("tronco4", (0, 0, 1.45), m, 0.09, 0.075, seg=5)
        p.capsula("tronco4", m, polar(a + 0.1, c, -0.2), 0.075, 0.05, seg=5)
    for x, y, z, r in ((.1, 0, 3.4, .95), (.75, .3, 3.0, .65), (-.6, .3, 3.1, .65), (.1, -.7, 2.95, .6)):
        p.pedra("folha6", (x, y, z), (r, r, r * 0.62), div=2, ruido=0.1)
    for a in (0.5, 2.0, 3.4, 5.0):
        p.fronde("cipo", polar(a, 0.7, 2.8), math.degrees(a), 1.1, 0.16, ergue=0, cai=1.0, n=3)

# ---------------------------------------------------------------- mata fechada
with k.peca("arvore_sombria2") as p:
    p.angulo = 3
    r = p.rng
    for a, b, r0, r1 in (((-0.35, 0, -0.1), (0.2, 0.05, 1.3), .26, .24), ((0.4, 0.1, -0.1), (0.1, -0.1, 1.4), .24, .22), ((0.15, 0, 1.3), (-0.35, 0.2, 2.7), .3, .2), ((-0.35, 0.2, 2.7), (0.1, 0.1, 4.0), .2, .1)):
        p.capsula("tronco4", a, b, r0, r1, seg=8)
    for i in range(7):
        a = i * 0.9
        p.capsula("tronco4", polar(a, 0.3, 0.25), polar(a + 0.25, 1.1 + r.random() * 0.6, -0.1), 0.13, 0.05, seg=5)
    for x, y, z, R in ((.1, .1, 4.4, 1.2), (1.2, .1, 3.7, .85), (-1.2, .4, 3.4, .9), (.1, -1.1, 3.6, .8), (.1, 1.2, 4.0, .75)):
        p.capsula("tronco4", (-0.2, 0.15, 2.9), (x * .8, y * .8, z - .2), 0.11, 0.05, seg=5)
        p.pedra("pinho", (x, y, z), (R, R, R * 0.55), div=2, ruido=0.12)
        for j in range(3):
            a = j * 2.1 + x
            p.fronde("musgo", (x + cos(a) * R * .7, y + sin(a) * R * .7, z - R * .25), math.degrees(a), 0.9 + r.random() * .6, 0.2, ergue=0, cai=1.0, n=3)
def cogumelo(p, x, y, alto, raio, cor, brilha=True, inclina=0.0):
    t = (x + inclina * alto, y, alto)
    p.capsula("tecido2", (x, y, -0.05), (x + inclina * alto * 0.35, y, alto * 0.5), raio * 0.24, raio * 0.17, seg=9)
    p.capsula("tecido2", (x + inclina * alto * 0.35, y, alto * 0.5), t, raio * 0.17, raio * 0.16, seg=9)
    p.torno(cor, [(raio, 0), (raio * 0.98, raio * 0.12), (raio * 0.8, raio * 0.42), (raio * 0.45, raio * 0.62), (0, raio * 0.68)], seg=16, pos=t, rot=(0, math.degrees(inclina) * 0.6, 0))
    p.torno("brilho" if brilha else "tecido2", [(raio * 0.16, raio * 0.09), (raio * 0.93, raio * 0.02), (raio * 0.99, 0.0)], seg=16, pos=t, rot=(0, math.degrees(inclina) * 0.6, 0))
    for i in range(7):
        a, q = i * 2.4, 0.35 + 0.5 * ((i * 3) % 7) / 7
        z = raio * next(b + (d - b) * (a1 - q) / (a1 - c1) for (a1, b), (c1, d) in (((.98, .12), (.8, .42)), ((.8, .42), (.45, .62)), ((.45, .62), (0, .68))) if q >= c1)
        p.esfera("tecido2", (t[0] + cos(a) * raio * q, t[1] + sin(a) * raio * q, t[2] + z), (raio * 0.13, raio * 0.13, raio * 0.06), seg=7)
with k.peca("cogumelo_gigante") as p:
    p.angulo = 0.9
    cogumelo(p, 0, 0, 2.7, 1.15, "roxo", inclina=0.08)
    cogumelo(p, 0.9, 0.5, 1.4, 0.62, "roxo", inclina=0.18)
    cogumelo(p, -0.7, 0.55, 0.85, 0.42, "roxo", inclina=-0.2)
with k.peca("cogumelo_gigante2") as p:
    p.angulo = 0.9
    cogumelo(p, 0, 0, 1.9, 0.95, "vermelho", brilha=False, inclina=-0.06)
    cogumelo(p, 0.75, -0.3, 1.05, 0.5, "vermelho", brilha=False, inclina=0.15)
    cogumelo(p, -0.45, -0.65, 0.6, 0.32, "vermelho", brilha=False, inclina=-0.1)
with k.peca("raiz_arco") as p:  # da para passar por baixo
    p.angulo = 3
    for j, (R, h, d, g) in enumerate(((2.6, 3.3, 0, .42), (2.2, 2.6, .55, .26), (2.9, 2.9, -.5, .22))):
        ant = None
        for i in range(10):
            a = pi * i / 9
            q = (cos(a) * R, d * sin(a) + 0.2 * sin(a * 3 + j), sin(a) * h - 0.3)
            if ant:
                p.capsula("tronco4", ant, q, g * (1 - 0.3 * sin(a)), g * (1 - 0.3 * sin(a)), seg=7)
            ant = q
    for i in range(9):
        a = 0.5 + i * 0.27
        p.pedra("musgo", (cos(a) * 2.6, 0, sin(a) * 3.3 + 0.02), (0.4, 0.42, 0.2), div=1, ruido=0.12)
        if i % 2:
            p.fronde("cipo", (cos(a) * 2.6, 0.1, sin(a) * 3.2 - 0.4), 90, 1.0 + (i % 4) * 0.25, 0.14, ergue=0, cai=1.0, n=3)

# ---------------------------------------------------------------- bambu, palmeiras e plantas de folha larga
def bambuzal(nome, n, raio, alto, mat):
    with k.peca(nome) as p:
        p.angulo = 0.9
        r = p.rng
        for i in range(n):
            a, d = i * 2.39996, raio * math.sqrt((i + 0.5) / n)
            x, y = cos(a) * d, sin(a) * d
            h, g = alto * r.uniform(0.72, 1.08), r.uniform(0.045, 0.075)
            ix, iy = cos(a) * d * 0.9 + r.uniform(-.25, .25), sin(a) * d * 0.9 + r.uniform(-.25, .25)
            ant = (x, y, -0.1)
            for s in range(1, 5):
                t = s / 4
                q = (x + ix * t * t, y + iy * t * t, h * t)
                p.cone(mat if (i + s) % 5 else "bambu2", tuple((ant[c] + q[c]) / 2 for c in range(3)), g * (1.06 - t * 0.35), g * (1 - t * 0.35), h / 4 * 1.01, rot=(-math.degrees(math.atan2(q[1] - ant[1], h / 4)), math.degrees(math.atan2(q[0] - ant[0], h / 4)), 0), seg=5)
                p.cone("bambu2", q, g * 1.3, g * 1.3, 0.04, seg=5)
                if s >= 2:
                    for j in range(4 if s < 4 else 6):
                        az = r.uniform(0, 360)
                        p.fronde("palma2", q, az, r.uniform(.65, 1.1), 0.17, ergue=0.4, cai=0.95, n=3, vinco=0.15)
                ant = q
bambuzal("bambu", 9, 0.75, 6.4, "bambu")
bambuzal("bambu2", 6, 0.5, 4.6, "bambu")

def palmeira(nome, alto, curva, folhas, comp, larg, coco, mat="palma", ergue=0.55, cai=1.0, serra=0.5):
    with k.peca(nome) as p:
        p.angulo = 0.9
        r = p.rng
        ant, g = (0, 0, -0.15), 0.2
        for s in range(1, 8):
            t = s / 7
            q = (curva * t * t, 0, alto * t)
            p.capsula("casca_palma", ant, q, g * (1.25 if s == 1 else 1 - (t - .14) * 0.35), g * (1 - t * 0.35), seg=8)
            p.cone("casca_palma", q, g * (1.12 - t * 0.35), g * (1.02 - t * 0.35), 0.07, seg=8)
            ant = q
        for i in range(folhas):
            az = i * 360 / folhas * (1 if i % 2 else 1.0) + r.uniform(-9, 9)
            p.fronde(mat if i % 3 else "palma2", (ant[0], ant[1], ant[2] + 0.02), az, comp * r.uniform(.86, 1.08), larg, ergue=ergue * r.uniform(.55, 1.5), cai=cai * r.uniform(.85, 1.1), n=6, serra=serra)
        for i in range(coco):
            p.esfera("tronco", (ant[0] + cos(i * 2.1) * 0.2, sin(i * 2.1) * 0.2, ant[2] - 0.14 - 0.07 * (i % 2)), 0.12, seg=7)
palmeira("palmeira", 5.0, 0.9, 16, 2.4, 0.74, 5)
palmeira("palmeira2", 6.6, -0.5, 17, 2.15, 0.62, 0, ergue=0.75)
palmeira("buriti", 5.6, 0.1, 22, 1.75, 0.8, 7, ergue=0.85, cai=0.8, serra=0.35)
with k.peca("bananeira") as p:
    p.angulo = 0.9
    for i, (x, y, h) in enumerate(((0, 0, 1.7), (.55, .3, 1.2), (-.35, .5, .95))):
        p.capsula("palma2", (x, y, -.1), (x * 1.1, y * 1.1, h), 0.13, 0.08, seg=7)
        for j in range(7 if i == 0 else 5):
            p.fronde("palma" if j % 3 else "palma2", (x * 1.1, y * 1.1, h), j * 360 / (7 if i == 0 else 5) + i * 25, (1.75 if i == 0 else 1.3) * p.rng.uniform(.85, 1.1), 0.52, ergue=p.rng.uniform(.65, 1.15), cai=1.05, n=6, vinco=0.3)
    for i in range(12):
        a = i * 1.05
        p.capsula("amarelo", (.42 + cos(a) * .09, sin(a) * .09, 1.28 - i * .035), (.42 + cos(a) * .2, sin(a) * .2, 1.38 - i * .035), 0.035, 0.022, seg=5)
    p.pedra("roxo", (.44, 0, .78), (.09, .09, .16), div=1, ruido=.03)
with k.peca("samambaia_arvore") as p:
    p.angulo = 0.9
    p.capsula("tronco4", (0, 0, -.1), (.12, .05, 1.2), .16, .13, seg=7)
    p.capsula("tronco4", (.12, .05, 1.2), (.05, 0, 2.4), .13, .11, seg=7)
    for i in range(14):
        p.fronde("palma" if i % 4 else "palma2", (.05, 0, 2.4), i * 25.7 + (i % 3) * 6, 1.5 + .25 * (i % 3), 0.55, ergue=.62 - .22 * (i % 2), cai=.95, n=6, serra=.55)
with k.peca("planta_folhona") as p:
    p.angulo = 0.9
    for i in range(9):
        p.fronde("palma" if i % 3 else "palma2", (0, 0, 0), i * 40 + 8 * (i % 3), .75 + .2 * (i % 3), .42, ergue=.95 - .25 * (i % 2), cai=.95, n=5, vinco=.3)
with k.peca("planta_coracao") as p:  # tinhorao: folhas coloridas
    p.angulo = 0.9
    for i in range(8):
        p.fronde("rosa" if i % 2 else "vermelho", (0, 0, 0), i * 45, .5 + .12 * (i % 3), .36, ergue=1.1 - .2 * (i % 2), cai=1.0, n=4, vinco=.3)
with k.peca("planta_pampa") as p:  # capim-dos-pampas, com pluma
    p.angulo = 0.9
    for i in range(26):
        p.fronde("bambu2" if i % 3 else "palma2", polar(i, .08), i * 137.5, .95 + .35 * (i % 4) / 4, .06, ergue=1.35, cai=1.15, n=4, vinco=.1)
    for i in range(7):
        a = i * .9
        t = polar(a, .32, 1.7 + .25 * (i % 3))
        p.capsula("bambu2", polar(a, .06), t, .014, .01, seg=4)
        p.pedra("tecido2", (t[0] * 1.12, t[1] * 1.12, t[2] + .16), (.085, .085, .3), rot=(-sin(a) * 14, cos(a) * 14, 0), div=1, ruido=.12)
with k.peca("planta_taboa") as p:  # beira de brejo
    p.angulo = 0.9
    for i in range(12):
        p.fronde("cipo", polar(i, .14), i * 137.5, 1.2 + .3 * (i % 3), .055, ergue=1.5, cai=.8, n=3, vinco=.1)
    for i in range(5):
        a = i * 1.3
        p.capsula("cipo", polar(a, .1), polar(a, .22, 1.5 + .15 * (i % 3)), .014, seg=4)
        p.capsula("tronco4", polar(a, .2, 1.2 + .15 * (i % 3)), polar(a, .215, 1.42 + .15 * (i % 3)), .05, seg=6)
with k.peca("vitoria_regia") as p:
    p.angulo = 0.6
    for x, y, r in ((0, 0, .8), (1.25, .5, .55), (-.3, 1.2, .62)):
        p.torno("palma", [(0, .015), (r * .9, .02), (r, .03), (r * 1.03, .13), (r * .99, .13), (r * .96, .05)], seg=20, pos=(x, y, 0), arco=14)
    for i in range(12):
        a = i * .5236
        p.fronde("rosa" if i % 2 else "tecido2", (.05, .05, .04), math.degrees(a), .3, .12, ergue=.9 - .3 * (i % 2), cai=.5, n=3)
    p.esfera("amarelo", (.05, .05, .12), .05, seg=7)
def arbusto(nome, mats, bolas, flores=None, nf=14):
    with k.peca(nome) as p:
        p.angulo = 3
        for i, (x, y, r) in enumerate(bolas):
            p.pedra(mats[i % len(mats)], (x, y, r * .7), (r, r, r * .82), div=2, ruido=.12)
        for i in range(nf if flores else 0):
            x, y, r = bolas[i % len(bolas)]
            a, h = i * 2.4, .25 + .7 * ((i * 5) % 9) / 9
            q = math.sqrt(1 - h * h)
            p.pedra(flores[i % len(flores)], (x + cos(a) * q * r, y + sin(a) * q * r, r * .7 + h * r * .82), .085, div=1, ruido=.1)
arbusto("arbusto_flor", ["folha6"], [(0, 0, .55), (.5, .2, .4), (-.42, .25, .42), (.05, -.45, .36)], ["florada2", "florada3", "tecido2"], 24)
arbusto("arbusto_ocre", ["folha3", "folha5", "folha4"], [(0, 0, .48), (.42, .1, .36), (-.36, -.2, .38)])
arbusto("arbusto_baga", ["folha"], [(0, 0, .5), (.4, -.15, .36), (-.35, .2, .4)], ["vermelho"], 18)
arbusto("arbusto_seco", ["folha7"], [(0, 0, .42), (.36, .1, .3), (-.3, -.15, .32)])
with k.peca("arbusto_neve") as p:
    p.angulo = 3
    for x, y, r in ((0, 0, .5), (.45, .15, .36), (-.4, .2, .4)):
        p.pedra("pinho", (x, y, r * .62), (r, r, r * .75), div=2, ruido=.12)
        p.pedra("neve", (x, y, r * .95), (r * .86, r * .86, r * .5), div=2, ruido=.06)
with k.peca("mandacaru") as p:
    p.angulo = 0.9
    def dedo(a, b, r):
        p.capsula("folha6", a, b, r, r * .9, seg=8)
        for i in range(8):
            t = i * .785
            p.capsula("palma2", (a[0] + cos(t) * r * .93, a[1] + sin(t) * r * .93, a[2]), (b[0] + cos(t) * r * .84, b[1] + sin(t) * r * .84, b[2]), .022, seg=4)
        for i in range(3):
            p.pedra("florada2" if i else "vermelho", (b[0] + cos(i * 2.1) * r * .6, b[1] + sin(i * 2.1) * r * .6, b[2] + r * .7), .07, div=1)
    dedo((0, 0, 0), (0, 0, 2.9), .22)
    for x, z, h in ((.62, 1.1, 1.3), (-.58, 1.5, 1.0)):
        p.capsula("folha6", (0, 0, z), (x, 0, z + .16), .14, .15, seg=7)
        dedo((x, 0, z + .16), (x * 1.06, 0, z + .16 + h), .16)
with k.peca("cupinzeiro") as p:
    p.angulo = 3
    p.pedra("barro", (0, 0, .5), (.72, .66, .9), div=3, ruido=.07)
    p.pedra("barro", (.2, .1, 1.25), (.42, .4, .7), div=2, ruido=.09)
    p.pedra("barro", (-.45, .25, .5), (.36, .34, .62), div=2, ruido=.1)
    p.pedra("barro", (.4, -.35, .25), (.3, .28, .42), div=2, ruido=.1)

# ---------------------------------------------------------------- troncos e pedras de mata
with k.peca("tronco_tunel") as p:  # tronco oco: da para atravessar
    p.angulo = 0.9
    p.torno("tronco4", [(1.42, -3.6), (1.86, -3.5), (1.95, -1.8), (1.82, 0), (1.9, 1.8), (1.75, 3.5), (1.36, 3.6), (1.4, 1.2), (1.36, -1.2), (1.42, -3.6)], seg=18, pos=(0, 0, 1.12), rot=(90, 0, 0), ruido=.055)
    for a, y, h in ((.9, -1.6, 1.3), (2.2, 1.4, .9), (1.5, 2.6, 1.1)):
        p.capsula("tronco4", (cos(a) * 1.8, y, 1.12 + sin(a) * 1.8), (cos(a) * (1.8 + h), y + .4, 1.12 + sin(a) * (1.8 + h)), .24, .1, seg=7)
    for i in range(16):
        a, y = .8 + 1.55 * ((i * 5) % 9) / 9, -3.0 + i * .4
        p.pedra("musgo", (cos(a) * 1.86, y, 1.12 + sin(a) * 1.86), (.52, .42, .15), rot=(0, 90 - math.degrees(a), 0), div=1, ruido=.12)
    for i in range(5):
        cogumelo(p, 1.86, -2.4 + i * 1.1, 1.0 + .16 * (i % 3), .2, "folha5", brilha=False, inclina=.25)
with k.peca("tronco_musgo") as p:
    p.angulo = 0.9
    p.capsula("tronco4", (-1.9, 0, .3), (1.8, .25, .36), .36, .28, seg=10)
    p.capsula("tronco4", (.6, .1, .45), (1.0, .9, 1.1), .1, .04, seg=5)
    for i in range(7):
        p.pedra("musgo", (-1.5 + i * .5, .05 * (i % 3), .62 - .01 * i), (.34, .25, .1), div=1, ruido=.12)
    for i in range(4):
        p.fronde("palma", (-1.2 + i * .8, .1, .6), i * 97, .5, .16, ergue=.9, cai=1.0, n=4, serra=.5)
def lascas(rng, n, r, h, base=1.0, cume=.55):
    """Nuvem de pontos de um bloco irregular, mais largo embaixo."""
    q = []
    for i in range(n):
        a = i * 6.283 / n + rng.uniform(-.25, .25)
        q.append(polar(a, r * base * rng.uniform(.8, 1.1), -.15 * h))
        q.append(polar(a + .2, r * rng.uniform(.75, 1.05), h * rng.uniform(.35, .6)))
        q.append(polar(a + .1, r * cume * rng.uniform(.5, 1.15), h * rng.uniform(.82, 1.0)))
    return q
def pedras(nome, mat, blocos, bisel=0, topo=None, extra=None):
    with k.peca(nome) as p:
        p.angulo = .55
        for x, y, r, h, giro in blocos:
            p.casco(mat, lascas(p.rng, 6, r, h), pos=(x, y, 0), rot=(p.rng.uniform(-7, 7), p.rng.uniform(-7, 7), giro), bisel=bisel, topo=topo)
        if extra:
            extra(p)
pedras("rocha_musgo", "pedra", [(0, 0, .8, 1.0, 0), (.85, .4, .45, .5, 40)], topo="musgo")
pedras("rocha_musgo2", "pedra2", [(0, 0, 1.1, .7, 0), (-.7, .75, .6, 1.2, 25), (.95, .5, .4, .4, 70)], topo="musgo")
pedras("rocha_alta", "pedra", [(0, 0, .8, 2.7, 0), (.8, .3, .55, 1.5, 30), (-.5, .6, .5, 1.0, 60)])
def penhasco(p, mat, x, y, r, h, giro=0.0, n=7, capa=True):
    """Rochedo de lados quase retos e tampo de grama, mais claro, que passa um pouco da beirada."""
    rng, a0 = p.rng, math.radians(giro)
    aneis = [[(x + cos(a0 + i * 6.283 / n + d) * r * f * rng.uniform(.86, 1.12), y + sin(a0 + i * 6.283 / n + d) * r * f * rng.uniform(.86, 1.12), h * z * rng.uniform(.94, 1.03) if 0 < z < 1 else h * z) for i in range(n)]
             for f, z, d in ((1.0, -.3, 0), (1.1, .34, .25), (.98, .7, .05), (.9, 1, .2))]
    p.casco(mat, [q for a in aneis for q in a])
    if capa:
        t = [(x + (c[0] - x) * 1.05, y + (c[1] - y) * 1.05) for c in aneis[-1]]
        e = .16 + h * .045
        p.casco("grama", [(q[0], q[1], h - e * rng.uniform(.6, 1.9)) for q in t] + [(x + (q[0] - x) * .97, y + (q[1] - y) * .97, h + e * .25) for q in t] + [(x, y, h + e * .7)])
def rochedo(nome, mat, blocos, soltas=()):
    with k.peca(nome) as p:
        for b in blocos:
            penhasco(p, mat, *b)
        for x, y, r in soltas:
            p.pedra(mat, (x, y, r * .3), (r, r * .85, r * .7), div=1, ruido=.12)
rochedo("rochedo_barro", "barro", [(0, 0, 2.1, 5.2, 10), (2.7, .5, 1.7, 3.5, 40), (-2.3, .9, 1.4, 2.4, 70), (.9, -1.9, 1.2, 1.5, 20)], [(3.9, -1.0, .5), (-1.4, -1.9, .42)])
rochedo("rochedo_cinza", "pedra", [(0, 0, 2.3, 4.6, 0), (-2.6, -.4, 1.8, 3.1, 30), (1.9, 1.5, 1.7, 6.1, 55), (2.5, -1.2, 1.3, 1.9, 15)], [(-3.9, .8, .55), (.2, -2.4, .45)])
rochedo("rochedo_baixo", "pedra", [(0, 0, 1.25, 1.35, 0), (1.35, .35, .85, .85, 30)], [(-1.2, -.5, .32)])
rochedo("rochedo_baixo2", "barro", [(0, 0, 1.15, 1.7, 20), (-1.2, .4, .8, 1.0, 50)], [(1.15, -.4, .3)])
with k.peca("ponte_corda") as p:  # dois rochedos ligados por uma ponte; da para passar por baixo
    for s, mat, h in ((-1, "barro", 5.6), (1, "pedra", 6.0)):
        penhasco(p, mat, s * 7.4, 0, 2.6, h, 20 * s)
        penhasco(p, mat, s * 9.6, 1.4 * s, 2.1, h * .62, 50)
        penhasco(p, mat, s * 7.2, -2.6, 1.5, h * .36, 10)
        for y in (-.6, .6):
            p.caixa("madeira", (s * 5.3, y, h + .55), (.2, .2, 1.5), bisel=.03)
    def cabo(t, alto=0.0):
        return 5.82 + t * .2 - 1.25 * (1 - t * t) + alto
    for i in range(27):
        t = -1 + 2 * i / 26
        p.caixa("madeira", (t * 5.25, 0, cabo(t)), (.33, 1.35 * p.rng.uniform(.92, 1.06), .08), rot=(0, -math.degrees(math.atan2(2.5 * t + .2, 5.25)), p.rng.uniform(-4, 4)), bisel=0)
    for y in (-.62, .62):
        for i in range(13):
            t, u = -1 + 2 * i / 13, -1 + 2 * (i + 1) / 13
            p.capsula("tronco4", (t * 5.25, y, cabo(t, .95 - .18 * (1 - t * t))), (u * 5.25, y, cabo(u, .95 - .18 * (1 - u * u))), .045, seg=4)
            if i:
                p.capsula("tronco4", (t * 5.25, y, cabo(t, .04)), (t * 5.25, y, cabo(t, .95 - .18 * (1 - t * t))), .025, seg=4)
with k.peca("rocha_placas") as p:  # lajes empilhadas
    p.angulo = .5
    for i in range(5):
        r, a = 1.05 - i * .13, i * 1.1
        p.casco("pedra" if i % 2 else "pedra2", [q for j in range(7) for q in (polar(j * .9 + a, r * p.rng.uniform(.85, 1.1), 0), polar(j * .9 + a, r * p.rng.uniform(.82, 1.05), .27))], pos=(.12 * sin(i * 2.2), .1 * cos(i * 1.7), i * .27 - .05), bisel=.04, rot=(p.rng.uniform(-3, 3), p.rng.uniform(-3, 3), 0))
with k.peca("menir") as p:
    p.angulo = .5
    p.casco("pedra", [(-.5, -.22, -.3), (.5, -.24, -.3), (.48, .24, -.3), (-.5, .22, -.3), (-.46, -.2, 1.6), (.42, -.2, 1.5), (.4, .2, 1.5), (-.44, .2, 1.6), (-.2, -.13, 2.5), (.18, -.12, 2.35), (.15, .12, 2.4), (-.2, .12, 2.5)], bisel=.06)
    for i, (r, z) in enumerate(((.17, .8), (.13, 1.3), (.09, 1.7))):  # runas acesas: argola com um ponto no meio
        y = -.225 + .045 * i
        p.torno("brilho", [(r * .72, 0), (r, 0), (r, .03), (r * .72, .03), (r * .72, 0)], seg=14, pos=(0, y, z), rot=(88, 0, 0))
        p.esfera("brilho", (0, y - .01, z), (r * .3, .02, r * .3), seg=6)
with k.peca("pedra_equilibrio") as p:  # pedra enorme equilibrada em outra
    p.angulo = .6
    p.casco("pedra2", lascas(p.rng, 7, 1.3, 1.7, 1.25, .45), bisel=.08)
    p.pedra("pedra", (.15, 0, 3.0), (2.0, 1.55, 1.45), div=3, ruido=.035, rot=(0, 9, 20))

# ---------------------------------------------------------------- gelo
def corrente(p, centros, grossos, mats, topo=(2, 99), bisel=.06, achata=.9):
    """Blocos encaixados um no outro ao longo de um caminho: arcos e pontes de gelo sem emenda."""
    aneis = []
    for i, (c, g) in enumerate(zip(centros, grossos)):
        a, b = centros[max(0, i - 1)], centros[min(len(centros) - 1, i + 1)]
        d = [b[j] - a[j] for j in range(3)]; L = math.sqrt(sum(v * v for v in d)); d = [v / L for v in d]
        n = (-d[2], 0, d[0]); l = math.sqrt(n[0] ** 2 + n[2] ** 2); n = (n[0] / l, 0, n[2] / l)
        aneis.append([tuple(c[j] + (n[j] * cos(t) + (0, 1, 0)[j] * sin(t) * achata) * g * p.rng.uniform(.72, 1.12) for j in range(3)) for t in [q * .785 for q in range(8)]])
    for i in range(len(aneis) - 1):
        p.casco(mats[i % len(mats)], aneis[i] + aneis[i + 1], bisel=bisel, topo="neve" if topo[0] <= i < topo[1] else None)
def bloco(p, x, y, r, h, giro=0, mat="glaciar", topo="neve", tomba=(0, 0), z=0, n=6, bisel=.04, cume=.55, base=1.0):
    p.casco(mat, lascas(p.rng, n, r, h, base, cume), pos=(x, y, z), rot=(tomba[0], tomba[1], giro), bisel=bisel, topo=topo)
with k.peca("iceberg_mesa") as p:  # tabular: paredes retas e tampo de neve
    p.angulo = .35
    q = []
    for i in range(13):
        a = i * 6.283 / 13
        r = p.rng.uniform(.86, 1.12)
        q += [(cos(a) * 6.6 * r, sin(a) * 4.7 * r, -3), (cos(a) * 6.3 * r, sin(a) * 4.5 * r, 3.4 + .25 * sin(a * 2))]
    p.casco("glaciar2", q, topo="neve", bisel=.12)
    for x, y, r, h in ((5.6, 2.6, 1.6, 1.8), (-6.3, -1.6, 1.4, 1.3), (1.8, -5.0, 1.5, 1.0)):
        bloco(p, x, y, r, h, z=-.6, mat="glaciar")
    for i in range(5):  # fendas azuis na parede
        a = .5 + i * 1.2
        p.casco("glaciar", [(cos(a) * 6.25 + dx, sin(a) * 4.45 + dy, z) for z in (-.5, 2.2) for dx, dy in ((-.5, 0), (.5, 0), (0, .5), (0, -.5))])
with k.peca("iceberg_pico") as p:
    p.angulo = .35
    for x, y, r, h, gx in ((0, 0, 3.1, 8.6, 4), (2.4, .9, 2.2, 5.6, 11), (-2.3, .5, 2.0, 4.6, -10), (.5, -2.2, 2.0, 3.6, 3), (-.8, 2.4, 1.7, 2.8, 0)):
        bloco(p, x, y, r, h + 1.5, giro=x * 30, mat="glaciar" if h > 4 else "glaciar2", tomba=(0, gx), z=-1.5, cume=.16, bisel=.1, n=7)
with k.peca("iceberg_arco") as p:
    p.angulo = .35
    ang = [pi * i / 9 for i in range(10)]
    corrente(p, [(cos(a) * 4.6, .3 * sin(a * 2), sin(a) * 5.2 - .8) for a in ang], [2.6 - 1.45 * sin(a) for a in ang], ["glaciar", "glaciar2", "glaciar"], topo=(2, 7), bisel=.1)
    bloco(p, 5.8, 1.0, 1.9, 2.6, z=-.8)
    bloco(p, -5.8, -.8, 2.2, 4.6, z=-.8, cume=.25)
with k.peca("iceberg_liso") as p:  # ja virou de ponta-cabeca: liso, azul-escuro e com sulcos
    p.angulo = 3
    p.pedra("glaciar", (0, 0, .4), (3.6, 2.7, 3.1), div=4, ruido=.012, rot=(0, 14, 0))
    p.pedra("glaciar", (2.3, .5, .1), (2.0, 1.8, 1.7), div=3, ruido=.02)
    for i in range(7):
        a = -.9 + i * .3
        p.torno("glaciar2", [(1.0, -.03), (1.03, 0), (1.0, .03)], seg=26, esc=(3.58 * cos(a) * 1.0, 2.68 * cos(a)), pos=(.25 * sin(a) * 3, 0, .4 + 3.08 * sin(a) * .97), rot=(0, 14, 0))
with k.peca("floco") as p:  # pedacos que boiam
    p.angulo = .35
    for x, y, r, h in ((0, 0, .8, .65), (1.3, .6, .5, .4), (-.8, 1.1, .42, .5), (.3, -1.2, .34, .28)):
        bloco(p, x, y, r, h, z=-.18, mat="glaciar2", bisel=.03, giro=x * 50)
with k.peca("bloco_gelo") as p:
    p.angulo = .35
    bloco(p, 0, 0, .95, 1.5, tomba=(5, -8)); bloco(p, .95, .5, .6, .9, 40, "glaciar2", tomba=(0, 14)); bloco(p, -.7, .7, .45, .55, 15, "glaciar2")
with k.peca("serac") as p:  # torres de gelo inclinadas
    p.angulo = .35
    for x, y, r, h, t in ((0, 0, 1.2, 5.2, 5), (1.5, .5, .95, 3.6, 13), (-1.35, .3, 1.0, 4.2, -9), (.3, 1.5, .9, 2.6, 4), (.2, -1.35, .8, 1.9, -6)):
        bloco(p, x, y, r, h, x * 40, "glaciar" if h > 3 else "glaciar2", tomba=(0, t), cume=.7)
with k.peca("serac_muro") as p:  # paredao rachado, com fendas azuis
    p.angulo = .35
    for i in range(6):
        x, h = -4 + i * 1.6, 2.6 + 1.5 * sin(i * 1.9) + .5
        bloco(p, x, .25 * sin(i * 2.4), 1.05, h, i * 25, "glaciar2" if i % 2 else "glaciar", tomba=(p.rng.uniform(-5, 5), p.rng.uniform(-5, 5)), cume=.85)
with k.peca("estalagmite") as p:
    p.angulo = .9
    for x, y, h, r in ((0, 0, 3.2, .52), (.8, .2, 1.9, .38), (-.65, .4, 2.3, .4), (.2, -.75, 1.3, .32), (-.4, -.55, .8, .26)):
        for i in range(6):  # gotas congeladas uma em cima da outra
            a, b = r * (1 - i / 6) ** .8, r * (1 - (i + 1) / 6) ** .8
            p.cone("glaciar2" if x else "glaciar", (x + .05 * sin(i * 2), y + .04 * cos(i * 3), h * (i + .5) / 6), a, b * .78 if i < 5 else 0, h / 6 * 1.12, seg=8)
with k.peca("arco_gelo") as p:
    p.angulo = .35
    ang = [pi * i / 10 for i in range(11)]
    corrente(p, [(cos(a) * 3.8, .35 * sin(a * 2), sin(a) * 4.6) for a in ang], [1.75 - 1.0 * sin(a) for a in ang], ["glaciar2", "glaciar", "glaciar"], topo=(2, 8))
    for i in range(15):  # pingentes
        a = .7 + i * .125
        h = .4 + p.rng.random() * 1.1
        p.cone("gelo", (cos(a) * 3.5, .3 * sin(i * 2.1), sin(a) * 4.6 - .72 - h / 2), .012, .1, h, seg=6)
    bloco(p, 4.6, .9, .9, 1.4, 20); bloco(p, -4.7, -.7, 1.0, 1.9, 50)
with k.peca("tunel_gelo") as p:
    p.angulo = .35
    n, m = 7, 4  # aduelas em volta, aneis no comprimento
    raios = [[(2.35 * p.rng.uniform(.93, 1.05), 3.7 * p.rng.uniform(.85, 1.12)) for _ in range(n + 1)] for _ in range(m + 1)]
    for v in range(m):
        for i in range(n):
            q = []
            for j in (0, 1):
                for w in (0, 1):
                    a = -.12 + (pi + .24) * (i + j) / n
                    for R in raios[v + w][i + j]:
                        q.append((cos(a) * R, (v + w - m / 2) * 2.3, sin(a) * R * 1.08))
            p.casco(("glaciar", "glaciar2", "glaciar")[(i + v) % 3], q, bisel=.05, topo="neve" if 1 < i < n - 2 else None)
    for i in range(12):
        h, a = .3 + p.rng.random() * .8, .9 + 1.4 * p.rng.random()
        p.cone("gelo", (cos(a) * 2.2, -4 + i * .7, sin(a) * 2.45 - h / 2), .012, .09, h, seg=6)
with k.peca("cascata_gelo") as p:  # paredao de pedra com a queda-d'agua congelada
    p.angulo = .5
    for i in range(6):
        x = -5.5 + i * 2.2
        bloco(p, x, .9 + .4 * sin(i * 2), 1.7, 7.4 - .55 * abs(i - 2.5) ** 1.5, i * 30, "pedra3" if i % 2 else "pedra2", cume=.85, bisel=.1)
    for i in range(30):
        x = -3.2 + i * .22
        h = 6.7 - .22 * abs(i - 15) ** .8 + p.rng.uniform(-.3, .3)
        b = p.rng.uniform(0, 1.6) if i % 3 else 0
        y = -.85 - .35 * sin(i * .9) - .2 * p.rng.random()
        p.cone("glaciar" if i % 4 == 0 else "gelo" if i % 2 else "glaciar2", (x, y + .15, (h + b) / 2), .12 if b else .3 + .12 * p.rng.random(), .26, h - b, seg=7)
        p.esfera("glaciar2", (x, y + .25, h), (.27, .5, .22), seg=8)
    for i in range(9):
        p.pedra("glaciar2", (-3 + i * .75, -1.5 - .4 * (i % 2), .12), (.65, .6, .34), div=2, ruido=.07)
def laminas(nome, n, raio, alto):
    """Penitentes: laminas finas de neve dura, todas viradas para o mesmo lado (o do sol)."""
    with k.peca(nome) as p:
        p.angulo = .5
        for i in range(n):
            a, d = i * 2.39996, raio * math.sqrt(i / n)
            h, l = alto * p.rng.uniform(.5, 1.05), p.rng.uniform(.26, .46)
            t = .22 * h
            p.casco("neve" if i % 3 else "glaciar2", [(-l, -.13, -.1), (l, -.13, -.1), (l, .16, -.1), (-l, .16, -.1), (-l * .72, -.05 + t * .4, h * .55), (l * .66, -.05 + t * .4, h * .5), (l * .1, t, h), (-l * .12, t * .96, h * .97)], pos=(cos(a) * d, sin(a) * d, 0), rot=(0, 0, p.rng.uniform(-9, 9)))
laminas("penitentes", 15, 1.75, 2.1)
laminas("penitentes2", 9, 1.2, 1.15)
with k.peca("mesa_gelo") as p:  # pedra que protegeu o gelo do sol e ficou num pedestal
    p.angulo = .5
    p.cone("glaciar", (0, 0, .7), .75, .42, 1.6, seg=10, ruido=.05)
    p.casco("pedra3", [q for i in range(8) for q in (polar(i * .785, 1.7 * p.rng.uniform(.8, 1.1), 1.45), polar(i * .785 + .2, 1.55 * p.rng.uniform(.8, 1.1), 2.0))], bisel=.07, topo="neve", rot=(5, -6, 0))
def totem_vento(nome, perfis):
    """Colunas de rocha em camadas, comidas pelo vento: o topo duro sobra como um chapeu."""
    with k.peca(nome) as p:
        p.angulo = .7
        for x, y, r, h, gira in perfis:
            q, n = [(r * 1.25, -.2)], 9
            for i in range(n):
                t = i / (n - 1)
                q.append((r * (1.1 - .62 * t + (.16 if i % 3 == 1 else -.07 if i % 3 == 2 else 0) * p.rng.uniform(.7, 1.3)), h * (.05 + .8 * t)))
            q += [(r * .78, h * .87), (r * .86, h * .94), (r * .6, h), (0, h * 1.02)]
            p.torno("estrato", q, seg=11, pos=(x, y, 0), rot=(p.rng.uniform(-4, 4), p.rng.uniform(-4, 4), gira), esc=(1, .84), ruido=.045)
            p.pedra("neve", (x, y, h * 1.0), (r * .62, r * .54, .16), div=2, ruido=.05)
totem_vento("hoodoo_neve", [(0, 0, .85, 4.4, 0), (1.25, .4, .6, 2.9, 40), (-.95, .55, .5, 2.1, 80)])
totem_vento("hoodoo_neve2", [(0, 0, .8, 2.6, 10), (.95, -.35, .5, 1.6, 60)])
with k.peca("monte_neve") as p:  # duna com crista
    p.angulo = 3
    p.pedra("neve", (0, 0, -.25), (2.3, 1.2, .95), div=3, ruido=.02)
    p.pedra("neve", (.9, .55, -.2), (1.6, .8, .62), div=3, ruido=.02)
with k.peca("arvore_curvada") as p:  # o vento sopra sempre do mesmo lado
    p.angulo = 3
    ant = (0, 0, -.1)
    for i in range(1, 6):
        q = (.2 * i ** 1.45, 0, 3.1 * (i / 5) ** .8)
        p.capsula("tronco4", ant, q, .2 - .025 * i, .175 - .025 * i, seg=7)
        p.pedra("neve", (q[0] + .05, 0, q[2] + .12), (.26, .2, .1), div=1, ruido=.08)
        ant = q
        if i > 1:
            for j in (-1, 1):
                b = (q[0] + .85, j * (.4 + .1 * i), q[2] + .22)
                p.capsula("tronco4", q, b, .06, .02, seg=5)
                p.pedra("neve", (b[0] - .1, b[1], b[2] + .06), (.42, .24, .13), div=1, ruido=.1)
                p.cone("gelo", (b[0] - .15, b[1], b[2] - .3), .01, .045, .5, seg=5)
with k.peca("arvore_congelada") as p:  # galhos com capa de gelo e pingentes
    p.angulo = .8
    r = p.rng
    def galho(a, d, comp, g, nivel):
        b = tuple(a[i] + d[i] * comp for i in range(3))
        p.capsula("tronco4" if nivel < 2 else "gelo", a, b, g, g * .62, seg=6 if nivel < 2 else 4)
        if nivel:
            for j in range(2 if nivel < 3 else 1):
                t = r.uniform(.3, .95); h = r.uniform(.2, .6)
                p.cone("gelo", (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - h / 2), .008, .05, h, seg=4)
            p.pedra("glaciar2", b, g * 1.5 + .03, div=1, ruido=.1)
        if nivel < 3:
            for j in range(3 if nivel < 2 else 2):
                t = r.uniform(0, 6.28); v = (d[0] * .55 + cos(t) * .62, d[1] * .55 + sin(t) * .62, d[2] * .6 + .3)
                n = math.sqrt(sum(c * c for c in v)); galho(b, tuple(c / n for c in v), comp * .64, g * .6, nivel + 1)
    galho((0, 0, -.1), (.05, 0, 1), 1.6, .2, 0)
with k.peca("espinho_gelo") as p:  # garras curvas do Pico do Dragao
    p.angulo = .5
    for i in range(6):
        a, h, g = i * 1.05, 5.4 - .75 * i, .62 - .06 * i
        ant, r0 = polar(a, .5 + .16 * i, -.3), g
        for s in range(1, 6):
            t = s / 5
            q = (polar(a, .5 + .16 * i + 1.5 * t * t)[0], polar(a, .5 + .16 * i + 1.5 * t * t)[1], h * t)
            m = tuple((ant[c] + q[c]) / 2 for c in range(3)); r1 = g * (1 - t) + .02
            d = [q[c] - ant[c] for c in range(3)]; L = math.sqrt(sum(c * c for c in d))
            p.cone("glaciar" if i % 2 else "gelo", m, r0, r1, L * 1.04, rot=(0, math.degrees(math.acos(d[2] / L)), math.degrees(math.atan2(d[1], d[0]))), seg=6)
            ant, r0 = q, r1
with k.peca("diamante") as p:  # pedaco de geleira polido pelo mar, na areia preta
    p.angulo = .5
    p.casco("aqua", lascas(p.rng, 7, .7, .95, .8, .6), bisel=.12, rot=(8, -10, 0), pos=(0, 0, -.05))
    p.casco("gelo", lascas(p.rng, 6, .38, .5, .8, .6), bisel=.07, pos=(.95, .4, 0), rot=(0, 16, 0))
    p.casco("glaciar2", lascas(p.rng, 6, .26, .3, .8, .6), bisel=.05, pos=(-.6, .75, 0))
with k.peca("coluna_basalto") as p:
    p.angulo = .4
    i = 0
    for x in range(-2, 3):
        for y in range(-2, 3):
            q = (x * .62 + (y % 2) * .31, y * .54)
            d = math.hypot(*q)
            if d > 1.35:
                continue
            i += 1
            h = max(.4, 3.3 - d * 1.5 + .5 * sin(i * 2.7))
            p.cone("pedra3", (*q, h / 2 - .1), .35, .345, h, seg=6, rot=(0, 0, 30))
            if h > 1.4:
                p.cone("neve", (*q, h - .06), .34, .26, .1, seg=6, rot=(0, 0, 30))
pedras("rocha_negra", "pedra3", [(0, 0, .95, 1.1, 0), (.9, .3, .5, .55, 30), (-.5, .8, .4, .7, 50)])
pedras("rocha_negra_neve", "pedra3", [(0, 0, 1.0, 1.5, 0), (.95, .5, .6, .8, 30), (-.8, .5, .5, .9, 70)], topo="neve")
def cristais(nome, mats, varas, base=None):
    with k.peca(nome) as p:
        p.angulo = .2
        for i, (a, d, inc, h, g) in enumerate(varas):
            m = mats[i % len(mats)]
            ar = math.radians(a); s, c = sin(math.radians(inc)), cos(math.radians(inc))
            dr = (cos(ar) * s, sin(ar) * s, c); b = polar(ar, d, -.1)
            R = (0, inc, a)
            p.cone(m, tuple(b[j] + dr[j] * h * .4 for j in range(3)), g * .86, g, h * .8, rot=R, seg=6)
            p.cone(m, tuple(b[j] + dr[j] * (h * .8 + g * .75) for j in range(3)), g, 0, g * 1.5, rot=R, seg=6)
        if base:
            p.pedra(base, (0, 0, .02), (1.0, .9, .3), div=2, ruido=.12)
cristais("cristal_lilas", ["lilas", "lilas", "aqua"], [(0, 0, 3, 2.6, .34), (40, .42, 24, 1.7, .22), (160, .4, 28, 1.9, .24), (260, .45, 22, 1.4, .2), (310, .5, 42, 1.0, .15), (100, .5, 45, .9, .14)], "pedra3")
cristais("cristal_torre", ["aqua", "gelo", "lilas"], [(0, 0, 0, 5.6, .62), (70, .75, 9, 3.6, .42), (200, .7, 11, 4.1, .44), (310, .8, 14, 2.7, .36), (140, .95, 26, 1.6, .24), (20, 1.05, 32, 1.3, .2)], "pedra3")
with k.peca("arvore_cristal") as p:  # tronco de pedra escura e copa de cristal
    p.angulo = .2
    p.capsula("pedra3", (0, 0, -.1), (.15, 0, 1.4), .2, .14, seg=7)
    p.capsula("pedra3", (.15, 0, 1.4), (-.05, .1, 2.6), .14, .08, seg=6)
    for i in range(15):
        a, z = i * 2.4, 1.7 + 1.5 * i / 15
        L = 1.15 - .55 * i / 15
        b = (cos(a) * L, sin(a) * L, z + .45)
        p.capsula("pedra3", (0, .05, z), b, .045, .02, seg=4)
        for j in range(3):
            c = (b[0] + .16 * cos(a + j * 2), b[1] + .16 * sin(a + j * 2), b[2] + .06 * j)
            p.cone(("lilas", "aqua", "gelo")[(i + j) % 3], c, .13, 0, .42, rot=(sin(a) * -38, cos(a) * 38, 0), seg=5)
            p.cone(("lilas", "aqua", "gelo")[(i + j) % 3], (c[0] - .1 * cos(a), c[1] - .1 * sin(a), c[2] - .2), .02, .13, .14, rot=(sin(a) * -38, cos(a) * 38, 0), seg=5)
with k.peca("geodo") as p:  # meia-pedra aberta com cristais por dentro
    p.angulo = .5
    p.esfera("pedra3", (0, 0, 1.0), (1.9, 1.7, 1.75), seg=18, corte=lambda q: q.y < -.45 and q.z > .3, espessura=.22, ruido=.03)
    p.esfera("brilho", (0, .75, .9), (.9, .5, .8), seg=10)
    for i in range(26):
        a, f = i * 2.4, .25 + 1.15 * i / 26
        d = (sin(f) * cos(a), cos(f), sin(f) * sin(a))
        c = (d[0] * 1.45, d[1] * 1.2, 1.0 + d[2] * 1.3)
        if c[2] < .15:
            continue
        h = .55 + .3 * (i % 3)
        L = math.sqrt(d[0] ** 2 + d[1] ** 2)
        p.cone("lilas" if i % 3 else "aqua", tuple(c[j] - d[j] * h * .4 for j in range(3)), .15, 0, h, rot=(0, math.degrees(math.acos(max(-1, min(1, -d[2])))), math.degrees(math.atan2(-d[1], -d[0]))), seg=6)
with k.peca("fossil") as p:  # esqueleto de um bicho enorme, meio enterrado
    p.angulo = .9
    ant = None
    for i in range(14):
        t = i / 13
        q = (.3 * sin(t * 4), -5 + 10 * t, 1.9 * sin(pi * min(1, t * 1.15 + .12)) ** .7 + .1)
        p.pedra("osso", q, (.34 - .12 * t, .3, .3 - .1 * t), div=1, ruido=.05)
        p.cone("osso", (q[0], q[1], q[2] + .36 - .1 * t), .1, .03, .5 - .2 * t, seg=6)
        if ant:
            p.capsula("osso", ant, q, .15, seg=6)
        if 2 <= i <= 9:
            g = 1.0 - .07 * abs(i - 5)
            for l in (-1, 1):
                b = (q[0] + l * 1.7 * g, q[1] + .1, q[2] - .15); c = (q[0] + l * 1.95 * g, q[1] + .2, q[2] * .35); d = (q[0] + l * 1.2 * g, q[1] + .25, -.2)
                p.capsula("osso", q, b, .1, .1, seg=6); p.capsula("osso", b, c, .1, .085, seg=6); p.capsula("osso", c, d, .085, .04, seg=6)
        ant = q
    p.pedra("osso", (0, -6.1, .75), (.85, 1.15, .7), div=3, ruido=.02)
    p.pedra("osso", (0, -7.2, .45), (.52, .8, .36), div=2, ruido=.02)
    for l in (-1, 1):
        p.esfera("preto", (l * .52, -6.65, .95), (.2, .2, .22), seg=9)
        p.capsula("osso", (l * .6, -5.7, 1.2), (l * 1.5, -5.6, 1.9), .17, .1, seg=7)
        p.capsula("osso", (l * 1.5, -5.6, 1.9), (l * 1.5, -6.6, 2.5), .1, .02, seg=7)
    for i in range(5):
        p.pedra("neve", (.5 * sin(i * 2), -4 + 2.1 * i, .0), (1.5, 1.2, .38), div=2, ruido=.04)
with k.peca("iglu") as p:
    p.angulo = .5
    for i in range(6):
        a0, a1 = i * .262, (i + 1) * .262 - .03
        p.torno("neve" if i % 2 else "glaciar2", [(1.75 * cos(a0), 1.75 * sin(a0)), (1.82 * cos((a0 + a1) / 2), 1.82 * sin((a0 + a1) / 2)), (1.75 * cos(a1), 1.75 * sin(a1))], seg=16)
    for i in range(4):
        p.torno("neve" if i % 2 else "glaciar2", [(.68, 0), (.98, 0), (.98, .4), (.68, .4), (.68, 0)], seg=14, pos=(0, -1.35 - .4 * i, .28), rot=(90, 0, 0))
    p.esfera("preto", (0, -1.6, .35), (.66, .5, .62), seg=10)
    p.cone("glaciar2", (0, 0, 1.75), .3, .2, .16, seg=8)
with k.peca("buraco_pesca") as p:
    p.angulo = .5
    p.torno("neve", [(.55, .02), (.75, .16), (1.05, .02)], seg=16)
    p.torno("preto", [(0, .03), (.56, .03)], seg=16)
    p.cone("madeira", (1.3, .3, .22), .24, .26, .44, seg=10)
    p.capsula("madeira", (1.0, 0, .0), (.35, 0, 1.0), .025, seg=5)
    p.capsula("tecido2", (.35, 0, 1.0), (.1, 0, .03), .006, seg=4)

k.exportar(sys.argv[1], chao=True)
