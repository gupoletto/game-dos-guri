"""Pesca: varas, boia, os trinta peixes, a tralha que vem na linha, os pratos, o canto do Seu Lorota e o aquario."""
import math
import sys
from math import cos, pi, sin
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

# id: (corpo, barriga, nadadeira)
CORES = {
    "lambari": ("#b9c6cf", "#eef3f5", "#e8574a"), "tilapia": ("#8fa39a", "#dfe6dc", "#5f7a72"), "carpa": ("#ff8a3a", "#fff0dc", "#fff8ee"), "tucunare": ("#e8c23c", "#fff0b8", "#4f8a3c"),
    "dourado": ("#ffae1c", "#ffe08a", "#e0703a"), "pirarucu": ("#8a4236", "#d8b8a0", "#c93a30"), "cascudo": ("#6b5a44", "#b8a482", "#4a3d2e"), "traira": ("#7a6a3c", "#d8c890", "#4f4526"),
    "bagre": ("#5a5f6a", "#c4c8cf", "#3d414a"), "poraque": ("#474c60", "#ff9a4a", "#6b7290"), "truta": ("#8fb8d0", "#f0f8fc", "#5a88a8"), "bacalhau": ("#c0b592", "#f4eedc", "#8f8462"),
    "salmao": ("#ff8468", "#ffd8cc", "#c9584a"), "picole": ("#7fdcf2", "#e0faff", "#ff7fae"), "sardinha": ("#6f8fb0", "#e4edf4", "#4a6480"), "baiacu": ("#e8cf7a", "#fffaea", "#b08a3c"),
    "linguado": ("#b0915f", "#e8d8b8", "#7f6640"), "robalo": ("#a9b89f", "#f0f4ea", "#5f6f5a"), "espada": ("#3f64a4", "#dfe8f4", "#2c4676"), "palhaco": ("#ff6f1f", "#ffffff", "#2a2430"),
    "atum": ("#345888", "#d8e2ec", "#ffcf3a"), "lula": ("#a55cf0", "#e0c4ff", "#7a3cc0"), "garoupa": ("#3f9ab8", "#bfe6ee", "#2a6f88"), "piranha": ("#e8421c", "#ffb03a", "#5a1f1a"),
    "chapa": ("#d08444", "#f0c08a", "#5a3420"), "lamparina": ("#a8481f", "#ffcf4a", "#6b2c18"), "nuvem": ("#f4f8ff", "#ffffff", "#c4d4f4"), "arraia": ("#e87fae", "#fff0f6", "#6fd6d8"),
    "lua": ("#fff0b8", "#fffbe8", "#e8c86a"), "jurandir": ("#3f7a6a", "#c4d8b0", "#2c5a4e"),
}
pal = {"olho": "#ffffff", "preto": "#1d1b22", "madeira": "#a5683a", "madeira2": "#6f4224", "bambu": "#d8c46a", "bambu2": "#a08f42", "ipe": "#8a4a2c", "flor": "#ffd23a", "ferro": "#5b6478", "ferro2": "#a9b4c8", "corda": "#e8d8b0", "latao": "#e0a53a",
       "roxo": "#5a4aa8", "roxo2": "#8f7ae0", "brilho": "#ffe27a", "boia": "#f04a3a", "boia2": "#ffffff", "couro": "#7a4a2c", "couro2": "#a5683a", "lata": "#c4ccd8", "lata2": "#d8574a", "vidro": "#7fc0a0", "rolha": "#c99a62", "chinelo": "#3f9ae0", "chinelo2": "#ffd23a",
       "louca": "#f6f2ea", "louca2": "#4f8fd0", "barro": "#c8693c", "barro2": "#8f4426", "molho": "#ff8a2c", "molho2": "#ffd05a", "verde": "#5fae3c", "verde2": "#3f8a3c", "limao": "#b8e04a", "tomate": "#e8432e", "ouro": "#e8a840", "pirao": "#d8b070", "arroz": "#fffaf0", "neve": "#eaf6ff", "brasa": "#ff5a1c", "carvao": "#2f2830", "roxinho": "#9a5fd0", "nuv": "#ffffff", "nuv2": "#d4e0fa", "raio": "#ffe04a", "espeto": "#d8b67a",
       "pano": "#e8503c", "pano2": "#fff4dc", "lousa": "#3a4a44", "giz": "#fff8e8", "agua": "#5fc4e8", "areia": "#f0d8a0", "vaso": "#cfeaf4", "coral": "#ff7f74", "musgo": "#6fae3c", "casca": "#ffe8c0"}
for i, (a, b, c) in CORES.items():
    pal[f"p_{i}"], pal[f"p_{i}2"], pal[f"p_{i}3"] = a, b, c
k = Kit(pal, 0.9)
DEITA = (0, 90, 0)  # torno deitado: a cabeca aponta para +X


def corpo(p, mat, pts, h, w, z=0.0, seg=8):
    """pts: [(x, grossura 0 a 1)], da cauda para a boca."""
    p.torno(mat, [(max(r, 0.02), x) for x, r in pts], seg=seg, esc=(h, w), pos=(0, 0, z), rot=DEITA)


def olhos(p, x, z, y, r=0.034, bravo=False):
    for s in (-1, 1):
        p.esfera("olho", (x, s * y, z), r, seg=8); p.esfera("preto", (x + r * 0.35, s * (y + r * 0.55), z + r * 0.05), r * 0.62, seg=6)
        if bravo:
            p.caixa("preto", (x + 0.004, s * (y + r * 0.3), z + r * 1.05), (r * 2.2, r * 1.1, r * 0.5), rot=(0, 24, 0), bisel=0)


def cauda(p, mat, x, tipo="v", t=0.2, e=0.022):
    F = {"v": [(0.05, 0.035), (-t, t * 0.95), (-t * 0.5, 0), (-t, -t * 0.95), (0.05, -0.035)],
         "leque": [(0.05, 0.04), (-t * 0.6, t * 0.72), (-t * 0.95, t * 0.3), (-t, 0), (-t * 0.95, -t * 0.3), (-t * 0.6, -t * 0.72), (0.05, -0.04)],
         "lua": [(0.05, 0.022), (-t * 0.9, t * 1.25), (-t * 0.42, t * 0.3), (-t * 0.34, 0), (-t * 0.42, -t * 0.3), (-t * 0.9, -t * 1.25), (0.05, -0.022)],
         "veu": [(0.05, 0.04), (-t * 0.8, t * 0.8), (-t * 1.3, t * 0.55), (-t * 0.9, t * 0.12), (-t * 1.35, -t * 0.2), (-t * 0.9, -t * 0.5), (-t * 1.1, -t * 0.95), (0.05, -0.04)]}[tipo]
    p.placa(mat, F, e, pos=(x, 0, 0))


def dorsal(p, mat, x0, x1, z, alto, tipo="onda", e=0.02):
    n = 5; topo = []
    for i in range(n + 1):
        t = i / n; f = {"onda": sin(pi * (0.12 + 0.8 * t)) ** 0.7, "ponta": max(0.05, 1 - abs(t - 0.72) * 1.5), "espinho": 1.0 if i % 2 else 0.55, "longa": 0.8 + 0.2 * sin(6 * t)}[tipo]
        topo.append((x0 + (x1 - x0) * t, z + alto * f))
    p.placa(mat, [(x1, z - 0.05)] + topo[::-1] + [(x0, z - 0.05)], e)


