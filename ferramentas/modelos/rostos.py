"""Os rostos do jogo: seis guris e tres rostos genericos para personagens livres."""
import numpy as np

from cabecas import *  # noqa: F401,F403
from cabecas import cabelo_curto_maquina, couro_cabeludo, fios, linha_cabelo, penteado
from escultor import A, Escultura, elipse, linha, suave

sg = lambda x: np.where(x >= 0, 1.0, -1.0)
pilha = lambda *c: np.stack([np.broadcast_to(x, c[0].shape if hasattr(c[0], "shape") else c[1].shape) for x in c], 1)

# Medidas relativas a um rosto medio (1 = medio).
ROSTOS = {
    "guri1": dict(rosto=0.985, comp=-0.003, queixo=0.95, mandibula=0.98, nariz_l=1.0, nariz_c=1.05, nariz_ponta=1.02, labio=1.22, boca_l=0.98, olho_aberto=0.86, palpebra=0.35, sobrolho=1.1, orelha=1.02, pinta=[(0.030, -0.03, 0.03, 0.0016)]),
    "guri2": dict(rosto=1.045, comp=0.001, queixo=1.12, mandibula=1.03, bochecha=1.12, nariz_l=1.28, nariz_c=1.04, nariz_ponta=1.18, labio=1.02, boca_l=1.05, olho_aberto=1.02, palpebra=0.12, olho_l=1.03, orelha=0.98, pinta=[(0.052, -0.07, 0.148, 0.0014)]),
    "guri3": dict(rosto=0.985, comp=-0.006, queixo=1.12, mandibula=1.06, bochecha=0.95, nariz_l=0.98, nariz_c=1.16, nariz_ponta=0.98, nariz_curva=0.002, labio=0.88, boca_l=1.05, olho_aberto=0.80, palpebra=0.42, sobrolho=1.15, orelha=1.0),
    "guri4": dict(rosto=1.03, comp=0.0, queixo=1.0, mandibula=1.0, bochecha=1.08, nariz_l=1.10, nariz_c=1.02, nariz_ponta=1.08, labio=1.12, boca_l=0.90, olho_aberto=1.0, palpebra=0.15, orelha=1.0),
    "guri5": dict(rosto=0.965, comp=0.002, queixo=0.96, mandibula=0.96, bochecha=0.98, nariz_l=1.06, nariz_c=0.95, nariz_ponta=1.02, labio=1.02, boca_l=0.96, olho_aberto=1.12, palpebra=0.05, orelha=1.06, pinta=[(-0.038, -0.02, 0.045, 0.0015)]),
    "guri6": dict(rosto=1.0, comp=-0.004, queixo=1.08, mandibula=1.05, bochecha=1.0, nariz_l=1.0, nariz_c=1.02, nariz_ponta=1.0, labio=1.18, boca_l=1.0, olho_aberto=0.70, palpebra=0.40, sobrolho=1.05, orelha=0.98, pinta=[(-0.058, -0.06, 0.142, 0.0013)]),
    "medio": dict(),
    "fino": dict(rosto=0.95, comp=0.001, queixo=0.82, mandibula=0.90, bochecha=1.05, nariz_l=0.86, nariz_c=0.92, nariz_ponta=0.88, labio=1.28, boca_l=0.95, olho_aberto=1.18, olho_l=1.08, sobrolho=0.72, orelha=0.92),
    "largo": dict(rosto=1.07, comp=-0.003, queixo=1.3, mandibula=1.08, bochecha=1.15, nariz_l=1.3, nariz_c=1.05, nariz_ponta=1.2, labio=1.1, boca_l=1.12, olho_aberto=0.92, sobrolho=1.25, orelha=1.1),
}
# grossura, altura, arco, quanto fecha no meio, inclinacao
SOBRANCELHAS = {"guri1": (1.15, -0.0022, 0.45, 0.001, 0.0), "guri2": (1.55, 0.0008, 1.0, 0.002, 0.0), "guri3": (1.15, -0.0024, 0.5, 0.0, 0.1), "guri4": (1.2, 0.0010, 1.15, 0.001, 0.2), "guri5": (1.05, 0.0004, 0.85, 0.0, 0.0), "guri6": (1.35, -0.0026, 0.55, 0.0, -0.15), "medio": (1.0, 0, 1, 0, 0), "fino": (0.7, 0.0015, 1.3, 0, 0), "largo": (1.4, -0.001, 0.6, 0.001, -0.2)}


