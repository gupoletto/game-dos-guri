"""A plantacao do quintal: canteiro, dez culturas (verde e madura), a colheita, os pratos da roca e o regador.
Cada `planta_*` ja vem arrumada no tamanho do canteiro (1,7 x 1,1 m); a frente e -Y."""
import math
import sys
from math import cos, pi, sin
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

k = Kit({
    "terra": "#7a4e30", "terra2": "#5a3822", "molhada": "#4a2c1c", "madeira": "#b0703c", "madeira2": "#74462a", "verde": "#5fb03c", "verde2": "#3f8a34", "verde3": "#9ad24a", "palha": "#e8c86a",
    "rosa": "#f0427a", "creme": "#fff2d6", "laranja": "#ff8420", "laranja2": "#e0641a", "vermelho": "#ec3424", "vermelho2": "#b8241c", "amarelo": "#ffd02c", "milho": "#ffc22c", "lua": "#cfd8ff", "lua2": "#8f7ae8", "brilho": "#e6ecff",
    "listra": "#1b4a22", "polpa": "#ff5a5a", "preto": "#26222c", "barro": "#b8683c", "barro2": "#8c4a28", "lousa": "#f4efe6", "sopa": "#f0a030", "ferro": "#8f9bb0", "ferro2": "#5b6478", "azul": "#4a9ae0", "roxo": "#7a4ac0", "vidro": "#dff0f8",
}, 0.85)
FILAS = [(-0.56, -0.24), (0.0, -0.24), (0.56, -0.24), (-0.56, 0.26), (0.0, 0.26), (0.56, 0.26)]
PAR = [(-0.4, 0.0), (0.42, 0.04)]


def folhas(p, x, y, z, n, comp, larg, sobe=0.6, mat="verde", giro=0.0):
    for i in range(n):
        a = giro + i * 2 * pi / n; r = comp; dx, dy = cos(a), sin(a)
        p.casco(mat, [(x + dx * r * 0.1, y + dy * r * 0.1, z), (x + dx * r * 0.55 - dy * larg, y + dy * r * 0.55 + dx * larg, z + sobe * r * 0.8), (x + dx * r * 0.55 + dy * larg, y + dy * r * 0.55 - dx * larg, z + sobe * r * 0.8), (x + dx * r, y + dy * r, z + sobe * r), (x + dx * r * 0.5, y + dy * r * 0.5, z + sobe * r * 0.55)])


# ---------------------------------------------------------------- o que se colhe (centro no meio do fruto)
def rabanete(p, x, y, z, e=1.0, pe=True):
    p.esfera("rosa", (x, y, z), (0.1 * e, 0.1 * e, 0.105 * e), seg=8); p.cone("creme", (x, y, z - 0.13 * e), 0.012 * e, 0.045 * e, 0.09 * e, seg=6)
    if pe: folhas(p, x, y, z + 0.08 * e, 4, 0.24 * e, 0.05 * e, 1.2)

def alface(p, x, y, z, e=1.0):
    folhas(p, x, y, z - 0.08 * e, 6, 0.27 * e, 0.13 * e, 0.45, "verde"); folhas(p, x, y, z - 0.04 * e, 5, 0.2 * e, 0.1 * e, 0.95, "verde3", 0.4); p.pedra("verde3", (x, y, z + 0.05 * e), (0.1 * e, 0.1 * e, 0.1 * e), div=1, ruido=0.2)

def cenoura(p, x, y, z, e=1.0, deitada=False):
    p.cone("laranja", (x, y, z - 0.08 * e), 0.02 * e, 0.095 * e, 0.36 * e, seg=8); p.cone("laranja2", (x, y, z + 0.02 * e), 0.075 * e, 0.079 * e, 0.018 * e, seg=8); folhas(p, x, y, z + 0.1 * e, 5, 0.2 * e, 0.03 * e, 1.9, "verde")

