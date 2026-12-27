"""As festas do ano: o largo (mastro, barraca, palco) e, de cada uma das seis festas, a peca grande do palco, o varal, o enfeite de lampiao, o chapeu, o enfeite de quintal e o que cai na chuva.
Pecas: `festa_<id>_grande|varal|laco`, `cabeca_<chapeu>`, `jardim_<enfeite>`, `cai_<coisa>`. A frente e -Y."""
import sys
from math import cos, pi, sin
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

k = Kit({
    "madeira": "#b0703c", "madeira2": "#74462a", "tronco": "#6a4630", "corda": "#e8d6a8", "pedra": "#a8a49a", "pedra2": "#85817a", "neve": "#f6f6f0", "cinza": "#6b6670", "metal": "#c9ced8",
    "vermelho": "#e0402f", "vermelho2": "#a82a24", "verde": "#3fa84c", "verde2": "#27753c", "verde3": "#94d24a", "amarelo": "#ffd23a", "laranja": "#f58a2a", "laranja2": "#d8661c", "azul": "#3a94e0", "azul2": "#2560b0",
    "rosa": "#ff6aa8", "rosa2": "#ffb6d2", "roxo": "#8a4fd0", "roxo2": "#5c3094", "creme": "#fff0d0", "preto": "#2b2430", "ouro": "#f2b632", "palha": "#ecca6c", "palha2": "#cfa246", "marrom": "#7c4a2c",
    "luz": "#ffe28a", "fogo": "#ff9a2c", "brasa": "#ff5a2a",
})
VAO = 6.43  # distancia entre dois mastros do largo
SEIS = ["vermelho", "amarelo", "azul", "verde", "rosa", "laranja"]

def corda(p, alto=3.15, cai=0.55, n=8, mat="corda", r=0.018):
    """Barriga de um mastro ao outro, no eixo X. Devolve os pontos para pendurar coisas."""
    q = [(-VAO / 2 + VAO * i / n, 0, alto - cai * (1 - (2 * i / n - 1) ** 2)) for i in range(n + 1)]
    for a, b in zip(q, q[1:]): p.capsula(mat, a, b, r, r, seg=4)
    return q[1:-1]
def estrela(p, mat, x, y, z, r, esp=0.08, n=5, r2=0.45, giro=0.0): p.placa(mat, [((r if i % 2 == 0 else r * r2) * sin(giro + i * pi / n), (r if i % 2 == 0 else r * r2) * cos(giro + i * pi / n)) for i in range(2 * n)], esp, pos=(x, y, z))
def flor(p, x, y, z, r, mat, miolo="amarelo", n=6, deitada=False):
    for i in range(n):
        a = i * 2 * pi / n; c, s = cos(a) * r, sin(a) * r
        p.esfera(mat, (x + c, y + (s if deitada else 0), z + (0 if deitada else s)), (r * 0.62, r * (0.62 if deitada else 0.3), r * (0.3 if deitada else 0.62)), seg=5)
    p.esfera(miolo, (x, y - (0 if deitada else r * 0.25), z + (r * 0.2 if deitada else 0)), r * 0.52, seg=7)
def presente(p, x, y, z, l, a, cor, fita, giro=0):
    p.caixa(cor, (x, y, z + a / 2), (l, l, a), rot=(0, 0, giro), bisel=0.02); p.caixa(fita, (x, y, z + a / 2), (l * 0.2, l * 1.03, a * 1.03), rot=(0, 0, giro), bisel=0); p.caixa(fita, (x, y, z + a / 2), (l * 1.03, l * 0.2, a * 1.03), rot=(0, 0, giro), bisel=0)
    for s in (-1, 1): p.esfera(fita, (x + s * l * 0.17 * cos(giro * pi / 180), y + s * l * 0.17 * sin(giro * pi / 180), z + a + l * 0.1), (l * 0.17, l * 0.09, l * 0.12), seg=6)
def abobora(p, x, y, z, e, cara=False, seg=8):
    for i in range(8): a = i * pi / 4 + pi / 8; p.esfera("laranja" if i % 2 else "laranja2", (x + cos(a) * 0.5 * e, y + sin(a) * 0.5 * e, z + 0.62 * e), (0.52 * e, 0.52 * e, 0.62 * e), seg=seg)
    p.capsula("verde2", (x, y, z + 1.1 * e), (x + 0.12 * e, y, z + 1.5 * e), 0.12 * e, 0.08 * e, seg=5)
    if cara:
        f = y - 0.985 * e
        for s in (-1, 1): p.placa("luz", [(s * 0.2 * e, 0.12 * e), (s * 0.52 * e, 0.16 * e), (s * 0.34 * e, 0.42 * e)], 0.12 * e, pos=(x, f + 0.03 * e, z + 0.62 * e))
        p.placa("luz", [(-0.56 * e, 0), (-0.36 * e, -0.06 * e), (-0.24 * e, -0.02 * e), (-0.1 * e, -0.1 * e), (0.1 * e, -0.03 * e), (0.24 * e, -0.1 * e), (0.4 * e, -0.04 * e), (0.56 * e, 0), (0.3 * e, -0.3 * e), (-0.3 * e, -0.3 * e)], 0.12 * e, pos=(x, f + 0.04 * e, z + 0.56 * e))

# ---------------------------------------------------------------- o largo, o ano inteiro
with k.peca("largo_mastro") as p:
    p.cone("pedra", (0, 0, 0.12), 0.3, 0.22, 0.24, seg=7); p.capsula("madeira", (0, 0, 0.1), (0, 0, 3.4), 0.075, 0.06, seg=7); p.esfera("ouro", (0, 0, 3.5), 0.12, seg=8)
    for z in (0.7, 1.2, 1.7, 2.2, 2.7): p.torno("vermelho", [(0.082, -0.09), (0.09, 0.0), (0.08, 0.09)], seg=7, pos=(0, 0, z))
with k.peca("largo_palco") as p:  # tablado redondo onde fica a peca grande
    p.cone("pedra2", (0, 0, 0.13), 2.35, 2.25, 0.26, seg=12); p.cone("madeira", (0, 0, 0.32), 2.1, 2.1, 0.14, seg=12)
    for i in range(12): a = i * pi / 6 + pi / 12; p.caixa(SEIS[i % 6], (2.13 * cos(a), 2.13 * sin(a), 0.3), (0.05, 0.62, 0.16), rot=(0, 0, a * 180 / pi), bisel=0.01)
