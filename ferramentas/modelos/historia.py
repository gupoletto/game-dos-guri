"""Marcos, objetos e criaturas da historia: mesa dos sete, navio encalhado, farol, galinha e a grande cobra."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

k = Kit({
    "tronco": "#6e4a30", "folha": "#63a844", "folha2": "#8fc64c", "neve": "#f2f7fb", "pedra": "#a09f9d", "pedra2": "#7d7c7e",
    "gelo": "#a8dcf2", "parede": "#e6d9bd", "telhado": "#a4483a", "madeira": "#8a5c38", "madeira2": "#5b3b25", "vidro": "#ffd98a",
    "metal": "#9aa3ae", "ouro": "#e3b341", "tecido": "#a83a44", "tecido2": "#efe3c8", "terra": "#6b4c33", "vermelho": "#cf3b3b",
    "azul": "#4d7fd6", "roxo": "#8f56c9", "amarelo": "#f2cb4a", "preto": "#26242b", "brilho": "#ffb347", "fogo": "#ff7a24",
    "pelo": "#f4efe4", "pelo2": "#d9c7a8", "escuro": "#1c1a22", "osso": "#efe6cf", "boca": "#8f2f35", "escama": "#3b2230", "escama2": "#7a2c22",
}, 0.8)
C, S, PI, R = math.cos, math.sin, math.pi, math.radians


def cadeira(p, x, y, giro, alta=0.0, mat="madeira"):
    """Cadeira virada para o centro; giro em graus."""
    g = math.radians(giro)
    def q(a, b):
        return x + a * C(g) - b * S(g), y + a * S(g) + b * C(g)
    for a in (-0.2, 0.2):
        for b in (-0.2, 0.2):
            px, py = q(a, b)
            p.caixa(mat, (px, py, 0.22), (0.07, 0.07, 0.45), rot=(0, 0, giro), bisel=0.01)
    p.caixa(mat, (x, y, 0.47), (0.5, 0.5, 0.07), rot=(0, 0, giro), bisel=0.02)
    for a in (-0.2, 0.0, 0.2):
        px, py = q(a, 0.22)
        p.caixa(mat, (px, py, 0.8 + alta / 2), (0.08, 0.06, 0.62 + alta), rot=(0, 0, giro), bisel=0.01)
    px, py = q(0, 0.22)
    p.caixa(mat, (px, py, 1.12 + alta), (0.54, 0.08, 0.14), rot=(0, 0, giro), bisel=0.02)


# ---------------------------------------------------------------- a mesa dos sete
with k.peca("mesa_sete") as p:
    p.angulo = 0.5
    p.torno("pedra2", [(3.6, 0), (3.6, 0.1), (3.45, 0.14), (0, 0.14)], seg=28)
    p.cone("madeira2", (0, 0, 0.45), 0.35, 0.28, 0.75, seg=10)
    p.torno("madeira", [(1.55, 0.8), (1.6, 0.84), (1.6, 0.92), (1.5, 0.95), (0, 0.95)], seg=28)
    p.torno("madeira2", [(1.5, 0.952), (1.42, 0.965), (1.34, 0.952)], seg=28)
    for i in range(7):
        t = 2 * PI * i / 7 - PI / 2
        cadeira(p, 2.35 * C(t), 2.35 * S(t), math.degrees(t) - 90, alta=0.08 if i else 0.3, mat="madeira" if i else "madeira2")
        p.cone("ouro", (1.12 * C(t), 1.12 * S(t), 0.98), 0.12, 0.1, 0.05, seg=10)
        p.cone("tecido2", (1.12 * C(t), 1.12 * S(t), 1.08), 0.055, 0.05, 0.18, seg=8)
with k.peca("chama") as p:
    p.cone("fogo", (0, 0, 0.13), 0.055, 0.0, 0.26, seg=8)
    p.cone("vidro", (0, 0, 0.09), 0.03, 0.0, 0.15, seg=6)

# ---------------------------------------------------------------- marcos do mapa
with k.peca("barco") as p:
    p.angulo = 0.5
    for i in range(7):
        y = -1.5 + i * 0.5
        l = 0.85 * math.sqrt(max(0.05, 1 - (y / 1.9) ** 2))
        for s in (1, -1):
            p.capsula("madeira", (0, y, 0.12), (s * l, y, 0.62), 0.05, 0.045, seg=6)
    for z, f in ((0.62, 1.0), (0.4, 0.8), (0.2, 0.45)):
        for s in (1, -1):
            pts = [(s * 0.87 * f * math.sqrt(max(0, 1 - (y / 1.95) ** 2)), y, z) for y in (-1.93, -1.4, -0.7, 0, 0.7, 1.4, 1.93)]
            for a, b in zip(pts, pts[1:]):
                p.capsula("madeira2", a, b, 0.075, seg=6)
    p.caixa("madeira", (0, 0.4, 0.5), (1.5, 0.3, 0.06), bisel=0.01)
    p.capsula("madeira", (0.9, -0.6, 0.65), (1.9, -1.5, 0.05), 0.04, seg=6)
    p.placa("madeira", [(-0.12, 0), (0.12, 0), (0.15, 0.5), (-0.15, 0.5)], 0.04, pos=(1.9, -1.5, 0.02), rot=(70, 0, 40))
with k.peca("moinho") as p:
    p.angulo = 0.5
    p.cone("pedra", (0, 0, 0.6), 2.2, 2.05, 1.2, seg=12, ruido=0.03)
    p.cone("parede", (0, 0, 3.4), 2.0, 1.45, 4.6, seg=12)
    p.cone("telhado", (0, 0, 6.6), 1.85, 0.05, 1.9, seg=12)
    p.caixa("madeira2", (0, -2.02, 1.35), (1.05, 0.3, 2.1), bisel=0.03)
    p.caixa("vidro", (0, -1.72, 4.0), (0.6, 0.14, 0.7), rot=(-6, 0, 0), bisel=0.02)
    p.capsula("madeira2", (0, -1.4, 5.3), (0, -2.35, 5.3), 0.16, seg=8)
    for i in range(4):
        a = i * 90 + 24
        t = math.radians(a)
        p.capsula("madeira2", (0, -2.3, 5.3), (3.9 * C(t), -2.3, 5.3 + 3.9 * S(t)), 0.07, 0.05, seg=6)
        # a vela rasgada: so um pedaco de pano em cada braco
        l = 2.6 if i != 2 else 1.1
        p.caixa("tecido2", ((3.7 - l / 2) * C(t) - 0.45 * S(t), -2.36, 5.3 + (3.7 - l / 2) * S(t) + 0.45 * C(t)), (l, 0.03, 0.8), rot=(0, -a, 0), bisel=0)
with k.peca("espantalho") as p:
    p.capsula("madeira2", (0, 0, 0), (0, 0, 1.9), 0.06, seg=6)
    p.capsula("madeira2", (-0.85, 0, 1.45), (0.85, 0, 1.45), 0.05, seg=6)
    p.caixa("tecido", (0, 0, 1.25), (0.52, 0.3, 0.7), topo=(1.15, 1), bisel=0.06)
    p.capsula("tecido", (0.2, 0, 1.48), (0.72, 0, 1.44), 0.11, 0.09, esp=True)
    p.esfera("tecido2", (0, 0, 1.92), 0.24, seg=10)
    p.esfera("preto", (0.09, -0.21, 1.97), 0.035, seg=6, esp=True)
    p.capsula("preto", (-0.09, -0.22, 1.83), (0.09, -0.22, 1.83), 0.015, seg=5)
    p.cone("madeira", (0, 0, 2.1), 0.42, 0.38, 0.04, seg=12)
    p.cone("madeira", (0, 0, 2.28), 0.22, 0.12, 0.34, seg=10)
    for x in (-0.86, 0.86):
        for i in range(4):
            p.capsula("amarelo", (x * 0.86, 0, 1.45), (x * 1.08, -0.08 + i * 0.05, 1.3 + i * 0.07), 0.018, 0.008, seg=5)
with k.peca("carroca") as p:
    p.angulo = 0.5
    p.caixa("madeira", (0, 0, 0.95), (1.5, 2.5, 0.1), rot=(0, 28, 0), bisel=0.02)
    for s in (1, -1):
        p.caixa("madeira2", (s * 0.66, 0, 1.2 - s * 0.35), (0.08, 2.5, 0.5), rot=(0, 28, 0), bisel=0.02)
    p.torno("madeira2", [(0.52, -0.05), (0.62, -0.05), (0.62, 0.05), (0.52, 0.05), (0.52, -0.05)], seg=16, pos=(-0.95, 0.55, 0.62), rot=(0, 90, 0))
    for i in range(6):
        t = i * PI / 3
        p.capsula("madeira", (-0.95, 0.55, 0.62), (-0.95, 0.55 + 0.54 * C(t), 0.62 + 0.54 * S(t)), 0.035, seg=5)
    p.torno("madeira2", [(0.52, -0.05), (0.62, -0.05), (0.62, 0.05), (0.52, 0.05), (0.52, -0.05)], seg=16, pos=(1.7, -1.3, 0.07))
    for x, y in ((1.2, 0.3), (1.55, 0.75), (0.95, 1.2)):
        p.pedra("tecido2", (x, y, 0.22), (0.3, 0.26, 0.24), div=2, ruido=0.06)
    p.capsula("madeira2", (0.3, -1.2, 0.8), (0.5, -2.6, 0.1), 0.05, seg=6)
# ---------------------------------------------------------------- resgates
def pedra_alta(nome, cor, topo):
    """Pedra de topo chato, a um metro do chao: cabe uma pessoa em cima."""
    with k.peca(nome) as p:
        p.angulo = 0.3
        p.casco(cor, [(math.cos(a * PI / 5) * r * (1 + 0.12 * S(a * 2.3)), math.sin(a * PI / 5) * r * (1 + 0.1 * C(a * 1.7)), z) for z, r in ((0, 1.2), (0.5, 1.12), (1.0, 0.86)) for a in range(10)], bisel=0.05)
        for x, y, r in ((1.15, 0.5, 0.36), (-1.0, -0.75, 0.42), (-0.5, 1.15, 0.28)):
            p.pedra(cor, (x, y, r * 0.35), (r, r * 0.9, r * 0.75), div=2, ruido=0.1)
        for x, y, r, z in topo[1]:
            p.pedra(topo[0], (x, y, z), (r, r * 0.8, 0.07), div=2, ruido=0.12)
pedra_alta("pedra_alta", "pedra", ("folha", ((-0.45, 0.42, 0.34, 1.0), (0.98, 0.2, 0.3, 0.52), (-1.0, -0.75, 0.3, 0.42))))
pedra_alta("pedra_alta_neve", "pedra2", ("neve", ((0.0, 0.1, 0.84, 0.98), (1.15, 0.5, 0.32, 0.36), (-1.0, -0.75, 0.38, 0.42), (-0.5, 1.15, 0.26, 0.28))))
with k.peca("pedra_runa") as p:  # menir das runas: a face lisa olha para a frente; a runa acesa e desenhada pelo jogo
    p.angulo = 0.3
    p.casco("pedra", [(x * e + d, y * e2 + 0.04, z) for z, e, e2, d in ((0, 1.0, 1.0, 0), (0.7, 1.04, 0.95, 0.02), (1.7, 0.92, 0.8, 0.0), (2.35, 0.62, 0.62, 0.06), (2.75, 0.3, 0.4, 0.16)) for x, y in ((-0.78, -0.3), (-0.5, -0.4), (0.5, -0.4), (0.78, -0.3), (0.7, 0.34), (0.1, 0.5), (-0.68, 0.36))], bisel=0.05)
    p.casco("pedra2", [(x, y, z) for z, r in ((0, 1.55), (0.16, 1.4)) for x, y in ((math.cos(a * PI / 4.5) * r * (1 + 0.1 * S(a * 2.1)), math.sin(a * PI / 4.5) * r * (0.94 + 0.08 * C(a * 1.3))) for a in range(9))], bisel=0.03)
    for i in range(7):  # pedrinhas em volta, como um relogio
        a = 0.35 + i * 2 * PI / 7
        p.pedra("pedra2" if i % 2 else "pedra", (math.sin(a) * 1.95, math.cos(a) * 1.95, 0.12), (0.2 + 0.05 * (i % 3), 0.17, 0.22 + 0.07 * (i % 2)), div=1, ruido=0.12)
    for x, y, z, r in ((-0.4, 0.1, 2.2, 0.3), (0.6, 0.05, 1.0, 0.28), (-0.66, 0.0, 0.5, 0.32), (0.35, 0.3, 0.2, 0.42)):
        p.pedra("folha", (x, y, z), (r, r * 0.7, r * 0.32), div=2, ruido=0.14)
with k.peca("carroca_tombada") as p:  # deitada de lado, com queijos rolando
    p.angulo = 0.5
    p.caixa("madeira", (0, 0.1, 0.72), (2.3, 0.1, 1.35), bisel=0.02)
    for x in (-1.1, 1.1):
        p.caixa("madeira2", (x, -0.28, 0.72), (0.09, 0.66, 1.35), bisel=0.02)
    for z in (0.09, 1.38):
        p.caixa("madeira2", (0, -0.28, z), (2.3, 0.66, 0.09), bisel=0.02)
    for x, inteira in ((-0.7, True), (0.75, False)):
        p.torno("madeira2", [(0.44, -0.045), (0.54, -0.045), (0.54, 0.045), (0.44, 0.045), (0.44, -0.045)], seg=16, pos=(x, 0.36, 0.95), rot=(90, 0, 0), arco=None if inteira else 250)
        p.cone("metal", (x, 0.36, 0.95), 0.08, 0.08, 0.14, rot=(90, 0, 0), seg=8)
        for i in range(6 if inteira else 4):
            t = i * PI / 3 + 0.3
            p.capsula("madeira", (x, 0.36, 0.95), (x + 0.46 * C(t), 0.36, 0.95 + 0.46 * S(t)), 0.03, seg=5)
    p.capsula("madeira2", (-1.15, 0.1, 0.3), (-2.4, -0.35, 0.08), 0.05, seg=6)
    for x, y, r, g in ((0.3, -0.95, 0.24, 0), (-0.35, -1.25, 0.2, 40), (0.95, -1.35, 0.17, 0)):  # queijos
        p.cone("amarelo", (x, y, 0.1), r, r, 0.2, rot=(0, 0, g), seg=16)
        p.cone("vermelho", (x, y, 0.1), r * 1.02, r * 1.02, 0.05, rot=(0, 0, g), seg=16)
    p.caixa("madeira", (-0.4, -0.45, 0.3), (0.5, 0.45, 0.45), rot=(0, 0, 14), bisel=0.02)
    p.pedra("tecido2", (0.5, -0.5, 0.3), (0.32, 0.28, 0.3), div=2, ruido=0.06)
with k.peca("jaula") as p:  # gaiola de galhos amarrados
    p.angulo = 0.5
    for i in range(16):
        a = i * PI / 8
        p.capsula("madeira" if i % 3 else "madeira2", (C(a) * 1.0, S(a) * 1.0, 0), (C(a) * 0.94, S(a) * 0.94, 1.95), 0.045, 0.036, seg=6)
    for z, r in ((0.12, 1.0), (1.0, 0.975), (1.9, 0.95)):
        p.torno("madeira2", [(r - 0.05, z - 0.045), (r + 0.05, z - 0.045), (r + 0.05, z + 0.045), (r - 0.05, z + 0.045), (r - 0.05, z - 0.045)], seg=20)
    for i in range(6):
        a = i * PI / 3
        p.capsula("madeira", (C(a) * 0.95, S(a) * 0.95, 1.93), (0, 0, 2.28), 0.04, seg=5)
    p.caixa("metal", (0, -1.03, 1.0), (0.26, 0.1, 0.3), bisel=0.03)
    p.torno("ouro", [(0.075, -0.02), (0.11, -0.02), (0.11, 0.02), (0.075, 0.02), (0.075, -0.02)], seg=10, pos=(0, -1.03, 1.19), rot=(90, 0, 0))
with k.peca("barricada") as p:  # esconderijo dos bandidos
    p.angulo = 0.5
    for i, (x, h, g) in enumerate(((-1.1, 1.5, -8), (-0.75, 1.8, 4), (-0.4, 1.6, -3), (0.0, 1.9, 5), (0.38, 1.65, -5), (0.78, 1.85, 2), (1.15, 1.45, 9))):
        p.capsula("tronco", (x, 0, 0), (x + S(R(g)) * h, 0, h - 0.25), 0.15, 0.13, seg=8)
        p.cone("madeira", (x + S(R(g)) * (h - 0.08), 0, h - 0.06), 0.13, 0.0, 0.36, rot=(0, g, 0), seg=8)
    p.capsula("madeira2", (-1.3, 0.18, 0.7), (1.35, 0.18, 0.85), 0.07, seg=6)
    p.placa("vermelho", [(-0.42, -0.3), (0.42, -0.3), (0.36, 0.3), (0, 0.18), (-0.36, 0.3)], 0.03, pos=(0.0, -0.19, 1.12))
    p.esfera("osso", (0, -0.23, 1.16), (0.13, 0.05, 0.14), seg=8)
    for x in (-0.05, 0.05):
        p.esfera("escuro", (x, -0.275, 1.18), 0.032, seg=6)
    p.caixa("madeira", (0.85, -0.65, 0.24), (0.55, 0.45, 0.45), rot=(0, 0, 20), bisel=0.02)
    p.cone("amarelo", (0.8, -0.65, 0.53), 0.2, 0.2, 0.12, seg=14)
with k.peca("teia_grande") as p:  # teia esticada entre dois galhos
    p.capsula("tronco", (-1.75, 0, 0), (-1.3, 0, 3.3), 0.16, 0.07, seg=8)
    p.capsula("tronco", (1.7, 0, 0), (1.25, 0, 3.2), 0.15, 0.07, seg=8)
    p.capsula("tronco", (-1.4, 0, 2.8), (-0.3, 0.1, 3.5), 0.07, 0.03, seg=6)
    c = (0.05, 0, 1.75); raios = [(-1.55, 0.35), (-1.45, 1.6), (-1.32, 2.9), (-0.4, 3.35), (0.6, 2.75), (1.27, 3.0), (1.42, 1.8), (1.6, 0.5), (0.3, 0.2)]
    for x, z in raios:
        p.capsula("pelo", c, (x, 0, z), 0.014, seg=4)
    for v in (0.22, 0.42, 0.62, 0.82):
        q = [(c[0] + (x - c[0]) * v, 0.0, c[2] + (z - c[2]) * v) for x, z in raios]
        for a, b in zip(q, q[1:] + q[:1]):
            m = tuple((a[i] + b[i]) / 2 * (0.94 if i != 1 else 1) + (c[i] * 0.06 if i != 1 else 0) for i in range(3))
            p.capsula("pelo", a, m, 0.012, seg=4); p.capsula("pelo", m, b, 0.012, seg=4)
with k.peca("casulo") as p:  # so do pescoco para baixo: a cabeca de quem esta dentro fica de fora
    p.torno("pelo", [(0.0, 0.0), (0.24, 0.02), (0.31, 0.2), (0.3, 0.42), (0.21, 0.6), (0.13, 0.66)], seg=14)
    for i in range(7):
        z = 0.08 + i * 0.075; r = 0.3 - abs(z - 0.26) * 0.18
        p.torno("pelo2", [(r, -0.012), (r + 0.022, 0), (r, 0.012)], seg=16, pos=(0, 0, z), rot=(S(i * 2.1) * 13, C(i * 1.7) * 13, 0))
    for a in range(5):
        t = a * 1.26 + 0.4
        p.capsula("pelo", (C(t) * 0.26, S(t) * 0.26, 0.4), (C(t) * 0.95, S(t) * 0.95, 0.0), 0.014, seg=4)
with k.peca("barraca_neve") as p:  # barraca de escalada meio desabada, com panela de sopa
    p.angulo = 0.5
    p.casco("tecido", [(-1.3, -1.0, 0), (1.3, -1.0, 0), (1.3, 1.0, 0), (-1.3, 1.0, 0), (-1.15, 0, 1.55), (0.9, 0.12, 1.05)], bisel=0.03)
    p.placa("escuro", [(-0.5, 0), (0.5, 0), (0.05, 1.1)], 0.02, pos=(-1.28, 0, 0.02), rot=(0, 0, 90))
    p.capsula("amarelo", (-1.2, 0, 1.55), (0.95, 0.12, 1.06), 0.06, seg=8)
    for y, g in ((-0.52, 33), (0.56, -33)):
        p.caixa("amarelo", (-0.1, y, 0.66), (0.24, 0.05, 1.5), rot=(-g, 0, 0), bisel=0.015)
    p.pedra("neve", (0.5, 0.55, 0.55), (0.75, 0.42, 0.16), rot=(48, 0, 0), div=2, ruido=0.1)
    for x, y in ((-1.7, -1.3), (1.75, -1.2), (1.7, 1.4)):
        p.capsula("tecido2", (x * 0.62, y * 0.5, 0.7), (x, y, 0.02), 0.014, seg=4)
        p.cone("metal", (x, y, 0.08), 0.03, 0.02, 0.2, rot=(0, 20, 0), seg=6)
    p.torno("preto", [(0, 0.04), (0.2, 0.05), (0.26, 0.2), (0.24, 0.36), (0.2, 0.34), (0.2, 0.3), (0, 0.3)], seg=14, pos=(-1.7, 0.75, 0.1))
    p.cone("amarelo", (-1.7, 0.75, 0.39), 0.2, 0.2, 0.02, seg=14)
    for i in range(5):
        t = i * 1.26
        p.pedra("pedra2", (-1.7 + C(t) * 0.34, 0.75 + S(t) * 0.34, 0.06), (0.12, 0.1, 0.09), div=1)
    p.torno("vermelho", [(0.14, -0.05), (0.24, -0.05), (0.24, 0.05), (0.14, 0.05), (0.14, -0.05)], seg=14, pos=(0.6, -1.35, 0.06))
with k.peca("forno_vidro") as p:  # forno redondo, bancada e pecas prontas
    p.angulo = 0.4
    p.torno("pedra2", [(0, 0), (1.05, 0), (1.05, 0.6), (0.95, 0.65), (0, 0.65)], seg=16)
    p.torno("vermelho", [(0.98, 0.62), (0.92, 1.1), (0.68, 1.5), (0.3, 1.72), (0.0, 1.76)], seg=16)
    p.cone("pedra2", (0.0, 0.25, 2.1), 0.2, 0.16, 0.95, seg=10)
    p.torno("pedra", [(0.24, -0.07), (0.38, -0.07), (0.38, 0.07), (0.24, 0.07), (0.24, -0.07)], seg=12, pos=(0, -0.86, 0.98), rot=(80, 0, 0))
    p.esfera("fogo", (0, -0.86, 0.97), (0.25, 0.1, 0.25), seg=12)
    p.caixa("madeira", (1.75, -0.2, 0.62), (0.85, 1.5, 0.08), bisel=0.02)
    for x in (1.42, 2.08):
        for y in (-0.85, 0.45):
            p.caixa("madeira2", (x, y, 0.3), (0.08, 0.08, 0.6), bisel=0.01)
    for x, y, m, h in ((1.6, -0.75, "azul", 0.34), (1.95, -0.4, "vidro", 0.24), (1.6, -0.1, "roxo", 0.28), (1.95, 0.25, "folha2", 0.36)):
        p.torno(m, [(0, 0), (0.1, 0.0), (0.13, h * 0.3), (0.05, h * 0.7), (0.07, h)], seg=10, pos=(x, y, 0.67))
    p.capsula("metal", (0.55, -1.25, 0.05), (0.25, -0.75, 1.05), 0.022, seg=6)
    p.esfera("brilho", (0.58, -1.3, 0.08), 0.11, seg=10)
with k.peca("balde_lava") as p:
    p.torno("metal", [(0, 0), (0.15, 0.0), (0.2, 0.34), (0.215, 0.35), (0.19, 0.33), (0.14, 0.05), (0, 0.05)], seg=14)
    p.cone("preto", (0, 0, 0.28), 0.18, 0.18, 0.03, seg=14)
    p.pedra("fogo", (0, 0, 0.3), (0.14, 0.13, 0.07), div=2, ruido=0.12)
    ant = None
    for i in range(7):
        a = PI * i / 6; q = (C(a) * 0.2, 0, 0.34 + S(a) * 0.17)
        if ant:
            p.capsula("madeira2", ant, q, 0.012, seg=5)
        ant = q
with k.peca("arvore_oca") as p:
    p.angulo = 0.45
    p.torno("tronco", [(2.0, 0), (1.55, 0.6), (1.35, 1.6), (1.3, 3.0), (1.45, 4.0), (0.9, 4.4)], seg=14, arco=62)
    p.torno("preto", [(1.2, 0.05), (1.15, 1.6), (1.1, 3.0), (0.9, 4.2), (0, 4.3)], seg=12)
    for a, l in ((20, 2.8), (140, 3.0), (250, 2.4), (320, 2.0)):
        t = math.radians(a)
        p.capsula("tronco", (0.9 * C(t), 0.9 * S(t), 3.8), (l * C(t), l * S(t), 5.4), 0.4, 0.16, seg=8)
        p.pedra("folha", (l * 1.08 * C(t), l * 1.08 * S(t), 5.9), (1.7, 1.6, 1.2), div=2, ruido=0.12)
    p.pedra("folha2", (0, 0, 6.5), (2.2, 2.1, 1.5), div=2, ruido=0.12)
    for i in range(6):
        t = i * PI / 3 + 0.5
        p.capsula("tronco", (1.4 * C(t), 1.4 * S(t), 0.45), (2.7 * C(t), 2.7 * S(t), 0.02), 0.3, 0.08, seg=7)
    for x, z in ((0.55, 2.2), (-0.5, 1.7)):
        p.esfera("vidro", (x, -1.18, z), 0.05, seg=6)
with k.peca("totem_cobra") as p:
    p.angulo = 0.4
    p.cone("pedra2", (0, 0, 0.2), 0.7, 0.6, 0.4, seg=8, ruido=0.03)
    for i in range(18):
        t, z = i * 0.62, 0.35 + i * 0.13
        p.capsula("pedra", (0.36 * C(t), 0.36 * S(t), z), (0.36 * C(t + 0.62), 0.36 * S(t + 0.62), z + 0.13), 0.19 - i * 0.004, seg=7)
    p.esfera("pedra", (0, -0.35, 2.85), (0.27, 0.42, 0.2), rot=(-14, 0, 0), seg=10)
    p.esfera("brilho", (0.16, -0.52, 2.93), 0.055, seg=6, esp=True)
    p.placa("vermelho", [(-0.03, 0), (0.03, 0), (0.09, 0.3), (0, 0.18), (-0.09, 0.3)], 0.02, pos=(0, -0.7, 2.78), rot=(100, 0, 0))
with k.peca("navio") as p:
    # navio encalhado a quilometros de qualquer mar, partido ao meio
    p.angulo = 0.5
    n = 9
    for lado in (1, -1):
        for nivel, (f, z) in enumerate(((0.35, 0.25), (0.72, 0.95), (0.93, 1.75), (1.0, 2.6))):
            pts = []
            for i in range(n + 1):
                y = -6 + i * 12 / n
                l = 2.3 * f * (1 - max(0, (-y - 1) / 5.3) ** 2.2) * (1 - 0.25 * max(0, y / 6))
                pts.append((lado * max(0.05, l), y, z + (0.9 * max(0, (-y - 2.5) / 3.5) ** 2 if nivel else 0)))
            for i, (a, b) in enumerate(zip(pts, pts[1:])):
                if lado > 0 and i in (5, 6) and nivel in (1, 2):
                    continue  # o rombo do casco
                p.capsula("madeira2" if nivel % 2 else "madeira", a, b, 0.42, seg=6)
    p.caixa("madeira", (0, 0.9, 2.55), (4.0, 9.6, 0.14), bisel=0.03)
    p.caixa("madeira", (0, 4.7, 3.5), (3.5, 2.4, 1.9), bisel=0.06)
    p.caixa("madeira2", (0, 4.7, 4.5), (3.8, 2.7, 0.16), bisel=0.03)
    p.caixa("vidro", (0.85, 3.47, 3.6), (0.7, 0.1, 0.6), bisel=0.02, esp=True)
    p.capsula("madeira2", (0, 0, 2.4), (0.9, 0.3, 9.4), 0.24, 0.13, seg=8)
    p.capsula("madeira2", (-2.3, 0.1, 7.0), (3.3, 0.2, 7.9), 0.1, 0.08, seg=6)
    p.placa("tecido2", [(-2.0, 0), (1.9, 0.5), (2.6, 2.6), (1.2, 2.2), (0.4, 2.7), (-0.9, 2.1), (-1.6, 2.4)], 0.05, pos=(0.2, 0.05, 4.7))
    p.capsula("madeira2", (0, -5.8, 3.2), (0, -8.6, 4.6), 0.16, 0.07, seg=7)
    p.capsula("madeira2", (0, 3.0, 2.5), (-1.2, 3.1, 6.2), 0.17, 0.12, seg=7)
    for y in (-3.2, -1.2):
        p.cone("preto", (2.3, y, 2.95), 0.16, 0.13, 0.9, rot=(0, 90, 0), seg=8)
with k.peca("palco") as p:
    p.angulo = 0.5
    p.caixa("madeira", (0, 0, 0.32), (5.2, 3.2, 0.64), bisel=0.04)
    for x in (-2.3, 2.3):
        p.capsula("madeira2", (x, 1.35, 0.5), (x, 1.35, 3.4), 0.1, seg=7)
    p.caixa("madeira2", (0, 1.35, 3.45), (5.4, 0.2, 0.2), bisel=0.03)
    p.caixa("tecido", (0, 1.4, 2.0), (4.6, 0.08, 2.8), bisel=0)
    for i in range(9):
        p.caixa("tecido" if i % 2 else "amarelo", (-2.2 + i * 0.55, 1.28, 3.2), (0.5, 0.06, 0.42), bisel=0)
    for i in range(6):
        p.esfera("vidro", (-2.1 + i * 0.84, -1.55, 0.72), 0.09, seg=7)
    p.capsula("metal", (0, -0.9, 0.64), (0, -0.9, 1.65), 0.03, seg=6)
    p.esfera("preto", (0, -0.95, 1.72), 0.075, seg=8)
with k.peca("farol") as p:
    p.angulo = 0.5
    p.cone("pedra2", (0, 0, 0.5), 2.7, 2.4, 1.0, seg=14, ruido=0.04)
    for i in range(5):
        p.cone("vermelho" if i % 2 else "parede", (0, 0, 1.9 + i * 1.8), 1.95 - i * 0.18, 1.77 - i * 0.18, 1.8, seg=16)
    p.cone("madeira2", (0, 0, 10.1), 1.5, 1.5, 0.2, seg=16)
    p.cone("vidro", (0, 0, 10.9), 0.75, 0.75, 1.4, seg=10)
    for i in range(6):
        t = i * PI / 3
        p.capsula("preto", (0.95 * C(t), 0.95 * S(t), 10.2), (0.95 * C(t), 0.95 * S(t), 11.7), 0.05, seg=5)
    p.cone("vermelho", (0, 0, 12.2), 1.25, 0.05, 1.1, seg=14)
    p.caixa("madeira2", (0, -1.98, 1.85), (0.95, 0.2, 1.8), bisel=0.03)
with k.peca("boneco_neve") as p:
    p.esfera("neve", (0, 0, 0.38), 0.45, seg=12)
    p.esfera("neve", (0, 0, 0.98), 0.32, seg=12)
    p.esfera("neve", (0, 0, 1.42), 0.23, seg=12)
    p.capsula("tronco", (0.28, 0, 1.0), (0.72, -0.05, 1.3), 0.03, 0.02, seg=5, esp=True)
with k.peca("boneco_rosto") as p:
    p.esfera("preto", (0.08, -0.2, 1.47), 0.03, seg=6, esp=True)
    p.cone("fogo", (0, -0.31, 1.41), 0.035, 0.0, 0.2, rot=(90, 0, 0), seg=6)
    for i in range(3):
        p.esfera("preto", (0, -0.31 - 0.02 * i, 1.08 - i * 0.11), 0.028, seg=6)
with k.peca("cachecol") as p:
    p.torno("vermelho", [(0.24, 1.17), (0.31, 1.2), (0.31, 1.29), (0.24, 1.32), (0.24, 1.17)], seg=12)
    p.caixa("vermelho", (0.12, -0.31, 1.03), (0.13, 0.05, 0.36), rot=(8, 0, -6), bisel=0.02)
with k.peca("bigorna") as p:
    p.angulo = 0.5
    p.cone("pedra2", (0, 0, 0.35), 0.8, 0.65, 0.7, seg=9, ruido=0.04)
    p.caixa("metal", (0, 0, 0.82), (0.6, 0.42, 0.24), bisel=0.04)
    p.caixa("metal", (0, 0, 1.02), (0.42, 0.3, 0.2), bisel=0.03)
    p.caixa("metal", (0, 0, 1.24), (1.05, 0.44, 0.26), bisel=0.05)
    p.cone("metal", (0.72, 0, 1.25), 0.2, 0.02, 0.5, rot=(0, 90, 0), seg=8)
    p.caixa("fogo", (-0.1, 0, 1.39), (0.5, 0.12, 0.05), bisel=0.01)
with k.peca("formigueiro") as p:
    p.cone("terra", (0, 0, 0.45), 0.75, 0.16, 0.95, seg=9, ruido=0.05)
    p.cone("terra", (0.5, 0.2, 0.25), 0.4, 0.1, 0.5, seg=8, ruido=0.04)
    p.cone("tecido2", (0.05, -0.62, 0.17), 0.05, 0.045, 0.24, seg=7)
with k.peca("altar") as p:
    p.angulo = 0.4
    p.caixa("pedra2", (0, 0, 0.15), (2.0, 1.3, 0.3), bisel=0.05)
    p.caixa("pedra", (0, 0, 0.6), (1.4, 0.8, 0.7), bisel=0.05)
    p.caixa("pedra2", (0, 0, 1.0), (1.75, 1.1, 0.16), bisel=0.04)
with k.peca("estatua_guris") as p:
    # seis pedestais ocupados e um com so os pes
    p.angulo = 0.45
    p.caixa("pedra2", (0, 0, 0.22), (8.6, 1.9, 0.44), bisel=0.06)
    alt = (1.0, 1.18, 1.06, 0.78, 1.22, 1.12, 1.0)
    for i in range(7):
        x = -3.6 + i * 1.2
        p.caixa("pedra", (x, 0, 0.62), (0.8, 0.8, 0.4), bisel=0.04)
        h = alt[i]
        if i == 6:
            p.pedra("pedra", (x + 0.12, 0, 0.92), (0.1, 0.17, 0.1), div=1)
            p.pedra("pedra", (x - 0.12, 0, 0.92), (0.1, 0.17, 0.1), div=1)
            continue
        for s in (0.11, -0.11):
            p.capsula("pedra", (x + s, 0, 0.85), (x + s, 0, 0.85 + 0.45 * h), 0.09, seg=7)
        p.capsula("pedra", (x, 0, 0.85 + 0.5 * h), (x, 0, 0.85 + 0.85 * h), 0.2, 0.17, seg=9)
        p.esfera("pedra", (x, 0, 0.85 + 1.3 * h), 0.27, seg=10)
        p.capsula("pedra", (x + 0.2, 0, 0.85 + 0.85 * h), (x + 0.48, 0, 0.85 + 0.6 * h), 0.07, seg=6)
        p.capsula("pedra", (x - 0.2, 0, 0.85 + 0.85 * h), (x - 0.48, 0, 0.85 + 0.6 * h), 0.07, seg=6)
with k.peca("tenda_vidente") as p:
    p.angulo = 0.4
    for i in range(8):
        t0, t1 = i * PI / 4 + 0.39, (i + 1) * PI / 4 + 0.39
        m = (t0 + t1) / 2
        if i == 5:
            continue
        p.caixa("roxo" if i % 2 else "tecido2", (1.75 * C(m), 1.75 * S(m), 1.0), (0.06, 1.48, 2.0), rot=(0, 0, math.degrees(m)), bisel=0)
    p.cone("roxo", (0, 0, 2.7), 2.25, 0.1, 1.5, seg=8, rot=(0, 0, 22.5))
    p.esfera("ouro", (0, 0, 3.55), 0.14, seg=8)
    p.cone("madeira2", (0, 0.1, 0.4), 0.45, 0.4, 0.8, seg=10)
    p.esfera("brilho", (0, 0.1, 1.02), 0.24, seg=12)
with k.peca("arco_pedra") as p:
    p.angulo = 0.45
    for s in (1, -1):
        for i in range(4):
            p.pedra("pedra", (s * (2.4 - i * 0.12), 0, 0.6 + i * 1.05), (0.85 - i * 0.06, 0.75, 0.72), div=2, ruido=0.1)
    for i in range(5):
        t = PI * (i + 0.5) / 5
        p.pedra("pedra2", (1.95 * C(t), 0, 4.2 + 1.2 * S(t)), (0.75, 0.7, 0.6), div=2, ruido=0.1)

# ---------------------------------------------------------------- objetos
with k.peca("cova") as p:
    for i in range(12):
        t = i * PI / 6
        p.pedra("terra", (0.85 * C(t), 0.85 * S(t), 0.06), (0.3, 0.26, 0.17), div=1, ruido=0.15)
    p.cone("escuro", (0, 0, 0.02), 0.75, 0.75, 0.03, seg=14)
    p.caixa("madeira", (0, 0.05, 0.22), (0.8, 0.5, 0.4), bisel=0.04)
    p.caixa("ouro", (0, 0.05, 0.42), (0.7, 0.42, 0.06), bisel=0.02)
    p.caixa("madeira2", (0, 0.42, 0.62), (0.82, 0.1, 0.42), rot=(-14, 0, 0), bisel=0.04)
with k.peca("pagina") as p:
    p.caixa("tecido2", (0, 0, 0.5), (0.36, 0.015, 0.48), rot=(-12, 0, 6), bisel=0)
    for i in range(5):
        p.caixa("preto", (-0.01, -0.02, 0.65 - i * 0.07), (0.24 - 0.03 * (i % 3), 0.006, 0.012), rot=(-12, 0, 6), bisel=0)
with k.peca("garrafa") as p:
    p.capsula("azul", (0, 0, 0.12), (0.32, 0, 0.2), 0.1, 0.09, seg=10)
    p.capsula("azul", (0.36, 0, 0.21), (0.5, 0, 0.25), 0.04, seg=8)
    p.capsula("madeira", (0.5, 0, 0.25), (0.56, 0, 0.27), 0.04, seg=7)
    p.capsula("tecido2", (0.02, 0, 0.13), (0.28, 0, 0.19), 0.045, seg=7)
with k.peca("ossada") as p:
    p.esfera("osso", (0, -0.55, 0.2), (0.17, 0.2, 0.17), seg=10)
    p.esfera("preto", (0.07, -0.72, 0.22), 0.045, seg=6, esp=True)
    for i in range(4):
        p.capsula("osso", (-0.2 + 0.02 * i, -0.2 + i * 0.13, 0.08), (0.2 - 0.02 * i, -0.2 + i * 0.13, 0.1), 0.028, seg=5)
    p.capsula("osso", (0, -0.3, 0.09), (0, 0.4, 0.07), 0.04, seg=6)
    p.capsula("osso", (0.1, 0.42, 0.06), (0.3, 1.0, 0.05), 0.04, seg=6, esp=True)
    p.caixa("tecido2", (0.42, -0.1, 0.06), (0.32, 0.4, 0.02), rot=(0, 6, 20), bisel=0)
with k.peca("panela") as p:
    p.torno("preto", [(0.0, 0.06), (0.3, 0.08), (0.42, 0.25), (0.4, 0.5), (0.44, 0.54), (0.36, 0.52)], seg=14)
    p.cone("amarelo", (0, 0, 0.44), 0.36, 0.36, 0.03, seg=14)
    p.capsula("madeira", (0.05, 0, 0.45), (0.38, 0.1, 0.95), 0.03, seg=6)
with k.peca("elmo_caido") as p:
    p.esfera("metal", (0, 0, 0.17), (0.24, 0.26, 0.25), rot=(24, 20, 0), seg=12)
    p.caixa("preto", (0.05, -0.23, 0.18), (0.25, 0.08, 0.06), rot=(24, 20, 0), bisel=0.01)
    p.capsula("gelo", (0.3, 0.1, 0), (0.36, 0.12, 0.55), 0.12, 0.02, seg=6)
with k.peca("raiz_anel") as p:
    p.cone("madeira2", (0, 0, 0.16), 0.75, 0.78, 0.3, seg=16)
    for i in range(4):
        p.torno("madeira", [(0.62 - i * 0.15, 0.31), (0.58 - i * 0.15, 0.335), (0.54 - i * 0.15, 0.31)], seg=16)
    p.esfera("vidro", (0, 0, 0.32), (0.07, 0.07, 0.03), seg=8)
with k.peca("anel_corrida") as p:
    p.torno("brilho", [(1.7, -0.05), (1.78, 0.0), (1.7, 0.05), (1.62, 0.0), (1.7, -0.05)], seg=26, pos=(0, 0, 1.9), rot=(90, 0, 0))
with k.peca("cadeira_pedra") as p:
    p.angulo = 0.4
    p.caixa("pedra2", (0, 0, 0.35), (1.1, 1.0, 0.7), bisel=0.06)
    p.caixa("pedra2", (0, 0.45, 1.3), (1.1, 0.25, 2.0), bisel=0.08)
    p.caixa("brilho", (0, 0.31, 1.75), (0.34, 0.03, 0.05), bisel=0)
with k.peca("fundo_poco") as p:
    # gruta redonda: parede de pedra irregular e raizes, 28 m de raio
    p.angulo = 0.35
    for i in range(30):
        t = i * 2 * PI / 30
        for j in range(3):
            r = 28.6 + p.rng.uniform(-0.8, 0.9) - j * 1.1
            p.pedra("pedra2" if (i + j) % 3 else "pedra", (r * C(t + j * 0.1), r * S(t + j * 0.1), 1.2 + j * 4.4), (3.4, 3.4, 3.4), div=1, ruido=0.18)
    for i in range(9):
        t = i * 2 * PI / 9 + 0.3
        p.capsula("tronco", (26 * C(t), 26 * S(t), 12), (24.4 * C(t + 0.12), 24.4 * S(t + 0.12), 5.5), 0.45, 0.22, seg=7)
        p.capsula("tronco", (24.4 * C(t + 0.12), 24.4 * S(t + 0.12), 5.5), (25 * C(t + 0.05), 25 * S(t + 0.05), 1.2), 0.22, 0.06, seg=6)

# ---------------------------------------------------------------- a galinha (rig proprio)
with k.peca("galinha_corpo") as p:
    p.esfera("pelo", (0, 0, 0.32), (0.17, 0.24, 0.18), rot=(-10, 0, 0), seg=12)
    for i, a in enumerate((-22, 0, 22)):
        p.capsula("pelo2" if i == 1 else "pelo", (0, 0.18, 0.38), (0.12 * S(math.radians(a)) * 2, 0.34, 0.58), 0.06, 0.03, seg=6)
with k.peca("galinha_cabeca") as p:
    p.capsula("pelo", (0, 0, 0), (0, -0.06, 0.18), 0.085, 0.075, seg=9)
    p.cone("amarelo", (0, -0.17, 0.17), 0.035, 0.0, 0.1, rot=(90, 0, 0), seg=6)
    for i in range(3):
        p.esfera("vermelho", (0, -0.1 + i * 0.05, 0.27 - abs(i - 1) * 0.015), (0.018, 0.03, 0.04), seg=6)
    p.esfera("vermelho", (0, -0.13, 0.09), (0.02, 0.02, 0.04), seg=6)
    p.esfera("escuro", (0.062, -0.1, 0.19), 0.016, seg=6, esp=True)
    p.torno("ouro", [(0.03, -0.004), (0.036, 0), (0.03, 0.004), (0.03, -0.004)], seg=10, pos=(0.07, -0.11, 0.19), rot=(0, 78, 0))
with k.peca("galinha_asa") as p:
    p.esfera("pelo2", (0.02, 0.05, -0.05), (0.04, 0.16, 0.1), rot=(18, 0, 0), seg=9)
with k.peca("galinha_perna") as p:
    p.capsula("amarelo", (0, 0, 0), (0, 0.01, -0.17), 0.016, seg=5)
    for a in (-30, 0, 30):
        p.capsula("amarelo", (0, 0.01, -0.18), (0.07 * S(math.radians(a)), -0.07 * C(math.radians(a)), -0.18), 0.012, seg=5)

# ---------------------------------------------------------------- a grande cobra: cabeca, mandibula, gomos e cauda
with k.peca("serpente_cabeca") as p:
    p.angulo = 0.5
    p.esfera("escama", (0, -0.35, 0.12), (0.62, 0.95, 0.42), seg=16)
    p.esfera("escama", (0, 0.25, 0.05), (0.7, 0.6, 0.52), seg=14)
    p.capsula("escama2", (0, -1.1, 0.22), (0, 0.4, 0.52), 0.14, 0.2, seg=8)
    p.esfera("brilho", (0.42, -0.55, 0.34), (0.15, 0.2, 0.13), seg=10, esp=True)
    p.esfera("escuro", (0.5, -0.66, 0.36), (0.05, 0.05, 0.12), seg=8, esp=True)
    for i in range(5):
        p.cone("escama2", (0.3 + i * 0.09, 0.05 + i * 0.13, 0.5 - i * 0.06), 0.1, 0.0, 0.55 - i * 0.05, rot=(-55, 30 + i * 9, 0), seg=5, esp=True)
    p.cone("osso", (0.28, -1.05, -0.2), 0.07, 0.0, 0.5, rot=(172, 0, 0), seg=7, esp=True)
    for i in range(4):
        p.cone("osso", (0.44, -0.85 + i * 0.22, -0.16), 0.045, 0.0, 0.2, rot=(180, 0, 0), seg=5, esp=True)
    p.esfera("escuro", (0.13, -1.26, 0.2), 0.05, seg=6, esp=True)
with k.peca("serpente_mandibula") as p:
    p.angulo = 0.5
    p.esfera("escama", (0, -0.55, -0.1), (0.5, 0.72, 0.17), seg=14)
    p.esfera("boca", (0, -0.55, 0.0), (0.4, 0.62, 0.1), seg=12)
    p.cone("osso", (0.24, -1.08, 0.12), 0.05, 0.0, 0.3, seg=6, esp=True)
    p.placa("fogo", [(-0.05, 0), (0.05, 0), (0.16, 0.95), (0, 0.6), (-0.16, 0.95)], 0.03, pos=(0, -0.75, 0.07), rot=(100, 0, 0))
with k.peca("serpente_gomo") as p:
    p.angulo = 0.5
    p.capsula("escama", (0, 0.45, 0), (0, -0.45, 0), 0.6, 0.6, seg=14)
    p.capsula("escama2", (0, 0.5, -0.24), (0, -0.5, -0.24), 0.45, seg=10)
    p.cone("escama2", (0, 0.1, 0.68), 0.12, 0.0, 0.46, rot=(-28, 0, 0), seg=5, esc=(0.5, 1))
    # os olhos de todo mundo que ela comeu
    for a, y in ((28, -0.22), (64, 0.2), (100, -0.3), (46, 0.42)):
        t = math.radians(a)
        p.esfera("brilho", (0.585 * S(t), y, 0.585 * C(t)), (0.085, 0.11, 0.085), seg=7, esp=True)
        p.esfera("escuro", (0.655 * S(t), y - 0.01, 0.655 * C(t)), (0.03, 0.03, 0.03), seg=5, esp=True)
with k.peca("serpente_cauda") as p:
    p.angulo = 0.5
    p.capsula("escama", (0, -0.4, 0), (0, 2.2, -0.05), 0.58, 0.05, seg=12)
    p.cone("fogo", (0, 2.4, 0), 0.16, 0.0, 0.8, rot=(-90, 0, 0), seg=7)
    for i in range(4):
        p.esfera("brilho", (0.0, -0.1 + i * 0.45, 0.55 - i * 0.12), (0.07, 0.09, 0.05), seg=6)

k.exportar(sys.argv[1], chao=True)