def tomate(p, x, y, z, e=1.0):
    p.esfera("vermelho", (x, y, z), (0.12 * e, 0.12 * e, 0.1 * e), seg=9); folhas(p, x, y, z + 0.085 * e, 5, 0.1 * e, 0.024 * e, 0.1, "verde2"); p.capsula("verde2", (x, y, z + 0.08 * e), (x + 0.01, y, z + 0.15 * e), 0.012 * e, seg=4)

def milho(p, x, y, z, e=1.0, tomba=0.0):
    s, c = sin(tomba), cos(tomba); q = lambda h, d=0.0: (x + s * h * e + c * d * e, y, z + c * h * e - s * d * e)
    p.capsula("milho", q(-0.14), q(0.16), 0.072 * e, 0.04 * e, seg=8); [p.capsula("palha", q(-0.05 + i * 0.055, -0.05), q(-0.05 + i * 0.055, 0.05), 0.055 * e, 0.055 * e, seg=7) for i in ()]
    for d in (-1, 1): p.casco("verde3", [q(-0.2), q(-0.1, d * 0.1), q(0.1, d * 0.14), (q(0.0, d * 0.05)[0], y - 0.09 * e, q(0.0, d * 0.05)[2]), (q(0.0, d * 0.05)[0], y + 0.09 * e, q(0.0, d * 0.05)[2]), q(0.02, d * 0.045)])

def morango(p, x, y, z, e=1.0):
    p.cone("vermelho", (x, y, z), 0.02 * e, 0.095 * e, 0.17 * e, seg=8); p.esfera("vermelho", (x, y, z + 0.075 * e), (0.094 * e, 0.094 * e, 0.045 * e), seg=8); folhas(p, x, y, z + 0.1 * e, 5, 0.12 * e, 0.032 * e, 0.12, "verde")
    for i in range(6): a = i * pi / 3 + 0.3; h = 0.05 if i % 2 else -0.01; r = 0.083 if i % 2 else 0.056; p.caixa("amarelo", (x + cos(a) * r * e, y + sin(a) * r * e, z + h * e), (0.018 * e,) * 3, bisel=0)

def abobora(p, x, y, z, e=1.0):
    for i in range(7): a = i * 2 * pi / 7; p.esfera("laranja" if i % 2 else "laranja2", (x + cos(a) * 0.12 * e, y + sin(a) * 0.12 * e, z), (0.13 * e, 0.13 * e, 0.17 * e), seg=8)
    p.capsula("verde2", (x, y, z + 0.13 * e), (x + 0.05 * e, y, z + 0.27 * e), 0.035 * e, 0.025 * e, seg=5)

def pimenta(p, x, y, z, e=1.0):
    p.capsula("vermelho", (x, y, z + 0.08 * e), (x + 0.02 * e, y, z - 0.06 * e), 0.042 * e, 0.03 * e, seg=7); p.capsula("vermelho2", (x + 0.02 * e, y, z - 0.06 * e), (x + 0.07 * e, y, z - 0.16 * e), 0.03 * e, 0.008 * e, seg=6); p.cone("verde2", (x, y, z + 0.115 * e), 0.045 * e, 0.012 * e, 0.05 * e, seg=6)

def melancia(p, x, y, z, e=1.0):
    p.esfera("verde", (x, y, z), (0.27 * e, 0.2 * e, 0.2 * e), seg=12)
    for i in range(6): a = i * pi / 3 + 0.2; p.casco("listra", [(x + u * e, y + cos(a + d) * r * e, z + sin(a + d) * r * e) for u, r, d in ((-0.24, 0.1, 0), (-0.12, 0.195, 0.16), (-0.12, 0.195, -0.16), (0.02, 0.213, 0.1), (0.02, 0.213, -0.1), (0.13, 0.192, 0.17), (0.13, 0.192, -0.13), (0.24, 0.1, 0), (0.0, 0.17, 0))])