with k.peca("largo_barraca") as p:  # a lojinha da Comissao de Festas
    p.caixa("madeira", (0, -0.55, 0.5), (2.6, 0.55, 1.0), bisel=0.03); p.caixa("madeira2", (0, -0.55, 1.03), (2.8, 0.75, 0.09), bisel=0.02)
    for i in range(6): p.caixa(SEIS[i], (-1.08 + i * 0.433, -0.84, 0.52), (0.36, 0.04, 0.8), bisel=0.01)
    for x in (-1.3, 1.3):
        for y in (-0.8, 0.75): p.capsula("madeira2", (x, y, 0), (x, y, 2.35), 0.055, seg=6)
    for i in range(8): p.caixa("vermelho" if i % 2 else "creme", (-1.37 + i * 0.391, -0.05, 2.5), (0.391, 2.1, 0.07), rot=(-11, 0, 0), bisel=0); p.casco("vermelho" if i % 2 else "creme", [(-1.565 + i * 0.391, -1.07, 2.3), (-1.175 + i * 0.391, -1.07, 2.3), (-1.37 + i * 0.391, -1.1, 2.0), (-1.565 + i * 0.391, -1.12, 2.3), (-1.175 + i * 0.391, -1.12, 2.3)])
    p.caixa("madeira", (0, 0.72, 1.05), (2.5, 0.08, 1.5), bisel=0.02); [p.caixa("madeira2", (0, 0.58, z), (2.4, 0.3, 0.05), bisel=0) for z in (0.95, 1.45)]
    for i in range(6): p.esfera(SEIS[i], (-1.0 + i * 0.4, 0.55, 1.1), 0.12, seg=7); p.cone(SEIS[(i + 2) % 6], (-1.0 + i * 0.4, 0.55, 1.6), 0.12, 0.0, 0.26, seg=6)
    p.torno("ouro", [(0.0, 0.0), (0.12, 0.0), (0.17, 0.16), (0.15, 0.16), (0.1, 0.03), (0, 0.03)], seg=9, pos=(0.85, -0.6, 1.08)); presente(p, -0.8, -0.6, 1.08, 0.3, 0.24, "azul", "amarelo", 15)
    for i, c in enumerate(("vermelho", "amarelo", "azul")): p.capsula(c, (0.3 + i * 0.13, -0.6, 1.08), (0.3 + i * 0.13, -0.6, 1.32), 0.045, seg=6); p.cone(c, (0.3 + i * 0.13, -0.6, 1.4), 0.06, 0, 0.12, seg=6)
with k.peca("largo_fita") as p:  # a fitinha, moeda da festa
    p.caixa("azul", (0, 0, 0.3), (0.16, 0.03, 0.5), rot=(0, 18, 0), bisel=0); p.caixa("azul2", (0, 0.02, 0.3), (0.16, 0.03, 0.5), rot=(0, -18, 0), bisel=0); p.esfera("amarelo", (0, 0, 0.47), (0.1, 0.05, 0.08), seg=7)
with k.peca("largo_foguete") as p:
    p.capsula("madeira", (0, 0, -0.5), (0, 0, 0.1), 0.02, seg=4); p.capsula("vermelho", (0, 0, 0), (0, 0, 0.3), 0.08, seg=7); p.cone("amarelo", (0, 0, 0.44), 0.11, 0.0, 0.2, seg=7); p.torno("creme", [(0.085, -0.03), (0.092, 0.0), (0.085, 0.03)], seg=7, pos=(0, 0, 0.12))

# ---------------------------------------------------------------- pecas grandes, no palco
with k.peca("festa_natal_grande") as p:  # pinheiro de tres saias com bolas, luzes e estrela
    p.capsula("tronco", (0, 0, 0.2), (0, 0, 1.4), 0.24, seg=7)
    for i, (z, r, h) in enumerate(((1.75, 1.75, 1.7), (2.8, 1.4, 1.6), (3.75, 1.0, 1.4), (4.55, 0.62, 1.1))): p.saia("verde2" if i % 2 else "verde", (0, 0, z), r, h, pontas=9, cai=0.2, recuo=0.7, giro=i * 0.35)
    for i in range(22): a = i * 2.4; z = 1.15 + i * 0.16; r = 1.62 - (z - 1.15) * 0.4; p.esfera(("vermelho", "ouro", "azul", "luz")[i % 4], (r * cos(a), r * sin(a), z), 0.13 if i % 4 < 3 else 0.08, seg=7)
    estrela(p, "luz", 0, 0, 5.35, 0.46, 0.16)
    for i, (x, y, l, a, c, f, g) in enumerate(((-1.1, -0.95, 0.62, 0.5, "vermelho", "ouro", 12), (-0.35, -1.45, 0.45, 0.36, "azul", "creme", -20), (1.0, -1.05, 0.7, 0.42, "roxo", "amarelo", 25), (0.45, -1.5, 0.36, 0.55, "amarelo", "vermelho", 5), (1.45, 0.2, 0.5, 0.5, "verde3", "vermelho", 40))): presente(p, x, y, 0.38, l, a, c, f, g)
with k.peca("festa_carnaval_grande") as p:  # bonecao de rua com cabeca de sol: raios, casaca e bracos abertos
    p.cone("azul2", (0, 0, 1.35), 0.95, 0.62, 1.9, seg=9); p.cone("rosa", (0, 0, 2.5), 0.66, 0.5, 0.6, seg=9); [p.esfera("ouro", (0, -0.86 + i * 0.12, 0.95 + i * 0.45), 0.08, seg=6) for i in range(3)]
    for i in range(9): a = i * 2 * pi / 9; p.casco(SEIS[i % 6], [(0.9 * cos(a), 0.9 * sin(a), 0.75), (0.9 * cos(a + 0.6), 0.9 * sin(a + 0.6), 0.75), (1.15 * cos(a + 0.3), 1.15 * sin(a + 0.3), 0.42), (0.7 * cos(a + 0.3), 0.7 * sin(a + 0.3), 0.75)])
    p.torno("creme", [(0.42, 2.72), (0.85, 2.78), (0.85, 2.86), (0.42, 2.95)], seg=10); p.esfera("amarelo", (0, 0, 3.75), (0.88, 0.5, 0.88), seg=12)
    for i in range(12): a = i * pi / 6 + pi / 12; q = lambda r, d: (r * cos(a + d), 0.0, 3.75 + r * sin(a + d)); p.casco("laranja" if i % 2 else "ouro", [q(0.8, -0.2), q(0.8, 0.2), q(1.42 if i % 2 else 1.22, 0), (0.95 * cos(a), -0.12, 3.75 + 0.95 * sin(a)), (0.95 * cos(a), 0.12, 3.75 + 0.95 * sin(a))])
    for s in (-1, 1):
        p.capsula("marrom", (s * 0.42, -0.42, 3.86), (s * 0.29, -0.49, 3.98), 0.05, seg=5); p.capsula("marrom", (s * 0.29, -0.49, 3.98), (s * 0.16, -0.48, 3.86), 0.05, seg=5); p.esfera("laranja", (s * 0.5, -0.38, 3.6), (0.14, 0.08, 0.11), seg=7)
        for a, b in ((0, 0.13), (0.13, 0.25)): p.capsula("marrom", (s * a, -0.5, 3.45 + a * a * 2.2), (s * b, -0.48, 3.45 + b * b * 2.2), 0.045, seg=5)
        p.capsula("azul2", (s * 0.55, 0, 2.55), (s * 1.35, -0.2, 2.35), 0.24, 0.2, seg=7); p.capsula("azul2", (s * 1.35, -0.2, 2.35), (s * 1.75, -0.35, 2.95), 0.2, 0.18, seg=7); p.esfera("amarelo", (s * 1.8, -0.38, 3.16), 0.23, seg=8)