# ------------------------------------------------------------------ cabelos proprios
def cabelo_guri2(nome, f):
    """Preto, medio, jogado para tras e para o alto, com volume dos lados."""
    dentro = lambda x, y, z: linha_cabelo(x, y, z, 0.262, 0.010, lado=0.150, nuca=0.075)
    def d(p, t):
        x, y, z = p.T
        topo = suave(0.225, 0.27, z)
        return pilha(x * 3 * (1 - topo) + 0.25 + sg(x) * 0.1, 0.55 + topo * 0.6, topo * 0.5 * (1 - t) - (1 - topo) * (0.30 + 0.5 * suave(0.02, 0.07, y)))
    def comp(p):
        return 0.050 + 0.045 * suave(0.23, 0.28, p[:, 2]) * suave(0.03, -0.08, p[:, 1])
    def franja(e):
        r = couro_cabeludo(60, lambda x, y, z: dentro(x, y, z) & (y < -0.045) & (z > 0.25), 9)
        fios(e, f, r, lambda p, t: pilha(0.35 + p[:, 0] * 4, 1.0, 1.0 - 1.6 * t), 0.088, 0.0078, 0.25, 6, 0.008, 0.017, 0.0, semente=9)
        r = A([(-0.030, -0.075, 0.262), (0.012, -0.08, 0.265), (0.045, -0.065, 0.255)])
        fios(e, f, r, lambda p, t: pilha(0.5 + p[:, 0] * 5, -0.2, -1.0 + 0.0 * p[:, 0]), 0.035, 0.0016, 0.6, 5, 0.004, 0.004, semente=3, lados=3)
    penteado(nome, f, dentro, d, comp, 230, 0.0074, 0.006, 0.013, camada2=franja)


def cabelo_guri3(nome, f):
    """Castanho claro, franja cheia jogada de lado."""
    dentro = lambda x, y, z: linha_cabelo(x, y, z, 0.250, 0.004, lado=0.150, nuca=0.082)
    def d(p, t):
        x, y, z = p.T
        topo = suave(0.215, 0.265, z)
        frente = suave(0.045, -0.02, y)
        return pilha(topo * (0.95 * frente + 0.2) + (1 - topo) * x * 2, topo * (-0.75 * frente * (1 - 0.5 * t)) + (1 - topo) * 0.30, -0.15 * topo - (1 - topo) * 0.95 - t * 0.35)
    def comp(p):
        return 0.045 + 0.045 * suave(0.23, 0.28, p[:, 2]) * suave(0.08, -0.02, p[:, 1])
    def franja(e):
        r = couro_cabeludo(64, lambda x, y, z: dentro(x, y, z) & (y < -0.02) & (z > 0.262), 5)
        fios(e, f, r, lambda p, t: pilha(np.full(len(p), 0.95), -0.75 + 1.0 * t, 0.25 - 1.15 * t), 0.078, 0.0072, 0.25, 6, 0.008, 0.012, 0.1, semente=12)
    penteado(nome, f, dentro, d, comp, 230, 0.0070, 0.006, 0.010, camada2=franja)