def lua(p, x, y, z, e=1.0):
    for i in range(6): a = i * pi / 3; p.casco("lua", [(x, y, z), (x + cos(a - 0.4) * 0.13 * e, y + sin(a - 0.4) * 0.13 * e, z + 0.07 * e), (x + cos(a + 0.4) * 0.13 * e, y + sin(a + 0.4) * 0.13 * e, z + 0.07 * e), (x + cos(a) * 0.23 * e, y + sin(a) * 0.23 * e, z + 0.13 * e), (x + cos(a) * 0.1 * e, y + sin(a) * 0.1 * e, z - 0.015 * e)])
    for i in range(5): a = i * 2 * pi / 5 + 0.3; p.capsula("lua2", (x, y, z + 0.02 * e), (x + cos(a) * 0.06 * e, y + sin(a) * 0.06 * e, z + 0.15 * e), 0.011 * e, seg=4)
    p.esfera("brilho", (x, y, z + 0.05 * e), 0.05 * e, seg=7)


# ---------------------------------------------------------------- as plantas no canteiro
def p_rabanete(p, m):
    for i, (x, y) in enumerate(FILAS): (rabanete(p, x, y, 0.33, 1.25, False) if m else None); folhas(p, x, y, 0.3 + 0.12 * m, 5, 0.3, 0.06, 1.0, "verde", i)
def p_alface(p, m):
    for x, y in FILAS: alface(p, x, y, 0.4, 1.0 if m else 0.62)
def p_cenoura(p, m):
    for i, (x, y) in enumerate(FILAS): (p.cone("laranja", (x, y, 0.33), 0.1, 0.085, 0.1, seg=8) if m else None); folhas(p, x, y, 0.34, 6, 0.24, 0.035, 1.9, "verde", i)
def pe(p, x, y, alto, mat="verde", copa=0.2):
    p.capsula("madeira", (x, y, 0.28), (x, y, alto + 0.12), 0.018, seg=4); [p.pedra(mat if i % 2 else "verde2", (x + 0.06 * cos(i * 2.2), y + 0.06 * sin(i * 2.2), 0.42 + i * (alto - 0.42) / 3), (copa, copa * 0.9, 0.17), div=1, ruido=0.25) for i in range(4)]
def p_tomate(p, m):
    for j, (x, y) in enumerate(FILAS[:3] + FILAS[3:]):
        pe(p, x, y, 0.92, copa=0.16)
        if m: [tomate(p, x + 0.17 * cos(a + j), y + 0.17 * sin(a + j), h, 0.72) for a, h in ((4.4, 0.52), (5.6, 0.74), (1.6, 0.62), (3.0, 0.86))]
def p_milho(p, m):
    for j, (x, y) in enumerate(FILAS):
        h = 1.45 + 0.1 * (j % 3); p.capsula("verde2", (x, y, 0.28), (x, y, h), 0.032, 0.02, seg=5); [p.casco("verde" if i % 2 else "verde3", [(x, y, z), (x + cos(a) * 0.17 - sin(a) * 0.05, y + sin(a) * 0.17 + cos(a) * 0.05, z + 0.2), (x + cos(a) * 0.17 + sin(a) * 0.05, y + sin(a) * 0.17 - cos(a) * 0.05, z + 0.2), (x + cos(a) * 0.36, y + sin(a) * 0.36, z + 0.08), (x + cos(a) * 0.16, y + sin(a) * 0.16, z + 0.15)]) for i, (a, z) in enumerate(((j, 0.42), (j + 2.4, 0.62), (j + 4.4, 0.85), (j + 1.2, 1.05)))]
        if m: milho(p, x + 0.07, y - 0.06, 0.98, 1.0, 0.35); [p.capsula("palha", (x, y, h), (x + 0.07 * cos(a), y + 0.07 * sin(a), h + 0.17), 0.01, seg=4) for a in (0, 1.6, 3.1, 4.7)]