with k.peca("festa_folhas_grande") as p:  # arvore de outono com balanco e folhas no chao
    p.capsula("tronco", (0, 0, 0.3), (0.15, 0, 2.6), 0.42, 0.26, seg=8)
    for i, (x, y, z, r, c) in enumerate(((0.1, 0, 4.1, 1.35, "laranja"), (-1.2, 0.2, 3.5, 1.0, "vermelho"), (1.35, 0.15, 3.6, 1.05, "amarelo"), (0.4, -0.9, 3.5, 0.85, "laranja2"), (-0.3, 0.9, 3.7, 0.95, "vermelho2"))): p.capsula("tronco", (0.13, 0, 2.3), (x * 0.8, y * 0.8, z - 0.3), 0.14, 0.08, seg=5); p.pedra(c, (x, y, z), (r, r * 0.92, r * 0.72), div=2, ruido=0.16)
    for s in (-1, 1): p.capsula("corda", (1.25 + s * 0.3, -0.35, 3.1), (1.25 + s * 0.3, -0.35, 1.0), 0.025, seg=4)
    p.caixa("madeira", (1.25, -0.35, 0.97), (0.8, 0.32, 0.07), bisel=0.02)
    for i in range(26): a = i * 2.4; r = 0.6 + (i % 7) * 0.2; p.casco(("laranja", "vermelho", "amarelo", "laranja2")[i % 4], [(r * cos(a) + 0.15 * cos(a + j), r * sin(a) + 0.15 * sin(a + j), 0.4 + 0.03 * (j % 2)) for j in (0, 1.6, 3.1, 4.7)] + [(r * cos(a), r * sin(a), 0.46)])
    p.pedra("laranja", (-1.2, -0.9, 0.5), (0.5, 0.45, 0.3), div=2, ruido=0.2); p.pedra("vermelho", (-0.85, -1.1, 0.45), (0.35, 0.3, 0.22), div=2, ruido=0.2)
with k.peca("festa_junina_grande") as p:  # fogueira de quatro andares e o balao de papel em cima
    for i in range(4):
        l = 1.7 - i * 0.28; z = 0.55 + i * 0.36
        for s in (-1, 1): p.capsula("madeira" if i % 2 else "madeira2", (-l / 2 - 0.18, s * l / 2, z), (l / 2 + 0.18, s * l / 2, z), 0.12, seg=6); p.capsula("madeira2" if i % 2 else "madeira", (s * l / 2, -l / 2 - 0.18, z + 0.18), (s * l / 2, l / 2 + 0.18, z + 0.18), 0.12, seg=6)
    for i, (x, y, r, h, c) in enumerate(((0, 0, 0.55, 2.2, "fogo"), (0.3, -0.2, 0.34, 1.6, "brasa"), (-0.32, -0.1, 0.34, 1.7, "brasa"), (0.05, 0.32, 0.32, 1.5, "fogo"), (0, -0.3, 0.26, 1.3, "luz"))): p.cone(c, (x, y, 0.55 + h / 2), r, 0.0, h, seg=6, rot=(0, (i - 2) * 4, 0))
    p.torno("vermelho", [(0.0, 0.0), (0.22, 0.05), (0.85, 0.9)], seg=8, pos=(0, 0, 3.7)); p.torno("amarelo", [(0.85, 0.0), (0.85, 0.35)], seg=8, pos=(0, 0, 4.6)); p.torno("azul", [(0.85, 0.0), (0.3, 0.75), (0.0, 0.85)], seg=8, pos=(0, 0, 4.95)); p.cone("luz", (0, 0, 3.66), 0.24, 0.2, 0.1, seg=8)
    for i in range(8): a = i * pi / 4; p.caixa(SEIS[i % 6], (0.24 * cos(a), 0.24 * sin(a), 3.42), (0.07, 0.02, 0.42), rot=(0, 0, a * 180 / pi + 90), bisel=0)
    for s in (-1, 1): p.capsula("corda", (s * 1.75, 0, 0.35), (s * 0.55, 0, 4.4), 0.018, seg=4)
with k.peca("festa_flores_grande") as p:  # coreto de flores: seis colunas, cupula de folha e um vaso enorme no meio
    for i in range(6):
        a = i * pi / 3 + pi / 6; x, y = 1.65 * cos(a), 1.65 * sin(a); p.capsula("creme", (x, y, 0.35), (x, y, 3.0), 0.11, seg=7); [p.esfera("verde", (x + 0.12 * cos(j * 1.9), y + 0.12 * sin(j * 1.9), 0.6 + j * 0.42), (0.13, 0.13, 0.2), seg=6) for j in range(6)]; [flor(p, x * 1.09, y * 1.09, 0.8 + j * 0.85, 0.09, ("rosa", "amarelo", "roxo")[(i + j) % 3], "creme") for j in range(3)]
    p.torno("creme", [(1.6, 2.95), (1.85, 3.0), (1.85, 3.15), (1.6, 3.2)], seg=12); p.torno("verde", [(1.75, 3.15), (1.35, 3.85), (0.7, 4.3), (0.0, 4.42)], seg=12)
    for i in range(20): a = i * 2.4; r = 1.62 - i * 0.07; z = 3.32 + i * 0.052; flor(p, r * cos(a), r * sin(a), z + 0.12, 0.15, ("rosa", "amarelo", "rosa2", "roxo", "laranja")[i % 5], "creme", deitada=True)
    p.torno("azul", [(0.0, 0.0), (0.35, 0.0), (0.5, 0.35), (0.42, 0.6), (0.5, 0.68), (0.4, 0.66), (0.0, 0.6)], seg=10, pos=(0, 0, 0.4)); p.capsula("verde2", (0, 0, 1.0), (0.05, 0, 2.2), 0.07, seg=6); flor(p, 0.05, -0.05, 2.35, 0.32, "amarelo", "marrom", n=9); [p.casco("verde", [(0, 0, 1.3), (s * 0.5, -0.15, 1.65), (s * 0.55, 0.12, 1.6), (s * 0.85, 0, 1.75), (s * 0.4, 0, 1.45)]) for s in (-1, 1)]