def peitoral(p, mat, x, z, y, t=0.12):
    for s in (-1, 1):
        p.placa(mat, [(0, 0.018), (-t, 0.012), (-t * 0.86, -t * 0.62), (-0.01, -0.035)], 0.014, pos=(x, s * y, z), rot=(s * -32, 0, 0))


RETO = [(-0.42, 0.14), (-0.3, 0.34), (-0.05, 0.82), (0.14, 1.0), (0.32, 0.86), (0.45, 0.5), (0.52, 0.14)]
FINO = [(-0.44, 0.16), (-0.25, 0.5), (0.0, 0.92), (0.2, 1.0), (0.38, 0.74), (0.5, 0.34), (0.55, 0.08)]
GORDO = [(-0.38, 0.16), (-0.26, 0.42), (-0.04, 0.9), (0.16, 1.0), (0.34, 0.88), (0.46, 0.62), (0.52, 0.3)]


def peixe(i, h, w, forma=RETO, rabo="v", rt=0.2, dor=("onda", -0.12, 0.24, 0.12), olho=0.36, ventre=True, extra=None, r=0.034, bravo=False):
    m, b, f = f"p_{i}", f"p_{i}2", f"p_{i}3"
    with k.peca(f"peixe_{i}") as p:
        corpo(p, m, forma, h, w)
        if ventre:
            corpo(p, b, [(x * 0.94 + 0.012, g * 0.86) for x, g in forma[1:]], h, w * 1.02, z=-h * 0.2)
        cauda(p, f, forma[0][0], rabo, rt)
        if dor:
            dorsal(p, f, dor[1], dor[2], h * 0.86, dor[3], dor[0])
        p.placa(f, [(-0.02, 0.02), (-0.14, 0.0), (-0.13, -0.1), (0.0, -0.04)], 0.016, pos=(-0.1, 0, -h * 0.82))
        peitoral(p, f, 0.2, -h * 0.18, w * 0.9)
        olhos(p, olho, h * 0.26, w * 0.72, r, bravo)
        if extra:
            extra(p, m, b, f)


def listras(xs, h, w, mat=None, l=0.035):
    def f(p, m, b, n):
        for x, g in xs:
            p.torno(mat or n, [(g, x - l), (g * 1.015, x), (g, x + l)], seg=8, esc=(h * 1.03, w * 1.05), rot=DEITA)
    return f


def pintas(ps, r=0.022, mat=None):
    def f(p, m, b, n):
        for x, z, y in ps:
            for s in (-1, 1):
                p.esfera(mat or n, (x, s * y, z), (r, r * 0.5, r), seg=6)
    return f


def bigode(p, mat, x, z, n=2, comp=0.24):
    for s in (-1, 1):
        for i in range(n):
            p.capsula(mat, (x, s * 0.04, z), (x - 0.03 - i * 0.05, s * (0.1 + comp * 0.6), z - 0.05 - i * 0.07), 0.011, 0.004, seg=4)


def nada(*_):
    pass


# ================================================================== peixes de peixe mesmo
peixe("lambari", 0.13, 0.065, FINO, rt=0.17, dor=("ponta", -0.05, 0.14, 0.09), extra=lambda p, m, b, f: p.caixa(f, (-0.02, 0, 0.02), (0.6, 0.135, 0.018), bisel=0))
peixe("tilapia", 0.22, 0.09, GORDO, "leque", 0.17, ("espinho", -0.24, 0.26, 0.1), extra=listras([(-0.12, 0.7), (0.04, 0.98), (0.2, 1.0)], 0.22, 0.09, l=0.02))
peixe("carpa", 0.18, 0.12, GORDO, "veu", 0.24, ("longa", -0.2, 0.18, 0.08), extra=lambda p, m, b, f: (pintas([(0.0, 0.13, 0.07), (-0.2, 0.06, 0.055), (0.2, 0.12, 0.08)], 0.055)(p, m, b, f), bigode(p, f, 0.48, -0.03, 1, 0.12), [p.torno("latao", [(0.052, -0.006), (0.052, 0.006), (0.043, 0.006), (0.043, -0.006), (0.052, -0.006)], seg=8, pos=(0.37, s * 0.112, 0.05), rot=(90, 0, 0)) for s in (-1, 1)]))
peixe("tucunare", 0.19, 0.095, GORDO, "leque", 0.19, ("espinho", -0.22, 0.22, 0.1), extra=lambda p, m, b, f: (listras([(-0.08, 0.84), (0.08, 0.99), (0.24, 0.98)], 0.19, 0.095, l=0.02)(p, m, b, f), [(p.esfera("olho", (-0.36, s * 0.03, 0.02), (0.045, 0.02, 0.045), seg=8), p.esfera("preto", (-0.36, s * 0.045, 0.02), (0.027, 0.014, 0.027), seg=6)) for s in (-1, 1)]))
peixe("dourado", 0.16, 0.085, RETO, "lua", 0.17, ("ponta", -0.12, 0.12, 0.1), bravo=True, extra=pintas([(-0.2, 0.04, 0.05), (-0.05, 0.07, 0.072), (0.1, 0.06, 0.082), (0.0, -0.01, 0.08)], 0.018))
peixe("pirarucu", 0.13, 0.1, [(-0.52, 0.42), (-0.36, 0.72), (-0.1, 0.96), (0.14, 1.0), (0.36, 0.72), (0.52, 0.36), (0.58, 0.12)], "leque", 0.12, ("longa", -0.46, -0.1, 0.06), olho=0.42, extra=lambda p, m, b, f: [p.placa(f, [(-0.05, 0.05), (-0.09, 0), (-0.05, -0.05), (0.02, 0)], 0.012, pos=(x, s * y, z)) for s in (-1, 1) for x, z, y in [(-0.44, 0, 0.05), (-0.3, 0.03, 0.07), (-0.3, -0.04, 0.07), (-0.16, 0, 0.092), (-0.02, 0.04, 0.094), (-0.02, -0.04, 0.094)]])
peixe("cascudo", 0.13, 0.13, [(-0.42, 0.14), (-0.22, 0.4), (0.0, 0.7), (0.22, 1.0), (0.4, 0.95), (0.5, 0.6)], "v", 0.18, ("ponta", -0.1, 0.12, 0.16), extra=lambda p, m, b, f: ([p.cone(f, (x, 0, 0.1 - abs(x - 0.2) * 0.12), 0.035, 0, 0.06, seg=4) for x in (0.18, 0.28, 0.38)], p.cone("casca", (0.47, 0, -0.1), 0.06, 0.045, 0.05, seg=8)))
peixe("traira", 0.125, 0.09, RETO, "leque", 0.17, ("onda", -0.08, 0.14, 0.1), bravo=True, extra=lambda p, m, b, f: (pintas([(-0.24, 0.03, 0.045), (-0.08, 0.05, 0.075), (0.08, 0.05, 0.085)], 0.028)(p, m, b, f), [p.cone("olho", (0.46 + 0.02 * i, s * (0.045 - i * 0.012), -0.02), 0.012, 0, 0.045, seg=4, rot=(180, 0, 0)) for s in (-1, 1) for i in range(3)]))
peixe("bagre", 0.14, 0.13, [(-0.44, 0.12), (-0.2, 0.42), (0.05, 0.74), (0.28, 1.0), (0.44, 0.86), (0.52, 0.46)], "v", 0.2, ("ponta", 0.0, 0.18, 0.12), extra=lambda p, m, b, f: bigode(p, f, 0.48, -0.02, 3, 0.36))
peixe("poraque", 0.075, 0.07, [(-0.62, 0.2), (-0.4, 0.6), (-0.1, 0.9), (0.2, 1.0), (0.44, 1.0), (0.56, 0.6)], "leque", 0.06, None, olho=0.48, r=0.024, extra=lambda p, m, b, f: (p.placa(f, [(0.3, 0), (0.24, -0.06), (-0.5, -0.05), (-0.6, 0)], 0.014, pos=(0, 0, -0.05)), [p.placa("raio", [(0, 0.05), (0.03, 0.05), (0.015, 0.01), (0.04, 0.01), (-0.01, -0.06), (0.004, -0.012), (-0.02, -0.012)], 0.01, pos=(x, s * 0.082, 0.02)) for s in (-1, 1) for x in (-0.3, -0.02, 0.26)]))
peixe("truta", 0.13, 0.08, FINO, "v", 0.18, ("ponta", -0.06, 0.12, 0.1), extra=lambda p, m, b, f: (pintas([(-0.2, 0.05, 0.045), (-0.04, 0.06, 0.066), (0.1, 0.05, 0.075), (0.02, 0.01, 0.078)], 0.016)(p, m, b, f), p.caixa("neve", (0.1, 0, 0.16), (0.09, 0.09, 0.09), rot=(12, 20, 30), bisel=0.01)))
peixe("bacalhau", 0.15, 0.1, GORDO, "leque", 0.17, ("onda", 0.02, 0.26, 0.1), extra=lambda p, m, b, f: (dorsal(p, f, -0.26, -0.04, 0.1, 0.07, "onda"), p.capsula(f, (0.46, 0, -0.08), (0.44, 0, -0.17), 0.012, 0.005, seg=4), pintas([(0.0, 0.08, 0.085), (0.18, 0.09, 0.085), (-0.16, 0.05, 0.066)], 0.014, "neve")(p, m, b, f)))
peixe("salmao", 0.14, 0.09, FINO, "v", 0.19, ("ponta", -0.08, 0.12, 0.09), extra=lambda p, m, b, f: (p.capsula(m, (0.5, 0, -0.03), (0.57, 0, 0.03), 0.028, 0.016, seg=5), pintas([(-0.14, 0.07, 0.06), (0.02, 0.09, 0.075), (0.16, 0.08, 0.08)], 0.014)(p, m, b, f)))
with k.peca("peixe_picole") as p:
    p.caixa("p_picole", (0.03, 0, 0), (0.56, 0.14, 0.3), bisel=0.06); p.caixa("p_picole2", (0.03, 0, -0.05), (0.5, 0.15, 0.1), bisel=0.02); p.caixa("espeto", (-0.36, 0, 0), (0.3, 0.05, 0.08), bisel=0.015); dorsal(p, "p_picole3", -0.14, 0.18, 0.14, 0.12, "onda"); cauda(p, "p_picole3", -0.24, "v", 0.14); olhos(p, 0.2, 0.05, 0.07, 0.036); p.caixa("p_picole3", (0.31, 0, -0.04), (0.03, 0.06, 0.02), bisel=0)
    p.placa("p_picole2", [(0.0, 0.0), (0.1, 0.0), (0.07, -0.09), (0.05, -0.04), (0.03, -0.12)], 0.05, pos=(-0.08, 0, -0.13))
