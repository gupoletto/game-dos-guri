"""O mar: barcos (canoa, jangada, saveiro e navio), o porto e o que so existe em cada ilha.

Barcos: linha d'agua em z = 0, frente para -Y (vira +Z no jogo). As velas usam os materiais `vela` e `vela2` e a faixa do casco `pintura`, que o jogo troca de cor.
"""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

k = Kit({
    "madeira": "#9a6a42", "madeira2": "#6a4630", "tabua": "#c08a56", "pintura": "#b5382f", "vela": "#f4ead2", "vela2": "#d9584a", "corda": "#d8c08a", "metal": "#8f98a6", "preto": "#26242b", "ouro": "#e8b84a",
    "tronco": "#8a5a38", "tronco4": "#74513a", "casca_palma": "#a08660", "palma": "#4f9a3e", "palma2": "#8ec04c", "palma3": "#b09a52", "folha": "#5aa04a", "folha2": "#8fc64c", "folha6": "#3f8a56", "grama": "#9ed052", "pinho": "#3f8a62", "musgo": "#6f9a48",
    "pedra": "#b3b8b0", "pedra2": "#7f8a86", "pedra3": "#3a3640", "barro": "#c98a52", "roxa": "#6a628c", "roxa2": "#4c4a70", "areia": "#f0d79a", "osso": "#efe7d2", "neve": "#f2f7fb", "gelo": "#a8dcf2", "glaciar": "#56aee0", "glaciar2": "#c2e8f8",
    "coral": "#ff6f6a", "coral2": "#ff9a5a", "coral3": "#b86ae0", "coral4": "#3fd0c0", "coral5": "#ffd45a", "rosa": "#f7a0bc", "alga": "#3f8f5a", "alga2": "#7fb04a", "concha": "#ffd9c0", "perola": "#fbf4ff",
    "vermelho": "#d8432f", "branco": "#f4f0e8", "azul": "#3a78c0", "amarelo": "#f2cb4a", "tecido": "#a8372f", "tecido2": "#efe3c8", "vidro": "#ffe9a0", "brilho": "#86ffd8", "fogo": "#ff8a34", "brasa": "#7a2a1c", "verde": "#4a7a5a",
}, 0.9)
cos, sin, pi = math.cos, math.sin, math.pi


def polar(a, r, z=0.0):
    return (cos(a) * r, sin(a) * r, z)


# ------------------------------------------------------------------ barcos
def largura(y, L, W, popa, bico=2.4):
    """Meia largura do casco em y (de -L, na proa, a +L, na popa)."""
    t = y / L
    return W * (max(0.03, 1 - (-t) ** bico) if t < 0 else 1 - (1 - popa) * t * t)


def casco(p, L, W, topo, calado, popa=0.7, fundo=0.45, mat="madeira", faixa=None, n=9, sobe=0.0, bico=2.4):
    """Barriga do barco: tres andares, cada um uma casca convexa, com a proa subindo."""
    ys = [-L + 2 * L * i / n for i in range(n + 1)]
    z0 = -calado
    camadas = [(z0, fundo * 0.35), (z0 * 0.35 + topo * 0.1, fundo + 0.28), (topo * 0.62, 0.93), (topo, 1.0)]
    for c, ((za, fa), (zb, fb)) in enumerate(zip(camadas, camadas[1:])):
        pts = []
        for y in ys:
            w, sb = largura(y, L, W, popa, bico), sobe * max(0, -y / L) ** 2
            rec = 1 - 0.13 * (2 - c) * (1 if y < 0 else 0.35)
            for s in (1, -1):
                pts += [(s * w * fa, y * rec, za + sb * 0.4), (s * w * fb, y * (rec + 0.1 if c < 2 else 1), zb + sb * (0.6 if c < 2 else 1))]
        p.casco(faixa if faixa and c == 2 else mat, pts)


def amurada(p, L, W, z0, alt, popa=0.7, sobe=0.0, mat="madeira2", tampa=None, n=9, esp=0.09, y0=-1.0, y1=1.0, bico=2.4, fecha=True):
    """Parede baixa que acompanha a borda do conves."""
    ys = [L * (y0 + (y1 - y0) * i / n) for i in range(n + 1)]
    pt = [(largura(y, L, W, popa, bico), y, z0 + sobe * max(0, -y / L) ** 2) for y in ys]
    for s in (1, -1):
        for (wa, ya, za), (wb, yb, zb) in zip(pt, pt[1:]):
            p.casco(mat, [(s * w, y, z + h) for w, y, z in ((wa, ya, za), (wb, yb, zb)) for h in (0, alt)] + [(s * max(0, w - esp), y, z + h) for w, y, z in ((wa, ya, za), (wb, yb, zb)) for h in (0, alt)])
            if tampa:
                p.capsula(tampa, (s * (wa - esp / 2), ya, za + alt), (s * (wb - esp / 2), yb, zb + alt), esp * 0.85, seg=4)
    if fecha and y1 == 1.0:
        w, y, z = pt[-1]
        p.caixa(mat, (0, y - esp / 2, z + alt / 2), (2 * w, esp, alt), bisel=0)
        if tampa:
            p.capsula(tampa, (-w, y - esp / 2, z + alt), (w, y - esp / 2, z + alt), esp * 0.85, seg=4)


def vela_cheia(p, mat, larg_b, larg_t, alt, pos, barriga=0.5, n=4, faixas=None):
    """Vela quadrada estufada para a frente (-Y), em gomos."""
    x0, y0, z0 = pos
    for i in range(n):
        a, b = i / n, (i + 1) / n
        def linha(t):
            w, bj = (larg_b + (larg_t - larg_b) * t) / 2, barriga * sin(pi * (0.12 + 0.8 * t))
            return [(x0 + w * u, y0 - bj * (1 - u * u * 0.75), z0 + alt * t) for u in (-1, -0.5, 0, 0.5, 1)]
        q = linha(a) + linha(b)
        p.casco(faixas[i % len(faixas)] if faixas else mat, q + [(c[0], c[1] + 0.05, c[2]) for c in q])


def vela_tri(p, mat, a, b, c, barriga=0.35, lado=1, faixa=None):
    """Vela de tres pontas. `lado` e para onde ela estufa (x)."""
    m = [tuple((q[i] + r[i]) / 2 + (lado * barriga if i == 0 else 0) for i in range(3)) for q, r in ((a, b), (b, c), (c, a))]
    g = tuple((a[i] + b[i] + c[i]) / 3 + (lado * barriga * 1.35 if i == 0 else 0) for i in range(3))
    borda = [a, m[0], b, m[1], c, m[2]]
    for i, (q, r) in enumerate(zip(borda, borda[1:] + borda[:1])):
        f = [q, r, g]
        p.casco(faixa if faixa and i in (0, 5) else mat, f + [(v[0] + lado * 0.05, v[1], v[2]) for v in f])


def carranca(p, x, y, z, e=1.0):
    """Cara de bicho na proa, para espantar o que vem do fundo."""
    p.casco("ouro", [(x + s * a * e, y + b * e, z + c * e) for s in (1, -1) for a, b, c in ((.26, .1, .1), (.3, -.05, .42), (.2, -.3, .5), (.2, -.42, .16), (.16, .3, .5), (.12, -.2, -.02))])
    p.casco("ouro", [(x + s * a * e, y + b * e, z + c * e) for s in (1, -1) for a, b, c in ((.17, -.36, .1), (.13, -.66, .16), (.13, -.64, .3), (.17, -.36, .36))])
    p.casco("vermelho", [(x + s * .13 * e, y + b * e, z + c * e) for s in (1, -1) for b, c in ((-.3, .06), (-.62, .08), (-.62, .14), (-.3, .14))])
    for s in (1, -1):
        for i in range(3):
            p.cone("branco", (x + s * .12 * e, y - (.42 + i * .09) * e, z + .1 * e), .035 * e, 0, .1 * e, seg=4)
        p.esfera("branco", (x + s * .2 * e, y - .3 * e, z + .42 * e), .1 * e, seg=6)
        p.esfera("preto", (x + s * .22 * e, y - .38 * e, z + .43 * e), .05 * e, seg=5)
        p.cone("vermelho", (x + s * .24 * e, y + .16 * e, z + .56 * e), .1 * e, 0, .4 * e, rot=(-30, s * 24, 0), seg=5)


def canhao_no_bordo(p, x, y, z, s, e=1.0):
    p.cone("preto", (x + s * .28 * e, y, z), .17 * e, .13 * e, .95 * e, rot=(0, s * 90, 0), seg=8)
    p.cone("preto", (x + s * .76 * e, y, z), .18 * e, .18 * e, .1 * e, rot=(0, s * 90, 0), seg=8)
    p.caixa("madeira2", (x - s * .06 * e, y, z - .19 * e), (.6 * e, .32 * e, .2 * e), bisel=0)


with k.peca("barco_canoa") as p:
    p.angulo = .4
    casco(p, 2.45, .52, .3, .22, popa=.06, mat="madeira", faixa="pintura", sobe=.34, bico=2.2)
    amurada(p, 2.45, .52, .3, .2, popa=.06, sobe=.34, tampa="tabua", bico=2.2, fecha=False, esp=.07)
    p.casco("madeira2", [(s * w, y, z) for s in (1, -1) for w, y in ((.36, -1.3), (.42, 0), (.3, 1.5)) for z in (.3, .315)])
    for y in (-.95, .35):
        p.caixa("tabua", (0, y, .42), (.92, .3, .06), bisel=0)
    p.torno("corda", [(.13, 0), (.2, 0), (.2, .09), (.13, .09), (.13, 0)], seg=9, pos=(.05, -1.45, .33))
    for s in (1, -1):  # olhos pintados na proa
        p.esfera("branco", (s * .23, -1.92, .5), (.03, .1, .08), rot=(0, 0, s * -24), seg=7)
        p.esfera("preto", (s * .255, -1.94, .5), (.02, .045, .045), seg=6)
with k.peca("barco_remo") as p:  # a mao segura perto da origem; a pa aponta para baixo
    p.capsula("tabua", (0, 0, .62), (0, 0, -.62), .032, seg=5)
    p.capsula("madeira2", (-.09, 0, .64), (.09, 0, .64), .03, seg=5)
    p.placa("pintura", [(-.05, 0), (.05, 0), (.12, -.2), (.12, -.44), (.05, -.56), (-.05, -.56), (-.12, -.44), (-.12, -.2)], .035, pos=(0, 0, -.5))
