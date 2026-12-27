"""Pecas de personagem: corpo, rosto, cabelos, barbas, roupas, acessorios e armas.

As articulacoes (metros, a partir do chao) precisam bater com src/personagem.js:
quadril 0.55 | pescoco 1.00 | ombro 0.92 em x=0.285 | cotovelo -0.19 | coxa x=0.135 | joelho -0.26
"""
import math
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

CORES = {
    "pele": "#e0a884", "pele2": "#c98d6c", "cabelo": "#4a2f1e", "roupa1": "#3f7f4f", "roupa2": "#8a5a34",
    "roupa3": "#d8c49a", "metal": "#b9c0cb", "metal2": "#7d8694", "malha": "#a9afb9", "ouro": "#e0b040", "couro": "#6b4428",
    "madeira": "#7d5433", "preto": "#1d1a1f", "branco": "#f4f1ea", "olho": "#3b2a20", "boca": "#a04a44", "boca2": "#571f26", "lingua": "#dd7c80",
    "brilho": "#7fe0ff", "osso": "#e8e0c8",
    "sombra": "#b07f62", "estampa": "#1d1a1f", "estampa2": "#c8452f", "lente": "#dfeef5", "tinta": "#4a5560",
}
k = Kit(CORES, 0.9)

# Corpo atarracado: o comprimento dos ossos nao muda (as animacoes dependem dele), so a grossura.
GROSSURA = ((re.compile(r"_tronco$|^tronco_|^estampa_|^costas_|^extra_corrente"), (1.24, 1.20, 1)),
            (re.compile(r"_(braco|antebraco)$|^extra_tatuagem"), (1.30, 1.30, 1)),
            (re.compile(r"_coxa$"), (1.26, 1.26, 1)), (re.compile(r"_canela$|^pes_"), (1.36, 1.30, 1)))
k.ajuste = lambda nome: next((e for r, e in GROSSURA if r.search(nome)), None)

HC, HR = (0, 0, 0.27), (0.29, 0.27, 0.28)  # centro e raios da cabeca


def rosto(x, z, fora=0.0):
    """Ponto na superficie da frente da cabeca."""
    t = max(0.0, 1 - (x / HR[0]) ** 2 - ((z - HC[2]) / HR[2]) ** 2)
    return (x, -HR[1] * math.sqrt(t) - fora, z)


# ---------------------------------------------------------------- corpo
with k.peca("base_tronco") as p:
    p.torno("pele", [(0.13, -0.04), (0.165, 0.02), (0.15, 0.14), (0.175, 0.28), (0.165, 0.36), (0.075, 0.42), (0.07, 0.48)], esc=(1.12, 0.82))
with k.peca("base_cabeca") as p:
    p.fundidas("pele", [(HC, HR), ((0, -0.05, 0.12), (0.17, 0.19, 0.12))], seg=22)
    p.esfera("pele", (0.285, 0.01, 0.25), (0.045, 0.06, 0.075), seg=8, esp=True)

def nariz(nome, larg, alt, sai, z=0.21, ponte=0.0):
    with k.peca(nome) as p:
        p.esfera("pele2", (0, -0.272 - sai * 0.5, z), (larg, sai, alt), seg=10)
        if ponte:
            p.capsula("pele2", (0, -0.262, z + ponte), (0, -0.276 - sai * 0.35, z), larg * 0.42, larg * 0.7, seg=8)
        p.esfera("pele2", (larg * 0.72, -0.268 - sai * 0.3, z - alt * 0.25), (larg * 0.5, sai * 0.7, alt * 0.6), seg=8, esp=True)

nariz("nariz_botao", 0.030, 0.026, 0.030)
nariz("nariz_reto", 0.027, 0.028, 0.042, 0.205, 0.075)
nariz("nariz_largo", 0.043, 0.030, 0.036, 0.205, 0.05)
nariz("nariz_fino", 0.021, 0.024, 0.036, 0.208, 0.06)
nariz("nariz_batata", 0.040, 0.038, 0.042, 0.208)
with k.peca("base_braco") as p:
    p.capsula("pele", (0, 0, 0), (0, 0, -0.18), 0.066, 0.056)
with k.peca("base_antebraco") as p:
    p.capsula("pele", (0, 0, 0), (0, 0, -0.15), 0.056, 0.05)
    p.esfera("pele", (0, 0, -0.2), (0.066, 0.070, 0.076), seg=10)
    p.capsula("pele", (0, -0.045, -0.17), (0, -0.074, -0.215), 0.024, 0.022, seg=6)
with k.peca("base_coxa") as p:
    p.capsula("pele", (0, 0, 0), (0, 0, -0.25), 0.085, 0.068)
with k.peca("base_canela") as p:
    p.capsula("pele", (0, 0, 0), (0, 0, -0.22), 0.066, 0.052)
    p.esfera("pele", (0, -0.045, -0.25), (0.062, 0.11, 0.045), seg=10)

# ---------------------------------------------------------------- rosto
def olhos(nome, rx, rz, brilho=True, cor="olho", dz=0.0):
    with k.peca(nome) as p:
        x, y, z = rosto(0.108, 0.262 + dz)
        p.esfera("branco", (x, y + 0.012, z), (rx + 0.014, 0.022, rz + 0.012), rot=(0, 0, 22), seg=12, esp=True)
        p.esfera(cor, (x - 0.004, y - 0.002, z), (rx, 0.02, rz), rot=(0, 0, 22), seg=12, esp=True)
        if brilho:
            for s in (1, -1):
                p.esfera("branco", (s * x + 0.012, y - 0.02, z + rz * 0.4), (0.011, 0.006, 0.012), seg=6)

olhos("olhos_redondos", 0.036, 0.05)
olhos("olhos_grandes", 0.046, 0.062)
olhos("olhos_puxados", 0.046, 0.026)
olhos("olhos_serios", 0.04, 0.034, dz=-0.006)
with k.peca("olhos_felizes") as p:
    for s in (1, -1):
        for i in range(5):
            t0, t1 = math.pi * i / 5, math.pi * (i + 1) / 5
            a = rosto(s * 0.108 + 0.045 * math.cos(t0), 0.248 + 0.034 * math.sin(t0), 0.004)
            b = rosto(s * 0.108 + 0.045 * math.cos(t1), 0.248 + 0.034 * math.sin(t1), 0.004)
            p.capsula("olho", a, b, 0.011, seg=6)

def sobrancelha(nome, dz_dentro, dz_fora, r):
    with k.peca(nome) as p:
        p.capsula("cabelo", rosto(0.055, 0.345 + dz_dentro, 0.006), rosto(0.155, 0.345 + dz_fora, 0.004), r, r * 0.7, seg=6, esp=True)

sobrancelha("sobrancelha_normal", 0, 0.004, 0.013)
sobrancelha("sobrancelha_grossa", 0, 0.0, 0.021)
sobrancelha("sobrancelha_brava", -0.022, 0.018, 0.016)
sobrancelha("sobrancelha_fina", 0.004, 0.01, 0.007)

def boca(nome, pontos, r=0.0085, cor="boca"):
    with k.peca(nome) as p:
        for a, b in zip(pontos, pontos[1:]):
            p.capsula(cor, rosto(*a, 0.02), rosto(*b, 0.02), r, seg=6)

boca("boca_sorriso", [(-0.055, 0.142), (-0.03, 0.126), (0, 0.121), (0.03, 0.126), (0.055, 0.142)])
boca("boca_neutra", [(-0.036, 0.13), (0.036, 0.13)])
boca("boca_lado", [(-0.03, 0.124), (0.01, 0.126), (0.05, 0.142)])
with k.peca("boca_aberta") as p:
    x, y, z = rosto(0, 0.128, 0.012)
    p.esfera("boca", (x, y, z), (0.05, 0.016, 0.03), seg=10)
    p.caixa("branco", (x, y - 0.012, z + 0.016), (0.062, 0.01, 0.014), bisel=0.003)

# boca usada enquanto a pessoa fala: o jogo estica conforme a voz
with k.peca("boca_fala") as p:
    x, y, z = rosto(0, 0.13, 0.013)
    p.esfera("boca2", (x, y, z), (0.042, 0.014, 0.034), seg=12)
    p.esfera("lingua", (x, y - 0.007, z - 0.016), (0.026, 0.009, 0.014), seg=8)

# ---------------------------------------------------------------- cabelos
def touca(p, folga=0.022, testa=0.37, nuca=0.12, mat="cabelo", esp=0.02):
    """Casca que cobre a cabeca e deixa o rosto livre."""
    def corte(c):
        if c.y < -0.03:
            return c.z < testa
        return c.z < nuca + max(0, -c.y) * 1.2
    p.esfera(mat, (0, 0.008, HC[2] + 0.006), [r + folga for r in HR], seg=20, corte=corte, espessura=esp)

def franja(p, de, ate, n, z0, comp, r=0.045, lado=0.0):
    for i in range(n):
        x = de + (ate - de) * i / max(1, n - 1)
        a = rosto(x, z0, 0.012)
        b = rosto(max(-0.25, min(0.25, x + lado)), z0 - comp * (0.8 + 0.4 * p.rng.random()), 0.022)
        p.capsula("cabelo", a, b, r, r * 0.35, seg=7)

with k.peca("cabelo_curto") as p:
    touca(p)
    franja(p, -0.17, 0.17, 6, 0.44, 0.07, lado=0.03)
    for x in (-0.12, 0, 0.12):
        p.capsula("cabelo", (x, -0.05, 0.52), (x + 0.03, -0.12, 0.6), 0.075, 0.03, seg=8)
with k.peca("cabelo_social") as p:
    touca(p, folga=0.018, nuca=0.16)
    p.esfera("cabelo", (0.03, -0.09, 0.49), (0.21, 0.17, 0.1), rot=(12, 10, 0), seg=14)
    p.capsula("cabelo", (-0.13, -0.2, 0.45), (0.15, -0.2, 0.5), 0.05, 0.07, seg=8)