peixe("sardinha", 0.1, 0.06, FINO, "v", 0.16, ("ponta", -0.04, 0.1, 0.07), extra=pintas([(-0.12, 0.02, 0.05), (0.0, 0.03, 0.056), (0.12, 0.03, 0.058)], 0.012))
with k.peca("peixe_baiacu") as p:
    p.esfera("p_baiacu", (0.04, 0, 0.02), (0.29, 0.26, 0.27), seg=12); p.esfera("p_baiacu2", (0.05, 0, -0.05), (0.27, 0.245, 0.24), seg=12); cauda(p, "p_baiacu3", -0.22, "leque", 0.14); dorsal(p, "p_baiacu3", -0.18, -0.04, 0.2, 0.09)
    for a, e in [(a, e) for e in (-0.6, 0.1, 0.8) for a in (0.5, 1.5, 2.4, 3.9, 4.8, 5.8)]:
        x, y, z = cos(a) * cos(e), sin(a) * cos(e), sin(e); p.cone("p_baiacu3", (0.04 + x * 0.3, y * 0.27, 0.01 + z * 0.28), 0.022, 0, 0.09, seg=4, rot=(math.degrees(math.atan2(-y, max(1e-3, math.hypot(x, z)))) if False else 0, math.degrees(math.atan2(math.hypot(x, y), z)), math.degrees(math.atan2(y, x))))
    peitoral(p, "p_baiacu3", 0.02, 0.0, 0.25, 0.13); olhos(p, 0.24, 0.12, 0.14, 0.05); p.esfera("p_baiacu3", (0.33, 0, 0.0), (0.03, 0.05, 0.03), seg=6)


def chato(i, extra=nada):
    with k.peca(f"peixe_{i}") as p:
        m, b, f = f"p_{i}", f"p_{i}2", f"p_{i}3"; O = [(cos(a) * 0.4, sin(a) * 0.27) for a in [j * pi / 7 for j in range(14)]]; p.placa(f, [(x * 1.08 - 0.01, z * 1.24) for x, z in O], 0.03); p.placa(m, O, 0.075); p.placa(b, [(x * 0.9, z * 0.86) for x, z in O], 0.085, pos=(0, 0.004, 0)); p.placa(m, [(x * 0.94, z * 0.92) for x, z in O], 0.05, pos=(0, -0.028, 0)); cauda(p, f, -0.38, "leque", 0.17)
        for z, r in ((0.1, 0.04), (-0.01, 0.034)):
            p.esfera("olho", (0.27, -0.06, z), r, seg=8); p.esfera("preto", (0.28, -0.06 - r * 0.7, z), r * 0.6, seg=6)
        p.caixa(f, (0.36, -0.05, -0.08), (0.06, 0.03, 0.02), rot=(0, 30, 0), bisel=0); extra(p, m, b, f)