with k.peca("festa_saci_grande") as p:  # abobora gigante de cara acesa, gorro vermelho e um cachimbo de barro
    abobora(p, 0, 0.1, 0.35, 1.45, cara=True); p.cone("vermelho", (0.1, 0.1, 2.5), 0.85, 0.42, 0.9, seg=9, rot=(0, 12, 0)); p.capsula("vermelho", (0.2, 0.1, 2.95), (0.85, 0.1, 2.85), 0.36, 0.16, seg=8); p.esfera("creme", (1.05, 0.1, 2.72), 0.2, seg=7); p.torno("vermelho2", [(0.84, -0.1), (0.94, 0.0), (0.84, 0.14)], seg=10, pos=(0.04, 0.1, 2.12), rot=(0, 12, 0))
    p.capsula("madeira2", (0.55, -1.42, 0.95), (1.3, -1.7, 0.75), 0.05, seg=6); p.torno("laranja2", [(0.0, 0.0), (0.14, 0.02), (0.18, 0.2), (0.14, 0.3), (0.1, 0.28), (0.0, 0.2)], seg=8, pos=(1.38, -1.72, 0.7)); p.esfera("brasa", (1.38, -1.72, 0.97), (0.1, 0.1, 0.05), seg=6)
    for i, (x, y, e) in enumerate(((-1.6, -0.75, 0.38), (1.55, 0.75, 0.42), (-1.45, 0.85, 0.3))): abobora(p, x, y, 0.38, e, cara=i == 0)

# ---------------------------------------------------------------- varais, de um mastro ao outro
with k.peca("festa_natal_varal") as p:
    for i, (x, y, z) in enumerate(corda(p, mat="verde2", r=0.05, n=10)): p.esfera(("luz", "vermelho", "luz", "ouro")[i % 4], (x, y, z - 0.12), 0.09, seg=7)
    estrela(p, "luz", 0, -0.02, 2.36, 0.24, 0.06)
with k.peca("festa_carnaval_varal") as p:
    for i, (x, y, z) in enumerate(corda(p, n=9)): p.placa(SEIS[i % 6], [(-0.17, 0.02), (0.17, 0.02), (0.13, -0.16), (0.03, -0.08), (-0.03, -0.08), (-0.13, -0.16)], 0.03, pos=(x, y, z)); p.capsula(SEIS[(i + 3) % 6], (x + 0.3, 0, z + 0.02), (x + 0.36, 0, z - 0.5), 0.02, seg=4); p.capsula(SEIS[(i + 1) % 6], (x - 0.05, 0, z - 0.14), (x + 0.03, 0, z - 0.48), 0.02, seg=4)
with k.peca("festa_folhas_varal") as p:
    for i, (x, y, z) in enumerate(corda(p, n=11, r=0.022)): p.casco(("laranja", "vermelho", "amarelo", "laranja2")[i % 4], [(x, y, z), (x - 0.13, y - 0.02, z - 0.16), (x + 0.13, y + 0.02, z - 0.16), (x, y - 0.03, z - 0.36), (x, y + 0.03, z - 0.2)]); (i % 4 == 2) and p.torno("marrom", [(0, 0), (0.06, 0.03), (0.06, 0.09), (0.09, 0.1), (0.07, 0.15), (0, 0.17)], seg=7, pos=(x + 0.29, y, z - 0.2))
with k.peca("festa_junina_varal") as p:  # as bandeirinhas
    for i, (x, y, z) in enumerate(corda(p, n=15)): p.placa(SEIS[i % 6], [(-0.15, 0.01), (0.15, 0.01), (0.15, -0.36), (0, -0.24), (-0.15, -0.36)], 0.025, pos=(x, y, z))
with k.peca("festa_flores_varal") as p:
    for i, (x, y, z) in enumerate(corda(p, n=11, mat="verde2", r=0.035)): flor(p, x, y, z - 0.05, 0.12, ("rosa", "amarelo", "rosa2", "roxo", "laranja")[i % 5], "creme"); p.esfera("verde", (x + 0.27, y, z), (0.13, 0.05, 0.08), seg=5)
with k.peca("festa_saci_varal") as p:
    for i, (x, y, z) in enumerate(corda(p, n=8, mat="preto")):
        if i % 2 == 0: p.capsula("preto", (x, y, z), (x, y, z - 0.1), 0.015, seg=4); abobora(p, x, y, z - 0.42, 0.24, cara=True, seg=5)
        else: p.placa("roxo2", [(0, 0), (0.12, 0.1), (0.36, 0.05), (0.3, -0.12), (0.18, -0.06), (0.1, -0.2), (0, -0.12), (-0.1, -0.2), (-0.18, -0.06), (-0.3, -0.12), (-0.36, 0.05), (-0.12, 0.1)], 0.03, pos=(x, y, z - 0.1)); [p.esfera("luz", (x + s * 0.045, y - 0.03, z - 0.09), 0.022, seg=5) for s in (-1, 1)]

