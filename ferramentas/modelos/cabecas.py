"""Cabecas: rostos esculpidos, olhos, sobrancelhas, cabelos e barbas."""
import math

import numpy as np

from escultor import A, Escultura, capsula, caixa, corta, elipse, espelho, infla, junta, linha, malhar, normal, oclusao, plano, rot, ruido, suave, tira, tubo

CRANIO_C, CRANIO_R = A((0, 0.018, 0.212)), A((0.087, 0.112, 0.104))
OLHO = (0.0325, -0.0825, 0.183)

PADRAO = dict(rosto=1.0, comp=0.0, queixo=1.0, queixo_z=0.0, mandibula=1.0, bochecha=1.0, nariz_l=1.0, nariz_c=1.0, nariz_ponta=1.0, nariz_curva=0.0, labio=1.0, boca_l=1.0,
              olho_aberto=1.0, olho_l=1.0, olho_dx=0.0, palpebra=0.0, sobrolho=1.0, orelha=1.0, testa=1.0, pinta=None, sorriso=0.0)


def cabeca(g):
    """Campo da cabeca a partir das medidas `g`, e os pedacos usados na pintura."""
    g = {**PADRAO, **g}
    w, dz = g["rosto"], g["comp"]
    ox, oy, oz = OLHO[0] + g["olho_dx"], OLHO[1], OLHO[2]
    zb = 0.1135 + dz * 0.75                       # altura da boca
    zq = 0.071 + dz * 1.35 + g["queixo_z"]        # altura do queixo
    m = g["mandibula"]
    massa = junta(
        elipse(CRANIO_C, CRANIO_R * A((0.97 + 0.03 * w, 1, g["testa"]))),
        espelho(junta(
            elipse((0, -0.034, 0.165), (0.0735 * w, 0.066, 0.084)),
            elipse((0.012, -0.040, zb + 0.004), (0.050 * w, 0.056, 0.040)),
            elipse((0, -0.079, zq + 0.012), (0.0225 * g["queixo"], 0.0195, 0.0195)),
            capsula((0.060 * w * m, 0.004, 0.122 + dz * 0.5), (0.018 * g["queixo"], -0.074, zq + 0.010), 0.017, 0.013),
            capsula((0.0665 * w, 0.0, 0.17), (0.060 * w * m, 0.004, 0.122 + dz * 0.5), 0.02, 0.018),
            elipse((0.0505 * w, -0.066, 0.156), (0.021 * g["bochecha"], 0.02, 0.017)),
            elipse((0.034 * w, -0.077, 0.130 + dz * 0.4), (0.018 * g["bochecha"], 0.014, 0.018)), k=0.03)),
        k=0.035)
    massa = junta(massa, espelho(capsula((0.010, -0.0925, 0.2045), (0.052, -0.076, 0.2075), 0.0085 * g["sobrolho"], 0.0075)), k=0.018)
    massa = tira(massa, espelho(elipse((ox, oy - 0.0245, oz - 0.001), (0.0215, 0.016, 0.0125))), k=0.022)
    # nariz
    nl, nc, np_ = g["nariz_l"], g["nariz_c"], g["nariz_ponta"]
    zp, yp = 0.1475 - 0.004 * (nc - 1) * 10 * 0.35, -0.1215 - 0.012 * (nc - 1)
    nariz = junta(
        capsula((0, -0.0945, 0.199), (0, -0.108 - g["nariz_curva"], 0.170), 0.0062 * (0.6 + 0.4 * nl), 0.0072 * (0.6 + 0.4 * nl)),
        capsula((0, -0.108 - g["nariz_curva"], 0.170), (0, yp, zp + 0.003), 0.0072 * (0.6 + 0.4 * nl), 0.0092 * np_),
        elipse((0, yp + 0.0005, zp), (0.0112 * np_, 0.0098 * np_, 0.0092 * np_)),
        espelho(elipse((0.0122 * nl, yp + 0.0165, zp - 0.0055), (0.0076 * nl, 0.0108, 0.0074))), k=0.0095)
    massa = junta(massa, nariz, k=0.011)
    massa = tira(massa, espelho(elipse((0.0068 * nl, yp + 0.0135, zp - 0.0125), (0.0036 * nl, 0.0055, 0.0045))), k=0.003)
    massa = tira(massa, capsula((0, -0.111, zp - 0.013), (0, -0.108, zb + 0.009), 0.0022), k=0.006)
    # boca
    b, s = g["boca_l"], g["sorriso"]
    canto = (0.0238 * b, -0.0855, zb + 0.0005 + s)
    cima = espelho(linha([(0, -0.1010, zb + 0.0038), (0.0060, -0.1018, zb + 0.0052), (0.0150 * b, -0.0965, zb + 0.0030 + s * 0.4), canto], [0.0044 * g["labio"], 0.0046 * g["labio"], 0.0036 * g["labio"], 0.0014], 0.003))
    baixo = espelho(linha([(0, -0.1000, zb - 0.0058), (0.0090, -0.0988, zb - 0.0052), (0.0170 * b, -0.0935, zb - 0.0028 + s * 0.4), canto], [0.0058 * g["labio"], 0.0056 * g["labio"], 0.0036 * g["labio"], 0.0012], 0.003))
    massa = junta(massa, cima, k=0.0055)
    massa = junta(massa, baixo, k=0.0060)
    fenda = espelho(linha([(0, -0.1065, zb - 0.0003), (0.010, -0.1045, zb + 0.0003), (0.0185 * b, -0.0975, zb + s * 0.45), (0.0245 * b, -0.0885, zb + 0.0004 + s)], [0.0015, 0.0014, 0.0013, 0.0009], 0.001))
    massa = tira(massa, fenda, k=0.0028)
    massa = tira(massa, elipse((0, -0.0985, zb - 0.0165), (0.013, 0.006, 0.0045)), k=0.009)
    # palpebras: casca em volta do olho, aberta em amendoa
    ab, lx = 0.0066 * g["olho_aberto"], 0.0142 * g["olho_l"]
    def abertura(p):
        x = (np.abs(p[:, 0]) - ox) / lx
        alto = oz + 0.0006 + x * 0.0008 + ab * np.sqrt(np.clip(1 - np.abs(x) ** 2.3, 0, 1)) * (1 - g["palpebra"] * suave(-0.2, 1.0, x))
        baixo_ = oz + 0.0004 + x * 0.0008 - ab * 0.80 * np.sqrt(np.clip(1 - np.abs(x) ** 2.0, 0, 1))
        d = np.maximum(p[:, 2] - alto, baixo_ - p[:, 2])
        return np.maximum(np.maximum(d, (np.abs(x) - 1) * lx), p[:, 1] + 0.07)
    casca = espelho(elipse((ox, oy, oz), 0.0172))
    massa = junta(massa, casca, k=0.006)
    massa = tira(massa, espelho(linha([(ox - 0.014, oy - 0.0145, oz + 0.0072), (ox, oy - 0.0168, oz + 0.0112 - 0.002 * g["palpebra"]), (ox + 0.0145, oy - 0.0100, oz + 0.0070)], 0.0009, 0.001)), k=0.0035)
    massa = tira(massa, lambda p: np.maximum(abertura(p), 0.0145 - np.linalg.norm(np.stack([np.abs(p[:, 0]) - ox, p[:, 1] - oy, p[:, 2] - oz], 1), axis=1)), k=0.0012)
    # orelhas
    e, g1 = g["orelha"], rot(0, 8, 14)
    oc = A((0.0905 * (0.97 + 0.03 * w), 0.016, 0.170))
    orelha = junta(elipse(oc, (0.0085, 0.0175 * e, 0.0285 * e), g1), elipse(oc + A((-0.003, -0.006, -0.022 * e)), (0.0075, 0.0095, 0.0110)), k=0.01)
    orelha = tira(orelha, elipse(oc + A((0.0085, -0.003, 0.002)), (0.0068, 0.0098 * e, 0.0175 * e), g1), k=0.004)
    orelha = junta(orelha, elipse(oc + A((0.002, 0.003, -0.002)), (0.004, 0.0060, 0.0120), g1), elipse(oc + A((0.001, -0.0135, -0.004)), (0.0045, 0.0035, 0.0065)), k=0.004)
    massa = junta(massa, espelho(orelha), k=0.008)
    # pescoco
    massa = junta(massa, capsula((0, 0.022, -0.045), (0, 0.014, 0.10), 0.0545, 0.050), espelho(capsula((0.012, -0.030, -0.03), (0.050, 0.018, 0.10), 0.0095, 0.010)), k=0.028)
    if g["mandibula"] > 0:
        massa = junta(massa, elipse((0, -0.036, 0.035), (0.0085, 0.0085, 0.011)), k=0.018)
    info = dict(g=g, cima=cima, baixo=baixo, zb=zb, zq=zq, ox=ox, oy=oy, oz=oz, yp=yp, zp=zp)
    return massa, info