with k.peca("barco_jangada") as p:
    p.angulo = .4
    for i in range(6):
        x = -.95 + i * .38
        c = 2.75 - abs(i - 2.5) * .22
        p.capsula("tabua" if i % 2 else "madeira", (x, -c, .1 + .1 * (1 - abs(i - 2.5) / 3)), (x, c, .08), .2, .19, seg=7)
        p.cone("madeira2", (x, -c - .12, .12 + .1 * (1 - abs(i - 2.5) / 3)), .15, .05, .3, rot=(90, 0, 0), seg=7)
    for y in (-1.7, 0, 1.7):
        p.caixa("madeira2", (0, y, .32), (2.3, .16, .1), bisel=0)
    p.capsula("madeira2", (0, -.7, .3), (0, -.45, 5.0), .09, .05, seg=6)
    p.capsula("madeira", (0, -.55, 1.15), (.35, 2.3, 1.5), .05, .035, seg=5)
    vela_tri(p, "vela", (0, -.42, 4.85), (0, -.62, 1.25), (.35, 2.25, 1.6), barriga=.3, faixa="vela2")
    p.caixa("tabua", (0, 1.15, .62), (1.5, .4, .08), bisel=0)
    for s in (1, -1):
        p.caixa("madeira2", (s * .6, 1.15, .45), (.1, .3, .3), bisel=0)
    p.caixa("pintura", (.62, -.25, .5), (.5, .42, .34), bisel=.03)  # caixa de isca
    p.torno("corda", [(.2, 0), (.3, 0), (.3, .1), (.2, .1), (.2, 0)], seg=9, pos=(-.6, -1.2, .3))
    for s in (1, -1):  # bodoque de cada lado
        p.capsula("madeira2", (s * .95, .3, .3), (s * 1.05, .3, .75), .06, seg=5)
        for t in (-1, 1):
            p.capsula("madeira2", (s * 1.05, .3, .75), (s * 1.12, .3 + t * .2, 1.05), .045, .035, seg=5)
        p.capsula("vermelho", (s * 1.12, .1, 1.05), (s * .9, .3, .95), .018, seg=4)
        p.capsula("vermelho", (s * 1.12, .5, 1.05), (s * .9, .3, .95), .018, seg=4)
with k.peca("barco_saveiro") as p:
    p.angulo = .4
    casco(p, 4.6, 1.42, .95, .62, popa=.74, mat="madeira", faixa="pintura", sobe=.75)
    p.casco("tabua", [(s * largura(y, 4.6, 1.42, .74) * .95, y, .97 + z) for s in (1, -1) for y in (-3.4, -2, 0, 2.4, 4.45) for z in (0, .03)])
    amurada(p, 4.6, 1.42, .95, .42, popa=.74, sobe=.75, tampa="tabua")
    p.casco("tabua", [(s * w, y, z) for s in (1, -1) for w, y in ((.95, 2.5), (.95, 4.5)) for z in (.98, 1.34)])  # degrau do leme
    p.caixa("madeira2", (0, -1.9, 1.15), (1.1, .95, .34), bisel=.03)
    p.capsula("madeira2", (0, -.9, .9), (0, -.75, 7.4), .14, .07, seg=7)
    p.capsula("madeira", (0, -.75, 1.95), (0, 3.5, 2.35), .08, .06, seg=6)
    p.capsula("madeira", (0, -.75, 5.1), (0, 2.5, 7.3), .07, .05, seg=6)
    # vela grande, de quatro pontas, estufada para um lado
    for i, (a, b) in enumerate(((0, .34), (.34, .68), (.68, 1))):
        def ponto(u, v):
            bx = .55 * sin(pi * min(1, u * .9 + .08)) * sin(pi * (.12 + .76 * v))
            e, d = (-.62, 2.05 + 3.0 * v), (3.35 + (2.4 - 3.35) * v, 2.4 + (7.1 - 2.4) * v)
            return (bx, e[0] + (d[0] - e[0]) * u, e[1] + (d[1] - e[1]) * u)
        q = [ponto(u, v) for v in (a, b) for u in (0, .33, .66, 1)]
        p.casco("vela2" if i == 1 else "vela", q + [(c[0] + .05, c[1], c[2]) for c in q])
    vela_tri(p, "vela", (0, -.95, 6.4), (0, -1.2, 1.7), (0, -5.5, 2.35), barriga=.32)
    p.capsula("madeira2", (0, -4.0, 1.7), (0, -5.75, 2.4), .1, .05, seg=6)
    carranca(p, 0, -4.35, 1.35, .8)
    for s in (1, -1):
        for y in (-.4, 1.2):
            canhao_no_bordo(p, s * 1.2, y, 1.5, s, .8)
        p.capsula("corda", (s * 1.3, .2, 1.4), (0, -.78, 5.6), .02, seg=4)
        p.capsula("corda", (s * 1.35, -.9, 1.4), (0, -.78, 5.6), .02, seg=4)
        p.torno("branco", [(.2, 0), (.32, 0), (.32, .1), (.2, .1), (.2, 0)], seg=10, pos=(s * 1.42, 2.6, 1.05), rot=(0, 90, 0))
    p.caixa("vidro", (0, 4.66, 1.0), (.7, .06, .22), bisel=0)
with k.peca("barco_navio") as p:
    p.angulo = .4
    L, W = 8.6, 2.5
    casco(p, L, W, 2.1, 1.3, popa=.8, mat="madeira", faixa="pintura", sobe=1.5, n=11)
    p.casco("tabua", [(s * largura(y, L, W, .8) * .95, y, 2.12 + z) for s in (1, -1) for y in (-6, -3.6, 0, 4, 8.4) for z in (0, .04)])
    amurada(p, L, W, 2.1, .62, popa=.8, sobe=1.5, tampa="ouro", n=11, esp=.13)
    # castelo da popa, onde fica o leme
    p.casco("madeira", [(s * largura(y, L, W, .8) * f, y, z) for s in (1, -1) for y, f in ((3.6, .99), (8.75, 1.05)) for z in (2.1, 3.35)])
    p.casco("tabua", [(s * largura(y, L, W, .8) * .97, y, z) for s in (1, -1) for y in (3.55, 8.7) for z in (3.35, 3.41)])
    for s in (1, -1):
        for i in range(6):
            y = 3.7 + i * .98
            p.capsula("ouro", (s * largura(y, L, W, .8) * .99, y, 3.4), (s * largura(y, L, W, .8) * .99, y, 4.0), .05, seg=4)
        p.capsula("ouro", (s * largura(3.7, L, W, .8) * .99, 3.7, 4.0), (s * largura(8.6, L, W, .8) * 1.02, 8.6, 4.05), .07, seg=5)
        for y in (4.7, 6.3):
            p.caixa("vidro", (s * largura(y, L, W, .8) * 1.015, y, 2.75), (.06, .6, .5), bisel=0)
        p.caixa("tabua", (s * 1.3, 3.2, 2.5), (.8, .5, .4), bisel=0)  # escada
        p.caixa("tabua", (s * 1.3, 3.0, 2.3), (.8, .9, .34), bisel=0)
    p.capsula("ouro", (-1.9, 8.7, 4.05), (1.9, 8.7, 4.05), .07, seg=5)
    p.caixa("madeira2", (0, 8.86, 2.6), (3.6, .12, 1.3), bisel=0)
    for x in (-1.15, 0, 1.15):
        p.caixa("vidro", (x, 8.93, 2.75), (.75, .06, .7), bisel=0)
    p.caixa("madeira", (0, 3.55, 2.75), (.8, .1, 1.1), bisel=0)
    p.caixa("madeira2", (0, .6, 2.24), (1.5, 1.5, .16), bisel=0)  # porao
    for y, alto, e in ((-3.2, 9.6, .86), (1.6, 11.4, 1.0)):
        p.capsula("madeira2", (0, y, 2.0), (0, y, alto), .22, .1, seg=8)
        p.cone("madeira", (0, y, 7.4 * e + .4), .5, .62, .42, seg=8)
        p.capsula("madeira", (-2.9 * e, y - .16, 6.75 * e), (2.9 * e, y - .16, 6.75 * e), .1, seg=5)
        p.capsula("madeira", (-2.1 * e, y - .12, 9.5 * e), (2.1 * e, y - .12, 9.5 * e), .08, seg=5)
        vela_cheia(p, "vela", 6.0 * e, 5.4 * e, 3.3 * e, (0, y - .2, 3.35 * e), .95 * e, 4, ("vela", "vela2", "vela", "vela2"))
        vela_cheia(p, "vela", 4.3 * e, 3.8 * e, 2.0 * e, (0, y - .16, 7.4 * e), .6 * e, 3, ("vela",))
    vela_tri(p, "vela", (0, -3.5, 7.9), (0, -4.6, 3.6), (0, -10.3, 5.1), barriga=.5, faixa="vela2")
    p.capsula("madeira2", (0, -7.4, 3.5), (0, -10.8, 5.2), .19, .08, seg=7)
    carranca(p, 0, -8.1, 3.0, 1.5)
    for s in (1, -1):
        for y in (-4.2, -2.2, -.2, 1.8):
            w = largura(y, L, W, .8)
            p.caixa("preto", (s * w * .985, y, 1.72), (.12, .62, .56), bisel=0)
            canhao_no_bordo(p, s * (w - .3), y, 1.72, s, 1.0)
            p.caixa("pintura", (s * (w + .1), y, 2.12), (.1, .66, .3), rot=(0, s * -50, 0), bisel=0)
        for y in (-3.6, -2.8, 1.2, 2.0):
            p.capsula("corda", (s * largura(y, L, W, .8), y, 2.7), (0, (-3.2 if y < 0 else 1.6), 7.2), .025, seg=4)
        p.cone("ouro", (s * 2.1, 8.6, 4.6), .16, .2, .4, seg=6)
        p.cone("vidro", (s * 2.1, 8.6, 4.62), .12, .14, .3, seg=6)
with k.peca("barco_leme") as p:  # roda de leme, de pe no conves
    p.caixa("madeira2", (0, .1, .42), (.18, .16, .84), bisel=.02)
    p.torno("madeira", [(.3, -.03), (.38, -.03), (.38, .03), (.3, .03), (.3, -.03)], seg=12, pos=(0, -.02, .95), rot=(90, 0, 0))
    for i in range(4):
        a = i * pi / 4
        p.capsula("tabua", (cos(a) * .5, -.02, .95 + sin(a) * .5), (-cos(a) * .5, -.02, .95 - sin(a) * .5), .026, seg=4)
    p.esfera("ouro", (0, -.04, .95), .07, seg=6)
with k.peca("barco_bandeira") as p:  # presa no mastro, voa para +Y
    for i, m in enumerate(("vela2", "vela", "vela2")):
        p.placa(m, [(0, i * .28), (1.5 - i * .12, i * .28 + .08), (1.3 - i * .1, i * .28 + .36), (0, i * .28 + .28)], .035, rot=(0, 0, 90))

# ------------------------------------------------------------------ o porto
with k.peca("pier") as p:  # 4 m de comprimento em Y, 2,6 m de largura, tampo em z = 0
    p.angulo = .4
    for i in range(8):
        y = -1.76 + i * .505
        p.caixa("tabua" if i % 3 else "madeira", (p.rng.uniform(-.05, .05), y, -.05), (2.6 * p.rng.uniform(.96, 1.03), .45, .1), rot=(0, 0, p.rng.uniform(-1.5, 1.5)), bisel=0)
    for s in (1, -1):
        p.caixa("madeira2", (s * 1.0, 0, -.2), (.18, 4.02, .2), bisel=0)
        p.cone("madeira2", (s * 1.12, 1.4, -2.2), .17, .14, 5.0, seg=6)
        p.cone("corda", (s * 1.12, 1.4, .08), .19, .19, .14, seg=6)