chato("linguado", lambda p, m, b, f: [p.esfera(f, (x, -0.055, z), (0.032, 0.012, 0.032), seg=6) for x, z in ((-0.2, 0.06), (-0.05, 0.12), (0.06, -0.06), (-0.14, -0.1), (0.12, 0.12))])
chato("chapa", lambda p, m, b, f: ([p.caixa(f, (x, -0.054, 0), (0.028, 0.02, 0.34 - abs(x) * 0.4), rot=(0, 24, 0), bisel=0) for x in (-0.2, -0.08, 0.04, 0.16)], p.esfera("limao", (-0.3, -0.07, 0.15), (0.07, 0.02, 0.07), seg=8)))
peixe("robalo", 0.13, 0.08, [(-0.44, 0.16), (-0.26, 0.42), (0.0, 0.9), (0.18, 1.0), (0.36, 0.7), (0.52, 0.32), (0.58, 0.1)], "v", 0.19, ("espinho", 0.0, 0.2, 0.11), extra=lambda p, m, b, f: (dorsal(p, f, -0.22, -0.06, 0.08, 0.08, "onda"), p.caixa("preto", (-0.02, 0, 0.03), (0.74, 0.155, 0.014), bisel=0), p.caixa("preto", (0.4, 0, 0.045), (0.05, 0.15, 0.06), bisel=0.01)))
peixe("espada", 0.12, 0.085, [(-0.42, 0.14), (-0.2, 0.52), (0.04, 0.96), (0.2, 1.0), (0.34, 0.76), (0.42, 0.4)], "lua", 0.18, ("ponta", 0.02, 0.18, 0.2), olho=0.3, extra=lambda p, m, b, f: (p.cone("ferro2", (0.68, 0, 0.0), 0.03, 0.004, 0.6, rot=DEITA, seg=4, esc=(1, 0.5)), p.torno("latao", [(0.05, 0.36), (0.075, 0.38), (0.05, 0.4)], seg=8, rot=DEITA)))
peixe("palhaco", 0.19, 0.1, GORDO, "leque", 0.16, ("onda", -0.2, 0.22, 0.08), r=0.044, extra=lambda p, m, b, f: (listras([(0.2, 1.0), (-0.06, 0.88), (-0.28, 0.4)], 0.19, 0.1, "olho", 0.032)(p, m, b, f), p.esfera("tomate", (0.54, 0, 0.0), 0.05, seg=8)), ventre=False)
peixe("atum", 0.165, 0.12, [(-0.46, 0.1), (-0.3, 0.34), (-0.04, 0.86), (0.14, 1.0), (0.34, 0.8), (0.48, 0.4), (0.55, 0.1)], "lua", 0.19, ("ponta", 0.0, 0.18, 0.13), extra=lambda p, m, b, f: [p.cone(f, (-0.18 - i * 0.07, 0, s * (0.1 - i * 0.022)), 0.022, 0, 0.05, seg=4, rot=(0 if s > 0 else 180, 0, 0)) for i in range(4) for s in (-1, 1)])
with k.peca("peixe_lula") as p:
    p.torno("p_lula", [(0.01, -0.5), (0.07, -0.36), (0.13, -0.12), (0.14, 0.06), (0.11, 0.14)], seg=8, rot=DEITA); p.placa("p_lula3", [(-0.5, 0), (-0.34, 0.2), (-0.2, 0.08), (-0.2, -0.08), (-0.34, -0.2)], 0.02, rot=(90, 0, 0)); p.esfera("p_lula2", (0.18, 0, 0), (0.1, 0.12, 0.1), seg=8); olhos(p, 0.2, 0.03, 0.1, 0.05)
    for i in range(7):
        a = 2 * pi * i / 7; y, z = cos(a) * 0.07, sin(a) * 0.07; l = 0.62 if i in (1, 4) else 0.44; p.capsula("p_lula", (0.24, y, z), (0.24 + (l - 0.24) * 0.55, y * 2.4, z * 2.2), 0.026, 0.018, seg=5); p.capsula("p_lula3", (0.24 + (l - 0.24) * 0.55, y * 2.4, z * 2.2), (l + 0.06, y * 1.6, z * 1.7 - 0.03), 0.018, 0.01 if l < 0.6 else 0.03, seg=5)
peixe("garoupa", 0.2, 0.13, GORDO, "leque", 0.17, ("espinho", -0.2, 0.26, 0.09), extra=lambda p, m, b, f: (p.caixa(b, (0.52, 0, -0.06), (0.08, 0.15, 0.04), bisel=0.012), pintas([(-0.16, 0.08, 0.09), (0.0, 0.12, 0.115), (0.02, 0.02, 0.128), (-0.1, -0.02, 0.11), (0.16, 0.14, 0.11)], 0.024, "latao")(p, m, b, f), p.placa("limao", [(-0.06, 0.05), (0.06, 0.05), (0.06, -0.05), (-0.06, -0.05)], 0.012, pos=(0.12, -0.14, -0.02))), r=0.042)
peixe("piranha", 0.2, 0.09, GORDO, "v", 0.17, ("onda", -0.14, 0.18, 0.09), bravo=True, r=0.04, extra=lambda p, m, b, f: (p.caixa(f, (0.46, 0, -0.08), (0.14, 0.13, 0.05), rot=(0, -14, 0), bisel=0.012), [p.cone("olho", (0.42 + 0.05 * i, s * 0.05, -0.035), 0.018, 0, 0.055, seg=4) for s in (-1, 1) for i in range(3)], [p.cone("brasa", (x, 0, 0.26 + 0.02 * (i % 2)), 0.03, 0, 0.12, seg=5) for i, x in enumerate((-0.1, 0.0, 0.1))]))
peixe("lamparina", 0.17, 0.12, GORDO, "leque", 0.16, ("espinho", -0.22, 0.12, 0.07), bravo=True, extra=lambda p, m, b, f: (p.capsula(f, (0.26, 0, 0.14), (0.4, 0, 0.34), 0.014, 0.01, seg=5), p.capsula(f, (0.4, 0, 0.34), (0.58, 0, 0.3), 0.01, 0.008, seg=5), p.cone("latao", (0.6, 0, 0.28), 0.03, 0.05, 0.03, seg=6), p.esfera("brilho", (0.6, 0, 0.22), (0.05, 0.05, 0.065), seg=8), p.cone("latao", (0.6, 0, 0.155), 0.05, 0.04, 0.025, seg=6), [p.cone("olho", (0.47, y, -0.02), 0.014, 0, 0.05, seg=4) for y in (-0.05, 0, 0.05)]))
with k.peca("peixe_nuvem") as p:
    for x, y, z, r in ((0.2, 0, 0.02, 0.17), (0.0, 0.06, 0.06, 0.2), (0.0, -0.08, 0.0, 0.18), (-0.18, 0, 0.02, 0.14), (0.08, 0, 0.17, 0.13), (-0.3, 0, 0, 0.09)):
        p.esfera("p_nuvem", (x, y, z), r, seg=8)
    p.esfera("p_nuvem3", (0.02, 0, -0.09), (0.28, 0.15, 0.1), seg=8); cauda(p, "p_nuvem3", -0.34, "veu", 0.17); peitoral(p, "p_nuvem3", 0.08, 0.0, 0.2, 0.17); olhos(p, 0.32, 0.07, 0.09, 0.036)