def pintar(info):
    g, zb, zq = info["g"], info["zb"], info["zq"]
    def f(v, n):
        x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]
        labio = suave(0.0030, 0.0004, np.minimum(info["cima"](v), info["baixo"](v))) * suave(-0.080, -0.088, y)
        bochecha = np.exp(-(((x - 0.047) / 0.019) ** 2 + ((z - 0.150) / 0.017) ** 2)) * suave(-0.03, -0.06, y) * 0.34
        ponta = np.exp(-((x / 0.012) ** 2 + ((z - info["zp"]) / 0.010) ** 2)) * suave(-0.10, -0.112, y) * 0.30
        orelha = suave(0.088, 0.096, x) * 0.28
        olheira = np.exp(-(((x - info["ox"]) / 0.015) ** 2 + ((z - info["oz"] + 0.012) / 0.005) ** 2)) * suave(-0.05, -0.07, y) * 0.22
        rubor = np.clip(np.maximum.reduce([labio, bochecha, ponta, orelha, olheira]), 0, 1)
        # Sombra de barba: maxilar, queixo e buco, sem subir na maca do rosto nem nos labios.
        linha_b = 0.138 - 0.55 * np.clip(0.055 - x, 0, 0.055) + 0.35 * np.clip(y + 0.055, 0, 0.08)
        barba = suave(linha_b + 0.008, linha_b - 0.010, z) * suave(0.028, 0.050, z + np.clip(-y - 0.05, -0.02, 0.04) * 0.2) * suave(0.014, -0.010, y)
        buco = np.exp(-(((x - 0.010) / 0.021) ** 2) - ((z - (zb + 0.0125)) / 0.0068) ** 2) * suave(-0.08, -0.09, y)
        barba = np.clip(np.maximum(barba, buco) * (1 - labio), 0, 1)
        return dict(rubor=rubor, barba=barba)
    return f


