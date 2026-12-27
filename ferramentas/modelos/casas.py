"""As casas em cada nivel, as salas maiores, os moveis, o quintal e os enfeites de telhado. A frente e -Y (no jogo, +Z).
A casa da vila so cresce para cima e para tras: a porta fica sempre no mesmo lugar."""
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
    "palha": "#d8b45c", "aqua": "#5cc8f0", "laranja": "#ee8a35", "piso": "#8a5c38",
}, 0.8)
R, S_, C_, PI2 = math.radians, math.sin, math.cos, math.pi * 2
CORES = ("vermelho", "amarelo", "azul", "rosa", "laranja", "roxo")


# ---------------------------------------------------------------- casa da vila
def floreira(p, x, y, z, w=1.1, giro=0):
    p.caixa("madeira", (x, y, z), (w, 0.3, 0.24), rot=(0, 0, giro), bisel=0.03)
    for i in range(4):
        d = -w * 0.36 + i * w * 0.24
        p.pedra(CORES[(i + round(x * 3)) % 6], (x + d * C_(R(giro)), y + d * S_(R(giro)), z + 0.18), 0.12, div=1)

def chamine(p, x, y, z0, z1, w=0.75):
    p.caixa("pedra", (x, y, (z0 + z1) / 2), (w, w, z1 - z0), bisel=0.05)
    p.caixa("pedra2", (x, y, z1), (w + 0.2, w + 0.2, 0.22), bisel=0.05)

def redonda(p, x, y, z, r=0.38):  # janela de sotao
    p.cone("madeira", (x, y, z), r + 0.1, r + 0.1, 0.14, rot=(90, 0, 0), seg=10)
    p.cone("vidro", (x, y - 0.05, z), r, r, 0.12, rot=(90, 0, 0), seg=10)
    p.caixa("madeira2", (x, y - 0.12, z), (r * 2, 0.05, 0.06), bisel=0); p.caixa("madeira2", (x, y - 0.12, z), (0.06, 0.05, r * 2), bisel=0)

def soleira(p):
    p.caixa("pedra", (0, -2.85, 0.02), (1.8, 0.9, 0.2), bisel=0.05)

def gateira(p, x, y, z, lado=1):  # aguinha com janela no meio do telhado
    p.caixa("parede", (x, y, z), (0.9, 1.0, 0.95), bisel=0)
    p.caixa("vidro", (x + lado * 0.46, y, z + 0.06), (0.08, 0.62, 0.6), bisel=0); p.caixa("madeira2", (x + lado * 0.5, y, z + 0.06), (0.05, 0.06, 0.6), bisel=0)
    for s in (1, -1):
        p.caixa("telhado", (x + lado * 0.05, y + s * 0.32, z + 0.66), (1.3, 0.86, 0.1), rot=(-s * 34, 0, 0), bisel=0.02)

def mastro(p, x, y, z, h=1.5, cor="tecido", lado=1):
    p.capsula("madeira2", (x, y, z), (x, y, z + h), 0.04, seg=5)
    p.placa(cor, [(0, 0), (lado * 1.0, -0.26), (0, -0.56)], 0.03, pos=(x, y, z + h - 0.05)); p.esfera("ouro", (x, y, z + h), 0.07, seg=6)

def torre_redonda(p, x, y, r, alto, cone=2.2, mat="parede", janelas=((-90, 0.6),)):
    p.cone("pedra", (x, y, 0.35), r + 0.18, r + 0.1, 1.5, seg=10)
    p.cone(mat, (x, y, alto / 2), r, r, alto, seg=10)
    p.cone("madeira2", (x, y, alto - 0.05), r + 0.12, r + 0.12, 0.2, seg=10)
    p.cone("telhado", (x, y, alto + cone / 2), r + 0.42, 0.0, cone, seg=10); p.cone("telhado", (x, y, alto + 0.05), r + 0.5, r + 0.42, 0.16, seg=10)
    for a, f in janelas:
        p.caixa("vidro", (x + (r - 0.02) * C_(R(a)), y + (r - 0.02) * S_(R(a)), alto * f), (0.44, 0.14, 0.74), rot=(0, 0, a + 90), bisel=0)
        p.caixa("madeira", (x + r * C_(R(a)), y + r * S_(R(a)), alto * f - 0.42), (0.64, 0.2, 0.1), rot=(0, 0, a + 90), bisel=0.02)

with k.peca("casa_n1") as p:
    paredes(p, 5.6, 4.6, 2.8); telhado(p, 5.6, 4.6, 2.75, 2.1); porta(p, 0, -2.3, mat="porta")
    janela(p, -1.8, -2.3, 1.5); janela(p, 1.8, -2.3, 1.5); janela(p, 2.8, 0, 1.5, 90, 1.0); janela(p, -2.8, 0, 1.5, -90, 1.0)
    chamine(p, 1.7, 1.1, 3.2, 5.6); soleira(p); floreira(p, -1.8, -2.55, 0.92)
with k.peca("casa_n2") as p:  # telhado mais alto, sotao com janela e alpendre na porta
    paredes(p, 5.6, 4.6, 3.0); telhado(p, 5.6, 4.6, 2.95, 3.0); porta(p, 0, -2.3, mat="porta")
    janela(p, -1.8, -2.3, 1.5); janela(p, 1.8, -2.3, 1.5); janela(p, 2.8, 0, 1.5, 90, 1.0); janela(p, -2.8, 0, 1.5, -90, 1.0)
    redonda(p, 0, -2.3, 4.25); gateira(p, 1.75, 0.2, 4.15); gateira(p, -1.75, 0.2, 4.15, -1)
    chamine(p, 1.2, 1.5, 3.4, 6.7); soleira(p); floreira(p, -1.8, -2.55, 0.92); floreira(p, 1.8, -2.55, 0.92)
    for x in (-0.95, 0.95):
        p.caixa("madeira2", (x, -3.0, 1.25), (0.14, 0.14, 2.5), bisel=0.02)
    p.caixa("telhado", (0, -2.85, 2.62), (2.5, 1.3, 0.12), rot=(-14, 0, 0), bisel=0.03); p.caixa("madeira2", (0, -3.02, 2.42), (2.2, 0.12, 0.14), bisel=0.02)
with k.peca("casa_n3") as p:  # sobrado: andar de cima avancado, sacada e puxado atras
    paredes(p, 5.6, 4.6, 2.9); paredes(p, 6.0, 5.0, 2.6, z0=2.9, base=False); telhado(p, 6.0, 5.0, 5.45, 2.3); porta(p, 0, -2.3, mat="porta")
    paredes(p, 4.4, 2.9, 2.7, cy=3.6); telhado(p, 4.4, 2.9, 2.65, 1.5, cy=3.6, beiral=0.25)
    for x in (-1.8, 1.8):
        janela(p, x, -2.3, 1.45); janela(p, x, -2.5, 4.3, 0, 0.8, 0.9); floreira(p, x, -2.6, 0.9); floreira(p, x, -2.8, 3.68)
    p.caixa("porta", (0, -2.55, 4.1), (0.95, 0.12, 1.9), bisel=0.02); p.caixa("vidro", (0, -2.62, 4.4), (0.6, 0.06, 0.9), bisel=0)  # porta da sacada
    p.caixa("madeira", (0, -2.95, 3.06), (1.9, 0.95, 0.12), bisel=0.02)
    for i in range(6):
        p.caixa("madeira2", (-0.85 + i * 0.34, -3.36, 3.45), (0.07, 0.07, 0.7), bisel=0)
    p.caixa("madeira", (0, -3.36, 3.84), (1.95, 0.12, 0.1), bisel=0.02)
    for s in (1, -1):
        p.caixa("madeira", (s * 0.92, -2.95, 3.84), (0.1, 0.9, 0.1), bisel=0.02); p.capsula("madeira2", (s * 0.85, -2.32, 2.4), (s * 0.85, -3.25, 3.0), 0.07, seg=5)
        janela(p, s * 2.8, 0, 1.45, s * 90, 1.0); janela(p, s * 3.0, -0.2, 4.3, s * 90, 0.9, 0.9); janela(p, s * 2.2, 3.7, 1.45, s * 90, 0.9)
        for a in (-1, 1):  # vigas em X no andar de cima
            p.caixa("madeira2", (s * 2.55, -2.5, 4.2), (0.12, 0.1, 2.5), rot=(0, a * 20, 0), bisel=0)
    redonda(p, 0, -2.5, 6.35, 0.32); chamine(p, 1.9, 1.2, 5.6, 8.6); chamine(p, -1.2, 4.2, 2.8, 5.0, 0.6); soleira(p)
with k.peca("casa_n4") as p:  # casarao: torreao redondo, varanda com colunas e ala dos fundos com dois andares
    paredes(p, 5.6, 4.6, 3.0); paredes(p, 6.0, 5.0, 2.7, z0=3.0, base=False); telhado(p, 6.0, 5.0, 5.65, 2.6); porta(p, 0, -2.3, 1.3, 2.25, mat="porta")
    paredes(p, 5.2, 4.2, 4.6, cy=4.3); telhado(p, 5.2, 4.2, 4.55, 1.9, cy=4.3, beiral=0.3)
    torre_redonda(p, -2.35, -1.75, 1.05, 7.0, 2.6, janelas=((-90, 0.22), (-90, 0.62), (-90, 0.86), (180, 0.62), (180, 0.3)))
    for s in (1, -1):
        p.cone("neve", (s * 1.15, -3.1, 1.35), 0.17, 0.14, 2.7, seg=8); p.caixa("pedra", (s * 1.15, -3.1, 0.12), (0.5, 0.5, 0.3), bisel=0.03); p.caixa("neve", (s * 1.15, -3.1, 2.68), (0.44, 0.44, 0.14), bisel=0.02)
    p.caixa("madeira", (0, -2.95, 2.82), (3.0, 1.2, 0.16), bisel=0.03)
    p.placa("parede", [(-1.5, 0), (1.5, 0), (0, 0.75)], 0.3, pos=(0, -3.3, 2.9)); p.pedra("ouro", (0, -3.5, 3.15), (0.2, 0.05, 0.2), div=1, ruido=0)
    for s in (1, -1):
        p.caixa("telhado", (s * 0.8, -2.98, 3.32), (1.86, 1.25, 0.1), rot=(0, s * 27, 0), bisel=0.02)
    janela(p, 1.85, -2.3, 1.5, 0, 1.0, 1.1); janela(p, 1.85, -2.5, 4.5, 0, 0.9, 1.0); janela(p, 0, -2.5, 4.6, 0, 0.9, 1.0); floreira(p, 1.85, -2.6, 0.82, 1.2); floreira(p, 1.85, -2.8, 3.86); floreira(p, 0, -2.8, 3.96)
    janela(p, 2.8, 0, 1.5, 90, 1.1, 1.1); janela(p, -2.8, 0.8, 1.5, -90, 1.1, 1.1); janela(p, 3.0, 0, 4.4, 90, 1.0, 1.0); janela(p, -3.0, 0.8, 4.4, -90, 1.0, 1.0)
    for y in (3.4, 5.2):
        for s in (1, -1):
            janela(p, s * 2.6, y, 1.4, s * 90, 0.8, 0.9); janela(p, s * 2.6, y, 3.4, s * 90, 0.8, 0.8)
    chamine(p, 2.0, 1.3, 5.8, 9.1); chamine(p, 1.6, 5.3, 4.6, 7.2, 0.65); soleira(p); mastro(p, -2.35, -1.75, 9.5, 1.2)
