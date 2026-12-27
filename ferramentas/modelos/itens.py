"""Itens especiais: chapeu e costas dos oito conjuntos, as oito armas lendarias e o que os dons delas mostram."""
import math
import sys
from math import cos, pi, sin
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

# `brilho` acende no jogo, com a cor do conjunto ou da arma (personagem.js)
k = Kit({
    "lobo": "#6b7a92", "lobo2": "#aebbd0", "lobo3": "#3d4658", "focinho": "#e8eef6", "preto": "#1d1b22",
    "tatu": "#9a7350", "tatu2": "#c99a66", "tatu3": "#6b4c36", "ferro": "#5b6478", "ferro2": "#8b96ad", "latao": "#d99a3a", "ouro": "#f0b93a",
    "mata": "#3f6b46", "mata2": "#6fae4c", "couro": "#7a4a2c", "couro2": "#a5683a", "corda": "#d8b67a", "aco": "#cfd8e6", "aco2": "#98a5bc",
    "la": "#eef4fa", "la2": "#7fb0d8", "la3": "#4a78a8", "gelo": "#a8e0f8", "carvao": "#3a2f36", "carvao2": "#584650", "ferrugem": "#b5482a",
    "mar": "#2f8fa8", "mar2": "#6fd6d8", "coral": "#ff7f74", "coral2": "#ffb0a0", "perola": "#fbf0ff", "concha": "#ffd9c0", "concha2": "#f2a98e",
    "palha": "#f0cf7a", "palha2": "#d8a84a", "vermelho": "#d8403a", "amarelo": "#ffcf3a", "azul": "#3f7fd0", "verde": "#4fa85a", "rosa": "#f08aa8", "bambu": "#b9c26a",
    "sol": "#ffc84a", "sol2": "#fff0c4", "pena": "#fff8e6", "pena2": "#ffd98a",
    "madeira": "#a5683a", "madeira2": "#6f4224", "casca": "#7a5234", "folha": "#6fb544", "folha2": "#3f8a3c", "lamina": "#dce6f2", "lamina2": "#a9b7cc",
    "roxo": "#7d5fc0", "roxo2": "#4a3a78", "coruja": "#c98f54", "coruja2": "#f3e0b8", "coruja3": "#8a5a34", "brilho": "#ffe27a",
}, 0.85)


def polar(a, r, z=0.0):
    return (cos(a) * r, sin(a) * r, z)


# ================================================================== chapeus dos conjuntos (rosto para -Y, topo da cabeca em z 0.6)
with k.peca("cabeca_cj_alcateia") as p:  # capuz de lobo, com o focinho sobre a testa
    p.esfera("lobo", (0, 0.015, 0.285), (0.35, 0.335, 0.345), seg=14, espessura=0.03, corte=lambda c: (c.y < -0.05 and c.z < 0.44) or c.z < 0.0)
    p.casco("lobo2", [(-0.15, -0.22, 0.5), (0.15, -0.22, 0.5), (0.09, -0.47, 0.47), (-0.09, -0.47, 0.47), (-0.13, -0.24, 0.62), (0.13, -0.24, 0.62), (0.05, -0.44, 0.545), (-0.05, -0.44, 0.545)])
    p.caixa("preto", (0, -0.475, 0.525), (0.09, 0.05, 0.05), bisel=0.015)
    for s in (-1, 1):
        p.cone("lobo", (s * 0.2, 0.02, 0.7), 0.11, 0.0, 0.26, rot=(8, s * 16, 0), seg=4); p.cone("lobo3", (s * 0.195, -0.03, 0.68), 0.06, 0.0, 0.18, rot=(8, s * 16, 0), seg=4)
        p.caixa("brilho", (s * 0.115, -0.3, 0.6), (0.07, 0.03, 0.026), rot=(0, s * -18, s * 14), bisel=0.006)
        p.cone("focinho", (s * 0.055, -0.44, 0.435), 0.022, 0.0, 0.08, rot=(180, 0, 0), seg=4)
        for i in range(3):
            p.cone("lobo2", (s * (0.3 + i * 0.012), -0.02 + i * 0.09, 0.05 - i * 0.02), 0.07, 0.0, 0.2, rot=(180, s * -8, 0), seg=4)
with k.peca("cabeca_cj_tatu") as p:  # carapaca em faixas e duas orelhinhas
    p.esfera("tatu", (0, 0.005, 0.29), (0.35, 0.335, 0.335), seg=14, espessura=0.03, corte=lambda c: (c.y < -0.03 and c.z < 0.39) or c.z < 0.02)
    for i in range(4):
        g = 38 + i * 30; a = math.radians(g)
        p.torno("tatu2" if i % 2 == 0 else "tatu3", [(0.352, -0.036), (0.378, 0.0), (0.352, 0.036)], esc=(1, 0.96), pos=(0, 0.0, 0.29), rot=(180 - g, 0, 0), seg=14, arco=180)
    p.casco("tatu2", [(-0.11, -0.31, 0.4), (0.11, -0.31, 0.4), (0, -0.4, 0.44), (-0.1, -0.24, 0.56), (0.1, -0.24, 0.56), (0, -0.33, 0.54)])
    for s in (-1, 1):
        p.cone("tatu3", (s * 0.17, 0.08, 0.66), 0.055, 0.03, 0.17, rot=(-14, s * 14, 0), seg=5); p.torno("latao", [(0.0, -0.02), (0.05, -0.02), (0.05, 0.02), (0.0, 0.02)], seg=8, pos=(s * 0.345, -0.02, 0.3), rot=(0, 90, 0))