def fazer_cabeca(nome, g, tris=4200):
    f, info = cabeca(g)
    e = Escultura(nome)
    e.campo("pele", f, (-0.115, -0.15, -0.035), (0.115, 0.145, 0.335), 0.0026, tris, 0.035, pintar(info))
    for x, y, z, r in info["g"]["pinta"] or []:
        v0 = A([[x, y, z]])
        for _ in range(6):
            v0 = v0 - f(v0)[:, None] * normal(f, v0)
        e.campo("pinta", elipse(v0[0], r), v0[0] - r * 2, v0[0] + r * 2, r / 4, 40)
    e.finalizar()
    # palpebra fechada, aparece no piscar
    e = Escultura(nome.replace("cabeca", "piscar"))
    c = (info["ox"], info["oy"], info["oz"])
    casca = corta(corta(elipse(c, 0.0171), lambda p: p[:, 1] + 0.088), lambda p: np.hypot((p[:, 0] - c[0]) / 0.0150, (p[:, 2] - c[2]) / 0.0085) * 0.0085 - 0.0085)
    e.campo("pele", casca, A(c) - 0.02, A(c) + 0.02, 0.0012, 160, 0.02, lambda v, n: dict(rubor=0.15), esp=True)
    e.finalizar()
    return f, info


def fazer_olhos(nome, info):
    """Globo branco, iris com borda escura, pupila, brilho e linha dos cilios."""
    e = Escultura(nome)
    ox, oy, oz = info["ox"], info["oy"], info["oz"]
    c, R = A((ox, oy, oz)), 0.0156
    d = A((-0.045, -1, 0.0)); d /= np.linalg.norm(d)
    def disco(mat, r0, r1, raio, fora, seg=18, desl=(0, 0)):
        cc = c + d * 0 ; u = np.cross(d, A((0, 0, 1))); u /= np.linalg.norm(u); w = np.cross(u, d)
        vs, ts = [], []
        aneis = np.linspace(r0, r1, 3)
        for r in aneis:
            for i in range(seg):
                a = i / seg * 2 * math.pi
                q = u * (r * math.cos(a) + desl[0]) + w * (r * math.sin(a) + desl[1])
                h = math.sqrt(max(raio * raio - float(q @ q), 0))
                vs.append(cc + q + d * (h + fora))
        for i in range(2):
            for j in range(seg):
                k = (j + 1) % seg
                ts += [(i * seg + j, i * seg + k, (i + 1) * seg + j), (i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j)]
        vs = A(vs); n = vs - cc; n /= np.linalg.norm(n, axis=1, keepdims=True); ts = np.asarray(ts)
        fn = np.cross(vs[ts[:, 1]] - vs[ts[:, 0]], vs[ts[:, 2]] - vs[ts[:, 0]])
        if (fn * n[ts[:, 0]]).sum() < 0:
            ts = ts[:, ::-1]
        ao = 1 if mat != "olho" else np.repeat([1.25, 1.0, 0.45], seg)
        e.malha(mat, vs, ts, n, ao=ao, esp=True)
    v, t, n = malhar(elipse(c, R), c - 0.018, c + 0.018, 0.0022, 260)
    e.malha("branco", v, t, n, ao=np.clip(0.62 + (oz + 0.003 - v[:, 2]) * 55, 0.45, 1), esp=True)
    disco("olho", 0.0004, 0.0069, R, 0.0003)
    disco("preto", 0.0, 0.0031, R, 0.0006, 12)
    disco("reflexo", 0.0, 0.0011, R, 0.0011, 8, (0.0022, 0.0026))
    g = info["g"]
    ab, lx = 0.0066 * g["olho_aberto"], 0.0142 * g["olho_l"]
    pts, nn = [], []
    for x in np.linspace(-0.98, 1.10, 9):
        zz = oz + 0.0006 + x * 0.0008 + ab * math.sqrt(max(0, 1 - min(1, abs(x)) ** 2.3)) * (1 - g["palpebra"] * float(suave(-0.2, 1.0, np.array(x))))
        q = A((ox + x * lx, 0, zz)); r2 = 0.0176 ** 2 - (q[0] - ox) ** 2 - (zz - oz) ** 2
        pts.append((q[0], oy - math.sqrt(max(r2, 0)), zz)); nn.append((0.0, -1, 0.25))
    v, t, n, _ = tubo(pts, [0.0006, 0.0009, 0.0011, 0.0012, 0.0012, 0.0012, 0.0012, 0.0010, 0.0004], [0.0010] * 9, nn, 4)
    e.malha("cilio", v, t, n, esp=True)
    e.finalizar()


