"""Convivio: a Roda da Berenice, a corrida de montarias, a horta do quintal e as festas de cada estacao."""
import math
import sys
from math import cos, pi, sin
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

pal = {"areia": "#eac98a", "areia2": "#d8ac66", "pedra": "#a8a2a0", "pedra2": "#827c80", "madeira": "#b0703c", "madeira2": "#74462a", "vermelho": "#e8483c", "creme": "#fff2d6", "azul": "#3a86d8", "amarelo": "#ffc83a", "ouro": "#f0ac34", "ouro2": "#c47a22",
       "roxo": "#7a4ac0", "corda": "#ecd9ac", "ferro": "#5b6478", "luz": "#fff0b0", "verde": "#5fb03c", "rosa": "#ff7fb0", "preto": "#26222c", "laranja": "#ff8a2c", "laranja2": "#d8641c", "lama": "#7a5236", "lama2": "#5e3d28"}
k = Kit(pal, 0.9)


def no_ar(r, a, z=0.0):
    return (sin(a) * r, -cos(a) * r, z)


# ------------------------------------------------------------------ a roda da semana
with k.peca("arena_roda") as p:
    p.torno("areia", [(0.01, 0.07), (14.9, 0.07), (15.2, 0.0)], seg=32)
    for r in (5.2, 10.0):  # os aneis marcam ate onde vao as ondas do chefe
        p.torno("areia2", [(r - 0.16, 0.06), (r - 0.13, 0.1), (r + 0.13, 0.1), (r + 0.16, 0.06)], seg=32)
    p.placa("areia2", [((2.3 if i % 2 else 4.0) * sin(i * pi / 8), (2.3 if i % 2 else 4.0) * cos(i * pi / 8)) for i in range(16)], 0.05, pos=(0, 0, 0.085), rot=(90, 0, 0))
    p.cone("vermelho", (0, 0, 0.1), 1.25, 1.2, 0.06, seg=14)
    n = 44
    for i in range(n):
        a = 2 * pi * i / n
        if min(abs(math.remainder(a - q * pi / 2, 2 * pi)) for q in range(4)) < 0.13:
            continue
        x, y, _ = no_ar(15.6, a); p.caixa("pedra" if i % 3 else "pedra2", (x, y, 0.2), (1.9, 0.62, 0.46 + 0.1 * ((i * 7) % 3)), rot=(0, 0, math.degrees(a)), bisel=0.07)

with k.peca("arena_banco") as p:
    for i in range(3):
        y, z = -0.95 + i * 0.95, 0.5 + i * 0.5
        p.caixa("vermelho" if i % 2 == 0 else "creme", (0, y, z), (6.2, 0.84, 0.12), bisel=0.03); p.caixa("madeira2", (0, y - 0.36, z - 0.2), (6.0, 0.08, 0.3), bisel=0)
        for x in (-2.8, 0, 2.8):
            p.caixa("madeira", (x, y, z / 2 - 0.03), (0.16, 0.7, z - 0.06), bisel=0.02)
    for x in (-3.0, 3.0):
        p.capsula("madeira2", (x, 1.35, 0), (x, 1.35, 3.3), 0.07, seg=6); p.capsula("madeira2", (x, -1.35, 0), (x, -1.35, 2.7), 0.06, seg=6); p.esfera("ouro", (x, 1.35, 3.36), 0.13, seg=8); p.esfera("ouro", (x, -1.35, 2.76), 0.11, seg=8)
    for i in range(6):  # toldo listrado
        x0, x1 = -3.05 + i * 6.1 / 6, -3.05 + (i + 1) * 6.1 / 6; m = "azul" if i % 2 else "creme"
        p.casco(m, [(x0, 1.4, 3.3), (x1, 1.4, 3.3), (x0, -1.4, 2.68), (x1, -1.4, 2.68), (x0, 1.4, 3.24), (x1, 1.4, 3.24), (x0, -1.4, 2.62), (x1, -1.4, 2.62)]); p.casco(m, [(x0, -1.4, 2.68), (x1, -1.4, 2.68), ((x0 + x1) / 2, -1.44, 2.3), (x0, -1.44, 2.66), (x1, -1.44, 2.66)])