def p_morango(p, m):
    for j, (x, y) in enumerate(FILAS):
        [p.pedra("verde" if i % 2 else "verde2", (x + 0.13 * cos(i * 1.57 + j), y + 0.13 * sin(i * 1.57 + j), 0.42 + 0.03 * (i % 2)), (0.13, 0.12, 0.07), div=1, ruido=0.25) for i in range(4)]
        if m: [morango(p, x + 0.2 * cos(a), y + 0.2 * sin(a), 0.4, 0.95) for a in (4.0, 5.4)]; morango(p, x, y, 0.53, 0.85)
        else: p.pedra("creme", (x, y - 0.04, 0.52), 0.05, div=1); p.pedra("amarelo", (x, y - 0.05, 0.55), 0.022, div=1)
def rama(p, mat="verde"):
    for i, (x, y) in enumerate(((-0.72, -0.3), (-0.05, -0.36), (0.68, -0.32), (-0.68, 0.34), (0.02, 0.36), (0.72, 0.34), (0.0, 0.02))):
        folhas(p, x, y, 0.3, 5, 0.27, 0.11, 0.5, mat if i % 2 else "verde2", i * 0.7); p.pedra("verde2" if i % 2 else mat, (x, y, 0.36), (0.1, 0.1, 0.06), div=1, ruido=0.25)
def p_abobora(p, m):
    rama(p); [abobora(p, x, y, 0.45, 1.15) if m else p.pedra("amarelo", (x, y, 0.42), (0.09, 0.09, 0.07), div=1) for x, y in PAR]
def p_pimenta(p, m):
    for j, (x, y) in enumerate(FILAS):
        pe(p, x, y, 0.66, copa=0.15)
        if m: [pimenta(p, x + 0.18 * cos(a + j), y + 0.18 * sin(a + j), h, 1.0) for a, h in ((4.2, 0.5), (5.5, 0.66), (1.2, 0.58), (2.8, 0.7))]
def p_melancia(p, m):
    rama(p, "verde3"); [melancia(p, x, y, 0.47, 1.1) if m else p.esfera("verde", (x, y, 0.38), (0.1, 0.08, 0.08), seg=8) for x, y in PAR]
def p_lua(p, m):
    for j, (x, y) in enumerate(FILAS[1::2] + [(-0.4, -0.05)]):
        p.capsula("verde2", (x, y, 0.28), (x + 0.03, y, 0.84), 0.022, 0.016, seg=5); folhas(p, x, y, 0.3, 4, 0.26, 0.05, 0.7, "verde2", j)
        if m: lua(p, x + 0.03, y, 0.86, 1.15)
        else: p.casco("lua2", [(x + 0.03 + 0.06 * cos(a), y + 0.06 * sin(a), 0.88) for a in (0, 1.57, 3.14, 4.71)] + [(x + 0.03, y, 1.04), (x + 0.03, y, 0.82)])


CULTURAS = {"rabanete": (p_rabanete, rabanete), "alface": (p_alface, alface), "cenoura": (p_cenoura, cenoura), "tomate": (p_tomate, tomate), "milho": (p_milho, milho), "morango": (p_morango, morango), "abobora": (p_abobora, abobora), "pimenta": (p_pimenta, pimenta), "melancia": (p_melancia, melancia), "flor_lua": (p_lua, lua)}
for nome, (planta, fruto) in CULTURAS.items():
    with k.peca(f"planta_{nome}") as p: planta(p, 1)
    with k.peca(f"planta_{nome}_v") as p: planta(p, 0)
    with k.peca(f"fruto_{nome}") as p: fruto(p, 0, 0, 0.2)
with k.peca("planta_broto") as p:
    for i, (x, y) in enumerate(FILAS): p.capsula("verde3", (x, y, 0.26), (x, y, 0.36), 0.014, seg=4); folhas(p, x, y, 0.35, 2, 0.1, 0.035, 0.7, "verde3", i)