with k.peca("peixe_arraia") as p:
    p.placa("p_arraia", [(0.34, 0), (0.08, 0.42), (-0.1, 0.36), (-0.28, 0), (-0.1, -0.36), (0.08, -0.42)], 0.05, rot=(90, 0, 0)); p.placa("p_arraia3", [(0.24, 0), (0.05, 0.27), (-0.18, 0), (0.05, -0.27)], 0.07, rot=(90, 0, 0)); p.placa("p_arraia2", [(0.15, 0), (0.03, 0.14), (-0.1, 0), (0.03, -0.14)], 0.09, rot=(90, 0, 0))
    olhos(p, 0.22, 0.04, 0.07, 0.034); ant = (-0.26, 0, 0)
    for i in range(1, 6):
        q = (-0.26 - i * 0.1, 0.05 * sin(i * 1.7), 0.02 * cos(i)); p.capsula("corda", ant, q, 0.009, seg=4); p.placa(("p_arraia", "p_arraia3", "flor")[i % 3], [(0, 0.055), (0.04, 0), (0, -0.055), (-0.04, 0)], 0.012, pos=q, rot=(90, 0, 0)); ant = q
with k.peca("peixe_lua") as p:
    A = [(cos(a) * 0.36, sin(a) * 0.36) for a in [-2.2 + j * 4.4 / 9 for j in range(10)]]; B = [(cos(a) * 0.27 - 0.13, sin(a) * 0.29) for a in [1.95 - j * 3.9 / 7 for j in range(8)]]; p.placa("p_lua", A + B, 0.16, pos=(-0.02, 0, 0)); p.placa("p_lua2", [(x * 0.86 + 0.02, z * 0.86) for x, z in A + B], 0.18, pos=(-0.01, 0, 0)); cauda(p, "p_lua3", -0.2, "v", 0.12); dorsal(p, "p_lua3", 0.02, 0.2, 0.3, 0.16, "ponta"); p.placa("p_lua3", [(0.0, 0.0), (0.16, 0.02), (0.05, -0.16)], 0.02, pos=(0.02, 0, -0.31)); olhos(p, 0.24, 0.08, 0.09, 0.036)
    for x, z in ((0.12, -0.18), (0.26, -0.08), (0.1, 0.22)):
        for s in (-1, 1):
            p.esfera("p_lua3", (x, s * 0.09, z), (0.03, 0.012, 0.03), seg=6)
    p.placa("brilho", [(0, 0.07), (0.02, 0.02), (0.07, 0), (0.02, -0.02), (0, -0.07), (-0.02, -0.02), (-0.07, 0), (-0.02, 0.02)], 0.02, pos=(-0.18, 0, 0.2))
peixe("jurandir", 0.2, 0.17, GORDO, "leque", 0.2, ("espinho", -0.24, 0.24, 0.12), r=0.042, extra=lambda p, m, b, f: (bigode(p, f, 0.48, -0.02, 2, 0.3), [p.esfera("musgo", (x, y, z), (0.07, 0.05, 0.025), seg=6) for x, y, z in ((0.05, 0.06, 0.18), (-0.16, -0.05, 0.13), (0.24, -0.06, 0.16))], [p.capsula("ferro2", (0.44 + i * 0.03, s * 0.07, -0.05), (0.47 + i * 0.03, s * 0.12, -0.1), 0.007, seg=4) for i in range(2) for s in (-1, 1)], [p.caixa("p_jurandir2", (0.37, s * 0.12, 0.115), (0.11, 0.05, 0.03), rot=(0, -14, 0), bisel=0.008) for s in (-1, 1)], p.cone("pano2", (0.2, 0, 0.29), 0.13, 0.13, 0.02, seg=10), p.cone("pano2", (0.2, 0, 0.34), 0.075, 0.06, 0.09, seg=10), p.cone("pano", (0.2, 0, 0.315), 0.08, 0.077, 0.025, seg=10)))

# ================================================================== tralha
with k.peca("tralha_bota") as p:
    p.torno("couro", [(0.09, 0.02), (0.1, 0.12), (0.095, 0.36), (0.11, 0.38)], seg=8); p.caixa("couro", (0.1, 0, 0.05), (0.26, 0.16, 0.12), bisel=0.04); p.caixa("preto", (0.07, 0, -0.02), (0.34, 0.17, 0.035), bisel=0.01); p.torno("couro2", [(0.115, 0.34), (0.125, 0.36), (0.115, 0.4)], seg=8); p.capsula("musgo", (-0.05, 0.08, 0.36), (-0.09, 0.11, 0.16), 0.018, 0.008, seg=5); p.esfera("preto", (0.23, 0, 0.09), (0.03, 0.05, 0.025), seg=6)
with k.peca("tralha_lata") as p:
    p.torno("lata", [(0.1, 0), (0.115, 0.01), (0.105, 0.03), (0.09, 0.12), (0.112, 0.24), (0.115, 0.26), (0.1, 0.27)], seg=10); p.torno("lata2", [(0.108, 0.05), (0.096, 0.12), (0.11, 0.2)], seg=10); p.cone("lata", (0.09, 0, 0.32), 0.1, 0.1, 0.012, rot=(0, 62, 0), seg=10)
with k.peca("tralha_galho") as p:
    p.capsula("madeira2", (-0.3, 0, 0), (0.05, 0, 0.05), 0.045, 0.035, seg=6); p.capsula("madeira2", (0.05, 0, 0.05), (0.34, 0.03, 0.0), 0.035, 0.014, seg=6); p.capsula("madeira2", (0.0, 0, 0.05), (0.12, -0.02, 0.24), 0.024, 0.01, seg=5); p.capsula("musgo", (-0.15, 0, 0.0), (-0.17, 0.02, -0.14), 0.02, 0.008, seg=5); p.placa("verde", [(0, 0), (0.06, 0.05), (0.13, 0), (0.06, -0.04)], 0.01, pos=(0.13, -0.02, 0.24))
with k.peca("tralha_garrafa") as p:
    p.torno("vidro", [(0.08, 0), (0.095, 0.03), (0.095, 0.2), (0.04, 0.28), (0.035, 0.37), (0.045, 0.38)], seg=8); p.cone("rolha", (0, 0, 0.4), 0.034, 0.04, 0.06, seg=7); p.cone("latao", (0, 0, 0.06), 0.099, 0.099, 0.05, seg=8)
with k.peca("tralha_chinelo") as p:
    S = [(-0.2, 0.05), (-0.16, 0.08), (0.02, 0.065), (0.14, 0.09), (0.21, 0.05), (0.21, -0.03), (0.12, -0.075), (0.0, -0.05), (-0.16, -0.07), (-0.2, -0.04)]; p.placa("chinelo", S, 0.045, rot=(90, 0, 0)); p.placa("chinelo2", [(x * 0.93, z * 0.9) for x, z in S], 0.05, rot=(90, 0, 0)); p.capsula("chinelo", (0.13, 0, 0.03), (0.03, 0.07, 0.03), 0.014, seg=5); p.capsula("chinelo", (0.13, 0, 0.03), (0.03, -0.06, 0.03), 0.014, seg=5)