with k.peca("cabelo_raspado") as p:
    touca(p, folga=0.007, testa=0.4, nuca=0.14, esp=0.012)
with k.peca("cabelo_medio") as p:
    touca(p, folga=0.03, nuca=0.04)
    franja(p, -0.19, 0.19, 5, 0.45, 0.11, r=0.055, lado=-0.04)
    for a in range(-70, 71, 28):
        t = math.radians(a + 90)
        p.capsula("cabelo", (0.27 * math.cos(t), 0.25 * math.sin(t), 0.2), (0.27 * math.cos(t), 0.27 * math.sin(t), 0.0), 0.075, 0.035, seg=8)
with k.peca("cabelo_longo") as p:
    touca(p, folga=0.03, nuca=0.02)
    franja(p, -0.18, 0.18, 4, 0.45, 0.1, r=0.055, lado=0.05)
    for a in range(-80, 81, 20):
        t = math.radians(a + 90)
        p.capsula("cabelo", (0.26 * math.cos(t), 0.24 * math.sin(t), 0.22), (0.23 * math.cos(t), 0.22 * math.sin(t) + 0.02, -0.26), 0.08, 0.04, seg=8)
with k.peca("cabelo_cacheado") as p:
    touca(p, folga=0.02, nuca=0.06)
    for i in range(46):
        z = 0.12 + 0.46 * ((i * 0.618) % 1)
        t = i * 2.399
        f = math.sqrt(max(0.05, 1 - ((z - 0.27) / 0.32) ** 2))
        x, y = 0.3 * f * math.cos(t), 0.29 * f * math.sin(t) + 0.01
        if y < -0.06 and z < 0.42:
            continue
        p.pedra("cabelo", (x, y, z), 0.075, div=1, ruido=0.1)
with k.peca("cabelo_black") as p:
    p.pedra("cabelo", (0, 0.045, 0.38), (0.4, 0.36, 0.33), div=3, ruido=0.03)
with k.peca("cabelo_moicano") as p:
    touca(p, folga=0.006, testa=0.41, nuca=0.14, esp=0.012)
    for i in range(8):
        t = math.radians(-25 + i * 24)
        c = (0, -0.27 * math.cos(t), 0.27 + 0.27 * math.sin(t + 0.35))
        p.capsula("cabelo", (0, c[1] * 0.92, c[2]), (0, c[1] * 1.25, 0.27 + (c[2] - 0.27) * 1.6), 0.05, 0.018, seg=7)
with k.peca("cabelo_coque") as p:
    touca(p, folga=0.018, testa=0.41, nuca=0.1)
    p.pedra("cabelo", (0, 0.16, 0.56), 0.12, div=2, ruido=0.04)
    p.cone("roupa2", (0, 0.12, 0.49), 0.075, 0.065, 0.03, rot=(-35, 0, 0))
with k.peca("cabelo_rabo") as p:
    touca(p, folga=0.02, testa=0.4, nuca=0.1)
    franja(p, 0.02, 0.18, 3, 0.45, 0.12, r=0.045, lado=0.03)
    p.cone("roupa2", (0, 0.3, 0.42), 0.055, 0.055, 0.04, rot=(-70, 0, 0))
    p.capsula("cabelo", (0, 0.31, 0.42), (0, 0.42, 0.22), 0.065, 0.085)
    p.capsula("cabelo", (0, 0.42, 0.22), (0, 0.36, -0.1), 0.085, 0.03)
with k.peca("cabelo_trancas") as p:
    touca(p, folga=0.02, testa=0.4, nuca=0.06)
    for i in range(6):
        p.pedra("cabelo", (0.27 - i * 0.004, 0.02, 0.12 - i * 0.075), (0.055 - i * 0.004, 0.055, 0.05), div=1, ruido=0.05, esp=True)
    p.cone("roupa2", (0.247, 0.02, -0.3), 0.035, 0.04, 0.03, esp=True)
with k.peca("cabelo_espetado") as p:
    touca(p, folga=0.02)
    for i in range(22):
        t, z = i * 2.399, 0.36 + 0.22 * (i / 22)
        f = math.sqrt(max(0.02, 1 - ((z - 0.27) / 0.32) ** 2))
        x, y = 0.27 * f * math.cos(t), 0.26 * f * math.sin(t)
        p.capsula("cabelo", (x, y, z), (x * 1.5, y * 1.45 - 0.02, z + 0.13), 0.065, 0.008, seg=6)
with k.peca("cabelo_calvo") as p:
    p.esfera("cabelo", (0, 0.008, 0.276), [r + 0.016 for r in HR], seg=20,
             corte=lambda c: c.y < 0.0 or c.z > 0.36 or c.z < 0.12, espessura=0.015)

# ---------------------------------------------------------------- barbas
def queixo(p, folga, topo, mat="cabelo"):
    p.esfera(mat, (0, -0.03, 0.16), (0.235 + folga, 0.225 + folga, 0.17 + folga), seg=18,
             corte=lambda c: c.y > -0.0 or c.z > topo or (abs(c.x) < 0.075 and c.z > 0.105), espessura=0.012)

with k.peca("barba_rala") as p:
    queixo(p, 0.004, 0.19, "sombra")
with k.peca("barba_cheia") as p:
    queixo(p, 0.024, 0.2)
    p.esfera("cabelo", (0, -0.2, 0.045), (0.13, 0.08, 0.07), seg=10)
    p.capsula("cabelo", (0.012, -0.29, 0.165), (0.085, -0.262, 0.14), 0.022, 0.012, seg=7, esp=True)
with k.peca("barba_longa") as p:
    queixo(p, 0.028, 0.2)
    p.capsula("cabelo", (0, -0.2, 0.04), (0, -0.23, -0.17), 0.13, 0.04)
    p.capsula("cabelo", (0.012, -0.29, 0.165), (0.1, -0.262, 0.12), 0.026, 0.012, seg=7, esp=True)
with k.peca("barba_bigode") as p:
    p.capsula("cabelo", (0.01, -0.292, 0.165), (0.085, -0.262, 0.15), 0.024, 0.01, seg=7, esp=True)
with k.peca("barba_cavanhaque") as p:
    p.capsula("cabelo", (0.012, -0.29, 0.163), (0.062, -0.265, 0.14), 0.014, 0.012, seg=6, esp=True)
    p.capsula("cabelo", (0.062, -0.265, 0.14), (0.045, -0.255, 0.075), 0.012, 0.018, seg=6, esp=True)
    p.capsula("cabelo", (0, -0.25, 0.07), (0, -0.25, 0.02), 0.05, 0.024, seg=8)

# ---------------------------------------------------------------- acessorios do rosto
def aro(p, forma, lente=None):
    for s in (1, -1):
        c = rosto(s * 0.108, 0.258, 0.03)
        n = 12
        def pt(i):
            t = 2 * math.pi * i / n
            x, z = math.cos(t), math.sin(t)
            if forma == "quadrado":
                m = max(abs(x), abs(z)) ** 0.75
                x, z = x / m, z / m * 0.8
            return (c[0] + 0.076 * x, c[1] + abs(c[0] + 0.076 * x) * 0.25 - 0.027, c[2] + 0.072 * z)
        for i in range(n):
            p.capsula("preto", pt(i), pt(i + 1), 0.0085, seg=5)
        if lente:
            p.esfera(lente, (c[0], c[1] - 0.002, c[2]), (0.07, 0.008, 0.06), rot=(0, 0, s * 14), seg=12)
        p.capsula("preto", (s * 0.18, c[1] + 0.02, 0.27), (s * 0.3, 0.0, 0.275), 0.0085, seg=5)
    y = rosto(0, 0.262, 0.03)[1]
    p.capsula("preto", (-0.033, y - 0.012, 0.268), (0.033, y - 0.012, 0.268), 0.0085, seg=5)

with k.peca("rosto_oculos_redondo") as p:
    aro(p, "redondo")
with k.peca("rosto_oculos_quadrado") as p:
    aro(p, "quadrado")
with k.peca("rosto_oculos_escuros") as p:
    aro(p, "quadrado", "preto")
with k.peca("rosto_tapa_olho") as p:
    x, y, z = rosto(0.108, 0.26, 0.022)
    p.esfera("preto", (x, y, z), (0.066, 0.016, 0.066), rot=(0, 0, 20), seg=12)
    p.torno("preto", [(0.302, -0.008), (0.302, 0.008)], esc=(1, 0.95), pos=(0, 0, 0.32), rot=(0, 16, 0), arco=2)
with k.peca("rosto_cicatriz") as p:
    p.capsula("boca", rosto(0.13, 0.36, 0.0), rosto(0.09, 0.17, 0.0), 0.009, seg=5)
with k.peca("rosto_pintura") as p:
    for dz in (0.0, 0.035):
        p.capsula("roupa1", rosto(0.12, 0.19 - dz, 0.0), rosto(0.2, 0.2 - dz, 0.0), 0.011, seg=5, esp=True)

# ---------------------------------------------------------------- cabeca (equipamento)
with k.peca("cabeca_elmo") as p:  # capacete de malha com crista de plumas
    p.esfera("malha", (0, 0.005, 0.285), (0.345, 0.33, 0.33), seg=16, espessura=0.03,
             corte=lambda c: (c.y < -0.02 and c.z < 0.35) or c.z < 0.02)
    p.torno("metal", [(0.345, -0.035), (0.372, 0.0), (0.345, 0.035)], esc=(1, 0.95), pos=(0, 0, 0.37), seg=14)
    p.caixa("metal", (0, -0.33, 0.28), (0.05, 0.035, 0.2), bisel=0.012)
    for i in range(7):  # crista: blocos encaixados, da testa ate a nuca
        g = 40 + i * 22
        a, d = math.radians(g), 0.375 if i in (1, 2, 3) else 0.355
        p.caixa("roupa2", (0, -d * math.cos(a), 0.285 + d * math.sin(a)), (0.09, 0.175, 0.16 - i * 0.008), rot=(90 - g, 0, 0), bisel=0.03)