with k.peca("gongo") as p:
    for s in (-1, 1):
        p.capsula("vermelho", (s * 1.35, 0, 0), (s * 1.3, 0, 2.95), 0.12, 0.1, seg=7); p.caixa("pedra2", (s * 1.35, 0, 0.12), (0.62, 0.7, 0.24), bisel=0.05); p.esfera("ouro", (s * 1.62, 0, 3.12), 0.13, seg=8)
    p.torno("vermelho", [(0.1, -1.62), (0.13, -0.8), (0.13, 0.8), (0.1, 1.62)], seg=7, pos=(0, 0, 3.04), rot=(0, 90, 0))
    p.capsula("madeira2", (1.72, -0.22, 0.02), (1.42, -0.16, 1.5), 0.045, seg=6); p.esfera("creme", (1.4, -0.16, 1.6), 0.19, seg=9); p.torno("vermelho", [(0.17, -0.03), (0.2, 0), (0.17, 0.03)], seg=9, pos=(1.4, -0.16, 1.6), rot=(0, -11, 0))

with k.peca("gongo_disco") as p:  # o eixo e a trave: gira balancando
    for s in (-1, 1):
        p.capsula("corda", (s * 0.52, 0, -0.08), (s * 0.45, 0, -0.52), 0.03, seg=5)
    p.torno("ouro", [(0.01, 0.1), (0.3, 0.12), (0.36, 0.06), (0.86, 0.05), (1.04, -0.02), (1.06, -0.1), (0.98, -0.1), (0.8, -0.03), (0.01, -0.03)], seg=18, pos=(0, 0, -1.42), rot=(90, 0, 0))
    p.torno("ouro2", [(0.6, 0.055), (0.66, 0.075), (0.72, 0.055)], seg=18, pos=(0, 0, -1.42), rot=(90, 0, 0))

for nome, cores, bola in (("arena_mastro", ("vermelho", "amarelo"), "ouro"), ("arena_mastro2", ("azul", "creme"), "creme")):
    with k.peca(nome) as p:
        p.cone("pedra2", (0, 0, 0.14), 0.34, 0.26, 0.28, seg=8); p.capsula("madeira", (0, 0, 0.1), (0, 0, 4.5), 0.075, 0.055, seg=6); p.esfera(bola, (0, 0, 4.62), 0.15, seg=8)
        for i in range(5):  # flamula em pontas, cada faixa de uma cor
            x0, x1 = 0.05 + i * 0.36, 0.05 + (i + 1) * 0.36; h0, h1 = 0.62 * (1 - i / 5.4), 0.62 * (1 - (i + 1) / 5.4); y0, y1 = 0.1 * sin(i * 1.3), 0.1 * sin((i + 1) * 1.3)
            p.casco(cores[i % 2], [(x0, y0 - 0.02, 4.1 + h0 / 2), (x0, y0 + 0.02, 4.1 - h0 / 2), (x1, y1 - 0.02, 4.1 + h1 / 2), (x1, y1 + 0.02, 4.1 - h1 / 2), (x0, y0 + 0.02, 4.1 + h0 / 2), (x1, y1 + 0.02, 4.1 + h1 / 2)])
        for i in range(4):
            p.torno(cores[i % 2], [(0.085, 0), (0.1, 0.12), (0.085, 0.24)], seg=6, pos=(0, 0, 0.9 + i * 0.26))

with k.peca("arena_cartaz") as p:
    p.cone("madeira2", (0, 0, 0.2), 1.72, 1.62, 0.4, seg=12); p.cone("vermelho", (0, 0, 0.44), 1.5, 1.46, 0.08, seg=12); p.torno("ouro", [(1.5, 0.38), (1.62, 0.44), (1.5, 0.5)], seg=12)
    for s in (-1, 1):
        p.capsula("madeira", (s * 1.75, 0.95, 0), (s * 1.75, 0.95, 4.1), 0.1, seg=6); p.esfera("ouro", (s * 1.75, 0.95, 4.2), 0.17, seg=8)
    p.caixa("madeira2", (0, 1.0, 2.35), (3.5, 0.1, 3.1), bisel=0.03); p.caixa("creme", (0, 0.93, 2.35), (3.2, 0.06, 2.8), bisel=0)
    for i in range(12):  # raios de sol atras do bicho
        a0, a1 = 2 * pi * i / 12, 2 * pi * (i + 0.5) / 12; p.placa("amarelo", [(0.35 * cos(a0), 0.35 * sin(a0)), (1.36 * cos(a0), 1.36 * sin(a0)), (1.36 * cos(a1), 1.36 * sin(a1)), (0.35 * cos(a1), 0.35 * sin(a1))], 0.03, pos=(0, 0.89, 2.3))
    p.casco("vermelho", [(-1.95, 0.8, 4.5), (1.95, 0.8, 4.5), (-1.95, 0.8, 3.85), (1.95, 0.8, 3.85), (-1.95, 0.98, 4.5), (1.95, 0.98, 4.5), (-1.95, 0.98, 3.85), (1.95, 0.98, 3.85)]); p.placa("ouro", [((0.12 if i % 2 else 0.27) * sin(i * pi / 5), (0.12 if i % 2 else 0.27) * cos(i * pi / 5)) for i in range(10)], 0.05, pos=(0, 0.77, 4.17))
    for s in (-1, 1):
        for x in (0.75, 1.35):
            p.placa("creme", [((0.07 if i % 2 else 0.15) * sin(i * pi / 5), (0.07 if i % 2 else 0.15) * cos(i * pi / 5)) for i in range(10)], 0.05, pos=(s * x, 0.77, 4.17))
    for i in range(5):  # luzes da ribalta
        a = (i - 2) * 0.42; x, y, _ = no_ar(1.6, a); p.cone("ferro", (x, y, 0.5), 0.1, 0.13, 0.16, seg=7); p.esfera("luz", (x, y, 0.6), 0.1, seg=7)