with k.peca("cabeca_cj_vagalume") as p:  # capacete com lampiao e antenas acesas
    p.esfera("mata", (0, 0.005, 0.3), (0.345, 0.33, 0.33), seg=14, espessura=0.03, corte=lambda c: c.z < 0.4)
    p.torno("mata2", [(0.35, 0.38), (0.42, 0.395), (0.42, 0.42), (0.345, 0.44)], esc=(1, 0.95), seg=14)
    p.caixa("couro", (0, -0.335, 0.47), (0.17, 0.05, 0.16), bisel=0.02); p.torno("latao", [(0.0, -0.05), (0.1, -0.05), (0.1, 0.05), (0.075, 0.05), (0.075, 0.0), (0.0, 0.0)], seg=8, pos=(0, -0.37, 0.48), rot=(90, 0, 0))
    p.esfera("brilho", (0, -0.4, 0.48), (0.075, 0.05, 0.075), seg=8)
    for s in (-1, 1):
        p.capsula("couro", (s * 0.1, -0.08, 0.61), (s * 0.2, -0.16, 0.84), 0.016, seg=5); p.capsula("couro", (s * 0.2, -0.16, 0.84), (s * 0.3, -0.26, 0.9), 0.014, seg=5); p.esfera("brilho", (s * 0.32, -0.28, 0.9), 0.05, seg=7)
with k.peca("cabeca_cj_geada") as p:  # gorro de la com aba felpuda e coroa de gelo
    p.esfera("la3", (0, 0.01, 0.31), (0.345, 0.335, 0.35), seg=14, espessura=0.03, corte=lambda c: c.z < 0.4)
    p.torno("la", [(0.33, 0.33), (0.4, 0.36), (0.405, 0.44), (0.33, 0.47)], esc=(1, 0.95), seg=12)
    p.torno("la2", [(0.344, 0.5), (0.35, 0.53), (0.32, 0.56)], esc=(1, 0.95), seg=12); p.pedra("la", (0, 0.03, 0.72), 0.1, div=1, ruido=0.14)
    for i in range(9):
        a = -pi / 2 + (i - 4) * 0.36; h = 0.24 - abs(i - 4) * 0.028; p.cone("gelo", (0.375 * cos(a), 0.355 * sin(a), 0.46 + h / 2), 0.04, 0.004, h, rot=(-13 * sin(a), 13 * cos(a), 0), seg=4)
    for s in (-1, 1):
        p.caixa("la3", (s * 0.34, 0.02, 0.24), (0.07, 0.17, 0.24), bisel=0.03); p.capsula("la", (s * 0.35, 0.0, 0.12), (s * 0.34, -0.03, -0.04), 0.022, seg=5); p.pedra("la", (s * 0.34, -0.03, -0.08), 0.05, div=1, ruido=0.12)
with k.peca("cabeca_cj_brasa") as p:  # chifres rachados, com a ponta em brasa
    p.esfera("carvao", (0, 0.005, 0.29), (0.335, 0.32, 0.325), seg=12, espessura=0.025, corte=lambda c: c.z < 0.4)
    p.torno("ferrugem", [(0.335, 0.37), (0.36, 0.4), (0.335, 0.43)], esc=(1, 0.95), seg=12); p.casco("ferrugem", [(-0.07, -0.33, 0.4), (0.07, -0.33, 0.4), (0, -0.36, 0.3), (-0.05, -0.29, 0.56), (0.05, -0.29, 0.56)]); p.pedra("brilho", (0, -0.355, 0.42), (0.04, 0.03, 0.055), div=1, ruido=0.05)
    for s in (-1, 1):
        p.capsula("carvao2", (s * 0.27, -0.02, 0.47), (s * 0.45, -0.06, 0.55), 0.085, 0.07, seg=6); p.capsula("carvao2", (s * 0.45, -0.06, 0.55), (s * 0.5, -0.14, 0.72), 0.07, 0.048, seg=6); p.capsula("brilho", (s * 0.5, -0.14, 0.72), (s * 0.43, -0.22, 0.88), 0.046, 0.006, seg=6)
        p.torno("ferrugem", [(0.078, -0.02), (0.094, 0.0), (0.078, 0.02)], seg=6, pos=(s * 0.37, -0.04, 0.515), rot=(0, s * 66, 0))
    for i in range(4):
        p.cone("carvao2", (0, -0.12 + i * 0.13, 0.63 - 0.028 * (i - 1) ** 2), 0.04, 0.0, 0.13, rot=(20 - i * 24, 0, 0), seg=4)