with k.peca("casa_n5") as p:  # castelinho: muros de pedra, duas torres na frente, uma alta atras e ameias
    paredes(p, 5.6, 4.6, 4.4); paredes(p, 5.0, 4.2, 5.4, cy=4.3)
    p.caixa("pedra", (0, 0, 0.55), (5.75, 4.75, 1.5), bisel=0.04); p.caixa("pedra2", (0, 0, 4.45), (5.95, 4.95, 0.3), bisel=0.04)
    for i in range(6):
        p.caixa("pedra", (-2.45 + i * 0.98, -2.36, 4.85), (0.5, 0.3, 0.55), bisel=0.03)
    for s in (1, -1):
        for i in range(4):
            p.caixa("pedra", (s * 2.86, -1.4 + i * 1.0, 4.85), (0.3, 0.5, 0.55), bisel=0.03)
        torre_redonda(p, s * 2.35, -1.75, 1.0, 6.6, 2.5, "pedra" if s > 0 else "pedra", ((-90, 0.3), (-90, 0.68), (0 if s > 0 else 180, 0.5)))
        for y in (3.3, 5.2):
            janela(p, s * 2.5, y, 1.8, s * 90, 0.8, 1.0); janela(p, s * 2.5, y, 4.0, s * 90, 0.8, 1.0)
        janela(p, s * 2.8, 0.7, 2.0, s * 90, 0.9, 1.2); mastro(p, s * 2.35, -1.75, 9.0, 1.1, "tecido", s)
        p.placa("tecido", [(-0.36, 0), (0.36, 0), (0.36, -1.35), (0, -1.7), (-0.36, -1.35)], 0.05, pos=(s * 1.12, -2.42, 4.2)); p.pedra("ouro", (s * 1.12, -2.47, 3.5), (0.17, 0.04, 0.17), div=1, ruido=0)
    telhado(p, 3.8, 3.6, 4.6, 2.0, beiral=0.1, cy=0.35); telhado(p, 5.0, 4.2, 5.35, 2.0, cy=4.3, beiral=0.3)
    torre_redonda(p, 0, 4.6, 1.25, 9.4, 3.0, "parede", ((-90, 0.86), (0, 0.8), (180, 0.8), (90, 0.8))); mastro(p, 0, 4.6, 12.3, 1.5, "ouro")
    porta(p, 0, -2.42, 1.4, 2.35, mat="porta"); p.cone("pedra2", (0, -2.44, 2.62), 0.95, 0.95, 0.24, rot=(90, 0, 0), seg=12); p.cone("vidro", (0, -2.5, 3.5), 0.5, 0.5, 0.16, rot=(90, 0, 0), seg=10)
    for a in range(5):
        p.capsula("madeira2", (0, -2.6, 3.5), (0.48 * C_(a * PI2 / 5 + 0.3), -2.6, 3.5 + 0.48 * S_(a * PI2 / 5 + 0.3)), 0.03, seg=4)
    p.caixa("pedra", (0, -2.85, 0.02), (2.2, 0.9, 0.2), bisel=0.05); p.caixa("tecido", (0, -2.85, 0.13), (1.1, 0.95, 0.04), bisel=0)
    for s in (1, -1):
        p.cone("pedra2", (s * 1.0, -2.95, 0.35), 0.24, 0.3, 0.7, seg=8); p.cone("folha", (s * 1.0, -2.95, 1.1), 0.34, 0.03, 1.1, seg=7)

# ---------------------------------------------------------------- casas compradas: o que cada nivel acrescenta
with k.peca("mais_lago_2") as p:  # mirante em cima e boias coloridas
    p.caixa("madeira", (0, 0.35, 4.9), (2.6, 2.2, 0.14), bisel=0.02); p.caixa("parede", (0, 0.45, 5.6), (2.0, 1.6, 1.4), bisel=0); janela(p, 0, -0.38, 5.65, 0, 1.0, 0.8); telhado(p, 2.0, 1.6, 6.25, 0.95, cy=0.45, beiral=0.25)
    for x in (-1.2, 1.2):
        for y in (-0.65, 1.35):
            p.capsula("madeira2", (x, y, 3.4), (x, y, 5.5), 0.07, seg=5)
    for i, c in enumerate(("vermelho", "tecido2", "azul")):
        p.torno(c, [(0.16, 0), (0.28, -0.07), (0.3, 0), (0.28, 0.07), (0.16, 0)], seg=10, pos=(-1.95 + i * 0.0, -1.62, 2.5 - i * 0.1) if i == 0 else (1.95, -1.62, 2.5 - (i - 1) * 0.66), rot=(90, 0, 0))
with k.peca("mais_lago_3") as p:  # pier com lampioes e um farolzinho
    p.cone("tecido2", (-3.05, 1.4, 2.6), 0.75, 0.55, 5.2, seg=10)
    for z in (1.4, 3.4):
        p.cone("vermelho", (-3.05, 1.4, z), 0.76 - z * 0.03, 0.72 - z * 0.03, 0.8, seg=10)
    p.cone("madeira2", (-3.05, 1.4, 5.25), 0.8, 0.8, 0.14, seg=10); p.cone("vidro", (-3.05, 1.4, 5.75), 0.42, 0.42, 0.85, seg=8); p.cone("telhado", (-3.05, 1.4, 6.5), 0.72, 0, 0.75, seg=10)
    for i in range(4):
        p.capsula("madeira2", (2.55, -3.1 + i * 0.55, 1.5), (2.55, -3.1 + i * 0.55, 2.3), 0.04, seg=5) if i % 3 == 0 else None
    for x in (-2.55, 2.55):
        p.capsula("madeira2", (x, -3.1, 1.5), (x, -3.1, 2.7), 0.06, seg=5); p.pedra("vidro", (x, -3.1, 2.86), (0.16, 0.16, 0.2), div=1, ruido=0)
with k.peca("mais_arvore_2") as p:  # ponte e uma segunda plataforma com rede
    p.cone("madeira", (3.3, 1.2, 4.4), 1.5, 1.4, 0.18, seg=9); p.cone("tronco", (3.3, 1.2, 2.2), 0.4, 0.3, 4.4, seg=7)
    for i in range(6):
        p.caixa("madeira", (1.0 + i * 0.34, 0.6 + i * 0.05, 4.5 - S_(i / 5 * 3.14) * 0.22), (0.26, 0.8, 0.07), bisel=0.01)
    for i in range(7):
        a = i * PI2 / 7; p.capsula("madeira2", (3.3 + 1.35 * C_(a), 1.2 + 1.35 * S_(a), 4.4), (3.3 + 1.35 * C_(a), 1.2 + 1.35 * S_(a), 5.1), 0.05, seg=5)
    p.cone("telhado", (3.3, 1.2, 7.0), 1.7, 0.0, 1.3, seg=9); p.capsula("tronco", (3.3, 1.2, 4.4), (3.3, 1.2, 6.9), 0.14, seg=6)
with k.peca("mais_arvore_3") as p:  # observatorio no topo
    p.cone("tronco", (-1.2, 0.8, 7.4), 0.35, 0.3, 2.6, seg=7); p.cone("madeira", (-1.2, 0.8, 8.6), 1.5, 1.6, 0.2, seg=10); p.cone("parede", (-1.2, 0.8, 9.3), 1.15, 1.15, 1.3, seg=10); p.esfera("telhado", (-1.2, 0.8, 9.95), 1.25, seg=10)
    p.capsula("ouro", (-1.2, 0.2, 10.2), (-0.7, -1.2, 11.2), 0.2, 0.26, seg=8)
    for i in range(6):
        a = i * PI2 / 6; p.pedra(CORES[i], (-1.2 + 1.55 * C_(a), 0.8 + 1.55 * S_(a), 8.35), 0.13, div=1, ruido=0)
with k.peca("mais_chale_2") as p:  # sauna de barril e pilha de lenha
    p.cone("madeira", (4.6, 0.6, 1.05), 1.05, 1.05, 2.4, rot=(90, 0, 0), seg=12)
    for y in (-0.4, 0.6, 1.6):
        p.cone("metal", (4.6, y, 1.05), 1.09, 1.09, 0.1, rot=(90, 0, 0), seg=12)
    p.caixa("porta", (4.6, -0.62, 0.95), (0.7, 0.1, 1.4), bisel=0.02); p.caixa("vidro", (4.6, -0.68, 1.2), (0.3, 0.05, 0.3), bisel=0); p.capsula("preto", (4.6, 1.2, 1.9), (4.6, 1.2, 2.9), 0.1, seg=6); p.caixa("neve", (4.6, 0.6, 2.1), (1.0, 2.3, 0.14), bisel=0.05)
with k.peca("mais_chale_3") as p:  # ala nova com telhado de neve e urso de gelo
    paredes(p, 3.0, 3.6, 2.6, cx=-4.6, cy=0.8); telhado(p, 3.0, 3.6, 2.55, 2.0, "neve", cx=-4.6, cy=0.8); janela(p, -4.6, -1.0, 1.5, 0, 1.0, 1.0); janela(p, -6.1, 0.8, 1.5, -90, 1.0, 1.0); redonda(p, -4.6, -1.0, 3.2, 0.3)
    p.esfera("brilho", (3.9, -2.6, 0.55), 0.55, seg=8); p.esfera("brilho", (3.9, -2.75, 1.3), 0.38, seg=8); p.esfera("brilho", (3.66, -2.7, 1.62), 0.13, seg=6, esp=False); p.esfera("brilho", (4.14, -2.7, 1.62), 0.13, seg=6); p.pedra("brilho", (3.9, -3.1, 1.22), 0.14, div=1, ruido=0)
with k.peca("mais_torre_2") as p:  # torrinha pendurada com cristais
    p.cone("parede", (2.55, 0.3, 5.2), 0.95, 0.95, 2.4, seg=9); p.cone("pedra3", (2.55, 0.3, 3.6), 0.1, 0.95, 0.9, seg=9); p.cone("telhado", (2.55, 0.3, 7.3), 1.3, 0, 1.9, seg=9); p.caixa("vidro", (2.55, -0.64, 5.3), (0.4, 0.1, 0.8), bisel=0)
    for x, y, h, g in ((3.6, -1.6, 1.3, 10), (3.9, -1.2, 0.8, -16), (3.3, -2.0, 0.7, 18)):
        p.cone("roxo", (x, y, h / 2), 0.2, 0.02, h, rot=(g, g * 0.6, 0), seg=6)
with k.peca("mais_torre_3") as p:  # aneis de pedra que flutuam e o portal no alto
    for i in range(9):
        a = i * PI2 / 9; p.caixa("pedra3", (3.0 * C_(a), 3.0 * S_(a), 7.6 + 0.2 * S_(a * 3)), (0.7, 0.34, 0.5), rot=(0, 0, math.degrees(a) + 90), bisel=0.05); p.pedra("fogo", (3.0 * C_(a + 0.35), 3.0 * S_(a + 0.35), 7.7), 0.13, div=1, ruido=0)
    p.torno("ouro", [(0.8, -0.09), (0.98, -0.09), (0.98, 0.09), (0.8, 0.09), (0.8, -0.09)], seg=12, pos=(0, 0, 11.6), rot=(90, 0, 0)); p.cone("brilho", (0, 0, 11.6), 0.8, 0.8, 0.05, rot=(90, 0, 0), seg=12)