with k.peca("jardim_leira") as p:
    for y in (-0.62, 0.62): p.caixa("madeira", (0, y, 0.13), (1.96, 0.12, 0.28), bisel=0.02)
    for x in (-0.92, 0.92): p.caixa("madeira2", (x, 0, 0.13), (0.12, 1.14, 0.26), bisel=0.02)
    p.caixa("terra", (0, 0, 0.12), (1.74, 1.14, 0.22), bisel=0)
    for y in (-0.38, 0.0, 0.38): p.casco("terra2", [(-0.84, y - 0.13, 0.22), (0.84, y - 0.13, 0.22), (-0.84, y + 0.13, 0.22), (0.84, y + 0.13, 0.22), (-0.8, y, 0.3), (0.8, y, 0.3)])
with k.peca("leira_molhada") as p:
    p.caixa("molhada", (0, 0, 0.225), (1.73, 1.13, 0.03), bisel=0)
    for y in (-0.38, 0.0, 0.38): p.casco("molhada", [(-0.845, y - 0.14, 0.225), (0.845, y - 0.14, 0.225), (-0.845, y + 0.14, 0.225), (0.845, y + 0.14, 0.225), (-0.81, y, 0.31), (0.81, y, 0.31)])
with k.peca("ferr_regador") as p:  # cabe na mao: a alca passa pela origem
    p.torno("azul", [(0.13, -0.36), (0.15, -0.34), (0.13, -0.1), (0.12, -0.1), (0.13, -0.33), (0.01, -0.34)], seg=10); p.torno("azul", [(0.09, -0.02), (0.125, -0.02), (0.125, 0.02), (0.09, 0.02)], seg=10, pos=(0, 0, -0.08), rot=(90, 0, 0)); p.capsula("azul", (0, -0.12, -0.3), (0, -0.36, -0.12), 0.035, 0.024, seg=6); p.cone("amarelo", (0, -0.385, -0.1), 0.03, 0.075, 0.06, rot=(55, 0, 0), seg=8)
with k.peca("horta_caixote") as p:  # o caixote de entregas do Seu Nono
    for z in (0.12, 0.3): [p.caixa("madeira", (0, y, z), (0.92, 0.05, 0.13), bisel=0.01) for y in (-0.31, 0.31)]; [p.caixa("madeira", (x, 0, z), (0.05, 0.6, 0.13), bisel=0.01) for x in (-0.44, 0.44)]
    p.caixa("madeira2", (0, 0, 0.05), (0.86, 0.58, 0.05), bisel=0); p.caixa("palha", (0, 0, 0.2), (0.82, 0.54, 0.2), bisel=0.04); abobora(p, -0.2, 0.04, 0.42, 0.8); cenoura(p, 0.12, -0.12, 0.42, 0.9); tomate(p, 0.26, 0.1, 0.38, 0.9); alface(p, 0.06, 0.14, 0.42, 0.7); milho(p, 0.3, -0.12, 0.42, 0.8, 0.4)


# ---------------------------------------------------------------- pratos da roca (mesma escala dos de pesca.py)
def prato(p, r=0.3): p.torno("lousa", [(0.01, 0.0), (r * 0.6, 0.0), (r, 0.05), (r * 0.98, 0.06), (r * 0.6, 0.022), (0.01, 0.022)], seg=14)
def tigela(p, caldo, r=0.27): p.torno("barro", [(0.01, 0.0), (r * 0.55, 0.0), (r, 0.16), (r * 0.94, 0.17), (r * 0.52, 0.02), (0.01, 0.02)], seg=12); p.cone(caldo, (0, 0, 0.135), r * 0.86, r * 0.9, 0.02, seg=12)
with k.peca("prato_sopa") as p: tigela(p, "sopa"); abobora(p, 0, 0.02, 0.16, 0.36); [p.cone("laranja", (x, y, 0.15), 0.035, 0.035, 0.02, seg=7) for x, y in ((0.15, -0.05), (-0.14, -0.08), (0.05, -0.16))]
with k.peca("prato_pamonha") as p:
    prato(p)
    for i, (x, a) in enumerate(((-0.13, 8), (0.0, -4), (0.13, 6))): p.caixa("palha", (x, 0, 0.08), (0.105, 0.34, 0.09), rot=(0, 0, a), bisel=0.02); p.caixa("milho", (x, -0.0, 0.1), (0.075, 0.24, 0.07), rot=(0, 0, a), bisel=0.02); p.caixa("verde3", (x, 0, 0.115), (0.112, 0.035, 0.075), rot=(0, 0, a), bisel=0)