# ================================================================== varas (cabo na mao, ponta para cima) e boia
def vara(n, cabo, corpo_, fio, carretel, alto=1.75, extra=nada):
    with k.peca(f"ferr_vara{n}") as p:
        p.capsula(cabo, (0, 0, -0.26), (0, 0, 0.14), 0.027, 0.023, seg=7); p.capsula(corpo_, (0, 0, 0.12), (0, 0, alto * 0.62), 0.019, 0.013, seg=6); p.capsula(corpo_, (0, 0, alto * 0.62), (0, 0, alto), 0.012, 0.006, seg=5)
        for z in (0.45, 0.85, 1.25, 1.6, alto):
            p.torno(fio, [(0.018, -0.005), (0.018, 0.005), (0.011, 0.005), (0.011, -0.005), (0.018, -0.005)], seg=6, pos=(0, 0.022, min(z, alto)), rot=(0, 0, 0))
        if carretel:
            p.cone(carretel, (0, 0.06, 0.2), 0.05, 0.05, 0.06, rot=DEITA, seg=9); p.cone("corda", (0, 0.06, 0.2), 0.036, 0.036, 0.066, rot=DEITA, seg=9); p.capsula(fio, (0.04, 0.06, 0.2), (0.075, 0.1, 0.2), 0.008, seg=4)
        extra(p)


vara(1, "bambu2", "bambu", "corda", None, extra=lambda p: [p.torno("bambu2", [(0.02 - z * 0.004, z - 0.01), (0.026 - z * 0.005, z), (0.02 - z * 0.004, z + 0.01)], seg=6) for z in (0.3, 0.6, 0.9, 1.2, 1.5)])
vara(2, "ipe", "madeira", "latao", "madeira2", extra=lambda p: [p.placa("flor", [(cos(a) * r, sin(a) * r) for a, r in [(j * pi / 5, 0.035 if j % 2 == 0 else 0.017) for j in range(10)]], 0.012, pos=(x, -0.03, z)) for x, z in ((0.0, 0.1), (0.012, 0.32))])
vara(3, "couro", "ferro", "ferro2", "ferro2", extra=lambda p: (p.torno("brasa", [(0.022, 0.33), (0.027, 0.35), (0.022, 0.37)], seg=6), p.torno("couro2", [(0.03, -0.2), (0.032, -0.06), (0.03, 0.08)], seg=7)))
vara(4, "roxo", "roxo2", "latao", "latao", 1.85, extra=lambda p: (p.placa("brilho", [(cos(a) * r, sin(a) * r) for a, r in [(pi / 2 + j * pi / 5, 0.075 if j % 2 == 0 else 0.032) for j in range(10)]], 0.022, pos=(0, 0, 1.9)), [p.esfera("brilho", (0, 0, z), 0.02, seg=6) for z in (0.5, 0.95, 1.4)]))
with k.peca("boia") as p:
    p.esfera("boia2", (0, 0, -0.02), (0.085, 0.085, 0.08), seg=10, corte=lambda c: c.z > 0.005); p.esfera("boia", (0, 0, 0), (0.09, 0.09, 0.085), seg=10, corte=lambda c: c.z < 0); p.capsula("preto", (0, 0, 0.07), (0, 0, 0.17), 0.012, seg=5); p.capsula("boia2", (0, 0, -0.08), (0, 0, -0.14), 0.012, seg=5)

# ================================================================== pratos
def prato(p, z=0.0):
    p.torno("louca", [(0.12, 0), (0.2, 0.012), (0.3, 0.045), (0.31, 0.06), (0.29, 0.058), (0.18, 0.03), (0.01, 0.026)], seg=12, pos=(0, 0, z)); p.torno("louca2", [(0.27, 0.052), (0.3, 0.068), (0.318, 0.058), (0.27, 0.052)], seg=12, pos=(0, 0, z))


def tigela(p, cor="barro", liquido="molho", nivel=0.13):
    p.torno(cor, [(0.12, 0), (0.24, 0.05), (0.28, 0.15), (0.29, 0.17), (0.265, 0.165), (0.25, 0.12), (0.01, 0.1)], seg=12); p.cone(liquido, (0, 0, nivel), 0.255, 0.258, 0.02, seg=12)
    for s in (-1, 1):
        p.capsula(cor + "2" if cor == "barro" else cor, (s * 0.27, -0.05, 0.14), (s * 0.34, 0, 0.13), 0.022, seg=5); p.capsula(cor + "2" if cor == "barro" else cor, (s * 0.34, 0, 0.13), (s * 0.27, 0.05, 0.14), 0.022, seg=5)


def posta(p, mat, pos, r=0.08, e=0.045, rot=(0, 0, 0)):
    p.cone(mat, pos, r, r * 0.92, e, rot=rot, seg=9); p.cone("arroz", (pos[0], pos[1], pos[2] + e * 0.4), r * 0.62, r * 0.6, e * 0.4, rot=rot, seg=9)


def folhinha(p, x, y, z, a=0, mat="verde"):
    p.placa(mat, [(0, 0), (0.035, 0.03), (0.1, 0), (0.035, -0.03)], 0.012, pos=(x, y, z), rot=(90, 0, a))


def peixinho(p, mat, x, y, z, t=0.4, a=0, fin=None):
    c, s = cos(math.radians(a)), sin(math.radians(a)); p.esfera(mat, (x, y, z), (0.33 * t, 0.13 * t, 0.1 * t), rot=(0, 0, a), seg=8); p.placa(fin or mat, [(0.03 * t, 0.03 * t), (-0.24 * t, 0.2 * t), (-0.14 * t, 0), (-0.24 * t, -0.2 * t), (0.03 * t, -0.03 * t)], 0.03, pos=(x - c * 0.3 * t, y - s * 0.3 * t, z), rot=(90, 0, a)); p.esfera("preto", (x + c * 0.2 * t - s * 0.05 * t, y + s * 0.2 * t + c * 0.05 * t - 0.03 * t, z + 0.08 * t), 0.025 * t + 0.004, seg=5)


with k.peca("prato_frito") as p:
    prato(p); peixinho(p, "ouro", 0.0, 0.05, 0.08, 0.52, 12, "couro2"); peixinho(p, "ouro", 0.02, -0.09, 0.09, 0.48, -8, "couro2"); p.cone("limao", (0.2, 0.02, 0.07), 0.05, 0.05, 0.02, rot=(30, 0, 0), seg=9); folhinha(p, -0.2, -0.12, 0.06, 40)
with k.peca("prato_moqueca") as p:
    tigela(p); [posta(p, "p_robalo", (x, y, 0.155), 0.075) for x, y in ((0.1, 0.05), (-0.09, 0.07), (0.0, -0.1))]; [p.cone("tomate", (x, y, 0.15), 0.045, 0.045, 0.016, seg=8) for x, y in ((-0.16, -0.06), (0.17, -0.08))]; folhinha(p, 0.02, 0.02, 0.18, 30); folhinha(p, -0.04, 0.0, 0.18, 200, "verde2")
with k.peca("prato_pirao") as p:
    tigela(p, "barro", "pirao", 0.15); p.esfera("pirao", (0, 0, 0.15), (0.2, 0.2, 0.09), seg=10); p.capsula("madeira", (0.02, 0, 0.18), (0.06, 0.02, 0.52), 0.018, 0.014, seg=6); p.esfera("madeira", (0.065, 0.022, 0.54), (0.035, 0.03, 0.045), seg=6); [p.esfera("roxinho", (x, y, 0.21), (0.035, 0.035, 0.02), seg=7) for x, y in ((-0.1, 0.02), (0.05, -0.12), (0.12, 0.06))]