# ------------------------------------------------------------------ fios
def assentar(f, p, dist):
    p = p.copy()
    for _ in range(4):
        p = p - (f(p) - dist)[:, None] * normal(f, p, 0.003)
    return p


def fios(e, f, raizes, direcao, comp, larg, esp=0.35, passos=4, altura=0.002, sobe=0.0, cai=0.0, mat="cabelo", lados=4, semente=1, macio=0.62, esp_x=False, ao=(0.55, 1.0)):
    """Fios ou mechas que nascem em `raizes` (N,3) e seguem `direcao(p)` rente a pele."""
    rng = np.random.default_rng(semente)
    P = assentar(f, A(raizes), 0.0)
    N = len(P)
    comp = np.broadcast_to(comp(P) if callable(comp) else comp, N) * rng.uniform(0.82, 1.18, N)
    larg = np.broadcast_to(larg, N) * rng.uniform(0.7, 1.25, N)
    sobe = np.broadcast_to(sobe(P) if callable(sobe) else sobe, N) * rng.uniform(0.6, 1.25, N)
    camada = altura * rng.uniform(0.45, 1.45, N)
    cam, nor = [P], [normal(f, P, 0.003)]
    p = P
    for i in range(1, passos + 1):
        d = A(direcao(p, i / passos))
        n = normal(f, p, 0.003)
        d = d - (d * n).sum(1, keepdims=True) * n * (1 - 0.0)
        d = d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6) + rng.normal(0, 0.10, (N, 3)) + A((0, 0, -cai * i / passos))
        q = p + d * (comp / passos)[:, None]
        q = assentar(f, q, camada + sobe * math.sin(math.pi * min(1, i / passos * 0.92)))
        p = q
        cam.append(p); nor.append(normal(f, p, 0.003))
    cam, nor = np.stack(cam, 1), np.stack(nor, 1)
    afina = np.interp(np.linspace(0, 1, passos + 1), [0, 0.35, 0.75, 1], [0.7, 1, 0.75, 0.06])
    for i in range(N):
        v, t, n, u = tubo(cam[i], larg[i] * afina, larg[i] * afina * esp, nor[i], lados, macio)
        tom = rng.uniform(0.86, 1.12)
        e.malha(mat, v, t, n, ao=np.interp(u, [0, 0.6, 1], [ao[0], ao[1], ao[1]]) * tom, rubor=np.tile(np.arange(lados) / lados, passos + 1) * 0.6 + rng.uniform(0, 0.4), barba=u, esp=esp_x)


