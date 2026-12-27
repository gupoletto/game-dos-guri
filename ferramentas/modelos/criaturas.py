"""Criaturas. Os humanoides grandes usam as mesmas articulacoes do personagem;
os quadrupedes, a aranha e o dragao usam as definidas em src/criaturas.js."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

k = Kit({
    "pelo": "#6f7280", "pelo2": "#c9c6bd", "escuro": "#23212a", "olho": "#ffcf3f", "osso": "#efe6cf",
    "gosma": "#58c26a", "madeira": "#6a4a31", "madeira2": "#4a3323", "folha": "#5d8f3c", "gelo": "#9bd4ee",
    "gelo2": "#5fa9d6", "pedra": "#7f8794", "boca": "#8f2f35", "brilho": "#8ff0ff",
    "sela": "#6b4226", "manta": "#a83a44", "ouro": "#e8b84a", "metal": "#b9c0c9", "fruta": "#f08a2c", "branco": "#fbf7ee", "fogo": "#ff7a2c",
}, 0.85)

with k.peca("slime_corpo") as p:
    p.torno("gosma", [(0.36, 0.0), (0.46, 0.08), (0.44, 0.26), (0.32, 0.46), (0.14, 0.58), (0.0, 0.6)], seg=18)
    p.esfera("escuro", (0.13, -0.385, 0.27), (0.045, 0.03, 0.065), seg=8, esp=True)
    p.capsula("escuro", (-0.06, -0.425, 0.16), (0.06, -0.425, 0.16), 0.016, seg=6)
    p.esfera("pelo2", (-0.14, -0.2, 0.45), (0.06, 0.04, 0.03), rot=(30, -30, 0), seg=8)

# ---- quadrupedes: origem do corpo no chao; pernas e cabeca na articulacao
with k.peca("lobo_corpo") as p:
    p.capsula("pelo", (0, -0.28, 0.6), (0, 0.32, 0.56), 0.22, 0.17, seg=12)
    p.pedra("pelo2", (0, -0.36, 0.58), (0.2, 0.17, 0.22), div=2, ruido=0.08)
    for i in range(4):
        p.capsula("pelo", (0, -0.3 + i * 0.16, 0.76 - i * 0.02), (0, -0.2 + i * 0.16, 0.86 - i * 0.03), 0.06, 0.01, seg=6)
with k.peca("lobo_cabeca") as p:
    p.esfera("pelo", (0, -0.1, 0.06), (0.17, 0.19, 0.16), seg=12)
    p.capsula("pelo2", (0, -0.22, 0.02), (0, -0.4, -0.01), 0.09, 0.058)
    p.esfera("escuro", (0, -0.45, 0.02), 0.032, seg=8)
    p.cone("pelo", (0.1, -0.04, 0.25), 0.065, 0.0, 0.19, rot=(8, 10, 0), seg=6, esp=True)
    p.esfera("olho", (0.085, -0.245, 0.1), (0.028, 0.02, 0.022), seg=7, esp=True)
    p.cone("osso", (0.035, -0.4, -0.06), 0.014, 0.0, 0.05, rot=(180, 0, 0), seg=5, esp=True)
with k.peca("lobo_perna") as p:
    p.capsula("pelo", (0, 0, 0), (0, 0.03, -0.24), 0.085, 0.05)
    p.capsula("pelo", (0, 0.03, -0.24), (0, -0.01, -0.46), 0.048, 0.04)
    p.esfera("pelo2", (0, -0.04, -0.49), (0.055, 0.08, 0.04), seg=8)
with k.peca("lobo_cauda") as p:
    p.capsula("pelo", (0, 0, 0), (0, 0.24, 0.0), 0.05, 0.09)
    p.capsula("pelo2", (0, 0.24, 0.0), (0, 0.42, 0.08), 0.085, 0.015)

with k.peca("javali_corpo") as p:
    p.capsula("pelo", (0, -0.25, 0.52), (0, 0.3, 0.48), 0.29, 0.23, seg=12)
    for i in range(6):
        p.capsula("escuro", (0, -0.4 + i * 0.13, 0.78 - i * 0.02), (0, -0.34 + i * 0.13, 0.92 - i * 0.025), 0.045, 0.008, seg=5)
with k.peca("javali_cabeca") as p:
    p.capsula("pelo", (0, 0, 0), (0, -0.3, -0.06), 0.2, 0.12, seg=12)
    p.cone("pelo2", (0, -0.42, -0.07), 0.09, 0.085, 0.06, rot=(90, 0, 0))
    p.capsula("osso", (0.1, -0.33, -0.1), (0.17, -0.42, 0.06), 0.03, 0.006, seg=6, esp=True)
    p.cone("pelo", (0.14, 0.02, 0.2), 0.055, 0.0, 0.13, rot=(0, 25, 0), seg=5, esp=True)
    p.esfera("olho", (0.12, -0.21, 0.08), 0.022, seg=6, esp=True)
with k.peca("javali_perna") as p:
    p.capsula("pelo", (0, 0, 0), (0, 0, -0.26), 0.085, 0.05)
    p.cone("escuro", (0, 0, -0.33), 0.055, 0.045, 0.08)
with k.peca("javali_cauda") as p:
    p.capsula("pelo", (0, 0, 0), (0.03, 0.14, 0.06), 0.022, 0.015, seg=6)

with k.peca("urso_corpo") as p:
    p.capsula("pelo", (0, -0.36, 0.86), (0, 0.42, 0.8), 0.4, 0.38, seg=14)
    p.pedra("pelo", (0, -0.3, 1.1), (0.3, 0.3, 0.2), div=2, ruido=0.08)
with k.peca("urso_cabeca") as p:
    p.esfera("pelo", (0, -0.16, 0.05), (0.28, 0.28, 0.26), seg=14)
    p.capsula("pelo2", (0, -0.34, -0.02), (0, -0.52, -0.04), 0.14, 0.1)
    p.esfera("escuro", (0, -0.62, 0.0), (0.055, 0.035, 0.04), seg=8)
    p.esfera("pelo", (0.2, -0.06, 0.28), (0.085, 0.05, 0.085), seg=8, esp=True)
    p.esfera("olho", (0.13, -0.4, 0.12), 0.03, seg=7, esp=True)
with k.peca("urso_perna") as p:
    p.capsula("pelo", (0, 0, 0), (0, 0, -0.52), 0.18, 0.14)
    p.esfera("pelo", (0, -0.06, -0.62), (0.16, 0.21, 0.09), seg=10)
    for x in (-0.08, 0, 0.08):
        p.capsula("osso", (x, -0.24, -0.63), (x, -0.31, -0.67), 0.022, 0.005, seg=5)
with k.peca("urso_cauda") as p:
    p.esfera("pelo", (0, 0.05, 0), 0.1, seg=8)

with k.peca("aranha_corpo") as p:
    p.pedra("pelo", (0, 0.42, 0.62), (0.36, 0.42, 0.33), div=3, ruido=0.03)
    p.esfera("escuro", (0, -0.06, 0.52), (0.24, 0.27, 0.19), seg=12)
    p.caixa("boca", (0, 0.42, 0.94), (0.1, 0.26, 0.05), rot=(0, 0, 45), bisel=0.02)
    for x, z, r in ((0.05, 0.6, 0.035), (0.12, 0.6, 0.028), (0.06, 0.52, 0.024)):
        p.esfera("olho", (x, -0.31 + x * 0.3, z), r, seg=7, esp=True)
    p.capsula("osso", (0.06, -0.3, 0.42), (0.04, -0.38, 0.28), 0.03, 0.006, seg=6, esp=True)
with k.peca("aranha_perna") as p:  # aponta para +X
    p.capsula("escuro", (0, 0, 0), (0.42, 0, 0.36), 0.045, 0.038, seg=7)
    p.capsula("pelo", (0.42, 0, 0.36), (0.82, 0, -0.5), 0.038, 0.01, seg=7)

# ---- humanoides grandes, nas articulacoes do personagem
def humanoide(nome, tronco, cabeca, braco, antebraco, coxa, canela):
    for parte, f in (("tronco", tronco), ("cabeca", cabeca), ("braco", braco), ("antebraco", antebraco), ("coxa", coxa), ("canela", canela)):
        with k.peca(f"{nome}_{parte}") as p:
            f(p)

def yeti_cabeca(p):
    p.pedra("pelo2", (0, 0.03, 0.16), (0.24, 0.22, 0.25), div=3, ruido=0.05)
    p.esfera("gelo2", (0, -0.13, 0.12), (0.15, 0.1, 0.13), seg=12)
    p.esfera("olho", (0.06, -0.225, 0.17), 0.026, seg=7, esp=True)
    p.capsula("pelo2", (-0.13, -0.2, 0.235), (0.13, -0.2, 0.235), 0.04)
    p.capsula("boca", (-0.07, -0.222, 0.06), (0.07, -0.222, 0.06), 0.022, seg=6)
    p.cone("osso", (0.05, -0.23, 0.085), 0.018, 0.0, 0.07, seg=5, esp=True)
    p.capsula("gelo", (0.18, 0.0, 0.3), (0.34, -0.03, 0.5), 0.055, 0.01, seg=7, esp=True)
def yeti_tronco(p):
    p.pedra("pelo2", (0, 0.0, 0.2), (0.31, 0.25, 0.32), div=3, ruido=0.05)
    p.esfera("gelo", (0, -0.1, 0.15), (0.19, 0.16, 0.2), seg=12)
humanoide("yeti", yeti_tronco, yeti_cabeca,
          lambda p: p.pedra("pelo2", (0.02, 0, -0.08), (0.13, 0.13, 0.17), div=2, ruido=0.08),
          lambda p: (p.pedra("pelo2", (0, 0, -0.08), (0.125, 0.125, 0.16), div=2, ruido=0.08),
                     p.esfera("gelo2", (0, -0.02, -0.25), (0.1, 0.11, 0.09), seg=10),
                     [p.capsula("osso", (x, -0.1, -0.27), (x, -0.15, -0.35), 0.022, 0.004, seg=5) for x in (-0.05, 0, 0.05)]),
          lambda p: p.pedra("pelo2", (0.01, 0, -0.12), (0.14, 0.14, 0.18), div=2, ruido=0.08),
          lambda p: (p.pedra("pelo2", (0, 0, -0.1), (0.12, 0.12, 0.16), div=2, ruido=0.08),
                     p.esfera("gelo2", (0, -0.06, -0.24), (0.11, 0.17, 0.06), seg=10)))

def golem_tronco(p):
    p.pedra("gelo2", (0, 0, 0.24), (0.3, 0.22, 0.24), div=1, ruido=0.12)
    p.pedra("gelo", (0, 0, -0.02), (0.18, 0.15, 0.13), div=1, ruido=0.1)
    p.pedra("brilho", (0, -0.2, 0.24), (0.07, 0.05, 0.09), div=1, ruido=0.05)
    for x, a in ((0.16, 24), (-0.16, -24), (0.0, 0)):
        p.cone("gelo", (x, 0.1, 0.5), 0.07, 0.0, 0.3, rot=(-22, a, 0), seg=5)
humanoide("golem", golem_tronco,
          lambda p: (p.pedra("gelo", (0, -0.02, 0.14), (0.15, 0.15, 0.15), div=1, ruido=0.1),
                     p.esfera("brilho", (0.055, -0.15, 0.16), (0.032, 0.02, 0.018), seg=6, esp=True)),
          lambda p: (p.pedra("gelo2", (0.03, 0, 0), (0.15, 0.14, 0.13), div=1, ruido=0.12),
                     p.pedra("gelo", (0, 0, -0.13), (0.08, 0.08, 0.1), div=1, ruido=0.1)),
          lambda p: p.pedra("gelo2", (0, 0, -0.14), (0.14, 0.14, 0.19), div=1, ruido=0.12),
          lambda p: p.pedra("gelo", (0, 0, -0.12), (0.11, 0.11, 0.16), div=1, ruido=0.1),
          lambda p: p.pedra("gelo2", (0, -0.03, -0.15), (0.13, 0.15, 0.14), div=1, ruido=0.12))

def ent_tronco(p):
    p.torno("madeira", [(0.19, -0.1), (0.2, 0.05), (0.24, 0.26), (0.22, 0.42), (0.12, 0.5)], seg=10, ruido=0.012)
    for i in range(7):
        t = i * 0.9
        p.capsula("madeira2", (0.2 * math.cos(t), 0.2 * math.sin(t), -0.05), (0.22 * math.cos(t + 0.3), 0.22 * math.sin(t + 0.3), 0.4), 0.026, 0.014, seg=5)
    p.pedra("folha", (0.19, 0.05, 0.44), (0.15, 0.14, 0.1), div=2, ruido=0.14, esp=True)
def ent_cabeca(p):
    p.torno("madeira", [(0.13, -0.04), (0.18, 0.1), (0.19, 0.26), (0.15, 0.36)], seg=10, ruido=0.01)
    p.esfera("brilho", (0.075, -0.165, 0.2), (0.036, 0.03, 0.026), seg=7, esp=True)
    p.capsula("madeira2", (0.02, -0.19, 0.235), (0.14, -0.17, 0.27), 0.026, 0.014, seg=6, esp=True)
    p.capsula("escuro", (-0.07, -0.178, 0.085), (0.07, -0.178, 0.085), 0.022, seg=6)
    p.pedra("folha", (0, -0.13, -0.05), (0.12, 0.08, 0.13), div=2, ruido=0.12)
    for i in range(7):
        t = 2 * math.pi * i / 7
        p.pedra("folha", (0.17 * math.cos(t), 0.17 * math.sin(t), 0.46), 0.17, div=2, ruido=0.14)
    p.pedra("folha", (0, 0, 0.58), 0.22, div=2, ruido=0.14)
    p.capsula("madeira", (0.13, 0, 0.32), (0.36, 0, 0.66), 0.045, 0.012, seg=6, esp=True)
humanoide("ent", ent_tronco, ent_cabeca,
          lambda p: p.capsula("madeira", (0, 0, 0.02), (0, 0, -0.18), 0.085, 0.066, seg=8),
          lambda p: (p.capsula("madeira", (0, 0, 0), (0, 0, -0.2), 0.07, 0.09, seg=8),
                     [p.capsula("madeira2", (x, 0, -0.2), (x * 2, -0.03, -0.36), 0.034, 0.008, seg=5) for x in (-0.06, 0.0, 0.06)],
                     p.pedra("folha", (0, 0.05, -0.08), 0.09, div=1, ruido=0.14)),
          lambda p: p.capsula("madeira", (0, 0, 0.02), (0, 0, -0.25), 0.11, 0.09, seg=8),
          lambda p: (p.capsula("madeira", (0, 0, 0), (0, 0, -0.2), 0.09, 0.11, seg=8),
                     [p.capsula("madeira2", (0, 0, -0.2), (0.17 * math.cos(a), 0.17 * math.sin(a), -0.28), 0.05, 0.015, seg=5) for a in (-2.4, -1.57, -0.7, 0.6, 2.5)]))

# ---- dragao: corpo com origem no chao; pescoco, asa, perna e cauda na articulacao
with k.peca("dragao_corpo") as p:
    p.capsula("gelo2", (0, -0.5, 1.25), (0, 0.6, 1.1), 0.52, 0.42, seg=14)
    p.capsula("pelo2", (0, -0.55, 1.05), (0, 0.6, 0.9), 0.4, 0.3, seg=12)
    for i in range(6):
        p.cone("gelo", (0, -0.6 + i * 0.27, 1.78 - i * 0.05), 0.1, 0.0, 0.32, rot=(-20, 0, 0), seg=5, esc=(0.5, 1))
with k.peca("dragao_pescoco") as p:
    pts = [(0, 0, 0), (0, -0.4, 0.42), (0, -0.62, 0.95), (0, -0.95, 1.25)]
    for (a, b, r1, r2) in ((pts[0], pts[1], 0.36, 0.28), (pts[1], pts[2], 0.28, 0.23), (pts[2], pts[3], 0.23, 0.22)):
        p.capsula("gelo2", a, b, r1, r2, seg=12)
        p.cone("gelo", (0, b[1] + 0.16, b[2] + 0.2), 0.08, 0.0, 0.26, rot=(-35, 0, 0), seg=5, esc=(0.5, 1))
    p.esfera("gelo2", (0, -1.05, 1.3), (0.29, 0.34, 0.24), seg=14)
    p.capsula("gelo2", (0, -1.3, 1.26), (0, -1.68, 1.2), 0.19, 0.13, seg=12)
    p.capsula("boca", (0, -1.25, 1.12), (0, -1.58, 1.06), 0.13, 0.08, seg=10)
    p.capsula("pelo2", (0, -1.2, 1.05), (0, -1.6, 0.98), 0.13, 0.08, seg=10)
    p.esfera("olho", (0.2, -1.24, 1.4), (0.05, 0.06, 0.045), seg=8, esp=True)
    p.capsula("osso", (0.17, -0.92, 1.46), (0.34, -0.5, 1.72), 0.075, 0.012, seg=7, esp=True)
    for i in range(4):
        p.cone("osso", (0.1 - i * 0.012, -1.42 - i * 0.075, 1.09), 0.022, 0.0, 0.09, rot=(180, 0, 0), seg=5, esp=True)
with k.peca("dragao_asa") as p:  # aponta para +X
    p.capsula("gelo2", (0, 0, 0), (0.95, 0.05, 0.62), 0.09, 0.06, seg=8)
    for q in ((2.35, 0.1, 0.35), (1.95, 0.6, 0.1), (1.25, 0.95, -0.02)):
        p.capsula("gelo2", (0.95, 0.05, 0.62), q, 0.05, 0.014, seg=6)
    p.placa("gelo", [(0, 0), (0.95, -0.02), (2.32, -0.06), (1.78, -0.42), (1.7, -0.82), (1.2, -0.72), (0.98, -1.12), (0.55, -0.72), (0, -0.62)], 0.024, pos=(0, 0.03, 0.3), rot=(76, -9, 0))
with k.peca("dragao_perna") as p:
    p.capsula("gelo2", (0, 0, 0), (0.04, 0.06, -0.48), 0.24, 0.15, seg=10)
    p.capsula("gelo2", (0.04, 0.06, -0.48), (0.04, -0.06, -0.86), 0.14, 0.11, seg=9)
    p.esfera("gelo2", (0.04, -0.16, -0.94), (0.18, 0.25, 0.1), seg=10)
    for x in (-0.08, 0.04, 0.16):
        p.capsula("osso", (x, -0.36, -0.94), (x, -0.48, -1.0), 0.035, 0.006, seg=5)
with k.peca("dragao_cauda") as p:
    pts = [(0, 0, 0), (0, 0.55, -0.22), (0, 1.15, -0.4), (0, 1.8, -0.42), (0, 2.35, -0.25)]
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        p.capsula("gelo2", a, b, 0.36 - i * 0.085, 0.275 - i * 0.08, seg=10)
        p.cone("gelo", (0, b[1], b[2] + 0.3 - i * 0.05), 0.07, 0.0, 0.24, rot=(-25, 0, 0), seg=5, esc=(0.5, 1))
    p.placa("gelo", [(-0.02, 0), (0.24, 0.28), (0, 0.62), (-0.24, 0.28)], 0.05, pos=(0, 2.35, -0.25), rot=(-82, 0, 0))

# ---- montarias: mesmas regras dos quadrupedes (patas, cabeca e cauda na articulacao)
with k.peca("cavalo_corpo") as p:
    p.capsula("pelo", (0, -0.34, 1.0), (0, 0.4, 0.97), 0.3, 0.29, seg=14)
    p.pedra("pelo", (0, -0.42, 0.98), (0.27, 0.24, 0.31), div=2, ruido=0.03); p.pedra("pelo", (0, 0.44, 1.0), (0.29, 0.26, 0.29), div=2, ruido=0.03)
with k.peca("cavalo_cabeca") as p:
    p.capsula("pelo", (0, 0.06, -0.12), (0, -0.2, 0.42), 0.23, 0.15, seg=12)
    p.esfera("pelo", (0, -0.27, 0.52), (0.165, 0.19, 0.17), seg=12)
    p.capsula("pelo", (0, -0.34, 0.48), (0, -0.56, 0.33), 0.125, 0.1, seg=11)
    p.capsula("pelo2", (0, -0.56, 0.34), (0, -0.66, 0.27), 0.112, 0.1, seg=11)
    p.esfera("escuro", (0.05, -0.74, 0.3), (0.018, 0.02, 0.024), seg=6, esp=True)
    p.cone("pelo", (0.085, -0.2, 0.72), 0.052, 0.0, 0.17, rot=(4, 12, 0), seg=6, esp=True)
    p.esfera("olho", (0.142, -0.37, 0.54), (0.03, 0.04, 0.05), seg=9, esp=True); p.esfera("brilho", (0.163, -0.395, 0.56), 0.012, seg=5, esp=True)
    for i in range(7):  # crina
        u = i / 6
        p.pedra("escuro", (0.02 * (-1) ** i, 0.02 + 0.1 * (1 - u) - 0.2 * u, 0.1 + 0.58 * u), (0.075, 0.11, 0.12), rot=(-28, 0, 0), div=1, ruido=0.06)
    p.pedra("escuro", (0.02, -0.38, 0.66), (0.07, 0.11, 0.06), rot=(35, 0, 0), div=1, ruido=0.06)
    p.torno("sela", [(0.128, -0.014), (0.14, 0), (0.128, 0.014), (0.128, -0.014)], seg=12, pos=(0, -0.5, 0.375), rot=(56, 0, 0))  # cabresto
    p.capsula("sela", (0.128, -0.47, 0.42), (0.15, -0.28, 0.52), 0.014, seg=5, esp=True)
    p.capsula("sela", (0.135, -0.46, 0.36), (0.2, 0.3, 0.32), 0.011, seg=5, esp=True)  # redeas
with k.peca("cavalo_perna") as p:
    p.capsula("pelo", (0, 0, 0.04), (0, 0.01, -0.34), 0.125, 0.072, seg=9)
    p.capsula("pelo", (0, 0.01, -0.34), (0, 0, -0.64), 0.066, 0.058, seg=9)
    p.capsula("pelo2", (0, 0, -0.56), (0, 0, -0.68), 0.068, 0.075, seg=9); p.cone("escuro", (0, -0.01, -0.765), 0.092, 0.075, 0.09, seg=10)
with k.peca("cavalo_cauda") as p:
    p.capsula("escuro", (0, 0, 0), (0, 0.14, -0.1), 0.05, 0.08); p.capsula("escuro", (0, 0.14, -0.1), (0, 0.2, -0.52), 0.085, 0.02)
with k.peca("capivara_corpo") as p:
    p.capsula("pelo", (0, -0.26, 0.56), (0, 0.32, 0.55), 0.31, 0.34, seg=14); p.pedra("pelo", (0, 0.3, 0.6), (0.33, 0.33, 0.31), div=2, ruido=0.05)
with k.peca("capivara_cabeca") as p:
    p.capsula("pelo", (0, 0.06, -0.02), (0, -0.22, 0.12), 0.23, 0.19, seg=12)
    p.caixa("pelo", (0, -0.37, 0.1), (0.29, 0.36, 0.3), bisel=0.1); p.caixa("pelo2", (0, -0.53, 0.08), (0.25, 0.08, 0.22), bisel=0.035)
    p.esfera("escuro", (0.06, -0.575, 0.14), (0.02, 0.012, 0.028), seg=6, esp=True); p.capsula("escuro", (-0.05, -0.575, 0.03), (0.05, -0.575, 0.03), 0.009, seg=5)
    p.esfera("olho", (0.15, -0.3, 0.2), (0.022, 0.035, 0.028), seg=8, esp=True); p.caixa("pelo", (0.152, -0.3, 0.232), (0.05, 0.1, 0.03), bisel=0.01, esp=True)  # palpebra: sempre com soninho
    p.esfera("pelo2", (0.14, -0.08, 0.3), (0.05, 0.03, 0.06), seg=8, esp=True)
    p.esfera("fruta", (0, -0.2, 0.37), (0.1, 0.1, 0.09), seg=12); p.esfera("folha", (0.02, -0.2, 0.465), (0.05, 0.025, 0.01), rot=(0, -20, 0), seg=6)  # a tangerina
with k.peca("capivara_perna") as p:
    p.capsula("pelo", (0, 0, 0.02), (0, 0, -0.2), 0.115, 0.075); p.esfera("escuro", (0, -0.04, -0.275), (0.085, 0.11, 0.045), seg=8)
with k.peca("capivara_cauda") as p:
    p.esfera("pelo2", (0, 0, 0), 0.05, seg=6)
with k.peca("guara_corpo") as p:
    p.capsula("pelo", (0, -0.3, 1.02), (0, 0.36, 0.98), 0.235, 0.19, seg=12); p.pedra("pelo", (0, -0.34, 1.0), (0.22, 0.2, 0.26), div=2, ruido=0.06)
    for i in range(4):  # crina preta
        p.pedra("escuro", (0, -0.42 + i * 0.13, 1.22 - i * 0.012), (0.075, 0.1, 0.075), div=1, ruido=0.08)
with k.peca("guara_cabeca") as p:
    p.capsula("pelo", (0, 0.05, -0.08), (0, -0.14, 0.24), 0.18, 0.13); p.esfera("pelo", (0, -0.2, 0.34), (0.165, 0.18, 0.15), seg=12)
    p.capsula("pelo", (0, -0.3, 0.31), (0, -0.5, 0.26), 0.085, 0.05); p.pedra("pelo2", (0, -0.16, 0.14), (0.12, 0.12, 0.12), div=2, ruido=0.06); p.esfera("escuro", (0, -0.55, 0.275), 0.034, seg=8); p.capsula("escuro", (0, -0.46, 0.262), (0, -0.52, 0.25), 0.046, 0.036, seg=8)
    p.cone("pelo", (0.125, -0.12, 0.56), 0.092, 0.012, 0.3, rot=(6, 20, 0), seg=7, esc=(1, 0.6), esp=True); p.cone("pelo2", (0.128, -0.155, 0.55), 0.058, 0.006, 0.22, rot=(6, 20, 0), seg=6, esc=(1, 0.4), esp=True)
    p.esfera("olho", (0.09, -0.345, 0.375), (0.026, 0.02, 0.026), seg=7, esp=True)
    p.pedra("escuro", (0, 0.04, 0.2), (0.07, 0.09, 0.15), rot=(-30, 0, 0), div=1, ruido=0.08)
with k.peca("guara_perna") as p:  # pernas compridas, de meia preta
    p.capsula("pelo", (0, 0, 0.03), (0, 0.02, -0.28), 0.095, 0.06); p.capsula("escuro", (0, 0.02, -0.28), (0, 0, -0.78), 0.056, 0.042); p.esfera("escuro", (0, -0.04, -0.83), (0.058, 0.09, 0.045), seg=8)
with k.peca("guara_cauda") as p:
    p.capsula("pelo", (0, 0, 0), (0, 0.22, -0.16), 0.055, 0.09); p.capsula("pelo2", (0, 0.22, -0.16), (0, 0.32, -0.34), 0.085, 0.02)
with k.peca("sela") as p:  # origem onde a pessoa senta; a manta desce dos dois lados
    p.torno("manta", [(0.27, -0.3), (0.29, -0.3), (0.29, 0.3), (0.27, 0.3)], seg=16, arco=150, pos=(0, 0.02, -0.275), rot=(90, 0, 0))
    p.torno("ouro", [(0.285, -0.31), (0.3, -0.31), (0.3, -0.275), (0.285, -0.275)], seg=16, arco=150, pos=(0, 0.02, -0.275), rot=(90, 0, 0)); p.torno("ouro", [(0.285, 0.275), (0.3, 0.275), (0.3, 0.31), (0.285, 0.31)], seg=16, arco=150, pos=(0, 0.02, -0.275), rot=(90, 0, 0))
    p.esfera("sela", (0, 0.02, 0.02), (0.17, 0.24, 0.06), seg=12); p.pedra("sela", (0, 0.22, 0.09), (0.16, 0.06, 0.11), div=2, ruido=0.0); p.capsula("sela", (0, -0.2, 0.03), (0, -0.22, 0.15), 0.045, 0.035); p.esfera("sela", (0, -0.225, 0.17), 0.05, seg=8)
    p.capsula("sela", (0.24, -0.06, -0.02), (0.33, -0.1, -0.3), 0.016, seg=5, esp=True); p.torno("metal", [(0.05, -0.02), (0.062, -0.02), (0.062, 0.02), (0.05, 0.02), (0.05, -0.02)], seg=10, pos=(0.335, -0.1, -0.35), rot=(90, 0, 0), esp=True)

# ---- mascotes encantados (src/mascotes.js): cabecudos, com alguma coisa acesa no corpo. "brilho" e "gelo" acendem.
with k.peca("tatu_corpo") as p:  # casco em cintas, com estrelas presas
    p.esfera("pelo2", (0, 0.0, 0.24), (0.21, 0.31, 0.15), seg=12); p.esfera("pelo", (0, -0.23, 0.33), (0.25, 0.17, 0.21), seg=12); p.esfera("pelo", (0, 0.24, 0.33), (0.25, 0.2, 0.22), seg=12)
    for i, y in enumerate((-0.11, 0.0, 0.11)): p.torno("escuro" if i % 2 else "pelo", [(0.2, -0.05), (0.275 - abs(y) * 0.12, -0.045), (0.275 - abs(y) * 0.12, 0.045), (0.2, 0.05)], seg=14, arco=230, pos=(0, y, 0.31), rot=(90, 0, 0))
    for x, y, z, r in ((0.09, -0.27, 0.52, 0.04), (-0.13, -0.18, 0.5, 0.028), (0.0, 0.2, 0.56, 0.048), (0.17, 0.24, 0.46, 0.03), (-0.16, 0.28, 0.45, 0.036), (0.05, 0.38, 0.43, 0.026)): p.pedra("brilho", (x, y, z), (r, r, r), div=1, ruido=0.0)
with k.peca("tatu_bola") as p:
    p.esfera("pelo", (0, 0, 0), 0.3, seg=14)
    for y in (-0.12, 0.0, 0.12): p.torno("escuro", [(0.26, -0.022), (0.312 - abs(y) * 0.2, -0.02), (0.312 - abs(y) * 0.2, 0.02), (0.26, 0.022)], seg=16, pos=(0, y, 0), rot=(90, 0, 0))
    for a in range(5): p.pedra("brilho", (0.2 * math.sin(a * 1.256), 0.22 - (a % 2) * 0.44, 0.2 * math.cos(a * 1.256)), (0.04, 0.04, 0.04), div=1, ruido=0.0)
with k.peca("tatu_cabeca") as p:
    p.esfera("pelo2", (0, -0.06, 0.03), (0.125, 0.13, 0.115), seg=12); p.capsula("pelo2", (0, -0.12, 0.0), (0, -0.28, -0.05), 0.075, 0.042); p.esfera("boca", (0, -0.315, -0.05), 0.03, seg=8)
    p.placa("pelo", [(-0.11, -0.05), (0.11, -0.05), (0.07, 0.12), (-0.07, 0.12)], 0.04, pos=(0, -0.06, 0.13), rot=(-68, 0, 0), bisel=0.012)
    p.capsula("pelo", (0.06, 0.02, 0.12), (0.11, 0.05, 0.27), 0.034, 0.018, seg=6, esp=True); p.esfera("olho", (0.085, -0.15, 0.05), (0.026, 0.02, 0.032), seg=8, esp=True)
with k.peca("tatu_perna") as p:
    p.capsula("pelo2", (0, 0, 0), (0, -0.01, -0.13), 0.06, 0.05); p.esfera("escuro", (0, -0.03, -0.165), (0.055, 0.075, 0.035), seg=7)
with k.peca("tatu_cauda") as p:
    p.capsula("pelo", (0, 0, 0), (0, 0.2, -0.08), 0.06, 0.035); p.capsula("pelo2", (0, 0.2, -0.08), (0, 0.36, -0.03), 0.034, 0.01)

with k.peca("boto_corpo") as p:
    p.capsula("pelo", (0, -0.16, 0.0), (0, 0.34, 0.02), 0.23, 0.12, seg=14); p.esfera("pelo2", (0, -0.06, -0.07), (0.185, 0.36, 0.17), seg=12); p.cone("pelo", (0, 0.1, 0.25), 0.1, 0.02, 0.16, rot=(22, 0, 0), seg=6, esc=(0.45, 1))
    for y, z in ((0.02, 0.1), (0.16, 0.06), (0.28, 0.03)): p.pedra("brilho", (0.19 - y * 0.18, y, z), (0.018, 0.04, 0.03), div=1, ruido=0.0, esp=True)
with k.peca("boto_cabeca") as p:
    p.esfera("pelo", (0, -0.1, 0.03), (0.21, 0.21, 0.2), seg=14); p.capsula("pelo", (0, -0.24, -0.02), (0, -0.5, -0.03), 0.075, 0.045, seg=9); p.capsula("pelo2", (0, -0.22, -0.07), (0, -0.47, -0.065), 0.06, 0.036, seg=9)
    p.esfera("olho", (0.155, -0.2, 0.05), (0.024, 0.03, 0.036), seg=8, esp=True); p.esfera("boca", (0.15, -0.17, -0.03), (0.03, 0.035, 0.022), seg=7, esp=True)
    p.torno("sela", [(0.0, 0.0), (0.29, -0.015), (0.3, 0.01), (0.15, 0.025), (0.0, 0.025)], seg=14, pos=(0, -0.05, 0.2), rot=(-8, 0, 0)); p.cone("sela", (0, -0.045, 0.275), 0.15, 0.125, 0.12, rot=(-8, 0, 0), seg=12); p.cone("manta", (0, -0.05, 0.237), 0.158, 0.154, 0.04, rot=(-8, 0, 0), seg=12)
with k.peca("boto_asa") as p:  # nadadeira, aponta para +X
    p.placa("pelo", [(0, -0.07), (0.16, -0.05), (0.3, 0.1), (0.27, 0.15), (0.1, 0.1), (0, 0.07)], 0.035, rot=(-90, 0, 0), bisel=0.012)
with k.peca("boto_cauda") as p:
    p.capsula("pelo", (0, 0, 0), (0, 0.26, 0.0), 0.1, 0.045); p.placa("pelo", [(0, 0.0), (0.1, 0.05), (0.27, 0.2), (0.24, 0.24), (0.09, 0.2), (0, 0.14), (-0.09, 0.2), (-0.24, 0.24), (-0.27, 0.2), (-0.1, 0.05)], 0.03, pos=(0, 0.22, 0), rot=(-90, 0, 0), bisel=0.01)

with k.peca("arara_corpo") as p:
    p.capsula("pelo", (0, -0.03, 0.1), (0, 0.04, -0.1), 0.15, 0.12, seg=12); p.esfera("pelo2", (0, -0.08, 0.02), (0.115, 0.1, 0.17), seg=10); p.capsula("escuro", (0.05, 0.0, -0.18), (0.05, -0.04, -0.27), 0.018, 0.014, seg=5, esp=True)
with k.peca("arara_cabeca") as p:
    p.esfera("pelo", (0, -0.02, 0.07), (0.145, 0.15, 0.145), seg=12); p.esfera("branco", (0.085, -0.09, 0.07), (0.06, 0.06, 0.072), seg=8, esp=True); p.esfera("escuro", (0.128, -0.115, 0.085), (0.02, 0.026, 0.028), seg=7, esp=True)
    p.capsula("osso", (0, -0.15, 0.08), (0, -0.25, 0.0), 0.062, 0.018, seg=8); p.capsula("escuro", (0, -0.15, 0.015), (0, -0.19, -0.015), 0.038, 0.018, seg=7)
    for i, (x, h) in enumerate(((0, 0.2), (0.05, 0.15), (-0.05, 0.15))): p.capsula("brilho", (x * 0.6, 0.02, 0.18), (x * 1.6, 0.1, 0.18 + h), 0.032, 0.006, seg=5)
with k.peca("arara_asa") as p:  # aponta para +X
    p.placa("pelo", [(0, -0.09), (0.2, -0.13), (0.36, -0.06), (0.34, 0.08), (0.14, 0.13), (0, 0.09)], 0.035, rot=(-90, 0, 0), bisel=0.01); p.placa("escuro", [(0.18, 0.04), (0.36, -0.05), (0.52, 0.04), (0.44, 0.14), (0.2, 0.2)], 0.026, rot=(-90, 0, 0), bisel=0.008)
    for i in range(3): p.capsula("brilho", (0.36 + i * 0.05, 0.02 + i * 0.05, 0.0), (0.6 - i * 0.05, 0.12 + i * 0.07, 0.0), 0.022, 0.005, seg=5)
with k.peca("arara_cauda") as p:
    for x in (-0.05, 0, 0.05): p.capsula("pelo" if x else "escuro", (x * 0.4, 0, 0), (x, 0.3, -0.12), 0.034, 0.024, seg=6); p.capsula("brilho", (x, 0.3, -0.12), (x * 1.6, 0.5, -0.17), 0.026, 0.005, seg=5)

with k.peca("raposa_corpo") as p:
    p.capsula("pelo", (0, -0.2, 0.42), (0, 0.2, 0.4), 0.17, 0.14, seg=12); p.pedra("pelo2", (0, -0.27, 0.4), (0.15, 0.13, 0.17), div=2, ruido=0.08)
with k.peca("raposa_cabeca") as p:
    p.esfera("pelo", (0, -0.06, 0.07), (0.17, 0.16, 0.15), seg=12); p.capsula("pelo", (0, -0.16, 0.03), (0, -0.31, 0.0), 0.075, 0.035); p.pedra("pelo2", (0.09, -0.11, 0.02), (0.08, 0.08, 0.075), div=2, ruido=0.05, esp=True); p.esfera("escuro", (0, -0.345, 0.012), 0.024, seg=7)
    p.cone("pelo", (0.1, -0.02, 0.27), 0.08, 0.008, 0.24, rot=(6, 14, 0), seg=6, esc=(1, 0.55), esp=True); p.cone("gelo2", (0.102, -0.05, 0.26), 0.05, 0.006, 0.17, rot=(6, 14, 0), seg=5, esc=(1, 0.4), esp=True)
    p.esfera("olho", (0.082, -0.192, 0.085), (0.024, 0.02, 0.032), seg=8, esp=True); p.pedra("brilho", (0, -0.2, 0.165), (0.026, 0.02, 0.036), div=1, ruido=0.0)
with k.peca("raposa_perna") as p:
    p.capsula("pelo", (0, 0, 0), (0, 0.01, -0.2), 0.065, 0.04); p.capsula("escuro", (0, 0.01, -0.18), (0, 0, -0.31), 0.04, 0.036); p.esfera("escuro", (0, -0.025, -0.335), (0.042, 0.06, 0.03), seg=7)
with k.peca("raposa_cauda") as p:  # tres destas, cada uma num tom
    p.capsula("pelo", (0, 0, 0), (0, 0.2, 0.08), 0.045, 0.09); p.capsula("pelo", (0, 0.2, 0.08), (0, 0.36, 0.24), 0.09, 0.075); p.capsula("brilho", (0, 0.36, 0.24), (0, 0.42, 0.46), 0.072, 0.008)

with k.peca("onca_corpo") as p:
    p.capsula("pelo", (0, -0.34, 0.86), (0, 0.4, 0.83), 0.27, 0.24, seg=13); p.pedra("pelo", (0, -0.36, 0.9), (0.27, 0.23, 0.27), div=2, ruido=0.04); p.esfera("pelo2", (0, -0.4, 0.76), (0.18, 0.18, 0.18), seg=10)
    for y, a in ((-0.28, 38), (-0.1, 62), (-0.06, 24), (0.12, 44), (0.28, 66), (0.32, 26)):  # rosetas acesas: argolas de lua
        t = math.radians(a); p.torno("brilho", [(0.03, -0.01), (0.056, -0.01), (0.056, 0.014), (0.03, 0.014), (0.03, -0.01)], seg=6, pos=(0.262 * math.cos(t), y, 0.85 + 0.262 * math.sin(t)), rot=(0, 90 - a, 0), esp=True)
with k.peca("onca_cabeca") as p:
    p.esfera("pelo", (0, -0.12, 0.05), (0.25, 0.23, 0.22), seg=13); p.esfera("pelo2", (0.065, -0.31, -0.02), (0.085, 0.085, 0.07), seg=9, esp=True); p.esfera("pelo", (0, -0.29, 0.06), (0.08, 0.12, 0.07), seg=8); p.esfera("boca", (0, -0.395, 0.03), (0.042, 0.03, 0.028), seg=7)
    p.esfera("pelo", (0.17, -0.04, 0.24), (0.075, 0.045, 0.08), seg=9, esp=True); p.esfera("pelo2", (0.17, -0.07, 0.235), (0.045, 0.03, 0.05), seg=8, esp=True); p.esfera("olho", (0.115, -0.31, 0.095), (0.034, 0.022, 0.036), seg=8, esp=True); p.cone("osso", (0.05, -0.36, -0.08), 0.016, 0.0, 0.06, rot=(180, 0, 0), seg=5, esp=True)
    p.torno("brilho", [(0.05, -0.012), (0.085, -0.012), (0.085, 0.012), (0.05, 0.012), (0.05, -0.012)], seg=10, arco=210, pos=(0, -0.32, 0.205), rot=(62, 0, 0))  # lua crescente na testa
with k.peca("onca_perna") as p:
    p.capsula("pelo", (0, 0, 0.02), (0, 0.02, -0.38), 0.13, 0.085); p.capsula("pelo", (0, 0.02, -0.38), (0, 0, -0.6), 0.082, 0.075); p.esfera("pelo2", (0, -0.05, -0.675), (0.1, 0.13, 0.065), seg=9)
with k.peca("onca_cauda") as p:
    p.capsula("pelo", (0, 0, 0), (0, 0.32, -0.12), 0.055, 0.045); p.capsula("pelo", (0, 0.32, -0.12), (0, 0.56, 0.08), 0.045, 0.045); p.capsula("brilho", (0, 0.56, 0.08), (0, 0.6, 0.26), 0.048, 0.03)

def labareda(p, x, y, z, alt, r, mat, giro=0.0):
    p.capsula(mat, (x, y, z), (x + math.sin(giro) * alt * 0.18, y + alt * 0.34, z + alt * 0.62), r, r * 0.72, seg=6); p.capsula(mat, (x + math.sin(giro) * alt * 0.18, y + alt * 0.34, z + alt * 0.62), (x - math.sin(giro) * alt * 0.1, y + alt * 0.42, z + alt), r * 0.72, 0.006, seg=6)
with k.peca("mula_corpo") as p:
    p.capsula("pelo", (0, -0.34, 1.02), (0, 0.38, 1.0), 0.28, 0.27, seg=13); p.pedra("pelo", (0, -0.4, 1.06), (0.25, 0.22, 0.27), div=2, ruido=0.04); p.capsula("pelo", (0, -0.44, 1.14), (0, -0.62, 1.46), 0.19, 0.145, seg=10)
    p.torno("escuro", [(0.1, -0.03), (0.168, -0.03), (0.168, 0.04), (0.1, 0.04)], seg=10, pos=(0, -0.635, 1.5), rot=(30, 0, 0)); p.torno("ouro", [(0.17, -0.022), (0.19, -0.022), (0.19, 0.022), (0.17, 0.022)], seg=10, pos=(0, -0.57, 1.38), rot=(30, 0, 0))
with k.peca("mula_cabeca") as p:  # no lugar da cabeca, fogo
    labareda(p, 0, 0.0, 0.0, 0.62, 0.13, "brilho"); labareda(p, 0.08, -0.03, 0.0, 0.42, 0.085, "fogo", 1.2); labareda(p, -0.08, -0.03, 0.0, 0.46, 0.085, "fogo", -1.2); labareda(p, 0, -0.08, -0.01, 0.34, 0.08, "brilho", 0.4); labareda(p, 0.02, 0.1, -0.03, 0.4, 0.09, "fogo", -0.6)
with k.peca("mula_perna") as p:
    p.capsula("pelo", (0, 0, 0.04), (0, 0.01, -0.36), 0.125, 0.075, seg=9); p.capsula("pelo", (0, 0.01, -0.36), (0, 0, -0.62), 0.07, 0.066, seg=9); p.capsula("fogo", (0, 0.03, -0.6), (0, 0.1, -0.5), 0.05, 0.008, seg=5); p.cone("escuro", (0, -0.01, -0.73), 0.1, 0.082, 0.1, seg=9); p.torno("brilho", [(0.085, -0.014), (0.112, -0.014), (0.112, 0.014), (0.085, 0.014)], seg=9, pos=(0, -0.01, -0.768))
with k.peca("mula_cauda") as p:
    p.capsula("brilho", (0, 0, 0), (0, 0.2, -0.04), 0.045, 0.09, seg=7); p.capsula("fogo", (0, 0.2, -0.04), (0.02, 0.36, -0.26), 0.09, 0.075, seg=7); p.capsula("brilho", (0.02, 0.36, -0.26), (-0.02, 0.44, -0.52), 0.07, 0.006, seg=6)

# ---- o povo do mar e das ilhas
with k.peca("caranguejo_corpo") as p:
    p.angulo = .4
    p.casco("pelo", [(math.cos(i * .6283) * .52 * (1.06 if i % 2 else 1), math.sin(i * .6283) * .4, z) for i in range(10) for z in (.3, .42)] + [(math.cos(i * .6283) * .3, math.sin(i * .6283) * .24 + .03, .62) for i in range(10)])
    p.casco("pelo2", [(math.cos(i * .6283) * .44, math.sin(i * .6283) * .34, .2) for i in range(10)] + [(math.cos(i * .6283) * .5, math.sin(i * .6283) * .38, .31) for i in range(10)])
    for s in (1, -1):
        p.capsula("pelo", (s * .13, -.33, .5), (s * .15, -.42, .76), .035, .03, seg=5)
        p.esfera("branco", (s * .15, -.44, .82), .09, seg=8); p.esfera("escuro", (s * .155, -.515, .83), .045, seg=6)
        p.cone("pelo2", (s * .3, -.02, .58), .06, .02, .1, seg=5)
    p.capsula("boca", (-.09, -.395, .36), (.09, -.395, .36), .022, seg=5)
with k.peca("caranguejo_perna") as p:  # aponta para +X
    p.capsula("pelo", (0, 0, 0), (.27, 0, .12), .05, .042, seg=5); p.capsula("pelo2", (.27, 0, .12), (.46, 0, -.38), .042, .01, seg=5)
with k.peca("caranguejo_garra") as p:
    p.capsula("pelo2", (0, 0, 0), (.16, -.2, .06), .055, .06, seg=6)
    p.casco("pelo", [(.16 + x, -.24 + y, .08 + z) for x, y, z in ((-.13, 0, 0), (.13, 0, 0), (-.17, -.22, .03), (.14, -.24, .03), (-.12, -.46, .02), (-.03, -.2, .15), (-.03, -.2, -.12), (0, 0, .1), (0, 0, -.08))])
    p.casco("pelo", [(.16 + x, -.24 + y, .08 + z) for x, y, z in ((.13, -.06, .05), (.13, -.06, -.05), (.25, -.24, 0), (.13, -.24, .05), (.13, -.24, -.05), (.08, -.44, 0))])
    for y in (-.34, -.42): p.cone("osso", (.09, y - .18, .09), .025, 0, .06, rot=(0, 90, 0), seg=4)

with k.peca("gaviao_corpo") as p:
    p.angulo = .5
    p.capsula("pelo", (0, -.16, .02), (0, .3, 0), .2, .1, seg=8); p.esfera("pelo2", (0, -.1, -.06), (.15, .24, .13), seg=8)
    for s in (1, -1): p.capsula("olho", (s * .07, .06, -.12), (s * .08, -.02, -.3), .025, .018, seg=4); p.capsula("olho", (s * .08, -.02, -.3), (s * .08, -.14, -.33), .02, .005, seg=4)
with k.peca("gaviao_cabeca") as p:
    p.esfera("pelo2", (0, -.08, .04), (.14, .16, .13), seg=8); p.casco("olho", [(x, -.2, z) for x in (-.06, .06) for z in (.0, .09)] + [(0, -.38, .0), (0, -.36, -.07), (0, -.24, -.02)])
    p.casco("escuro", [(s * x, y, z) for s in (1, -1) for x, y, z in ((.09, -.2, .1), (.13, -.06, .1), (.12, -.08, .15))])
    p.esfera("boca", (.115, -.14, .07), .03, seg=6, esp=True)
    for x in (-.05, 0, .05): p.capsula("pelo", (x, .04, .14), (x * 1.6, .2, .22), .03, .006, seg=4)
with k.peca("gaviao_asa") as p:  # aponta para +X
    p.placa("pelo", [(0, -.12), (.42, -.2), (.7, -.1), (.66, .06), (.3, .16), (0, .14)], .04, rot=(-90, 0, 0), bisel=0)
    for i in range(5): p.placa("escuro" if i > 1 else "pelo2", [(0, -.05), (.52 - i * .05, -.03), (.56 - i * .05, .03), (0, .05)], .028, pos=(.36 + i * .06, .04 - i * .05, 0), rot=(-90, 0, -(38 - i * 11)), bisel=0)
with k.peca("gaviao_cauda") as p:
    for a in (-22, -7, 7, 22): p.placa("pelo" if abs(a) > 10 else "pelo2", [(-.05, 0), (.05, 0), (.075, .36), (-.075, .36)], .03, rot=(-90, 0, a), bisel=0)

with k.peca("morsa_corpo") as p:
    p.angulo = .5
    p.casco("pelo", [(math.cos(i * .6283) * r, y, .46 * r / .62 + math.sin(i * .6283) * r * .86) for y, r in ((-.5, .5), (-.1, .64), (.45, .52), (1.0, .3)) for i in range(10)])
    p.casco("pelo2", [(math.cos(i * .6283) * r, y, .18 + math.sin(i * .6283) * r * .3) for y, r in ((-.52, .36), (0, .52), (.6, .36)) for i in range(10)])
with k.peca("morsa_cabeca") as p:
    p.angulo = .5
    p.esfera("pelo", (0, -.08, .08), (.34, .32, .33), seg=9); p.esfera("pelo2", (.12, -.33, -.03), (.16, .15, .13), seg=8, esp=True); p.esfera("escuro", (0, -.44, .07), (.06, .05, .045), seg=6)
    for s in (1, -1):
        p.capsula("osso", (s * .11, -.4, -.08), (s * .14, -.5, -.34), .055, .04, seg=6); p.capsula("osso", (s * .14, -.5, -.34), (s * .13, -.44, -.58), .04, .006, seg=6)
        p.esfera("escuro", (s * .18, -.33, .19), .038, seg=6); p.capsula("pelo", (s * .1, -.35, .29), (s * .27, -.3, .27), .03, seg=4)
        for i in range(3): p.capsula("osso", (s * .2, -.42, -.02 - i * .05), (s * .36, -.5, -.04 - i * .07), .01, .003, seg=3)
with k.peca("morsa_asa") as p:  # nadadeira, aponta para +X
    p.casco("pelo2", [(0, -.14, .06), (0, .16, .06), (0, 0, -.08), (.34, -.14, -.16), (.52, .06, -.26), (.44, .24, -.26), (.3, .2, -.14), (.36, 0, -.27)])
with k.peca("morsa_cauda") as p:
    p.capsula("pelo", (0, 0, 0), (0, .2, -.04), .2, .12, seg=7)
    p.casco("pelo2", [(s * x, y, z) for s in (1, -1) for x, y, z in ((.06, .14, 0), (.38, .5, -.03), (.2, .56, -.05), (.08, .4, .02))])

with k.peca("aguaviva_corpo") as p:
    p.angulo = .6
    p.torno("gosma", [(0, .52), (.26, .46), (.42, .28), (.48, .06), (.4, .02), (.32, .12), (0, .2)], seg=10)
    p.esfera("brilho", (0, 0, .24), (.17, .17, .13), seg=8)
    for i in range(10): p.esfera("brilho", (math.cos(i * .6283) * .46, math.sin(i * .6283) * .46, .05), .035, seg=5)
    p.esfera("escuro", (.11, -.4, .25), (.035, .03, .05), seg=6, esp=True)
with k.peca("aguaviva_braco") as p:
    ant = (0, 0, 0)
    for i in range(1, 6):
        q = (.05 * (-1) ** i, 0, -.17 * i); p.capsula("gosma" if i % 2 else "brilho", ant, q, .045 * (1.1 - i * .15), .045 * (.95 - i * .15), seg=5); ant = q

with k.peca("tubarao_corpo") as p:
    p.angulo = .5
    p.casco("pelo", [(math.cos(i * .6283) * r, y, math.sin(i * .6283) * r * .9 + .02) for y, r in ((-.95, .22), (-.5, .4), (.1, .46), (.8, .26), (1.2, .12)) for i in range(10)] + [(0, -1.35, .1)])
    p.casco("pelo2", [(math.cos(i * .6283) * r * .82, y, -.12 + math.sin(i * .6283) * r * .72) for y, r in ((-.85, .24), (-.45, .4), (.1, .44), (.8, .22)) for i in range(10)])
    p.casco("pelo", [(s * .035, y, z) for s in (1, -1) for y, z in ((-.3, .36), (.36, .36), (.42, .92))] + [(0, .5, .98)])
    for s in (1, -1):
        p.casco("pelo", [(s * .3, -.3, -.1), (s * .3, .1, -.1), (s * .92, .3, -.3), (s * .35, -.1, -.16)])
        p.esfera("escuro", (s * .285, -.86, .12), .045, seg=6); p.capsula("pelo", (s * .2, -.98, .22), (s * .32, -.76, .2), .035, seg=4)
        for i in range(3): p.capsula("escuro", (s * .41, -.36 + i * .09, .1), (s * .42, -.33 + i * .09, -.1), .012, seg=3)
        for i in range(4): p.cone("osso", (s * (.05 + i * .055), -1.1 + i * .08, -.03), .035, 0, .1, rot=(180, 0, 0), seg=4)
with k.peca("tubarao_mandibula") as p:
    p.casco("pelo2", [(s * x, y, z) for s in (1, -1) for x, y, z in ((.24, 0, .0), (.22, 0, -.14), (.12, -.46, .0), (.1, -.42, -.09))])
    p.casco("boca", [(s * x, y, .01) for s in (1, -1) for x, y in ((.2, .02), (.09, -.4))] + [(0, -.1, .03)])
    for s in (1, -1):
        for i in range(4): p.cone("osso", (s * (.09 + i * .03), -.4 + i * .1, .05), .03, 0, .09, seg=4)
with k.peca("tubarao_cauda") as p:
    p.capsula("pelo", (0, 0, 0), (0, .3, .02), .12, .07, seg=6)
    p.casco("pelo", [(s * .03, y, z) for s in (1, -1) for y, z in ((.2, .02), (.62, .62), (.5, .12))]); p.casco("pelo", [(s * .03, y, z) for s in (1, -1) for y, z in ((.2, 0), (.52, -.34), (.46, .06))])

with k.peca("salamandra_corpo") as p:
    p.angulo = .5
    p.casco("pelo", [(math.cos(i * .6283) * r, y, .3 + math.sin(i * .6283) * r * .72) for y, r in ((-.5, .16), (-.2, .27), (.2, .28), (.5, .17)) for i in range(10)])
    p.casco("pelo2", [(math.cos(i * .6283) * r, y, .2 + math.sin(i * .6283) * r * .4) for y, r in ((-.45, .13), (0, .24), (.45, .13)) for i in range(10)])
    for i in range(5): p.casco("brilho", [(s * .035, -.38 + i * .18 + d, z) for s in (1, -1) for d, z in ((0, .46), (.12, .46), (.13, .64 + .05 * (i % 2)))])
    for s in (1, -1):
        for y in (-.25, .05, .33): p.esfera("brilho", (s * .235, y, .36), (.03, .06, .05), seg=5)
with k.peca("salamandra_cabeca") as p:
    p.casco("pelo", [(s * x, y, z) for s in (1, -1) for x, y, z in ((.15, .06, .1), (.19, -.14, .1), (.2, -.16, -.02), (.12, -.44, .02), (.11, -.42, -.05), (.12, 0, -.09))])
    p.casco("boca", [(s * x, y, -.05) for s in (1, -1) for x, y in ((.17, -.14), (.1, -.42))] + [(0, -.3, -.08)])
    p.esfera("olho", (.15, -.17, .12), .055, seg=7, esp=True); p.esfera("escuro", (.18, -.205, .125), (.02, .02, .035), seg=5, esp=True)
    for s in (1, -1):
        for i in range(3): p.capsula("brilho", (s * .15, .02, .06 - i * .05), (s * (.34 - i * .03), .14, .14 - i * .12), .03, .006, seg=4)
with k.peca("salamandra_perna") as p:
    p.capsula("pelo", (0, 0, 0), (0, -.03, -.14), .06, .045, seg=6); p.capsula("pelo", (0, -.03, -.14), (0, -.05, -.24), .045, .035, seg=5)
    for x in (-.05, 0, .05): p.capsula("pelo2", (x * .5, -.06, -.24), (x * 1.6, -.16, -.25), .022, .01, seg=4)
with k.peca("salamandra_cauda") as p:
    ant = (0, 0, 0)
    for i in range(1, 6):
        q = (.05 * math.sin(i * 1.2), .2 * i, -.05 * i + .012 * i * i); p.capsula("pelo", ant, q, .15 * (1.1 - i * .17), .15 * (.93 - i * .17), seg=6); ant = q
        if i < 5: p.casco("brilho", [(q[0] + s * .025, q[1] + d, q[2] + z) for s in (1, -1) for d, z in ((-.06, .08), (.05, .08), (.07, .24 - i * .02))])

with k.peca("vento_corpo") as p:  # um rosto de nuvem no meio do redemoinho
    p.angulo = .6
    p.fundidas("pelo", [((0, 0, 1.55), (.36, .33, .32)), ((.27, .05, 1.66), (.22, .22, .2)), ((-.26, .05, 1.62), (.23, .22, .21)), ((0, .1, 1.86), (.24, .22, .18))], seg=12)
    p.casco("escuro", [(s * x, y, z) for s in (1, -1) for x, y, z in ((.07, -.335, 1.62), (.2, -.3, 1.66), (.19, -.3, 1.56), (.08, -.33, 1.54))][:4]); p.casco("escuro", [(-x, y, z) for x, y, z in ((.07, -.335, 1.62), (.2, -.3, 1.66), (.19, -.3, 1.56), (.08, -.33, 1.54))] + [(-.13, -.29, 1.6)])
    p.esfera("brilho", (.13, -.345, 1.6), .028, seg=6, esp=True); p.esfera("boca", (0, -.335, 1.42), (.075, .03, .06), seg=7)
def argola(nome, r, g, h):
    with k.peca(nome) as p:
        for i in range(9):  # tres pedacos de argola, cada um mais fino na ponta
            if i % 3 == 2: continue
            a, b = i * .698, (i + 1) * .698; p.capsula("pelo" if i % 3 else "gelo", (math.cos(a) * r, math.sin(a) * r, h * (i % 3) * .5), (math.cos(b) * r, math.sin(b) * r, h * (i % 3 + 1) * .5), g * (1.1 if i % 3 == 0 else .8), g * (.8 if i % 3 == 0 else .2), seg=5)
argola("vento_argola", .56, .09, .1)
with k.peca("vento_mao") as p:
    p.esfera("pelo", (0, 0, 0), (.15, .15, .14), seg=7)
    for x in (-.08, 0, .08): p.capsula("pelo", (x, -.08, .02), (x * 1.5, -.22, -.03), .045, .03, seg=5)

with k.peca("mae_corpo") as p:  # Mae Magma: barriga de lava, casca de pedra e coroa de obsidiana
    p.angulo = .5
    p.torno("gosma", [(0, 0), (.62, .02), (.7, .2), (.62, .5), (.42, .78), (.24, .9), (0, .95)], seg=14)
    for i in range(9):
        a, h = i * .7, .22 + .2 * (i % 3); r = .7 - .16 * (i % 3) ** 1.3 * .6
        if -2.2 < math.atan2(math.sin(a), math.cos(a)) < -.9 and i % 3: continue
        p.casco("escuro", [(math.cos(a + da) * (r + dr), math.sin(a + da) * (r + dr), h + dz) for da, dz in ((-.24, 0), (.2, .03), (.24, .17), (-.12, .2)) for dr in (-.05, .05)])
    for i in range(7):
        a = i * .9; p.casco("escuro", [(math.cos(a + d) * .3, math.sin(a + d) * .3, .82) for d in (-.3, .3)] + [(math.cos(a + d) * .2, math.sin(a + d) * .2, .9) for d in (-.3, .3)] + [(math.cos(a) * .4, math.sin(a) * .4, 1.16 + .08 * (i % 2))])
    p.esfera("branco", (.19, -.52, .56), (.1, .07, .11), seg=9, esp=True); p.esfera("escuro", (.19, -.585, .555), (.045, .03, .06), seg=7, esp=True)
    p.capsula("escuro", (.08, -.56, .74), (.3, -.5, .69), .032, seg=5, esp=True); p.capsula("boca", (-.12, -.63, .36), (.12, -.63, .36), .04, seg=6)
    for x in (-.08, .08): p.cone("osso", (x, -.665, .345), .025, 0, .07, rot=(180, 0, 0), seg=4)
with k.peca("mae_mao") as p:
    p.pedra("escuro", (0, 0, 0), (.19, .17, .16), div=1, ruido=.12); p.esfera("gosma", (0, .02, -.02), (.15, .15, .15), seg=7)
    for x in (-.1, 0, .1): p.pedra("escuro", (x, -.15, -.02), (.055, .09, .05), div=1, ruido=.1)

with k.peca("kraken_cabeca") as p:  # meio corpo fora d'agua; origem na linha d'agua
    p.angulo = .5
    p.casco("pelo", [(math.cos(i * .6283) * r, math.sin(i * .6283) * r * .92 + d, z) for z, r, d in ((-1.2, 1.25, 0), (0, 1.5, 0), (1.1, 1.35, .1), (2.2, 1.45, .5), (3.2, 1.05, .95), (3.8, .4, 1.3)) for i in range(10)])
    p.casco("pelo2", [(math.cos(i * .6283) * r, math.sin(i * .6283) * r * .8 - .28, z) for z, r in ((-.6, 1.05), (.5, 1.1), (.95, .8)) for i in range(10)])
    for s in (1, -1):
        p.casco("pelo", [(s * 1.05, .5, 2.0), (s * 1.1, 1.2, 2.2), (s * 2.0, 1.3, 2.9), (s * 1.0, 1.0, 3.1), (s * 1.5, 1.6, 2.4)])
        p.esfera("olho", (s * .78, -.98, 1.25), (.36, .26, .38), seg=10); p.casco("escuro", [(s * .8 + dx, -1.24, 1.25 + dz) for dx, dz in ((-.07, 0), (.07, 0), (0, .27), (0, -.27))] + [(s * .8, -1.18, 1.25)])
        p.casco("pelo", [(s * x, y, z) for x, y, z in ((.3, -1.25, 1.52), (1.2, -.95, 1.85), (1.25, -.8, 1.6), (.35, -1.1, 1.75), (.8, -1.3, 1.58))])
        for i in range(4): p.esfera("brilho", (s * (.35 + .2 * (i % 2)), -.65 + i * .32, 2.25 + i * .34), (.12, .1, .12), seg=6)
    p.casco("escuro", [(-.34, -1.24, .55), (.34, -1.24, .55), (0, -1.75, .3), (0, -1.2, .78), (0, -1.2, .2)]); p.casco("escuro", [(-.26, -1.2, .22), (.26, -1.2, .22), (0, -1.5, .12), (0, -1.15, -.02)])
with k.peca("kraken_gomo") as p:  # um pedaco de tentaculo, 1 m para +Z, ventosas viradas para -Y
    p.angulo = .5
    p.cone("pelo", (0, 0, .5), .5, .45, 1.12, seg=8); p.casco("pelo2", [(x, y, z) for z, f in ((0, 1), (1, .9)) for x, y in ((-.34 * f, -.3), (.34 * f, -.3), (.24 * f, -.5 * f), (-.24 * f, -.5 * f))])
    for z in (.25, .75): p.torno("pelo2", [(.08, 0), (.17, 0), (.14, .1), (.08, .06), (.08, 0)], seg=8, pos=(0, -.46, z), rot=(90, 0, 0))

with k.peca("mascote_do_pirata") as p:  # papagaio que mora no ombro da capita
    p.capsula("folha", (0, 0, .08), (0, .04, -.06), .07, .05, seg=7); p.esfera("folha", (0, -.02, .17), .065, seg=7); p.capsula("ouro", (0, -.07, .17), (0, -.1, .12), .028, .008, seg=5); p.esfera("branco", (.045, -.05, .185), .02, seg=5, esp=True); p.capsula("fogo", (0, .06, -.08), (0, .12, -.24), .025, .01, seg=4)

k.exportar(sys.argv[1])