with k.peca("cabeca_cj_mare") as p:  # tiara de concha com galhos de coral
    p.torno("ouro", [(0.31, 0.405), (0.332, 0.425), (0.31, 0.445), (0.31, 0.405)], esc=(1, 0.95), seg=16)
    for i in range(5):
        a = math.radians(-34 + i * 17); p.casco("concha" if i % 2 == 0 else "concha2", [(0, -0.33, 0.415), (0.17 * sin(a - 0.15), -0.35, 0.415 + 0.17 * cos(a - 0.15)), (0.19 * sin(a), -0.385, 0.415 + 0.19 * cos(a)), (0.17 * sin(a + 0.15), -0.35, 0.415 + 0.17 * cos(a + 0.15)), (0.09 * sin(a), -0.39, 0.415 + 0.09 * cos(a))])
    p.esfera("brilho", (0, -0.385, 0.425), 0.042, seg=8)
    for s in (-1, 1):
        for x, z, x2, z2 in ((0.22, 0.44, 0.31, 0.62), (0.27, 0.53, 0.38, 0.56), (0.31, 0.62, 0.29, 0.73), (0.31, 0.62, 0.39, 0.69)):
            p.capsula("coral", (s * x, -0.17, z), (s * x2, -0.17, z2), 0.026, 0.017, seg=5)
        p.esfera("perola", (s * 0.2, -0.275, 0.45), 0.026, seg=6)
with k.peca("cabeca_cj_arraial") as p:  # chapeu de palha desfiado
    p.torno("palha", [(0.34, 0.4), (0.33, 0.55), (0.27, 0.66), (0.0, 0.68)], esc=(1, 0.95), seg=12); p.torno("vermelho", [(0.342, 0.42), (0.35, 0.45), (0.342, 0.49)], esc=(1, 0.95), seg=12)
    for i in range(16):
        a = i / 16 * 2 * pi; r = 0.56 + (i * 7 % 5) * 0.018; z = 0.37 + 0.035 * cos(2 * a)
        p.casco("palha" if i % 2 == 0 else "palha2", [polar(a - 0.21, 0.31, 0.4), polar(a + 0.21, 0.31, 0.4), polar(a - 0.18, r, z), polar(a + 0.18, r - 0.03, z), polar(a - 0.21, 0.31, 0.43), polar(a + 0.21, 0.31, 0.43)])
    for i, c in enumerate(("amarelo", "rosa", "azul")):
        p.pedra(c, (0.26 + 0.05 * (i % 2), -0.2 - i * 0.055 + 0.06, 0.49 + 0.03 * (i % 2)), 0.045, div=1, ruido=0.1)
with k.peca("cabeca_cj_alvorada") as p:  # tiara com o sol nascendo atras
    p.torno("sol", [(0.31, 0.4), (0.334, 0.425), (0.31, 0.45), (0.31, 0.4)], esc=(1, 0.95), seg=16); p.pedra("brilho", (0, -0.33, 0.46), (0.045, 0.03, 0.065), div=1, ruido=0.04)
    p.torno("brilho", [(0.36, -0.018), (0.4, 0.0), (0.36, 0.018), (0.33, 0.0), (0.36, -0.018)], seg=18, pos=(0, 0.3, 0.47), rot=(90, 0, 0))
    for i in range(9):
        a = math.radians(-20 + i * 27.5); n = 0.2 if i % 2 == 0 else 0.12; p.casco("sol" if i % 2 == 0 else "sol2", [(0.41 * cos(a - 0.09), 0.285, 0.47 + 0.41 * sin(a - 0.09)), (0.41 * cos(a + 0.09), 0.285, 0.47 + 0.41 * sin(a + 0.09)), ((0.41 + n) * cos(a), 0.3, 0.47 + (0.41 + n) * sin(a)), (0.41 * cos(a), 0.325, 0.47 + 0.41 * sin(a))])

# ================================================================== costas dos conjuntos (o tronco termina em y 0.18)
with k.peca("costas_cj_alcateia") as p:  # pelego em camadas e o rabo
    for j, (z, l, n) in enumerate(((0.4, 0.26, 5), (0.22, 0.29, 6), (0.03, 0.27, 5))):
        for i in range(n):
            x = (i - (n - 1) / 2) * (2 * l / n); p.casco("lobo" if (i + j) % 2 == 0 else "lobo2", [(x - 0.075, 0.19, z), (x + 0.075, 0.19, z), (x - 0.06, 0.25 + j * 0.03, z), (x + 0.06, 0.25 + j * 0.03, z), (x + 0.015, 0.24 + j * 0.045, z - 0.27)])
    for s in (-1, 1):
        p.pedra("lobo2", (s * 0.2, 0.1, 0.4), (0.12, 0.12, 0.09), div=1, ruido=0.2)
    p.capsula("lobo", (0, 0.22, 0.02), (0.06, 0.42, -0.16), 0.055, 0.085, seg=6); p.capsula("lobo", (0.06, 0.42, -0.16), (0.12, 0.56, -0.1), 0.085, 0.05, seg=6); p.capsula("focinho", (0.12, 0.56, -0.1), (0.15, 0.62, -0.03), 0.05, 0.008, seg=6)