def sobrancelha(nome, f, info, grossura=1.0, altura=0.0, arco=1.0, junta_=0.0, mat="cabelo", inclina=0.0):
    e = Escultura(nome)
    ox, oz = info["ox"], info["oz"]
    xs = np.linspace(ox - 0.0205 - junta_, ox + 0.0240, 22)
    r = []
    for i, x in enumerate(xs):
        t = i / 21
        z = oz + 0.0195 + altura + arco * 0.0042 * math.sin(min(1, t * 1.25) * math.pi * 0.62) - 0.0058 * max(0, t - 0.62) / 0.38 * arco + inclina * (0.5 - t) * 0.012
        g = grossura * 0.0040 * (np.interp(t, [0, 0.15, 0.6, 1], [0.75, 1.1, 0.95, 0.25]))
        for k in (-0.9, 0, 0.9):
            r.append((x + 0.0006 * k, -0.095, z + k * g * 0.72))
    def d(p, t):
        q = np.clip((np.abs(p[:, 0]) - ox + 0.02) / 0.044, 0, 1)
        return np.stack([0.35 + q * 0.9, np.zeros(len(p)), 0.95 - q * 1.35 - 0.3 * t], 1)
    fios(e, f, r, d, 0.0092 * (0.8 + 0.2 * grossura), 0.0013, 0.7, 2, 0.0011, mat=mat, lados=3, semente=3, esp_x=True, ao=(0.8, 1.0))
    e.finalizar()


def bigode(e, f, info, largura=1.0, grossura=1.0, comp=1.0, pontas=0.0, semente=5, cheio=1.0):
    """Bigode de fios: nasce sob o nariz e penteia para os lados."""
    zb, zp = info["zb"], info["zp"]
    rng = np.random.default_rng(semente)
    r = []
    n = int(120 * cheio)
    for _ in range(n):
        x = rng.uniform(0.0012, 0.0265 * largura)
        t = x / (0.0265 * largura)
        topo = np.interp(t, [0, 0.35, 0.7, 1], [zp - 0.0135, zp - 0.0142, zb + 0.0135, zb + 0.0085])
        base = np.interp(t, [0, 0.5, 1], [zb + 0.0085, zb + 0.0070, zb + 0.0030])
        r.append((x, -0.105, rng.uniform(base, topo)))
    def d(p, t):
        q = np.clip(np.abs(p[:, 0]) / (0.027 * largura), 0, 1.4)
        return np.stack([0.35 + q * 0.95, np.zeros(len(p)), -0.95 + 0.35 * q + pontas * q * t * 1.6], 1)
    fios(e, f, r, d, 0.0110 * comp, 0.00135 * grossura, 0.6, 3, 0.0016 * grossura, 0.0020 * grossura, mat="barba", lados=3, semente=semente, esp_x=True, ao=(0.55, 1.0))


def barba(e, f, info, comp, grossura=1.0, densidade=260, zmin=0.045, semente=8, cavanhaque=False, desce=0.0):
    rng = np.random.default_rng(semente)
    zb, zq, r = info["zb"], info["zq"], []
    tent = 0
    while len(r) < densidade and tent < 60000:
        tent += 1
        x, y, z = rng.uniform(0, 0.082), rng.uniform(-0.1, 0.018), rng.uniform(zmin, 0.150)
        lim = 0.138 - 0.55 * max(0, 0.055 - x) + 0.35 * max(0, y + 0.055)
        if z > lim - 0.004 or (x < 0.027 and abs(z - zb) < 0.012 and y < -0.06): continue
        if x < 0.012 and zb - 0.02 < z < zb - 0.008: continue
        if cavanhaque and (x > 0.024 or z > zb - 0.006): continue
        p = A([[x, y, z]])
        if abs(float(f(p)[0])) > 0.006: continue
        r.append((x, y, z))
    def d(p, t):
        return np.stack([-0.25 * np.sign(p[:, 0]) * suave(0.03, 0.0, np.abs(p[:, 0])) + 0.12 * np.sign(p[:, 0]), np.full(len(p), -0.25), np.full(len(p), -1.0 - desce)], 1)
    fios(e, f, r, d, comp, 0.0021 * grossura, 0.6, 3, 0.0012, comp * 0.12, mat="barba", lados=3, semente=semente, esp_x=True, ao=(0.6, 1.0))