with k.peca("prato_sardinha") as p:
    p.caixa("ferro", (0, 0, 0.05), (0.6, 0.38, 0.03), bisel=0.01); [p.caixa("ferro2", (x, 0, 0.075), (0.018, 0.4, 0.016), bisel=0) for x in (-0.24, -0.12, 0, 0.12, 0.24)]; [p.esfera("brasa" if i % 2 else "carvao", (-0.2 + i * 0.1, 0.05 * (-1) ** i, 0.025), 0.045, seg=6) for i in range(5)]; [peixinho(p, "p_sardinha", 0, y, 0.115, 0.5, 0, "carvao") for y in (-0.11, 0.0, 0.11)]
with k.peca("prato_ligado") as p:
    prato(p); ant = (-0.2, -0.04, 0.07)
    for i in range(1, 9):
        q = (-0.2 + i * 0.05, 0.08 * sin(i * 1.1), 0.075); p.capsula("p_poraque", ant, q, 0.036, seg=6); ant = q
    p.esfera("p_poraque2", (0.22, 0.05, 0.08), (0.05, 0.04, 0.035), seg=7); [p.placa("raio", [(0, 0.12), (0.06, 0.12), (0.03, 0.03), (0.08, 0.03), (-0.02, -0.12), (0.01, -0.02), (-0.04, -0.02)], 0.02, pos=(x, 0, z), rot=(0, r, 0)) for x, z, r in ((-0.1, 0.26, -12), (0.1, 0.3, 14))]
with k.peca("prato_bacalhoada") as p:
    p.caixa("barro", (0, 0, 0.06), (0.62, 0.42, 0.12), bisel=0.03, topo=(1.06, 1.08)); p.caixa("molho2", (0, 0, 0.12), (0.57, 0.38, 0.02), bisel=0); [posta(p, "p_bacalhau", (x, y, 0.14), 0.07) for x, y in ((-0.17, 0.07), (0.02, -0.06), (0.18, 0.06))]; [p.esfera("casca", (x, y, 0.14), (0.05, 0.04, 0.035), seg=7) for x, y in ((-0.05, 0.1), (-0.16, -0.1), (0.19, -0.1))]; [p.esfera("preto", (x, y, 0.15), 0.018, seg=6) for x, y in ((-0.24, 0.0), (0.08, 0.1), (0.1, -0.13))]; folhinha(p, 0.0, 0.02, 0.17, 60)
with k.peca("prato_salmao") as p:
    prato(p); p.pedra("neve", (0, 0, 0.05), (0.2, 0.17, 0.07), div=2); [p.caixa("p_salmao", (-0.1 + i * 0.09, -0.02 + 0.03 * (i % 2), 0.12), (0.085, 0.16, 0.03), rot=(18, 0, 14), bisel=0.01) for i in range(3)]; [p.caixa("neve", (-0.1 + i * 0.09, -0.05 + 0.03 * (i % 2), 0.134), (0.088, 0.018, 0.02), rot=(18, 0, 14), bisel=0) for i in range(3)]; folhinha(p, 0.12, 0.08, 0.12, 20); p.esfera("p_truta", (-0.17, -0.08, 0.09), 0.03, seg=6)
with k.peca("prato_recheado") as p:
    prato(p); peixinho(p, "p_tucunare", 0, 0, 0.1, 0.74, 0, "p_tucunare3"); [p.esfera("roxinho", (-0.1 + i * 0.07, -0.07, 0.12 + 0.012 * (i % 2)), (0.036, 0.034, 0.03), seg=7) for i in range(4)]; [folhinha(p, x, y, 0.065, a) for x, y, a in ((-0.22, 0.12, 60), (0.18, 0.14, 120), (0.2, -0.13, 210))]
with k.peca("prato_troco") as p:
    prato(p); peixinho(p, "p_garoupa", 0, 0.03, 0.1, 0.7, 6, "p_garoupa3"); [p.cone("latao", (x, y, 0.06 + i * 0.012), 0.042, 0.042, 0.014, seg=9) for i, (x, y) in enumerate(((0.16, -0.13), (0.165, -0.125), (0.155, -0.13), (-0.14, -0.15), (-0.135, -0.145)))]; folhinha(p, -0.05, -0.16, 0.06, 10, "verde")
with k.peca("prato_luar") as p:
    prato(p); p.cone("preto", (0, 0, 0.055), 0.19, 0.17, 0.04, seg=11); [p.torno("p_lula", [(0.055, -0.014), (0.055, 0.014), (0.03, 0.014), (0.03, -0.014), (0.055, -0.014)], seg=8, pos=(cos(a) * 0.1, sin(a) * 0.1, 0.095), rot=(14, 10 * i, 0)) for i, a in enumerate((0.3, 1.6, 2.8, 4.1, 5.3))]; p.placa("brilho", [(cos(a) * 0.06, sin(a) * 0.06) for a in [-1.9 + j * 3.8 / 6 for j in range(7)]] + [(cos(a) * 0.045 - 0.022, sin(a) * 0.047) for a in [1.7 - j * 3.4 / 5 for j in range(6)]], 0.02, pos=(0.02, 0, 0.17))
with k.peca("prato_casaca") as p:
    prato(p); p.esfera("arroz", (0, 0, 0.08), (0.21, 0.19, 0.08), seg=10); [p.caixa("p_pirarucu", (x, y, 0.15), (0.1, 0.07, 0.04), rot=(6, 8, r), bisel=0.012) for x, y, r in ((-0.07, 0.03, 20), (0.07, 0.05, -14), (0.0, -0.07, 4))]; [p.placa("preto", [(0, 0), (s * 0.07, 0.035), (s * 0.07, -0.035)], 0.02, pos=(0, -0.2, 0.11)) for s in (-1, 1)]; p.esfera("tomate", (0, -0.21, 0.11), 0.018, seg=6); p.cone("preto", (0, 0.02, 0.19), 0.075, 0.075, 0.014, seg=9); p.cone("preto", (0, 0.02, 0.235), 0.048, 0.05, 0.08, seg=9); p.cone("tomate", (0, 0.02, 0.205), 0.051, 0.051, 0.018, seg=9)
with k.peca("prato_brasa") as p:
    tigela(p, "barro", "tomate"); peixinho(p, "p_piranha", 0.0, 0.02, 0.17, 0.4, 20, "p_piranha3"); [p.cone("brasa" if i % 2 else "molho2", (cos(a) * 0.15, sin(a) * 0.15, 0.2), 0.035, 0, 0.13, seg=5) for i, a in enumerate((0.9, 2.3, 3.6, 4.7, 5.8))]
with k.peca("prato_nuvem") as p:
    p.torno("louca2", [(0.11, 0), (0.12, 0.015), (0.03, 0.03), (0.026, 0.12), (0.12, 0.17), (0.19, 0.24), (0.175, 0.24), (0.1, 0.18), (0.01, 0.16)], seg=11); [p.esfera("nuv" if i % 3 else "nuv2", (x, y, z), r, seg=8) for i, (x, y, z, r) in enumerate(((-0.08, 0.02, 0.27, 0.1), (0.07, 0.04, 0.28, 0.11), (0.0, -0.06, 0.29, 0.1), (0.0, 0.02, 0.38, 0.09), (0.03, 0.0, 0.46, 0.055)))]; p.esfera("tomate", (0.03, 0, 0.53), 0.034, seg=7)