with k.peca("costas_cj_tatu") as p:  # o casco inteiro
    p.esfera("tatu3", (0, 0.14, 0.17), (0.33, 0.27, 0.38), seg=12, corte=lambda c: c.y < 0.13)
    for i in range(5):
        z = -0.1 + i * 0.13; r = 0.35 * math.sqrt(max(0.05, 1 - ((z - 0.17) / 0.42) ** 2)); p.torno("tatu" if i % 2 == 0 else "tatu2", [(r, -0.058), (r + 0.045, 0.0), (r, 0.058)], esc=(1, 0.86), pos=(0, 0.14, z), seg=14, arco=180)
    p.capsula("tatu2", (0, 0.32, -0.12), (0, 0.48, -0.26), 0.06, 0.02, seg=6)
with k.peca("costas_cj_vagalume") as p:  # quatro asinhas e a lanterna no rabo
    for s in (-1, 1):
        for x, z, c, n in ((0.52, 0.58, "sol2", 0.03), (0.46, 0.06, "la", 0.02)):
            p.casco(c, [(s * 0.05, 0.2, 0.27), (s * 0.05, 0.22, 0.2), (s * (x - 0.14), 0.33, z + 0.12), (s * x, 0.36, z), (s * (x - 0.06), 0.35, z - 0.13), (s * (x - 0.2), 0.33 + n, z - 0.02)])
        p.capsula("mata2", (s * 0.05, 0.2, 0.25), (s * 0.4, 0.345, 0.5), 0.014, 0.006, seg=5)
    p.torno("mata", [(0.0, 0.0), (0.09, 0.03), (0.11, 0.12), (0.07, 0.22), (0.0, 0.24)], seg=8, pos=(0, 0.2, 0.12), rot=(-24, 0, 0)); p.esfera("brilho", (0, 0.27, 0.02), (0.1, 0.095, 0.13), seg=8); p.torno("mata2", [(0.1, -0.012), (0.112, 0.0), (0.1, 0.012)], seg=8, pos=(0, 0.262, 0.04), rot=(-20, 0, 0))
with k.peca("costas_cj_geada") as p:  # gola de la com pingentes e cristais nos ombros
    for i in range(7):
        a = pi * (i / 6); p.pedra("la", (0.23 * cos(a), 0.06 + 0.17 * sin(a), 0.4), 0.09, div=1, ruido=0.16)
    for i in range(7):
        x = (i - 3) * 0.078; h = 0.5 - abs(i - 3) * 0.075 - (0.1 if i % 2 else 0); p.cone("gelo", (x, 0.235 - abs(i - 3) * 0.012, 0.38 - h / 2), 0.05, 0.004, h, rot=(188, 0, 0), seg=5)
    for s in (-1, 1):
        for j, (h, g) in enumerate(((0.34, 24), (0.23, 48))):
            r = math.radians(g); p.cone("gelo", (s * (0.17 + sin(r) * h / 2), 0.2, 0.42 + cos(r) * h / 2), 0.052 - j * 0.01, 0.004, h, rot=(-14, s * g, 0), seg=5)
with k.peca("costas_cj_brasa") as p:  # fornalha com duas chamines
    p.caixa("carvao", (0, 0.31, 0.17), (0.4, 0.24, 0.42), bisel=0.05); p.torno("ferrugem", [(0.1, -0.03), (0.14, -0.03), (0.14, 0.03), (0.1, 0.03)], seg=8, pos=(0, 0.44, 0.15), rot=(90, 0, 0)); p.esfera("brilho", (0, 0.43, 0.15), (0.105, 0.03, 0.105), seg=8)
    for i in range(3):
        p.caixa("ferrugem", ((i - 1) * 0.06, 0.455, 0.15), (0.018, 0.02, 0.2), bisel=0.004)
    for s in (-1, 1):
        p.capsula("carvao2", (s * 0.12, 0.31, 0.36), (s * 0.15, 0.33, 0.62), 0.05, seg=7); p.torno("ferrugem", [(0.05, -0.02), (0.072, -0.02), (0.072, 0.03), (0.05, 0.03)], seg=7, pos=(s * 0.153, 0.332, 0.64)); p.esfera("brilho", (s * 0.153, 0.332, 0.65), (0.045, 0.045, 0.025), seg=7); p.capsula("ferrugem", (s * 0.19, 0.33, 0.33), (s * 0.19, 0.33, 0.02), 0.016, seg=5)
with k.peca("costas_cj_mare") as p:  # concha grande, aberta em leque
    for i in range(9):
        a = math.radians(-72 + i * 18); L = 0.56 - 0.1 * abs(i - 4) / 4; c = "concha" if i % 2 == 0 else "concha2"
        p.casco(c, [(0.02 * sin(a), 0.2, 0.02), (L * sin(a - 0.16), 0.24, 0.02 + L * cos(a - 0.16)), (L * sin(a + 0.16), 0.24, 0.02 + L * cos(a + 0.16)), ((L + 0.05) * sin(a), 0.29, 0.02 + (L + 0.05) * cos(a)), (L * 0.6 * sin(a), 0.33, 0.02 + L * 0.6 * cos(a)), (0.0, 0.26, 0.02)])
    p.caixa("concha2", (0, 0.235, 0.0), (0.24, 0.1, 0.1), bisel=0.03); p.esfera("brilho", (0, 0.32, 0.06), 0.055, seg=8)