# ---------------------------------------------------------------- enfeite no pe da luz dos lampioes da vila (em volta do poste, centro na origem)
with k.peca("festa_natal_laco") as p: p.torno("verde2", [(0.17, 0), (0.27, 0.0), (0.27, 0.1), (0.17, 0.1)], seg=9); [p.esfera("vermelho", (0.25 * cos(i * 1.57), 0.25 * sin(i * 1.57), 0.1), 0.055, seg=6) for i in range(4)]; [p.esfera("vermelho", (s * 0.12, -0.3, 0.02), (0.12, 0.05, 0.08), seg=6) for s in (-1, 1)]; [p.casco("vermelho", [(s * 0.02, -0.31, 0.0), (s * 0.14, -0.33, -0.3), (s * 0.05, -0.33, -0.32), (s * 0.05, -0.29, -0.1)]) for s in (-1, 1)]
with k.peca("festa_carnaval_laco") as p: p.placa("rosa", [(-0.24, 0.12), (-0.06, 0.06), (0.06, 0.06), (0.24, 0.12), (0.2, -0.08), (0.05, -0.03), (-0.05, -0.03), (-0.2, -0.08)], 0.05, pos=(0, -0.2, 0)); [p.esfera("preto", (s * 0.12, -0.23, 0.02), (0.05, 0.02, 0.03), seg=6) for s in (-1, 1)]; [p.capsula(SEIS[i], (0.18 * cos(i), 0.18 * sin(i), 0.0), (0.26 * cos(i + 0.5), 0.26 * sin(i + 0.5), -0.6), 0.02, seg=4) for i in range(6)]; [p.fronde(("azul", "amarelo", "verde3")[i], (0.0 + (i - 1) * 0.08, -0.18, 0.1), 60 + i * 30, 0.45, 0.12, ergue=1.4, cai=0.6, n=4) for i in range(3)]
with k.peca("festa_folhas_laco") as p: [p.casco(("laranja", "vermelho", "amarelo", "laranja2")[i % 4], [(0.16 * cos(i * 0.7), 0.16 * sin(i * 0.7), 0.05), (0.3 * cos(i * 0.7 - 0.3), 0.3 * sin(i * 0.7 - 0.3), 0.08), (0.3 * cos(i * 0.7 + 0.3), 0.3 * sin(i * 0.7 + 0.3), -0.02), (0.42 * cos(i * 0.7), 0.42 * sin(i * 0.7), 0.1 - 0.16 * (i % 2)), (0.24 * cos(i * 0.7), 0.24 * sin(i * 0.7), 0.1)]) for i in range(9)]; abobora(p, 0, -0.3, -0.2, 0.13)
with k.peca("festa_junina_laco") as p: p.torno("palha", [(0.16, 0), (0.24, -0.02), (0.24, 0.1), (0.16, 0.12)], seg=9); [p.placa(SEIS[i], [(-0.09, 0), (0.09, 0), (0.09, -0.26), (0, -0.18), (-0.09, -0.26)], 0.02, pos=(0.25 * cos(i * pi / 3), 0.25 * sin(i * pi / 3), 0.0), rot=(0, 0, i * 60 + 90)) for i in range(6)]
with k.peca("festa_flores_laco") as p: p.torno("verde", [(0.15, 0), (0.25, 0.0), (0.25, 0.09), (0.15, 0.09)], seg=9); [flor(p, 0.26 * cos(i * 0.9), 0.26 * sin(i * 0.9), 0.08, 0.085, ("rosa", "amarelo", "roxo", "rosa2")[i % 4], "creme", deitada=True) for i in range(7)]
with k.peca("festa_saci_laco") as p: abobora(p, 0, -0.34, -0.3, 0.26, cara=True); p.capsula("preto", (0, -0.15, 0.1), (0, -0.34, 0.08), 0.02, seg=4); p.torno("roxo", [(0.15, 0), (0.22, 0.0), (0.22, 0.1), (0.15, 0.1)], seg=9)

# ---------------------------------------------------------------- chapeus (na escala da cabeca)
with k.peca("cabeca_gorro_natal") as p:
    p.esfera("vermelho", (0, 0.015, 0.31), (0.33, 0.315, 0.33), seg=16, espessura=0.02, corte=lambda c: c.z < 0.4); p.torno("neve", [(0.33, 0.35), (0.37, 0.39), (0.36, 0.45), (0.32, 0.47)], esc=(1, 0.95), seg=14)
    p.capsula("vermelho", (0, 0.03, 0.52), (0.12, 0.1, 0.78), 0.21, 0.13, seg=9); p.capsula("vermelho", (0.12, 0.1, 0.78), (0.33, 0.12, 0.72), 0.13, 0.07, seg=8); p.pedra("neve", (0.4, 0.12, 0.64), 0.085, div=2, ruido=0.08)
with k.peca("cabeca_coroa_folia") as p:  # coroa de penas e pedraria
    p.torno("ouro", [(0.31, 0.37), (0.335, 0.4), (0.33, 0.47), (0.3, 0.48)], esc=(1, 0.95), seg=14)
    for i in range(9): a = -80 + i * 20; t = a * pi / 180; p.casco(("rosa", "amarelo", "azul")[i % 3], [(sin(t) * 0.28, 0.02, 0.44), (sin(t) * 0.5 - cos(t) * 0.07, 0.06, 0.44 + cos(t) * 0.3), (sin(t) * 0.5 + cos(t) * 0.07, 0.06, 0.44 + cos(t) * 0.3 - sin(t) * 0.02), (sin(t) * (0.62 + 0.06 * (i % 2)), 0.09, 0.44 + cos(t) * (0.44 + 0.08 * (i % 2))), (sin(t) * 0.45, 0.1, 0.44 + cos(t) * 0.26)])
    [p.esfera(("vermelho", "azul", "verde3")[i % 3], (0.33 * sin((i - 2) * 0.45), -0.33 * cos((i - 2) * 0.45) * 0.95, 0.43), 0.035, seg=6) for i in range(5)]
with k.peca("cabeca_chapeu_folhas") as p:
    p.torno("marrom", [(0.52, 0.37), (0.5, 0.42), (0.32, 0.43), (0.29, 0.62), (0.2, 0.7), (0.0, 0.72)], seg=12); p.torno("laranja", [(0.325, 0.43), (0.33, 0.49), (0.31, 0.51)], seg=12)
    [p.casco(("laranja", "vermelho", "amarelo", "laranja2")[i % 4], [(0.33 * cos(a), 0.33 * sin(a), 0.45), (0.45 * cos(a - 0.25), 0.45 * sin(a - 0.25), 0.55), (0.45 * cos(a + 0.25), 0.45 * sin(a + 0.25), 0.5), (0.5 * cos(a), 0.5 * sin(a), 0.62), (0.36 * cos(a), 0.36 * sin(a), 0.55)]) for i, a in enumerate((-2.4, -1.9, -1.35, -0.8, 0.3, 1.2, 2.2))]; p.torno("marrom", [(0, 0), (0.05, 0.02), (0.05, 0.07), (0.075, 0.08), (0.05, 0.13), (0, 0.14)], seg=7, pos=(0.16, -0.36, 0.46), rot=(0, 20, 0))
with k.peca("cabeca_chapeu_palha") as p:  # de festa junina: aba desfiada e fita
    p.torno("palha", [(0.56, 0.38), (0.55, 0.42), (0.32, 0.44), (0.3, 0.6), (0.24, 0.68), (0.0, 0.7)], seg=14); p.torno("vermelho", [(0.33, 0.43), (0.335, 0.5), (0.315, 0.51)], seg=14)
    for i in range(14): a = i * 2 * pi / 14; p.casco("palha2" if i % 2 else "palha", [(0.53 * cos(a - 0.1), 0.53 * sin(a - 0.1), 0.4), (0.53 * cos(a + 0.1), 0.53 * sin(a + 0.1), 0.4), (0.67 * cos(a), 0.67 * sin(a), 0.36), (0.54 * cos(a), 0.54 * sin(a), 0.43)])
    flor(p, 0.24, -0.28, 0.5, 0.05, "amarelo", "laranja"); p.placa("azul", [(-0.07, 0), (0.07, 0), (0.07, -0.15), (0, -0.1), (-0.07, -0.15)], 0.015, pos=(-0.2, -0.3, 0.55))