with k.peca("placa_porto") as p:  # portico com ancora
    p.angulo = .4
    for s in (1, -1):
        p.cone("madeira2", (s * 2.0, 0, 1.7), .2, .15, 3.6, seg=7)
        p.pedra("pedra", (s * 2.0, 0, .1), (.42, .42, .3), div=1)
    p.caixa("tabua", (0, 0, 3.2), (5.0, .22, .7), rot=(0, 1.5, 0), bisel=.03)
    p.caixa("pintura", (0, -.02, 3.62), (5.3, .3, .14), rot=(0, 1.5, 0), bisel=.02)
    p.torno("metal", [(.13, -.05), (.2, -.05), (.2, .05), (.13, .05), (.13, -.05)], seg=9, pos=(0, -.16, 3.44), rot=(90, 0, 0))
    p.caixa("metal", (0, -.16, 3.12), (.1, .08, .55), bisel=0)
    p.capsula("metal", (-.3, -.16, 3.05), (0, -.16, 2.86), .05, seg=5)
    p.capsula("metal", (.3, -.16, 3.05), (0, -.16, 2.86), .05, seg=5)
    p.torno("branco", [(.3, 0), (.46, 0), (.46, .14), (.3, .14), (.3, 0)], seg=10, pos=(1.7, -.1, 3.2), rot=(90, 0, 0))
with k.peca("estaleiro") as p:  # galpao aberto com um casco em construcao
    p.angulo = .4
    for x in (-4.2, 4.2):
        for y in (-4.4, 0, 4.4):
            p.caixa("madeira2", (x, y, 2.1), (.34, .34, 4.2), bisel=0)
        p.caixa("madeira", (x, 0, 4.15), (.3, 9.6, .3), bisel=0)
    for s in (1, -1):
        for i in range(5):
            p.caixa("pintura" if i % 2 else "madeira", (s * (.52 + i * 1.02), 0, 6.15 - i * .47), (1.16, 10.2, .13), rot=(0, s * 25, 0), bisel=0)
    p.caixa("madeira2", (0, 0, 6.42), (.36, 10.3, .3), bisel=0)
    for y in (-2.6, 0, 2.6):  # berco
        p.casco("madeira2", [(s * w, y + d, z) for s in (1, -1) for d in (-.14, .14) for w, z in ((1.7, 0), (1.5, .75), (.2, .5), (.2, 0))])
    p.capsula("madeira", (0, -3.7, .9), (0, 3.6, .72), .16, seg=6)
    for i in range(8):
        y = -3.1 + i * .88
        w = largura(y, 3.7, 1.35, .7)
        for s in (1, -1):
            p.capsula("tabua", (0, y, .75), (s * w * .8, y, 1.15), .07, seg=4)
            p.capsula("tabua", (s * w * .8, y, 1.15), (s * w, y, 1.95), .07, .055, seg=4)
    for s in (1, -1):
        for z, f in ((1.15, .8), (1.5, .9)):
            pts = [(s * largura(y, 3.7, 1.35, .7) * f, y, z) for y in (-3.5, -2.2, -.9, .5)]
            for a, b in zip(pts, pts[1:]):
                p.capsula("madeira", a, b, .13, seg=4)
    p.caixa("tabua", (3.3, 2.6, .85), (1.1, 2.6, .12), bisel=0)
    for y in (1.6, 3.6):
        p.caixa("madeira2", (3.3, y, .4), (.9, .14, .8), bisel=0)
    p.caixa("metal", (3.2, 2.2, .97), (.5, .12, .1), rot=(0, 0, 20), bisel=0)
    for i in range(3):
        p.capsula("tronco", (-3.4 + i * .38, -3.2, .22), (-3.3 + i * .38, 1.6, .22), .2, seg=7)
with k.peca("casa_palafita") as p:
    p.angulo = .4
    for x in (-1.7, 1.7):
        for y in (-1.5, 1.5):
            p.cone("madeira2", (x, y, .2), .16, .13, 2.6, seg=6)
    p.caixa("tabua", (0, -.4, 1.4), (4.4, 4.8, .16), bisel=0)
    p.caixa("azul", (0, .3, 2.55), (3.5, 3.0, 2.2), bisel=.03)
    for s in (1, -1):
        p.casco("pintura", [(x, .3 + y, z) for x in (-2.05, 2.05) for y, z in ((s * 2.0, 3.5), (s * 2.0, 3.62), (0, 4.75), (0, 4.63))])
        p.casco("azul", [(s * a, .3 + y, z) for a in (1.7, 1.75) for y, z in ((-1.5, 3.6), (1.5, 3.6), (0, 4.5))])
        p.caixa("vidro", (s * 1.0, -1.22, 2.65), (.62, .06, .62), bisel=0)
        p.caixa("branco", (s * 1.0, -1.23, 2.3), (.78, .1, .08), bisel=0)
    p.caixa("madeira2", (0, -1.22, 2.3), (.8, .08, 1.6), bisel=0)
    for i in range(4):
        p.caixa("tabua", (0, -2.95 - i * .3, 1.2 - i * .36), (1.2, .34, .1), bisel=0)
    for x in (-2.1, -.8, .8, 2.1):
        p.caixa("madeira2", (x, -2.7, 1.85), (.1, .1, .9), bisel=0)
    for a, b in ((-2.1, -.8), (.8, 2.1)):
        p.capsula("corda", (a, -2.7, 2.2), (b, -2.7, 2.2), .035, seg=4)
with k.peca("guindaste") as p:
    p.angulo = .4
    p.caixa("madeira2", (0, 0, .2), (1.6, 1.6, .4), bisel=.03)
    p.caixa("madeira", (0, 0, 2.1), (.36, .36, 3.8), bisel=0)
    p.capsula("madeira", (0, .9, 3.4), (0, -3.0, 4.9), .15, .1, seg=6)
    p.capsula("madeira2", (0, 0, 2.2), (0, -1.5, 4.25), .09, seg=5)
    p.capsula("corda", (0, -2.9, 4.8), (0, -2.9, 1.9), .03, seg=4)
    p.caixa("tabua", (0, -2.9, 1.5), (.8, .8, .75), bisel=.03)
    p.caixa("pintura", (0, -2.9, 1.5), (.84, .84, .14), bisel=0)
    p.pedra("pedra2", (0, .95, 3.2), (.34, .34, .3), div=1)

# ------------------------------------------------------------------ coisas de praia e de mar
with k.peca("boia_mar") as p:
    p.angulo = .4
    p.torno("vermelho", [(0, -.5), (.6, -.3), (.8, .1), (.62, .42), (0, .5)], seg=9)
    p.torno("branco", [(.7, -.16), (.84, -.08), (.84, .14), (.74, .24)], seg=9)
    for i in range(3):
        a = i * 2.094
        p.capsula("metal", polar(a, .42, .4), (0, 0, 1.6), .045, seg=4)
    p.cone("vidro", (0, 0, 1.66), .13, .1, .3, seg=6)
with k.peca("ancora") as p:
    p.angulo = .4
    p.capsula("metal", (0, 0, .1), (.55, .1, 2.1), .11, .09, seg=6)
    p.capsula("metal", (-.1, .55, 1.75), (.95, -.4, 1.7), .07, seg=6)
    p.torno("metal", [(.14, -.05), (.24, -.05), (.24, .05), (.14, .05), (.14, -.05)], seg=9, pos=(.62, .12, 2.35), rot=(90, 0, 20))
    for s in (1, -1):
        p.capsula("metal", (0, 0, .1), (s * .75, -.05, .55), .11, .07, seg=6)
        p.cone("metal", (s * .86, -.05, .72), .17, 0, .4, rot=(0, s * 22, 0), seg=4)
    for i in range(5):
        p.torno("preto", [(.07, -.03), (.13, -.03), (.13, .03), (.07, .03), (.07, -.03)], seg=6, pos=(.75 + i * .2, .2 + i * .12, .12), rot=(90 * (i % 2), 0, 30))
with k.peca("rede_pesca") as p:
    p.angulo = .4
    for x in (-1.2, 1.2):
        p.capsula("madeira2", (x, 0, -.1), (x * 1.05, 0, 1.9), .07, .05, seg=5)
    for i in range(5):
        t = i / 4
        for j in range(4):
            a, b = -1.2 + j * .6, -1.2 + (j + 1) * .6
            p.capsula("corda", (a, .1 * t, 1.75 - t * 1.3 - .3 * (1 - (a / 1.2) ** 2)), (b, .1 * t, 1.75 - t * 1.3 - .3 * (1 - (b / 1.2) ** 2)), .022, seg=3)
    for j in range(5):
        x = -1.2 + j * .6
        p.capsula("corda", (x, 0, 1.75 - .3 * (1 - (x / 1.2) ** 2)), (x, .1, .45 - .3 * (1 - (x / 1.2) ** 2)), .02, seg=3)
    for x in (-.7, .1, .8):
        p.esfera("vermelho", (x, -.02, 1.5 - .3 * (1 - (x / 1.2) ** 2)), .1, seg=6)
    p.casco("concha", [(.2, -.1, .9), (.75, -.1, 1.05), (.75, -.1, .8), (.95, -.1, 1.08), (.95, -.1, .76), (.45, -.18, .92), (.45, -.02, .92)])
for nome, alto, curva, comp, mat, coco in (("coqueiro", 6.4, 2.3, 2.5, "palma", 6), ("coqueiro2", 5.0, -2.6, 2.2, "palma2", 4), ("coqueiro_seco", 5.4, 1.5, 1.7, "palma3", 0)):
    with k.peca(nome) as p:
        p.angulo = .5
        r, ant, g = p.rng, (0, 0, -.2), .24
        for s in range(1, 9):
            t = s / 8
            q = (curva * (t ** 1.7), .25 * sin(t * 2.4), alto * t * (1 - .06 * t))
            p.capsula("casca_palma", ant, q, g * (1.35 if s == 1 else 1 - (t - .12) * .4), g * (1 - t * .4), seg=7)
            p.cone("tronco4" if s % 2 else "casca_palma", q, g * (1.16 - t * .4), g * (1.02 - t * .4), .08, seg=7)
            ant = q
        n = 11 if coco else 6
        for i in range(n):
            p.fronde(mat if i % 3 else ("palma2" if coco else "palma3"), ant, i * 360 / n + r.uniform(-10, 10), comp * r.uniform(.85, 1.1), .62, ergue=.6 * r.uniform(.5, 1.5) * (1 if coco else .3), cai=r.uniform(.9, 1.15), n=6, serra=.55)
        for i in range(coco):
            p.esfera("tronco" if i % 2 else "folha2", (ant[0] + cos(i * 2.1) * .26, ant[1] + sin(i * 2.1) * .26, ant[2] - .2 - .1 * (i % 2)), .16, seg=6)
