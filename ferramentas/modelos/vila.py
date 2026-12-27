"""A vila que cresce: muralha, portoes, torres, praca, obras e as casas em cada nivel. A frente e -Y (no jogo, +Z)."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from construir import janela, paredes, porta, telhado
from kit import Kit

k = Kit({
    "tronco": "#6e4a30", "folha": "#63a844", "folha2": "#8fc64c", "neve": "#f2f7fb", "pedra": "#a09f9d", "pedra2": "#7d7c7e", "pedra3": "#5f6470", "parede": "#e6d9bd",
    "telhado": "#a4483a", "madeira": "#8a5c38", "madeira2": "#5b3b25", "porta": "#8a5c38", "vidro": "#ffd98a", "metal": "#9aa3ae", "ouro": "#e3b341", "tecido": "#a83a44", "tecido2": "#efe3c8",
    "terra": "#6b4c33", "vermelho": "#cf3b3b", "azul": "#4d7fd6", "roxo": "#8f56c9", "amarelo": "#f2cb4a", "rosa": "#e88bb0", "preto": "#26242b", "brilho": "#86efff", "fogo": "#ff9a3c", "verde": "#69d17c",
    "palha": "#d8b45c", "aqua": "#5cc8f0",
}, 0.8)
R, S_, C_, PI2 = math.radians, math.sin, math.cos, math.pi * 2
CORES = ("vermelho", "amarelo", "azul", "verde", "rosa", "roxo")


# ---------------------------------------------------------------- muralha
L = 7.55  # um lance; o jogo estica para caber entre as torres
def toras(p, x0, x1, alto, raio=0.24, passo=0.46):
    n = round((x1 - x0) / passo)
    for i in range(n):
        x, h = x0 + (i + 0.5) * (x1 - x0) / n, alto + p.rng.uniform(-0.16, 0.16)
        mat = "madeira" if p.rng.random() < 0.7 else "tronco"
        p.cone(mat, (x, p.rng.uniform(-0.05, 0.05), h / 2 - 0.15), raio, raio * 0.94, h + 0.3, seg=6)
        p.cone("tecido2", (x, 0, h + 0.2), raio * 0.94, 0.02, 0.42, seg=6)

def blocos(p, x0, x1, z0, z1, y, mat="pedra2", n=7):
    """Pedras que saltam do muro, para a parede nao ficar lisa."""
    for _ in range(n):
        w, h = p.rng.uniform(0.45, 0.8), p.rng.uniform(0.22, 0.34)
        p.caixa(mat, (p.rng.uniform(x0 + 0.5, x1 - 0.5), y, p.rng.uniform(z0, z1)), (w, 0.12, h), bisel=0.03)

def ameias(p, x0, x1, z, y, w=0.62, h=0.6, prof=0.36, mat="pedra", n=6):
    for i in range(n):
        p.caixa(mat, (x0 + (i + 0.5) * (x1 - x0) / n, y, z + h / 2), (w, prof, h), bisel=0.04)

def estandarte(p, x, y, z, w=0.8, h=1.7, mat="tecido"):
    p.placa(mat, [(-w / 2, 0), (w / 2, 0), (w / 2, -h * 0.8), (0, -h), (-w / 2, -h * 0.8)], 0.05, pos=(x, y, z))
    p.pedra("ouro", (x, y - 0.05, z - h * 0.42), (w * 0.24, 0.04, w * 0.24), div=1, ruido=0)
    p.capsula("madeira2", (x - w / 2 - 0.08, y, z + 0.03), (x + w / 2 + 0.08, y, z + 0.03), 0.04, seg=5)

def tocha(p, x, y, z):
    p.capsula("madeira2", (x, y, z), (x, y - 0.22, z + 0.42), 0.045, seg=5)
    p.cone("preto", (x, y - 0.24, z + 0.46), 0.1, 0.13, 0.1, seg=6)
    p.pedra("fogo", (x, y - 0.25, z + 0.66), (0.12, 0.12, 0.2), div=1, ruido=0.12)

with k.peca("muro_1") as p:
    toras(p, -L / 2, L / 2, 2.15)
    p.caixa("madeira2", (0, 0.3, 1.45), (L, 0.16, 0.2), bisel=0.03); p.caixa("madeira2", (0, 0.3, 0.6), (L, 0.16, 0.2), bisel=0.03)
with k.peca("muro_2") as p:
    toras(p, -L / 2, L / 2, 2.95, 0.26, 0.5)
    p.caixa("metal", (0, -0.27, 2.2), (L, 0.07, 0.2), bisel=0.02); p.caixa("metal", (0, -0.27, 0.8), (L, 0.07, 0.2), bisel=0.02)
    p.caixa("madeira", (0, 0.75, 1.75), (L, 0.95, 0.12), bisel=0.03)
    for x in (-3, -1, 1, 3):
        p.capsula("madeira2", (x, 1.1, -0.1), (x, 1.1, 1.7), 0.09, seg=5); p.capsula("madeira2", (x, 0.3, 0.9), (x, 1.1, 1.65), 0.06, seg=5)
with k.peca("muro_3") as p:
    p.caixa("pedra", (0, 0, 1.4), (L, 1.1, 3.0), bisel=0.03); p.caixa("pedra2", (0, 0, 0.15), (L, 1.4, 0.7), bisel=0.08)
    blocos(p, -L / 2, L / 2, 0.8, 2.6, -0.56, n=9); blocos(p, -L / 2, L / 2, 0.8, 2.6, 0.56, n=5)
    p.caixa("pedra2", (0, -0.1, 2.98), (L, 1.35, 0.18), bisel=0.04); ameias(p, -L / 2, L / 2, 3.05, -0.55)
with k.peca("muro_4") as p:
    p.caixa("pedra", (0, 0, 1.75), (L, 1.25, 3.7), bisel=0.03); p.caixa("pedra2", (0, 0, 0.2), (L, 1.6, 0.8), bisel=0.08)
    blocos(p, -L / 2, L / 2, 0.9, 3.2, -0.63, n=10); blocos(p, -L / 2, L / 2, 0.9, 3.2, 0.63, n=5)
    for x in (-L / 2 + 0.5, L / 2 - 0.5):
        p.caixa("pedra2", (x, -0.72, 1.3), (0.8, 0.6, 2.8), topo=(0.9, 0.35), bisel=0.05)
    p.caixa("pedra2", (0, -0.1, 3.68), (L, 1.55, 0.2), bisel=0.04); ameias(p, -L / 2, L / 2, 3.78, -0.65, h=0.7, prof=0.4)
    estandarte(p, 0, -0.74, 3.1, 1.0, 2.0)
with k.peca("muro_5") as p:
    p.caixa("pedra2", (0, 0, 2.15), (L, 1.35, 4.5), bisel=0.03); p.caixa("pedra3", (0, 0, 0.3), (L, 1.75, 1.1), bisel=0.1)
    blocos(p, -L / 2, L / 2, 1.1, 3.9, -0.68, "pedra", 10); blocos(p, -L / 2, L / 2, 1.1, 3.9, 0.68, "pedra", 5)
    for x in (-L / 2 + 0.55, L / 2 - 0.55):
        p.caixa("pedra3", (x, -0.8, 1.9), (0.9, 0.7, 4.0), topo=(0.85, 0.4), bisel=0.06); p.caixa("ouro", (x, -0.72, 3.95), (1.0, 0.45, 0.16), bisel=0.03)
    p.caixa("ouro", (0, -0.7, 4.25), (L, 0.12, 0.14), bisel=0.02)
    p.caixa("pedra3", (0, -0.12, 4.5), (L, 1.75, 0.24), bisel=0.05); ameias(p, -L / 2, L / 2, 4.62, -0.75, 0.7, 0.8, 0.45, "pedra2")
    estandarte(p, 0, -0.84, 3.85, 1.3, 2.5); tocha(p, -1.7, -0.7, 2.3); tocha(p, 1.7, -0.7, 2.3)

# ---------------------------------------------------------------- portoes: o vao tem 5.4 m e a peca vai ate onde comeca a torre
V = 2.7
def batente(p, alto, mat, larg=1.9, prof=1.3):
    for s in (-1, 1):
        p.caixa(mat, (s * (V + larg / 2), 0, alto / 2 - 0.15), (larg, prof, alto + 0.3), bisel=0.05)
with k.peca("portao_1") as p:
    for s in (-1, 1):
        for i in range(4):
            p.cone("madeira", (s * (V + 0.24 + i * 0.46), 0, 1.35), 0.26, 0.24, 3.0 - i * 0.12, seg=6); p.cone("tecido2", (s * (V + 0.24 + i * 0.46), 0, 3.02 - i * 0.06), 0.24, 0.02, 0.4, seg=6)
    p.capsula("madeira2", (-V - 0.4, 0, 3.1), (V + 0.4, 0, 3.1), 0.2, seg=6)
    p.pedra("tecido2", (0, -0.24, 3.15), (0.32, 0.22, 0.28), div=1, ruido=0.05); p.capsula("tecido2", (0.25, -0.2, 3.3), (0.62, -0.2, 3.72), 0.08, 0.02, seg=5, esp=True)
with k.peca("portao_2") as p:
    batente(p, 3.7, "madeira2", prof=0.9)
    for s in (-1, 1):
        for z in (0.7, 1.9, 3.1):
            p.caixa("metal", (s * (V + 0.95), -0.02, z), (1.94, 0.98, 0.16), bisel=0.02)
    p.caixa("madeira", (0, 0, 3.75), (2 * V + 3.8, 1.2, 0.35), bisel=0.05); telhado(p, 2 * V + 2.6, 1.6, 3.95, 1.0, "madeira2")
with k.peca("portao_3") as p:
    batente(p, 4.0, "pedra"); p.caixa("pedra2", (0, 0, 4.05), (2 * V + 3.8, 1.55, 0.4), bisel=0.05); ameias(p, -V - 1.9, V + 1.9, 4.2, -0.55, n=8)
    for i in range(7):  # arco
        a = math.pi * (i + 0.5) / 7
        p.caixa("pedra2", (-C_(a) * (V - 0.1), -0.2, 3.1 + S_(a) * 0.75), (0.95, 1.2, 0.34), rot=(0, math.degrees(a) - 90, 0), bisel=0.04)
    p.pedra("ouro", (0, -0.86, 4.0), (0.4, 0.1, 0.4), div=1, ruido=0)
with k.peca("portao_4") as p:
    batente(p, 4.7, "pedra", prof=1.6); p.caixa("pedra2", (0, 0, 4.75), (2 * V + 3.8, 1.9, 0.5), bisel=0.06); ameias(p, -V - 1.9, V + 1.9, 4.98, -0.7, h=0.7, n=8)
    p.caixa("pedra", (0, 0.1, 4.0), (2 * V, 1.2, 1.1), bisel=0.05)
    for s in (-1, 1):
        estandarte(p, s * (V + 0.95), -0.86, 4.1, 1.0, 2.2); tocha(p, s * (V + 0.2), -0.8, 1.9)
    p.pedra("ouro", (0, -0.62, 4.1), (0.5, 0.14, 0.5), div=1, ruido=0); p.casco("metal", [(0, -0.72, 4.5), (0.3, -0.72, 4.3), (0.26, -0.72, 3.9), (0, -0.72, 3.65), (-0.26, -0.72, 3.9), (-0.3, -0.72, 4.3), (0, -0.85, 4.1)])
with k.peca("portao_5") as p:
    batente(p, 5.6, "pedra2", prof=1.8); p.caixa("pedra3", (0, 0, 5.6), (2 * V + 3.8, 2.2, 0.6), bisel=0.08); ameias(p, -V - 1.9, V + 1.9, 5.88, -0.85, 0.75, 0.85, 0.45, "pedra2", 8)
    p.caixa("pedra2", (0, 0.1, 4.6), (2 * V, 1.4, 1.5), bisel=0.05); p.caixa("ouro", (0, -0.96, 5.3), (2 * V + 3.6, 0.16, 0.16), bisel=0.03)
    for s in (-1, 1):
        estandarte(p, s * (V + 0.95), -0.98, 5.0, 1.3, 2.9); tocha(p, s * (V + 0.2), -0.9, 2.2); p.caixa("pedra3", (s * (V + 0.95), 0, 0.4), (2.05, 2.1, 1.2), bisel=0.1)
    p.torno("ouro", [(0.62, -0.08), (0.8, -0.08), (0.8, 0.08), (0.62, 0.08), (0.62, -0.08)], seg=12, pos=(0, -0.72, 4.65), rot=(90, 0, 0)); p.pedra("fogo", (0, -0.75, 4.65), (0.4, 0.14, 0.5), div=1, ruido=0.08)

def folha(nome, alto, mat, ferro, pontas=False):
    """Uma folha da porta: a dobradica fica em x = 0 e ela vai ate x = V."""
    with k.peca(nome) as p:
        n = 6
        for i in range(n):
            p.caixa(mat if i % 2 else "madeira2" if mat == "madeira" else mat, ((i + 0.5) * V / n, 0, alto / 2 + 0.05), (V / n - 0.02, 0.18, alto + (0.12 if i % 2 else 0)), bisel=0.02)
            if pontas:
                p.cone("metal", ((i + 0.5) * V / n, 0, alto + 0.25), 0.07, 0.0, 0.34, seg=4)
        for z in ((0.5, alto - 0.5) if alto < 3 else (0.5, alto / 2, alto - 0.5)):
            p.caixa(ferro, (V / 2, 0, z), (V - 0.06, 0.28, 0.2), bisel=0.03)
        p.capsula(ferro, (V - 0.25, -0.2, alto * 0.42), (V - 0.25, -0.2, alto * 0.58), 0.05, seg=5)
folha("porta_1", 2.5, "madeira", "madeira2"); folha("porta_2", 3.0, "madeira", "metal"); folha("porta_3", 3.1, "madeira", "metal", True); folha("porta_4", 3.4, "madeira2", "metal", True)
with k.peca("porta_5") as p:
    p.caixa("pedra3", (V / 2, 0, 1.95), (V - 0.04, 0.24, 3.9), bisel=0.04)
    for i in range(4):
        p.caixa("ouro", (0.36 + i * 0.66, 0, 1.95), (0.1, 0.34, 3.7), bisel=0.02)
    for z in (0.5, 1.95, 3.4):
        p.caixa("metal", (V / 2, 0, z), (V - 0.06, 0.36, 0.24), bisel=0.03)
    for i in range(3):
        for z in (0.5, 3.4):
            p.pedra("ouro", (0.7 + i * 0.65, -0.2, z), 0.08, div=1, ruido=0)
with k.peca("porta_caida") as p:
    for i in range(9):
        a = p.rng.uniform(0, 6.28)
        p.caixa("madeira" if i % 2 else "madeira2", (p.rng.uniform(-2, 2), p.rng.uniform(-1.4, 1.4), 0.1 + i * 0.025), (p.rng.uniform(0.9, 2.0), 0.3, 0.12), rot=(p.rng.uniform(-8, 8), p.rng.uniform(-10, 10), math.degrees(a)), bisel=0.02)
    p.caixa("metal", (0.4, 0.5, 0.35), (1.6, 0.14, 0.08), rot=(6, 14, 30), bisel=0.02)

# ---------------------------------------------------------------- torres
with k.peca("torre_1") as p:
    for x in (-0.95, 0.95):
        for y in (-0.95, 0.95):
            p.capsula("madeira2", (x * 1.12, y * 1.12, -0.2), (x * 0.86, y * 0.86, 5.0), 0.12, seg=5)
    for z0, z1 in ((0.3, 2.0), (2.0, 3.4)):
        for a in range(4):
            c, s = C_(a * math.pi / 2), S_(a * math.pi / 2)
            p.capsula("madeira", (0.98 * c - 0.98 * s, 0.98 * s + 0.98 * c, z0), (0.98 * c + 0.98 * s, 0.98 * s - 0.98 * c, z1), 0.05, seg=4)
    p.caixa("madeira", (0, 0, 3.55), (2.5, 2.5, 0.16), bisel=0.03)
    for y in (-1.15, 1.15):
        p.caixa("madeira", (0, y, 4.2), (2.4, 0.09, 0.14), bisel=0.02); p.caixa("madeira", (y, 0, 4.2), (0.09, 2.4, 0.14), bisel=0.02); p.caixa("madeira", (0, y, 3.85), (2.4, 0.07, 0.1), bisel=0.02)
with k.peca("torre_2") as p:
    for x in (-1, 1):
        for y in (-1, 1):
            p.capsula("madeira2", (x * 1.15, y * 1.15, -0.2), (x * 0.95, y * 0.95, 6.1), 0.14, seg=5)
    p.caixa("pedra2", (0, 0, 0.5), (2.5, 2.5, 1.3), bisel=0.08); p.caixa("madeira", (0, 0, 2.5), (2.05, 2.05, 2.8), bisel=0.03)
    for z in (1.6, 2.5, 3.4):
        p.caixa("madeira2", (0, 0, z), (2.15, 2.15, 0.12), bisel=0.02)
    p.caixa("madeira", (0, 0, 4.05), (2.8, 2.8, 0.18), bisel=0.03)
    for y in (-1.3, 1.3):
        p.caixa("madeira2", (0, y, 4.45), (2.7, 0.12, 0.66), bisel=0.02); p.caixa("madeira2", (y, 0, 4.45), (0.12, 2.7, 0.66), bisel=0.02)
    p.cone("telhado", (0, 0, 6.75), 2.15, 0.0, 1.5, seg=4, rot=(0, 0, 45))
def corpo_torre(p, r, alto, mat, base, n=10):
    p.cone(base, (0, 0, 0.5), r + 0.35, r + 0.12, 1.5, seg=n); p.cone(mat, (0, 0, alto / 2), r + 0.05, r - 0.08, alto, seg=n)
    for i in range(12):
        a, z = p.rng.uniform(0, 6.28), p.rng.uniform(1.4, alto - 0.7)
        p.caixa(base, (C_(a) * (r - 0.04), S_(a) * (r - 0.04), z), (0.5, 0.12, 0.26), rot=(0, 0, math.degrees(a) + 90), bisel=0.03)
    p.cone(base, (0, 0, alto + 0.05), r + 0.05, r + 0.42, 0.6, seg=n); p.cone(base, (0, 0, alto + 0.42), r + 0.42, r + 0.42, 0.18, seg=n)
def coroa_torre(p, r, z, mat, n=8, h=0.62):
    for i in range(n):
        a = PI2 * (i + 0.5) / n
        p.caixa(mat, (C_(a) * r, S_(a) * r, z + h / 2), (0.34, 0.62, h), rot=(0, 0, math.degrees(a)), bisel=0.04)
with k.peca("torre_3") as p:
    corpo_torre(p, 1.35, 4.6, "pedra", "pedra2"); coroa_torre(p, 1.6, 5.1, "pedra")
    for a in (-90, 30, 150):
        p.caixa("preto", (C_(R(a)) * 1.31, S_(R(a)) * 1.31, 3.0), (0.16, 0.14, 0.8), rot=(0, 0, a + 90), bisel=0.01)
with k.peca("torre_4") as p:
    corpo_torre(p, 1.5, 5.6, "pedra", "pedra2"); coroa_torre(p, 1.78, 6.1, "pedra", 9, 0.7)
    for a in (-90, 30, 150):
        p.caixa("vidro", (C_(R(a)) * 1.45, S_(R(a)) * 1.45, 3.6), (0.3, 0.14, 0.8), rot=(0, 0, a + 90), bisel=0)
    estandarte(p, 0, -1.66, 3.0, 0.9, 1.7)
with k.peca("torre_5") as p:
    corpo_torre(p, 1.6, 6.8, "pedra2", "pedra3", 8); p.cone("ouro", (0, 0, 7.36), 2.04, 2.04, 0.16, seg=8); coroa_torre(p, 1.88, 7.4, "pedra2", 8, 0.75)
    for a in (-90, 0, 90, 180):
        p.caixa("brilho", (C_(R(a)) * 1.55, S_(R(a)) * 1.55, 4.4), (0.26, 0.14, 1.2), rot=(0, 0, a + 90), bisel=0)
    estandarte(p, 0, -1.8, 3.6, 1.0, 2.0)
    for i in range(4):
        a = PI2 * (i + 0.5) / 4
        p.capsula("ouro", (C_(a) * 1.5, S_(a) * 1.5, 7.4), (C_(a) * 0.62, S_(a) * 0.62, 8.9), 0.1, 0.05, seg=5)
# o que mira: gira sozinho no jogo, com a frente para -Y
with k.peca("mira_1") as p:
    p.capsula("madeira2", (0, 0, 0), (0, 0, 0.8), 0.1, seg=5); p.caixa("madeira", (0, -0.1, 0.9), (0.18, 1.3, 0.16), bisel=0.03)
    p.capsula("madeira2", (0, -0.62, 0.95), (0.75, -0.3, 0.95), 0.06, 0.035, seg=5, esp=True); p.capsula("tecido2", (0.74, -0.3, 0.95), (0, 0.25, 0.98), 0.012, seg=4, esp=True)
    p.capsula("tecido2", (0, 0.3, 1.0), (0, -0.75, 1.0), 0.03, seg=4); p.cone("metal", (0, -0.85, 1.0), 0.07, 0.0, 0.22, rot=(90, 0, 0), seg=4)
with k.peca("mira_2") as p:
    p.cone("madeira2", (0, 0, 0.35), 0.5, 0.3, 0.7, seg=6); p.caixa("madeira", (0, -0.15, 0.95), (0.3, 2.3, 0.26), bisel=0.04); p.caixa("metal", (0, -0.9, 0.95), (0.5, 0.24, 0.4), bisel=0.04)
    p.capsula("madeira2", (0.15, -0.95, 1.05), (1.35, -0.35, 1.05), 0.1, 0.05, seg=5, esp=True); p.capsula("tecido2", (1.33, -0.35, 1.05), (0, 0.6, 1.12), 0.02, seg=4, esp=True)
    p.capsula("madeira", (0, 0.65, 1.15), (0, -1.35, 1.15), 0.055, seg=5); p.cone("metal", (0, -1.55, 1.15), 0.13, 0.0, 0.42, rot=(90, 0, 0), seg=4)
    p.torno("metal", [(0.2, -0.05), (0.28, -0.05), (0.28, 0.05), (0.2, 0.05), (0.2, -0.05)], seg=8, pos=(0.25, 0.75, 0.95), rot=(0, 90, 0))
with k.peca("mira_3") as p:  # cristal
    p.casco("brilho", [(0, 0, -0.9), (0.36, 0, 0), (-0.36, 0, 0), (0, 0.36, 0), (0, -0.36, 0), (0.2, 0.2, 0.35), (-0.2, 0.2, 0.35), (0.2, -0.2, 0.35), (-0.2, -0.2, 0.35), (0, 0, 1.0)])
    for i in range(3):
        a = PI2 * i / 3
        p.casco("brilho", [(C_(a) * 0.75, S_(a) * 0.75, -0.3), (C_(a) * 0.75 + 0.1, S_(a) * 0.75, 0), (C_(a) * 0.75 - 0.1, S_(a) * 0.75, 0), (C_(a) * 0.75, S_(a) * 0.75 + 0.1, 0), (C_(a) * 0.75, S_(a) * 0.75 - 0.1, 0), (C_(a) * 0.75, S_(a) * 0.75, 0.32)])

# ---------------------------------------------------------------- armadilhas na frente do portao (o meio da estrada fica livre)
def estaca(p, x, y, mat, ponta, alto=1.5, g=0):
    a = R(g)
    p.capsula(mat, (x, y + 0.5, -0.1), (x + S_(a) * 0.3, y - 0.45, alto * 0.75), 0.11, 0.08, seg=5); p.cone(ponta, (x + S_(a) * 0.36, y - 0.66, alto * 0.75 + 0.27), 0.1, 0.0, 0.62, rot=(40, S_(a) * 16, 0), seg=5)
for nivel, (mat, ponta) in enumerate((("madeira", "tecido2"), ("madeira2", "metal"), ("pedra3", "brilho")), 1):
    with k.peca(f"estacas_{nivel}") as p:
        for s in (-1, 1):
            for i in range(4 + nivel):
                estaca(p, s * (3.1 + (i % 3) * 0.85), -1.2 - i * 0.75, mat, ponta, 1.4 + nivel * 0.2, s * p.rng.uniform(-30, 10))
            p.capsula(mat, (s * 2.7, -1.6, 0.35), (s * 5.4, -1.2, 0.35), 0.1, seg=5)
        for i in range(5 + nivel * 3):  # estrepes no chao
            x, y = p.rng.uniform(-2.3, 2.3), p.rng.uniform(-5.6, -1.4)
            for a in (0, 120, 240):
                p.capsula(ponta if nivel > 1 else mat, (x, y, 0.05), (x + C_(R(a)) * 0.14, y + S_(R(a)) * 0.14, 0.2), 0.03, 0.008, seg=4)

# ---------------------------------------------------------------- praca
def calcada(p, raio, cores=("pedra", "tecido2"), aneis=3):
    p.cone("pedra2", (0, 0, 0.0), raio + 0.18, raio + 0.1, 0.12, seg=24)
    for j in range(aneis):
        r0, r1, n = raio * (j + 0.35) / aneis if j else 1.15, raio * (j + 1) / aneis, 8 + j * 6
        for i in range(n):
            a0, a1 = PI2 * (i + 0.04) / n, PI2 * (i + 0.96) / n; ri = raio * j / aneis + 0.05 if j else 1.1
            q = [(C_(a0) * ri, S_(a0) * ri), (C_(a0) * (r1 - 0.05), S_(a0) * (r1 - 0.05)), (C_(a1) * (r1 - 0.05), S_(a1) * (r1 - 0.05)), (C_(a1) * ri, S_(a1) * ri)]
            p.placa(cores[(i + j) % 2], [(x, y) for x, y in q], 0.05, pos=(0, 0, 0.085), rot=(-90, 0, 0)) if False else p.casco(cores[(i + j) % 2], [(x, y, z) for x, y in q for z in (0.04, 0.095)])
def poco(p, telha="telhado"):
    p.torno("pedra", [(0.95, 0), (1.0, 0.8), (0.78, 0.84), (0.75, 0.3)], seg=14); p.cone("aqua", (0, 0, 0.42), 0.76, 0.76, 0.04, seg=14)
    for i in range(8):
        a = PI2 * i / 8
        p.caixa("pedra2", (C_(a) * 0.93, S_(a) * 0.93, 0.3 + 0.3 * (i % 2)), (0.14, 0.4, 0.22), rot=(0, 0, math.degrees(a)), bisel=0.03)
    p.capsula("madeira2", (0.95, 0, 0.5), (0.95, 0, 2.3), 0.09, seg=6, esp=True); p.capsula("madeira", (-0.95, 0, 1.8), (0.95, 0, 1.8), 0.07, seg=6); p.cone("madeira", (0.1, 0, 1.25), 0.16, 0.2, 0.28, seg=7); p.capsula("tecido2", (0.1, 0, 1.4), (0.1, 0, 1.8), 0.02, seg=4)
    telhado(p, 1.7, 2.0, 2.3, 0.85, telha, 0.2, 0.1)
def canteiro(p, a, r, cor1, cor2):
    c, s = C_(a), S_(a)
    for j in range(5):
        b = a + (j - 2) * 0.13
        p.pedra("pedra2", (C_(b) * r, S_(b) * r, 0.12), 0.24, div=1, ruido=0.12); p.pedra("folha" if j % 2 else "folha2", (C_(b) * (r + 0.42), S_(b) * (r + 0.42), 0.26), (0.32, 0.32, 0.24), div=1, ruido=0.12)
        p.pedra(cor1 if j % 2 else cor2, (C_(b) * (r + 0.42), S_(b) * (r + 0.42), 0.52), 0.13, div=1, ruido=0.1)
def luz(p, x, y, alto=2.9):
    p.cone("pedra2", (x, y, 0.15), 0.24, 0.18, 0.35, seg=6); p.capsula("preto", (x, y, 0.2), (x, y, alto), 0.06, seg=5); p.cone("preto", (x, y, alto + 0.08), 0.12, 0.2, 0.12, seg=6)
    p.cone("vidro", (x, y, alto + 0.32), 0.17, 0.14, 0.36, seg=6); p.cone("preto", (x, y, alto + 0.58), 0.24, 0.03, 0.2, seg=6)
def bandeirinhas(p, a, b, n=9, cai=0.55):
    ant = None
    for i in range(n + 1):
        t = i / n; q = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - cai * math.sin(math.pi * t))
        if ant:
            p.capsula("tecido2", ant, q, 0.012, seg=4); m = [(ant[j] + q[j]) / 2 for j in range(3)]; g = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
            p.placa(CORES[i % 6], [(-0.15, 0), (0.15, 0), (0.15, -0.3), (0, -0.2), (-0.15, -0.3)], 0.015, pos=tuple(m), rot=(0, 0, g))
        ant = q
def banco(p, a, r):
    g = math.degrees(a) + 90; c, s = C_(a), S_(a)
    for d in (-0.6, 0.6):
        p.caixa("pedra2", (c * r - s * d, s * r + c * d, 0.24), (0.2, 0.42, 0.42), rot=(0, 0, g), bisel=0.03)
    p.caixa("madeira", (c * r, s * r, 0.5), (1.7, 0.5, 0.1), rot=(0, 0, g), bisel=0.03)
QUINAS = [PI2 * (i + 0.5) / 4 for i in range(4)]
def fonte(p, ouro=False):
    p.torno("pedra", [(1.55, 0), (1.62, 0.55), (1.38, 0.6), (1.34, 0.3)], seg=12); p.cone("aqua", (0, 0, 0.42), 1.36, 1.36, 0.06, seg=12)
    p.torno("pedra2", [(0.42, 0.2), (0.24, 0.5), (0.22, 1.2), (0.95, 1.42), (0.98, 1.56), (0.82, 1.56), (0.7, 1.44)], seg=10); p.cone("aqua", (0, 0, 1.49), 0.82, 0.82, 0.05, seg=10)
    p.torno("pedra2", [(0.2, 1.4), (0.13, 1.6), (0.13, 2.05), (0.52, 2.2), (0.55, 2.3), (0.44, 2.3)], seg=8); p.cone("aqua", (0, 0, 2.26), 0.45, 0.45, 0.05, seg=8); p.cone("aqua", (0, 0, 2.5), 0.09, 0.03, 0.5, seg=5)
    for i in range(6):
        a = PI2 * i / 6; p.caixa("ouro" if ouro else "pedra2", (C_(a) * 1.56, S_(a) * 1.56, 0.5), (0.26, 0.5, 0.3), rot=(0, 0, math.degrees(a)), bisel=0.04)
        p.capsula("aqua", (C_(a) * 0.93, S_(a) * 0.93, 1.5), (C_(a) * 1.12, S_(a) * 1.12, 0.5), 0.05, 0.07, seg=4)
with k.peca("centro_1") as p:
    calcada(p, 4.4, aneis=2); poco(p)
    for i, a in enumerate(QUINAS):
        canteiro(p, a, 4.3, *(("vermelho", "amarelo"), ("rosa", "azul"))[i % 2])
def praca2(p):
    calcada(p, 6.2)
    for i, a in enumerate(QUINAS):
        canteiro(p, a, 6.05, *(("vermelho", "amarelo"), ("rosa", "azul"))[i % 2]); luz(p, C_(a) * 5.6, S_(a) * 5.6); b = QUINAS[(i + 1) % 4]
        bandeirinhas(p, (C_(a) * 5.6, S_(a) * 5.6, 2.95), (C_(b) * 5.6, S_(b) * 5.6, 2.95), 11)
        for d in (-0.52, 0.52):
            banco(p, a + d, 5.0)
with k.peca("centro_2") as p:
    praca2(p); poco(p)
with k.peca("centro_3") as p:
    praca2(p); fonte(p)
with k.peca("centro_4") as p:
    praca2(p); fonte(p, True)
with k.peca("centro_5") as p:
    praca2(p); fonte(p, True); p.torno("ouro", [(0.12, 2.3), (0.1, 2.75), (0.5, 3.0), (0.6, 3.25), (0.5, 3.25), (0.35, 3.08)], seg=10)
    for i in range(6):
        a = PI2 * (i + 0.5) / 6; p.capsula("ouro", (C_(a) * 0.55, S_(a) * 0.55, 3.2), (C_(a) * 0.72, S_(a) * 0.72, 3.55), 0.05, 0.015, seg=4)
with k.peca("chama_vila") as p:
    p.pedra("fogo", (0, 0, 0.5), (0.42, 0.42, 0.7), div=2, ruido=0.14); p.cone("fogo", (0, 0, 1.25), 0.3, 0.0, 0.9, seg=7); p.pedra("vidro", (0.05, -0.05, 0.4), (0.3, 0.3, 0.45), div=1, ruido=0.1)
    for i in range(5):
        a = PI2 * i / 5; p.cone("fogo", (C_(a) * 0.32, S_(a) * 0.32, 0.8), 0.15, 0.0, 0.7, rot=(S_(a) * -10, C_(a) * 10, 0), seg=5)
with k.peca("pedestal") as p:
    p.caixa("pedra2", (0, 0, 0.14), (1.15, 1.15, 0.28), bisel=0.05); p.caixa("pedra", (0, 0, 0.6), (0.86, 0.86, 0.75), topo=(0.92, 0.92), bisel=0.04); p.caixa("pedra2", (0, 0, 1.0), (1.0, 1.0, 0.16), bisel=0.04); p.caixa("ouro", (0, -0.43, 0.6), (0.5, 0.06, 0.24), bisel=0.02)

# ---------------------------------------------------------------- quartel, oficina, horta
def alvo(p, x, y, g=0):
    p.capsula("madeira2", (x - 0.4, y + 0.2, 0), (x, y, 1.6), 0.05, seg=4); p.capsula("madeira2", (x + 0.4, y + 0.2, 0), (x, y, 1.6), 0.05, seg=4)
    for i, (m, r) in enumerate((("tecido2", 0.55), ("vermelho", 0.38), ("amarelo", 0.18))):
        p.cone(m, (x, y - 0.08 - i * 0.03, 1.1), r, r, 0.1, rot=(90, 0, 0), seg=10)
def boneco_treino(p, x, y):
    p.capsula("madeira2", (x, y, 0), (x, y, 1.5), 0.08, seg=5); p.capsula("palha", (x, y, 0.75), (x, y, 1.3), 0.24, 0.26, seg=7); p.capsula("madeira2", (x - 0.65, y, 1.2), (x + 0.65, y, 1.2), 0.06, seg=5); p.pedra("palha", (x, y, 1.72), 0.22, div=1, ruido=0.05); p.cone("metal", (x, y, 1.86), 0.25, 0.1, 0.2, seg=7)
def cavalete(p, x, y):
    p.caixa("madeira2", (x, y, 0.95), (1.7, 0.1, 0.12), bisel=0.02)
    for d in (-0.8, 0.8):
        p.capsula("madeira2", (x + d, y + 0.3, 0), (x + d, y, 1.0), 0.05, seg=4)
    for i in range(4):
        q = x - 0.6 + i * 0.4; p.capsula("madeira", (q, y - 0.3, 0.05), (q, y - 0.02, 1.7), 0.03, seg=4); p.cone("metal", (q, y + 0.03, 1.9), 0.08, 0.0, 0.42, seg=4)
with k.peca("quartel_1") as p:
    p.casco("tecido2", [(-2.4, -1.7, 0), (2.4, -1.7, 0), (-2.4, 1.7, 0), (2.4, 1.7, 0), (-2.2, 0, 2.6), (2.2, 0, 2.6)]); p.casco("tecido", [(-0.7, -1.78, 0), (0.7, -1.78, 0), (0, -0.55, 1.9), (-0.7, -1.5, 0), (0.7, -1.5, 0)])
    p.capsula("madeira2", (-2.5, 0, 2.62), (2.5, 0, 2.62), 0.08, seg=5); p.capsula("madeira2", (2.4, 0, 2.6), (2.4, 0, 3.8), 0.05, seg=4); p.placa("tecido", [(0, 0), (0.9, -0.25), (0, -0.55)], 0.03, pos=(2.4, 0, 3.75))
    cavalete(p, -3.6, -1.0); boneco_treino(p, 3.6, -1.3)
def quartel(p, mat, alto):
    p.caixa("pedra2", (0, 0, -0.2), (6.4, 4.4, 1.2), bisel=0.06); p.caixa(mat, (0, 0, alto / 2), (6, 4, alto), bisel=0.02)
    for x in (-3, 3):
        for y in (-2, 2):
            p.caixa("madeira2", (x, y, alto / 2), (0.3, 0.3, alto), bisel=0.03)
    porta(p, 0, -2.0, 1.3, 2.2, "porta"); janela(p, -1.9, -2.0, 1.6); janela(p, 1.9, -2.0, 1.6)
    for s in (-1, 1):
        p.casco("metal", [(s * 1.0, -2.2, 2.75), (s * 1.0 + 0.3, -2.2, 2.6), (s * 1.0 + 0.25, -2.2, 2.2), (s * 1.0, -2.2, 1.95), (s * 1.0 - 0.25, -2.2, 2.2), (s * 1.0 - 0.3, -2.2, 2.6), (s * 1.0, -2.32, 2.4)])
with k.peca("quartel_2") as p:
    quartel(p, "madeira", 2.9); telhado(p, 6, 4, 2.85, 1.7); cavalete(p, -4.3, -0.8); boneco_treino(p, 4.0, -1.4); alvo(p, 4.5, 1.4)
def quartel3(p):
    quartel(p, "pedra", 3.3); p.caixa("pedra2", (0, 0, 3.35), (6.5, 4.5, 0.24), bisel=0.05)
    for y in (-2.05, 2.05):
        ameias(p, -3.2, 3.2, 3.45, y, n=6)
    for x in (-3.05, 3.05):
        for y in (-1.1, 0, 1.1):
            p.caixa("pedra", (x, y, 3.75), (0.36, 0.6, 0.6), bisel=0.04)
    cavalete(p, -4.3, -0.8); boneco_treino(p, 4.0, -1.4); alvo(p, 4.5, 1.4); estandarte(p, -1.0, -2.16, 3.3, 0.7, 1.2); estandarte(p, 1.0, -2.16, 3.3, 0.7, 1.2)
with k.peca("quartel_3") as p:
    quartel3(p); p.capsula("madeira2", (0, 0, 3.4), (0, 0, 6.2), 0.07, seg=5); p.placa("tecido", [(0, 0), (1.7, -0.3), (1.3, -0.6), (1.7, -0.95), (0, -1.1)], 0.04, pos=(0, 0, 6.15))
with k.peca("quartel_4") as p:
    quartel3(p); p.cone("pedra2", (-1.9, 0.9, 5.0), 1.25, 1.15, 3.4, seg=8); p.cone("pedra3", (-1.9, 0.9, 6.75), 1.3, 1.5, 0.4, seg=8)
    for i in range(6):
        a = PI2 * i / 6; p.caixa("pedra2", (-1.9 + C_(a) * 1.3, 0.9 + S_(a) * 1.3, 7.2), (0.3, 0.55, 0.55), rot=(0, 0, math.degrees(a)), bisel=0.04)
    p.capsula("madeira2", (-1.9, 0.9, 6.9), (-1.9, 0.9, 9.6), 0.07, seg=5); p.placa("tecido", [(0, 0), (1.9, -0.3), (1.4, -0.65), (1.9, -1.05), (0, -1.2)], 0.04, pos=(-1.9, 0.9, 9.55)); p.caixa("ouro", (0, -2.3, 3.36), (6.4, 0.1, 0.14), bisel=0.02); p.caixa("vidro", (-1.9, -0.28, 5.4), (0.4, 0.14, 0.9), bisel=0)

def bigorna(p, x, y):
    p.cone("tronco", (x, y, 0.3), 0.34, 0.3, 0.6, seg=7); p.caixa("metal", (x, y, 0.72), (0.34, 0.26, 0.26), bisel=0.04); p.caixa("metal", (x, y, 0.92), (0.8, 0.32, 0.18), bisel=0.04); p.cone("metal", (x + 0.52, y, 0.92), 0.13, 0.02, 0.36, rot=(0, 90, 0), seg=6)
def pilha(p, x, y, n=3, comp=2.2):
    for i in range(n):
        for j in range(n - i):
            p.capsula("tronco", (x + (j + i * 0.5 - (n - 1) / 2) * 0.46, y - comp / 2, 0.22 + i * 0.4), (x + (j + i * 0.5 - (n - 1) / 2) * 0.46, y + comp / 2, 0.22 + i * 0.4), 0.2, seg=6)
def bancada(p, x, y):
    p.caixa("madeira", (x, y, 0.85), (2.2, 0.85, 0.12), bisel=0.03)
    for a in (-0.95, 0.95):
        for b in (-0.32, 0.32):
            p.caixa("madeira2", (x + a, y + b, 0.4), (0.14, 0.14, 0.82), bisel=0.02)
    p.caixa("metal", (x + 0.4, y, 0.95), (0.6, 0.2, 0.05), rot=(0, 0, 20), bisel=0.01); p.caixa("tecido2", (x - 0.45, y, 0.93), (0.8, 0.55, 0.02), rot=(0, 0, -8), bisel=0); p.capsula("azul", (x - 0.7, y - 0.05, 0.95), (x - 0.25, y + 0.1, 0.95), 0.015, seg=4)
def telheiro(p, larg, prof, alto, mat):
    for x in (-larg / 2, larg / 2):
        for y, h in ((-prof / 2, alto), (prof / 2, alto + 0.9)):
            p.capsula("madeira2", (x, y, -0.1), (x, y, h), 0.12, seg=6)
    inc = math.degrees(math.atan2(0.9, prof)); p.caixa(mat, (0, 0, alto + 0.55), (larg + 0.8, prof + 1.0, 0.14), rot=(inc, 0, 0), bisel=0.03)
    for i in range(4):
        y = -prof / 2 + prof * (i + 0.2) / 3.4; p.caixa(mat, (0, y, alto + 0.68 + (y / prof) * 0.9), (larg + 0.84, 0.09, 0.08), rot=(inc, 0, 0), bisel=0.02)
with k.peca("oficina_1") as p:
    telheiro(p, 4.4, 3.0, 2.3, "palha"); bancada(p, -0.7, 0.4); bigorna(p, 1.3, -0.4); pilha(p, 3.6, 0.2)
def oficina2(p):
    p.caixa("pedra2", (0, 0, 0.0), (6.0, 4.0, 0.3), bisel=0.05); telheiro(p, 5.4, 3.4, 2.5, "telhado"); p.caixa("madeira", (0, 1.7, 1.6), (5.4, 0.16, 3.2), bisel=0.02); bancada(p, -1.2, 0.7); bigorna(p, 1.5, -0.6); pilha(p, 4.0, 0.2)
    p.cone("metal", (-1.2, -0.7, 0.75), 0.62, 0.62, 0.05, rot=(90, 0, 0), seg=14); p.caixa("madeira2", (-1.2, -0.7, 0.35), (1.5, 0.5, 0.6), bisel=0.03)
    for i, x in enumerate((0.4, 1.0, 1.6, 2.2)):
        p.capsula("madeira", (x, 1.56, 1.5), (x, 1.56, 2.2), 0.03, seg=4); p.caixa("metal", (x, 1.54, 2.3), (0.36 if i % 2 else 0.2, 0.1, 0.18), bisel=0.02)
with k.peca("oficina_2") as p:
    oficina2(p)
with k.peca("oficina_3") as p:
    oficina2(p); p.caixa("pedra", (1.9, 2.3, 1.9), (1.3, 1.1, 4.2), bisel=0.05); p.caixa("pedra2", (1.9, 2.3, 4.1), (1.5, 1.3, 0.3), bisel=0.05); p.pedra("fogo", (1.9, 1.62, 0.8), (0.4, 0.2, 0.4), div=1, ruido=0.12)
    p.capsula("madeira2", (-4.0, 0.8, -0.1), (-4.0, 0.8, 5.2), 0.16, seg=6); p.capsula("madeira2", (-4.0, 1.8, 4.4), (-4.0, -2.6, 5.4), 0.12, seg=6); p.capsula("madeira", (-4.0, 0.8, 3.4), (-4.0, -0.9, 4.9), 0.08, seg=5); p.capsula("tecido2", (-4.0, -2.5, 5.3), (-4.0, -2.5, 2.5), 0.025, seg=4); p.caixa("pedra", (-4.0, -2.5, 2.1), (0.8, 0.8, 0.7), bisel=0.05); p.capsula("tecido2", (-4.0, -2.5, 2.4), (-4.4, -2.9, 1.8), 0.02, seg=4)

def leira(p, x, y, larg, prof, o_que):
    p.caixa("madeira", (x, y, 0.1), (larg, prof, 0.3), bisel=0.04); p.caixa("terra", (x, y, 0.2), (larg - 0.2, prof - 0.2, 0.26), bisel=0.05)
    n, m = max(2, round(larg / 0.55)), max(2, round(prof / 0.55))
    for i in range(n):
        for j in range(m):
            px, py = x + (i + 0.5 - n / 2) * (larg - 0.3) / n, y + (j + 0.5 - m / 2) * (prof - 0.3) / m
            if o_que == "alface":
                p.pedra("folha2", (px, py, 0.42), (0.19, 0.19, 0.13), div=1, ruido=0.18)
            elif o_que == "tomate":
                p.capsula("madeira", (px, py, 0.3), (px, py, 1.0), 0.02, seg=4); p.pedra("folha", (px, py, 0.72), (0.18, 0.18, 0.3), div=1, ruido=0.15); p.pedra("vermelho", (px + 0.12, py - 0.12, 0.7), 0.08, div=1, ruido=0); p.pedra("vermelho", (px - 0.1, py - 0.12, 0.9), 0.07, div=1, ruido=0)
            elif o_que == "abobora":
                p.pedra("fogo" if False else "amarelo", (px, py, 0.42), (0.22, 0.22, 0.17), div=1, ruido=0.08); p.capsula("folha", (px, py, 0.55), (px + 0.05, py, 0.68), 0.03, seg=4)
            else:
                p.capsula("folha", (px, py, 0.3), (px, py, 0.95), 0.025, seg=4); p.pedra(("roxo", "azul", "rosa")[(i + j) % 3], (px, py, 1.0), 0.1, div=1, ruido=0.1)
def cercado(p, x0, x1, y0, y1):
    for (a, b, c, d) in ((x0, y0, -0.9, y0), (0.9, y0, x1, y0), (x0, y1, x1, y1), (x0, y0, x0, y1), (x1, y0, x1, y1)):
        comp = math.hypot(c - a, d - b); n = max(1, round(comp / 1.3))
        for i in range(n + 1):
            p.caixa("madeira", (a + (c - a) * i / n, b + (d - b) * i / n, 0.45), (0.13, 0.13, 1.0), bisel=0.02)
        for z in (0.38, 0.74):
            p.caixa("madeira", ((a + c) / 2, (b + d) / 2, z), (abs(c - a) + 0.06 or 0.07, abs(d - b) + 0.06, 0.1), bisel=0.02)
def espantalho(p, x, y):
    p.capsula("madeira2", (x, y, 0), (x, y, 1.9), 0.06, seg=5); p.capsula("azul", (x, y, 0.95), (x, y, 1.5), 0.2, 0.22, seg=7); p.capsula("azul", (x - 0.7, y, 1.45), (x + 0.7, y, 1.45), 0.09, seg=5); p.pedra("palha", (x, y, 1.86), 0.21, div=1, ruido=0.05); p.cone("palha", (x, y, 2.03), 0.36, 0.34, 0.05, seg=9); p.cone("palha", (x, y, 2.17), 0.2, 0.1, 0.28, seg=8)
    for s in (-1, 1):
        p.cone("palha", (x + s * 0.8, y, 1.45), 0.1, 0.02, 0.24, rot=(0, s * 90, 0), seg=5); p.esfera("preto", (x + s * 0.07, y - 0.18, 1.9), 0.025, seg=5)
with k.peca("horta_1") as p:
    cercado(p, -3.4, 3.4, -2.6, 2.6); leira(p, -1.9, 0.9, 2.2, 1.5, "alface"); leira(p, 1.9, 0.9, 2.2, 1.5, "tomate"); leira(p, -1.9, -1.1, 2.2, 1.3, "abobora"); espantalho(p, 0, 1.6)
def horta2(p):
    cercado(p, -4.2, 4.2, -2.8, 2.8); leira(p, -2.9, 1.2, 2.0, 1.6, "alface"); leira(p, -0.5, 1.2, 2.0, 1.6, "tomate"); leira(p, -2.9, -1.1, 2.0, 1.5, "abobora"); leira(p, 2.9, -1.2, 1.8, 1.5, "flor"); espantalho(p, 1.1, 1.6)
    p.cone("tronco", (2.0, -1.2, 0.35), 0.32, 0.3, 0.7, seg=8); p.cone("aqua", (2.0, -1.2, 0.68), 0.26, 0.26, 0.04, seg=8)
with k.peca("horta_2") as p:
    horta2(p); paredes_ = p.caixa("madeira", (3.1, 1.6, 0.95), (1.6, 1.5, 1.9), bisel=0.03); p.caixa("palha", (3.1, 1.6, 2.1), (2.1, 2.0, 0.3), rot=(10, 0, 0), bisel=0.05); p.caixa("madeira2", (3.1, 0.83, 0.8), (0.8, 0.06, 1.5), bisel=0.02)
with k.peca("horta_3") as p:
    horta2(p); p.cone("pedra", (3.0, 1.5, 0.6), 1.35, 1.2, 1.6, seg=8); p.cone("parede", (3.0, 1.5, 2.9), 1.15, 0.8, 3.2, seg=8); p.cone("telhado", (3.0, 1.5, 5.1), 1.1, 0.0, 1.4, seg=8); p.caixa("porta", (3.0, 0.22, 0.75), (0.75, 0.12, 1.4), bisel=0.03); p.caixa("vidro", (3.0, 0.52, 3.0), (0.45, 0.14, 0.5), bisel=0); p.capsula("madeira2", (3.0, 1.2, 4.3), (3.0, 0.25, 4.3), 0.1, seg=6)
with k.peca("helice_moinho") as p:
    p.cone("madeira2", (0, -0.05, 0), 0.2, 0.14, 0.24, rot=(90, 0, 0), seg=7)
    for i in range(4):
        a = R(i * 90 + 45); c, s = C_(a), S_(a); p.capsula("madeira2", (0, 0, 0), (c * 2.3, 0, s * 2.3), 0.05, seg=4)
        p.caixa("tecido2", (c * 1.45 - s * 0.26, -0.03, s * 1.45 + c * 0.26), (1.5, 0.04, 0.5), rot=(0, -(i * 90 + 45), 0), bisel=0)
with k.peca("prancheta") as p:  # mesa de desenho do mestre de obras
    for x in (-0.6, 0.6):
        p.capsula("madeira2", (x, 0.35, 0), (x, -0.1, 1.05), 0.05, seg=4); p.capsula("madeira2", (x, -0.4, 0), (x, 0.1, 1.05), 0.05, seg=4)
    p.caixa("madeira", (0, 0, 1.1), (1.6, 1.0, 0.07), rot=(24, 0, 0), bisel=0.02); p.caixa("azul", (0, -0.03, 1.15), (1.3, 0.8, 0.02), rot=(24, 0, 0), bisel=0)
    for a, b, w, h in ((-0.2, 0.1, 0.5, 0.02), (-0.2, -0.15, 0.5, 0.02), (-0.45, -0.02, 0.02, 0.26), (0.05, -0.02, 0.02, 0.26), (0.35, 0.0, 0.02, 0.4), (0.35, 0.18, 0.3, 0.02)):
        p.caixa("neve", (a, b * 0.91 - 0.03, 1.168 + b * 0.41), (w, h, 0.012), rot=(24, 0, 0), bisel=0)
    pilha(p, 1.5, 0.1, 2, 1.0)
with k.peca("cavalete_obra") as p:  # canteiro de obra: aparece onde uma obra ainda nao existe
    for x in (-1.1, 1.1):
        for s in (-1, 1):
            p.capsula("madeira2", (x, s * 0.35, 0), (x, 0, 0.95), 0.05, seg=4)
    p.caixa("amarelo", (0, 0, 0.92), (2.6, 0.08, 0.3), bisel=0.02)
    for i in range(4):
        p.caixa("preto", (-0.95 + i * 0.62, -0.05, 0.92), (0.2, 0.02, 0.34), rot=(0, 28, 0), bisel=0)
    p.caixa("madeira", (0, 1.1, 0.2), (1.6, 0.5, 0.12), rot=(0, 0, 14), bisel=0.02); p.caixa("madeira", (0.1, 1.15, 0.33), (1.6, 0.4, 0.12), rot=(0, 0, -6), bisel=0.02); p.pedra("pedra", (1.6, 1.0, 0.25), 0.42, div=1, ruido=0.15); p.pedra("pedra2", (2.1, 0.8, 0.18), 0.3, div=1, ruido=0.15)
with k.peca("barril_bomba") as p:
    p.torno("tronco", [(0.2, 0), (0.27, 0.16), (0.28, 0.3), (0.26, 0.46), (0.2, 0.58)], seg=9); p.torno("metal", [(0.27, 0.1), (0.29, 0.1), (0.29, 0.17), (0.27, 0.17), (0.27, 0.1)], seg=9); p.torno("metal", [(0.265, 0.4), (0.285, 0.4), (0.285, 0.47), (0.265, 0.47), (0.265, 0.4)], seg=9)
    p.capsula("tecido2", (0, 0, 0.56), (0.08, 0, 0.74), 0.02, seg=4); p.pedra("fogo", (0.1, 0, 0.8), 0.07, div=1, ruido=0.2); p.caixa("vermelho", (0, -0.28, 0.3), (0.2, 0.03, 0.2), rot=(0, 45, 0), bisel=0)

# ---------------------------------------------------------------- ariete: carro coberto com um tronco que balanca
with k.peca("ariete_carro") as p:
    for x in (-0.72, 0.72):
        p.caixa("madeira2", (x, 0, 0.62), (0.18, 2.7, 0.2), bisel=0.03)
        for y in (-1.05, 1.05):
            p.capsula("madeira2", (x, y, 0.6), (x * 0.86, y, 1.85), 0.075, seg=5)
    for y in (-1.05, 1.05):
        p.caixa("madeira2", (0, y, 0.62), (1.5, 0.16, 0.16), bisel=0.02); p.capsula("madeira2", (-0.62, y, 1.83), (0.62, y, 1.83), 0.07, seg=5)
    telhado(p, 1.5, 2.6, 1.8, 0.62, "madeira", 0.16, 0.1)
    for i in range(3):
        p.pedra("metal", ((-0.45, 0.45, 0.45)[i], (-0.6, 0.1, 0.8)[i], 2.12), (0.3, 0.3, 0.06), div=1, ruido=0.05)
with k.peca("ariete_tronco") as p:  # pendurado: gira em torno do alto
    p.capsula("tronco", (0, -1.75, -0.78), (0, 1.35, -0.78), 0.24, 0.22, seg=7); p.cone("metal", (0, -1.85, -0.78), 0.27, 0.3, 0.42, rot=(90, 0, 0), seg=7); p.pedra("metal", (0, -2.1, -0.78), (0.3, 0.26, 0.3), div=1, ruido=0.04)
    for s in (-1, 1):
        p.capsula("tecido2", (s * 0.24, -2.1, -0.62), (s * 0.5, -2.25, -0.28), 0.08, 0.02, seg=5)
    for y in (-0.95, 0.95):
        p.capsula("tecido2", (-0.24, y, -0.7), (-0.05, y, 0), 0.03, seg=4); p.capsula("tecido2", (0.24, y, -0.7), (0.05, y, 0), 0.03, seg=4)
with k.peca("ariete_roda") as p:
    p.torno("madeira", [(0.36, -0.07), (0.46, -0.07), (0.46, 0.07), (0.36, 0.07), (0.36, -0.07)], seg=10, rot=(0, 90, 0)); p.cone("metal", (0, 0, 0), 0.11, 0.11, 0.22, rot=(0, 90, 0), seg=6)
    for i in range(3):
        a = math.pi * i / 3; p.capsula("madeira2", (0, C_(a) * 0.4, S_(a) * 0.4), (0, -C_(a) * 0.4, -S_(a) * 0.4), 0.04, seg=4)

saida = sys.argv[1] if len(sys.argv) > 1 else "vila.glb"
k.exportar(saida, chao=True)