# ---------------------------------------------------------------- lado de dentro
def sala(p, l, f, luxo):
    n = round(l)
    for i in range(n):
        p.caixa("piso", (-l / 2 + (i + 0.5) * l / n, 0, -0.06), (l / n - 0.02, f, 0.12), bisel=0.02)
    y, x = f / 2, l / 2
    p.caixa("parede", (0, y + 0.05, 1.8), (l + 0.2, 0.2, 3.6), bisel=0); p.caixa("parede", (x + 0.05, 0, 1.8), (0.2, f, 3.6), bisel=0, esp=True)
    p.caixa("madeira", (0, y - 0.06, 0.55), (l, 0.07, 1.1), bisel=0); p.caixa("madeira", (x - 0.06, 0, 0.55), (0.07, f, 1.1), bisel=0, esp=True)
    for z in (0.12, 1.12, 3.5):
        p.caixa("madeira2", (0, y - 0.08, z), (l, 0.1, 0.2 if z != 1.12 else 0.1), bisel=0.02); p.caixa("madeira2", (x - 0.08, 0, z), (0.1, f, 0.2 if z != 1.12 else 0.1), bisel=0.02, esp=True)
    p.caixa("madeira2", (0, -y - 0.05, 0.1), (l + 0.2, 0.2, 0.35), bisel=0.03)
    for s in (1, -1):
        p.caixa("madeira2", (s * x, y, 1.8), (0.34, 0.34, 3.8), bisel=0.03)
    m = 3 if not luxo else 4
    for i in range(m):
        q = -x + (i + 0.5) * l / m
        janela(p, q, y - 0.02, 2.15, 0, 1.4, 1.5)
        if i:
            p.caixa("madeira2", (-x + i * l / m, y - 0.1, 1.8), (0.2, 0.16, 3.6), bisel=0.02)
    if luxo:
        for s in (1, -1):
            for yy in (-2.2, 2.0):
                janela(p, s * (x - 0.02), yy, 2.15, s * 90 + 180, 1.3, 1.5)
        p.caixa("ouro", (0, y - 0.13, 3.28), (l, 0.05, 0.08), bisel=0); p.caixa("ouro", (x - 0.13, 0, 3.28), (0.05, f, 0.08), bisel=0, esp=True)

with k.peca("sala2") as p:
    sala(p, 13, 10, False)
with k.peca("sala3") as p:
    sala(p, 16, 12, True)

# ---------------------------------------------------------------- moveis
def pes(p, x, y, h, mat="madeira2", w=0.1):
    for a in (-1, 1):
        for b in (-1, 1):
            p.caixa(mat, (a * x, b * y, h / 2), (w, w, h), bisel=0.02)

with k.peca("movel_cama_casal") as p:
    p.caixa("madeira", (0, 0, 0.25), (2.0, 2.3, 0.3), bisel=0.04); p.placa("madeira2", [(-1.05, 0), (1.05, 0), (1.05, 1.1), (0.5, 1.4), (-0.5, 1.4), (-1.05, 1.1)], 0.14, pos=(0, 1.15, 0.1)); p.pedra("vermelho", (0, 1.05, 1.15), (0.2, 0.06, 0.2), div=1, ruido=0)
    p.caixa("tecido2", (0, 0, 0.48), (1.9, 2.15, 0.24), bisel=0.08); p.caixa("azul", (0, -0.32, 0.56), (1.98, 1.5, 0.24), bisel=0.09); p.caixa("tecido2", (0, 0.3, 0.62), (1.98, 0.3, 0.18), bisel=0.06)
    for s in (1, -1):
        p.caixa("neve", (s * 0.48, 0.78, 0.68), (0.8, 0.44, 0.2), bisel=0.08)
with k.peca("movel_beliche") as p:
    for z, c in ((0.42, "verde"), (1.65, "laranja")):
        p.caixa("madeira", (0, 0, z), (1.3, 2.2, 0.16), bisel=0.03); p.caixa("tecido2", (0, 0, z + 0.16), (1.2, 2.1, 0.2), bisel=0.06); p.caixa(c, (0, -0.3, z + 0.22), (1.26, 1.4, 0.2), bisel=0.07); p.caixa("neve", (0, 0.78, z + 0.32), (0.8, 0.4, 0.16), bisel=0.06)
    for a in (-1, 1):
        for b in (-1, 1):
            p.caixa("madeira2", (a * 0.66, b * 1.1, 1.15), (0.12, 0.12, 2.3), bisel=0.02)
    for i in range(5):
        p.caixa("madeira", (0.75, -0.72, 0.4 + i * 0.36), (0.07, 0.5, 0.07), bisel=0.01)
    p.caixa("madeira2", (0.75, -0.47, 1.1), (0.07, 0.07, 2.1), bisel=0.01); p.caixa("madeira2", (0.75, -0.97, 1.1), (0.07, 0.07, 2.1), bisel=0.01); p.caixa("madeira", (-0.68, 0, 2.05), (0.07, 2.1, 0.12), bisel=0.01)
with k.peca("movel_sofa") as p:
    p.caixa("azul", (0, 0.02, 0.3), (1.9, 0.85, 0.34), bisel=0.08); p.caixa("azul", (0, 0.36, 0.66), (1.9, 0.26, 0.8), bisel=0.1)
    for s in (1, -1):
        p.caixa("azul", (s * 0.95, 0, 0.45), (0.24, 0.9, 0.62), bisel=0.09); p.caixa("tecido2", (s * 0.42, -0.06, 0.52), (0.8, 0.62, 0.16), bisel=0.06)
    p.caixa("amarelo", (-0.62, 0.12, 0.76), (0.42, 0.16, 0.42), rot=(-14, 12, 0), bisel=0.06); pes(p, 0.8, 0.3, 0.14)
with k.peca("movel_poltrona") as p:
    p.caixa("vermelho", (0, 0, 0.34), (0.86, 0.8, 0.34), bisel=0.08); p.caixa("vermelho", (0, 0.34, 0.82), (0.86, 0.24, 1.0), rot=(-6, 0, 0), bisel=0.1); p.caixa("vermelho", (0.43, -0.02, 0.5), (0.2, 0.8, 0.5), bisel=0.08, esp=True)
    p.caixa("tecido2", (0, -0.08, 0.54), (0.62, 0.6, 0.14), bisel=0.06); pes(p, 0.36, 0.3, 0.18)
    for x in (-0.18, 0.18):
        for z in (0.85, 1.08):
            p.pedra("ouro", (x, 0.2, z), 0.035, div=1, ruido=0)
with k.peca("movel_mesa_jantar") as p:
    p.caixa("madeira", (0, 0, 0.78), (2.7, 1.2, 0.1), bisel=0.03); pes(p, 1.15, 0.45, 0.76, w=0.14); p.caixa("tecido", (0, 0, 0.84), (0.7, 1.24, 0.03), bisel=0)
    p.cone("tecido2", (0, 0, 0.9), 0.26, 0.34, 0.07, seg=10); p.esfera("laranja", (0, 0, 1.04), 0.2, seg=8); p.capsula("laranja", (0.16, -0.06, 1.02), (0.32, -0.1, 0.95), 0.06, seg=6)
    for x in (-0.95, 0.95):
        for y in (-0.36, 0.36):
            p.cone("neve", (x, y, 0.85), 0.14, 0.17, 0.04, seg=9); p.cone("ouro", (x + 0.26, y, 0.92), 0.05, 0.07, 0.16, seg=7)
        for y in (-0.95, 0.95):
            p.caixa("madeira", (x, y, 0.45), (0.46, 0.46, 0.07), bisel=0.02); p.caixa("madeira", (x, y + (0.2 if y > 0 else -0.2), 0.78), (0.46, 0.06, 0.6), bisel=0.02); [p.caixa("madeira2", (x + a * 0.17, y + b * 0.17, 0.21), (0.06, 0.06, 0.42), bisel=0) for a in (-1, 1) for b in (-1, 1)]
with k.peca("movel_fogao") as p:
    p.caixa("preto", (0, 0, 0.52), (1.2, 0.8, 0.9), bisel=0.05); p.caixa("metal", (0, 0, 1.0), (1.3, 0.9, 0.08), bisel=0.02); p.caixa("vermelho", (0.2, -0.41, 0.55), (0.62, 0.06, 0.5), bisel=0.03); p.caixa("fogo", (0.2, -0.45, 0.55), (0.4, 0.04, 0.26), bisel=0); p.caixa("metal", (-0.35, -0.42, 0.55), (0.24, 0.05, 0.4), bisel=0.02)
    p.capsula("preto", (0.42, 0.2, 1.0), (0.42, 0.2, 2.6), 0.12, seg=8); p.cone("metal", (-0.28, -0.05, 1.2), 0.26, 0.26, 0.32, seg=10); p.cone("laranja", (-0.28, -0.05, 1.36), 0.22, 0.22, 0.03, seg=10); p.cone("preto", (0.3, -0.15, 1.08), 0.22, 0.26, 0.07, seg=10); p.capsula("preto", (0.5, -0.2, 1.1), (0.8, -0.32, 1.12), 0.03, seg=5)
    pes(p, 0.5, 0.3, 0.14, "preto")
with k.peca("movel_violao") as p:
    p.capsula("madeira2", (-0.24, 0.12, 0), (0, 0.16, 0.75), 0.03, seg=5); p.capsula("madeira2", (0.24, 0.12, 0), (0, 0.16, 0.75), 0.03, seg=5); p.capsula("madeira2", (0, 0.36, 0), (0, 0.16, 0.75), 0.03, seg=5)
    p.cone("laranja", (0, 0, 0.42), 0.3, 0.3, 0.14, rot=(80, 0, 0), seg=12); p.cone("laranja", (0, 0.06, 0.78), 0.22, 0.22, 0.14, rot=(80, 0, 0), seg=12); p.cone("preto", (0, -0.05, 0.62), 0.09, 0.09, 0.05, rot=(80, 0, 0), seg=9)
    p.caixa("madeira2", (0, 0.13, 1.25), (0.09, 0.06, 0.9), rot=(-10, 0, 0), bisel=0.01); p.caixa("madeira", (0, 0.22, 1.74), (0.17, 0.06, 0.24), rot=(-10, 0, 0), bisel=0.02); p.caixa("madeira2", (0, -0.07, 0.34), (0.22, 0.05, 0.05), bisel=0)