with k.peca("prato_salada") as p: tigela(p, "verde"); [p.pedra(("verde3", "verde", "verde2")[i % 3], (0.13 * cos(i * 1.1), 0.13 * sin(i * 1.1), 0.18 + 0.02 * (i % 2)), (0.09, 0.08, 0.05), div=1, ruido=0.3) for i in range(6)]; [tomate(p, x, y, 0.23, 0.45) for x, y in ((0.1, -0.08), (-0.1, -0.05), (0.0, 0.1))]; [p.cone("laranja", (x, y, 0.23), 0.03, 0.03, 0.015, rot=(20, 0, 0), seg=7) for x, y in ((0.0, -0.15), (0.14, 0.06), (-0.12, 0.08))]
with k.peca("prato_geleia") as p: p.torno("vidro", [(0.01, 0), (0.15, 0), (0.17, 0.04), (0.17, 0.26), (0.13, 0.3), (0.01, 0.3)], seg=10); p.torno("vermelho", [(0.01, 0.03), (0.186, 0.05), (0.186, 0.22), (0.01, 0.22)], seg=10); p.torno("creme", [(0.01, 0.35), (0.15, 0.35), (0.17, 0.3), (0.2, 0.25), (0.13, 0.29)], seg=10); morango(p, 0.02, -0.19, 0.12, 0.7)
with k.peca("prato_molho") as p: tigela(p, "vermelho"); pimenta(p, 0.05, 0.02, 0.24, 0.9); pimenta(p, -0.1, -0.05, 0.21, 0.7); [p.esfera("vermelho2", (x, y, 0.15), 0.025, seg=6) for x, y in ((0.14, -0.1), (-0.05, 0.14), (0.02, -0.16))]
with k.peca("prato_suco") as p: p.torno("vidro", [(0.01, 0), (0.1, 0), (0.105, 0.04), (0.01, 0.04)], seg=10); p.torno("polpa", [(0.01, 0.04), (0.105, 0.04), (0.132, 0.29), (0.01, 0.29)], seg=10); p.torno("vidro", [(0.132, 0.29), (0.14, 0.37), (0.122, 0.37), (0.114, 0.29)], seg=10); p.capsula("amarelo", (0.03, 0, 0.1), (0.1, 0.02, 0.52), 0.014, seg=5); p.casco("polpa", [(-0.22, -0.02, 0.36), (0.0, -0.02, 0.36), (-0.11, -0.02, 0.53), (-0.22, 0.02, 0.36), (0.0, 0.02, 0.36), (-0.11, 0.02, 0.53)]); p.caixa("verde", (-0.11, 0, 0.35), (0.25, 0.05, 0.03), bisel=0)
with k.peca("prato_cha") as p: p.torno("lousa", [(0.01, 0), (0.17, 0.0), (0.24, 0.03), (0.16, 0.025), (0.01, 0.02)], seg=12); p.torno("roxo", [(0.01, 0.03), (0.08, 0.03), (0.15, 0.17), (0.135, 0.17), (0.07, 0.05), (0.01, 0.05)], seg=12); p.cone("lua", (0, 0, 0.15), 0.11, 0.125, 0.015, seg=12); p.torno("roxo", [(0.04, -0.015), (0.06, -0.015), (0.06, 0.015), (0.04, 0.015)], seg=8, pos=(0.18, 0, 0.11), rot=(90, 0, 0)); lua(p, 0, 0, 0.165, 0.42)
k.exportar(sys.argv[1])