with k.peca("cabeca_coroa_primavera") as p:
    p.torno("verde", [(0.3, 0.37), (0.345, 0.39), (0.345, 0.45), (0.3, 0.47)], esc=(1, 0.95), seg=14)
    [flor(p, 0.35 * cos(i * 0.785), 0.335 * sin(i * 0.785), 0.46 + 0.03 * (i % 2), 0.075 if i % 2 else 0.1, ("rosa", "amarelo", "roxo", "rosa2")[i % 4], "creme", deitada=True) for i in range(8)]; [p.capsula("verde2", (s * 0.1, -0.2, 0.48), (s * 0.2, -0.24, 0.78), 0.014, seg=4) for s in (-1, 1)]; [p.casco("azul" if s > 0 else "laranja", [(s * 0.2, -0.24, 0.78), (s * 0.3, -0.25, 0.92), (s * 0.36, -0.22, 0.8), (s * 0.28, -0.26, 0.7), (s * 0.24, -0.21, 0.8)]) for s in (-1, 1)]
with k.peca("cabeca_chapeu_abobora") as p:  # meia abobora sorrindo, com chapeu de bruxa por cima
    [p.esfera("laranja" if i % 2 else "laranja2", (0.15 * cos(i * pi / 4 + pi / 8), 0.14 * sin(i * pi / 4 + pi / 8), 0.45), (0.25, 0.24, 0.17), seg=8, corte=lambda c: c.z < 0.38, espessura=0.02) for i in range(8)]
    [p.placa("luz", [(s * 0.05, 0.02), (s * 0.15, 0.03), (s * 0.1, 0.1)], 0.04, pos=(0, -0.37, 0.45)) for s in (-1, 1)]; p.placa("luz", [(-0.15, 0.01), (-0.05, -0.02), (0.05, 0.0), (0.15, 0.01), (0.08, -0.05), (-0.08, -0.05)], 0.04, pos=(0, -0.385, 0.45)); p.cone("roxo2", (0, 0, 0.6), 0.36, 0.34, 0.04, seg=11); p.cone("roxo2", (0, 0.0, 0.76), 0.19, 0.08, 0.3, seg=9); p.capsula("roxo2", (0, 0, 0.9), (0.14, 0.02, 1.0), 0.08, 0.02, seg=6); p.torno("laranja", [(0.195, 0), (0.2, 0.03), (0.185, 0.06)], seg=9, pos=(0, 0, 0.62))

# ---------------------------------------------------------------- enfeites de quintal
with k.peca("jardim_pinheirinho") as p:
    p.torno("vermelho", [(0.0, 0.0), (0.24, 0.0), (0.32, 0.36), (0.28, 0.36), (0.0, 0.3)], seg=9); p.capsula("tronco", (0, 0, 0.3), (0, 0, 0.6), 0.07, seg=6)
    for i, (z, r, h) in enumerate(((0.8, 0.62, 0.65), (1.2, 0.46, 0.58), (1.55, 0.3, 0.5))): p.saia("verde" if i % 2 else "verde2", (0, 0, z), r, h, pontas=8, cai=0.2, recuo=0.7, giro=i * 0.4)
    [p.esfera(("vermelho", "luz", "ouro", "azul")[i % 4], ((0.56 - i * 0.034) * cos(i * 2.4), (0.56 - i * 0.034) * sin(i * 2.4), 0.6 + i * 0.09), 0.05, seg=6) for i in range(12)]; estrela(p, "luz", 0, 0, 1.9, 0.15, 0.06); presente(p, 0.42, -0.4, 0, 0.3, 0.24, "azul", "amarelo", 20)
with k.peca("jardim_bonecao") as p:  # sombrinha de frevo numa haste, com serpentina
    p.cone("roxo", (0, 0, 0.1), 0.34, 0.26, 0.2, seg=8); p.capsula("ouro", (0, 0, 0.1), (0, 0, 2.0), 0.035, seg=6)
    for i in range(8): a = i * pi / 4; b = a + pi / 4; p.casco(("vermelho", "amarelo", "azul", "verde")[i % 4], [(0, 0, 2.1), (0, 0, 2.05), (0.85 * cos(a), 0.85 * sin(a), 1.72), (0.85 * cos(b), 0.85 * sin(b), 1.72), (0.52 * cos((a + b) / 2), 0.52 * sin((a + b) / 2), 2.0)])
    p.esfera("ouro", (0, 0, 2.15), 0.06, seg=7); [p.capsula(SEIS[i], (0.8 * cos(i * 1.05), 0.8 * sin(i * 1.05), 1.72), (0.7 * cos(i * 1.05 + 0.3), 0.7 * sin(i * 1.05 + 0.3), 1.15), 0.018, seg=4) for i in range(6)]
with k.peca("jardim_monte_folhas") as p:  # monte de folhas com ancinho e um tatu de feltro espiando
    p.pedra("laranja", (0, 0, 0.2), (0.75, 0.68, 0.36), div=2, ruido=0.22); p.pedra("vermelho", (0.35, -0.3, 0.16), (0.42, 0.38, 0.24), div=2, ruido=0.22); p.pedra("amarelo", (-0.4, 0.2, 0.18), (0.44, 0.4, 0.26), div=2, ruido=0.22)
    p.capsula("madeira", (0.62, 0.35, 0.1), (0.2, 0.15, 1.45), 0.028, seg=5); p.caixa("vermelho2", (0.18, 0.14, 1.5), (0.5, 0.06, 0.06), rot=(0, -17, 0), bisel=0.01); [p.capsula("vermelho2", (-0.04 + i * 0.1, 0.13, 1.48 + i * 0.03), (-0.07 + i * 0.1, 0.05, 1.66 + i * 0.03), 0.014, seg=4) for i in range(5)]; [p.esfera("creme", (-0.12 + s * 0.09, -0.6, 0.38), 0.06, seg=7) for s in (-1, 1)]; [p.esfera("preto", (-0.12 + s * 0.09, -0.65, 0.38), 0.028, seg=6) for s in (-1, 1)]