with k.peca("coco") as p:
    p.esfera("tronco", (0, 0, .12), .16, seg=7)
    p.casco("branco", [(cos(a) * .15 + .34, sin(a) * .15, .16) for a in (0, 1, 2, 3, 4, 5)] + [(.34, 0, .1)])
    p.casco("tronco", [(cos(a) * .17 + .34, sin(a) * .17, .15) for a in (0, 1, 2, 3, 4, 5)] + [(cos(a) * .1 + .34, sin(a) * .1, .02) for a in (0, 1, 2, 3, 4, 5)])
with k.peca("concha") as p:
    p.casco("concha", [(0, .18, .03)] + [(sin(a) * .22, -cos(a) * .22, .02) for a in (-1.3, -.8, -.3, .3, .8, 1.3)] + [(sin(a) * .13, -cos(a) * .12, .13) for a in (-1, 0, 1)])
    for a in (-.9, -.3, .3, .9):
        p.capsula("coral2", (0, .15, .08), (sin(a) * .2, -cos(a) * .2, .07), .014, seg=3)
with k.peca("concha_gigante") as p:
    p.angulo = .4
    ant = None
    for i in range(16):
        a, r = i * .62, 1.0 * (1 - i / 17)
        q = (cos(a) * r * .75, sin(a) * r * .75, .5 + i * .085)
        if ant:
            p.capsula("concha" if i % 2 else "coral2", ant, q, .5 * (1 - (i - 1) / 17), .5 * (1 - i / 17), seg=6)
        ant = q
    p.casco("rosa", [(1.0, -.5, .1), (1.15, .5, .1), (.7, .4, 1.0), (.75, -.4, 1.0), (.6, 0, .5)])
with k.peca("estrela_mar") as p:
    for i in range(5):
        a = i * 1.2566
        p.casco("coral2", [(0, 0, .1), (0, 0, 0)] + [(cos(a + d) * .11, sin(a + d) * .11, z) for d in (-.6, .6) for z in (0, .06)] + [(cos(a) * .3, sin(a) * .3, .01)])
        p.esfera("coral5", (cos(a) * .13, sin(a) * .13, .075), .022, seg=4)
with k.peca("alga") as p:
    p.angulo = .5
    for i in range(6):
        a = i * 1.05
        p.fronde("alga" if i % 2 else "alga2", polar(a, .1), math.degrees(a), p.rng.uniform(.7, 1.15), .17, ergue=1.5, cai=.35, n=5, vinco=.1)
with k.peca("pedra_praia") as p:
    p.pedra("areia", (0, 0, .35), (.95, .75, .6), div=2, ruido=.12)
    p.pedra("pedra", (.75, .35, .2), (.45, .4, .34), div=1, ruido=.12)
    p.casco("musgo", [(cos(a) * .5, sin(a) * .4, .78) for a in range(6)] + [(0, 0, .96)])
with k.peca("guarda_sol") as p:
    p.angulo = .4
    p.capsula("tronco", (0, 0, -.2), (.12, 0, 2.5), .06, .045, seg=6)
    for z, r, h in ((2.05, 1.5, .5), (2.4, .95, .42)):
        p.saia("palma3", (.12, 0, z), r, h, pontas=11, cai=.3, recuo=.75)
    p.casco("vela2", [(-.75, .5, .06), (.3, .5, .06), (.3, 1.9, .06), (-.75, 1.9, .06), (-.75, .5, .02), (.3, 1.9, .02)])
    p.casco("vela", [(-.75, .9, .065), (.3, .9, .065), (.3, 1.3, .065), (-.75, 1.3, .065), (-.75, .9, .03)])
with k.peca("castelo_areia") as p:
    p.angulo = .4
    p.cone("areia", (0, 0, .12), 1.25, 1.1, .3, seg=10)
    p.caixa("areia", (0, 0, .5), (1.0, 1.0, .6), bisel=.03)
    for x, y in ((-.58, -.58), (.58, -.58), (-.58, .58), (.58, .58)):
        p.cone("areia", (x, y, .6), .26, .22, .9, seg=8)
        p.cone("areia", (x, y, 1.16), .25, 0, .3, seg=8)
    p.cone("areia", (0, 0, 1.0), .3, .24, .8, seg=8)
    p.cone("areia", (0, 0, 1.55), .3, 0, .36, seg=8)
    p.capsula("tronco", (0, 0, 1.6), (0, 0, 2.05), .015, seg=4)
    p.placa("vermelho", [(0, 0), (.3, .1), (0, .2)], .02, pos=(0, 0, 1.84))
    p.casco("madeira2", [(-.14, -.52, .22), (.14, -.52, .22), (.14, -.52, .5), (-.14, -.52, .5), (0, -.5, .58), (0, -.54, .22)])
    p.esfera("concha", (.3, -.53, .55), .06, seg=5)
    p.esfera("concha", (-.3, -.53, .55), .06, seg=5)
with k.peca("rede_dormir") as p:
    p.angulo = .5
    for s in (1, -1):
        p.capsula("tronco", (s * 1.7, 0, -.2), (s * 1.85, 0, 2.0), .1, .08, seg=6)
    ant = None
    for i in range(9):
        t = -1 + i / 4
        q = [(t * 1.7, y * (1 - t ** 4) * .5, 1.45 - .85 * (1 - t * t) + abs(y) * .22 * (1 - t ** 4)) for y in (-1, -.4, .4, 1)]
        if ant:
            for a in range(3):
                f = [ant[a], ant[a + 1], q[a], q[a + 1]]
                p.casco("vela2" if i % 2 else "vela", f + [(c[0], c[1], c[2] - .03) for c in f])
        ant = q
with k.peca("bote_virado") as p:
    p.angulo = .4
    ys = [-1.7 + i * .42 for i in range(9)]
    p.casco("pintura", [(s * largura(y, 1.75, .8, .6) * f, y * (1 - .1 * (1 - f)), z) for s in (1, -1) for y in ys for f, z in ((1, .12), (.8, .5), (.25, .72))])
    p.casco("madeira", [(s * largura(y, 1.75, .84, .6), y, z) for s in (1, -1) for y in ys for z in (0, .14)])
    p.capsula("madeira2", (0, -1.4, .74), (0, 1.5, .74), .05, seg=4)
    p.capsula("tabua", (1.1, -1.2, .05), (.75, .8, .3), .035, seg=5)
with k.peca("tocha_praia") as p:
    p.capsula("tronco", (0, 0, -.2), (0, 0, 1.6), .05, .06, seg=5)
    p.cone("palma3", (0, 0, 1.7), .09, .16, .26, seg=7)
    p.casco("fogo", [(cos(a) * .11, sin(a) * .11, 1.84) for a in range(6)] + [(.03, 0, 2.2)])

# ------------------------------------------------------------------ Farol das Mares
with k.peca("farol_mares") as p:
    p.angulo = .4
    p.casco("pedra2", [q for i in range(9) for q in (polar(i * .698, 3.7, -.6), polar(i * .698 + .2, 3.2, .9))])
    ant = (2.35, .8)
    for i in range(6):
        r2, z2 = 2.35 - (i + 1) * .19, .8 + (i + 1) * 2.05
        p.cone("azul" if i % 2 else "branco", (0, 0, (ant[1] + z2) / 2), ant[0], r2, 2.05, seg=10)
        ant = (r2, z2)
    p.cone("madeira2", (0, 0, 13.25), 1.75, 1.9, .3, seg=10)
    for i in range(10):
        a = i * .628
        p.capsula("metal", polar(a, 1.75, 13.4), polar(a, 1.75, 14.1), .035, seg=4)
        p.capsula("metal", polar(a, 1.75, 14.1), polar(a + .628, 1.75, 14.1), .035, seg=4)
    p.cone("vidro", (0, 0, 14.3), .85, .85, 1.8, seg=8)
    for i in range(8):
        p.capsula("preto", polar(i * .785, .95, 13.4), polar(i * .785, .95, 15.2), .05, seg=4)
    p.cone("vermelho", (0, 0, 15.75), 1.35, .1, 1.2, seg=10)
    p.esfera("ouro", (0, 0, 16.45), .18, seg=6)
    p.caixa("madeira2", (0, -2.3, 1.9), (1.0, .3, 1.9), bisel=.02)
    for i, z in enumerate((4.6, 7.4, 10.2)):
        a = -1.57 + i * 1.1
        r = 2.02 - i * .26
        p.caixa("vidro", (cos(a) * r, sin(a) * r, z), (.5, .16, .7), rot=(0, 0, math.degrees(a) + 90), bisel=0)
    p.caixa("branco", (3.6, 1.2, 1.6), (2.4, 2.2, 2.2), bisel=.03)
    for s in (1, -1):
        p.casco("vermelho", [(x, 1.2 + y, z) for x in (2.2, 5.0) for y, z in ((s * 1.4, 2.6), (s * 1.4, 2.74), (0, 3.6), (0, 3.46))])
    p.caixa("vidro", (3.6, .08, 1.7), (.6, .06, .6), bisel=0)
for nome, mats, bl in (("rocha_mare", ("pedra2", "alga"), ((0, 0, 1.1, 1.7), (1.0, .5, .75, .95), (-.8, .7, .6, .7))), ("rocha_mare2", ("pedra", "alga"), ((0, 0, .85, 2.3), (.75, -.4, .6, 1.2)))):
    with k.peca(nome) as p:
        p.angulo = .4
        for x, y, r, h in bl:
            a0 = p.rng.uniform(0, 3)
            p.casco(mats[0], [(x + cos(a0 + i * 1.047) * r * f * p.rng.uniform(.85, 1.1), y + sin(a0 + i * 1.047) * r * f * p.rng.uniform(.85, 1.1), h * z) for i in range(6) for f, z in ((1, -.25), (1.04, .4), (.62, 1))])
            p.casco(mats[1], [(x + cos(a0 + i * 1.047) * r * 1.09, y + sin(a0 + i * 1.047) * r * 1.09, z) for i in range(6) for z in (-.2, .26 * p.rng.uniform(.7, 1.3))])
            for i in range(3):
                a = p.rng.uniform(0, 6.28)
                p.cone("branco", (x + cos(a) * r * .95, y + sin(a) * r * .95, h * .42), .09, .04, .12, rot=(0, 60, math.degrees(a)), seg=5)
with k.peca("craca") as p:
    for i in range(6):
        a, r = i * 1.05, .12 + .1 * (i % 3)
        p.cone("branco" if i % 2 else "pedra", (cos(a) * r, sin(a) * r, .06), .085, .04, .15 + .05 * (i % 2), seg=6)
        p.cone("preto", (cos(a) * r, sin(a) * r, .14 + .025 * (i % 2)), .034, .034, .012, seg=6)
with k.peca("tufo_costeiro") as p:
    p.angulo = .5
    for i in range(9):
        a = i * .7
        p.fronde("folha6" if i % 3 else "folha2", polar(a, .06), math.degrees(a), p.rng.uniform(.4, .75), .08, ergue=1.4, cai=.6, n=4, vinco=.1)
    for i in range(3):
        p.esfera("rosa", polar(i * 2.1, .18, .56 + .05 * i), .06, seg=5)