with k.peca("megafone") as p:
    for a in (0.4, 2.5, 4.6):
        p.capsula("ferro", (0, 0, 1.0), (cos(a) * 0.5, sin(a) * 0.5, 0), 0.035, seg=5)
    p.torno("vermelho", [(0.1, 0.75), (0.13, 0.5), (0.24, 0.1), (0.42, -0.35), (0.62, -0.7)], seg=12, pos=(0, 0, 1.28), rot=(78, 0, 0)); p.torno("creme", [(0.6, -0.68), (0.68, -0.76), (0.66, -0.8), (0.58, -0.72)], seg=12, pos=(0, 0, 1.28), rot=(78, 0, 0)); p.torno("preto", [(0.01, -0.5), (0.5, -0.54), (0.6, -0.71)], seg=12, pos=(0, 0, 1.28), rot=(78, 0, 0))
    p.torno("ouro", [(0.12, 0.72), (0.17, 0.78), (0.12, 0.84), (0.02, 0.84)], seg=10, pos=(0, 0, 1.28), rot=(78, 0, 0)); p.capsula("ferro", (0, 0.1, 1.2), (0, 0.14, 0.92), 0.05, seg=6)

# ------------------------------------------------------------------ corrida de montarias
with k.peca("pista_largada") as p:
    for s in (-1, 1):
        x = s * 4.3; p.cone("pedra2", (x, 0, 0.18), 0.55, 0.44, 0.36, seg=8); p.capsula("madeira", (x, 0, 0.2), (x, 0, 4.7), 0.17, 0.14, seg=7); p.esfera("ouro", (x, 0, 4.95), 0.26, seg=9)
        for i in range(3):
            p.torno("vermelho" if i % 2 == 0 else "creme", [(0.185, 0), (0.21, 0.18), (0.185, 0.36)], seg=7, pos=(x, 0, 1.0 + i * 0.4))
        p.capsula("madeira2", (x, 0, 3.4), (x - s * 0.95, 0, 4.25), 0.07, seg=5); p.torno("amarelo", [(0.3, 0.02), (0.36, 0.09), (0.3, 0.16), (0.2, 0.09)], seg=9, pos=(x, -0.2, 2.75), rot=(90, 0, 0))  # ferradura
        p.caixa("ferro", (x, -0.3, 2.42), (0.2, 0.12, 0.2), bisel=0)
    for i in range(12):  # faixa xadrez
        for j in range(2):
            p.caixa("preto" if (i + j) % 2 else "creme", (-3.85 + i * 0.7, 0, 4.1 + j * 0.42), (0.7, 0.14, 0.42), bisel=0)
    p.caixa("vermelho", (0, 0, 4.98), (8.6, 0.18, 0.14), bisel=0.03); p.caixa("vermelho", (0, 0, 3.82), (8.6, 0.18, 0.14), bisel=0.03)
    for i in range(12):
        for j in range(2):
            p.caixa("preto" if (i + j) % 2 else "creme", (-3.6 + i * 0.6545, 0.25 - j * 0.5, 0.03), (0.6545, 0.5, 0.06), bisel=0)