with k.peca("movel_piano") as p:
    p.caixa("preto", (0, 0.12, 0.72), (1.7, 0.6, 1.2), bisel=0.04); p.caixa("preto", (0, -0.28, 0.72), (1.7, 0.5, 0.12), bisel=0.02); p.caixa("neve", (0, -0.34, 0.8), (1.5, 0.28, 0.05), bisel=0)
    for i in range(14):
        if i % 7 not in (2, 6):
            p.caixa("preto", (-0.67 + i * 0.105, -0.28, 0.85), (0.05, 0.16, 0.05), bisel=0)
    for s in (1, -1):
        p.caixa("preto", (s * 0.76, -0.4, 0.33), (0.1, 0.1, 0.66), bisel=0.02); p.cone("ouro", (s * 0.6, 0.0, 1.4), 0.06, 0.04, 0.16, seg=7); p.capsula("tecido2", (s * 0.6, 0, 1.46), (s * 0.6, 0, 1.62), 0.035, seg=6); p.cone("fogo", (s * 0.6, 0, 1.72), 0.035, 0, 0.12, seg=5)
    p.caixa("tecido2", (0, -0.12, 1.12), (0.5, 0.04, 0.34), rot=(-14, 0, 0), bisel=0); p.caixa("vermelho", (0, -1.0, 0.48), (0.8, 0.4, 0.12), bisel=0.04); pes_ = [p.caixa("preto", (a * 0.32, -1.0 + b * 0.13, 0.21), (0.06, 0.06, 0.42), bisel=0) for a in (-1, 1) for b in (-1, 1)]
with k.peca("movel_aquario") as p:
    p.caixa("madeira", (0, 0, 0.36), (1.4, 0.6, 0.72), bisel=0.04); p.caixa("madeira2", (0, 0, 1.52), (1.44, 0.64, 0.08), bisel=0.02); p.caixa("palha", (0, 0, 0.78), (1.32, 0.52, 0.1), bisel=0)
    for a in (-1, 1):
        for b in (-1, 1):
            p.caixa("madeira2", (a * 0.68, b * 0.28, 1.12), (0.06, 0.06, 0.8), bisel=0)
    p.caixa("aqua", (0, 0.22, 1.12), (1.3, 0.05, 0.7), bisel=0)
    for x, z, c, s in ((-0.35, 1.2, "laranja", 1), (0.3, 1.05, "amarelo", -1), (0.05, 1.32, "rosa", 1)):
        p.esfera(c, (x, 0, z), 0.09, seg=7); p.placa(c, [(0, 0), (-0.13 * s, 0.09), (-0.13 * s, -0.09)], 0.02, pos=(x - 0.06 * s, 0, z)); p.esfera("preto", (x + 0.05 * s, -0.08, z + 0.02), 0.015, seg=5)
    for x, h in ((-0.55, 0.5), (0.5, 0.42), (0.58, 0.3), (-0.45, 0.32)):
        p.cone("folha", (x, 0.05, 0.82 + h / 2), 0.05, 0.01, h, rot=(0, 8, 0), seg=5)
    p.cone("pedra", (0.12, 0.08, 0.92), 0.16, 0.08, 0.22, seg=7)
with k.peca("movel_banheira") as p:
    p.torno("neve", [(0.0, 0.16), (0.42, 0.16), (0.62, 0.4), (0.68, 0.78), (0.76, 0.8), (0.76, 0.72), (0.7, 0.36), (0.46, 0.08), (0, 0.08)], seg=14, esc=(1.25, 0.78)); p.cone("aqua", (0, 0, 0.64), 0.63, 0.63, 0.05, seg=14, esc=(1.25, 0.78))
    for i in range(7):
        a = i * 0.9; p.esfera("neve", (0.5 * C_(a) * (0.6 + i % 2 * 0.4), 0.3 * S_(a), 0.7), 0.1 + (i % 3) * 0.03, seg=7)
    p.capsula("ouro", (0.85, 0, 0.6), (0.85, 0, 1.12), 0.04, seg=6); p.capsula("ouro", (0.85, 0, 1.12), (0.62, 0, 1.06), 0.04, seg=6); p.esfera("amarelo", (-0.35, -0.12, 0.76), 0.1, seg=7); p.esfera("amarelo", (-0.35, -0.2, 0.88), 0.065, seg=7); p.cone("laranja", (-0.35, -0.29, 0.87), 0.03, 0.0, 0.06, rot=(90, 0, 0), seg=5)
    for a in (-1, 1):
        for b in (-1, 1):
            p.pedra("ouro", (a * 0.55, b * 0.3, 0.07), 0.09, div=1, ruido=0)
with k.peca("movel_relogio") as p:
    p.caixa("madeira", (0, 0, 0.2), (0.66, 0.46, 0.4), bisel=0.04); p.caixa("madeira", (0, 0, 1.0), (0.48, 0.34, 1.4), bisel=0.03); p.caixa("madeira", (0, 0, 1.92), (0.66, 0.46, 0.6), bisel=0.04); p.placa("madeira2", [(-0.38, 0), (0.38, 0), (0, 0.32)], 0.44, pos=(0, 0, 2.22))
    p.cone("neve", (0, -0.24, 1.92), 0.23, 0.23, 0.04, rot=(90, 0, 0), seg=12); p.caixa("preto", (0, -0.27, 1.98), (0.03, 0.02, 0.15), bisel=0); p.caixa("preto", (0.05, -0.27, 1.92), (0.12, 0.02, 0.03), bisel=0); p.caixa("preto", (0, -0.18, 1.0), (0.32, 0.03, 1.1), bisel=0); p.capsula("ouro", (0, -0.21, 1.5), (0.04, -0.21, 0.8), 0.015, seg=5); p.cone("ouro", (0.04, -0.22, 0.75), 0.1, 0.1, 0.03, rot=(90, 0, 0), seg=10); p.esfera("ouro", (0, 0, 2.56), 0.06, seg=6)
with k.peca("movel_abajur") as p:
    p.cone("madeira2", (0, 0, 0.04), 0.2, 0.16, 0.08, seg=10); p.capsula("ouro", (0, 0, 0.05), (0, 0, 1.3), 0.025, seg=6); p.torno("amarelo", [(0.3, 1.15), (0.17, 1.55), (0.15, 1.55), (0.28, 1.15)], seg=9); p.esfera("vidro", (0, 0, 1.32), 0.11, seg=7)
with k.peca("movel_tapete_redondo") as p:
    for r, c, z in ((1.35, "roxo", 0.012), (1.12, "tecido2", 0.016), (0.95, "rosa", 0.02), (0.5, "amarelo", 0.024)):
        p.cone(c, (0, 0, z), r, r, 0.025, seg=16)
    for i in range(8):
        a = i * PI2 / 8; p.placa("neve", [(-0.08, 0), (0, 0.16), (0.08, 0), (0, -0.16)], 0.02, pos=(0.73 * C_(a), 0.73 * S_(a), 0.036), rot=(-90, 0, math.degrees(a) + 90))
with k.peca("movel_tapete_urso") as p:
    p.placa("tronco", [(-0.45, -0.9), (0.45, -0.9), (0.62, -0.5), (1.2, -0.75), (1.25, -0.45), (0.72, 0.0), (0.72, 0.45), (1.15, 0.8), (0.95, 1.05), (0.4, 0.85), (-0.4, 0.85), (-0.95, 1.05), (-1.15, 0.8), (-0.72, 0.45), (-0.72, 0.0), (-1.25, -0.45), (-1.2, -0.75), (-0.62, -0.5)], 0.05, pos=(0, 0, 0.03), rot=(-90, 0, 0))
    p.esfera("tronco", (0, -1.05, 0.2), 0.32, seg=9); p.pedra("palha", (0, -1.34, 0.14), (0.16, 0.16, 0.11), div=1, ruido=0); p.pedra("preto", (0, -1.49, 0.18), 0.05, div=1, ruido=0); p.esfera("tronco", (0.24, -0.95, 0.44), 0.1, seg=6, esp=True); p.esfera("preto", (0.12, -1.33, 0.29), 0.035, seg=5, esp=True)
with k.peca("movel_manequim") as p:
    p.cone("madeira2", (0, 0, 0.04), 0.28, 0.24, 0.08, seg=10); p.capsula("madeira2", (0, 0, 0.06), (0, 0, 0.7), 0.04, seg=6); p.torno("tecido2", [(0.2, 0.68), (0.24, 0.85), (0.17, 1.05), (0.27, 1.32), (0.2, 1.46), (0.07, 1.52)], seg=10, esc=(1, 0.72)); p.esfera("tecido2", (0, 0, 1.72), 0.2, seg=9)
    p.placa("azul", [(-0.26, 0), (0.26, 0), (0.3, -0.5), (-0.3, -0.5)], 0.08, pos=(0, 0.16, 1.4)); p.cone("vermelho", (0, 0, 1.92), 0.3, 0.3, 0.03, seg=10); p.cone("vermelho", (0, 0, 2.02), 0.19, 0.15, 0.2, seg=9); p.caixa("ouro", (0, 0, 1.95), (0.32, 0.36, 0.04), bisel=0)
with k.peca("movel_barril") as p:
    p.torno("madeira", [(0.0, 0), (0.28, 0), (0.36, 0.42), (0.28, 0.85), (0, 0.85)], seg=11); p.cone("metal", (0, 0, 0.2), 0.335, 0.345, 0.07, seg=11); p.cone("metal", (0, 0, 0.65), 0.345, 0.335, 0.07, seg=11); p.capsula("madeira2", (0, -0.32, 0.3), (0, -0.46, 0.28), 0.03, seg=5)
with k.peca("movel_biombo") as p:
    for i, (x, g) in enumerate(((-0.62, 28), (0, -28), (0.62, 28))):
        p.caixa("madeira2", (x, 0, 0.95), (0.74, 0.06, 1.8), rot=(0, 0, g), bisel=0.02); p.caixa("tecido2", (x, 0, 0.98), (0.6, 0.08, 1.55), rot=(0, 0, g), bisel=0); c = C_(R(g)); p.pedra(("rosa", "vermelho", "rosa")[i], (x, -0.06, 1.2), (0.16 * c, 0.05, 0.16), div=1, ruido=0); p.capsula("folha", (x, -0.06, 0.5), (x + 0.04, -0.06, 1.1), 0.02, seg=4)
with k.peca("movel_cama_pet") as p:
    p.torno("laranja", [(0.3, 0.02), (0.5, 0.05), (0.52, 0.2), (0.42, 0.24), (0.32, 0.12)], seg=12); p.cone("tecido2", (0, 0, 0.07), 0.4, 0.4, 0.1, seg=12); p.capsula("neve", (-0.12, -0.05, 0.2), (0.14, 0.05, 0.2), 0.05, seg=6); [p.esfera("neve", (x, y, 0.2), 0.06, seg=6) for x, y in ((-0.16, -0.1), (-0.16, 0.0), (0.18, 0.1), (0.18, 0.0))]
with k.peca("movel_globo") as p:
    p.cone("madeira2", (0, 0, 0.05), 0.3, 0.24, 0.1, seg=10); p.capsula("madeira2", (0, 0, 0.1), (0, 0, 0.62), 0.05, seg=6); p.esfera("azul", (0, 0, 1.02), 0.34, seg=12)
    p.torno("ouro", [(0.38, -0.02), (0.42, -0.02), (0.42, 0.02), (0.38, 0.02), (0.38, -0.02)], seg=14, pos=(0, 0, 1.02), rot=(68, 0, 0))
    for a, z, s in ((0.3, 0.12, 0.16), (1.9, -0.05, 0.2), (3.4, 0.16, 0.14), (4.7, -0.1, 0.17), (5.5, 0.2, 0.1)):
        q = math.sqrt(0.34 ** 2 - z * z); p.pedra("verde", (q * C_(a) * 0.93, q * S_(a) * 0.93, 1.02 + z), (s, s, s * 0.8), div=1, ruido=0.2)