with k.peca("cabeca_chapeu_mago") as p:
    p.torno("roupa1", [(0.5, 0.4), (0.49, 0.42), (0.31, 0.45), (0.27, 0.56), (0.18, 0.75)], seg=18)
    p.capsula("roupa1", (0, 0, 0.74), (0.04, 0.12, 0.95), 0.18, 0.09)
    p.capsula("roupa1", (0.04, 0.12, 0.95), (0.1, 0.28, 0.99), 0.09, 0.02)
    p.torno("roupa2", [(0.318, 0.44), (0.324, 0.47), (0.295, 0.5)], seg=18)
    p.caixa("ouro", (0, -0.315, 0.47), (0.075, 0.02, 0.06))
with k.peca("cabeca_chapeu_pirata") as p:  # tres bicos, com caveira na frente
    p.torno("roupa1", [(0.33, 0.4), (0.335, 0.47), (0.3, 0.6), (0.2, 0.68), (0, 0.7)], seg=12)
    for a, b in ((-90, 30), (30, 150), (150, 270)):  # aba dobrada para cima em tres lados
        q = [(math.cos(math.radians(a + (b - a) * t)), math.sin(math.radians(a + (b - a) * t)), abs(t - 0.5) * 2) for t in (0, 0.2, 0.4, 0.6, 0.8, 1)]
        for (x, y, u), (x2, y2, u2) in zip(q, q[1:]):
            p.casco("roupa1", [(c * (0.33 + f * e), d * (0.32 + f * e), z) for c, d, e in ((x, y, 0.2 * u ** 2 + 0.02), (x2, y2, 0.2 * u2 ** 2 + 0.02)) for f, z in ((0, 0.42), (0, 0.45), (1, 0.66 - 0.16 * (e > 0.1)), (1.18, 0.65 - 0.16 * (e > 0.1)))])
            p.capsula("roupa3", (x * (0.33 + 0.22 * u ** 2 + 0.025), y * (0.32 + 0.22 * u ** 2 + 0.025), 0.665 - 0.16 * (u > 0.7)), (x2 * (0.33 + 0.22 * u2 ** 2 + 0.025), y2 * (0.32 + 0.22 * u2 ** 2 + 0.025), 0.665 - 0.16 * (u2 > 0.7)), 0.018, seg=4)
    p.esfera("branco", (0, -0.385, 0.57), (0.06, 0.025, 0.055), seg=8)
    p.caixa("branco", (0, -0.385, 0.515), (0.055, 0.03, 0.03), bisel=0)
    p.esfera("preto", (0.022, -0.41, 0.572), (0.015, 0.01, 0.018), seg=6, esp=True)
    p.fronde("roupa2", (0.24, 0.12, 0.6), 35, 0.4, 0.13, ergue=0.9, cai=0.7, n=4)
with k.peca("cabeca_bandana") as p:
    p.esfera("roupa1", (0, 0.01, 0.285), (0.325, 0.31, 0.315), seg=16, corte=lambda c: c.z < 0.4 - 0.12 * (c.y + 0.3), espessura=0.02)
    p.torno("roupa2", [(0.325, -0.03), (0.34, 0.0), (0.322, 0.035)], esc=(1, 0.95), pos=(0, 0.01, 0.385), rot=(-7, 0, 0), seg=14)
    p.esfera("roupa1", (0.05, 0.33, 0.36), 0.05, seg=7)
    p.capsula("roupa1", (0.06, 0.34, 0.35), (0.14, 0.42, 0.16), 0.04, 0.02, seg=5)
    p.capsula("roupa2", (0.04, 0.34, 0.35), (0.04, 0.46, 0.2), 0.035, 0.015, seg=5)
with k.peca("cabeca_capuz") as p:
    p.esfera("roupa1", (0, 0.03, 0.27), (0.35, 0.33, 0.35), seg=20, espessura=0.025,
             corte=lambda c: (c.y < -0.14 and (c.x / 0.24) ** 2 + ((c.z - 0.24) / 0.27) ** 2 < 1) or c.z < -0.02)
    p.capsula("roupa1", (0, 0.2, 0.5), (0, 0.4, 0.42), 0.13, 0.03)
with k.peca("cabeca_coroa") as p:
    p.torno("ouro", [(0.285, 0.0), (0.3, 0.07)], seg=16, pos=(0, 0, 0.44), esc=(1, 0.95), arco=1)
    for i in range(8):
        t = math.pi / 4 * i
        p.cone("ouro", (0.29 * math.cos(t), 0.275 * math.sin(t), 0.55), 0.04, 0.0, 0.1, seg=5)
        p.esfera("boca" if i % 2 else "brilho", (0.302 * math.cos(t), 0.287 * math.sin(t), 0.475), 0.02, seg=6)
with k.peca("cabeca_bone") as p:
    p.esfera("roupa1", (0, 0.01, 0.3), (0.325, 0.31, 0.3), seg=18, espessura=0.02, corte=lambda c: c.z < 0.39)
    p.caixa("roupa2", (0, -0.36, 0.4), (0.36, 0.26, 0.025), rot=(8, 0, 0), bisel=0.012)
    p.esfera("roupa2", (0, 0.01, 0.605), 0.025, seg=6)
with k.peca("cabeca_gorro") as p:
    p.esfera("roupa1", (0, 0.015, 0.31), (0.33, 0.315, 0.33), seg=18, espessura=0.02, corte=lambda c: c.z < 0.4)
    p.torno("roupa3", [(0.335, 0.37), (0.35, 0.4), (0.335, 0.45)], esc=(1, 0.95), seg=18)
    p.pedra("roupa3", (0, 0.015, 0.68), 0.075, div=2, ruido=0.06)
with k.peca("cabeca_tiara") as p:
    p.torno("ouro", [(0.3, 0.0), (0.302, 0.025)], pos=(0, 0, 0.43), esc=(1, 0.95), seg=18, arco=1)
    p.esfera("brilho", (0, -0.292, 0.445), (0.028, 0.018, 0.034), seg=8)
with k.peca("cabeca_chifres") as p:
    p.esfera("couro", (0, 0.005, 0.29), (0.325, 0.31, 0.32), seg=18, espessura=0.02, corte=lambda c: c.z < 0.38)
    p.torno("metal2", [(0.33, 0.37), (0.338, 0.395), (0.33, 0.42)], esc=(1, 0.95), seg=18)
    p.capsula("osso", (0.29, 0, 0.45), (0.44, -0.02, 0.52), 0.065, 0.05, esp=True)
    p.capsula("osso", (0.44, -0.02, 0.52), (0.48, -0.05, 0.7), 0.05, 0.01, esp=True)
with k.peca("cabeca_flores") as p:
    p.torno("roupa1", [(0.3, 0.0), (0.315, 0.02), (0.3, 0.04)], pos=(0, 0, 0.42), esc=(1, 0.95), seg=16)
    for i in range(9):
        t = 2 * math.pi * i / 9
        p.pedra(("boca", "ouro", "branco")[i % 3], (0.31 * math.cos(t), 0.29 * math.sin(t), 0.45), 0.045, div=1)

# ---------------------------------------------------------------- roupas de cima
TORSO = [(0.18, -0.05), (0.19, 0.0), (0.172, 0.13), (0.198, 0.28), (0.188, 0.36), (0.1, 0.425)]
E = (1.12, 0.86)

def manga(nome, mat, r=0.082, comp=-0.17, punho=None):
    with k.peca(nome) as p:
        p.capsula(mat, (0, 0, 0.005), (0, 0, comp), r, r * 0.92)
        if punho:
            p.cone(punho, (0, 0, comp - 0.03), r * 0.98, r, 0.035)

def manga2(nome, mat, r=0.072, punho=None):
    with k.peca(nome) as p:
        p.capsula(mat, (0, 0, 0), (0, 0, -0.11), r, r * 0.96)
        if punho:
            p.cone(punho, (0, 0, -0.145), r * 1.1, r * 1.05, 0.045)

with k.peca("peito_camiseta_tronco") as p:
    p.torno("roupa1", TORSO, esc=E)
    p.torno("roupa2", [(0.103, 0.405), (0.11, 0.42), (0.095, 0.435)], esc=E)
manga("peito_camiseta_braco", "roupa1", r=0.085, comp=-0.1, punho="roupa2")

with k.peca("peito_moletom_tronco") as p:
    p.torno("roupa1", [(r + 0.018, z) for r, z in TORSO], esc=E)
    p.torno("roupa2", [(0.19, -0.075), (0.202, -0.05), (0.195, -0.02)], esc=E)
    p.torno("roupa1", [(0.1, 0.4), (0.185, 0.41), (0.2, 0.47), (0.14, 0.5)], esc=(1, 0.95), pos=(0, 0.05, 0))
    p.caixa("roupa2", (0, -0.17, 0.06), (0.2, 0.03, 0.1))
    p.capsula("branco", (0.04, -0.185, 0.38), (0.045, -0.2, 0.26), 0.009, seg=5, esp=True)
manga("peito_moletom_braco", "roupa1", r=0.09)
manga2("peito_moletom_antebraco", "roupa1", r=0.078, punho="roupa2")

with k.peca("peito_tunica_tronco") as p:
    p.torno("roupa1", [(0.265, -0.2), (0.21, -0.02)] + TORSO[2:], esc=E)
    p.torno("couro", [(0.2, 0.0), (0.208, 0.025), (0.196, 0.05)], esc=E)
    p.caixa("ouro", (0, -0.178, 0.025), (0.06, 0.02, 0.05), bisel=0.008)
    p.torno("roupa2", [(0.265, -0.205), (0.275, -0.19), (0.262, -0.17)], esc=E)
    p.placa("roupa2", [(-0.055, 0.42), (0.055, 0.42), (0, 0.27)], 0.02, pos=(0, -0.158, 0), rot=(-6, 0, 0))