with k.peca("pista_arco") as p:
    for s in (-1, 1):
        p.capsula("creme", (s * 3.9, 0, 0), (s * 3.75, 0, 2.6), 0.1, 0.08, seg=6); p.cone("azul", (s * 3.9, 0, 0.1), 0.24, 0.2, 0.2, seg=7)
    ant = None
    for i in range(9):  # corda em barriga com bandeirinhas
        t = i / 8; x = -3.75 + 7.5 * t; z = 3.0 - 0.55 * (1 - (2 * t - 1) ** 2)
        if ant:
            p.capsula("corda", ant, (x, 0, z), 0.025, seg=4); mx, mz = (ant[0] + x) / 2, (ant[2] + z) / 2; c = ("vermelho", "amarelo", "azul", "creme")[i % 4]; p.casco(c, [(mx - 0.3, -0.015, mz), (mx + 0.3, -0.015, mz), (mx, -0.015, mz - 0.62), (mx - 0.3, 0.015, mz), (mx + 0.3, 0.015, mz), (mx, 0.015, mz - 0.62)])
        ant = (x, 0, z)
    for s in (-1, 1):
        p.capsula("creme", (s * 3.75, 0, 2.6), (s * 3.75, 0, 3.05), 0.08, seg=6); p.esfera("vermelho", (s * 3.75, 0, 3.12), 0.14, seg=8)

with k.peca("pista_cerca") as p:
    for x in (-3.4, -1.13, 1.13, 3.4):
        p.caixa("creme", (x, 0, 0.34), (0.16, 0.16, 0.68), bisel=0.03)
    for i in range(3):
        for j in range(3):
            p.caixa("vermelho" if (i + j) % 2 == 0 else "creme", (-2.27 + i * 2.27 + (j - 1) * 0.757, 0, 0.52), (0.757, 0.12, 0.17), bisel=0.02)
        p.caixa("creme", (-2.27 + i * 2.27, 0, 0.25), (2.2, 0.08, 0.1), bisel=0.015)
    for x in (-3.4, 3.4):
        p.esfera("vermelho", (x, 0, 0.76), 0.13, seg=8)

with k.peca("pista_cenoura") as p:
    p.torno("laranja", [(0.02, -0.52), (0.1, -0.34), (0.19, 0.0), (0.25, 0.26), (0.2, 0.38), (0.05, 0.42)], seg=8, pos=(0, 0, 0.62))
    for z, r in ((0.4, 0.145), (0.62, 0.205), (0.78, 0.245)):
        p.torno("laranja2", [(r, -0.018), (r + 0.015, 0), (r, 0.018)], seg=8, pos=(0, 0, z))
    for i in range(5):
        a = 2 * pi * i / 5; p.casco("verde", [(0, 0, 1.0), (cos(a) * 0.12, sin(a) * 0.12, 1.12), (cos(a + 0.5) * 0.12, sin(a + 0.5) * 0.12, 1.14), (cos(a + 0.25) * 0.3, sin(a + 0.25) * 0.3, 1.5)])

with k.peca("pista_lama") as p:
    r = [1.55, 1.8, 1.5, 1.85, 1.65, 1.9, 1.5, 1.75, 1.6, 1.85]
    p.placa("lama", [(r[i] * cos(i * pi / 5), r[i] * sin(i * pi / 5)) for i in range(10)], 0.06, pos=(0, 0, 0.05), rot=(90, 0, 0)); p.placa("lama2", [(r[i] * 0.62 * cos(i * pi / 5 + 0.2) + 0.2, r[i] * 0.55 * sin(i * pi / 5 + 0.2)) for i in range(10)], 0.05, pos=(0, 0, 0.075), rot=(90, 0, 0))
    for x, y, q in ((0.9, 0.6, 0.12), (-0.8, 0.9, 0.09), (-0.5, -0.9, 0.13), (1.1, -0.5, 0.08)):
        p.esfera("lama2", (x, y, 0.08), q, seg=6)

with k.peca("pista_marco") as p:
    p.capsula("creme", (0, 0, 0), (0, 0, 1.15), 0.05, seg=5); p.torno("vermelho", [(0.055, 0), (0.07, 0.1), (0.055, 0.2)], seg=5, pos=(0, 0, 0.7)); p.casco("amarelo", [(0.04, -0.015, 1.12), (0.04, -0.015, 0.8), (0.46, -0.015, 0.96), (0.04, 0.015, 1.12), (0.04, 0.015, 0.8), (0.46, 0.015, 0.96)])

k.exportar(sys.argv[1])