with k.peca("movel_fliperama") as p:
    p.placa("roxo", [(-0.45, 0), (0.4, 0), (0.4, 1.9), (-0.32, 1.9), (-0.32, 1.62), (-0.05, 1.5), (-0.18, 0.98), (-0.45, 0.88)], 0.08, pos=(-0.42, 0, 0), rot=(0, 0, 90)); p.placa("roxo", [(-0.45, 0), (0.4, 0), (0.4, 1.9), (-0.32, 1.9), (-0.32, 1.62), (-0.05, 1.5), (-0.18, 0.98), (-0.45, 0.88)], 0.08, pos=(0.42, 0, 0), rot=(0, 0, 90))
    p.caixa("preto", (0, 0.16, 0.95), (0.78, 0.44, 1.85), bisel=0); p.caixa("preto", (0, -0.2, 0.44), (0.78, 0.4, 0.85), bisel=0); p.caixa("brilho", (0, -0.12, 1.25), (0.66, 0.05, 0.46), rot=(-14, 0, 0), bisel=0); p.caixa("amarelo", (0, -0.24, 1.76), (0.76, 0.1, 0.24), bisel=0.02); p.caixa("metal", (0, -0.32, 0.94), (0.76, 0.3, 0.05), rot=(18, 0, 0), bisel=0)
    p.capsula("preto", (-0.2, -0.34, 0.95), (-0.2, -0.36, 1.08), 0.02, seg=5); p.esfera("vermelho", (-0.2, -0.36, 1.11), 0.05, seg=6); [p.pedra(c, (0.06 + i * 0.12, -0.36, 0.97), 0.035, div=1, ruido=0) for i, c in enumerate(("verde", "amarelo", "azul"))]
    [p.caixa(c, (x, -0.17, z), (0.07, 0.03, 0.07), rot=(-14, 0, 0), bisel=0) for x, z, c in ((-0.18, 1.14, "vermelho"), (0.0, 1.32, "amarelo"), (0.18, 1.22, "verde"), (0.1, 1.14, "rosa"))]

# de parede: as costas ficam em y = 0 e a peca vem para a frente; a altura e do jogo
def moldura(p, w, h):
    p.caixa("ouro", (0, -0.03, 0), (w + 0.18, 0.06, h + 0.18), bisel=0.02)
with k.peca("movel_quadro") as p:
    moldura(p, 1.15, 0.8); p.caixa("aqua", (0, -0.05, 0.1), (1.15, 0.05, 0.6), bisel=0); p.caixa("verde", (0, -0.055, -0.24), (1.15, 0.05, 0.32), bisel=0); p.esfera("amarelo", (0.38, -0.05, 0.24), 0.08, seg=8)
    for x, c in ((-0.35, "vermelho"), (0.0, "azul"), (0.32, "laranja")):
        p.caixa("tecido2", (x, -0.09, -0.12), (0.2, 0.03, 0.18), bisel=0); p.placa(c, [(-0.14, 0), (0.14, 0), (0, 0.15)], 0.04, pos=(x, -0.09, -0.03))
with k.peca("movel_quadro2") as p:
    moldura(p, 0.85, 1.05); p.caixa("roxo", (0, -0.05, 0), (0.85, 0.05, 1.05), bisel=0); p.esfera("tecido2", (0.2, -0.05, 0.32), 0.09, seg=8)
    p.placa("azul", [(-0.42, 0), (0.42, 0), (0.1, 0.62), (-0.2, 0.4)], 0.03, pos=(0, -0.09, -0.5)); p.placa("neve", [(-0.02, 0.4), (0.21, 0.4), (0.1, 0.62)], 0.035, pos=(0, -0.093, -0.5)); p.placa("folha", [(-0.42, 0), (0.42, 0), (0.42, 0.12), (0.1, 0.22), (-0.42, 0.1)], 0.035, pos=(0, -0.1, -0.52))
with k.peca("movel_brasao") as p:
    p.placa("vermelho", [(-0.42, 0.4), (0.42, 0.4), (0.42, -0.1), (0, -0.55), (-0.42, -0.1)], 0.08, pos=(0, -0.08, 0), bisel=0.03); p.placa("ouro", [(-0.5, 0.48), (0.5, 0.48), (0.5, -0.14), (0, -0.66), (-0.5, -0.14)], 0.05, pos=(0, -0.03, 0)); p.placa("tecido2", [(-0.06, 0.4), (0.06, 0.4), (0.06, -0.48), (0, -0.54), (-0.06, -0.48)], 0.03, pos=(0, -0.13, 0))
    for s in (1, -1):
        p.caixa("metal", (0, -0.17 - s * 0.01, 0.0), (0.07, 0.03, 1.5), rot=(0, s * 42, 0), bisel=0.01); p.caixa("madeira2", (-s * 0.47, -0.18, -0.52), (0.26, 0.05, 0.06), rot=(0, s * 42, 0), bisel=0.01)
with k.peca("movel_prateleira") as p:
    for z in (0.0, 0.55):
        p.caixa("madeira", (0, -0.15, z), (1.3, 0.3, 0.06), bisel=0.02); p.caixa("madeira2", (0.5, -0.1, z - 0.1), (0.06, 0.18, 0.14), bisel=0.01, esp=True)
    for x, c, h in ((-0.5, "vermelho", 0.3), (-0.4, "azul", 0.26), (-0.3, "amarelo", 0.32), (-0.18, "roxo", 0.28)):
        p.caixa(c, (x, -0.14, 0.03 + h / 2), (0.08, 0.2, h), bisel=0.01)
    p.cone("aqua", (0.2, -0.15, 0.14), 0.1, 0.05, 0.22, seg=8); p.cone("verde", (0.45, -0.15, 0.12), 0.08, 0.08, 0.18, seg=8); p.cone("laranja", (-0.35, -0.15, 0.66), 0.1, 0.13, 0.16, seg=8); [p.capsula("folha", (-0.35, -0.15, 0.72), (-0.35 + 0.16 * C_(i), -0.15 + 0.08 * S_(i), 0.95), 0.03, 0.01, seg=4) for i in range(0, 6)]; p.esfera("ouro", (0.3, -0.15, 0.7), 0.1, seg=8)
with k.peca("movel_cabeca_dragao") as p:
    p.placa("madeira2", [(-0.5, 0.5), (0.5, 0.5), (0.55, 0), (0, -0.7), (-0.55, 0)], 0.1, pos=(0, -0.05, 0), bisel=0.03); p.casco("azul", [(-0.28, -0.1, -0.2), (0.28, -0.1, -0.2), (-0.32, -0.1, 0.3), (0.32, -0.1, 0.3), (-0.24, -0.7, 0.28), (0.24, -0.7, 0.28), (-0.2, -0.75, -0.02), (0.2, -0.75, -0.02)], bisel=0.03)
    p.casco("azul", [(-0.2, -0.65, 0.2), (0.2, -0.65, 0.2), (-0.13, -1.25, 0.1), (0.13, -1.25, 0.1), (-0.2, -0.65, 0.0), (0.2, -0.65, 0.0), (-0.12, -1.25, 0.0), (0.12, -1.25, 0.0)], bisel=0.02); p.casco("aqua", [(-0.16, -0.6, -0.12), (0.16, -0.6, -0.12), (-0.1, -1.12, -0.2), (0.1, -1.12, -0.2), (-0.16, -0.6, -0.24), (0.16, -0.6, -0.24)], bisel=0.02)
    p.cone("tecido2", (0.22, -0.12, 0.62), 0.09, 0.0, 0.7, rot=(-38, 14, 0), seg=6, esp=True); p.pedra("amarelo", (0.21, -0.66, 0.2), 0.08, div=1, ruido=0, esp=True); p.pedra("preto", (0.23, -0.71, 0.2), (0.03, 0.03, 0.06), div=1, ruido=0, esp=True)
    for y in (-0.78, -0.94, -1.1):
        p.cone("neve", (0.12, y, -0.05), 0.03, 0.0, 0.13, rot=(180, 0, 0), seg=4, esp=True)

# ---------------------------------------------------------------- quintal
def flor(p, x, y, z, c, r=0.09, h=0.28):
    p.capsula("folha", (x, y, z), (x, y, z + h), 0.016, seg=4)
    for i in range(5):
        a = i * PI2 / 5; p.esfera(c, (x + r * 0.8 * C_(a), y + r * 0.8 * S_(a), z + h), r * 0.55, seg=5)
    p.esfera("amarelo" if c != "amarelo" else "laranja", (x, y, z + h + 0.03), r * 0.45, seg=5)

with k.peca("jardim_cerquinha") as p:
    for i in range(5):
        x = -0.72 + i * 0.36; p.placa("neve", [(-0.11, 0), (0.11, 0), (0.11, 0.62), (0, 0.78), (-0.11, 0.62)], 0.06, pos=(x, 0, 0))
    for z in (0.22, 0.52):
        p.caixa("neve", (0, 0.05, z), (1.8, 0.05, 0.09), bisel=0.01)
with k.peca("jardim_cerca_viva") as p:
    p.caixa("folha", (0, 0, 0.42), (1.8, 0.62, 0.84), bisel=0.12); [p.pedra("folha2", (-0.7 + i * 0.35, -0.2 + (i % 2) * 0.3, 0.84), 0.2, div=1) for i in range(5)]; [p.pedra("rosa", (x, -0.33, z), 0.06, div=1) for x, z in ((-0.6, 0.5), (-0.1, 0.65), (0.4, 0.4), (0.7, 0.68))]
with k.peca("jardim_flores") as p:
    p.casco("terra", [(-0.8, -0.35, 0), (0.8, -0.35, 0), (0.9, 0.2, 0), (0.5, 0.5, 0), (-0.6, 0.5, 0), (-0.9, 0.1, 0), (-0.5, 0, 0.14), (0.5, 0, 0.14)], bisel=0.03)
    [p.pedra("pedra", (1.0 * C_(i * PI2 / 11), 0.52 * S_(i * PI2 / 11) + 0.06, 0.06), 0.12, div=1) for i in range(11)]
    for i in range(12):
        a = i * 2.4; q = 0.2 + i * 0.045; flor(p, q * 1.05 * C_(a), q * 0.55 * S_(a) + 0.05, 0.06, CORES[i % 6], 0.1, 0.24 + (i % 3) * 0.08)