def cabelo_guri4(nome, f):
    """Castanho escuro ondulado, franja baguncada e nuca comprida."""
    dentro = lambda x, y, z: linha_cabelo(x, y, z, 0.258, 0.0, lado=0.140, nuca=0.055)
    def d(p, t):
        x, y, z = p.T
        topo = suave(0.215, 0.27, z)
        frente = suave(0.03, -0.04, y)
        onda = np.sin(z * 210 + x * 90 + y * 60)
        return pilha(x * 5 + 0.35 * onda + topo * 0.25, topo * (-0.9 * frente + 0.35 * (1 - frente)) + (1 - topo) * (0.45 + 0.2 * onda), -0.35 * topo - (1 - topo) * 1.0 - 0.55 * t)
    def comp(p):
        return 0.055 + 0.040 * suave(0.23, 0.28, p[:, 2]) + 0.035 * suave(0.05, 0.09, p[:, 1]) * suave(0.17, 0.10, p[:, 2])
    def franja(e):
        r = couro_cabeludo(64, lambda x, y, z: dentro(x, y, z) & (y < 0.0) & (z > 0.268), 5)
        fios(e, f, r, lambda p, t: pilha(p[:, 0] * 9 + 0.35 * np.sin(p[:, 2] * 260 + p[:, 0] * 200), -0.8 + 0.6 * t, 0.1 - 1.2 * t), 0.094, 0.0068, 0.28, 7, 0.009, 0.013, 0.1, semente=21)
    penteado(nome, f, dentro, d, comp, 230, 0.0070, 0.0085, 0.013, passos=6, lados_=0.45, camada2=franja)


def cabelo_guri6(nome, f):
    """Castanho, repartido no meio, alto e jogado para os lados e para tras."""
    dentro = lambda x, y, z: linha_cabelo(x, y, z, 0.262, 0.004, lado=0.150, nuca=0.078)
    def d(p, t):
        x, y, z = p.T
        topo = suave(0.215, 0.27, z)
        return pilha(sg(x) * (0.75 * topo) + x * 2, 0.45 + 0.35 * topo, topo * (0.55 - 1.0 * t) - (1 - topo) * 0.85)
    def comp(p):
        return 0.052 + 0.045 * suave(0.23, 0.28, p[:, 2]) * suave(0.05, -0.06, p[:, 1])
    def franja(e):
        r = couro_cabeludo(60, lambda x, y, z: dentro(x, y, z) & (y < -0.035) & (z > 0.255), 5)
        fios(e, f, r, lambda p, t: pilha(sg(p[:, 0]) * (0.55 + 0.75 * t), 0.35 + 0.45 * t, 1.25 - 2.3 * t), 0.108, 0.0078, 0.25, 7, 0.009, 0.024, 0.05, semente=17)
    penteado(nome, f, dentro, d, comp, 230, 0.0074, 0.007, 0.013, camada2=franja)


CABELOS_PROPRIOS = {
    "guri1": lambda n, f: cabelo_curto_maquina(n, f, recuo=0.013, frente=0.258, esp=0.0040),
    "guri2": cabelo_guri2, "guri3": cabelo_guri3, "guri4": cabelo_guri4,
    "guri5": lambda n, f: cabelo_curto_maquina(n, f, recuo=0.007, frente=0.256, esp=0.0026),
    "guri6": cabelo_guri6,
}


def barba_guri(nome, quem, f, info):
    e = Escultura(nome)
    if quem == "guri1":
        bigode(e, f, info, 0.98, 1.0, 1.0, 0.0, cheio=1.15)
    if quem == "guri2":
        bigode(e, f, info, 1.16, 1.15, 1.25, -0.25, cheio=1.3)
    if quem == "guri3":
        bigode(e, f, info, 1.0, 0.62, 0.72, 0.0, cheio=0.75)
    if quem == "guri4":
        bigode(e, f, info, 1.0, 1.0, 1.0, 0.05, cheio=1.1)
    if quem == "guri5":
        bigode(e, f, info, 1.02, 0.85, 0.9, 0.0, cheio=0.95)
    if e.v:
        e.finalizar()