with k.peca("costas_cj_arraial") as p:  # duas varas e o varal de bandeirinhas
    for s in (-1, 1):
        p.capsula("bambu", (s * 0.12, 0.23, -0.1), (s * 0.4, 0.31, 0.92), 0.022, 0.017, seg=5)
        for z in (0.12, 0.4, 0.66):
            u = (z + 0.1) / 1.02; p.torno("mata2", [(0.022, -0.012), (0.031, 0.0), (0.022, 0.012)], seg=5, pos=(s * (0.12 + 0.28 * u), 0.23 + 0.08 * u, z), rot=(0, s * 15, 0))
    p.caixa("couro", (0, 0.225, 0.12), (0.34, 0.08, 0.1), bisel=0.02); p.caixa("couro", (0, 0.24, 0.34), (0.42, 0.05, 0.05), bisel=0.015)
    for j, (z, l) in enumerate(((0.86, 0.38), (0.58, 0.3))):
        cs = ("vermelho", "amarelo", "azul", "verde", "rosa"); n = 5 - j
        pt = [((-1 + 2 * i / n) * l, 0.3 - j * 0.02, z - 0.1 * (1 - (-1 + 2 * i / n) ** 2)) for i in range(n + 1)]
        for a, b in zip(pt, pt[1:]):
            p.capsula("corda", a, b, 0.008, seg=4)
        for i in range(n):
            a, b = pt[i], pt[i + 1]; x, y, zz = (a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2; p.placa(cs[(i + j * 2) % 5], [(-0.055, 0.0), (0.055, 0.0), (0.055, -0.16), (0.0, -0.105), (-0.055, -0.16)], 0.014, pos=(x, y, zz))
with k.peca("costas_cj_alvorada") as p:  # leque de penas douradas
    for s in (-1, 1):
        for i in range(6):
            a = math.radians(70 - i * 25); c = 0.66 - i * 0.06; q = (s * (0.06 + c * cos(a)), 0.3 + i * 0.008, 0.27 + c * sin(a)); m = (s * (0.06 + c * 0.55 * cos(a)), 0.27, 0.27 + c * 0.55 * sin(a)); w = 0.055
            p.casco("pena" if i % 2 == 0 else "pena2", [(s * 0.05, 0.2, 0.28), (m[0] + w * sin(a) * s, m[1], m[2] - w * cos(a)), (m[0] - w * sin(a) * s, m[1], m[2] + w * cos(a)), q, (m[0], m[1] + 0.035, m[2])])
    p.torno("sol", [(0.0, -0.03), (0.13, -0.03), (0.13, 0.03), (0.0, 0.04)], seg=10, pos=(0, 0.245, 0.27), rot=(90, 0, 0)); p.pedra("brilho", (0, 0.29, 0.27), (0.07, 0.035, 0.07), div=1, ruido=0.03)


# ================================================================== armas lendarias: punho na origem, ponta para +Z
with k.peca("arma_l_quebratoco") as p:  # galho vivo com lamina de folha
    p.capsula("casca", (0, 0, -0.26), (0.02, 0, 0.12), 0.032, 0.027, seg=6); p.capsula("casca", (0.02, 0, 0.12), (-0.02, 0, 0.42), 0.027, 0.034, seg=6); p.capsula("casca", (-0.02, 0, 0.42), (0.02, 0, 0.74), 0.036, 0.018, seg=6)
    p.placa("lamina", [(0.02, 0.4), (0.14, 0.28), (0.31, 0.16), (0.39, 0.32), (0.41, 0.5), (0.37, 0.68), (0.27, 0.82), (0.13, 0.66), (0.02, 0.58)], 0.034); p.placa("folha", [(0.02, 0.44), (0.13, 0.36), (0.26, 0.29), (0.3, 0.48), (0.24, 0.68), (0.12, 0.6), (0.02, 0.55)], 0.05)
    p.placa("brilho", [(0.02, 0.485), (0.28, 0.47), (0.28, 0.5), (0.02, 0.51)], 0.06)
    for a, b in ((0.35, 0.36), (0.35, 0.59)):
        p.placa("brilho", [(0.12, 0.49), (0.2, a), (0.215, a + 0.01), (0.135, 0.505)] if a < 0.4 and b < 0.4 else [(0.12, 0.49), (0.2, b), (0.215, b - 0.01), (0.135, 0.475)], 0.058)
    p.torno("madeira", [(0.0, -0.07), (0.075, -0.07), (0.085, 0.0), (0.075, 0.07), (0.0, 0.07)], seg=8, pos=(-0.07, 0, 0.5), rot=(0, 90, 0)); p.torno("corda", [(0.0, 0.0), (0.05, 0.0), (0.05, 0.012), (0.0, 0.012)], seg=8, pos=(-0.14, 0, 0.5), rot=(0, -90, 0))
    for x, z, g in ((-0.04, 0.72, -50), (0.05, 0.78, 25), (-0.03, 0.24, -65), (0.05, -0.02, 60)):
        p.casco("folha2", [(x, 0, z), (x + 0.1 * sin(math.radians(g)) - 0.02, 0.03, z + 0.06), (x + 0.1 * sin(math.radians(g)) + 0.02, -0.03, z + 0.05), (x + 0.17 * sin(math.radians(g)), 0, z + 0.11)])
with k.peca("arma_l_coruja") as p:  # cajado com a coruja que nao pisca
    p.capsula("madeira2", (0, 0, -0.6), (0, 0, 0.5), 0.024, 0.03, seg=7); p.torno("ouro", [(0.03, -0.025), (0.05, 0.0), (0.03, 0.025)], seg=8, pos=(0, 0, 0.46)); p.torno("ouro", [(0.024, -0.02), (0.04, 0.0), (0.024, 0.02)], seg=8, pos=(0, 0, -0.35))
    p.torno("coruja", [(0.0, 0.48), (0.09, 0.5), (0.125, 0.6), (0.11, 0.7), (0.0, 0.72)], esc=(1, 0.9), seg=8); p.casco("coruja2", [(-0.07, -0.09, 0.52), (0.07, -0.09, 0.52), (-0.08, -0.105, 0.62), (0.08, -0.105, 0.62), (0, -0.125, 0.58), (0, -0.09, 0.49)])
    p.esfera("coruja", (0, 0, 0.78), (0.155, 0.135, 0.125), seg=8)
    for s in (-1, 1):
        p.torno("coruja2", [(0.0, -0.01), (0.078, -0.01), (0.07, 0.025), (0.0, 0.03)], seg=9, pos=(s * 0.07, -0.115, 0.79), rot=(90, 0, s * 12)); p.esfera("brilho", (s * 0.071, -0.143, 0.79), (0.05, 0.025, 0.05), seg=8); p.esfera("preto", (s * 0.069, -0.166, 0.79), (0.019, 0.01, 0.03), seg=6)
        p.cone("coruja3", (s * 0.12, 0, 0.91), 0.045, 0.0, 0.13, rot=(0, s * 28, 0), seg=4)
        for i in range(3):
            p.casco("coruja3" if i % 2 else "coruja", [(s * 0.1, 0.02, 0.66), (s * 0.1, 0.05, 0.6 - i * 0.02), (s * (0.3 - i * 0.04), 0.06, 0.82 - i * 0.11), (s * (0.31 - i * 0.04), 0.03, 0.74 - i * 0.11), (s * 0.2, 0.0, 0.7 - i * 0.07)])
    p.casco("ouro", [(-0.02, -0.135, 0.755), (0.02, -0.135, 0.755), (0, -0.18, 0.72), (0, -0.13, 0.7)])
with k.peca("arma_l_saudade") as p:  # arco de viola: o corpo e a pegada, as cordas atiram
    p.torno("madeira", [(0.0, -0.045), (0.105, -0.045), (0.105, 0.045), (0.0, 0.045)], seg=12, pos=(0, 0.02, -0.13), rot=(90, 0, 0)); p.torno("madeira", [(0.0, -0.045), (0.085, -0.045), (0.085, 0.045), (0.0, 0.045)], seg=12, pos=(0, 0.02, 0.05), rot=(90, 0, 0)); p.caixa("madeira", (0, 0.02, -0.04), (0.13, 0.088, 0.1), bisel=0.02)
    p.torno("corda", [(0.0, 0.0), (0.09, 0.0), (0.09, 0.01), (0.0, 0.01)], seg=12, pos=(0, 0.066, -0.13), rot=(-90, 0, 0)); p.torno("preto", [(0.0, 0.0), (0.036, 0.0), (0.036, 0.012), (0.0, 0.012)], seg=10, pos=(0, 0.07, -0.02), rot=(-90, 0, 0)); p.caixa("madeira2", (0, 0.075, -0.16), (0.09, 0.02, 0.022), bisel=0.005)
    pts = [(0, 0.05 + 0.22 * (z / 0.62) ** 2, z) for z in (0.1, 0.26, 0.42, 0.56, 0.66)]
    for s in (-1, 1):
        for a, b in zip(pts, pts[1:]):
            p.capsula("madeira2", (a[0], a[1], a[2] * s - (0.04 if s < 0 else 0)), (b[0], b[1], b[2] * s - (0.04 if s < 0 else 0)), 0.026, 0.023, seg=6)
        for i in range(3):
            p.capsula("ouro", (-0.05, 0.27 + i * 0.012, s * (0.58 + i * 0.045)), (0.05, 0.27 + i * 0.012, s * (0.58 + i * 0.045)), 0.011, seg=5)
    for x in (-0.018, 0, 0.018):
        p.capsula("brilho", (x, 0.3, -0.66), (x, 0.3, 0.64), 0.0045, seg=4)
    p.capsula("vermelho", (0.02, 0.02, 0.16), (0.12, 0.0, 0.05), 0.012, seg=5); p.capsula("vermelho", (0.12, 0.0, 0.05), (0.15, 0.0, -0.1), 0.012, 0.018, seg=5)
with k.peca("arma_l_ferrao") as p:  # ferrao curvo com o gorro vermelho no cabo
    p.capsula("couro", (0, 0, -0.07), (0, 0, 0.05), 0.02, seg=7); p.cone("vermelho", (0, 0, -0.12), 0.035, 0.05, 0.1, seg=8); p.capsula("vermelho", (0, 0, -0.17), (-0.05, 0, -0.23), 0.035, 0.012, seg=6); p.torno("la", [(0.045, -0.014), (0.058, 0.0), (0.045, 0.014)], seg=8, pos=(0, 0, -0.07))
    for i in range(6):
        a = i * 1.05; p.capsula("aco2", (0.05 * cos(a) + 0.02 * i / 6, 0.03 * sin(a), 0.05 + i * 0.006), (0.075 * cos(a + 1.05), 0.045 * sin(a + 1.05), 0.056 + i * 0.006), 0.014, seg=5)
    p.placa("vermelho", [(-0.034, 0.08), (0.034, 0.08), (0.05, 0.2), (0.035, 0.34), (-0.03, 0.5), (-0.005, 0.32), (-0.02, 0.2)], 0.024); p.placa("brilho", [(0.02, 0.09), (0.034, 0.08), (0.053, 0.2), (0.037, 0.345), (-0.032, 0.51), (0.018, 0.33), (0.03, 0.2)], 0.034)
with k.peca("arma_l_badalo") as p:  # o badalo do sino velho, com um pedaco do sino
    p.capsula("ferro", (0, 0, -0.24), (0, 0, 0.5), 0.03, seg=7); p.torno("corda", [(0.032, -0.09), (0.042, -0.06), (0.036, 0.0), (0.042, 0.06), (0.032, 0.09)], seg=8, pos=(0, 0, -0.06)); p.esfera("ouro", (0, 0, -0.27), 0.05, seg=8)
    for s in (-1, 1):
        p.torno("latao", [(0.0, 0.0), (0.1, 0.0), (0.12, 0.05), (0.125, 0.13), (0.175, 0.23), (0.18, 0.26), (0.14, 0.26), (0.1, 0.13), (0.0, 0.12)], seg=12, pos=(s * 0.02, 0, 0.6), rot=(0, s * 90, 0)); p.torno("ouro", [(0.125, 0.1), (0.14, 0.115), (0.13, 0.13)], seg=12, pos=(s * 0.02, 0, 0.6), rot=(0, s * 90, 0)); p.esfera("brilho", (s * 0.23, 0, 0.6), (0.07, 0.085, 0.085), seg=8)
    p.caixa("ferro", (0, 0, 0.6), (0.1, 0.19, 0.2), bisel=0.03); p.torno("ouro", [(0.028, -0.012), (0.055, -0.012), (0.055, 0.012), (0.028, 0.012)], seg=9, pos=(0, 0, 0.75), rot=(90, 0, 0))
with k.peca("arma_l_lingua") as p:  # lamina ondulada, com a cobra de guarda
    p.capsula("carvao", (0, 0, -0.1), (0, 0, 0.06), 0.022, seg=7); p.pedra("brilho", (0, 0, -0.14), 0.036, div=1, ruido=0.05)
    for s in (-1, 1):
        p.capsula("folha2", (0, 0, 0.09), (s * 0.1, 0, 0.075), 0.032, 0.03, seg=6); p.capsula("folha2", (s * 0.1, 0, 0.075), (s * 0.15, 0, 0.14), 0.03, 0.024, seg=6)
        p.casco("folha", [(s * 0.13, -0.03, 0.14), (s * 0.13, 0.03, 0.14), (s * 0.18, -0.03, 0.15), (s * 0.18, 0.03, 0.15), (s * 0.18, 0, 0.235), (s * 0.14, 0, 0.2)]); p.esfera("brilho", (s * 0.165, -0.03, 0.18), 0.011, seg=5); p.esfera("brilho", (s * 0.165, 0.03, 0.18), 0.011, seg=5)
    e, d = [], []
    for i in range(9):
        z = 0.1 + i * 0.085; w = 0.058 * (1 - (i / 9) ** 2.4) + 0.008; x = 0.026 * sin(i * 1.5); e.append((x - w, z)); d.append((x + w, z))
    p.placa("carvao2", e + [(0.0, 0.9)] + d[::-1], 0.026); p.placa("brilho", [(x + 0.016, z) for x, z in e[:-1]] + [(0.0, 0.84)] + [(x - 0.016, z) for x, z in d[:-1]][::-1], 0.038)
with k.peca("arma_l_segunda") as p:  # foice com um relogio na juncao
    p.capsula("roxo2", (0, 0, -0.55), (-0.03, 0, 0.1), 0.026, seg=6); p.capsula("roxo2", (-0.03, 0, 0.1), (0, 0, 0.64), 0.026, 0.03, seg=6); p.torno("aco2", [(0.027, -0.03), (0.042, 0.0), (0.027, 0.03)], seg=7, pos=(0, 0, -0.42))
    p.placa("lamina2", [(-0.03, 0.62), (-0.03, 0.76), (0.2, 0.78), (0.42, 0.69), (0.58, 0.52), (0.65, 0.28), (0.5, 0.48), (0.34, 0.59), (0.16, 0.63)], 0.03); p.placa("brilho", [(0.1, 0.625), (0.16, 0.655), (0.35, 0.615), (0.51, 0.5), (0.65, 0.275), (0.5, 0.47), (0.34, 0.575), (0.16, 0.615)], 0.04)
    for s in (-1, 1):
        p.torno("ouro", [(0.0, 0.0), (0.105, 0.0), (0.105, 0.03), (0.085, 0.04), (0.0, 0.03)], seg=12, pos=(0, s * 0.012, 0.69), rot=(-90 * s, 0, 0)); p.torno("la", [(0.0, 0.0), (0.082, 0.0), (0.082, 0.006), (0.0, 0.006)], seg=12, pos=(0, s * 0.045, 0.69), rot=(-90 * s, 0, 0))
        p.caixa("preto", (0.0, s * 0.056, 0.715), (0.012, 0.008, 0.06), bisel=0); p.caixa("vermelho", (0.02, s * 0.056, 0.69), (0.05, 0.008, 0.01), bisel=0)
    p.cone("roxo", (0, 0, 0.84), 0.035, 0.0, 0.1, seg=5)
with k.peca("arma_l_concha") as p:  # caramujo grande na ponta, com coral e perola
    p.capsula("coral", (0, 0, -0.14), (0, 0, 0.3), 0.023, 0.028, seg=6); p.esfera("perola", (0, 0, -0.18), 0.045, seg=8); p.torno("ouro", [(0.028, -0.02), (0.055, 0.0), (0.028, 0.02)], seg=8, pos=(0, 0, 0.28))
    r, z = 0.15, 0.36
    for i in range(5):
        p.torno("concha" if i % 2 == 0 else "mar2", [(0.0, -0.055), (r * 0.8, -0.055), (r, 0.0), (r * 0.78, 0.055), (0.0, 0.055)], seg=9, pos=(0.0, 0, z), rot=(10, 0, i * 25)); z += 0.085 - i * 0.008; r *= 0.76
    p.cone("brilho", (0, 0, z + 0.02), 0.035, 0.0, 0.12, seg=6)
    for i in range(6):
        a = i * 1.047; p.cone("coral", (0.165 * cos(a), 0.165 * sin(a), 0.36), 0.03, 0.002, 0.11, rot=(0, 90, math.degrees(a)), seg=5)
    p.casco("concha2", [(-0.06, -0.12, 0.3), (0.05, -0.13, 0.3), (0.07, -0.17, 0.4), (-0.05, -0.16, 0.44), (0, -0.19, 0.35)])

# ================================================================== o que os dons mostram
with k.peca("dote_arvore") as p:  # a arvore encantada que tomba: 7,5 m
    p.capsula("casca", (0, 0, 0), (0.15, 0, 2.6), 0.55, 0.42, seg=8); p.capsula("casca", (0.15, 0, 2.6), (0, 0, 4.6), 0.42, 0.26, seg=7)
    for i in range(5):
        a = i * 1.257; p.capsula("casca", (0.3 * cos(a), 0.3 * sin(a), 0.4), (0.95 * cos(a), 0.95 * sin(a), 0.0), 0.2, 0.05, seg=5)
    for x, y, z, r in ((0, 0, 5.4, 1.5), (0.95, 0.4, 4.7, 1.0), (-0.9, -0.3, 4.8, 1.05), (0.1, 0.85, 4.5, 0.9), (-0.1, -0.9, 4.6, 0.9), (0, 0, 6.6, 0.95)):
        p.pedra("folha" if z > 4.75 else "folha2", (x, y, z), (r, r, r * 0.85), div=1, ruido=0.14)
    for i in range(7):
        a = i * 0.9; p.pedra("brilho", (1.35 * cos(a), 1.35 * sin(a), 4.6 + (i * 5 % 7) * 0.28), 0.13, div=1, ruido=0.1)
with k.peca("dote_coruja") as p:  # a coruja de luz que acompanha
    p.torno("brilho", [(0.0, -0.17), (0.09, -0.13), (0.12, 0.0), (0.09, 0.09), (0.0, 0.1)], seg=8, esc=(1, 0.9)); p.esfera("brilho", (0, -0.01, 0.17), (0.14, 0.12, 0.11), seg=8)
    for s in (-1, 1):
        p.esfera("la", (s * 0.06, -0.11, 0.18), (0.048, 0.02, 0.048), seg=8); p.esfera("preto", (s * 0.06, -0.13, 0.18), (0.02, 0.01, 0.026), seg=6); p.cone("brilho", (s * 0.1, 0, 0.29), 0.035, 0.0, 0.1, rot=(0, s * 25, 0), seg=4)
        p.casco("brilho", [(s * 0.08, 0, 0.08), (s * 0.08, 0.03, -0.05), (s * 0.4, 0.05, 0.2), (s * 0.44, 0.03, 0.1), (s * 0.3, 0.02, -0.03)])
    p.casco("sol", [(-0.02, -0.12, 0.15), (0.02, -0.12, 0.15), (0, -0.16, 0.12), (0, -0.11, 0.1)])
with k.peca("gema") as p:  # pedra lapidada, 0,5 m: o jogo encolhe e pinta
    p.casco("brilho", [(0.25 * cos(i * pi / 3), 0.25 * sin(i * pi / 3), 0.32) for i in range(6)] + [(0.16 * cos(i * pi / 3 + 0.52), 0.16 * sin(i * pi / 3 + 0.52), 0.46) for i in range(6)] + [(0, 0, 0.0)])

k.exportar(sys.argv[1])