with k.peca("jardim_tulipas") as p:
    p.caixa("madeira", (0, 0, 0.12), (1.9, 0.7, 0.24), bisel=0.03); p.caixa("terra", (0, 0, 0.24), (1.75, 0.56, 0.06), bisel=0)
    for i in range(14):
        x, y = -0.75 + (i % 7) * 0.25, -0.14 + (i // 7) * 0.28; h = 0.36 + (i * 7 % 5) * 0.03; p.capsula("folha", (x, y, 0.24), (x, y, 0.24 + h), 0.018, seg=4); p.torno(("vermelho", "amarelo", "roxo", "rosa")[(i % 7 + i // 7) % 4], [(0.02, 0), (0.09, 0.05), (0.07, 0.17), (0.0, 0.12)], seg=6, pos=(x, y, 0.22 + h)); p.placa("folha2", [(-0.03, 0), (0.03, 0), (0.05, 0.2), (0.02, 0.3)], 0.01, pos=(x + 0.04, y, 0.24), rot=(0, 14, i * 50))
with k.peca("jardim_roseira") as p:
    p.pedra("folha", (0, 0, 0.5), (0.55, 0.52, 0.5), div=2, ruido=0.12); p.pedra("folha2", (0.15, -0.1, 0.8), (0.35, 0.33, 0.28), div=1)
    for i in range(11):
        a, z = i * 2.4, 0.3 + (i % 5) * 0.15; q = 0.54 - abs(z - 0.5) * 0.5; p.pedra("vermelho" if i % 3 else "rosa", (q * C_(a), q * S_(a), z), 0.09, div=1, ruido=0.15)
def arvore(p, copa, chao=None, frutas=None, alto=1.9):
    p.cone("tronco", (0, 0, alto * 0.5), 0.2, 0.13, alto, seg=7); p.capsula("tronco", (0, 0, alto * 0.7), (0.5, 0.1, alto * 1.12), 0.08, 0.05, seg=5); p.capsula("tronco", (0, 0, alto * 0.75), (-0.45, -0.1, alto * 1.15), 0.08, 0.05, seg=5)
    for x, y, z, r in ((0, 0, 1.0, 0.95), (0.62, 0.1, 0.72, 0.62), (-0.6, -0.12, 0.76, 0.66), (0.1, 0.55, 0.7, 0.58), (-0.1, -0.52, 0.72, 0.56)):
        p.pedra(copa[0] if r > 0.6 else copa[1], (x, y, alto + z * 0.72), (r, r, r * 0.8), div=2, ruido=0.13)
    if chao:
        [p.pedra(chao, (C_(i * 2.4) * (0.5 + i * 0.07), S_(i * 2.4) * (0.5 + i * 0.07), 0.02), (0.07, 0.07, 0.02), div=1, ruido=0) for i in range(12)]
with k.peca("jardim_ipe") as p:
    arvore(p, ("amarelo", "amarelo"), "amarelo", alto=2.1)
with k.peca("jardim_cerejeira") as p:
    arvore(p, ("rosa", "rosa"), "rosa", alto=1.8)
with k.peca("jardim_jabuticabeira") as p:
    arvore(p, ("folha", "folha2"), alto=1.7); [p.pedra("preto", (0.2 * C_(i * 2.1), 0.2 * S_(i * 2.1), 0.3 + i * 0.11), 0.07, div=1, ruido=0) for i in range(12)]
with k.peca("jardim_banco_jardim") as p:
    for i in range(3):
        p.caixa("madeira", (0, -0.16 + i * 0.16, 0.46), (1.5, 0.13, 0.06), bisel=0.01)
    for z in (0.68, 0.86):
        p.caixa("madeira", (0, 0.24, z), (1.5, 0.05, 0.13), rot=(-8, 0, 0), bisel=0.01)
    p.caixa("preto", (0.6, 0, 0.22), (0.08, 0.44, 0.44), bisel=0.02, esp=True); p.caixa("preto", (0.6, 0.27, 0.65), (0.07, 0.06, 0.55), rot=(-8, 0, 0), bisel=0.01, esp=True)
with k.peca("jardim_luz_jardim") as p:
    p.cone("pedra2", (0, 0, 0.08), 0.2, 0.16, 0.16, seg=8); p.capsula("preto", (0, 0, 0.1), (0, 0, 1.75), 0.045, seg=6); p.cone("preto", (0, 0, 1.78), 0.13, 0.17, 0.06, seg=6); p.cone("vidro", (0, 0, 1.98), 0.13, 0.17, 0.34, seg=6); p.cone("preto", (0, 0, 2.24), 0.24, 0.0, 0.2, seg=6)
with k.peca("jardim_caixa_correio") as p:
    p.caixa("madeira2", (0, 0, 0.5), (0.1, 0.1, 1.0), bisel=0.01); p.caixa("vermelho", (0, 0, 1.12), (0.3, 0.5, 0.26), bisel=0.02); p.capsula("vermelho", (0, -0.2, 1.25), (0, 0.2, 1.25), 0.15, seg=8); p.caixa("neve", (0, -0.27, 1.14), (0.2, 0.03, 0.05), bisel=0); p.caixa("amarelo", (0.18, 0.05, 1.32), (0.03, 0.04, 0.26), bisel=0); p.caixa("amarelo", (0.18, -0.02, 1.42), (0.03, 0.16, 0.1), bisel=0)
with k.peca("jardim_gnomo") as p:
    p.cone("azul", (0, 0, 0.24), 0.2, 0.13, 0.36, seg=9); p.caixa("madeira2", (0, 0, 0.2), (0.4, 0.4, 0.05), bisel=0.01); p.esfera("rosa", (0, -0.02, 0.5), 0.13, seg=8); p.pedra("neve", (0, -0.1, 0.4), (0.13, 0.09, 0.17), div=1, ruido=0.1); p.cone("vermelho", (0, 0.02, 0.76), 0.16, 0.0, 0.42, rot=(8, 6, 0), seg=8); p.pedra("rosa", (0, -0.16, 0.5), 0.035, div=1, ruido=0); p.esfera("preto", (0.05, -0.13, 0.54), 0.017, seg=5, esp=True); p.caixa("preto", (0.08, -0.05, 0.04), (0.12, 0.22, 0.08), bisel=0.03, esp=True)
    p.capsula("madeira2", (0.24, -0.08, 0.02), (0.24, -0.08, 0.62), 0.015, seg=4); p.pedra("vidro", (0.24, -0.08, 0.56), 0.06, div=1, ruido=0)
with k.peca("jardim_espantalho") as p:
    p.capsula("madeira2", (0, 0, 0), (0, 0, 1.5), 0.05, seg=5); p.capsula("madeira2", (-0.7, 0, 1.2), (0.7, 0, 1.2), 0.045, seg=5); p.caixa("azul", (0, 0, 1.0), (0.5, 0.28, 0.6), bisel=0.05); p.capsula("azul", (0.2, 0, 1.2), (0.55, 0, 1.18), 0.1, seg=6, esp=True); p.esfera("palha", (0, 0, 1.55), 0.2, seg=8); p.cone("madeira", (0, 0, 1.72), 0.36, 0.34, 0.03, seg=9); p.cone("madeira", (0, 0, 1.84), 0.2, 0.08, 0.24, seg=8); p.caixa("vermelho", (0, 0, 1.75), (0.36, 0.36, 0.05), bisel=0); [p.capsula("palha", (s * 0.6, 0, 1.18), (s * (0.78), a, 1.12 + b), 0.018, seg=4) for s in (1, -1) for a, b in ((0.06, 0.08), (-0.06, 0), (0, -0.08))]; p.esfera("preto", (0.07, -0.18, 1.59), 0.025, seg=5, esp=True)
    p.pedra("preto", (0.62, 0, 1.32), (0.09, 0.13, 0.08), div=1, ruido=0); p.pedra("preto", (0.62, -0.12, 1.42), 0.06, div=1, ruido=0); p.cone("laranja", (0.62, -0.2, 1.42), 0.025, 0, 0.08, rot=(90, 0, 0), seg=4)
with k.peca("jardim_varal_roupa") as p:
    p.capsula("madeira2", (1.3, 0, 0), (1.3, 0, 1.75), 0.05, seg=5, esp=True); p.capsula("tecido2", (-1.3, 0, 1.68), (1.3, 0, 1.68), 0.012, seg=4)
    p.placa("vermelho", [(-0.3, 0), (0.3, 0), (0.36, -0.18), (0.24, -0.2), (0.24, -0.6), (-0.24, -0.6), (-0.24, -0.2), (-0.36, -0.18)], 0.03, pos=(-0.8, 0, 1.68)); p.placa("neve", [(-0.32, 0), (0.32, 0), (0.32, -0.72), (-0.32, -0.7)], 0.02, pos=(0, 0, 1.68)); p.placa("azul", [(-0.2, 0), (0.2, 0), (0.22, -0.62), (0.05, -0.62), (0, -0.2), (-0.05, -0.62), (-0.22, -0.62)], 0.03, pos=(0.6, 0, 1.68)); p.placa("amarelo", [(-0.06, 0), (0.06, 0), (0.06, -0.24), (-0.14, -0.3), (-0.14, -0.2)], 0.03, pos=(1.02, 0, 1.68))
with k.peca("jardim_barraca") as p:
    p.caixa("madeira", (0, -0.1, 0.45), (1.8, 0.8, 0.9), bisel=0.03)
    for a in (-1, 1):
        for b in (-1, 1):
            p.capsula("madeira2", (a * 0.86, b * 0.48, 0), (a * 0.86, b * 0.48, 2.05), 0.045, seg=5)
    for i in range(6):
        p.caixa("verde" if i % 2 else "neve", (-0.85 + i * 0.34, -0.08, 2.1), (0.34, 1.35, 0.06), rot=(-10, 0, 0), bisel=0)
    for i in range(3):
        p.caixa("madeira2", (-0.56 + i * 0.56, -0.14, 0.96), (0.5, 0.55, 0.12), rot=(12, 0, 0), bisel=0.01); [p.pedra(("vermelho", "laranja", "verde")[i], (-0.7 + i * 0.56 + (j % 3) * 0.14, -0.3 + (j // 3) * 0.2, 1.06 + (j // 3) * 0.02), 0.08, div=1, ruido=0.05) for j in range(6)]
with k.peca("jardim_hortinha") as p:
    p.caixa("madeira", (0, 0, 0.13), (2.2, 1.5, 0.26), bisel=0.03); p.caixa("terra", (0, 0, 0.25), (2.04, 1.34, 0.08), bisel=0)
    for i in range(4):
        x = -0.75 + i * 0.5
        for j in range(3):
            y = -0.42 + j * 0.42
            if i == 0: p.pedra("folha2", (x, y, 0.38), (0.17, 0.17, 0.13), div=1, ruido=0.2); p.pedra("folha", (x, y, 0.44), 0.08, div=1)
            elif i == 1: p.cone("laranja", (x, y, 0.3), 0.06, 0.05, 0.08, seg=6); [p.capsula("folha", (x, y, 0.32), (x + 0.1 * C_(a), y + 0.1 * S_(a), 0.56), 0.02, 0.008, seg=4) for a in (0, 2, 4)]
            elif i == 2: p.capsula("madeira2", (x, y, 0.28), (x, y, 0.9), 0.015, seg=4); p.pedra("folha", (x, y, 0.62), (0.13, 0.13, 0.25), div=1, ruido=0.2); [p.pedra("vermelho", (x + 0.12 * C_(a), y + 0.12 * S_(a), 0.55 + a * 0.05), 0.05, div=1, ruido=0) for a in (0, 2, 4)]
            else: p.pedra("laranja", (x, y, 0.38), (0.15, 0.15, 0.11), div=1, ruido=0.05); p.capsula("folha", (x, y, 0.46), (x + 0.03, y, 0.54), 0.02, seg=4)
with k.peca("jardim_churrasqueira") as p:
    p.caixa("telhado", (0, 0, 0.42), (1.2, 0.75, 0.84), bisel=0.03); p.caixa("preto", (0, -0.32, 0.4), (0.7, 0.14, 0.5), bisel=0.01); p.caixa("pedra2", (0, 0, 0.88), (1.32, 0.86, 0.1), bisel=0.02); p.caixa("telhado", (0, 0.28, 1.3), (1.2, 0.2, 0.8), bisel=0.02); p.caixa("telhado", (0.52, 0, 1.3), (0.16, 0.7, 0.8), bisel=0.02, esp=True); p.caixa("telhado", (0, 0.05, 1.95), (0.7, 0.6, 0.6), bisel=0.03, topo=(0.6, 0.6)); p.caixa("telhado", (0, 0.05, 2.5), (0.42, 0.4, 0.7), bisel=0.02)
    p.caixa("fogo", (0, 0, 0.96), (0.84, 0.46, 0.06), bisel=0); [p.capsula("metal", (-0.4, -0.2 + i * 0.13, 1.16), (0.4, -0.2 + i * 0.13, 1.16), 0.012, seg=4) for i in range(4)]
    for i in range(3):
        y = -0.18 + i * 0.16; p.capsula("metal", (-0.55, y, 1.2), (0.45, y, 1.2), 0.012, seg=4); [p.caixa(("tronco", "vermelho", "tronco", "verde")[j], (-0.24 + j * 0.15, y, 1.2), (0.12, 0.11, 0.11), rot=(j * 20, 0, 0), bisel=0.02) for j in range(4)]
with k.peca("jardim_mesa_picnic") as p:
    p.caixa("madeira", (0, 0, 0.76), (1.7, 0.9, 0.08), bisel=0.02); p.caixa("madeira", (0, 0.75, 0.45), (1.7, 0.3, 0.07), bisel=0.02); p.caixa("madeira", (0, -0.75, 0.45), (1.7, 0.3, 0.07), bisel=0.02)
    for x in (-0.6, 0.6):
        p.caixa("madeira2", (x, 0, 0.42), (0.08, 1.7, 0.09), bisel=0.01); [p.caixa("madeira2", (x, s * 0.42, 0.38), (0.08, 0.1, 0.85), rot=(s * -26, 0, 0), bisel=0.01) for s in (1, -1)]
    for i in range(5):
        for j in range(3):
            if (i + j) % 2 == 0: p.caixa("vermelho", (-0.4 + i * 0.2, -0.25 + j * 0.25, 0.81), (0.2, 0.25, 0.015), bisel=0)
            else: p.caixa("neve", (-0.4 + i * 0.2, -0.25 + j * 0.25, 0.81), (0.2, 0.25, 0.015), bisel=0)
    p.caixa("palha", (-0.15, 0.05, 0.93), (0.4, 0.28, 0.22), bisel=0.03, topo=(1.15, 1.15)); p.capsula("palha", (-0.33, 0.05, 1.02), (-0.15, 0.05, 1.22), 0.02, seg=4); p.capsula("palha", (0.03, 0.05, 1.02), (-0.15, 0.05, 1.22), 0.02, seg=4); p.casco("vermelho", [(0.3, -0.2, 0.83), (0.55, -0.2, 0.83), (0.42, 0.05, 0.83), (0.42, -0.1, 1.0)]); p.cone("aqua", (0.55, 0.2, 0.92), 0.05, 0.06, 0.2, seg=7)
with k.peca("jardim_rede") as p:
    p.capsula("madeira2", (1.45, 0, 0), (1.25, 0, 1.5), 0.07, seg=6, esp=True); p.capsula("madeira2", (1.0, 0, 0.03), (1.5, 0, 0.03), 0.07, seg=6, esp=True)
    ant = None
    for i in range(9):
        t = i / 8; x, z, w = -0.95 + t * 1.9, 1.05 - S_(t * math.pi) * 0.55, 0.14 + S_(t * math.pi) * 0.38
        if ant: p.casco("laranja" if i % 2 else "tecido2", [(ant[0], -ant[2], ant[1] + 0.1), (ant[0], ant[2], ant[1] + 0.1), (ant[0], 0, ant[1] - 0.02), (x, -w, z + 0.1), (x, w, z + 0.1), (x, 0, z - 0.02), (ant[0], 0, ant[1] + 0.03), (x, 0, z + 0.03)])
        ant = (x, z, w)
    p.capsula("tecido2", (0.95, 0, 1.08), (1.27, 0, 1.4), 0.02, seg=4, esp=True)
with k.peca("jardim_balanco") as p:
    for s in (1, -1):
        for y in (0.6, -0.6):
            p.capsula("madeira", (s * 1.0, y, 0), (s * 0.85, 0, 2.2), 0.06, seg=5)
    p.capsula("madeira", (-1.0, 0, 2.2), (1.0, 0, 2.2), 0.07, seg=6); p.caixa("vermelho", (0, 0, 0.55), (0.75, 0.3, 0.07), bisel=0.02); p.capsula("tecido2", (0.32, 0, 0.56), (0.32, 0, 2.2), 0.018, seg=4, esp=True)
with k.peca("jardim_cama_elastica") as p:
    p.torno("azul", [(0.95, 0.52), (1.3, 0.52), (1.3, 0.6), (0.95, 0.6), (0.95, 0.52)], seg=14); p.cone("preto", (0, 0, 0.55), 1.0, 1.0, 0.03, seg=14); p.cone("amarelo", (0, 0, 0.57), 0.32, 0.32, 0.015, seg=10)
    [p.capsula("metal", (1.15 * C_(i * PI2 / 6), 1.15 * S_(i * PI2 / 6), 0), (1.15 * C_(i * PI2 / 6), 1.15 * S_(i * PI2 / 6), 0.55), 0.045, seg=5) for i in range(6)]
with k.peca("jardim_casinha_pet") as p:
    p.caixa("vermelho", (0, 0, 0.42), (1.0, 1.1, 0.84), bisel=0.02); p.placa("vermelho", [(-0.5, 0), (0.5, 0), (0, 0.42)], 1.08, pos=(0, 0, 0.82)); p.cone("preto", (0, -0.55, 0.42), 0.27, 0.27, 0.06, rot=(90, 0, 0), seg=10); p.caixa("preto", (0, -0.55, 0.24), (0.54, 0.06, 0.4), bisel=0)
    for s in (1, -1):
        p.caixa("neve", (s * 0.34, 0, 1.06), (0.82, 1.35, 0.08), rot=(0, s * 40, 0), bisel=0.02)
    p.capsula("tecido2", (-0.16, -0.62, 0.95), (0.16, -0.62, 0.95), 0.04, seg=5); [p.esfera("tecido2", (s * 0.18, -0.62, 0.95 + d), 0.05, seg=5) for s in (1, -1) for d in (0.03, -0.03)]; p.cone("azul", (0.75, -0.5, 0.06), 0.18, 0.14, 0.12, seg=9); p.cone("tronco", (0.75, -0.5, 0.12), 0.12, 0.08, 0.05, seg=8)
with k.peca("jardim_fogueira_jardim") as p:
    [p.pedra("pedra", (0.5 * C_(i * PI2 / 9), 0.5 * S_(i * PI2 / 9), 0.09), 0.15, div=1) for i in range(9)]; [p.capsula("tronco", (0.36 * C_(a), 0.36 * S_(a), 0.06), (-0.06 * C_(a), -0.06 * S_(a), 0.42), 0.06, seg=5) for a in (0.2, 1.8, 3.3, 4.8)]
    p.cone("fogo", (0, 0, 0.46), 0.24, 0.0, 0.8, seg=6); p.cone("vidro", (0.03, -0.03, 0.36), 0.13, 0.0, 0.5, seg=5); p.capsula("madeira", (-0.95, 0.3, 0.16), (-0.75, -0.5, 0.16), 0.16, seg=7); p.capsula("madeira", (0.9, 0.45, 0.16), (0.95, -0.35, 0.16), 0.16, seg=7)
with k.peca("jardim_boneco_neve") as p:
    p.esfera("neve", (0, 0, 0.42), 0.46, seg=10); p.esfera("neve", (0, 0, 1.02), 0.33, seg=10); p.esfera("neve", (0, 0, 1.48), 0.24, seg=10); p.cone("laranja", (0, -0.32, 1.48), 0.05, 0.0, 0.26, rot=(90, 0, 0), seg=6); p.esfera("preto", (0.09, -0.21, 1.56), 0.032, seg=5, esp=True); [p.esfera("preto", (0, -0.32, z), 0.032, seg=5) for z in (0.92, 1.06)]; p.torno("vermelho", [(0.2, 1.24), (0.29, 1.25), (0.29, 1.33), (0.2, 1.34)], seg=10); p.caixa("vermelho", (0.16, -0.26, 1.1), (0.11, 0.05, 0.3), rot=(0, -10, 0), bisel=0.01); p.capsula("tronco", (0.28, 0, 1.08), (0.68, -0.05, 1.34), 0.025, seg=4, esp=True); p.cone("preto", (0, 0, 1.68), 0.3, 0.3, 0.03, seg=10); p.cone("preto", (0, 0, 1.84), 0.19, 0.2, 0.3, seg=10)
with k.peca("jardim_estandarte") as p:
    p.cone("pedra2", (0, 0, 0.12), 0.26, 0.2, 0.24, seg=8); p.capsula("madeira2", (0, 0, 0.1), (0, 0, 2.9), 0.05, seg=6); p.capsula("madeira2", (-0.5, -0.05, 2.6), (0.5, -0.05, 2.6), 0.035, seg=5); p.placa("tecido", [(-0.44, 0), (0.44, 0), (0.44, -1.2), (0, -1.55), (-0.44, -1.2)], 0.04, pos=(0, -0.08, 2.6)); p.pedra("ouro", (0, -0.12, 1.95), (0.2, 0.04, 0.2), div=1, ruido=0); p.cone("ouro", (0, 0, 3.02), 0.08, 0.0, 0.26, seg=6)
with k.peca("jardim_poco_desejos") as p:
    p.torno("pedra", [(0.55, 0), (0.75, 0), (0.72, 0.62), (0.56, 0.62), (0.55, 0.05)], seg=10); p.cone("aqua", (0, 0, 0.44), 0.56, 0.56, 0.04, seg=10); p.capsula("madeira2", (0.66, 0, 0.5), (0.66, 0, 1.6), 0.06, seg=5, esp=True); p.capsula("madeira", (-0.7, 0, 1.4), (0.7, 0, 1.4), 0.07, seg=6)
    for s in (1, -1):
        p.caixa("roxo", (0, s * 0.32, 1.78), (1.7, 0.8, 0.08), rot=(-s * 36, 0, 0), bisel=0.02)
    p.capsula("tecido2", (0, 0, 1.4), (0, 0, 0.98), 0.015, seg=4); p.cone("madeira", (0, 0, 0.88), 0.11, 0.15, 0.22, seg=8); [p.pedra("ouro", (0.4 * C_(a), 0.4 * S_(a), 0.47), (0.05, 0.05, 0.02), div=1, ruido=0) for a in (0.5, 1.9, 3.6, 5.0)]; p.placa("amarelo", [(0.17 * C_(R(90 + i * 36)) * (1 if i % 2 == 0 else 0.45), 0.17 * S_(R(90 + i * 36)) * (1 if i % 2 == 0 else 0.45)) for i in range(10)], 0.05, pos=(0, -0.7, 1.95))
with k.peca("jardim_fonte_jardim") as p:
    p.torno("pedra", [(0.8, 0), (1.05, 0), (1.05, 0.42), (0.9, 0.44), (0.85, 0.1)], seg=12); p.cone("aqua", (0, 0, 0.32), 0.88, 0.88, 0.05, seg=12); p.torno("pedra", [(0.16, 0.2), (0.1, 0.7), (0.5, 0.92), (0.52, 1.0), (0.4, 0.98), (0.09, 0.9), (0.08, 1.3)], seg=10); p.cone("aqua", (0, 0, 0.97), 0.42, 0.42, 0.04, seg=10); p.pedra("pedra", (0, 0, 1.42), (0.1, 0.2, 0.13), div=1, ruido=0.05); p.placa("pedra", [(0, 0), (0.16, 0.1), (0.14, -0.08)], 0.05, pos=(0, 0.18, 1.44), rot=(0, 0, 90))
    [p.capsula("brilho", (0.48 * C_(a), 0.48 * S_(a), 0.98), (0.66 * C_(a), 0.66 * S_(a), 0.34), 0.035, seg=4) for a in (0.4, 1.65, 2.9, 4.2, 5.4)]
with k.peca("jardim_piscina") as p:
    p.casco("pedra", [(x, y, z) for x in (-2.1, 2.1) for y in (-1.3, 1.3) for z in (0, 0.14)], bisel=0.06); p.caixa("aqua", (0, 0, 0.13), (3.6, 2.0, 0.06), bisel=0); [p.caixa("brilho", (x, y, 0.165), (0.5, 0.05, 0.01), bisel=0) for x, y in ((-1.1, 0.4), (0.3, -0.5), (1.1, 0.5), (-0.4, -0.1))]
    p.torno("vermelho", [(0.18, 0.2), (0.34, 0.14), (0.36, 0.22), (0.3, 0.29), (0.19, 0.27)], seg=10, pos=(-0.9, -0.35, 0)); p.capsula("metal", (1.75, 0.35, 0.1), (1.75, 0.35, 0.7), 0.035, seg=5); p.capsula("metal", (1.75, -0.05, 0.1), (1.75, -0.05, 0.7), 0.035, seg=5); p.capsula("metal", (1.75, 0.35, 0.7), (1.45, 0.35, 0.2), 0.035, seg=5); p.capsula("metal", (1.75, -0.05, 0.7), (1.45, -0.05, 0.2), 0.035, seg=5)
    p.caixa("neve", (-1.85, 0.7, 0.5), (0.8, 0.4, 0.06), rot=(0, 0, 0), bisel=0.01); p.caixa("pedra2", (-1.98, 0.7, 0.3), (0.3, 0.4, 0.36), bisel=0.02)
with k.peca("jardim_minha_estatua") as p:
    p.caixa("pedra2", (0, 0, 0.14), (1.4, 1.4, 0.28), bisel=0.04); p.caixa("pedra", (0, 0, 0.55), (1.05, 1.05, 0.6), bisel=0.05); p.caixa("pedra2", (0, 0, 0.88), (1.2, 1.2, 0.12), bisel=0.03); p.caixa("ouro", (0, -0.54, 0.56), (0.6, 0.04, 0.24), bisel=0.01)
with k.peca("jardim_canhao") as p:
    p.capsula("preto", (0, 0.5, 0.6), (0, -0.75, 0.95), 0.2, 0.16, seg=10); p.cone("preto", (0, -0.78, 0.96), 0.2, 0.2, 0.12, rot=(74, 0, 0), seg=10); p.esfera("preto", (0, 0.72, 0.54), 0.09, seg=7); p.caixa("madeira", (0, 0.25, 0.4), (0.4, 1.1, 0.2), rot=(6, 0, 0), bisel=0.03); p.cone("ouro", (0, -0.2, 0.8), 0.21, 0.21, 0.07, rot=(74, 0, 0), seg=10)
    p.torno("madeira2", [(0.3, -0.05), (0.42, -0.05), (0.42, 0.05), (0.3, 0.05), (0.3, -0.05)], seg=12, pos=(0.32, 0.05, 0.42), rot=(0, 90, 0), esp=True); [p.caixa("madeira", (s * 0.32, 0.05, 0.42), (0.05, 0.05, 0.7), rot=(a, 0, 0), bisel=0) for s in (1, -1) for a in (0, 60, 120)]; [p.esfera("preto", (0.75 + x, 0.4 + y, z), 0.13, seg=7) for x, y, z in ((0, 0, 0.13), (0.25, 0.05, 0.13), (0.1, 0.24, 0.13), (0.12, 0.1, 0.33))]
with k.peca("jardim_arco_vitoria") as p:
    for s in (1, -1):
        p.caixa("pedra", (s * 1.35, 0, 1.4), (0.7, 0.8, 2.8), bisel=0.05); p.caixa("pedra2", (s * 1.35, 0, 0.18), (0.9, 1.0, 0.36), bisel=0.04); p.caixa("pedra2", (s * 1.35, 0, 2.72), (0.86, 0.96, 0.18), bisel=0.03); p.placa("tecido", [(-0.2, 0), (0.2, 0), (0.2, -1.1), (0, -1.35), (-0.2, -1.1)], 0.04, pos=(s * 1.35, -0.43, 2.5))
    for i in range(7):
        a = i * math.pi / 6; p.caixa("pedra2", (1.05 * C_(a), 0, 2.75 + 0.55 * S_(a)), (0.4, 0.74, 0.34), rot=(0, 90 - math.degrees(a), 0), bisel=0.03)
    p.caixa("pedra", (0, 0, 3.6), (3.5, 0.84, 0.5), bisel=0.05); p.caixa("pedra2", (0, 0, 3.92), (3.8, 1.0, 0.16), bisel=0.03); p.torno("ouro", [(0.16, 4.0), (0.06, 4.1), (0.06, 4.25), (0.26, 4.42), (0.3, 4.72), (0.25, 4.7)], seg=10); p.pedra("ouro", (0, -0.44, 3.6), (0.24, 0.06, 0.18), div=1, ruido=0)
    [p.pedra("folha", (s * (0.4 + i * 0.12), -0.44, 3.5 + i * 0.03), (0.09, 0.04, 0.06), div=1, ruido=0) for s in (1, -1) for i in range(4)]

# ---------------------------------------------------------------- em cima do telhado: a origem fica na cumeeira
with k.peca("topo_galo") as p:
    p.capsula("preto", (0, 0, 0), (0, 0, 0.75), 0.03, seg=5); p.capsula("preto", (-0.45, 0, 0.45), (0.45, 0, 0.45), 0.02, seg=4); p.cone("vermelho", (0.5, 0, 0.45), 0.07, 0, 0.16, rot=(0, 90, 0), seg=4); p.placa("ouro", [(-0.34, 0.1), (-0.12, 0.02), (0.14, 0.02), (0.24, 0.2), (0.24, 0.42), (0.34, 0.4), (0.24, 0.52), (0.12, 0.44), (0.06, 0.24), (-0.14, 0.24), (-0.22, 0.52), (-0.36, 0.42)], 0.05, pos=(0, 0, 0.72)); p.pedra("vermelho", (0.2, 0, 1.27), (0.09, 0.04, 0.07), div=1, ruido=0)
with k.peca("topo_catavento") as p:
    p.capsula("madeira2", (0, 0, 0), (0, 0, 1.0), 0.035, seg=5); [p.placa(CORES[i], [(0, 0), (0.42, 0.12), (0.3, 0.34)], 0.03, pos=(0, -0.08, 1.0), rot=(0, i * 60, 0)) for i in range(6)]; p.esfera("ouro", (0, -0.12, 1.0), 0.07, seg=6)
with k.peca("topo_bandeira") as p:
    p.capsula("madeira2", (0, 0, 0), (0, 0, 1.9), 0.04, seg=5); p.placa("tecido", [(0, 0), (1.05, -0.08), (0.85, -0.34), (1.05, -0.62), (0, -0.66)], 0.04, pos=(0.02, 0, 1.85)); p.pedra("ouro", (0.42, -0.03, 1.5), (0.14, 0.04, 0.14), div=1, ruido=0); p.esfera("ouro", (0, 0, 1.94), 0.07, seg=6)
with k.peca("topo_luneta") as p:
    [p.capsula("madeira2", (0.32 * C_(a), 0.32 * S_(a), 0), (0, 0, 0.62), 0.03, seg=4) for a in (0.5, 2.6, 4.7)]; p.capsula("ouro", (0, 0.35, 0.5), (0, -0.25, 0.86), 0.09, 0.11, seg=8); p.capsula("azul", (0, -0.25, 0.86), (0, -0.62, 1.08), 0.13, 0.15, seg=8); p.esfera("brilho", (0, -0.72, 1.14), 0.11, seg=7)
with k.peca("topo_chifres") as p:
    p.pedra("neve", (0, 0, 0.2), (0.26, 0.24, 0.24), div=1, ruido=0.05); p.esfera("preto", (0.1, -0.21, 0.24), 0.05, seg=5, esp=True); p.capsula("tecido2", (0.18, 0, 0.3), (0.72, 0, 0.5), 0.1, 0.08, seg=6, esp=True); p.capsula("tecido2", (0.72, 0, 0.5), (0.95, 0, 1.0), 0.08, 0.02, seg=6, esp=True)
with k.peca("topo_estrela") as p:
    p.capsula("madeira2", (0, 0, 0), (0, 0, 0.5), 0.035, seg=5); p.placa("vidro", [((0.5 if i % 2 == 0 else 0.21) * C_(R(90 + i * 36)), (0.5 if i % 2 == 0 else 0.21) * S_(R(90 + i * 36))) for i in range(10)], 0.16, pos=(0, 0, 0.92), bisel=0.02)
with k.peca("topo_balao") as p:
    p.torno("vermelho", [(0.0, 2.9), (0.6, 2.6), (0.82, 2.0), (0.6, 1.4), (0.2, 1.05)], seg=10); [p.capsula("amarelo", (0.8 * C_(i * PI2 / 5), 0.8 * S_(i * PI2 / 5), 1.95), (0.62 * C_(i * PI2 / 5), 0.62 * S_(i * PI2 / 5), 2.6), 0.07, seg=5) for i in range(5)]; p.caixa("palha", (0, 0, 0.4), (0.4, 0.4, 0.3), bisel=0.03, topo=(1.12, 1.12)); [p.capsula("tecido2", (a * 0.18, b * 0.18, 0.5), (a * 0.2, b * 0.2, 1.15), 0.012, seg=4) for a in (-1, 1) for b in (-1, 1)]; p.capsula("tecido2", (0, 0, 0), (0, 0, 0.3), 0.02, seg=4); p.cone("fogo", (0, 0, 0.85), 0.08, 0, 0.2, seg=5)

k.exportar(sys.argv[1], chao=True)