with k.peca("jardim_fogueira_junina") as p:
    for i in range(3):
        l = 0.8 - i * 0.14; z = 0.1 + i * 0.2
        for s in (-1, 1): p.capsula("madeira" if i % 2 else "madeira2", (-l / 2 - 0.1, s * l / 2, z), (l / 2 + 0.1, s * l / 2, z), 0.065, seg=6); p.capsula("madeira2" if i % 2 else "madeira", (s * l / 2, -l / 2 - 0.1, z + 0.1), (s * l / 2, l / 2 + 0.1, z + 0.1), 0.065, seg=6)
    p.cone("fogo", (0, 0, 0.6), 0.26, 0, 1.1, seg=6); p.cone("brasa", (0.12, -0.1, 0.45), 0.17, 0, 0.8, seg=6); p.cone("luz", (-0.08, -0.12, 0.42), 0.13, 0, 0.7, seg=6)
    for s in (-1, 1): p.capsula("madeira", (s * 0.95, 0.35, 0), (s * 0.95, 0.35, 1.6), 0.035, seg=5)
    p.capsula("corda", (-0.95, 0.35, 1.55), (0.95, 0.35, 1.55), 0.012, seg=4); [p.placa(SEIS[i], [(-0.11, 0), (0.11, 0), (0.11, -0.26), (0, -0.17), (-0.11, -0.26)], 0.02, pos=(-0.72 + i * 0.29, 0.35, 1.54)) for i in range(6)]
with k.peca("jardim_arco_flores") as p:  # arco para passar por baixo
    q = [(1.1 * cos(pi * i / 10), 0, 1.35 + 1.0 * sin(pi * i / 10)) for i in range(11)]; q = [(1.1, 0, 0)] + q + [(-1.1, 0, 0)]
    for a, b in zip(q, q[1:]): p.capsula("creme", a, b, 0.05, seg=6); p.pedra("verde", tuple((u + v) / 2 for u, v in zip(a, b)), (0.2, 0.2, 0.24 if a[2] > 1.3 else 0.55), div=1, ruido=0.2)
    [flor(p, x * 1.0, -0.2, z, 0.12, ("rosa", "amarelo", "roxo", "rosa2", "laranja")[i % 5], "creme") for i, (x, _, z) in enumerate([(1.1, 0, 0.45), (1.12, 0, 0.95)] + q[1:-1] + [(-1.12, 0, 0.95), (-1.1, 0, 0.45)])]
with k.peca("jardim_abobora_risonha") as p: abobora(p, 0, 0, 0, 0.55, cara=True); abobora(p, 0.62, -0.18, 0, 0.26, cara=True); p.cone("vermelho", (0.03, 0, 0.8), 0.33, 0.15, 0.36, seg=8, rot=(0, 12, 0)); p.capsula("vermelho", (0.06, 0, 0.96), (0.32, 0, 0.88), 0.14, 0.06, seg=7); p.esfera("creme", (0.4, 0, 0.82), 0.075, seg=6)

# ---------------------------------------------------------------- o que cai (mais ou menos 0,7 m, centro na origem)
with k.peca("cai_presente") as p:
    presente(p, 0, 0, -0.35, 0.5, 0.42, "vermelho", "amarelo"); p.esfera("creme", (0, 0, 0.72), (0.52, 0.52, 0.34), seg=10, corte=lambda c: c.z < 0.72, espessura=0.02); [p.capsula("corda", (0.46 * cos(a), 0.46 * sin(a), 0.74), (0.12 * cos(a), 0.12 * sin(a), 0.14), 0.012, seg=4) for a in (0.8, 2.4, 3.9, 5.5)]
with k.peca("cai_estrela") as p: estrela(p, "luz", 0, 0, 0, 0.46, 0.2); estrela(p, "ouro", 0, 0, 0, 0.52, 0.12)
with k.peca("cai_carvao") as p: p.pedra("preto", (0, 0, 0), (0.34, 0.3, 0.3), div=1, ruido=0.25); p.pedra("cinza", (0.18, -0.12, 0.2), 0.14, div=1, ruido=0.25); p.pedra("brasa", (-0.1, -0.24, 0.02), 0.1, div=1, ruido=0.2)
with k.peca("cai_serpentina") as p:
    for j, c in enumerate(("rosa", "azul")): [p.capsula(c, (0.24 * cos(i * 0.9 + j * 3), 0.24 * sin(i * 0.9 + j * 3), -0.45 + i * 0.1), (0.24 * cos(i * 0.9 + 0.9 + j * 3), 0.24 * sin(i * 0.9 + 0.9 + j * 3), -0.35 + i * 0.1), 0.045, seg=4) for i in range(9)]
    p.torno("amarelo", [(0.1, -0.1), (0.24, -0.1), (0.24, 0.1), (0.1, 0.1)], seg=10, pos=(0, 0, 0.5))