manga("peito_tunica_braco", "roupa1", r=0.088, comp=-0.13, punho="roupa2")

with k.peca("peito_couro_tronco") as p:
    p.torno("couro", [(0.235, -0.13), (0.2, 0.0)] + TORSO[2:], esc=E)
    p.torno("roupa2", [(0.2, 0.0), (0.21, 0.025), (0.198, 0.055)], esc=E)
    p.capsula("roupa2", (-0.17, -0.12, 0.37), (0.15, -0.165, 0.06), 0.022, seg=6)
    for z in (0.12, 0.19, 0.26):
        p.esfera("metal", (0.06, -0.166, z), 0.015, seg=6, esp=True)
    p.caixa("metal", (0, -0.182, 0.026), (0.06, 0.02, 0.05), bisel=0.008)
manga("peito_couro_braco", "roupa1", r=0.082)
with k.peca("peito_couro_antebraco") as p:
    p.cone("couro", (0, 0, -0.085), 0.066, 0.084, 0.12)
    p.torno("roupa2", [(0.076, -0.045), (0.088, -0.03), (0.076, -0.015)], seg=10)
    p.pedra("couro", (0, 0, -0.2), (0.074, 0.078, 0.082), div=1, ruido=0)
    p.capsula("couro", (0, -0.05, -0.165), (0, -0.08, -0.215), 0.028, 0.025, seg=6)

with k.peca("peito_armadura_tronco") as p:  # cota de malha, saiote de pano, cinto largo e ombreira dourada
    p.torno("malha", [(0.19, -0.02), (0.186, 0.12), (0.212, 0.27), (0.196, 0.37), (0.11, 0.43)], esc=(1.12, 0.92), seg=14)
    p.torno("roupa1", [(0.285, -0.2), (0.25, -0.1), (0.2, 0.0)], esc=E, seg=14)
    p.torno("ouro", [(0.284, -0.205), (0.296, -0.19), (0.281, -0.17)], esc=E, seg=14)
    p.torno("couro", [(0.196, -0.03), (0.212, 0.0), (0.212, 0.04), (0.192, 0.065)], esc=(1.12, 0.94), seg=14)
    p.caixa("ouro", (0, -0.198, 0.018), (0.085, 0.03, 0.075), bisel=0.012)
    p.torno("ouro", [(0.262, 0.255), (0.258, 0.30), (0.21, 0.385), (0.125, 0.435)], esc=(1.16, 0.94), seg=12)
    p.torno("roupa3", [(0.264, 0.235), (0.278, 0.255), (0.262, 0.282)], esc=(1.16, 0.94), seg=12)
    p.torno("malha", [(0.118, 0.4), (0.15, 0.43), (0.128, 0.485)], esc=(1.05, 1))
with k.peca("peito_armadura_braco") as p:
    p.capsula("roupa1", (0, 0, 0), (0, 0, -0.17), 0.09, 0.078)
    p.esfera("ouro", (0.012, 0, 0.012), (0.122, 0.122, 0.098), seg=10, corte=lambda c: c.z < -0.02, espessura=0.02)
    p.torno("roupa3", [(0.116, -0.034), (0.128, -0.016), (0.116, 0.002)], pos=(0.012, 0, 0), seg=10)
with k.peca("peito_armadura_antebraco") as p:  # luvao
    p.capsula("roupa1", (0, 0, 0), (0, 0, -0.06), 0.078, 0.072)
    p.cone("roupa2", (0, 0, -0.105), 0.07, 0.092, 0.095)
    p.torno("ouro", [(0.088, -0.072), (0.1, -0.058), (0.088, -0.044)], seg=10)
    p.pedra("roupa2", (0, 0, -0.2), (0.077, 0.081, 0.084), div=1, ruido=0)
    p.capsula("roupa2", (0, -0.05, -0.165), (0, -0.082, -0.215), 0.03, 0.026, seg=6)

with k.peca("peito_manto_tronco") as p:
    p.torno("roupa1", [(0.31, -0.42), (0.3, -0.4), (0.215, -0.02)] + TORSO[2:], esc=E, seg=18)
    p.torno("roupa2", [(0.312, -0.43), (0.32, -0.41), (0.3, -0.37)], esc=E, seg=18)
    p.torno("roupa2", [(0.2, 0.0), (0.212, 0.03), (0.196, 0.06)], esc=E)
    p.placa("roupa2", [(-0.045, 0.4), (0.045, 0.4), (0.06, -0.4), (-0.06, -0.4)], 0.02, pos=(0, -0.215, 0), rot=(-9, 0, 0))
    p.torno("roupa2", [(0.105, 0.4), (0.16, 0.41), (0.13, 0.46)], esc=(1.1, 0.95))
    p.esfera("brilho", (0, -0.178, 0.36), (0.024, 0.016, 0.028), seg=8)
manga("peito_manto_braco", "roupa1", r=0.09)
with k.peca("peito_manto_antebraco") as p:
    p.cone("roupa1", (0, 0, -0.075), 0.12, 0.08, 0.17)
    p.torno("roupa2", [(0.118, -0.165), (0.128, -0.155), (0.116, -0.135)])

with k.peca("peito_casaco_tronco") as p:
    p.torno("roupa1", [(0.27, -0.22), (0.235, -0.05), (0.21, 0.13), (0.225, 0.28), (0.205, 0.37), (0.12, 0.43)], esc=(1.1, 0.92))
    p.torno("roupa3", [(0.27, -0.24), (0.295, -0.21), (0.268, -0.17)], esc=(1.1, 0.92))
    p.torno("roupa3", [(0.12, 0.38), (0.21, 0.4), (0.2, 0.47), (0.12, 0.5)], esc=(1.05, 0.98))
    p.capsula("roupa3", (0, -0.21, 0.36), (0, -0.235, -0.2), 0.026, seg=6)
    for z in (0.0, 0.12, 0.24):
        p.capsula("couro", (0.03, -0.212, z), (0.09, -0.2, z), 0.013, seg=5)
manga("peito_casaco_braco", "roupa1", r=0.095)
manga2("peito_casaco_antebraco", "roupa1", r=0.082, punho="roupa3")

with k.peca("peito_barbaro_tronco") as p:
    p.capsula("couro", (-0.18, -0.09, 0.36), (0.16, -0.15, 0.04), 0.026, seg=6)
    p.capsula("couro", (-0.18, 0.09, 0.36), (0.16, 0.14, 0.04), 0.026, seg=6)
    p.torno("couro", [(0.255, -0.18), (0.2, -0.01), (0.185, 0.04)], esc=E)
    p.torno("ouro", [(0.186, 0.02), (0.196, 0.035), (0.184, 0.05)], esc=E)
    p.torno("roupa3", [(0.255, -0.2), (0.275, -0.175), (0.25, -0.14)], esc=E)
with k.peca("peito_barbaro_braco") as p:
    p.pedra("roupa3", (0.015, 0, 0.03), (0.12, 0.12, 0.085), div=2, ruido=0.09)
with k.peca("peito_barbaro_antebraco") as p:
    p.cone("couro", (0, 0, -0.09), 0.066, 0.072, 0.1)

with k.peca("peito_festa_tronco") as p:
    p.torno("roupa1", [(0.225, -0.1), (0.2, 0.0)] + TORSO[2:], esc=E)
    p.placa("branco", [(-0.07, 0.42), (0.07, 0.42), (0, 0.16)], 0.02, pos=(0, -0.166, 0), rot=(-5, 0, 0))
    p.placa("boca", [(-0.022, 0.38), (0.022, 0.38), (0.028, 0.2), (0, 0.17), (-0.028, 0.2)], 0.016, pos=(0, -0.182, 0), rot=(-5, 0, 0))
    for z in (0.0, 0.08):
        p.esfera("ouro", (0.03, -0.178, z), 0.013, seg=6)
manga("peito_festa_braco", "roupa1", r=0.084)
manga2("peito_festa_antebraco", "roupa1", r=0.074, punho="branco")

# ---------------------------------------------------------------- pernas e pes
def pernas(nome, mat, r=0.098, joelho=None):
    with k.peca(f"pernas_{nome}_coxa") as p:
        p.capsula(mat, (0, 0, 0.015), (0, 0, -0.25), r, r * 0.82)
    with k.peca(f"pernas_{nome}_canela") as p:
        p.capsula(mat, (0, 0, 0), (0, 0, -0.2), r * 0.82, r * 0.72)
        if joelho:
            p.esfera(joelho, (0, -0.035, 0), (0.08, 0.07, 0.08), seg=10)

pernas("calca", "roupa2")
pernas("couro", "couro", joelho="roupa2")
pernas("placas", "metal2", r=0.102, joelho="metal")
with k.peca("pernas_bermuda_coxa") as p:
    p.capsula("roupa2", (0, 0, 0.015), (0, 0, -0.2), 0.1, 0.1)
    p.cone("roupa2", (0, 0, -0.245), 0.108, 0.1, 0.08)

with k.peca("pes_botas") as p:
    p.cone("couro", (0, 0, -0.17), 0.074, 0.084, 0.15)
    p.torno("roupa2", [(0.08, -0.125), (0.1, -0.11), (0.1, -0.075), (0.08, -0.06)], seg=10)
    p.caixa("couro", (0, -0.045, -0.232), (0.15, 0.25, 0.105), bisel=0.042)
    p.caixa("preto", (0, -0.045, -0.279), (0.158, 0.262, 0.026), bisel=0.008)
with k.peca("pes_metal") as p:
    p.cone("metal", (0, 0, -0.15), 0.074, 0.092, 0.19)
    p.torno("ouro", [(0.092, -0.07), (0.102, -0.055), (0.092, -0.035)])
    p.esfera("metal", (0, -0.05, -0.235), (0.082, 0.135, 0.065), seg=10)
    p.caixa("metal2", (0, -0.045, -0.277), (0.145, 0.25, 0.025), bisel=0.01)