# ------------------------------------------------------------------ cabelos
def couro_cabeludo(n, dentro, semente=2):
    """Pontos bem espalhados no cranio que satisfazem `dentro(x, y, z)`."""
    i = np.arange(9000) + 0.5
    z = 1 - 2 * i / 9000
    a = i * math.pi * (1 + 5 ** 0.5)
    p = np.stack([np.sqrt(1 - z * z) * np.cos(a), np.sqrt(1 - z * z) * np.sin(a), z], 1) * CRANIO_R + CRANIO_C
    p = p[dentro(p[:, 0], p[:, 1], p[:, 2])]
    rng = np.random.default_rng(semente)
    escolha = [int(rng.integers(len(p)))]                   # amostragem espalhada
    d = np.linalg.norm(p - p[escolha[0]], axis=1)
    for _ in range(min(n, len(p)) - 1):
        k = int(d.argmax()); escolha.append(k); d = np.minimum(d, np.linalg.norm(p - p[k], axis=1))
    return A(p[escolha])


def linha_cabelo(x, y, z, frente=0.262, recuo=0.0, lado=0.148, nuca=0.085, costeleta=0.0):
    """Verdadeiro onde nasce cabelo. `recuo` sobe as entradas da testa."""
    ax = np.abs(x)
    f = frente + recuo * np.exp(-((ax - 0.048) / 0.017) ** 2) - 0.30 * np.clip(ax - 0.055, 0, 0.04)
    limite = np.interp(y, [-0.10, -0.052, -0.034, -0.012, 0.012, 0.04, 0.075, 0.13], [0, 0, 0.206, 0.172 - costeleta, lado + 0.055, lado + 0.025, nuca, nuca])
    return np.where(y < -0.040, z > f, np.where(y < -0.030, z > np.minimum(f, 0.222), z > limite))


def capacete(e, f, dentro, esp=0.004, mat="cabelo", passo=0.0032, tris=900, textura=0.0):
    """Camada fina que cobre o couro cabeludo onde ha cabelo."""
    cr = junta(elipse(CRANIO_C, CRANIO_R), f, k=0.004)
    def g(p):
        d = cr(p) - esp - (textura * (ruido(p, 330) - 0.5) if textura else 0)
        x, y, z = p[:, 0], p[:, 1], p[:, 2]
        # distancia aproximada ate a linha do cabelo, medindo onde a regra muda
        borda = np.minimum.reduce([np.where(dentro(x + a, y + b, z + c), 1.0, -1.0) for a, b, c in ((0, 0, 0), (0.003, 0, -0.003), (-0.003, 0, -0.003), (0, 0.003, -0.004))])
        return np.maximum(d, np.where(borda > 0, -0.01, 0.002))
    e.campo(mat, g, (-0.105, -0.12, 0.05), (0.105, 0.15, 0.335), passo, tris, 0.02)


def cabelo_curto_maquina(nome, f, recuo=0.0, frente=0.262, esp=0.0032, **k):
    e = Escultura(nome)
    dentro = lambda x, y, z: linha_cabelo(x, y, z, frente, recuo, **k)
    capacete(e, f, dentro, esp, tris=1700, textura=0.0022, passo=0.0028)
    r = couro_cabeludo(420, dentro)
    fios(e, f, r, lambda p, t: np.stack([p[:, 0] * 2, np.where(p[:, 2] > 0.25, -0.6, 0.15), np.full(len(p), -0.5)], 1), 0.0075, 0.0017, 0.8, 1, esp + 0.0012, lados=3, ao=(0.85, 1.05))
    e.finalizar()


def penteado(nome, f, dentro, direcao, comp, n=210, larg=0.0070, altura=0.0055, sobe=0.012, passos=5, cai=0.0, esp=0.22, base=0.0048, semente=4, lados_=0.18, camada2=None):
    e = Escultura(nome)
    capacete(e, f, dentro, base)
    fios(e, f, couro_cabeludo(n, dentro, semente), direcao, comp, larg, esp, passos, altura, lambda p: sobe * (lados_ + (1 - lados_) * suave(0.225, 0.285, p[:, 2])), cai, semente=semente)
    if camada2:
        camada2(e)
    e.finalizar()