with k.peca("cai_pandeiro") as p: p.torno("vermelho", [(0.36, -0.09), (0.44, -0.09), (0.44, 0.09), (0.36, 0.09)], seg=12, rot=(70, 0, 0)); p.torno("creme", [(0.0, 0.05), (0.38, 0.05), (0.38, 0.08), (0.0, 0.08)], seg=12, rot=(70, 0, 0)); [p.esfera("ouro", (0.43 * cos(a), 0.43 * sin(a) * 0.36, 0.43 * sin(a) * 0.94), 0.09, seg=6) for a in (i * pi / 3 for i in range(6))]; estrela(p, "amarelo", 0, -0.12, 0.03, 0.2, 0.05)
with k.peca("cai_balde") as p: p.torno("azul", [(0.0, -0.3), (0.22, -0.3), (0.34, 0.24), (0.38, 0.26), (0.31, 0.24), (0.0, 0.14)], seg=10); p.cone("neve", (0, 0, 0.17), 0.3, 0.31, 0.03, seg=10); [p.casco("azul2", [(0.1 * cos(a), 0.1 * sin(a), 0.2), (0.3 * cos(a + 0.3), 0.3 * sin(a + 0.3), 0.2), (0.3 * cos(a - 0.3), 0.3 * sin(a - 0.3), 0.2), (0.34 * cos(a), 0.34 * sin(a), 0.5)]) for a in (0.5, 2.6, 4.7)]
with k.peca("cai_folha") as p: p.casco("laranja", [(0, 0, 0.48), (-0.32, 0.03, 0.12), (0.32, 0.03, 0.12), (-0.2, -0.03, -0.22), (0.2, -0.03, -0.22), (0, -0.07, 0.05), (0, 0.07, 0.05)]); p.capsula("vermelho2", (0, -0.075, 0.4), (0, -0.05, -0.48), 0.028, seg=4); [p.capsula("vermelho2", (0, -0.085, z), (s * 0.2, -0.045, z + 0.13), 0.018, seg=4) for z in (-0.08, 0.1) for s in (-1, 1)]
with k.peca("cai_maca") as p: [p.esfera("vermelho", (0.09 * cos(i * pi / 2 + 0.8), 0.09 * sin(i * pi / 2 + 0.8), 0), (0.28, 0.28, 0.33), seg=9) for i in range(4)]; p.capsula("tronco", (0, 0, 0.26), (0.05, 0, 0.5), 0.03, seg=5); p.casco("verde3", [(0.04, 0, 0.42), (0.2, -0.08, 0.5), (0.2, 0.08, 0.5), (0.38, 0, 0.46), (0.2, 0, 0.54)]); p.esfera("luz", (-0.14, -0.26, 0.14), (0.06, 0.03, 0.08), seg=6)
with k.peca("cai_noz") as p: p.esfera("marrom", (0, 0, 0), (0.28, 0.28, 0.32), seg=9); p.torno("tronco", [(0.31, 0.02), (0.34, 0.06), (0.24, 0.26), (0, 0.32)], seg=9); p.cone("tronco", (0, 0, -0.36), 0.0, 0.08, 0.14, seg=6); p.capsula("tronco", (0, 0, 0.3), (0.06, 0, 0.48), 0.04, seg=5)
with k.peca("cai_pipoca") as p: [p.pedra("creme" if i % 3 else "amarelo", (0.2 * cos(i * 2.4) * (1 if i else 0), 0.2 * sin(i * 2.4) * (1 if i else 0), 0.16 * ((i % 3) - 1)), 0.22, div=1, ruido=0.18) for i in range(7)]; p.pedra("palha2", (0, -0.12, -0.18), 0.12, div=1, ruido=0.1)
with k.peca("cai_milho_ouro") as p: p.esfera("luz", (0, 0, 0.08), (0.17, 0.17, 0.42), seg=9); [p.esfera("ouro", (0.17 * cos(a), 0.17 * sin(a), z), 0.055, seg=5) for z in (-0.08, 0.06, 0.2) for a in (i * pi / 4 for i in range(8))]; [p.casco("verde", [(0.04 * s, 0, -0.42), (s * 0.24, -0.12, -0.08), (s * 0.24, 0.12, -0.08), (s * 0.34, 0, 0.26), (s * 0.12, 0, -0.1)]) for s in (-1, 1)]
with k.peca("cai_buscape") as p: p.capsula("vermelho", (-0.2, 0, -0.1), (0.2, 0, 0.1), 0.13, seg=7); p.torno("amarelo", [(0.135, -0.04), (0.145, 0), (0.135, 0.04)], seg=7, rot=(0, 64, 0)); p.capsula("corda", (0.3, 0, 0.16), (0.42, 0, 0.32), 0.022, seg=4); p.esfera("brasa", (0.44, 0, 0.35), 0.1, seg=6); [p.cone("fogo", (0.44 + 0.13 * cos(a), 0, 0.35 + 0.13 * sin(a)), 0.045, 0, 0.14, seg=4, rot=(0, 90 - a * 180 / pi, 0)) for a in (0, 1.3, 2.6, 3.9, 5.2)]
with k.peca("cai_flor") as p: flor(p, 0, 0, 0, 0.27, "rosa", "amarelo", n=6)
with k.peca("cai_girassol") as p: [p.casco("luz", [(0.18 * cos(a - 0.2), -0.03, 0.18 * sin(a - 0.2)), (0.18 * cos(a + 0.2), -0.03, 0.18 * sin(a + 0.2)), (0.52 * cos(a), 0, 0.52 * sin(a)), (0.3 * cos(a), -0.08, 0.3 * sin(a)), (0.3 * cos(a), 0.05, 0.3 * sin(a))]) for a in (i * pi / 6 for i in range(12))]; p.esfera("marrom", (0, -0.04, 0), (0.23, 0.11, 0.23), seg=10)
with k.peca("cai_abelha") as p: p.esfera("amarelo", (0, 0, 0), (0.3, 0.22, 0.22), seg=9); [p.torno("preto", [(r, -0.035), (r + 0.015, 0), (r, 0.035)], seg=9, pos=(x, 0, 0), rot=(0, 90, 0)) for x, r in ((-0.02, 0.222), (0.13, 0.202))]; p.cone("preto", (0.36, 0, 0), 0.05, 0.0, 0.16, seg=5, rot=(0, 90, 0)); [p.esfera("neve", (0.02, s * 0.2, 0.24), (0.12, 0.17, 0.05), rot=(s * 35, 0, 0), seg=7) for s in (-1, 1)]; [p.esfera("preto", (-0.25, s * 0.1, 0.05), 0.045, seg=6) for s in (-1, 1)]; [p.capsula("preto", (-0.2, s * 0.07, 0.18), (-0.33, s * 0.1, 0.34), 0.014, seg=4) for s in (-1, 1)]
with k.peca("cai_doce") as p: p.esfera("roxo", (0, 0, 0), 0.25, seg=9); [p.casco("laranja", [(s * 0.2, 0, 0), (s * 0.46, -0.07, 0.19), (s * 0.46, 0.07, 0.19), (s * 0.5, 0, 0), (s * 0.46, -0.07, -0.19), (s * 0.46, 0.07, -0.19)]) for s in (-1, 1)]; [p.torno("laranja", [(r, -0.03), (r + 0.015, 0), (r, 0.03)], seg=9, pos=(x, 0, 0), rot=(0, 90, 0)) for x, r in ((-0.09, 0.238), (0.09, 0.238))]
with k.peca("cai_gorro_saci") as p: p.torno("luz", [(0.32, -0.3), (0.38, -0.24), (0.32, -0.16)], seg=11); p.cone("vermelho", (0, 0, -0.02), 0.33, 0.2, 0.36, seg=10); p.capsula("vermelho", (0, 0, 0.14), (0.26, 0, 0.3), 0.2, 0.1, seg=8); p.esfera("luz", (0.38, 0, 0.26), 0.11, seg=7)
with k.peca("cai_meia") as p: p.capsula("verde3", (0, 0, 0.36), (0, 0, -0.1), 0.14, seg=8); p.capsula("verde3", (0, 0, -0.14), (-0.28, 0, -0.24), 0.15, 0.13, seg=8); p.torno("creme", [(0.15, 0.26), (0.175, 0.32), (0.15, 0.42)], seg=9); [p.torno("roxo", [(0.143, -0.03), (0.152, 0), (0.143, 0.03)], seg=9, pos=(0, 0, z)) for z in (0.02, 0.15)]; p.esfera("creme", (-0.36, 0, -0.26), 0.09, seg=6); [p.capsula("verde", (x, -0.05, 0.5), (x + 0.05, -0.05, 0.75), 0.018, seg=4) for x in (-0.12, 0.05)]
k.exportar(sys.argv[1])