with k.peca("pes_tenis") as p:
    p.cone("branco", (0, 0, -0.2), 0.066, 0.064, 0.05)
    p.esfera("roupa1", (0, -0.05, -0.238), (0.076, 0.128, 0.056), seg=12)
    p.caixa("branco", (0, -0.045, -0.272), (0.148, 0.25, 0.034), bisel=0.014)
    p.capsula("branco", (-0.03, -0.11, -0.195), (0.03, -0.11, -0.195), 0.009, seg=5)
with k.peca("pes_pelo") as p:
    p.cone("couro", (0, 0, -0.17), 0.075, 0.088, 0.15)
    p.pedra("roupa3", (0, 0, -0.09), (0.112, 0.112, 0.05), div=2, ruido=0.08)
    p.esfera("couro", (0, -0.05, -0.235), (0.084, 0.13, 0.064), seg=12)

# ---------------------------------------------------------------- costas
def capa(nome, comp, larg):
    with k.peca(nome) as p:
        n = 7
        p.torno("roupa1", [(0.2, 0.41), (0.225, 0.3), (0.24 + larg * 0.4, 0.41 - comp * 0.6), (0.25 + larg, 0.41 - comp)],
                seg=n * 2, esc=(1.08, 0.9), arco=205, pos=(0, 0.02, 0))
        p.torno("roupa2", [(0.205, 0.38), (0.225, 0.4), (0.18, 0.44)], seg=n * 2, esc=(1.08, 0.92), arco=70)
        p.esfera("ouro", (0.13, -0.155, 0.39), 0.026, seg=8, esp=True)

capa("costas_capa", 0.78, 0.14)
capa("costas_capa_curta", 0.45, 0.08)
with k.peca("costas_mochila") as p:
    p.caixa("couro", (0, 0.25, 0.2), (0.3, 0.18, 0.32), bisel=0.05)
    p.caixa("roupa2", (0, 0.27, 0.31), (0.31, 0.19, 0.12), bisel=0.04)
    p.capsula("roupa3", (-0.17, 0.26, 0.41), (0.17, 0.26, 0.41), 0.055)
    p.capsula("couro", (0.12, 0.12, 0.38), (0.13, -0.165, 0.3), 0.018, seg=6, esp=True)
    p.capsula("couro", (0.13, -0.165, 0.3), (0.13, 0.13, 0.08), 0.018, seg=6, esp=True)
with k.peca("costas_asas") as p:
    for i in range(6):
        a = math.radians(62 - i * 24)
        c = 0.62 - i * 0.055
        p.capsula("branco", (0.07, 0.19, 0.3), (0.07 + c * math.cos(a), 0.3, 0.3 + c * math.sin(a)), 0.055, 0.022, seg=7, esp=True)
with k.peca("costas_aljava") as p:
    p.cone("couro", (0.03, 0.22, 0.2), 0.06, 0.075, 0.4, rot=(0, 24, 0))
    for i in range(4):
        x = 0.1 + i * 0.022
        p.capsula("madeira", (x, 0.2 + (i % 2) * 0.04, 0.36), (x + 0.05, 0.2 + (i % 2) * 0.04, 0.5), 0.007, seg=5)
        p.caixa("branco", (x + 0.05, 0.2 + (i % 2) * 0.04, 0.5), (0.035, 0.006, 0.07), rot=(0, 24, 0), bisel=0)

# ---------------------------------------------------------------- armas: punho na origem, ponta para +Z
def cabo(p, a, b, r=0.02, mat="couro"):
    p.capsula(mat, (0, 0, a), (0, 0, b), r, seg=8)

with k.peca("arma_espada") as p:
    cabo(p, -0.08, 0.06)
    p.esfera("ouro", (0, 0, -0.11), 0.033, seg=8)
    p.caixa("ouro", (0, 0, 0.09), (0.22, 0.05, 0.04), bisel=0.012)
    p.placa("metal", [(-0.042, 0.1), (0.042, 0.1), (0.036, 0.66), (0, 0.76), (-0.036, 0.66)], 0.026)
    p.placa("metal2", [(-0.01, 0.1), (0.01, 0.1), (0.006, 0.6), (-0.006, 0.6)], 0.034)
with k.peca("arma_montante") as p:
    cabo(p, -0.18, 0.08, 0.023)
    p.esfera("ouro", (0, 0, -0.21), 0.042, seg=8)
    p.caixa("metal2", (0, 0, 0.11), (0.34, 0.06, 0.05), bisel=0.015)
    p.placa("metal", [(-0.07, 0.13), (0.07, 0.13), (0.075, 0.95), (0, 1.12), (-0.075, 0.95)], 0.034)
    p.placa("metal2", [(-0.02, 0.13), (0.02, 0.13), (0.012, 0.9), (-0.012, 0.9)], 0.044)
with k.peca("arma_adaga") as p:
    cabo(p, -0.06, 0.04, 0.018)
    p.caixa("metal2", (0, 0, 0.06), (0.12, 0.04, 0.025), bisel=0.008)
    p.placa("metal", [(-0.03, 0.07), (0.03, 0.07), (0.034, 0.24), (0.0, 0.4), (-0.02, 0.24)], 0.02)
with k.peca("arma_machado") as p:
    cabo(p, -0.22, 0.6, 0.024, "madeira")
    p.placa("metal", [(0.02, 0.4), (0.13, 0.33), (0.25, 0.25), (0.29, 0.46), (0.25, 0.68), (0.13, 0.6), (0.02, 0.54)], 0.03)
    p.placa("metal2", [(-0.02, 0.42), (-0.12, 0.47), (-0.02, 0.52)], 0.03)
    p.cone("metal2", (0, 0, 0.47), 0.042, 0.042, 0.16)
with k.peca("arma_martelo") as p:
    cabo(p, -0.22, 0.6, 0.026, "madeira")
    p.caixa("metal", (0, 0, 0.6), (0.36, 0.17, 0.18), bisel=0.035)
    p.caixa("ouro", (0, 0, 0.6), (0.08, 0.185, 0.195), bisel=0.02)
with k.peca("arma_maca") as p:
    cabo(p, -0.12, 0.38, 0.021)
    p.esfera("metal", (0, 0, 0.47), 0.09, seg=10)
    for i in range(6):
        t = math.pi / 3 * i
        p.placa("ouro", [(0.06, 0.38), (0.13, 0.43), (0.13, 0.51), (0.06, 0.56)], 0.022, rot=(0, 0, math.degrees(t)))
with k.peca("arma_cajado") as p:
    p.capsula("madeira", (0, 0, -0.55), (0, 0, 0.55), 0.022, 0.028, seg=8)
    for i in range(3):
        t = 2 * math.pi * i / 3
        a, b = (0.02 * math.cos(t), 0.02 * math.sin(t), 0.54), (0.1 * math.cos(t), 0.1 * math.sin(t), 0.66)
        p.capsula("madeira", a, b, 0.024, 0.02, seg=6)
        p.capsula("madeira", b, (0.055 * math.cos(t), 0.055 * math.sin(t), 0.79), 0.02, 0.008, seg=6)
    p.pedra("brilho", (0, 0, 0.68), (0.06, 0.06, 0.08), div=1, ruido=0.04)
with k.peca("arma_varinha") as p:
    p.capsula("madeira", (0, 0, -0.06), (0, 0, 0.34), 0.02, 0.01, seg=7)
    p.cone("ouro", (0, 0, 0.05), 0.026, 0.022, 0.03)
    p.pedra("brilho", (0, 0, 0.37), 0.034, div=1, ruido=0.04)
with k.peca("arma_arco") as p:
    pts = [(0, 0.05 - 0.2 * (z / 0.55) ** 2 * -1, z) for z in (-0.55, -0.42, -0.26, -0.1, 0.1, 0.26, 0.42, 0.55)]
    for a, b in zip(pts, pts[1:]):
        p.capsula("madeira", a, b, 0.022, seg=7)
    p.cone("couro", (0, 0.05, 0), 0.03, 0.03, 0.15)
    p.capsula("branco", pts[0], pts[-1], 0.005, seg=4)
with k.peca("arma_foice") as p:
    p.capsula("madeira", (0, 0, -0.5), (0, 0, 0.62), 0.024, seg=8)
    p.placa("metal", [(-0.02, 0.6), (-0.02, 0.7), (0.24, 0.68), (0.42, 0.58), (0.52, 0.4), (0.38, 0.5), (0.2, 0.58)], 0.024)
with k.peca("mao2_escudo") as p:  # redondo, de tabua, com aro de ferro
    p.cone("madeira", (0, -0.02, 0), 0.27, 0.245, 0.045, rot=(90, 0, 0), seg=14)
    for i in range(5):
        x = -0.17 + i * 0.085
        p.caixa("roupa1" if i % 2 else "madeira", (x, -0.045, 0), (0.078, 0.022, 2 * math.sqrt(0.235 ** 2 - x * x)), bisel=0.008)
    p.torno("metal2", [(0.245, -0.035), (0.29, -0.02), (0.29, 0.02), (0.245, 0.035)], seg=14, rot=(90, 0, 0), pos=(0, -0.02, 0))
    p.pedra("ouro", (0, -0.06, 0), (0.075, 0.05, 0.075), div=1, ruido=0)
with k.peca("mao2_escudo_torre") as p:
    p.placa("metal", [(-0.21, 0.32), (0.21, 0.32), (0.22, -0.12), (0, -0.42), (-0.22, -0.12)], 0.05)
    p.placa("roupa1", [(-0.17, 0.28), (0.17, 0.28), (0.175, -0.1), (0, -0.35), (-0.175, -0.1)], 0.07)
    p.caixa("ouro", (0, -0.04, 0.02), (0.05, 0.03, 0.44), bisel=0.01)
    p.caixa("ouro", (0, -0.04, 0.08), (0.26, 0.03, 0.05), bisel=0.01)