def oculos(nome, info, forma="redondo", na_testa=False, f=None, lente="lente"):
    """Armacao com lentes finas. Na testa, sobe e inclina por cima do cabelo."""
    from escultor import caixa, corta, espelho, junta, linha as L, rot, tira
    e = Escultura(nome)
    ox, oy, oz = info["ox"] + 0.0005, info["oy"] - 0.030, info["oz"] - 0.0015
    rx, rz = {"redondo": (0.0245, 0.0225), "quadrado": (0.0255, 0.0185), "escuros": (0.0265, 0.0195), "gatinho": (0.0265, 0.0175)}[forma]
    exp = {"redondo": 2.2, "quadrado": 4.0, "escuros": 3.4, "gatinho": 2.6}[forma]
    a = np.linspace(0, 2 * np.pi, 29)
    cx = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** (2 / exp) * rx + ox
    cz = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** (2 / exp) * rz + oz + (0.0035 * suave(0.0, rx, cx - ox) if forma == "gatinho" else 0)
    curva = lambda x: oy + 2.4 * np.maximum(np.abs(x) - 0.02, 0) ** 2 * 1.6
    pts = np.stack([cx, curva(cx), cz], 1)
    partes = []
    esp_ = 0.0019 if forma != "escuros" else 0.0024
    v, t, n, _ = tubo(pts, [esp_] * 29, [0.0016] * 29, [(0, -1, 0)] * 29, 6)
    partes.append(("armacao", v, t, n, True))
    ponte = [(-ox + rx - 0.001, oy, oz + 0.005), (-0.004, oy - 0.002, oz + 0.0085), (0.004, oy - 0.002, oz + 0.0085), (ox - rx + 0.001, oy, oz + 0.005)]
    v, t, n, _ = tubo(ponte, [0.0017] * 4, [0.0015] * 4, [(0, -1, 0)] * 4, 6)
    partes.append(("armacao", v, t, n, False))
    haste = [(ox + rx, curva(ox + rx), oz + 0.008), (0.083, -0.060, oz + 0.009), (0.0945, -0.01, oz + 0.004), (0.0965, 0.018, oz + 0.0005), (0.0950, 0.034, oz - 0.016)]
    v, t, n, _ = tubo(haste, [0.0024, 0.0022, 0.0018, 0.0016, 0.0014], [0.0012] * 5, [(1, 0, 0)] * 5, 6)
    partes.append(("armacao", v, t, n, True))
    m = 28
    vs = np.concatenate([[[ox, curva(np.array([ox]))[0], oz]], pts[:m]]); ts = np.array([(0, 1 + (i + 1) % m, 1 + i) for i in range(m)])
    partes.append((lente, A(vs), np.concatenate([ts, ts[:, ::-1]]), np.tile(A((0, -1, 0)), (len(vs), 1)), True))
    if na_testa:
        g = rot(-58, 0, 0).T
        c0 = A((0, 0.018, 0.180))
        for i, (mat, v, t, n, s) in enumerate(partes):
            q = (v - c0) @ g * A((1.06, 1, 1)) + c0 + A((0, 0.012, 0.012))
            partes[i] = (mat, q.astype(np.float32), t, (n @ g).astype(np.float32), s)
    for mat, v, t, n, s in partes:
        e.malha(mat, v, t, n, esp=s)
    e.finalizar()


def aro(e, centro, r, esp=0.0009, giro=(1, 0, 0), mat="metal"):
    a = np.linspace(0, 2 * np.pi, 15)
    pts = np.stack([np.full(15, centro[0]), centro[1] + np.cos(a) * r, centro[2] + np.sin(a) * r], 1)
    v, t, n, _ = tubo(pts, [esp] * 15, [esp] * 15, [(1, 0, 0)] * 15, 5)
    e.malha(mat, v, t, n)


def brincos(nome, f, lado, tipo):
    e = Escultura(nome)
    if tipo == "argolas":
        aro(e, (lado * 0.0945, 0.006, 0.1385), 0.0062, 0.0011)
        aro(e, (lado * 0.0960, 0.012, 0.1455), 0.0052, 0.0010)
    else:
        c = (lado * 0.0975, 0.007, 0.1455)
        e.campo("metal", elipse(c, 0.0032), A(c) - 0.005, A(c) + 0.005, 0.0009, 60)
    e.finalizar()
