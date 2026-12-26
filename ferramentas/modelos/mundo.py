"""Natureza, construcoes, moveis e itens do mundo."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

k = Kit({
    "tronco": "#6e4a30", "tronco2": "#d9d2c3", "folha": "#63a844", "folha2": "#8fc64c", "pinho": "#35854f", "pinho2": "#469a55",
    "neve": "#f2f7fb", "pedra": "#a09f9d", "pedra2": "#7d7c7e", "gelo": "#a8dcf2", "parede": "#e6d9bd",
    "telhado": "#a4483a", "madeira": "#8a5c38", "madeira2": "#5b3b25", "vidro": "#ffd98a", "metal": "#9aa3ae",
    "ouro": "#e3b341", "tecido": "#a83a44", "tecido2": "#efe3c8", "terra": "#6b4c33", "vermelho": "#cf3b3b",
    "azul": "#4d7fd6", "roxo": "#8f56c9", "amarelo": "#f2cb4a", "rosa": "#e88bb0", "preto": "#26242b",
    "brilho": "#86efff", "fogo": "#ff9a3c", "verde": "#69d17c", "palha": "#d8b45c",
}, 0.8)
R, S_, C_, PI2 = math.radians, math.sin, math.cos, math.pi * 2

# ---------------------------------------------------------------- natureza
def pinheiro(nome, neve):
    with k.peca(nome) as p:
        p.cone("tronco", (0, 0, 1.0), 0.21, 0.11, 2.2, seg=6)
        for i in range(5):
            r, z = 1.5 - i * 0.27, 1.35 + i * 0.86
            p.saia("pinho" if i % 2 else "pinho2", (p.rng.uniform(-.05, .05), p.rng.uniform(-.05, .05), z), r, 1.25 - i * 0.06, pontas=8 - i // 2, giro=i * 27)
            if neve:
                p.saia("neve", (0, 0, z + 0.2), r * 0.72, 1.12 - i * 0.06, pontas=8 - i // 2, giro=i * 27, cai=0.1)
pinheiro("arvore_pinheiro", False)
pinheiro("arvore_pinheiro_neve", True)
with k.peca("arvore_carvalho") as p:
    p.angulo = 3
    p.cone("tronco", (0, 0, 1.0), 0.3, 0.18, 2.1, seg=8)
    p.capsula("tronco", (0, 0, 1.6), (0.75, 0.1, 2.5), 0.13, 0.07, seg=6)
    p.capsula("tronco", (0, 0, 1.5), (-0.65, 0.2, 2.4), 0.12, 0.07, seg=6)
    for x, y, z, r in ((0, 0, 3.3, 1.25), (0.95, 0.1, 2.8, 0.85), (-0.85, 0.25, 2.75, 0.85), (0.1, -0.8, 2.75, 0.8), (0.1, 0.85, 2.95, 0.8)):
        p.pedra("folha" if r > 0.82 else "folha2", (x, y, z), (r, r, r * 0.82), div=2, ruido=0.09)
with k.peca("arvore_betula") as p:
    p.angulo = 3
    p.cone("tronco2", (0, 0, 1.4), 0.13, 0.08, 2.9, seg=7)
    for z in (0.5, 1.1, 1.6):
        p.cone("preto", (0.0, 0, z), 0.128, 0.122, 0.05, seg=7)
    for x, y, z, r in ((0, 0, 3.4, 0.8), (0.35, 0.15, 2.7, 0.65), (-0.35, -0.1, 2.85, 0.62)):
        p.pedra("folha2", (x, y, z), (r, r, r * 1.05), div=2, ruido=0.09)
with k.peca("arvore_sombria") as p:
    p.angulo = 3
    p.capsula("tronco", (0, 0, -0.1), (0.15, 0, 1.6), 0.32, 0.2, seg=8)
    p.capsula("tronco", (0.15, 0, 1.6), (-0.1, 0.1, 2.9), 0.2, 0.1, seg=7)
    for a, b in (((0.12, 0, 1.5), (1.1, 0.2, 2.5)), ((0.1, 0, 1.7), (-0.9, -0.3, 2.6)), ((0, 0, 2.4), (0.4, 0.8, 3.3))):
        p.capsula("tronco", a, b, 0.1, 0.03, seg=6)
        p.pedra("pinho", b, (0.75, 0.75, 0.5), div=2, ruido=0.14)
    p.pedra("pinho", (-0.1, 0.1, 3.2), (0.95, 0.95, 0.65), div=2, ruido=0.13)
with k.peca("arvore_seca") as p:
    p.angulo = 3
    p.capsula("tronco", (0, 0, -0.1), (0.12, 0, 1.5), 0.24, 0.15, seg=8)
    p.capsula("tronco", (0.12, 0, 1.5), (-0.15, 0.1, 3.0), 0.15, 0.03, seg=7)
    for a, b, c in (((0.1, 0, 1.3), (0.8, 0.15, 2.0), (1.0, 0.1, 2.7)), ((0.1, 0, 1.6), (-0.7, -0.3, 2.2), (-0.8, -0.5, 2.9)), ((0, 0, 2.2), (0.3, 0.6, 2.8), (0.25, 0.7, 3.3)), ((0.1, 0, 0.9), (-0.45, 0.35, 1.4), (-0.7, 0.4, 1.4))):
        p.capsula("tronco", a, b, 0.08, 0.05, seg=6)
        p.capsula("tronco", b, c, 0.05, 0.012, seg=5)
with k.peca("rocha_vulcao") as p:
    p.angulo = 0.3
    p.pedra("preto", (0, 0, 0.35), (0.85, 0.7, 0.75), div=2, ruido=0.16)
    p.pedra("preto", (0.55, 0.4, 0.2), (0.4, 0.4, 0.5), div=1, ruido=0.15)
    p.pedra("fogo", (0, 0, 0.33), (0.86, 0.7, 0.72), div=1, ruido=0.12)
with k.peca("toco") as p:
    p.cone("tronco", (0, 0, 0.2), 0.36, 0.28, 0.45, seg=9)
    p.cone("tecido2", (0, 0, 0.43), 0.25, 0.25, 0.02, seg=9)
for i in (1, 2, 3):
    with k.peca(f"rocha_{i}") as p:
        p.angulo = 0.35
        p.pedra("pedra", (0, 0, 0.35), (0.85 - i * 0.1, 0.65 + i * 0.05, 0.4 + i * 0.2), div=2, ruido=0.13)
        p.pedra("pedra2", (0.6, 0.35, 0.15), 0.35, div=1, ruido=0.15)
with k.peca("rocha_neve") as p:
    p.angulo = 0.35
    p.pedra("pedra", (0, 0, 0.35), (0.9, 0.75, 0.65), div=2, ruido=0.12)
    p.pedra("neve", (0, 0, 0.72), (0.76, 0.62, 0.34), div=2, ruido=0.06)
with k.peca("cristal_gelo") as p:
    p.angulo = 0.2
    for x, y, h, a in ((0, 0, 1.6, 0), (0.35, 0.1, 1.0, 22), (-0.32, 0.12, 1.1, -20), (0.05, -0.3, 0.75, 8)):
        p.cone("gelo", (x, y, h * 0.4), 0.2, 0.13, h * 0.8, rot=(0, a, 0), seg=6)
        p.cone("gelo", (x + math.sin(R(a)) * h * 0.52, y, h * 0.4 + math.cos(R(a)) * h * 0.52), 0.13, 0.0, h * 0.24, rot=(0, a, 0), seg=6)
with k.peca("arbusto") as p:
    p.angulo = 3
    for x, y, r in ((0, 0, 0.5), (0.42, 0.1, 0.35), (-0.38, 0.15, 0.38)):
        p.pedra("folha", (x, y, r * 0.7), (r, r, r * 0.85), div=2, ruido=0.12)
with k.peca("capim") as p:
    for i in range(11):
        t, r = i * 2.4, 0.03 + 0.024 * (i % 5)
        h, l = 0.30 + 0.05 * (i % 4), 0.018 + 0.004 * (i % 3)
        p.placa("folha2", [(-l, 0), (l, 0), (l * 0.8 + 0.012, h * 0.6), (0.035, h)], 0.003, pos=(r * math.cos(t), r * math.sin(t), 0), rot=(10 + 4 * (i % 3), 0, i * 137))
with k.peca("flor") as p:
    p.capsula("folha", (0, 0, 0), (0, 0, 0.24), 0.014, seg=4)
    p.placa("folha", [(0, 0), (.05, .07), (0, .16), (-.05, .07)], 0.008, pos=(0.03, 0, 0.02), rot=(0, 34, 20))
    for i in range(5):
        t = 2 * math.pi * i / 5
        p.pedra("rosa", (0.06 * math.cos(t), 0.06 * math.sin(t), 0.26), (0.05, 0.05, 0.022), div=1, ruido=0)
    p.pedra("amarelo", (0, 0, 0.275), 0.034, div=1, ruido=0)
with k.peca("flor_cogu") as p:  # cogumelinhos de chapeu pontudo
    for x, y, h, r in ((0, 0, .17, .085), (.11, .05, .11, .06), (-.07, .09, .09, .05)):
        p.cone("tecido2", (x, y, h / 2), r * .42, r * .34, h, seg=5)
        p.cone("rosa", (x, y, h + r * .55), r, r * .55, r * 1.1, seg=6)
        p.cone("rosa", (x, y, h + r * 1.6), r * .55, 0, r * 1.0, seg=6)

# ---------------------------------------------------------------- recursos para colher: cada um com desenho proprio
def pol(a, r, z=0.0):
    return (math.cos(a) * r, math.sin(a) * r, z)

def folhinha(p, mat, base, a, comp, larg, sobe=0.5):
    """Folha de duas metades que sai de `base` na direcao `a`."""
    p.fronde(mat, base, math.degrees(a), comp, larg, ergue=sobe, cai=0.55, n=4, vinco=0.35)

with k.peca("erva_vida") as p:  # papoulas rubras de cinco petalas
    p.leve = True
    for i, (x, y, h, r) in enumerate(((0, 0, 0.5, 0.13), (0.17, 0.08, 0.38, 0.1), (-0.15, 0.12, 0.34, 0.1), (0.03, -0.18, 0.3, 0.09))):
        p.capsula("folha", (x * 0.4, y * 0.4, 0), (x, y, h), 0.016, seg=5)
        for j in range(5):
            t = j * 1.2566 + i
            p.esfera("vermelho", (x + math.cos(t) * r * 0.72, y + math.sin(t) * r * 0.72, h + 0.025), (r * 0.62, r * 0.62, r * 0.3), rot=(math.sin(t) * 28, -math.cos(t) * 28, 0), seg=7)
        p.esfera("preto", (x, y, h + 0.04), (r * 0.34, r * 0.34, r * 0.3), seg=7)
        for j in range(3 if i < 2 else 0):
            t = j * 2.094 + 0.5
            p.pedra("amarelo", (x + math.cos(t) * r * 0.32, y + math.sin(t) * r * 0.32, h + 0.075), 0.017, div=1, ruido=0)
    for i in range(6):
        folhinha(p, "folha" if i % 2 else "folha2", (0, 0, 0.02), i * 1.05, 0.3, 0.1, 0.6)
with k.peca("erva_mana") as p:  # campanulas azuis penduradas num arco
    p.leve = True
    for i in range(3):
        a = i * 2.1 + 0.4
        pts = [(0, 0, 0), pol(a, 0.06, 0.26), pol(a, 0.17, 0.46), pol(a, 0.32, 0.45)]
        for q, w in zip(pts, pts[1:]):
            p.capsula("folha", q, w, 0.015, seg=5)
        for j, f in enumerate((0.16, 0.25, 0.33)):
            x, y, _ = pol(a, f); z = 0.4 - j * 0.02
            p.torno("azul", [(0.012, 0.0), (0.045, -0.02), (0.055, -0.075), (0.085, -0.125)], seg=8, pos=(x, y, z))
            p.esfera("brilho", (x, y, z - 0.105), 0.026, seg=6)
    for i in range(5):
        folhinha(p, "pinho", (0, 0, 0.02), i * 1.26 + 0.9, 0.28, 0.07, 0.8)
with k.peca("erva_vento") as p:  # brotos enrolados em caracol
    p.leve = True
    for i in range(4):
        a, h = i * 1.571, 0.4 + (i % 3) * 0.08
        ant = pol(a, 0.02, 0)
        for j in range(1, 10):
            t = j / 9
            g = max(0.0, t - 0.45) / 0.55 * 5.4
            r = 0.1 * (1 - max(0.0, t - 0.45) * 1.15)
            q = pol(a, 0.05 + t * 0.12, min(1, t / 0.45) * h) if t <= 0.45 else (math.cos(a) * (0.104 + 0.1 + math.cos(math.pi - g) * r), math.sin(a) * (0.104 + 0.1 + math.cos(math.pi - g) * r), h + math.sin(math.pi - g) * r)
            p.capsula("verde", ant, q, 0.034 * (1 - t * 0.6), 0.034 * (1 - t * 0.66), seg=4)
            ant = q
        folhinha(p, "folha2", pol(a, 0.03, 0.05), a + 0.6, 0.3, 0.12, 0.9)
with k.peca("erva_gelida") as p:  # laminas congeladas com pontas de cristal
    p.leve = True
    for i in range(9):
        a, h = i * 0.7 + (i % 2) * 0.2, 0.34 + (i % 3) * 0.11
        x, y, _ = pol(a, 0.04 + (i % 3) * 0.05)
        p.placa("gelo", [(-0.02, 0), (0.02, 0), (0.06, h * 0.45), (0, h), (-0.06, h * 0.45)], 0.02, pos=(x, y, 0), rot=(16 + (i % 3) * 9, 0, math.degrees(a) + 90))
    for i in range(4):
        x, y, _ = pol(i * 1.57 + 0.4, 0.13)
        p.cone("brilho", (x, y, 0.1), 0.035, 0.0, 0.2, rot=(math.sin(i) * 16, 14, 0), seg=5)
    p.pedra("neve", (0, 0, 0.0), (0.24, 0.22, 0.07), div=2, ruido=0.08)
with k.peca("cogumelo") as p:  # roxos, com pintas brancas e saia
    p.leve = True
    for x, y, h, r, t in ((0, 0, 0.3, 0.2, 0.05), (0.2, 0.06, 0.18, 0.13, 0.25), (-0.17, 0.1, 0.21, 0.14, -0.2), (0.02, -0.2, 0.13, 0.1, 0.1)):
        p.capsula("tecido2", (x * 0.8, y * 0.8, 0), (x, y, h), r * 0.34, r * 0.24, seg=8)
        p.torno("tecido2", [(r * 0.26, h * 0.72), (r * 0.44, h * 0.62), (r * 0.42, h * 0.6), (r * 0.24, h * 0.68)], seg=9, pos=(x, y, 0))
        p.torno("roxo", [(0.0, h - r * 0.12), (r * 0.7, h - r * 0.16), (r * 1.02, h - r * 0.02), (r * 0.94, h + r * 0.34), (r * 0.58, h + r * 0.66), (0, h + r * 0.8)], seg=14, pos=(x, y, 0), rot=(t * 30, t * 40, 0))
        for i in range(6):
            a = i * 1.05 + r * 9
            q, z = (r * 0.8, h + r * 0.46) if i % 2 else (r * 0.42, h + r * 0.72)
            p.esfera("neve", (x + math.cos(a) * q, y + math.sin(a) * q, z), (r * 0.15, r * 0.15, r * 0.08), seg=6)
with k.peca("erva_fogo") as p:  # lirio de brasa: petalas em chama e caule carbonizado
    p.leve = True
    for x, y, h, r in ((0, 0, 0.42, 0.15), (0.18, 0.1, 0.27, 0.11), (-0.14, -0.13, 0.24, 0.1)):
        p.capsula("preto", (x * 0.4, y * 0.4, 0), (x, y, h), 0.024, 0.018, seg=6)
        for j in range(6):
            a = j * 1.047 + h
            p.capsula("fogo" if j % 2 else "vermelho", (x, y, h), (x + math.cos(a) * r * 0.75, y + math.sin(a) * r * 0.75, h + r * 1.15), r * 0.3, 0.008, seg=6)
        p.capsula("fogo", (x, y, h + 0.02), (x, y, h + r * 1.5), r * 0.28, 0.006, seg=7)
    for i in range(5):
        p.pedra("preto", pol(i * 1.26, 0.16, 0.02), (0.07, 0.06, 0.045), div=1)
with k.peca("raiz_tita") as p:  # raiz grossa que da a volta para fora da terra
    p.leve = True
    p.pedra("terra", (0, 0, 0.0), (0.42, 0.34, 0.11), div=2, ruido=0.08)
    pts = [(-0.34, 0.02, 0.0), (-0.25, 0.0, 0.2), (-0.06, -0.03, 0.31), (0.13, 0.0, 0.25), (0.27, 0.04, 0.05)]
    for i, (q, w) in enumerate(zip(pts, pts[1:])):
        p.capsula("tronco", q, w, 0.105 - i * 0.012, 0.1 - i * 0.012, seg=9)
    for i in range(9):  # nos e radiculas
        q = pts[1 + i % 3]; a = i * 2.2
        p.capsula("madeira", q, (q[0] + math.cos(a) * 0.16, q[1] + math.sin(a) * 0.18, q[2] + 0.05 - (i % 3) * 0.05), 0.026, 0.006, seg=5)
    p.torno("tecido2", [(0.0, 0), (0.09, 0.0), (0.085, 0.02), (0, 0.022)], seg=10, pos=(-0.06, -0.12, 0.31), rot=(75, 0, 0))
    for i in range(4):
        folhinha(p, "folha2", (0.02, 0.0, 0.34), i * 1.57 + 0.3, 0.2, 0.09, 1.0)
with k.peca("minerio") as p:  # rocha escura rachada, com veios dourados e pepitas
    p.leve = True
    p.angulo = 0.3
    for x, y, z, r, a in ((0, 0, 0.26, 0.5, 0.42), (0.42, 0.14, 0.14, 0.28, 0.24), (-0.4, -0.16, 0.15, 0.3, 0.26)):
        p.pedra("pedra2", (x, y, z), (r, r * 0.92, a), div=2, ruido=0.12)
    for i in range(9):
        a = i * 0.72
        z = 0.2 + 0.15 * (i % 3)
        r = 0.5 - z * 0.42
        p.pedra("ouro" if i % 3 else "metal", (math.cos(a) * r, math.sin(a) * r * 0.92, z + 0.06), (0.1, 0.09, 0.075), div=1, ruido=0.16)
    for i in range(3):
        p.capsula("ouro", (-0.3 + i * 0.22, -0.3 + i * 0.05, 0.42), (-0.12 + i * 0.2, -0.12 + i * 0.1, 0.6), 0.03, 0.014, seg=5)
with k.peca("pedra") as p:  # lajes claras empilhadas, com musgo
    p.leve = True
    p.angulo = 0.3
    for i, (x, y, z, r, a, g) in enumerate(((0, 0, 0.16, 0.5, 0.2, 0), (0.06, -0.03, 0.42, 0.38, 0.17, 25), (-0.05, 0.05, 0.62, 0.25, 0.13, 50), (0.46, 0.2, 0.1, 0.22, 0.13, 10), (-0.44, -0.2, 0.1, 0.24, 0.14, 70))):
        p.pedra("pedra", (x, y, z), (r, r * 0.8, a), rot=(i * 3, -i * 4, g), div=2, ruido=0.08)
    p.pedra("folha2", (-0.08, 0.02, 0.73), (0.17, 0.13, 0.04), div=1, ruido=0.1)
    p.pedra("folha", (0.3, -0.18, 0.34), (0.14, 0.1, 0.04), div=1, ruido=0.1)
with k.peca("madeira") as p:  # tronco caido, cepo e lascas
    p.leve = True
    p.capsula("tronco", (-0.62, 0.1, 0.19), (0.5, -0.08, 0.2), 0.19, 0.17, seg=12)
    for s, x, y in ((-1, -0.66, 0.107), (1, 0.54, -0.087)):
        p.cone("palha", (x - s * 0.06, y, 0.195), 0.165, 0.165, 0.27, rot=(0, 90, -9), seg=12)
        p.cone("madeira2", (x - s * 0.055, y, 0.195), 0.095, 0.095, 0.275, rot=(0, 90, -9), seg=10)
        p.cone("tronco", (x - s * 0.05, y, 0.195), 0.045, 0.045, 0.28, rot=(0, 90, -9), seg=8)
    p.capsula("tronco", (-0.1, 0.05, 0.32), (0.05, 0.22, 0.55), 0.055, 0.035, seg=7)
    p.cone("tronco", (0.36, 0.5, 0.14), 0.22, 0.18, 0.3, seg=11, ruido=0.012)
    p.cone("palha", (0.36, 0.5, 0.3), 0.165, 0.165, 0.03, seg=11)
    p.cone("madeira2", (0.36, 0.5, 0.31), 0.09, 0.09, 0.03, seg=9)
    for i in range(6):
        p.caixa("palha", (-0.35 + i * 0.16, -0.34 - (i % 3) * 0.06, 0.02), (0.11, 0.05, 0.025), rot=(0, 8, i * 47), bisel=0.006)
with k.peca("cristal") as p:  # ramo de cristais num berco de pedra
    p.leve = True
    p.angulo = 0.2
    p.pedra("pedra2", (0, 0, 0.05), (0.4, 0.36, 0.14), div=2, ruido=0.1)
    for i, (a, r, h, g, inc) in enumerate(((0, 0.0, 0.8, 0.13, 0), (0.5, 0.17, 0.55, 0.1, 22), (2.0, 0.18, 0.46, 0.09, 26), (3.4, 0.17, 0.6, 0.1, 20), (4.7, 0.19, 0.4, 0.085, 30), (5.6, 0.24, 0.28, 0.07, 38))):
        c = R(inc); d = (math.cos(a) * math.sin(c), math.sin(a) * math.sin(c), math.cos(c)); x, y, _ = pol(a, r)
        rot = (0, inc, math.degrees(a))
        m = "brilho" if i in (1, 4) else "gelo"
        p.cone(m, (x + d[0] * h * 0.36, y + d[1] * h * 0.36, 0.06 + d[2] * h * 0.36), g * 0.8, g, h * 0.72, rot=rot, seg=6)
        p.cone(m, (x + d[0] * h * 0.85, y + d[1] * h * 0.85, 0.06 + d[2] * h * 0.85), g, 0.0, h * 0.26, rot=rot, seg=6)

# ---------------------------------------------------------------- ferramentas de coleta: punho na origem, ponta para +Z, lado que bate para +X
def cabo_f(p, a, b, r=0.021):
    p.capsula("madeira", (0, 0, a), (0, 0, b), r, r * 0.92, seg=8)
with k.peca("ferr_picareta") as p:
    cabo_f(p, -0.2, 0.56, 0.023)
    p.cone("metal", (0, 0, 0.54), 0.045, 0.045, 0.1, seg=8)
    ant = None
    for i in range(-5, 6):
        t = i / 5; q = (t * 0.32, 0, 0.56 - 0.13 * t * t)
        if ant:
            p.capsula("metal", ant, q, 0.034 * (1.12 - abs(t - 0.1)), 0.034 * (1.12 - abs(t)), seg=6)
        ant = q
with k.peca("ferr_machadinha") as p:
    cabo_f(p, -0.14, 0.42)
    p.caixa("metal", (0.02, 0, 0.36), (0.1, 0.05, 0.1), bisel=0.012)
    p.placa("metal", [(0.04, 0.32), (0.13, 0.27), (0.2, 0.25), (0.215, 0.36), (0.2, 0.47), (0.13, 0.45), (0.04, 0.4)], 0.024)
with k.peca("ferr_foice") as p:
    cabo_f(p, -0.1, 0.12, 0.02)
    p.cone("ouro", (0, 0, 0.12), 0.026, 0.026, 0.04, seg=8)
    pts = [(0.0, 0.14), (-0.07, 0.24), (-0.06, 0.36), (0.04, 0.45), (0.17, 0.46), (0.28, 0.38), (0.17, 0.41), (0.06, 0.39), (0.0, 0.32), (-0.02, 0.24), (0.025, 0.14)]
    p.placa("metal", pts, 0.016)
with k.peca("ferr_faca") as p:
    cabo_f(p, -0.06, 0.06, 0.019)
    p.placa("metal", [(-0.018, 0.07), (0.022, 0.07), (0.03, 0.2), (0.012, 0.28), (-0.018, 0.24)], 0.014)
with k.peca("ferr_pa") as p:
    cabo_f(p, -0.3, 0.4, 0.021)
    p.capsula("madeira2", (-0.07, 0, -0.31), (0.07, 0, -0.31), 0.02, seg=6)
    p.placa("metal", [(-0.1, 0.38), (0.1, 0.38), (0.105, 0.56), (0.06, 0.67), (0, 0.71), (-0.06, 0.67), (-0.105, 0.56)], 0.022)
with k.peca("ferr_pinca") as p:
    for s in (1, -1):
        p.capsula("metal", (0.03 * s, 0, -0.08), (-0.012 * s, 0, 0.16), 0.012, seg=6)
        p.capsula("metal", (-0.012 * s, 0, 0.16), (0.05 * s, 0, 0.3), 0.012, seg=6)
        p.capsula("metal", (0.05 * s, 0, 0.3), (0.006 * s, 0, 0.42), 0.012, 0.008, seg=6)
    p.esfera("ouro", (0, 0, 0.15), 0.02, seg=7)
with k.peca("ferr_cesta") as p:
    p.torno("palha", [(0.0, -0.1), (0.1, -0.1), (0.14, 0.02), (0.15, 0.04), (0.125, 0.03), (0.09, -0.08), (0, -0.085)], seg=14)
    for i in range(3):
        p.torno("madeira", [(0.112 + i * 0.013, -0.075 + i * 0.04), (0.122 + i * 0.013, -0.065 + i * 0.04), (0.112 + i * 0.013, -0.055 + i * 0.04)], seg=14)
    ant = None
    for i in range(9):
        a = math.pi * i / 8; q = (math.cos(a) * 0.14, 0, 0.03 + math.sin(a) * 0.17)
        if ant:
            p.capsula("madeira2", ant, q, 0.012, seg=5)
        ant = q

# ---------------------------------------------------------------- construcoes
def telhado(p, larg, prof, z, alt, mat="telhado", beiral=0.35, esp=0.14):
    inc = math.degrees(math.atan2(alt, larg / 2 + beiral))
    comp = math.hypot(alt, larg / 2 + beiral)
    for s in (1, -1):
        p.caixa(mat, (s * (larg / 2 + beiral) / 2, 0, z + alt / 2), (comp + 0.1, prof + beiral * 2, esp), rot=(0, s * inc, 0), bisel=0.03)
        for i in range(1, 4):  # fileiras de telhas
            f = i / 4
            p.caixa(mat, (s * (larg / 2 + beiral) * f, 0, z + alt * (1 - f) + 0.1), (0.09, prof + beiral * 2 + 0.04, 0.07), rot=(0, s * inc, 0), bisel=0.02)
    p.capsula("madeira2", (0, -prof / 2 - beiral, z + alt + 0.06), (0, prof / 2 + beiral, z + alt + 0.06), 0.1, seg=6)
    for y in (-1, 1):
        p.placa("parede", [(-larg / 2, 0), (larg / 2, 0), (0, alt * larg / (larg + 2 * beiral))], 0.12, pos=(0, y * (prof / 2 - 0.06), z))

def janela(p, x, y, z, rot=0, w=0.8, h=0.8):
    c, s = math.cos(R(rot)), math.sin(R(rot))
    def q(dx, dy):
        return (x + dx * c - dy * s, y + dx * s + dy * c, z)
    p.caixa("vidro", q(0, -0.02), (w, 0.08, h), rot=(0, 0, rot), bisel=0)
    p.caixa("madeira2", q(0, -0.05), (0.07, 0.08, h), rot=(0, 0, rot), bisel=0)
    p.caixa("madeira2", q(0, -0.05), (w, 0.08, 0.07), rot=(0, 0, rot), bisel=0)
    for dz in (-h / 2, h / 2):
        a = q(0, -0.05)
        p.caixa("madeira", (a[0], a[1], z + dz), (w + 0.2, 0.14, 0.1), rot=(0, 0, rot), bisel=0.02)
    for dx in (-w / 2, w / 2):
        p.caixa("madeira", q(dx, -0.05), (0.1, 0.12, h), rot=(0, 0, rot), bisel=0.02)

def porta(p, x, y, w=1.1, h=2.1):
    p.caixa("madeira", (x, y - 0.03, h / 2), (w, 0.12, h), bisel=0.03)
    for i in range(1, 4):
        p.caixa("madeira2", (x - w / 2 + w * i / 4, y - 0.1, h / 2), (0.03, 0.03, h - 0.1), bisel=0)
    p.caixa("madeira2", (x, y - 0.04, h + 0.08), (w + 0.4, 0.2, 0.18), bisel=0.03)
    for s in (1, -1):
        p.caixa("madeira2", (x + s * (w / 2 + 0.1), y - 0.04, h / 2), (0.18, 0.18, h), bisel=0.03)
    p.esfera("ouro", (x + w * 0.33, y - 0.13, h * 0.48), 0.055, seg=8)

def paredes(p, larg, prof, alt, mat="parede"):
    p.caixa("pedra", (0, 0, -0.4), (larg + 0.3, prof + 0.3, 1.3), bisel=0.06)
    p.caixa(mat, (0, 0, alt / 2), (larg, prof, alt), bisel=0)
    for x in (-1, 1):
        for y in (-1, 1):
            p.caixa("madeira2", (x * larg / 2, y * prof / 2, alt / 2), (0.24, 0.24, alt), bisel=0.03)
    for y in (-1, 1):
        p.caixa("madeira2", (0, y * prof / 2, alt - 0.1), (larg, 0.2, 0.2), bisel=0.03)
    for x in (-1, 1):
        p.caixa("madeira2", (x * larg / 2, 0, alt - 0.1), (0.2, prof, 0.2), bisel=0.03)

with k.peca("casa") as p:
    paredes(p, 5.6, 4.6, 2.8)
    telhado(p, 5.6, 4.6, 2.75, 2.1)
    porta(p, 0, -2.3)
    janela(p, -1.8, -2.3, 1.5); janela(p, 1.8, -2.3, 1.5)
    janela(p, 2.8, 0, 1.5, 90, 1.0); janela(p, -2.8, 0, 1.5, -90, 1.0)
    p.caixa("pedra", (1.7, 1.1, 4.4), (0.75, 0.75, 2.4), bisel=0.05)
    p.caixa("pedra2", (1.7, 1.1, 5.6), (0.95, 0.95, 0.22), bisel=0.05)
    p.caixa("pedra", (0, -2.85, 0.02), (1.8, 0.9, 0.2), bisel=0.05)
    p.caixa("madeira", (-1.8, -2.55, 0.92), (1.1, 0.3, 0.24), bisel=0.03)
    for i in range(4):
        p.pedra(("vermelho", "amarelo", "rosa", "azul")[i], (-2.2 + i * 0.27, -2.56, 1.1), 0.12, div=1)

with k.peca("guilda") as p:
    paredes(p, 11, 8, 4.2)
    telhado(p, 11, 8, 4.15, 3.4, beiral=0.5, esp=0.2)
    porta(p, -0.72, -4.0, 1.4, 2.8); porta(p, 0.72, -4.0, 1.4, 2.8)
    for x in (-3.6, 3.6):
        janela(p, x, -4.0, 2.1, 0, 1.3, 1.5)
        p.placa("tecido", [(-0.5, 0), (0.5, 0), (0.5, -1.7), (0, -2.1), (-0.5, -1.7)], 0.05, pos=(x * 0.62, -4.2, 4.0))
        p.pedra("ouro", (x * 0.62, -4.25, 3.1), (0.24, 0.04, 0.24), div=1, ruido=0)
    for x in (-5.9, 5.9):
        p.cone("pedra", (x, -3.6, 2.7), 1.25, 1.15, 6.4, seg=12)
        p.cone("pedra2", (x, -3.6, 5.95), 1.4, 1.4, 0.35, seg=12)
        p.cone("telhado", (x, -3.6, 7.5), 1.65, 0.0, 2.8, seg=12)
        p.caixa("vidro", (x, -4.78, 3.9), (0.4, 0.12, 0.9), bisel=0)
        p.capsula("madeira2", (x, -3.6, 8.8), (x, -3.6, 10.2), 0.04, seg=5)
        p.placa("tecido", [(0, 0), (1.1, -0.3), (0, -0.65)], 0.03, pos=(x, -3.6, 10.15))
    p.caixa("pedra", (0, -4.9, 0.02), (4.4, 1.7, 0.2), bisel=0.06)
    p.caixa("pedra", (0, -5.3, -0.12), (5.2, 2.0, 0.2), bisel=0.06)

def barraca_loja(nome, cor, extras):
    with k.peca(nome) as p:
        p.caixa("madeira", (0, -0.9, 0.5), (3.0, 0.7, 1.0), bisel=0.04)
        p.caixa("madeira2", (0, -0.9, 1.03), (3.2, 0.9, 0.1), bisel=0.03)
        for x in (-1.5, 1.5):
            for y, h in ((-1.2, 2.5), (0.9, 2.9)):
                p.capsula("madeira2", (x, y, 0), (x, y, h), 0.075, seg=7)
        for i in range(6):
            p.caixa(cor if i % 2 else "tecido2", (-1.5 + i * 0.6, -0.2, 2.72), (0.6, 2.7, 0.07), rot=(11, 0, 0), bisel=0)
            p.caixa(cor if i % 2 else "tecido2", (-1.5 + i * 0.6, -1.54, 2.32), (0.6, 0.05, 0.3), bisel=0)
        extras(p)

def frascos(p):
    for i, c in enumerate(("vermelho", "azul", "verde", "roxo", "amarelo")):
        p.esfera(c, (-1.1 + i * 0.5, -0.95, 1.2), 0.13, seg=8)
        p.cone("tecido2", (-1.1 + i * 0.5, -0.95, 1.36), 0.05, 0.06, 0.12, seg=7)
def ferro(p):
    p.caixa("metal", (0.95, -0.95, 1.2), (0.7, 0.3, 0.2), bisel=0.05)
    p.cone("metal", (1.4, -0.95, 1.22), 0.1, 0.0, 0.3, rot=(0, 90, 0), seg=7)
    for i in range(3):
        p.placa("metal", [(-0.05, 0), (0.05, 0), (0.04, 0.8), (0, 0.92), (-0.04, 0.8)], 0.03, pos=(-1.0 + i * 0.4, -0.5, 1.1), rot=(-12, 0, 0))
        p.caixa("ouro", (-1.0 + i * 0.4, -0.5, 1.12), (0.24, 0.06, 0.05), bisel=0.01)
    p.cone("pedra", (2.3, 0.2, 0.45), 0.75, 0.6, 0.9, seg=10)
    p.cone("fogo", (2.3, 0.2, 0.92), 0.48, 0.48, 0.06, seg=10)
def sacos(p):
    for x, c in ((-1.0, "vermelho"), (-0.45, "amarelo"), (0.1, "folha")):
        p.caixa("madeira", (x, -0.95, 1.16), (0.46, 0.5, 0.18), bisel=0.02)
        for i in range(5):
            p.esfera(c, (x - 0.13 + (i % 3) * 0.13, -1.02 + (i // 3) * 0.16, 1.28), 0.08, seg=6)
    p.pedra("tecido2", (1.0, -0.95, 1.25), (0.26, 0.22, 0.22), div=2, ruido=0.05)
barraca_loja("loja_alquimia", "roxo", frascos)
barraca_loja("loja_ferreiro", "preto", ferro)
barraca_loja("loja_mercador", "tecido", sacos)

with k.peca("poco") as p:
    p.torno("pedra", [(0.95, 0), (1.0, 0.8), (0.78, 0.84), (0.75, 0.3)], seg=14)
    p.cone("azul", (0, 0, 0.4), 0.76, 0.76, 0.04, seg=14)
    p.capsula("madeira2", (0.9, 0, 0.6), (0.9, 0, 2.2), 0.075, seg=7, esp=True)
    for s in (1, -1):
        p.caixa("telhado", (0, s * 0.46, 2.4), (2.3, 1.1, 0.09), rot=(s * -35, 0, 0), bisel=0.02)
    p.capsula("madeira", (-0.9, 0, 1.75), (0.9, 0, 1.75), 0.06, seg=7)
with k.peca("cerca") as p:
    for x in (-1, 0, 1):
        p.caixa("madeira", (x, 0, 0.45), (0.13, 0.13, 1.05), bisel=0.03)
    for z in (0.35, 0.72):
        p.caixa("madeira", (0, -0.03, z), (2.15, 0.07, 0.13), bisel=0.02)
# ---------------------------------------------------------------- enfeites da vila e da mata
def florzinhas(p, pontos, cores, h0, h1, r=0.05):
    for i, (x, y) in enumerate(pontos):
        h, c = h0 + (h1 - h0) * ((i * 7) % 5) / 4, cores[i % len(cores)]
        p.capsula("folha", (x, y, 0.1), (x + 0.015 * (i % 3 - 1), y, h), 0.011, seg=4)
        for q in range(5):
            t = 2 * math.pi * q / 5 + i
            p.esfera(c, (x + r * math.cos(t), y + r * math.sin(t), h + 0.01), (r * 0.72, r * 0.72, r * 0.36), seg=6)
        p.esfera("amarelo" if c != "amarelo" else "tronco", (x, y, h + 0.03), r * 0.5, seg=6)
with k.peca("canteiro") as p:
    p.caixa("madeira", (0, 0, 0.16), (1.7, 0.56, 0.32), bisel=0.04)
    p.caixa("terra", (0, 0, 0.29), (1.54, 0.42, 0.1), bisel=0.02)
    for x in (-0.6, -0.2, 0.2, 0.6):
        p.esfera("folha2", (x, 0.02, 0.36), (0.22, 0.2, 0.13), seg=8)
    florzinhas(p, [(-0.7 + i * 0.2, 0.1 * (1 if i % 2 else -1)) for i in range(8)], ("rosa", "amarelo", "tecido2", "roxo"), 0.5, 0.64, 0.055)
with k.peca("vaso") as p:
    p.torno("telhado", [(0.0, 0.0), (0.15, 0.0), (0.21, 0.2), (0.2, 0.32), (0.235, 0.34), (0.235, 0.39), (0.18, 0.39), (0.17, 0.34), (0, 0.34)], seg=12)
    p.esfera("folha", (0, 0, 0.46), (0.23, 0.23, 0.17), seg=8)
    florzinhas(p, [(0.12 * math.cos(i * 1.256), 0.12 * math.sin(i * 1.256)) for i in range(5)], ("rosa", "tecido2", "vermelho"), 0.6, 0.7, 0.05)
with k.peca("banco") as p:
    for y in (-0.13, 0.05, 0.23):
        p.caixa("madeira", (0, y - 0.05, 0.42), (1.5, 0.15, 0.06), bisel=0.02)
    for z in (0.62, 0.8):
        p.caixa("madeira", (0, 0.27, z), (1.5, 0.05, 0.13), rot=(-10, 0, 0), bisel=0.02)
    for x in (-0.6, 0.6):
        p.caixa("madeira2", (x, 0, 0.2), (0.09, 0.42, 0.4), bisel=0.02)
        p.caixa("madeira2", (x, 0.25, 0.6), (0.08, 0.07, 0.62), rot=(-10, 0, 0), bisel=0.02)
with k.peca("barril") as p:
    p.torno("madeira", [(0, 0), (0.24, 0), (0.3, 0.18), (0.32, 0.38), (0.3, 0.58), (0.24, 0.76), (0.215, 0.76), (0.215, 0.72), (0, 0.72)], seg=14)
    for z, r in ((0.13, 0.292), (0.38, 0.328), (0.63, 0.292)):
        p.torno("metal", [(r - 0.02, z - 0.03), (r + 0.006, z - 0.03), (r + 0.006, z + 0.03), (r - 0.02, z + 0.03)], seg=14)
with k.peca("caixotes") as p:
    for x, y, z, l, r in ((0, 0, 0.3, 0.6, 8), (0.68, 0.06, 0.25, 0.5, -14), (0.2, 0.02, 0.82, 0.44, 30)):
        p.caixa("madeira", (x, y, z), (l * 0.92, l * 0.92, l * 0.92), rot=(0, 0, r), bisel=0.015)
        for a in (0, 90):
            for d in (-1, 1):
                t = R(r + a)
                ox, oy = d * l * 0.46 * -math.sin(t), d * l * 0.46 * math.cos(t)
                for zz in (-0.42, 0.42):
                    p.caixa("madeira2", (x + ox, y + oy, z + zz * l), (l, 0.04, l * 0.15), rot=(0, 0, r + a), bisel=0.01)
    for i, c in enumerate(("vermelho", "vermelho", "folha2", "vermelho", "amarelo")):
        p.esfera(c, (0.68 + 0.12 * math.cos(i * 1.3), 0.06 + 0.12 * math.sin(i * 1.3), 0.53), 0.085, seg=8)
with k.peca("lenha") as p:
    for linha, n in ((0, 4), (1, 3), (2, 2)):
        for i in range(n):
            x, z = (i - (n - 1) / 2) * 0.27, 0.14 + linha * 0.235
            p.cone("tronco", (x, 0, z), 0.13, 0.13, 0.95, rot=(90, 0, 0), seg=8)
            for y in (-0.48, 0.48):
                p.cone("tecido2", (x, y, z), 0.105, 0.105, 0.02, rot=(90, 0, 0), seg=8)
with k.peca("feno") as p:
    p.cone("palha", (0, 0, 0.55), 0.55, 0.55, 0.95, rot=(0, 90, 0), seg=16)
    for x in (-0.25, 0.25):
        p.torno("madeira2", [(0.55, x - 0.02), (0.565, x - 0.02), (0.565, x + 0.02), (0.55, x + 0.02)], seg=16, pos=(0, 0, 0.55), rot=(0, 90, 0))
with k.peca("varal") as p:  # 10 m de bandeirinhas, de um poste a outro
    n, cores = 24, ("vermelho", "amarelo", "azul", "tecido2", "verde", "rosa")
    f = lambda i: (-5 + 10 * i / n, 0, 2.45 - 0.62 * (1 - (2 * i / n - 1) ** 2))
    for i in range(n):
        p.capsula("madeira2", f(i), f(i + 1), 0.012, seg=4)
        x, _, z = f(i + 0.5)
        p.placa(cores[i % 6], [(-0.15, 0), (0.15, 0), (0.15, -0.3), (0, -0.2), (-0.15, -0.3)], 0.012, pos=(x, 0, z - 0.01))
with k.peca("samambaia") as p:
    p.angulo = 3
    for i in range(9):
        a, cai = i * 40 + (i % 2) * 12, 38 + (i % 3) * 14
        for q in range(7):
            t = q / 7
            r, z, w = 0.06 + 0.62 * t, 0.12 + math.sin(t * 2.6) * (0.42 - 0.1 * (i % 3)), 0.26 * (1 - t) ** 0.7 + 0.03
            for lado in (-1, 1):
                p.placa("folha", [(0, -0.05), (lado * w * 0.6, -0.03), (lado * w, 0.05), (0, 0.06)], 0.004, pos=(r * math.cos(R(a)), r * math.sin(R(a)), z), rot=(90 - cai * t, 0, a - 90))
with k.peca("cogumelao") as p:
    for x, y, h, r, c in ((0, 0, 0.62, 0.42, "vermelho"), (0.42, 0.18, 0.36, 0.25, "vermelho"), (-0.3, 0.28, 0.24, 0.17, "amarelo")):
        p.capsula("tecido2", (x, y, 0), (x + 0.03, y, h), r * 0.3, r * 0.22, seg=8)
        p.torno(c, [(a, b * r) for a, b in ((0, 0.62), (0.4, 0.52), (0.8, 0.28), (1.0, 0.0), (0.9, -0.06), (0.3, 0.02), (0, 0.04))][::-1], seg=14, esc=(r, r), pos=(x + 0.03, y, h - r * 0.05))
        for i in range(6):
            t, d = i * 1.1 + x, 0.35 + 0.4 * (i % 2)
            p.esfera("neve", (x + 0.03 + r * d * math.cos(t), y + r * d * math.sin(t), h + r * (0.55 - 0.5 * d * d)), (r * 0.13, r * 0.13, r * 0.07), seg=6)
with k.peca("tronco_caido") as p:
    p.cone("tronco", (0, 0, 0.26), 0.32, 0.25, 2.3, rot=(0, 90, 6), seg=10, ruido=0.02)
    p.cone("tecido2", (-1.15, -0.12, 0.26), 0.25, 0.25, 0.03, rot=(0, 90, 6), seg=10)
    p.capsula("tronco", (0.2, 0.05, 0.4), (0.5, 0.35, 0.85), 0.08, 0.05, seg=6)
    for x, y, r in ((-0.6, -0.05, 0.3), (0.1, 0.05, 0.36), (0.75, 0.1, 0.26)):
        p.esfera("folha2", (x, y, 0.47), (r, 0.2, 0.09), seg=8)
    for i in range(4):
        p.esfera("tecido2", (-0.3 + i * 0.16, -0.27, 0.3 + 0.05 * (i % 2)), (0.09, 0.07, 0.025), seg=8)
with k.peca("nenufar") as p:
    for x, y, r, g in ((0, 0, 0.42, 20), (0.7, 0.25, 0.3, 140), (0.25, -0.62, 0.34, 250), (-0.62, 0.35, 0.26, 80)):
        p.placa("folha2", [(r * math.cos(R(a + g)), r * math.sin(R(a + g))) for a in range(0, 331, 22)] + [(0, 0)], 0.015, pos=(x, y, 0.012), rot=(90, 0, 0))
    for q in range(12):
        t, d, h = q * 60 + (30 if q > 5 else 0), 0.12 if q < 6 else 0.07, 0.07 if q < 6 else 0.12
        p.esfera("rosa" if q < 6 else "tecido2", (d * math.cos(R(t)), d * math.sin(R(t)), h), (0.09, 0.045, 0.028), rot=(0, -38 if q < 6 else -62, t), seg=6)
    p.esfera("amarelo", (0, 0, 0.09), 0.045, seg=6)
with k.peca("junco") as p:
    p.angulo = 3
    for i in range(13):
        t, r = i * 2.4, 0.05 + 0.06 * (i % 5)
        h, x, y = 0.9 + 0.14 * (i % 4), r * math.cos(t), r * math.sin(t)
        if i % 3 == 0:
            p.capsula("folha2", (x, y, 0), (x * 1.5, y * 1.5, h + 0.2), 0.013, seg=4)
            p.capsula("tronco", (x * 1.45, y * 1.45, h), (x * 1.5, y * 1.5, h + 0.2), 0.035, seg=6)
        else:
            p.placa("folha", [(-0.022, 0), (0.022, 0), (0.018, h * 0.6), (0.03, h)], 0.004, pos=(x, y, 0), rot=(8 + 4 * (i % 3), 0, i * 137))
with k.peca("podio") as p:
    for x, h, w in ((0, 0.78, 1.3), (-1.25, 0.5, 1.24), (1.25, 0.32, 1.24)):
        p.caixa("pedra", (x, 0, h / 2), (w, 1.3, h), bisel=0.05)
        p.caixa("madeira", (x, 0, h - 0.03), (w - 0.1, 1.2, 0.07), bisel=0.02)
        p.caixa("tecido", (x, -0.655, h * 0.5), (w * 0.5, 0.03, h * 0.62), bisel=0.01)
        for i in range({0.78: 1, 0.5: 2, 0.32: 3}[h]):
            p.esfera("ouro", (x + (i - ({0.78: 1, 0.5: 2, 0.32: 3}[h] - 1) / 2) * 0.17, -0.68, h * 0.5), (0.065, 0.02, 0.065), seg=8)
    for x in (-2.05, 2.05):
        p.capsula("madeira2", (x, 0.35, 0), (x, 0.35, 2.5), 0.05, seg=7)
        p.esfera("ouro", (x, 0.35, 2.56), 0.09, seg=8)
        p.placa("tecido", [(-0.24, 0), (0.24, 0), (0.24, -1.1), (0, -0.88), (-0.24, -1.1)], 0.03, pos=(x, 0.28, 2.35))
        p.esfera("ouro", (x, 0.25, 1.85), (0.11, 0.02, 0.11), seg=10)
with k.peca("girassol") as p:
    for x, y, h in ((0, 0, 1.35), (0.34, 0.12, 1.1), (-0.3, 0.15, 1.2)):
        p.capsula("folha", (x, y, 0), (x, y - 0.04, h), 0.024, 0.018, seg=5)
        for z, s in ((h * 0.35, 1), (h * 0.55, -1)):
            p.esfera("folha", (x + s * 0.13, y, z), (0.14, 0.02, 0.07), rot=(0, s * -25, 0), seg=6)
        for q in range(11):
            t = 2 * math.pi * q / 11
            p.esfera("amarelo", (x + 0.15 * math.cos(t), y - 0.08, h + 0.15 * math.sin(t)), (0.075, 0.016, 0.034), rot=(0, -math.degrees(t), 0), seg=6)
        p.esfera("madeira2", (x, y - 0.085, h), (0.1, 0.045, 0.1), seg=10)
with k.peca("lampiao") as p:
    p.capsula("madeira2", (0, 0, 0), (0, 0, 2.5), 0.07, 0.055, seg=7)
    p.capsula("madeira2", (0, 0, 2.4), (0.5, 0, 2.5), 0.045, seg=6)
    p.caixa("vidro", (0.5, 0, 2.2), (0.2, 0.2, 0.28), bisel=0.02)
    p.cone("preto", (0.5, 0, 2.4), 0.19, 0.04, 0.14, seg=4, rot=(0, 0, 45))
    p.caixa("preto", (0.5, 0, 2.04), (0.24, 0.24, 0.05), bisel=0.01)
with k.peca("fogueira") as p:
    for i in range(8):
        t = 2 * math.pi * i / 8
        p.pedra("pedra", (0.55 * math.cos(t), 0.55 * math.sin(t), 0.08), 0.15, div=1)
    for i in range(4):
        t = math.pi * i / 4
        p.capsula("tronco", (0.4 * math.cos(t), 0.4 * math.sin(t), 0.06), (-0.1 * math.cos(t), -0.1 * math.sin(t), 0.35), 0.07, seg=6)
    p.cone("fogo", (0, 0, 0.45), 0.25, 0.0, 0.75, seg=7)
    p.cone("vidro", (0.02, 0, 0.36), 0.14, 0.0, 0.5, seg=6)
with k.peca("sino") as p:
    p.capsula("madeira2", (1.1, 0, 0), (0.95, 0, 3.0), 0.13, 0.11, seg=8, esp=True)
    p.caixa("madeira", (0, 0, 3.0), (2.7, 0.3, 0.26), bisel=0.05)
    for s in (1, -1):
        p.caixa("telhado", (0, s * 0.4, 3.45), (3.0, 1.0, 0.1), rot=(s * -32, 0, 0), bisel=0.02)
    p.torno("ouro", [(0.62, 1.55), (0.56, 1.66), (0.4, 1.95), (0.34, 2.4), (0.18, 2.62), (0.05, 2.7)], seg=16)
    p.capsula("ouro", (0, 0, 2.65), (0, 0, 2.95), 0.05, seg=6)
    p.esfera("metal", (0, 0, 1.55), 0.13, seg=8)
with k.peca("portal") as p:
    p.angulo = 0.35
    p.torno("pedra", [(1.5, 0), (1.5, 0.2), (1.2, 0.3), (0, 0.3)], seg=16)
    p.pedra("pedra2", (0, 0, 1.2), (0.38, 0.3, 1.15), div=2, ruido=0.08)
    p.pedra("brilho", (0, 0, 2.75), (0.22, 0.22, 0.36), div=1, ruido=0.0)
    p.caixa("brilho", (0, -0.29, 1.3), (0.09, 0.06, 0.75), bisel=0)
    p.caixa("brilho", (0, -0.29, 1.45), (0.34, 0.06, 0.08), bisel=0)
with k.peca("placa") as p:
    p.capsula("madeira2", (0, 0, 0), (0, 0, 1.7), 0.07, seg=6)
    p.placa("madeira", [(-0.75, 0), (0.6, 0), (0.85, 0.2), (0.6, 0.4), (-0.75, 0.4)], 0.09, pos=(0, -0.08, 1.2))
with k.peca("mural") as p:
    p.capsula("madeira2", (0.95, 0, 0), (0.95, 0, 2.2), 0.09, seg=7, esp=True)
    p.caixa("madeira", (0, 0, 1.4), (2.0, 0.12, 1.3), bisel=0.03)
    for s in (1, -1):
        p.caixa("telhado", (0, s * 0.22, 2.3), (2.4, 0.55, 0.08), rot=(s * -30, 0, 0), bisel=0.02)
    for x, z, a in ((-0.6, 1.6, 4), (0.0, 1.45, -5), (0.6, 1.65, 3), (-0.35, 1.05, -3), (0.45, 1.0, 6)):
        p.caixa("tecido2", (x, -0.08, z), (0.42, 0.02, 0.46), rot=(0, a, 0), bisel=0)
        p.esfera("vermelho", (x, -0.1, z + 0.18), 0.03, seg=6)
with k.peca("tenda_goblin") as p:
    p.angulo = 0.4
    p.cone("terra", (0, 0, 1.2), 1.7, 0.18, 2.5, seg=8, ruido=0.05)
    p.placa("preto", [(-0.5, 0), (0.5, 0), (0, 1.5)], 0.1, pos=(0, -1.33, 0.02), rot=(-31, 0, 0))
    for i in range(4):
        t = i * 1.57 + 0.4
        p.capsula("tronco", (0.1 * math.cos(t), 0.1 * math.sin(t), 2.2), (0.4 * math.cos(t), 0.4 * math.sin(t), 2.95), 0.045, 0.03, seg=5)
with k.peca("coluna") as p:
    p.angulo = 0.4
    p.caixa("pedra", (0, 0, 0.18), (1.2, 1.2, 0.4), bisel=0.06)
    p.cone("pedra", (0, 0, 1.6), 0.42, 0.37, 2.6, seg=10, ruido=0.015)
    p.pedra("pedra2", (0, 0, 2.95), (0.45, 0.42, 0.25), div=1, ruido=0.2)
with k.peca("lapide") as p:
    p.placa("pedra", [(-0.35, 0), (0.35, 0), (0.35, 0.75), (0.2, 0.98), (-0.2, 0.98), (-0.35, 0.75)], 0.18)
    p.caixa("pedra2", (0, -0.1, 0.65), (0.07, 0.04, 0.4), bisel=0)
    p.caixa("pedra2", (0, -0.1, 0.72), (0.28, 0.04, 0.07), bisel=0)

# ---------------------------------------------------------------- interior e moveis
# ---------------------------------------------------------------- casas a venda (frente em -Y)
with k.peca("casa_lago") as p:  # cabana de troncos sobre estacas, com varanda e canoa
    for x in (-2.3, 0, 2.3):
        for y in (-3.0, -1.4, 0.3, 1.9):
            p.cone("madeira2", (x, y, 0.0), 0.15, 0.13, 1.3, seg=8)
    p.caixa("madeira", (0, -0.55, 0.55), (5.5, 5.4, 0.16), bisel=0.03)
    for i in range(9):
        p.caixa("madeira2", (0, -3.2 + i * 0.27, 0.64), (5.5, 0.02, 0.02), bisel=0)
    p.caixa("parede", (0, 0.35, 1.75), (4.5, 3.4, 2.3), bisel=0)
    for i in range(7):  # troncos deitados
        z = 0.8 + i * 0.33
        for y in (-1.38, 2.08):
            p.capsula("madeira", (-2.5, y, z), (2.5, y, z), 0.16, seg=8)
        for x in (-2.28, 2.28):
            p.capsula("madeira", (x, -1.6, z + 0.12), (x, 2.3, z + 0.12), 0.15, seg=8)
    p.caixa("madeira2", (0, -1.52, 1.6), (1.3, 0.12, 2.1), bisel=0.03)
    p.caixa("madeira", (0, -1.6, 1.58), (1.0, 0.1, 1.9), bisel=0.03)
    p.esfera("ouro", (0.34, -1.68, 1.55), 0.055, seg=8)
    for x in (-1.5, 1.5):
        janela(p, x, -1.56, 1.85, 0, 0.75, 0.75)
    janela(p, 2.42, 0.4, 1.9, 90, 0.9, 0.8); janela(p, -2.42, 0.4, 1.9, -90, 0.9, 0.8)
    telhado(p, 5.0, 4.0, 2.95, 1.7, beiral=0.45)
    for x in (-2.55, 2.55):  # varanda
        p.capsula("madeira2", (x, -3.1, 0.6), (x, -3.1, 1.55), 0.07, seg=6)
        p.capsula("madeira2", (x, -3.1, 1.5), (x, -1.6, 1.5), 0.05, seg=6)
    for s_ in (-1, 1):
        p.capsula("madeira2", (s_ * 2.55, -3.1, 1.5), (s_ * 0.8, -3.1, 1.5), 0.05, seg=6)
        p.capsula("madeira2", (s_ * 0.8, -3.1, 0.6), (s_ * 0.8, -3.1, 1.55), 0.07, seg=6)
    for i in range(2):
        p.caixa("madeira", (0, -3.42 - i * 0.3, 0.38 - i * 0.2), (1.5, 0.34, 0.1), bisel=0.02)
    p.casco("vermelho", [(3.35, -1.6, 0.36), (3.35, 1.7, 0.36), (2.98, -0.9, 0.2), (3.72, -0.9, 0.2), (2.98, 1.0, 0.2), (3.72, 1.0, 0.2), (3.35, -0.7, 0.62), (3.35, 0.9, 0.62)], bisel=0.04)  # canoa emborcada
    p.capsula("madeira", (2.7, -1.9, 0.7), (2.95, -2.2, 2.3), 0.035, seg=5)
    p.caixa("madeira", (2.97, -2.22, 2.4), (0.2, 0.04, 0.5), rot=(10, 8, 0), bisel=0.02)
with k.peca("casa_arvore") as p:  # um tronco enorme com a casinha la em cima
    p.angulo = 0.6
    p.torno("tronco", [(1.75, 0), (1.35, 0.35), (1.12, 1.0), (1.0, 2.2), (0.92, 3.6), (0.85, 5.2)], seg=14)
    for i in range(7):  # raizes
        a = i * 0.9 + 0.35
        p.capsula("tronco", (math.cos(a) * 1.1, math.sin(a) * 1.1, 0.55), (math.cos(a) * 2.15, math.sin(a) * 2.15, -0.1), 0.34, 0.12, seg=7)
    p.cone("madeira", (0, 0, 3.25), 2.75, 2.75, 0.16, seg=20)
    p.cone("madeira2", (0, 0, 3.12), 2.6, 2.6, 0.12, seg=20)
    for i in range(8):
        a = i * PI2 / 8 + 0.2
        p.capsula("madeira2", (math.cos(a) * 0.95, math.sin(a) * 0.95, 2.0), (math.cos(a) * 2.3, math.sin(a) * 2.3, 3.1), 0.09, seg=6)
    p.caixa("parede", (0, 0.45, 4.35), (3.2, 2.7, 2.1), bisel=0.02)
    for x in (-1.6, 1.6):
        for y in (-0.9, 1.8):
            p.caixa("madeira2", (x, y, 4.35), (0.2, 0.2, 2.1), bisel=0.03)
    p.torno("telhado", [(2.55, 5.25), (1.7, 5.85), (0.95, 6.75), (0.3, 7.6), (0.0, 7.75)], seg=9, pos=(0, 0.45, 0))
    p.torno("telhado", [(2.62, 5.16), (2.62, 5.3), (2.3, 5.42)], seg=9, pos=(0, 0.45, 0))
    p.caixa("madeira", (0, -0.94, 4.2), (0.95, 0.12, 1.75), bisel=0.03)
    p.torno("madeira2", [(0.16, -0.03), (0.23, -0.03), (0.23, 0.03), (0.16, 0.03), (0.16, -0.03)], seg=12, pos=(0, -1.02, 4.6), rot=(90, 0, 0))
    p.esfera("vidro", (0, -0.99, 4.6), (0.16, 0.03, 0.16), seg=10)
    for x in (-1.08, 1.08):
        janela(p, x, -0.93, 4.45, 0, 0.6, 0.65)
    janela(p, 1.62, 0.5, 4.45, 90, 0.8, 0.7); janela(p, -1.62, 0.5, 4.45, -90, 0.8, 0.7)
    for i in range(14):  # guarda-corpo
        a = -math.pi / 2 + (i + 1.2) * (PI2 - 0.75) / 15 + 0.2
        b = -math.pi / 2 + (i + 2.2) * (PI2 - 0.75) / 15 + 0.2
        p.capsula("madeira2", (math.cos(a) * 2.6, math.sin(a) * 2.6, 3.3), (math.cos(a) * 2.6, math.sin(a) * 2.6, 4.05), 0.05, seg=5)
        if i < 13:
            p.capsula("tecido2", (math.cos(a) * 2.6, math.sin(a) * 2.6, 3.98), (math.cos(b) * 2.6, math.sin(b) * 2.6, 3.98), 0.035, seg=5)
    for x in (-0.36, 0.36):  # escada
        p.capsula("madeira2", (x, -3.15, 0), (x, -2.55, 3.5), 0.06, seg=6)
    for i in range(9):
        p.capsula("madeira", (-0.4, -3.1 + i * 0.062, 0.3 + i * 0.36), (0.4, -3.1 + i * 0.062, 0.3 + i * 0.36), 0.045, seg=6)
    for x, y, z, r in ((-1.9, 1.5, 6.6, 1.25), (1.8, 1.7, 6.9, 1.35), (0.0, 2.6, 7.4, 1.4), (-1.2, 1.9, 8.2, 1.1), (1.0, 1.9, 8.4, 1.15), (-2.5, 0.3, 5.9, 0.75), (2.5, 0.6, 6.0, 0.7)):
        p.pedra("folha" if r > 1.12 else "folha2", (x, y, z), (r, r, r * 0.8), div=2, ruido=0.09)
    p.capsula("tronco", (0.4, 1.4, 4.8), (1.7, 1.8, 6.6), 0.3, 0.14, seg=7); p.capsula("tronco", (-0.4, 1.4, 4.8), (-1.6, 1.7, 6.4), 0.28, 0.13, seg=7)
    for x, z in ((-2.0, 2.65), (2.0, 2.6)):  # lampioes pendurados
        p.capsula("tecido2", (x, -1.55, 3.1), (x, -1.55, z + 0.1), 0.02, seg=4)
        p.cone("vidro", (x, -1.55, z - 0.08), 0.12, 0.1, 0.26, seg=8)
        p.cone("madeira2", (x, -1.55, z + 0.09), 0.15, 0.04, 0.1, seg=8)
with k.peca("casa_chale") as p:  # chale em A, com neve ate o chao
    p.caixa("pedra", (0, 0, 0.05), (5.4, 4.9, 0.55), bisel=0.06)
    p.placa("parede", [(-2.55, 0.3), (2.55, 0.3), (0, 5.0)], 4.2, pos=(0, 0.1, 0))
    for s_ in (1, -1):
        inc = math.degrees(math.atan2(5.2, 3.0))
        p.caixa("telhado", (s_ * 1.55, 0.05, 2.75), (6.05, 5.2, 0.2), rot=(0, s_ * inc, 0), bisel=0.03)
        for y in (-2.52, 2.62):
            p.caixa("madeira2", (s_ * 1.55, y, 2.75), (6.15, 0.16, 0.34), rot=(0, s_ * inc, 0), bisel=0.03)
        p.pedra("neve", (s_ * 0.98, 0.0, 4.02), (1.5, 2.45, 0.2), rot=(0, s_ * inc, 0), div=2, ruido=0.07)
        p.pedra("neve", (s_ * 2.55, 0.4, 1.12), (0.75, 1.7, 0.16), rot=(0, s_ * inc, 0), div=2, ruido=0.08)
        p.pedra("neve", (s_ * 3.15, 0.2, 0.1), (0.75, 2.3, 0.4), div=2, ruido=0.08)
    p.capsula("neve", (0, -2.55, 5.38), (0, 2.65, 5.38), 0.2, seg=8)
    p.placa("vidro", [(-0.78, 2.75), (0.78, 2.75), (0, 4.2)], 0.1, pos=(0, -2.02, 0))
    p.caixa("madeira2", (0, -2.1, 2.72), (3.0, 0.16, 0.18), bisel=0.03); p.caixa("madeira2", (0, -2.1, 3.45), (0.09, 0.12, 1.4), bisel=0.02)
    p.caixa("madeira", (0, -2.09, 1.3), (1.1, 0.14, 2.05), bisel=0.03)
    for i in range(1, 4):
        p.caixa("madeira2", (-0.55 + 1.1 * i / 4, -2.18, 1.3), (0.03, 0.03, 1.9), bisel=0)
    p.esfera("ouro", (0.36, -2.2, 1.25), 0.055, seg=8)
    for x in (-1.25, 1.25):
        janela(p, x, -2.06, 1.35, 0, 0.65, 0.75)
    p.caixa("madeira", (0, -2.95, 0.22), (3.6, 1.2, 0.16), bisel=0.03)
    for x in (-1.75, 1.75):
        p.capsula("madeira2", (x, -3.45, 0.2), (x, -3.45, 1.1), 0.07, seg=6)
        p.pedra("neve", (x, -3.45, 1.14), (0.13, 0.13, 0.08), div=1)
    p.caixa("pedra2", (1.35, 1.2, 4.3), (0.75, 0.75, 2.6), bisel=0.05); p.pedra("neve", (1.35, 1.2, 5.65), (0.5, 0.5, 0.14), div=2, ruido=0.05)
    for x, g in ((-2.05, -8), (-1.85, 7)):  # esquis cruzados
        p.caixa("vermelho", (x, -2.62, 1.2), (0.13, 0.04, 2.0), rot=(8, g, 0), bisel=0.02)
    for i in range(9):  # pingentes de gelo
        x = -2.2 + i * 0.55; z = 0.32 + (2.75 - abs(x)) * 1.72
        p.cone("gelo", (x, -2.62, z - 0.2 - (i % 3) * 0.05), 0.0, 0.055, 0.36 + (i % 3) * 0.12, seg=6)
with k.peca("casa_torre") as p:  # torre redonda de pedra escura
    p.angulo = 0.4
    p.torno("pedra2", [(2.75, 0), (2.6, 0.5), (2.3, 1.2), (2.12, 3.0), (2.05, 5.6), (2.35, 6.1), (2.45, 6.2), (2.45, 6.5), (0, 6.5)], seg=18)
    for z in (1.5, 3.2, 4.9):
        for i in range(9):
            a = i * PI2 / 9 + z
            p.caixa("parede", (math.cos(a) * 2.13, math.sin(a) * 2.13, z + (i % 3) * 0.22), (0.16, 0.62, 0.3), rot=(0, 0, math.degrees(a)), bisel=0.04)
    for i in range(10):
        a = i * PI2 / 10
        p.caixa("pedra2", (math.cos(a) * 2.25, math.sin(a) * 2.25, 6.8), (0.42, 0.72, 0.65), rot=(0, 0, math.degrees(a)), bisel=0.05)
    p.cone("telhado", (0.35, 0.45, 8.2), 1.45, 0.0, 2.4, seg=10); p.cone("pedra2", (0.35, 0.45, 6.9), 1.15, 1.15, 0.9, seg=10)
    janela(p, 0.35, -0.72, 6.95, 0, 0.5, 0.45)
    p.caixa("pedra", (0, -2.42, 1.15), (1.75, 0.6, 2.5), bisel=0.06)
    p.caixa("madeira", (0, -2.72, 1.05), (1.15, 0.12, 2.0), bisel=0.03)
    for z in (0.5, 1.5):
        p.caixa("metal", (0, -2.8, z), (1.15, 0.05, 0.12), bisel=0.01)
    p.esfera("ouro", (0.38, -2.83, 1.05), 0.06, seg=8)
    for z, a in ((3.4, -90), (3.4, 0), (3.4, 180), (5.0, -50), (5.0, -130)):
        c, s_ = math.cos(R(a)), math.sin(R(a))
        p.caixa("fogo", (c * 2.1, s_ * 2.1, z), (0.12, 0.42, 0.85), rot=(0, 0, a), bisel=0.02)
        p.caixa("pedra", (c * 2.12, s_ * 2.12, z + 0.5), (0.24, 0.72, 0.16), rot=(0, 0, a), bisel=0.03)
        p.caixa("pedra", (c * 2.12, s_ * 2.12, z - 0.5), (0.24, 0.72, 0.16), rot=(0, 0, a), bisel=0.03)
    for x in (-1.15, 1.15):  # braseiros na porta
        p.cone("metal", (x, -3.05, 0.5), 0.12, 0.24, 1.0, seg=8); p.cone("preto", (x, -3.05, 1.05), 0.26, 0.32, 0.16, seg=10)
        p.pedra("fogo", (x, -3.05, 1.22), (0.2, 0.2, 0.24), div=2, ruido=0.18)
    p.placa("vermelho", [(-0.38, 0), (0.38, 0), (0.38, -1.7), (0, -2.05), (-0.38, -1.7)], 0.05, pos=(0, -2.28, 5.9))
    p.capsula("ouro", (-0.5, -2.3, 5.9), (0.5, -2.3, 5.9), 0.045, seg=6)
    for i in range(7):  # rocha rachada no pe
        a = i * 0.9 + 0.2
        if abs(a - 4.71) > 0.5:
            p.pedra("preto", (math.cos(a) * 2.75, math.sin(a) * 2.75, 0.1), (0.55, 0.45, 0.4), div=1, ruido=0.12)
with k.peca("placa_venda") as p:
    p.capsula("madeira2", (0, 0, 0), (0, 0, 1.7), 0.07, seg=6)
    p.capsula("madeira2", (0, 0, 1.6), (0.95, 0, 1.6), 0.05, seg=6)
    p.caixa("madeira", (0.52, 0, 1.12), (0.86, 0.07, 0.62), bisel=0.03)
    for x in (0.24, 0.8):
        p.capsula("metal", (x, 0, 1.42), (x, 0, 1.58), 0.02, seg=5)
    p.casco("amarelo", [(0.3, -0.05, 1.1), (0.74, -0.05, 1.1), (0.52, -0.05, 1.33), (0.3, -0.07, 1.1), (0.74, -0.07, 1.1), (0.52, -0.07, 1.33)]); p.caixa("tecido2", (0.52, -0.055, 1.0), (0.34, 0.04, 0.22), bisel=0.01); p.caixa("vermelho", (0.52, -0.08, 0.97), (0.1, 0.03, 0.15), bisel=0)
with k.peca("estabulo") as p:  # galpao de tres baias aberto para a frente (-Y), com o letreiro da ferradura
    p.caixa("terra", (0, 0.1, 0.03), (8.2, 4.2, 0.08), bisel=0.02)
    for x in (-3.9, -1.3, 1.3, 3.9):
        for y, h in ((-1.8, 2.75), (1.9, 2.75)):
            p.caixa("madeira2", (x, y, h / 2), (0.22, 0.22, h), bisel=0.03)
        p.caixa("madeira", (x, 0.7, 0.75), (0.1, 2.4, 0.13), bisel=0.02); p.caixa("madeira", (x, 0.7, 1.25), (0.1, 2.4, 0.13), bisel=0.02)
        for s_ in (-1, 1):
            if abs(x + s_ * 0.4) < 4: p.capsula("madeira2", (x, -1.8, 2.2), (x + s_ * 0.5, -1.8, 2.72), 0.06, seg=6)
    for i in range(11):  # fundo de tabuas
        p.caixa("madeira" if i % 3 else "madeira2", (-3.68 + i * 0.736, 1.98, 1.35), (0.7, 0.09, 2.6 + (i % 4) * 0.05), bisel=0.02)
    for s_ in (-1, 1):
        for i in range(5):
            p.caixa("madeira", (s_ * 3.98, -1.45 + i * 0.78, 0.72), (0.08, 0.74, 1.4), bisel=0.02)
    p.caixa("madeira2", (0, -1.8, 2.8), (8.3, 0.2, 0.2), bisel=0.03); p.caixa("madeira2", (0, 1.9, 2.8), (8.3, 0.2, 0.2), bisel=0.03)
    telhado(p, 8.4, 4.2, 2.88, 1.55, beiral=0.5)
    p.placa("madeira", [(-0.85, 0), (0.85, 0), (0.85, 0.8), (0, 1.15), (-0.85, 0.8)], 0.1, pos=(0, -2.5, 2.95))
    p.torno("ouro", [(0.2, -0.05), (0.31, -0.05), (0.31, 0.05), (0.2, 0.05), (0.2, -0.05)], seg=14, arco=100, pos=(0, -2.6, 3.45), rot=(-90, 0, 0))
    for x, y in ((-2.6, 1.35), (2.6, 1.35), (0, 1.35)):  # cocho com feno
        p.caixa("madeira2", (x, y, 0.5), (1.5, 0.5, 0.36), bisel=0.04); p.pedra("palha", (x, y, 0.72), (0.66, 0.22, 0.2), div=2, ruido=0.16)
    for x, y, r in ((3.2, -2.5, 0.42), (3.75, -2.2, 0.34)):  # rolos de feno na frente
        p.cone("palha", (x, y, r), r, r, 0.7, rot=(0, 90, 24), seg=14)
    for x, y, a in ((-2.9, 0.1, 10), (-2.1, -0.6, 60), (0.3, -0.4, 30), (2.5, 0.2, 80), (-0.6, 0.4, 120)):
        p.pedra("palha", (x, y, 0.08), (0.6, 0.35, 0.05), rot=(0, 0, a), div=1, ruido=0.2)
    p.cone("madeira", (-3.45, -2.35, 0.24), 0.2, 0.25, 0.48, seg=12); p.torno("metal", [(0.245, -0.02), (0.262, -0.02), (0.262, 0.02), (0.245, 0.02), (0.245, -0.02)], seg=12, pos=(-3.45, -2.35, 0.36)); p.cone("azul", (-3.45, -2.35, 0.45), 0.21, 0.21, 0.03, seg=12)
    for x in (-1.3, 1.3):
        p.capsula("preto", (x, -2.0, 2.5), (x, -2.12, 2.42), 0.02, seg=5); p.cone("vidro", (x, -2.12, 2.26), 0.1, 0.08, 0.22, seg=8); p.cone("preto", (x, -2.12, 2.4), 0.13, 0.03, 0.08, seg=8)
    p.capsula("tronco", (-3.7, -1.95, 1.7), (-3.35, -1.95, 1.7), 0.03, seg=5)
    p.torno("tecido2", [(0.13, -0.02), (0.17, -0.02), (0.17, 0.02), (0.13, 0.02), (0.13, -0.02)], seg=12, pos=(-3.9, -1.98, 1.55), rot=(90, 0, 0))
# enfeites que so existem dentro de cada casa comprada: ficam na parede do fundo (y = 3.9) e nos cantos
with k.peca("decor_lago") as p:
    for g in (-38, 38):  # remos cruzados
        a = R(g)
        p.capsula("madeira", (-S_(a) * 1.0, 3.84, 2.2 - C_(a) * 0.8), (S_(a) * 1.0, 3.84, 2.2 + C_(a) * 0.8), 0.035, seg=6)
        p.caixa("azul", (S_(a) * 1.15, 3.82, 2.2 + C_(a) * 0.95), (0.2, 0.05, 0.5), rot=(0, g, 0), bisel=0.02)
    p.pedra("metal", (0, 3.76, 2.2), (0.34, 0.1, 0.17), div=2, ruido=0.0); p.casco("metal", [(-0.3, 3.76, 2.2), (-0.55, 3.76, 2.36), (-0.55, 3.76, 2.04), (-0.3, 3.7, 2.2), (-0.55, 3.72, 2.2)]); p.esfera("preto", (0.2, 3.67, 2.24), 0.03, seg=6)
    for i in range(6):  # rede no canto
        p.capsula("tecido2", (4.85, 3.7 - i * 0.42, 2.9), (4.85, 3.5 - i * 0.42, 1.5), 0.012, seg=4); p.capsula("tecido2", (4.85, 3.8, 2.85 - i * 0.26), (4.85, 1.4, 2.75 - i * 0.26), 0.012, seg=4)
    for y in (3.4, 2.3):
        p.esfera("vermelho", (4.78, y, 2.88), 0.1, seg=8)
with k.peca("decor_arvore") as p:
    p.angulo = 0.6
    p.torno("tronco", [(0.75, 0), (0.58, 0.4), (0.5, 1.4), (0.48, 3.3)], seg=12, pos=(-2.0, 3.45, 0))
    p.capsula("tronco", (-1.8, 3.4, 2.0), (-0.4, 3.6, 2.9), 0.16, 0.08, seg=7); p.capsula("tronco", (-2.2, 3.4, 2.2), (-3.6, 3.6, 3.0), 0.15, 0.07, seg=7)
    for x, z, r in ((-0.2, 3.0, 0.42), (-0.7, 2.85, 0.32), (-3.8, 3.05, 0.42), (-3.2, 2.9, 0.3), (-2.0, 3.2, 0.5)):
        p.pedra("folha" if r > 0.4 else "folha2", (x, 3.6, z), (r, r * 0.6, r * 0.8), div=2, ruido=0.1)
    for i, x in enumerate((-4.2, -3.0, -1.0, 0.2, 1.6, 3.0, 4.4)):  # varal de luzes
        z = 2.75 - 0.16 * math.sin(i * 1.9) ** 2
        p.esfera("vidro", (x, 3.5, z), 0.07, seg=8)
with k.peca("decor_chale") as p:
    for g in (-20, 20):
        a = R(g)
        p.capsula("vermelho", (-S_(a) * 0.85, 3.84, 2.1 - C_(a) * 0.85), (S_(a) * 0.85, 3.84, 2.1 + C_(a) * 0.85), 0.055, seg=6)
    for s_ in (-1, 1):  # raquetes de neve
        p.torno("madeira", [(0.24, -0.03), (0.3, -0.03), (0.3, 0.03), (0.24, 0.03), (0.24, -0.03)], seg=14, esc=(1, 1.5), pos=(s_ * 1.35, 3.84, 2.1), rot=(90, 0, 0))
        for d in (-0.1, 0.1):
            p.capsula("tecido2", (s_ * 1.35 + d, 3.84, 1.72), (s_ * 1.35 + d, 3.84, 2.48), 0.012, seg=4)
        p.capsula("tecido2", (s_ * 1.35 - 0.26, 3.84, 2.1), (s_ * 1.35 + 0.26, 3.84, 2.1), 0.012, seg=4)
    for y, z, r in ((3.2, 0.13, 0.13), (2.92, 0.13, 0.13), (2.64, 0.13, 0.13), (3.06, 0.36, 0.13), (2.78, 0.36, 0.13), (2.92, 0.59, 0.13)):  # lenha
        p.capsula("tronco", (4.2, y, z), (4.8, y, z), r, seg=8)
with k.peca("decor_torre") as p:
    for a, b in (((-1.2, 3.0), (-0.7, 2.3)), ((-0.7, 2.3), (-0.9, 1.7)), ((-0.9, 1.7), (-0.2, 1.0)), ((-0.7, 2.3), (0.1, 2.0)), ((0.1, 2.0), (0.5, 1.4))):  # rachadura com lava
        p.capsula("fogo", (a[0], 3.93, a[1]), (b[0], 3.93, b[1]), 0.05, seg=5)
    for x in (-4.5, 4.5):
        p.capsula("metal", (x, 3.5, 3.2), (x, 3.5, 2.5), 0.03, seg=5); p.cone("preto", (x, 3.5, 2.42), 0.2, 0.26, 0.14, seg=10); p.pedra("fogo", (x, 3.5, 2.56), (0.16, 0.16, 0.18), div=2, ruido=0.18)
    for x, y, h, g in ((4.5, 2.4, 0.9, 8), (4.2, 2.7, 0.6, -14), (4.65, 2.0, 0.55, 16)):
        p.cone("roxo", (x, y, h / 2), 0.16, 0.02, h, rot=(g, g * 0.6, 0), seg=6)
with k.peca("sala") as p:
    for i in range(10):
        p.caixa("madeira", (-4.5 + i, 0, -0.06), (0.98, 8, 0.12), bisel=0.02)
    p.caixa("parede", (0, 4.05, 1.6), (10.2, 0.2, 3.2), bisel=0)
    p.caixa("parede", (5.05, 0, 1.6), (0.2, 8, 3.2), bisel=0, esp=True)
    p.caixa("madeira2", (0, 3.92, 0.12), (10, 0.08, 0.24), bisel=0.02)
    p.caixa("madeira2", (4.92, 0, 0.12), (0.08, 8, 0.24), bisel=0.02, esp=True)
    p.caixa("madeira2", (0, -4.05, 0.1), (10.2, 0.2, 0.35), bisel=0.03)
    for x in (-5, 5):
        p.caixa("madeira2", (x, 4, 1.65), (0.3, 0.3, 3.4), bisel=0.03)
    for x in (-2.6, 2.6):
        janela(p, x, 3.98, 1.8, 0, 1.3, 1.2)
with k.peca("movel_cama") as p:
    p.caixa("madeira", (0, 0, 0.25), (1.3, 2.2, 0.3), bisel=0.04)
    p.caixa("madeira2", (0, 1.1, 0.65), (1.4, 0.14, 1.1), bisel=0.05)
    p.caixa("tecido2", (0, 0, 0.48), (1.2, 2.05, 0.24), bisel=0.08)
    p.caixa("tecido", (0, -0.3, 0.55), (1.28, 1.45, 0.22), bisel=0.08)
    p.caixa("neve", (0, 0.75, 0.66), (0.8, 0.42, 0.18), bisel=0.07)
with k.peca("movel_mesa") as p:
    p.caixa("madeira", (0, 0, 0.78), (1.7, 1.0, 0.1), bisel=0.03)
    for y in (-0.38, 0.38):
        p.caixa("madeira2", (0.7, y, 0.37), (0.12, 0.12, 0.74), bisel=0.02, esp=True)
    p.cone("tecido2", (0.3, 0.1, 0.86), 0.16, 0.2, 0.05, seg=10)
    p.esfera("vermelho", (0.3, 0.1, 0.93), 0.09, seg=8)
    p.cone("ouro", (-0.4, 0, 0.93), 0.06, 0.09, 0.18, seg=8)
with k.peca("movel_cadeira") as p:
    p.caixa("madeira", (0, 0, 0.45), (0.5, 0.5, 0.08), bisel=0.02)
    p.caixa("madeira", (0, 0.22, 0.8), (0.5, 0.07, 0.65), bisel=0.03)
    for y in (-0.2, 0.2):
        p.caixa("madeira2", (0.2, y, 0.21), (0.07, 0.07, 0.42), bisel=0.01, esp=True)
with k.peca("movel_estante") as p:
    p.caixa("madeira2", (0, 0.18, 1.1), (1.5, 0.06, 2.2), bisel=0.01)
    p.caixa("madeira", (0.75, 0, 1.1), (0.08, 0.42, 2.2), bisel=0.02, esp=True)
    for i in range(5):
        p.caixa("madeira", (0, 0, 0.05 + i * 0.53), (1.5, 0.42, 0.07), bisel=0.02)
    cores = ("vermelho", "azul", "folha", "roxo", "amarelo", "tecido", "tecido2")
    for i in range(4):
        for j in range(9):
            h = 0.28 + p.rng.random() * 0.12
            p.caixa(cores[(i * 3 + j) % 7], (-0.58 + j * 0.145, 0, 0.09 + i * 0.53 + h / 2), (0.11, 0.28, h), bisel=0.01)
with k.peca("movel_tapete") as p:
    p.caixa("tecido", (0, 0, 0.012), (2.6, 1.8, 0.025), bisel=0)
    p.caixa("ouro", (0, 0, 0.016), (2.3, 1.5, 0.025), bisel=0)
    p.caixa("tecido", (0, 0, 0.02), (2.15, 1.35, 0.025), bisel=0)
    p.caixa("tecido2", (0, 0, 0.024), (0.75, 0.75, 0.025), rot=(0, 0, 45), bisel=0)
with k.peca("movel_lareira") as p:
    p.caixa("pedra", (0, 0.1, 0.7), (1.9, 0.6, 1.4), bisel=0.06)
    p.caixa("preto", (0, -0.17, 0.5), (1.1, 0.14, 0.85), bisel=0.02)
    p.caixa("madeira2", (0, -0.05, 1.45), (2.2, 0.8, 0.14), bisel=0.03)
    p.caixa("pedra2", (0, 0.2, 2.2), (1.2, 0.4, 1.5), bisel=0.05)
    p.cone("fogo", (0, -0.24, 0.42), 0.26, 0.0, 0.6, seg=7)
    p.cone("vidro", (0.03, -0.3, 0.34), 0.15, 0.0, 0.42, seg=6)
    p.capsula("tronco", (-0.32, -0.26, 0.12), (0.32, -0.24, 0.12), 0.07, seg=6)
with k.peca("movel_planta") as p:
    p.cone("terra", (0, 0, 0.2), 0.2, 0.28, 0.4, seg=10)
    for i in range(8):
        t = i * 0.785
        p.placa("folha", [(-0.03, 0), (0.03, 0), (0.13, 0.4), (0, 0.85), (-0.13, 0.4)], 0.015, pos=(0.06 * math.cos(t), 0.06 * math.sin(t), 0.38), rot=(24 + (i % 2) * 14, 0, i * 45))
with k.peca("movel_caldeirao") as p:
    p.torno("preto", [(0.3, 0.18), (0.52, 0.35), (0.55, 0.62), (0.44, 0.85), (0.5, 0.92), (0.4, 0.9)], seg=16)
    p.cone("verde", (0, 0, 0.83), 0.42, 0.42, 0.05, seg=14)
    for x, y in ((0.12, 0.1), (-0.15, 0.0), (0.02, -0.18)):
        p.esfera("verde", (x, y, 0.87), 0.07, seg=7)
    for i in range(3):
        t = 2.09 * i
        p.capsula("preto", (0.32 * math.cos(t), 0.32 * math.sin(t), 0.3), (0.42 * math.cos(t), 0.42 * math.sin(t), 0), 0.05, seg=6)
    p.cone("fogo", (0, 0, 0.12), 0.24, 0.0, 0.28, seg=6)
with k.peca("movel_bau") as p:
    p.caixa("madeira", (0, 0, 0.3), (1.1, 0.7, 0.6), bisel=0.04)
    p.capsula("madeira", (-0.5, 0, 0.6), (0.5, 0, 0.6), 0.33, seg=12)
    for x in (-0.42, 0.42):
        p.caixa("ouro", (x, 0, 0.32), (0.1, 0.75, 0.62), bisel=0.02)
    p.caixa("ouro", (0, -0.37, 0.55), (0.2, 0.08, 0.24), bisel=0.02)
with k.peca("movel_armario") as p:
    p.caixa("madeira", (0, 0, 1.15), (1.5, 0.65, 2.3), bisel=0.05)
    p.caixa("madeira2", (0.36, -0.33, 1.15), (0.66, 0.05, 2.0), bisel=0.02, esp=True)
    p.esfera("ouro", (0.07, -0.38, 1.15), 0.045, seg=7, esp=True)
    p.caixa("madeira2", (0, 0, 2.35), (1.65, 0.78, 0.12), bisel=0.03)
with k.peca("movel_trofeu") as p:
    p.caixa("madeira2", (0, 0, 0.5), (0.55, 0.55, 1.0), bisel=0.04)
    p.torno("ouro", [(0.16, 1.0), (0.05, 1.08), (0.05, 1.2), (0.2, 1.32), (0.24, 1.55), (0.2, 1.54)], seg=14)
    p.capsula("ouro", (0.2, 0, 1.5), (0.33, 0, 1.42), 0.025, seg=6, esp=True)
    p.capsula("ouro", (0.33, 0, 1.42), (0.17, 0, 1.3), 0.025, seg=6, esp=True)
with k.peca("movel_estatua") as p:
    p.angulo = 0.4
    p.caixa("pedra2", (0, 0, 0.3), (0.95, 0.95, 0.6), bisel=0.05)
    p.torno("pedra", [(0.34, 0.6), (0.2, 1.1), (0.27, 1.5), (0.1, 1.68)], seg=10)
    p.esfera("pedra", (0, 0, 1.92), 0.27, seg=12)
    p.placa("pedra", [(-0.05, 0.62), (0.05, 0.62), (0.05, 1.4), (-0.05, 1.4)], 0.05, pos=(0, -0.32, 0))
    p.caixa("pedra", (0, -0.32, 1.22), (0.3, 0.07, 0.06), bisel=0.01)
with k.peca("movel_lustre") as p:
    p.capsula("preto", (0, 0, 0), (0, 0, 1.5), 0.03, seg=6)
    p.cone("preto", (0, 0, 0.03), 0.24, 0.2, 0.06, seg=10)
    for i in range(3):
        t = 2.09 * i
        a = (0.28 * math.cos(t), 0.28 * math.sin(t), 1.55)
        p.capsula("preto", (0, 0, 1.4), a, 0.022, seg=5)
        p.capsula("tecido2", a, (a[0], a[1], 1.72), 0.035, seg=6)
        p.cone("fogo", (a[0], a[1], 1.81), 0.035, 0.0, 0.12, seg=6)

# ---------------------------------------------------------------- soltos
with k.peca("saque") as p:
    p.pedra("tecido2", (0, 0, 0.2), (0.24, 0.22, 0.21), div=2, ruido=0.04)
    p.cone("tecido2", (0, 0, 0.44), 0.07, 0.13, 0.12, seg=8)
    p.cone("ouro", (0, 0, 0.385), 0.085, 0.085, 0.035, seg=8)
with k.peca("flecha") as p:  # voa para -Y (frente)
    p.capsula("madeira", (0, 0.3, 0), (0, -0.3, 0), 0.014, seg=5)
    p.cone("metal", (0, -0.36, 0), 0.035, 0.0, 0.12, rot=(90, 0, 0), seg=5)
    p.caixa("tecido2", (0, 0.28, 0), (0.09, 0.12, 0.008), bisel=0)
    p.caixa("tecido2", (0, 0.28, 0), (0.008, 0.12, 0.09), bisel=0)

k.exportar(sys.argv[1], chao=True)