with k.peca("mao2_livro") as p:
    p.caixa("roupa1", (0, 0, 0), (0.22, 0.07, 0.28), bisel=0.015)
    p.caixa("branco", (0.012, 0, 0), (0.21, 0.05, 0.26), bisel=0.004)
    p.pedra("brilho", (0, -0.04, 0), (0.04, 0.02, 0.04), div=1, ruido=0.02)

# ---------------------------------------------------------------- racas dos herois (o porte de cada uma esta em RACAS, src/dados.js)
with k.peca("raca_elfo") as p:  # orelhas compridas, viradas para tras e para cima
    p.placa("pele", [(0, -0.055), (0.13, 0.0), (0.27, 0.115), (0.12, 0.085), (0, 0.075)], 0.05, pos=(0.262, 0.01, 0.255), rot=(0, 0, 24), esp=True)
    p.placa("pele2", [(0.02, -0.022), (0.12, 0.02), (0.2, 0.075), (0.11, 0.058), (0.02, 0.045)], 0.012, pos=(0.272, -0.018, 0.255), rot=(0, 0, 24), esp=True)
with k.peca("raca_anao") as p:  # narigao, bochechas e orelhas redondas
    p.esfera("pele2", (0, -0.31, 0.205), (0.062, 0.058, 0.052), seg=10)
    p.esfera("pele2", (0.036, -0.292, 0.19), (0.034, 0.034, 0.03), seg=8, esp=True)
    p.esfera("pele2", (*rosto(0.165, 0.19, -0.012)[:2], 0.19), (0.05, 0.022, 0.04), rot=(0, 0, 34), seg=8, esp=True)
    p.esfera("pele", (0.295, 0.01, 0.25), (0.062, 0.05, 0.085), seg=8, esp=True)
with k.peca("raca_orc") as p:  # queixada com presas, testa saltada e orelha pontuda curta
    p.fundidas("pele", [((0, -0.075, 0.075), (0.215, 0.215, 0.105)), ((0, -0.2, 0.085), (0.135, 0.105, 0.07))], seg=18)
    p.capsula("pele", rosto(0.03, 0.385, 0.004), rosto(0.19, 0.372, -0.004), 0.034, 0.03, seg=8, esp=True)
    p.cone("osso", (0.082, -0.262, 0.150), 0.026, 0.004, 0.105, rot=(8, 7, 0), seg=6, esp=True)
    p.placa("pele", [(0, -0.05), (0.09, 0.0), (0.155, 0.07), (0.075, 0.065), (0, 0.06)], 0.05, pos=(0.265, 0.01, 0.25), rot=(0, 0, 18), esp=True)
    p.placa("pele2", [(0.02, -0.02), (0.08, 0.014), (0.115, 0.045), (0.07, 0.04), (0.02, 0.035)], 0.012, pos=(0.272, -0.018, 0.25), rot=(0, 0, 18), esp=True)
with k.peca("barba_trancada") as p:  # barba de anao: cheia, com duas trancas presas por argolas
    queixo(p, 0.03, 0.2)
    p.esfera("cabelo", (0, -0.2, 0.045), (0.17, 0.09, 0.085), seg=10)
    p.capsula("cabelo", (0, -0.23, 0.02), (0, -0.25, -0.12), 0.085, 0.03, seg=8)
    p.capsula("cabelo", (0.012, -0.292, 0.165), (0.11, -0.262, 0.125), 0.03, 0.016, seg=7, esp=True)
    for i in range(3):
        p.pedra("cabelo", (0.095 + i * 0.006, -0.235 - i * 0.006, -0.02 - i * 0.055), 0.044 - i * 0.004, div=1, ruido=0.03, esp=True)
    p.cone("ouro", (0.112, -0.25, -0.17), 0.032, 0.032, 0.03, seg=8, esp=True)
    p.cone("cabelo", (0.114, -0.252, -0.215), 0.012, 0.03, 0.06, seg=6, esp=True)

# ---------------------------------------------------------------- racas de inimigos humanoides
with k.peca("cabeca_goblin") as p:
    p.capsula("pele", (0.26, 0, 0.27), (0.56, 0.06, 0.36), 0.085, 0.01, esp=True)
    p.capsula("pele2", (0, -0.27, 0.22), (0, -0.4, 0.18), 0.045, 0.025)
    p.cone("osso", (0.05, -0.27, 0.115), 0.016, 0.0, 0.06, rot=(-8, 0, 0), seg=6, esp=True)
with k.peca("cabeca_caveira") as p:
    for s in (1, -1):
        x, y, z = rosto(s * 0.105, 0.25, 0.004)
        p.esfera("preto", (x, y + 0.01, z), (0.066, 0.03, 0.07), seg=10)
        p.esfera("brilho", (x, y - 0.018, z), 0.02, seg=6)
    p.cone("preto", (0, rosto(0, 0.17)[1] - 0.022, 0.185), 0.03, 0.0, 0.05, seg=4)
    for i in range(5):
        p.caixa("branco", rosto(-0.056 + i * 0.028, 0.09, 0.03), (0.022, 0.018, 0.045), bisel=0.005)
    p.capsula("preto", rosto(-0.07, 0.092, 0.034), rosto(0.07, 0.092, 0.034), 0.005, seg=4)
with k.peca("tronco_ossos") as p:
    p.capsula("osso", (0, 0.04, -0.02), (0, 0.02, 0.44), 0.036)
    for i, z in enumerate((0.16, 0.23, 0.3, 0.37)):
        p.torno("osso", [(0.135 + i * 0.012, z - 0.014), (0.15 + i * 0.012, z), (0.135 + i * 0.012, z + 0.014)], esc=(1.12, 0.85), seg=14)
    p.esfera("osso", (0, 0, 0.0), (0.14, 0.1, 0.06), seg=10)