with k.peca("pinheiro_torto") as p:  # o vento do mar empurrou a copa toda para um lado
    p.angulo = .4
    ant = (0, 0, -.2)
    for i in range(1, 6):
        t = i / 5
        q = (t * t * 1.5, .1 * sin(t * 5), t * 2.9)
        p.capsula("tronco4", ant, q, .2 * (1.1 - t * .6), .2 * (1 - t * .6), seg=6)
        ant = q
    for x, z, r in ((1.0, 2.35, .95), (1.9, 2.75, 1.05), (2.7, 3.05, .75), (1.5, 3.25, .8)):
        p.casco("pinho", [(x + cos(a) * r * 1.15 + (.25 if cos(a) > 0 else 0), sin(a) * r * .8, z + d) for a in [i * .785 for i in range(8)] for d in (0, .12)] + [(x + .1, 0, z + .52), (x + .3, .2, z + .46)])
with k.peca("barco_quebrado") as p:
    p.angulo = .4
    for i in range(6):
        y = -1.8 + i * .72
        w = largura(y, 2.3, 1.05, .6)
        for s in (1, -1):
            if (i, s) in ((3, 1), (4, 1)):
                continue
            p.capsula("madeira2", (0, y, .05), (s * w * .75, y, .4), .07, seg=4)
            p.capsula("madeira2", (s * w * .75, y, .4), (s * w, y, 1.15), .06, .05, seg=4)
    for z, f in ((.4, .78), (.75, .9), (1.1, 1.0)):
        for s in (1, -1):
            ys = (-2.1, -1.4, -.5, .3) if s > 0 else (-2.1, -1.2, 0, 1.0, 2.0)
            pts = [(s * largura(y, 2.3, 1.05, .6) * f, y, z) for y in ys]
            for a, b in zip(pts, pts[1:]):
                p.capsula("madeira", a, b, .12, seg=4)
    p.capsula("madeira2", (0, -2.3, .1), (0, 2.2, .06), .1, seg=5)
    p.pedra("alga", (.5, .9, .1), (.6, .5, .2), div=1)

# ------------------------------------------------------------------ Ilha da Caveira
with k.peca("rocha_caveira") as p:  # a boca e a entrada; da para entrar um pouco
    p.angulo = .4
    r = p.rng
    def bloco(x, y, z, a, b, c, m="osso", n=8, t=.62):
        p.casco(m, [(x + cos(i * 6.283 / n + .3) * a * f * r.uniform(.94, 1.06), y + sin(i * 6.283 / n + .3) * b * f * r.uniform(.94, 1.06), z + c * h) for i in range(n) for f, h in ((.86, -1), (1.06, -.1), (t, 1))])
    bloco(0, 2.2, 6.0, 5.2, 4.6, 3.2, t=.66)            # cranio
    bloco(-4.1, .6, 2.0, 2.2, 2.6, 2.6)                 # queixo dos lados
    bloco(4.1, .6, 2.0, 2.2, 2.6, 2.6)
    bloco(0, 4.4, 2.2, 4.4, 2.6, 2.8)
    bloco(0, -1.5, 4.5, 3.4, 1.5, .8)                    # ceu da boca
    for s in (1, -1):
        p.casco("pedra3", [(s * 2.0 + cos(i * .9) * 1.15, -2.35 + d, 6.7 + sin(i * .9) * 1.05) for i in range(7) for d in (0, 1.6)])
        p.esfera("fogo", (s * 2.0, -1.55, 6.6), .3, seg=6)
    p.casco("pedra3", [(-.5, -2.7, 5.1), (.5, -2.7, 5.1), (0, -2.75, 6.0), (-.5, -1.6, 5.1), (.5, -1.6, 5.1), (0, -1.6, 6.0)])
    for i in range(6):
        x = -2.3 + i * .92
        p.casco("branco", [(x + a, y, z) for a in (-.36, .36) for y in (-2.6, -1.9) for z in (4.1,)] + [(x + a, y, 3.05 + (i % 2) * .28) for a in (-.26, .26) for y in (-2.45, -2.0)])
    p.casco("pedra3", [(-2.2, 1.7, .02), (2.2, 1.7, .02), (2.2, 1.9, 3.8), (-2.2, 1.9, 3.8), (-2.2, 2.2, .02), (2.2, 2.2, 3.8)])
    p.casco("palma", [(-2.6 + i * .5, 1.0 + (i % 3) * .8, 9.15 + (i % 2) * .15) for i in range(9)] + [(-1.6, 1.8, 8.9), (1.4, 2.4, 8.9)])
for nome, mats in (("rocha_ocre", ((0, 0, 1.05, 2.4), (.95, .4, .7, 1.3), (-.8, .5, .55, .8))), ("rocha_ocre2", ((0, 0, 1.2, 1.1), (.7, .6, .6, 1.8)))):
    with k.peca(nome) as p:
        p.angulo = .4
        for x, y, r, h in mats:
            a0 = p.rng.uniform(0, 3)
            for q in range(3):
                z0, z1 = h * q / 3 - .1, h * (q + 1) / 3 - .1
                f = 1 - q * .12
                p.casco("areia" if q % 2 else "barro", [(x + cos(a0 + i * .9) * r * f * p.rng.uniform(.88, 1.08), y + sin(a0 + i * .9) * r * f * p.rng.uniform(.88, 1.08), z) for i in range(7) for z in (z0, z1)])
with k.peca("tenda_pirata") as p:
    p.angulo = .4
    for s in (1, -1):
        p.casco("tecido" if s > 0 else "tecido2", [(s * 1.7, y, .05) for y in (-1.7, 1.7)] + [(0, y, 2.35) for y in (-1.9, 1.9)] + [(s * 1.62, y, .02) for y in (-1.7, 1.7)] + [(0, y, 2.28) for y in (-1.9, 1.9)])
        for y in (-1.8, 1.8):
            p.capsula("madeira2", (s * .55, y, 0), (-s * .18, y, 2.6), .05, seg=4)
    p.capsula("madeira2", (0, -2.0, 2.36), (0, 2.0, 2.36), .05, seg=5)
    p.casco("preto", [(-1.2, 1.4, .05), (1.2, 1.4, .05), (0, 1.4, 1.9), (0, 1.45, 1.9)])
    p.caixa("tabua", (.5, -.4, .18), (.7, 1.3, .26), bisel=.03)
with k.peca("mastro_caveira") as p:
    p.angulo = .4
    p.capsula("madeira2", (0, 0, -.2), (0, 0, 6.4), .14, .08, seg=6)
    p.casco("preto", [(.05, -.03, 4.6), (2.4, -.03, 4.45), (2.2, -.03, 6.1), (.05, -.03, 6.15), (1.2, -.2, 5.3), (.05, .02, 4.6), (2.4, .02, 4.45), (2.2, .02, 6.1), (.05, .02, 6.15)])
    p.esfera("branco", (1.15, -.17, 5.5), (.36, .08, .32), seg=8)
    p.caixa("branco", (1.15, -.17, 5.15), (.34, .1, .2), bisel=0)
    for s in (1, -1):
        p.esfera("preto", (1.15 + s * .14, -.23, 5.5), (.09, .05, .1), seg=6)
        p.capsula("branco", (1.15 - s * .55, -.12, 4.78), (1.15 + s * .55, -.12, 5.12), .05, seg=5)
    for i in range(4):
        p.pedra("pedra", polar(i * 1.57, .34, .05), (.26, .24, .2), div=1)