with k.peca("prato_peixada") as p:
    p.torno("ferro", [(0.24, 0), (0.33, 0.06), (0.36, 0.22), (0.38, 0.25), (0.345, 0.245), (0.32, 0.16), (0.01, 0.14)], seg=12); p.cone("molho", (0, 0, 0.2), 0.335, 0.34, 0.02, seg=12); [p.torno("ferro2", [(0.05, -0.012), (0.05, 0.012), (0.03, 0.012), (0.03, -0.012), (0.05, -0.012)], seg=7, pos=(s * 0.4, 0, 0.2), rot=(90, 0, 0)) for s in (-1, 1)]; peixinho(p, "p_carpa", -0.08, 0.12, 0.24, 0.42, 24, "p_carpa3"); peixinho(p, "p_truta", 0.1, -0.02, 0.25, 0.42, -30, "p_truta3"); posta(p, "p_salmao", (-0.12, -0.12, 0.23), 0.075); p.cone("tomate", (0.16, 0.17, 0.215), 0.05, 0.05, 0.018, seg=8); p.cone("limao", (0.08, -0.2, 0.22), 0.05, 0.05, 0.018, seg=8); folhinha(p, 0.0, 0.03, 0.26, 70); folhinha(p, -0.2, 0.02, 0.23, 140, "verde2")

# ================================================================== o canto do Seu Lorota: banco, balde, guarda-sol e a placa das medidas
with k.peca("pesqueiro") as p:
    p.cone("madeira", (0, 0, 0.36), 0.24, 0.23, 0.07, seg=9); [p.capsula("madeira2", (cos(a) * 0.15, sin(a) * 0.15, 0.34), (cos(a) * 0.23, sin(a) * 0.23, 0), 0.03, seg=5) for a in (0.5, 2.6, 4.7)]
    p.torno("ferro2", [(0.15, 0), (0.21, 0.32), (0.225, 0.33), (0.2, 0.33), (0.14, 0.03)], seg=10, pos=(0.7, 0.2, 0)); p.cone("agua", (0.7, 0.2, 0.27), 0.19, 0.195, 0.02, seg=10); p.placa("p_lambari3", [(0.0, 0.0), (-0.09, 0.13), (0, 0.08), (0.09, 0.13)], 0.03, pos=(0.7, 0.2, 0.27)); p.capsula("ferro", (0.48, 0.2, 0.33), (0.7, 0.2, 0.5), 0.012, seg=4); p.capsula("ferro", (0.7, 0.2, 0.5), (0.92, 0.2, 0.33), 0.012, seg=4)
    p.capsula("madeira2", (-0.75, 0.35, 0), (-0.6, 0.3, 2.35), 0.035, seg=6)
    for i in range(8):
        a, b = 2 * pi * i / 8, 2 * pi * (i + 1) / 8; p.casco("pano" if i % 2 else "pano2", [(-0.6, 0.3, 2.42), (-0.6, 0.3, 2.34), (-0.6 + cos(a) * 1.25, 0.3 + sin(a) * 1.25, 1.93), (-0.6 + cos(b) * 1.25, 0.3 + sin(b) * 1.25, 1.93), (-0.6 + cos(a) * 1.25, 0.3 + sin(a) * 1.25, 1.9), (-0.6 + cos(b) * 1.25, 0.3 + sin(b) * 1.25, 1.9)])
    p.capsula("madeira2", (1.45, 0.55, 0), (1.45, 0.55, 1.65), 0.04, seg=6); p.caixa("madeira", (1.45, 0.52, 1.25), (1.35, 0.06, 0.72), bisel=0.02); p.caixa("lousa", (1.45, 0.485, 1.25), (1.22, 0.02, 0.6), bisel=0)
    for i, (z, l) in enumerate(((1.45, 0.24), (1.27, 0.54), (1.05, 1.02))):  # o mesmo peixe, tres vezes contado
        p.placa("giz", [(l * 0.5, 0), (l * 0.2, l * 0.13), (-l * 0.26, l * 0.05), (-l * 0.46, l * 0.14), (-l * 0.38, 0), (-l * 0.46, -l * 0.14), (-l * 0.26, -l * 0.05), (l * 0.2, -l * 0.13)], 0.014, pos=(1.45, 0.47, z)); p.esfera("lousa", (1.45 + l * 0.3, 0.46, z + l * 0.02), l * 0.03 + 0.006, seg=5)
    p.caixa("madeira2", (0.15, 0.75, 0.14), (0.5, 0.34, 0.28), bisel=0.02); p.caixa("latao", (0.15, 0.57, 0.16), (0.07, 0.02, 0.08), bisel=0.005)

with k.peca("movel_peixe_cantor") as p:  # o peixe da parede que canta quando alguem passa
    p.cone("madeira2", (0, 0, 0.04), 0.34, 0.3, 0.08, seg=9); p.capsula("madeira2", (0, 0.05, 0.06), (0, 0.05, 1.05), 0.05, seg=6); p.placa("madeira", [(cos(a) * 0.56, sin(a) * 0.34) for a in [j * pi / 7 for j in range(14)]], 0.07, pos=(0, 0.03, 1.32)); p.placa("madeira2", [(cos(a) * 0.48, sin(a) * 0.27) for a in [j * pi / 7 for j in range(14)]], 0.075, pos=(0, 0.02, 1.32)); p.caixa("latao", (0, -0.03, 1.06), (0.26, 0.02, 0.07), bisel=0.008)
    p.torno("p_tilapia3", [(0.02, -0.4), (0.05, -0.3), (0.13, -0.06), (0.15, 0.1), (0.12, 0.28), (0.07, 0.38)], seg=8, esc=(1, 0.62), pos=(0, -0.08, 1.34), rot=DEITA); p.torno("p_tilapia2", [(0.04, -0.3), (0.11, -0.06), (0.13, 0.1), (0.1, 0.28), (0.05, 0.37)], seg=8, esc=(0.8, 0.64), pos=(0, -0.085, 1.31), rot=DEITA); p.placa("p_lambari3", [(0, 0.03), (-0.17, 0.15), (-0.1, 0), (-0.17, -0.15), (0, -0.03)], 0.03, pos=(-0.38, -0.1, 1.36)); p.placa("p_lambari3", [(0.14, 0), (0.08, 0.1), (-0.08, 0.13), (-0.16, 0)], 0.03, pos=(0, -0.08, 1.47)); p.cone("tomate", (0.4, -0.1, 1.33), 0.045, 0.07, 0.05, rot=DEITA, seg=8)
    p.esfera("olho", (0.24, -0.17, 1.41), 0.045, seg=8); p.esfera("preto", (0.25, -0.205, 1.41), 0.026, seg=6); p.placa("brilho", [(0, 0), (0.02, 0.1), (0.07, 0.08), (0.06, 0.12), (0, 0.14), (-0.015, 0.02)], 0.02, pos=(0.5, -0.1, 1.5))

k.exportar(sys.argv[1])