# ---------------------------------------------------------------- os guris: tracos tirados das fotos, no estilo do jogo
def mecha(p, pontos, r0, r1, seg=7):
    """Mecha de cabelo em varios trechos, afinando ate a ponta."""
    n = len(pontos) - 1
    for i in range(n):
        p.capsula("cabelo", pontos[i], pontos[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, seg=seg)

with k.peca("olhos_sonolentos") as p:
    x, y, z = rosto(0.108, 0.255)
    p.esfera("branco", (x, y + 0.012, z), (0.052, 0.022, 0.05), rot=(0, 0, 22), seg=12, esp=True)
    p.esfera("olho", (x - 0.004, y - 0.002, z - 0.004), (0.036, 0.02, 0.04), rot=(0, 0, 22), seg=12, esp=True)
    for s in (1, -1):
        p.esfera("branco", (s * x + 0.012, y - 0.02, z + 0.006), (0.010, 0.006, 0.010), seg=6)
    p.esfera("pele", (x, y + 0.006, z + 0.036), (0.062, 0.034, 0.032), rot=(0, 0, 22), seg=12, esp=True)

with k.peca("cabelo_maquina") as p:          # raspado na maquina, com entradas na testa
    def corte(c):
        entrada = 0.055 * math.exp(-((abs(c.x) - 0.155) / 0.05) ** 2)
        return c.z < (0.425 + entrada if c.y < -0.03 else 0.13 + max(0, -c.y) * 1.2)
    p.esfera("cabelo", (0, 0.008, HC[2] + 0.004), [r + 0.011 for r in HR], seg=26, corte=corte, espessura=0.014)
with k.peca("cabelo_topete") as p:           # medio, todo jogado para tras e com volume
    touca(p, folga=0.026, testa=0.43, nuca=0.04)
    for i in range(9):
        x = -0.18 + i * 0.045
        o = 0.012 * (1 if i % 2 else -1)
        mecha(p, [rosto(x, 0.445 + abs(o), 0.002), (x * 1.05 + 0.015, -0.2 + o, 0.575 - abs(x) * 0.42), (x * 1.1 + 0.02, -0.03, 0.605 + o - abs(x) * 0.4), (x * 1.05, 0.2, 0.5)], 0.046, 0.026)
    for s in (1, -1):
        for i in range(4):
            z = 0.435 - i * 0.062
            mecha(p, [(s * (0.232 + i * 0.012), -0.155 + i * 0.022, z), (s * (0.276 + i * 0.004), -0.03, z + 0.004), (s * 0.262, 0.1, z - 0.035), (s * 0.2, 0.21, z - 0.08)], 0.038, 0.018)
    p.capsula("cabelo", rosto(0.05, 0.45, 0.012), rosto(0.085, 0.385, 0.012), 0.009, 0.003, seg=5)
    p.capsula("cabelo", rosto(-0.09, 0.44, 0.012), rosto(-0.12, 0.38, 0.012), 0.008, 0.003, seg=5)
with k.peca("cabelo_franja") as p:           # franja cheia jogada de lado
    touca(p, folga=0.028, testa=0.42, nuca=0.08)
    for i in range(7):
        x = -0.2 + i * 0.05
        mecha(p, [(x * 0.7 - 0.02, -0.06, 0.585), rosto(x + 0.04, 0.50 - i * 0.004, 0.035), rosto(min(0.25, x + 0.135), 0.405 - i * 0.012, 0.03)], 0.062, 0.018)
    for i in range(5):
        x = -0.14 + i * 0.07
        mecha(p, [(x, -0.04, 0.585), (x + 0.05, 0.12, 0.555), (x + 0.03, 0.25, 0.4)], 0.07, 0.03)
    for z in (0.36, 0.27):
        p.capsula("cabelo", (0.287, -0.05, z), (0.293, 0.05, z - 0.09), 0.045, 0.018, seg=7, esp=True)
with k.peca("cabelo_ondulado") as p:         # ondulado, franja baguncada e nuca comprida
    touca(p, folga=0.032, testa=0.42, nuca=0.0)
    for i in range(8):
        x = -0.21 + i * 0.06
        o = 0.028 * (1 if i % 2 else -1)
        mecha(p, [(x * 0.65, -0.05, 0.6), rosto(x + o, 0.51, 0.045), rosto(x - o * 0.6, 0.43, 0.038), rosto(x + o * 0.9, 0.365 + (i % 3) * 0.014, 0.024)], 0.058, 0.014)
    for i in range(16):
        t = math.radians(8 + i * 164 / 15)
        o = 0.02 * (1 if i % 2 else -1)
        base = 0.02 if 45 < 8 + i * 164 / 15 < 135 else 0.13
        x, y = 0.292 * math.cos(t), 0.275 * math.sin(t)
        mecha(p, [(x * 0.95, y * 0.95, 0.43), (x * 1.08 + o, y * 1.08, 0.3), (x * 1.06 - o, y * 1.07, 0.16 + base * 0.3), (x * 1.08 + o, y * 1.12, base - 0.04)], 0.055, 0.016)
    for i in range(7):
        t = i * 0.9
        p.pedra("cabelo", (0.13 * math.cos(t), 0.03 + 0.13 * math.sin(t), 0.585), 0.078, div=2, ruido=0.05)
with k.peca("cabelo_repartido") as p:        # repartido no meio, alto, caindo para os lados
    touca(p, folga=0.028, testa=0.44, nuca=0.06)
    for s in (1, -1):
        for i in range(6):
            y = -0.235 + i * 0.062
            z = 0.505 + min(i, 2) * 0.035
            mecha(p, [(s * 0.012, y, z), (s * 0.09, y - 0.022 + i * 0.008, z + 0.07 - i * 0.01), (s * 0.205, y + 0.03, 0.505), (s * 0.283, y + 0.10, 0.365), (s * 0.268, y + 0.17, 0.25)], 0.044, 0.018)
        for i in range(3):
            mecha(p, [(s * 0.285, 0.02 + i * 0.07, 0.36), (s * (0.292 - i * 0.03), 0.09 + i * 0.07, 0.2), (s * (0.25 - i * 0.03), 0.13 + i * 0.07, 0.09)], 0.055, 0.02)
with k.peca("cabelo_moletinha") as p:        # curto atras e comprido na nuca
    touca(p, folga=0.02, testa=0.4, nuca=0.06)
    franja(p, -0.17, 0.17, 7, 0.45, 0.05, r=0.04)
    for a in range(-60, 61, 20):
        t = math.radians(a + 90)
        mecha(p, [(0.25 * math.cos(t), 0.27 * math.sin(t), 0.16), (0.24 * math.cos(t), 0.29 * math.sin(t), 0.02), (0.22 * math.cos(t), 0.3 * math.sin(t), -0.1)], 0.055, 0.02)

def bigodao(p, larg, r, cai, ponta=0.3):
    """Bigode cheio: gomos que descem do meio para os lados."""
    for i in range(5):
        t = i / 4
        x0, x1 = 0.010 + 0.052 * t * larg, 0.026 + 0.078 * larg * (0.35 + 0.65 * t)
        a = rosto(x0, 0.176 - 0.012 * t, 0.026)
        b = rosto(x1, 0.150 - cai * (0.25 + 0.75 * t), 0.026)
        p.capsula("cabelo", a, b, r * (1 - 0.15 * t), r * (ponta + 0.25 * (1 - t)), seg=7, esp=True)

with k.peca("barba_bigode_cheio") as p:
    bigodao(p, 1.0, 0.021, 0.006)
with k.peca("barba_bigode_caido") as p:      # grosso, pontas para baixo, barba por fazer
    queixo(p, 0.005, 0.2, "sombra")
    bigodao(p, 1.28, 0.025, 0.030)
    p.capsula("cabelo", rosto(0, 0.075, 0.016), rosto(0, 0.05, 0.012), 0.016, 0.008, seg=7)
with k.peca("barba_por_fazer") as p:         # bigode ralo e barba curtinha
    queixo(p, 0.005, 0.18, "sombra")
    bigodao(p, 0.95, 0.011, 0.004, 0.5)

# acessorios que somam: da para usar varios ao mesmo tempo
with k.peca("extra_oculos_testa") as p:
    for s in (1, -1):
        n, c = 14, (s * 0.105, 0.0, 0.0)
        def pt(i, s=s):
            t = 2 * math.pi * i / n
            x, z = 0.082 * math.cos(t), 0.058 * math.sin(t) + (0.014 * max(0, math.cos(t) * s))
            gx = s * 0.105 + x
            return (gx, -0.205 - z * 0.62 + abs(gx) * 0.33, 0.522 + z * 0.78 - abs(gx) * 0.30)
        for i in range(n):
            p.capsula("preto", pt(i), pt(i + 1), 0.0095, seg=5)
        meio = [sum(v) / n for v in zip(*[pt(i) for i in range(n)])]
        p.esfera("lente", meio, (0.074, 0.05, 0.008), rot=(-38, -s * 17, s * 12), seg=12)
        p.capsula("preto", pt(0 if s > 0 else n // 2), (s * 0.302, 0.0, 0.36), 0.009, seg=5)
        p.capsula("preto", (s * 0.302, 0.0, 0.36), (s * 0.305, 0.045, 0.27), 0.008, 0.006, seg=5)
    p.capsula("preto", (-0.03, -0.212, 0.528), (0.03, -0.212, 0.528), 0.0095, seg=5)

def argola(p, c, r, esp_=0.006, mat="metal"):
    n = 10
    pts = [(c[0], c[1] + r * math.cos(2 * math.pi * i / n), c[2] + r * math.sin(2 * math.pi * i / n)) for i in range(n + 1)]
    for a, b in zip(pts, pts[1:]):
        p.capsula(mat, a, b, esp_, seg=5)

with k.peca("extra_argolas") as p:           # duas argolas na orelha direita
    argola(p, (-0.316, -0.004, 0.176), 0.022)
    argola(p, (-0.320, 0.018, 0.196), 0.018, 0.005)
with k.peca("extra_brinco") as p:            # um brinco na orelha esquerda
    p.esfera("metal", (0.322, -0.006, 0.19), 0.013, seg=8)
with k.peca("extra_corrente") as p:
    n = 22
    for i in range(n):
        t = 2 * math.pi * i / n
        fr = max(0, -math.sin(t))
        q = (0.122 * math.cos(t), 0.095 * math.sin(t) - 0.055 * fr, 0.432 - 0.085 * fr ** 1.4)
        p.esfera("ouro", q, (0.0125, 0.0105, 0.0105), rot=(0, 0, math.degrees(t) + 90), seg=6)
with k.peca("extra_tatuagem") as p:          # desenho no antebraco direito (peca do braco, sem espelhar)
    for a, b in (((-0.02, -0.055), (0.012, -0.10)), ((0.012, -0.10), (-0.012, -0.135)), ((0.0, -0.075), (0.03, -0.065)), ((0.008, -0.10), (0.034, -0.105)), ((-0.006, -0.12), (0.022, -0.132)), ((-0.018, -0.062), (-0.034, -0.085))):
        f = lambda q: (0.0585 * math.sin(q[0] / 0.055 + 0.5), -0.0585 * math.cos(q[0] / 0.055 + 0.5), q[1])
        p.capsula("tinta", f(a), f(b), 0.0055, 0.003, seg=5)
with k.peca("extra_pinta") as p:
    p.esfera("pele2", rosto(0.165, 0.18, 0.002), 0.0085, seg=6)
with k.peca("extra_sardas") as p:
    for x, z in ((0.11, 0.195), (0.14, 0.185), (0.165, 0.2), (0.13, 0.17), (0.155, 0.172)):
        p.esfera("pele2", rosto(x, z, 0.0), 0.0065, seg=5, esp=True)

# polo e regata
with k.peca("peito_polo_tronco") as p:
    p.torno("roupa1", TORSO, esc=E)
    p.torno("roupa1", [(0.102, 0.395), (0.150, 0.385), (0.142, 0.425), (0.106, 0.462)], esc=(1.08, 0.95))
    p.caixa("roupa1", (0, -0.166, 0.315), (0.05, 0.012, 0.13), bisel=0.004)
    for z in (0.275, 0.325):
        p.esfera("metal", (0, -0.175, z), 0.0095, seg=6)
    p.capsula("roupa1", (0.012, -0.158, 0.37), (0.085, -0.128, 0.352), 0.018, 0.012, seg=6, esp=True)
manga("peito_polo_braco", "roupa1", r=0.085, comp=-0.1, punho="roupa2")
with k.peca("peito_regata_tronco") as p:
    p.torno("roupa1", TORSO[:5] + [(0.15, 0.39)], esc=E)
with k.peca("peito_kimono_tronco") as p:
    p.torno("roupa1", [(0.25, -0.17), (0.205, -0.02)] + [(r + 0.008, z) for r, z in TORSO[2:]], esc=E)
    p.capsula("roupa2", (-0.075, -0.14, 0.41), (0.07, -0.186, 0.08), 0.02, seg=6)
    p.capsula("roupa2", (0.075, -0.14, 0.41), (-0.02, -0.182, 0.22), 0.02, seg=6)
    p.torno("roupa3", [(0.205, 0.0), (0.216, 0.03), (0.202, 0.062)], esc=E)
    p.capsula("roupa3", (0.02, -0.195, 0.02), (0.05, -0.225, -0.11), 0.018, 0.022, seg=6)
    p.capsula("roupa3", (0.0, -0.195, 0.02), (-0.03, -0.225, -0.13), 0.018, 0.022, seg=6)
manga("peito_kimono_braco", "roupa1", r=0.098, comp=-0.14)
with k.peca("peito_kimono_antebraco") as p:
    p.cone("roupa1", (0, 0, -0.045), 0.105, 0.092, 0.11)
with k.peca("pernas_saia_coxa") as p:
    p.cone("roupa2", (0, 0, -0.09), 0.135, 0.1, 0.24, seg=10)

# estampas no peito (camiseta, moletom e polo)
PE = lambda x, z, f=0.0: (x, -(0.1585 + 0.018 * (z / 0.3) - 1.25 * x * x) - f, z)
def risco(p, mat, pontos, r=0.008):
    for a, b in zip(pontos, pontos[1:]):
        p.capsula(mat, PE(*a), PE(*b), r, r * 0.8, seg=5)
with k.peca("estampa_gotica") as p:
    for dx in (-0.075, -0.015, 0.05):
        risco(p, "estampa", [(dx - 0.012, 0.27), (dx + 0.014, 0.255), (dx - 0.004, 0.225), (dx + 0.016, 0.185), (dx - 0.014, 0.165)], 0.0075)
        risco(p, "estampa", [(dx - 0.02, 0.215), (dx + 0.024, 0.225)], 0.0055)
    risco(p, "estampa", [(-0.095, 0.145), (0.0, 0.135), (0.095, 0.15)], 0.0055)
with k.peca("estampa_desenho") as p:
    risco(p, "estampa2", [(0.03 + 0.036 * math.cos(t * 0.63), 0.2 + 0.034 * math.sin(t * 0.63)) for t in range(11)], 0.0065)
    risco(p, "estampa2", [(0.012, 0.19), (0.03, 0.178), (0.05, 0.19)], 0.006)
    risco(p, "estampa2", [(0.005, 0.228), (0.0, 0.25), (0.02, 0.238)], 0.006)
    risco(p, "estampa", [(-0.085, 0.25), (-0.035, 0.25)], 0.008)
    risco(p, "estampa", [(-0.085, 0.23), (-0.045, 0.23)], 0.005)
with k.peca("estampa_festa") as p:
    risco(p, "estampa", [(-0.07, 0.25), (-0.035, 0.27), (0.0, 0.275), (0.035, 0.27), (0.07, 0.25)], 0.012)
    p.esfera("branco", PE(0, 0.19), (0.045, 0.012, 0.045), seg=12)
    p.capsula("estampa2", PE(-0.032, 0.222, 0.004), PE(0.03, 0.24, 0.004), 0.016, 0.01, seg=6)
    p.esfera("branco", PE(0.045, 0.232, 0.006), 0.012, seg=6)
    risco(p, "estampa", [(-0.018, 0.192), (0.018, 0.192)], 0.008)
with k.peca("estampa_raio") as p:
    p.placa("estampa2", [(0.01, 0.28), (-0.045, 0.2), (-0.005, 0.2), (-0.02, 0.13), (0.045, 0.22), (0.005, 0.22), (0.035, 0.28)], 0.016, pos=(0, -0.168, 0), rot=(-3, 0, 0))
with k.peca("estampa_coracao") as p:
    p.placa("estampa2", [(0, 0.14), (0.05, 0.2), (0.048, 0.235), (0.025, 0.245), (0, 0.225), (-0.025, 0.245), (-0.048, 0.235), (-0.05, 0.2)], 0.016, pos=(0, -0.168, 0), rot=(-3, 0, 0))
with k.peca("estampa_caveira") as p:
    p.esfera("branco", PE(0, 0.215), (0.045, 0.012, 0.042), seg=12)
    p.caixa("branco", PE(0, 0.168), (0.046, 0.02, 0.03), bisel=0.006)
    p.esfera("estampa", PE(0.018, 0.21, 0.009), (0.012, 0.006, 0.013), seg=8, esp=True)
with k.peca("estampa_listras") as p:
    for z in (0.1, 0.17, 0.24):
        r = 0.176 + 0.024 * min(1, max(0, (z - 0.1) / 0.15))
        p.torno("estampa2", [(r, z - 0.016), (r + 0.004, z), (r + 0.003, z + 0.016)], esc=E)

# mais armas
with k.peca("arma_facao") as p:
    cabo(p, -0.1, 0.06, 0.022, "madeira")
    p.esfera("metal2", (0, 0, -0.02), (0.026, 0.026, 0.008), seg=8)
    p.placa("metal", [(-0.03, 0.06), (0.028, 0.06), (0.045, 0.3), (0.075, 0.5), (0.06, 0.66), (0.0, 0.71), (-0.035, 0.6), (-0.03, 0.3)], 0.02)
    p.placa("metal2", [(-0.03, 0.08), (-0.018, 0.08), (-0.022, 0.58), (-0.034, 0.58)], 0.026)
with k.peca("arma_katana") as p:
    cabo(p, -0.2, 0.06, 0.02, "roupa1")
    for z in (-0.16, -0.1, -0.04, 0.02):
        p.caixa("branco", (0, 0, z), (0.03, 0.044, 0.02), rot=(0, 45, 0), bisel=0.003)
    p.cone("ouro", (0, 0, 0.075), 0.06, 0.06, 0.018, seg=12)
    p.placa("metal", [(-0.02, 0.09), (0.02, 0.09), (0.034, 0.45), (0.062, 0.8), (0.05, 0.92), (0.02, 0.8), (-0.008, 0.45)], 0.018)
with k.peca("arma_rapieira") as p:
    cabo(p, -0.08, 0.05, 0.017)
    p.esfera("ouro", (0, 0, 0.07), (0.075, 0.075, 0.045), seg=12, corte=lambda c: c.z < 0.06, espessura=0.01)
    p.capsula("ouro", (0.06, 0, 0.06), (0.05, 0, -0.07), 0.009, seg=6)
    p.cone("metal", (0, 0, 0.5), 0.02, 0.003, 0.82, seg=6, esc=(1, 0.6))
with k.peca("arma_lanca") as p:
    p.capsula("madeira", (0, 0, -0.62), (0, 0, 0.78), 0.02, seg=8)
    p.cone("ouro", (0, 0, 0.79), 0.034, 0.028, 0.07)
    p.placa("metal", [(-0.02, 0.8), (0.02, 0.8), (0.065, 0.9), (0.0, 1.16), (-0.065, 0.9)], 0.026)
    p.pedra("roupa1", (0, 0, 0.73), (0.05, 0.05, 0.05), div=1, ruido=0.15)
with k.peca("arma_alabarda") as p:
    p.capsula("madeira", (0, 0, -0.6), (0, 0, 0.8), 0.023, seg=8)
    p.placa("metal", [(0.02, 0.52), (0.2, 0.42), (0.27, 0.6), (0.2, 0.8), (0.02, 0.7)], 0.028)
    p.placa("metal2", [(-0.02, 0.56), (-0.19, 0.6), (-0.02, 0.66)], 0.028)
    p.placa("metal", [(-0.03, 0.78), (0.03, 0.78), (0.0, 1.06)], 0.026)
with k.peca("arma_clava") as p:
    p.capsula("madeira", (0, 0, -0.16), (0, 0, 0.5), 0.026, 0.085, seg=9)
    p.pedra("madeira", (0, 0, 0.5), (0.105, 0.105, 0.12), div=2, ruido=0.08)
    for i in range(10):
        t, z = i * 2.4, 0.38 + (i % 3) * 0.09
        d = (math.cos(t), math.sin(t))
        p.capsula("metal2", (0.08 * d[0], 0.08 * d[1], z), (0.15 * d[0], 0.15 * d[1], z + 0.01), 0.016, 0.002, seg=6)
with k.peca("arma_mangual") as p:
    cabo(p, -0.14, 0.3, 0.022, "madeira")
    p.cone("metal2", (0, 0, 0.31), 0.03, 0.026, 0.04)
    for i in range(5):
        t = i / 5
        argola(p, (0.03 + 0.05 * t, 0, 0.35 + 0.045 * i), 0.024, 0.007, "metal2")
    p.pedra("metal", (0.1, 0, 0.62), 0.085, div=2, ruido=0.0)
    for i in range(12):
        z = 1 - 2 * (i + 0.5) / 12
        r = math.sqrt(1 - z * z)
        d = (r * math.cos(i * 2.4), r * math.sin(i * 2.4), z)
        p.capsula("metal2", [c + 0.075 * q for c, q in zip((0.1, 0, 0.62), d)], [c + 0.14 * q for c, q in zip((0.1, 0, 0.62), d)], 0.02, 0.002, seg=5)
with k.peca("arma_garras") as p:
    p.capsula("couro", (0, 0, -0.03), (0, 0, 0.05), 0.075, 0.07, seg=10)
    p.caixa("metal2", (0, -0.045, 0.03), (0.13, 0.05, 0.07), bisel=0.015)
    for x in (-0.045, 0.0, 0.045):
        p.placa("metal", [(x - 0.012, 0.05), (x + 0.012, 0.05), (x + 0.012, 0.22), (x + 0.004, 0.34)], 0.016, pos=(0, -0.05, 0), rot=(8, 0, 0))
with k.peca("arma_besta") as p:
    p.caixa("madeira", (0, 0.0, 0.12), (0.05, 0.07, 0.52), bisel=0.012)
    p.caixa("madeira", (0, 0.05, -0.1), (0.045, 0.12, 0.1), rot=(-25, 0, 0), bisel=0.012)
    p.capsula("metal2", (0, -0.03, 0.33), (0.18, -0.03, 0.27), 0.018, 0.014, seg=6, esp=True)
    p.capsula("metal2", (0.18, -0.03, 0.27), (0.27, -0.03, 0.17), 0.014, 0.008, seg=6, esp=True)
    p.capsula("branco", (0.27, -0.03, 0.17), (0.0, -0.04, 0.05), 0.005, seg=4, esp=True)
    p.capsula("madeira", (0, -0.045, 0.05), (0, -0.045, 0.42), 0.009, seg=5)
    p.cone("metal", (0, -0.045, 0.45), 0.018, 0.0, 0.05, seg=6)
with k.peca("arma_tridente") as p:
    p.capsula("metal2", (0, 0, -0.6), (0, 0, 0.72), 0.021, seg=8)
    p.capsula("ouro", (-0.13, 0, 0.76), (0.13, 0, 0.76), 0.02, seg=7)
    for x in (-0.13, 0, 0.13):
        p.placa("metal", [(x - 0.02, 0.76), (x + 0.02, 0.76), (x + 0.026, 0.92), (x, 1.04 + (0.06 if x == 0 else 0)), (x - 0.026, 0.92)], 0.022)

k.exportar(sys.argv[1])