with k.peca("canhao") as p:
    p.angulo = .4
    p.cone("preto", (0, -.35, .72), .3, .21, 1.9, rot=(84, 0, 0), seg=9)
    p.cone("preto", (0, -1.28, .82), .27, .27, .16, rot=(84, 0, 0), seg=9)
    p.esfera("preto", (0, .66, .62), .16, seg=6)
    p.caixa("madeira", (0, .1, .4), (.6, 1.3, .3), bisel=.02)
    for s in (1, -1):
        for y in (-.35, .5):
            p.cone("madeira2", (s * .42, y, .24), .24, .24, .12, rot=(0, 90, 0), seg=8)
    for i in range(4):
        p.esfera("pedra3", (.95 + (i % 2) * .26, .3 + (i // 2) * .26, .13), .13, seg=6)
    p.esfera("pedra3", (1.08, .43, .32), .13, seg=6)
with k.peca("barris_rum") as p:
    p.angulo = .4
    for x, y, deita in ((0, 0, 0), (.8, .2, 0), (.35, -.75, 1)):
        for q, (r1, r2) in enumerate(((.28, .36), (.36, .28))):
            if deita:
                p.cone("madeira", (x, y - .22 + q * .44, .34), r1, r2, .44, rot=(-90, 0, 0), seg=8)
            else:
                p.cone("madeira", (x, y, .22 + q * .44), r1, r2, .44, seg=8)
        if deita:
            p.cone("preto", (x, y - .45, .34), .06, .06, .06, rot=(90, 0, 0), seg=6)
        else:
            for z in (.2, .66):
                p.torno("metal", [(.33, 0), (.36, 0), (.36, .06), (.33, .06), (.33, 0)], seg=8, pos=(x, y, z))
with k.peca("gaiola") as p:
    p.angulo = .4
    p.caixa("madeira2", (0, 0, .1), (1.6, 1.6, .2), bisel=0)
    p.caixa("madeira2", (0, 0, 2.1), (1.6, 1.6, .16), bisel=0)
    for i in range(4):
        for s in (1, -1):
            u = -.7 + i * .467
            p.capsula("madeira", (u, s * .74, .1), (u, s * .74, 2.1), .045, seg=4)
            p.capsula("madeira", (s * .74, u, .1), (s * .74, u, 2.1), .045, seg=4)
    p.caixa("metal", (.2, -.8, 1.1), (.2, .1, .26), bisel=0)
with k.peca("x_tesouro") as p:
    for s in (1, -1):
        p.casco("vermelho", [(s * a - b * .7, a + s * b * .7, z) for a in (-.8, .8) for b in (-.14, .14) for z in (.02, .1)])
    p.capsula("madeira2", (.9, .7, -.1), (1.0, .8, 1.3), .04, seg=5)
    p.casco("metal", [(1.0 + a, .8, z) for a, z in ((-.16, 1.3), (.16, 1.3), (.12, 1.7), (-.12, 1.7), (0, 1.78))] + [(1.0, .85, 1.5)])
with k.peca("osso_solto") as p:
    for a in (.3, 1.7):
        c, s = cos(a), sin(a)
        p.capsula("osso", (-c * .26, -s * .26, .06), (c * .26, s * .26, .08), .035, seg=5)
        for e in (1, -1):
            for d in (.05, -.05):
                p.esfera("osso", (e * c * .28 - s * d, e * s * .28 + c * d, .07), .055, seg=5)
with k.peca("garrafa") as p:
    p.cone("verde", (0, 0, .1), .08, .08, .3, rot=(80, 0, 30), seg=7)
    p.cone("verde", (.1, -.17, .14), .07, .03, .12, rot=(80, 0, 30), seg=7)
    p.cone("corda", (.15, -.26, .16), .03, .03, .08, rot=(80, 0, 30), seg=5)
    p.casco("tecido2", [(-.02, -.02, .1), (.05, -.08, .1), (.02, .03, .14)])

# ------------------------------------------------------------------ Ilha dos Ventos
with k.peca("arvore_vento") as p:
    p.angulo = .4
    ant = (0, 0, -.2)
    for i in range(1, 7):
        t = i / 6
        q = (sin(t * 1.5) * 1.7, .15 * sin(t * 4), t * 3.3)
        p.capsula("tronco", ant, q, .24 * (1.1 - t * .65), .24 * (1 - t * .65), seg=6)
        ant = q
    for i, (x, y, z, r) in enumerate(((1.6, 0, 3.3, 1.0), (2.6, .2, 3.55, .85), (3.4, .05, 3.4, .6), (1.9, -.5, 3.8, .7), (4.05, .15, 3.2, .34))):
        p.casco("folha2" if i % 2 else "folha", [(x + cos(a) * r * 1.3, y + sin(a) * r * .75, z + d * r) for a in [j * .785 + i for j in range(8)] for d in (-.12, .16)] + [(x - .2, y, z + r * .62), (x + .25, y, z - r * .4)])
with k.peca("dente_leao") as p:
    p.cone("folha2", (.03, 0, .25), .022, .014, .5, rot=(0, 6, 0), seg=3)
    for i in range(3):  # tres estrelas cruzadas viram uma bolinha de penugem
        a = i * 1.047
        p.casco("branco", [(.06 + cos(a) * .17, sin(a) * .17, .56), (.06 - cos(a) * .17, -sin(a) * .17, .56), (.06, 0, .74), (.06, 0, .38), (.06 - sin(a) * .03, cos(a) * .03, .56), (.06 + sin(a) * .03, -cos(a) * .03, .56)])
    for a in (0, 2.1, 4.2):
        p.fronde("folha", (0, 0, .02), math.degrees(a), .26, .08, ergue=.3, cai=.4, n=2)
with k.peca("pedra_vento") as p:  # furada pelo vento
    p.angulo = .4
    p.casco("pedra", [(x, y, z) for x, z in ((-1.0, -.2), (-.35, -.2), (-.3, 1.5), (-.8, 1.7)) for y in (-.45, .45)])
    p.casco("pedra", [(x, y, z) for x, z in ((.4, -.2), (1.05, -.2), (.9, 1.6), (.35, 1.4)) for y in (-.4, .4)])
    p.casco("pedra", [(x, y, z) for x, z in ((-.9, 1.4), (1.0, 1.3), (.6, 2.3), (-.5, 2.45)) for y in (-.42, .42)])
    p.casco("grama", [(x, y, z) for x, z in ((-.56, 2.4), (.66, 2.26)) for y in (-.46, .46)] + [(0, 0, 2.56)])
with k.peca("cata_vento") as p:
    p.angulo = .4
    p.capsula("madeira", (0, 0, -.2), (0, 0, 2.6), .06, .045, seg=5)
    for i in range(6):
        a = i * 1.047
        c, s, c2, s2 = cos(a), sin(a), cos(a + .75), sin(a + .75)
        p.casco(("vermelho", "amarelo", "azul")[i % 3], [(0, -.1, 2.6), (c * .75, -.1, 2.6 + s * .75), (c2 * .5, -.24, 2.6 + s2 * .5), (0, -.06, 2.6), (c * .75, -.06, 2.6 + s * .75)])
    p.esfera("ouro", (0, -.16, 2.6), .08, seg=6)
with k.peca("moinho_vela") as p:
    p.angulo = .4
    p.cone("pedra", (0, 0, .5), 2.4, 2.2, 1.4, seg=10, ruido=.02)
    p.cone("branco", (0, 0, 3.7), 2.1, 1.5, 5.0, seg=10)
    p.cone("azul", (0, 0, 6.95), 1.95, .1, 1.7, seg=10)
    p.caixa("azul", (0, -2.05, 1.9), (1.0, .3, 2.0), rot=(6, 0, 0), bisel=.02)
    p.caixa("vidro", (0, -1.66, 4.6), (.6, .12, .7), rot=(-7, 0, 0), bisel=0)
    p.capsula("madeira2", (0, -1.3, 5.9), (0, -2.4, 5.9), .16, seg=6)
    for i in range(8):
        a = i * .785
        c, s = cos(a), sin(a)
        p.capsula("madeira2", (0, -2.35, 5.9), (3.5 * c, -2.35, 5.9 + 3.5 * s), .06, .04, seg=4)
        a2 = a + .5
        p.casco("vela" if i % 2 else "vela2", [(c * .5, -2.38, 5.9 + s * .5), (c * 3.4, -2.38, 5.9 + s * 3.4), (cos(a2) * 2.7, -2.62, 5.9 + sin(a2) * 2.7), (c * .5, -2.34, 5.9 + s * .5), (c * 3.4, -2.34, 5.9 + s * 3.4)])
with k.peca("ilhota_no_ar") as p:
    p.angulo = .4
    r = p.rng
    p.casco("barro", [(cos(i * .7) * 2.4 * r.uniform(.85, 1.1), sin(i * .7) * 2.1 * r.uniform(.85, 1.1), .2) for i in range(9)] + [(cos(i * 1.1) * 1.3, sin(i * 1.1) * 1.2, -1.4) for i in range(6)] + [(.2, .1, -3.2)])
    p.casco("grama", [(cos(i * .7) * 2.5 * r.uniform(.9, 1.1), sin(i * .7) * 2.2 * r.uniform(.9, 1.1), z) for i in range(9) for z in (.05, .4)] + [(0, 0, .62)])
    p.capsula("tronco", (.6, .3, .4), (.9, .3, 1.9), .14, .08, seg=5)
    p.casco("folha2", [(1.1 + cos(i * .9) * 1.0, .3 + sin(i * .9) * .9, z) for i in range(7) for z in (1.8, 2.2)] + [(1.1, .3, 2.8)])
    for i in range(3):
        p.capsula("musgo", (-1.2 + i * .8, -1.7, .1), (-1.3 + i * .8, -1.75, -1.1 - i * .3), .05, .02, seg=4)

# ------------------------------------------------------------------ Ilha dos Corais
def galhos(p, mat, base, d, L, g, n, r):
    q = tuple(base[i] + d[i] * L for i in range(3))
    p.capsula(mat, base, q, g, g * .78, seg=6)
    if n == 0:
        p.esfera(mat, q, g * 1.0, seg=5)
        return
    for s in range(3 if n > 1 else 2):
        a = r.uniform(0, 6.28)
        e = (d[0] + cos(a) * .62, d[1] + sin(a) * .62, d[2] * .9 + .25)
        m = math.sqrt(sum(c * c for c in e))
        galhos(p, mat, q, tuple(c / m for c in e), L * .72, g * .74, n - 1, r)
with k.peca("coral_ramo") as p:
    p.angulo = .5
    galhos(p, "coral", (0, 0, -.1), (0, 0, 1), .5, .13, 2, p.rng)
with k.peca("coral_leque") as p:
    p.angulo = .5
    for i in range(9):
        a = -1.05 + i * .2625
        L = 1.15 * (1 - .1 * abs(i - 4) * .4)
        p.casco("coral3", [(0, y, 0) for y in (-.05, .05)] + [(sin(a + d) * L * f, y, cos(a + d) * L * f) for d in (-.11, .11) for f in (.55, 1) for y in (-.035, .035)] + [(sin(a) * (L + .1), 0, cos(a) * (L + .1))])
with k.peca("coral_cerebro") as p:
    p.angulo = .5
    p.esfera("coral5", (0, 0, .2), (.75, .7, .6), seg=10)
    for i in range(4):
        z = .1 + i * .17
        r = .78 * math.sqrt(max(0, 1 - ((z - .2) / .62) ** 2))
        for j in range(8):
            a, b = j * .785 + i * .3, j * .785 + .55 + i * .3
            p.capsula("coral2", polar(a, r, z), polar(b, r, z + .05), .05, seg=4)
with k.peca("coral_tubo") as p:
    p.angulo = .5
    for x, y, h, r in ((0, 0, 1.5, .26), (.45, .1, 1.05, .21), (-.35, .3, 1.2, .2), (.1, -.45, .8, .19), (-.4, -.25, .62, .16)):
        p.torno("coral4", [(r * .7, -.1), (r * .85, h * .6), (r * 1.15, h), (r * .8, h), (r * .55, h * .75)], seg=8, pos=(x, y, 0))
        p.cone("coral3", (x, y, h * .8), r * .62, r * .62, .04, seg=8)
with k.peca("coral_torre") as p:
    p.angulo = .5
    galhos(p, "coral", (0, 0, -.2), (.1, 0, 1), 1.9, .5, 3, p.rng)
    for i in range(4):
        a = i * 1.6 + .4
        p.torno("coral4", [(.2, -.1), (.25, .7), (.36, 1.0 + i * .2), (.24, 1.0 + i * .2), (.16, .8)], seg=8, pos=polar(a, 1.1))
    p.esfera("coral5", (.9, -.9, .15), (.55, .5, .42), seg=8)
with k.peca("anemona") as p:
    p.angulo = .5
    p.cone("coral3", (0, 0, .1), .2, .16, .26, seg=8)
    for i in range(11):
        a, r = i * 2.4, .05 + .012 * i
        p.capsula("rosa", polar(a, r, .2), polar(a, r + .13, .42 + .05 * (i % 3)), .034, .022, seg=4)
        p.esfera("coral5", polar(a, r + .13, .44 + .05 * (i % 3)), .035, seg=4)
with k.peca("arco_coral") as p:
    p.angulo = .5
    ant = None
    for i in range(12):
        a = pi * i / 11
        q = (cos(a) * 3.6, .25 * sin(a * 3), sin(a) * 4.0 - .2)
        if ant:
            p.capsula("coral" if i % 3 else "coral2", ant, q, .75 - .25 * sin(a), .75 - .25 * sin(a), seg=7)
        ant = q
    for i in range(8):
        a = .5 + i * .3
        q = (cos(a) * 4.1, 0, sin(a) * 4.45 - .2)
        galhos(p, ("coral3", "coral4", "coral5")[i % 3], q, (cos(a) * .7, .1 * (-1) ** i, abs(sin(a)) * .7 + .1), .4, .12, 1, p.rng)
with k.peca("ostra_gigante") as p:
    p.angulo = .5
    for s, inc in ((0, 0), (1, 48)):  # as duas metades presas na mesma dobradica, atras
        c, n, pts = cos(math.radians(inc)), sin(math.radians(inc)), []
        for i in range(9):
            a = -1.45 + i * .3625
            r = 1.75 + .16 * (i % 2)
            for f, h in ((1, .0), (.7, .42 if s else -.34)):
                x, y2, z2 = sin(a) * r * f, -cos(a) * r * f - .1, h
                pts.append((x, .95 + y2 * c + z2 * n, .3 - y2 * n + z2 * c))
        p.casco("roxa" if s else "coral3", pts)
    p.capsula("roxa2", (-.9, .95, .3), (.9, .95, .3), .16, seg=6)
    p.casco("concha", [(sin(-1.3 + i * .325) * 1.45, -cos(-1.3 + i * .325) * 1.4 + .9, .3 + (i % 2) * .05) for i in range(9)] + [(0, .4, .42)])
    p.esfera("perola", (0, -.1, .72), .36, seg=12)

# ------------------------------------------------------------------ Ilha da Nevoa
with k.peca("arvore_afogada") as p:
    p.angulo = .4
    r = p.rng
    for i in range(5):
        a = i * 1.257
        p.capsula("pedra3", polar(a, .75, -.3), (0, 0, .85), .12, .16, seg=5)
    p.capsula("pedra3", (0, 0, .7), (.25, .1, 2.6), .26, .17, seg=6)
    for i in range(6):
        a, z = i * 1.15, 1.7 + i * .22
        b = (.2 + cos(a) * 1.15, .1 + sin(a) * 1.15, z + .85)
        p.capsula("pedra3", (.17, .08, z), b, .1, .05, seg=4)
        p.capsula("pedra3", b, (b[0] + cos(a + .7) * .6, b[1] + sin(a + .7) * .6, b[2] + .5), .05, .015, seg=4)
        p.casco("alga", [(b[0] + d, b[1], b[2]) for d in (-.13, .13)] + [(b[0] + d, b[1] + .05, b[2] - 1.0 - .2 * (i % 3)) for d in (-.03, .05)] + [(b[0], b[1] + .06, b[2])])
with k.peca("tabua_podre") as p:
    for i, a in enumerate((.2, 1.4, -.7)):
        p.caixa("madeira2", (.1 * i, .12 * i, .08 + .06 * i), (1.3 - .25 * i, .22, .06), rot=(p.rng.uniform(-6, 6), p.rng.uniform(-10, 10), math.degrees(a)), bisel=0)
    p.pedra("alga", (.2, 0, .06), (.3, .26, .1), div=1)
def costado(p, L, W, topo, furos=()):
    """Casco de pe com tabuas a vista e buracos."""
    for s in (1, -1):
        for n in range(6):
            f, z = (.42, .62, .78, .9, .97, 1.0)[n], topo * (n + .4) / 6
            ys = [-L + 2 * L * i / 7 for i in range(8)]
            for i, (a, b) in enumerate(zip(ys, ys[1:])):
                if (s, n, i) in furos:
                    continue
                wa, wb = largura(a, L, W, .75) * f, largura(b, L, W, .75) * f
                p.casco("madeira2" if (n + i) % 3 else "pedra3", [(s * wa, a, z + h) for h in (-.02, topo / 6)] + [(s * wb, b, z + h) for h in (-.02, topo / 6)] + [(s * (wa - .14), a, z), (s * (wb - .14), b, z)])
with k.peca("proa_naufragada") as p:
    p.angulo = .4
    costado(p, 5.4, 2.4, 3.6, {(1, 2, 3), (1, 3, 3), (1, 3, 4), (1, 4, 4), (-1, 4, 1), (-1, 5, 1), (-1, 1, 5), (-1, 2, 5), (1, 5, 6), (-1, 5, 6)})
    p.casco("madeira", [(s * largura(y, 5.4, 2.4, .75) * .9, y, z) for s in (1, -1) for y in (-3.8, -1, 1.2) for z in (2.9, 3.0)])
    p.capsula("madeira2", (0, -.6, 2.4), (1.6, .2, 8.0), .22, .13, seg=6)
    p.capsula("madeira2", (-1.2, -.5, 5.6), (3.4, .4, 6.6), .1, seg=5)
    p.casco("pedra2", [(1.0, -.3, 6.1), (3.2, .3, 6.55), (2.8, .1, 4.3), (2.0, -.1, 4.7), (1.2, -.25, 4.1), (1.0, -.25, 6.1), (3.2, .35, 6.55)])
    p.capsula("madeira2", (0, -5.0, 3.5), (0, -7.6, 4.9), .15, .06, seg=5)
    p.casco("brilho", [(-.3, -2.4, 3.3), (.3, -2.4, 3.3), (0, -2.4, 3.75), (0, -2.2, 3.4)])
with k.peca("popa_naufragada") as p:
    p.angulo = .4
    costado(p, 3.6, 2.3, 3.3, {(1, 1, 2), (1, 2, 2), (1, 2, 3), (-1, 3, 4), (-1, 4, 4), (-1, 4, 5), (1, 5, 0), (-1, 5, 0), (1, 4, 0)})
    p.casco("madeira2", [(s * 1.8, y, z) for s in (1, -1) for y in (3.5, 3.65) for z in (.4, 4.5)])
    for x in (-1.0, 0, 1.0):
        p.caixa("brilho", (x, 3.7, 2.9), (.55, .06, .7), bisel=0)
    p.casco("madeira", [(s * 1.7, y, z) for s in (1, -1) for y in (1.0, 3.5) for z in (3.2, 3.32)])
    for s in (1, -1):
        p.capsula("madeira", (s * 1.7, 1.0, 3.9), (s * 1.75, 3.5, 4.3), .07, seg=5)
with k.peca("mastro_quebrado") as p:
    p.angulo = .4
    p.capsula("madeira2", (0, 0, -.4), (.9, 0, 5.4), .24, .16, seg=6)
    p.capsula("madeira2", (-1.4, .1, 3.6), (2.6, -.1, 4.3), .1, seg=5)
    p.cone("madeira", (.62, 0, 3.75), .5, .6, .35, rot=(0, 9, 0), seg=7)
    p.casco("pedra2", [(-1.2, .05, 3.55), (1.9, -.05, 4.1), (1.4, .1, 2.2), (.7, .1, 2.6), (0, .1, 1.7), (-.7, .1, 2.4), (-1.2, .1, 3.55), (.2, .2, 3.0)])
with k.peca("lanterna_fantasma") as p:
    p.angulo = .4
    p.capsula("madeira2", (0, 0, -.3), (.05, 0, 2.3), .07, .055, seg=5)
    p.capsula("madeira2", (.05, 0, 2.25), (.6, 0, 2.4), .045, seg=4)
    p.cone("metal", (.6, 0, 2.18), .16, .1, .07, seg=6)
    p.cone("brilho", (.6, 0, 1.98), .1, .13, .3, seg=6)
    p.cone("metal", (.6, 0, 1.8), .15, .15, .06, seg=6)

# ------------------------------------------------------------------ Ilha da Ossada
with k.peca("presa_gelo") as p:
    p.angulo = .4
    for x, y, h, inc, g in ((0, 0, 2.8, .35, .42), (.6, .3, 1.7, .5, .28), (-.45, .35, 1.3, -.4, .24)):
        ant = (x, y, -.2)
        for i in range(1, 6):
            t = i / 5
            q = (x + inc * t * t * 2.0, y, h * t)
            p.capsula("glaciar2" if i % 2 else "gelo", ant, q, g * (1.05 - (t - .2)), g * max(.06, 1 - t), seg=6)
            ant = q
with k.peca("costela_solta") as p:
    p.angulo = .5
    ant = (0, 0, -.3)
    for i in range(1, 8):
        a = i * .33
        q = (1.7 * (1 - cos(a)), .1 * i, 2.5 * sin(min(a, 1.7)))
        p.capsula("osso", ant, q, .2 * (1.05 - i * .1), .2 * (.95 - i * .1), seg=6)
        ant = q
    p.casco("neve", [(cos(i) * .6, sin(i) * .55, -.05) for i in range(6)] + [(0, 0, .28)])
with k.peca("costela_baleia") as p:  # par de costelas em arco, presas na coluna
    p.angulo = .5
    for s in (1, -1):
        ant = (0, 0, 5.2)
        for i in range(1, 10):
            a = i / 9 * 2.35
            q = (s * (3.7 * sin(a) + .3), .5 * sin(a) * .8, 5.2 - 3.05 * (1 - cos(a)) - .1 * i)
            p.capsula("osso", ant, q, .34 * (1 - (i - 1) * .07), .34 * (1 - i * .07), seg=6)
            ant = q
    p.casco("osso", [(x, y, z) for x in (-.62, .62) for y in (-.75, .75) for z in (4.8, 5.45)] + [(0, y, 6.35) for y in (-.3, .3)])
with k.peca("vertebra_baleia") as p:
    p.angulo = .5
    p.cone("osso", (0, 0, .5), .5, .45, .8, rot=(90, 0, 0), seg=8)
    p.casco("osso", [(-.1, -.2, .8), (.1, -.2, .8), (-.08, .3, 1.7), (.08, .3, 1.7), (0, .35, .8)])
    for s in (1, -1):
        p.casco("osso", [(s * .35, -.2, .4), (s * .35, .2, .6), (s * 1.3, .1, .45), (s * 1.25, -.1, .35)])
    p.casco("neve", [(cos(i) * .42, sin(i) * .4, .9) for i in range(6)] + [(0, 0, 1.05)])
with k.peca("cranio_baleia") as p:  # a boca olha para a praia
    p.angulo = .5
    p.casco("osso", [(s * a, y, z) for s in (1, -1) for a, y, z in ((1.9, 1.6, .2), (2.1, .6, 1.4), (1.7, 1.8, 2.6), (1.0, 2.2, 3.1), (1.3, -.6, 2.4), (.9, -1.8, 1.9))])
    p.casco("osso", [(s * a, y, z) for s in (1, -1) for a, y, z in ((1.2, -.6, 1.7), (.9, -.8, 2.35), (.35, -4.8, 1.0), (.3, -4.7, 1.35), (.7, -2.8, 1.85))])
    for s in (1, -1):
        ant = (s * 1.9, 1.4, .5)
        for i in range(1, 7):
            t = i / 6
            q = (s * (1.9 + .75 * sin(t * pi)) * (1 - t * .75), 1.4 - t * 6.0, .5 - .25 * sin(t * pi))
            p.capsula("osso", ant, q, .3, .26, seg=6)
            ant = q
        p.esfera("preto", (s * 1.72, .1, 1.75), (.24, .42, .42), seg=8)
        for i in range(5):
            p.cone("osso", (s * (.95 - i * .13), -1.7 - i * .6, 1.45 - i * .06), .1, 0, .5, rot=(180, 0, 0), seg=5)
    p.casco("neve", [(s * a, y, z) for s in (1, -1) for a, y, z in ((.9, 2.1, 3.05), (1.5, 1.6, 2.65), (1.0, -.5, 2.5))] + [(0, 1.4, 3.45)])
with k.peca("trono_gelo") as p:
    p.angulo = .4
    p.casco("glaciar", [(s * 1.0, y, z) for s in (1, -1) for y in (-.9, .7) for z in (-.1, .8)])
    p.casco("glaciar2", [(s * a, y, z) for s in (1, -1) for a, y, z in ((1.05, .5, .6), (.9, .95, 2.6), (.3, 1.0, 3.6), (.95, .95, .2))])
    for s in (1, -1):
        p.casco("gelo", [(s * a, y, z) for a in (.8, 1.1) for y in (-.85, .6) for z in (.7, 1.3)])
        p.capsula("osso", (s * 1.0, .8, 2.2), (s * 1.6, .6, 3.4), .14, .03, seg=5)

# ------------------------------------------------------------------ Dentes do Kraken
with k.peca("dente_pedra") as p:
    p.angulo = .4
    ant = None
    r = p.rng
    for i in range(6):
        t = i / 5
        g, x, z = 2.2 * (1 - t) ** .8 + .1, -1.9 * t * t, 7.6 * t - .8
        anel = [(x + cos(j * .9) * g * r.uniform(.88, 1.1), sin(j * .9) * g * r.uniform(.88, 1.1), z) for j in range(7)]
        if ant:
            p.casco("roxa" if i % 2 else "roxa2", ant + anel)
        ant = anel
    for i in range(5):
        a = i * 1.2
        p.cone("branco", (cos(a) * 2.05, sin(a) * 2.05, .5), .16, .07, .22, rot=(0, 62, math.degrees(a)), seg=5)
for nome, bl in (("rocha_roxa", ((0, 0, 1.0, 1.9), (.9, .5, .65, 1.1), (-.7, .6, .5, .75))), ("rocha_roxa2", ((0, 0, 1.2, .95), (.8, -.6, .5, 1.5)))):
    with k.peca(nome) as p:
        p.angulo = .4
        for x, y, r, h in bl:
            a0 = p.rng.uniform(0, 3)
            p.casco("roxa", [(x + cos(a0 + i * 1.047) * r * f * p.rng.uniform(.85, 1.1), y + sin(a0 + i * 1.047) * r * f * p.rng.uniform(.85, 1.1), h * z) for i in range(6) for f, z in ((1, -.25), (.95, .45), (.45, 1))])
        p.casco("roxa2", [polar(i * .9, 1.35, z) for i in range(7) for z in (-.2, .14)])
with k.peca("ventosa") as p:  # marca que os tentaculos deixaram
    for x, y, r in ((0, 0, .24), (.42, .1, .17), (-.3, .3, .13)):
        p.torno("rosa", [(r * .55, 0), (r, .02), (r * .95, .13), (r * .62, .13), (r * .5, .04)], seg=9, pos=(x, y, 0))
        p.cone("roxa2", (x, y, .03), r * .55, r * .55, .03, seg=9)

# ------------------------------------------------------------------ Caldeirao
with k.peca("obsidiana") as p:
    p.angulo = .3
    r = p.rng
    for x, y, h, g, ix, iy in ((0, 0, 2.2, .5, .25, .1), (.55, .3, 1.4, .36, .5, .2), (-.45, .3, 1.1, .32, -.4, .3), (.1, -.5, .8, .28, .1, -.4)):
        p.casco("pedra3", [(x + cos(i * 1.257) * g, y + sin(i * 1.257) * g, -.2) for i in range(5)] + [(x + ix + cos(i * 1.257) * g * .7, y + iy + sin(i * 1.257) * g * .7, h * .7) for i in range(5)] + [(x + ix * 1.5, y + iy * 1.5, h)])
    p.casco("fogo", [(cos(i * 1.05) * .72, sin(i * 1.05) * .66, .02) for i in range(6)] + [(cos(i * 1.05) * .5, sin(i * 1.05) * .5, .07) for i in range(6)])
with k.peca("arvore_brasa") as p:  # queimada por fora, acesa por dentro
    p.angulo = .4
    p.capsula("pedra3", (0, 0, -.2), (.1, 0, 1.6), .26, .18, seg=6)
    p.capsula("pedra3", (.1, 0, 1.6), (-.1, .1, 2.8), .18, .1, seg=5)
    for i in range(7):
        a, z = i * 2.4, 1.4 + i * .22
        L = 1.05 - i * .07
        b = (cos(a) * L, sin(a) * L, z + .75)
        p.capsula("pedra3", (.03, .03, z), b, .08, .04, seg=4)
        p.casco("fogo", [(b[0] + cos(j * 1.57) * .2, b[1] + sin(j * 1.57) * .2, b[2]) for j in range(4)] + [(b[0], b[1], b[2] + .36), (b[0], b[1], b[2] - .12)])
    p.casco("fogo", [(-.05, -.27, .5), (.08, -.26, .5), (.05, -.23, 1.3), (0, -.2, .4), (.02, -.15, .9)])
with k.peca("flor_brasa") as p:
    p.capsula("pedra3", (0, 0, 0), (.05, 0, .4), .025, .018, seg=4)
    for i in range(6):
        a = i * 1.047
        p.casco("fogo" if i % 2 else "vermelho", [(.05, 0, .4), (.05 + cos(a - .35) * .14, sin(a - .35) * .14, .47), (.05 + cos(a + .35) * .14, sin(a + .35) * .14, .47), (.05 + cos(a) * .26, sin(a) * .26, .52)])
    p.esfera("amarelo", (.05, 0, .45), .055, seg=5)
with k.peca("espinho_lava") as p:
    p.angulo = .3
    r = p.rng
    p.casco("pedra3", [(cos(i * .9) * 1.4 * r.uniform(.85, 1.1), sin(i * .9) * 1.2 * r.uniform(.85, 1.1), -.5) for i in range(7)] + [(.35 + cos(i * .9) * .8, sin(i * .9) * .7, 2.0) for i in range(7)] + [(1.1, .1, 4.6)])
    p.casco("brasa", [(1.0 + cos(i) * .7, .7 + sin(i) * .6, -.4) for i in range(6)] + [(1.5, 1.0, 2.0)])
    p.casco("fogo", [(-.72, -.95, .2), (-.5, -1.02, .2), (-.02, -.7, 2.2), (-.3, -.7, 1.2), (-.5, -.6, .4)])
with k.peca("cabeca_pedra") as p:  # cabecona de pedra que olha o mar
    p.angulo = .4
    p.casco("pedra2", [(s * a, y, z) for s in (1, -1) for a, y, z in ((1.0, .7, -.4), (1.05, -.7, -.4), (1.05, .8, 2.4), (.95, -.75, 2.2), (.85, .7, 4.0), (.8, -.55, 4.0))])
    p.casco("pedra2", [(s * a, y, z) for s in (1, -1) for a, y, z in ((.98, -.95, 2.95), (.9, -.6, 3.35), (.95, -.55, 2.7))])
    p.casco("pedra2", [(s * a, y, z) for s in (1, -1) for a, y, z in ((.18, -.75, 2.9), (.36, -1.25, 1.75), (.34, -.7, 1.7))])
    p.casco("pedra2", [(s * a, y, z) for s in (1, -1) for a, y, z in ((.55, -1.0, 1.3), (.5, -.7, 1.45), (.55, -.95, 1.08), (.5, -.65, .95))])
    p.casco("pedra2", [(s * a, y, z) for s in (1, -1) for a, y, z in ((.75, -1.0, .7), (.7, -.6, .85), (.75, -.6, .1))])
    for s in (1, -1):
        p.casco("pedra2", [(s * 1.0, .2, 3.1), (s * 1.25, .1, 2.9), (s * 1.25, .2, 1.7), (s * 1.0, .35, 1.5), (s * 1.0, -.2, 2.2)])
        p.casco("fogo", [(s * .5 + d, -.78, z) for d in (-.2, .2) for z in (2.4, 2.62)] + [(s * .5, -.6, 2.5)])
    p.casco("brasa", [(s * a, y, z) for s in (1, -1) for a, y in ((1.0, .8), (.95, -.75)) for z in (4.0, 4.7)])
with k.peca("fumarola") as p:
    p.angulo = .4
    r = p.rng
    p.casco("pedra3", [(cos(i * .785) * 1.25 * r.uniform(.88, 1.1), sin(i * .785) * 1.25 * r.uniform(.88, 1.1), -.2) for i in range(8)] + [(cos(i * .785) * .5, sin(i * .785) * .5, 1.1) for i in range(8)])
    p.cone("fogo", (0, 0, 1.12), .36, .36, .04, seg=8)
    p.casco("amarelo", [(.7, -.5, .35), (.95, -.4, .1), (.6, -.8, .1), (.62, -.55, .6)])

# ------------------------------------------------------------------ mar aberto: rochas soltas e coisas boiando
for nome, blocos in (("rochedo_mar", ((0, 0, 2.6, 6.5), (2.6, .8, 1.7, 3.4), (-2.2, 1.0, 1.4, 2.2))), ("rochedo_mar2", ((0, 0, 1.8, 9.5), (1.6, -1.0, 1.5, 4.6), (-1.7, .4, 1.6, 2.8))), ("rochedo_mar3", ((0, 0, 3.4, 2.4), (2.4, 1.6, 2.0, 4.2)))):
    with k.peca(nome) as p:
        p.angulo = .4
        for x, y, r, h in blocos:
            a0 = p.rng.uniform(0, 3)
            an = [[(x + cos(a0 + i * .9 + d) * r * f * p.rng.uniform(.88, 1.1), y + sin(a0 + i * .9 + d) * r * f * p.rng.uniform(.88, 1.1), h * z) for i in range(7)] for f, z, d in ((1.05, -.5, 0), (1.0, .35, .2), (.72, 1, .1))]
            p.casco("pedra2" if r > 1.65 else "pedra", [q for a in an for q in a])
            p.casco("alga", [(x + cos(a0 + i * .9) * r * 1.1, y + sin(a0 + i * .9) * r * 1.1, z) for i in range(7) for z in (-.8, .5)])
            p.casco("grama", [(q[0], q[1], h + d) for q in an[2] for d in (-.2, .1)] + [(x, y, h + .35)])
with k.peca("carga_boiando") as p:  # origem na linha d'agua
    p.angulo = .4
    p.caixa("tabua", (0, 0, .15), (.95, .8, .7), rot=(8, 12, 20), bisel=.03)
    p.caixa("metal", (0, 0, .15), (.98, .16, .74), rot=(8, 12, 20), bisel=0)
    p.cone("madeira", (.95, .4, .05), .3, .3, .8, rot=(80, 0, 40), seg=8)
    p.casco("vela", [(-.9, -.4, .06), (-.3, -.9, .06), (-.7, -1.2, .04), (-1.3, -.8, .04), (-.8, -.8, .12)])
with k.peca("garrafa_boiando") as p:
    p.cone("verde", (0, 0, .06), .16, .16, .55, rot=(62, 0, 0), seg=8)
    p.cone("verde", (0, -.34, .24), .14, .06, .2, rot=(62, 0, 0), seg=8)
    p.cone("corda", (0, -.47, .31), .06, .06, .12, rot=(62, 0, 0), seg=6)
    p.cone("tecido2", (0, .02, .07), .09, .09, .36, rot=(62, 0, 0), seg=6)

k.exportar(sys.argv[1], chao=False)
