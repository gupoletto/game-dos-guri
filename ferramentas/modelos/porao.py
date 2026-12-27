"""O Subsolo: o elevador que so desce, os moveis de cada andar, armadilhas, maquinas e o bau que morde."""
import math
import sys
from math import cos, pi, sin
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import Kit

k = Kit({
    "madeira": "#a5683a", "madeira2": "#6f4224", "tabua": "#c98f54", "ferro": "#5b6478", "ferro2": "#3b4256", "ouro": "#f0b93a", "latao": "#d99a3a", "vermelho": "#d8403a", "creme": "#f3e6c8",
    "papel": "#fbf4e2", "papel2": "#e6d6b4", "azul": "#3f7fd0", "verde": "#4fa85a", "roxo": "#7d5fc0", "rosa": "#f08aa8", "laranja": "#f08a2c", "escuro": "#23212a", "osso": "#f4ecd2", "lingua": "#e0526e",
    "gelo": "#a8e0f8", "gelo2": "#74bfe8", "neve": "#f4fbff", "raiz": "#8a5f38", "raiz2": "#6a4526", "folha": "#6fb544", "folha2": "#3f8a3c", "cogu": "#e85a4a", "barro": "#c8743f",
    "carvao": "#33303c", "carvao2": "#4c4654", "tijolo": "#b5573c", "bronze": "#c77a34", "pano": "#4f8fc4", "pano2": "#d85a7a", "vidro": "#bfe9f2", "luz": "#ffe28a", "brasa": "#ff7a2c", "cogu_luz": "#8affc0", "tela": "#8ff0ff", "neon": "#ff5a8a",
}, 0.85)


def polar(a, r, z=0.0):
    return (cos(a) * r, sin(a) * r, z)


# ================================================================== elevador
with k.peca("elevador") as p:  # cabine no fundo da sala: porta para -Y, grade sanfonada recolhida
    p.caixa("ferro2", (0, 0, 0.06), (2.3, 2.1, 0.12), bisel=0.03); p.caixa("ouro", (0, -1.04, 0.09), (2.0, 0.1, 0.14), bisel=0.02)
    p.caixa("vermelho", (0, 0.98, 1.4), (2.2, 0.12, 2.7), bisel=0.03); p.caixa("creme", (0, 0.9, 0.62), (1.9, 0.06, 0.9), bisel=0.02)
    for s in (-1, 1):
        p.caixa("madeira2", (s * 1.08, 0, 1.4), (0.12, 2.0, 2.7), bisel=0.03); p.caixa("ouro", (s * 1.06, -1.0, 1.42), (0.2, 0.18, 2.84), bisel=0.03)
        for i in range(3):
            p.capsula("latao", (s * (0.93 - i * 0.1), -1.02, 0.14), (s * (0.93 - i * 0.1), -1.02, 2.5), 0.024, seg=5)
    p.caixa("madeira2", (0, 0, 2.8), (2.4, 2.2, 0.16), bisel=0.04); p.caixa("ouro", (0, -1.08, 2.62), (2.3, 0.14, 0.3), bisel=0.03)
    p.torno("creme", [(0.0, -0.05), (0.46, -0.05), (0.46, 0.05), (0.0, 0.05)], seg=14, pos=(0, -1.12, 3.0), rot=(90, 0, 0)); p.torno("ouro", [(0.44, -0.08), (0.54, -0.08), (0.54, 0.08), (0.44, 0.08)], seg=14, pos=(0, -1.12, 3.0), rot=(90, 0, 0))
    p.capsula("vermelho", (0, -1.2, 3.0), (0.2, -1.2, 2.74), 0.035, 0.015, seg=5); p.esfera("escuro", (0, -1.2, 3.0), 0.05, seg=6)
    p.caixa("ferro", (0.72, 0.86, 1.35), (0.3, 0.06, 0.7), bisel=0.02)
    for i in range(5):
        p.esfera("luz" if i == 0 else "creme", (0.72, 0.82, 1.6 - i * 0.12), 0.04, seg=6)
    p.esfera("luz", (0, 0, 2.66), (0.26, 0.26, 0.1), seg=9)

with k.peca("elevador_mata") as p:  # a mesma cabine perdida na floresta: poste, cabos que sobem para lugar nenhum e a placa torta
    p.torno("ferro2", [(0.0, -0.4), (2.2, -0.4), (2.05, 0.1), (0.0, 0.14)], seg=9)
    p.caixa("vermelho", (0, 0.98, 1.45), (2.3, 0.14, 2.7), bisel=0.04)
    for s in (-1, 1):
        p.caixa("vermelho", (s * 1.1, 0, 1.45), (0.14, 2.0, 2.7), bisel=0.04); p.caixa("ouro", (s * 1.08, -1.0, 1.46), (0.22, 0.2, 2.86), bisel=0.03); p.caixa("creme", (s * 1.19, 0, 1.6), (0.05, 1.3, 1.5), bisel=0.02)
        for i in range(3):
            p.capsula("latao", (s * (0.93 - i * 0.1), -1.02, 0.14), (s * (0.93 - i * 0.1), -1.02, 2.5), 0.026, seg=5)
        p.capsula("folha2", (s * 1.2, 0.7, 0.1), (s * 1.24, 0.2, 2.2), 0.07, 0.04, seg=5)
        for i in range(5):
            p.esfera("folha", (s * (1.22 + 0.05 * (i % 2)), 0.75 - i * 0.14, 0.3 + i * 0.45), (0.17, 0.14, 0.12), rot=(0, 0, i * 50), seg=6)
    p.casco("madeira2", [(-1.5, -1.35, 2.85), (1.5, -1.35, 2.85), (1.5, 1.3, 2.85), (-1.5, 1.3, 2.85), (-1.1, -0.9, 3.5), (1.1, -0.9, 3.5), (1.1, 0.9, 3.5), (-1.1, 0.9, 3.5)], bisel=0.04)
    p.caixa("ouro", (0, -1.12, 2.7), (2.3, 0.14, 0.3), bisel=0.03); p.esfera("luz", (0, 0, 2.66), (0.26, 0.26, 0.1), seg=9)
    for x in (-0.3, 0.3):
        p.capsula("ferro", (x, 0, 3.4), (x, 0, 6.4), 0.035, seg=5)
    p.torno("ferro2", [(0.0, -0.14), (0.62, -0.14), (0.52, 0.0), (0.62, 0.14), (0.0, 0.14)], seg=12, pos=(0, 0, 6.4), rot=(90, 0, 0)); p.capsula("ferro", (0, -0.5, 6.4), (0, 0.5, 6.4), 0.09, seg=6)
    for s in (-1, 1):
        p.capsula("madeira2", (0, s * 0.45, 6.5), (s * 0.2, s * 1.0, 3.3), 0.07, 0.09, seg=5)
    p.capsula("madeira2", (1.9, -1.3, 0.0), (1.86, -1.34, 1.7), 0.07, 0.06, seg=6); p.caixa("tabua", (1.86, -1.42, 1.52), (1.15, 0.08, 0.52), (0, -7, 0), bisel=0.03)
    p.placa("vermelho", [(-0.2, 0.08), (-0.08, 0.08), (-0.08, 0.2), (0.08, 0.2), (0.08, 0.08), (0.2, 0.08), (0, -0.18)], 0.04, (1.86, -1.48, 1.5), (0, -7, 0))
    p.pedra("ferro", (-1.9, -1.0, 0.15), (0.35, 0.3, 0.25)); p.esfera("folha", (-1.75, 1.1, 0.2), (0.5, 0.45, 0.35), seg=7); p.esfera("folha2", (1.8, 0.9, 0.18), (0.45, 0.5, 0.32), seg=7)

with k.peca("grade_porta") as p:  # fecha a boca do corredor: sobe do chao
    p.caixa("ferro2", (0, 0, 0.1), (6.0, 0.34, 0.2), bisel=0.02); p.caixa("ouro", (0, 0, 2.25), (6.0, 0.24, 0.18), bisel=0.02)
    for i in range(11):
        x = -2.75 + i * 0.55
        p.capsula("ferro", (x, 0, 0.1), (x, 0, 2.5), 0.06, seg=5); p.cone("ouro", (x, 0, 2.62), 0.09, 0.0, 0.26, seg=5)
    p.caixa("ouro", (0, -0.14, 1.25), (0.8, 0.14, 0.62), bisel=0.04); p.esfera("escuro", (0, -0.23, 1.32), 0.09, seg=7); p.caixa("escuro", (0, -0.23, 1.16), (0.06, 0.05, 0.2), bisel=0.01)

# ================================================================== armadilha e botoes
with k.peca("espinho_base") as p:
    p.caixa("ferro2", (0, 0, 0.02), (1.72, 1.72, 0.06), bisel=0.02)
    for i in range(3):
        for j in range(3):
            p.torno("escuro", [(0.0, 0.0), (0.15, 0.0), (0.15, 0.03), (0.0, 0.03)], seg=7, pos=((i - 1) * 0.54, (j - 1) * 0.54, 0.05))
with k.peca("espinho_ponta") as p:
    for i in range(3):
        for j in range(3):
            p.cone("ferro", ((i - 1) * 0.54, (j - 1) * 0.54, 0.45), 0.12, 0.0, 0.9, seg=5); p.cone("vermelho", ((i - 1) * 0.54, (j - 1) * 0.54, 0.79), 0.031, 0.0, 0.24, seg=5)
with k.peca("alavanca_porao") as p:  # so a caixa; o cabo e outra peca e mexe
    p.torno("ferro2", [(0.0, 0.0), (0.62, 0.0), (0.58, 0.16), (0.0, 0.18)], seg=8); p.caixa("vermelho", (0, 0, 0.44), (0.62, 0.42, 0.6), bisel=0.05); p.caixa("ouro", (0, 0, 0.76), (0.66, 0.46, 0.08), bisel=0.02); p.caixa("escuro", (0, 0, 0.8), (0.1, 0.36, 0.03), bisel=0.005)
with k.peca("alavanca_cabo") as p:
    p.capsula("ferro", (0, 0, 0), (0, 0, 0.62), 0.045, seg=6); p.esfera("ouro", (0, 0, 0.7), 0.13, seg=8)
with k.peca("placa_luz") as p:  # a luz colorida e feita no jogo
    p.torno("ferro2", [(0.0, 0.0), (1.12, 0.0), (1.12, 0.09), (0.98, 0.14), (0.0, 0.14)], seg=8)
with k.peca("caixa_luz") as p:
    p.torno("ferro2", [(0.0, 0.0), (0.5, 0.0), (0.42, 0.14), (0.0, 0.16)], seg=8); p.capsula("ferro", (0, 0, 0.1), (0, 0, 0.95), 0.1, seg=6); p.caixa("roxo", (0, 0, 1.16), (0.72, 0.36, 0.5), bisel=0.05); p.caixa("ouro", (0, 0, 1.44), (0.76, 0.4, 0.08), bisel=0.02)
    for i, m in enumerate(["vermelho", "azul", "verde", "luz"]):
        p.esfera(m, (-0.24 + i * 0.16, -0.19, 1.18), 0.06, seg=7)
with k.peca("fusivel") as p:
    p.torno("vidro", [(0.0, -0.14), (0.09, -0.14), (0.09, 0.14), (0.0, 0.14)], seg=8, pos=(0, 0, 0.3)); p.torno("latao", [(0.0, 0.0), (0.11, 0.0), (0.11, 0.15), (0.0, 0.15)], seg=8, pos=(0, 0, 0.04)); p.torno("latao", [(0.0, 0.0), (0.11, 0.0), (0.11, 0.15), (0.0, 0.15)], seg=8, pos=(0, 0, 0.42)); p.capsula("luz", (0, 0, 0.16), (0, 0, 0.44), 0.03, seg=5)

# ================================================================== maquinas e baus
with k.peca("bebedouro") as p:
    p.torno("creme", [(0.0, 0.0), (0.42, 0.0), (0.4, 0.95), (0.0, 0.97)], seg=8); p.caixa("azul", (0, -0.36, 0.72), (0.4, 0.1, 0.26), bisel=0.03); p.caixa("ferro", (0, -0.44, 0.52), (0.42, 0.22, 0.05), bisel=0.02)
    for s in (-1, 1):
        p.capsula("vermelho" if s < 0 else "azul", (s * 0.1, -0.4, 0.74), (s * 0.1, -0.5, 0.7), 0.03, seg=5)
    p.torno("vidro", [(0.1, 0.96), (0.12, 1.04), (0.36, 1.18), (0.38, 1.7), (0.3, 1.8), (0.0, 1.82)], seg=10); p.torno("tela", [(0.0, 1.2), (0.3, 1.22), (0.32, 1.5), (0.0, 1.5)], seg=10)
with k.peca("maquina_lanche") as p:
    p.caixa("vermelho", (0, 0, 1.05), (1.3, 0.85, 2.1), bisel=0.06); p.caixa("creme", (0, -0.02, 2.18), (1.36, 0.9, 0.2), bisel=0.04); p.caixa("neon", (0, -0.46, 2.18), (1.0, 0.05, 0.12), bisel=0.01)
    p.caixa("escuro", (-0.16, -0.42, 1.28), (0.82, 0.06, 1.3), bisel=0.02)
    for j in range(4):
        p.caixa("creme", (-0.16, -0.46, 0.78 + j * 0.32), (0.78, 0.08, 0.03), bisel=0.005)
        for i in range(4):
            p.caixa(["laranja", "azul", "verde", "rosa", "ouro"][(i * 2 + j) % 5], (-0.44 + i * 0.19, -0.47, 0.89 + j * 0.32), (0.13, 0.08, 0.17), bisel=0.02)
    p.caixa("ferro", (0.46, -0.44, 1.3), (0.24, 0.06, 0.6), bisel=0.02); p.caixa("tela", (0.46, -0.48, 1.46), (0.18, 0.03, 0.14), bisel=0.01); p.caixa("escuro", (-0.1, -0.44, 0.34), (0.9, 0.05, 0.26), bisel=0.02)
def corpo_bau(p, dentes):
    p.caixa("madeira", (0, 0, 0.27), (1.0, 0.66, 0.46), bisel=0.04); p.caixa("ouro", (0, 0, 0.07), (1.04, 0.7, 0.12), bisel=0.02)
    for x in (-0.4, 0.4):
        p.caixa("ouro", (x, 0, 0.28), (0.12, 0.7, 0.5), bisel=0.02)
    p.caixa("escuro", (0, 0, 0.5), (0.86, 0.52, 0.02), bisel=0.005)
    if dentes:
        for i in range(6):
            p.cone("osso", (-0.37 + i * 0.148, -0.27, 0.57), 0.05, 0.0, 0.16, seg=5)
        for s in (-1, 1):
            p.capsula("madeira2", (s * 0.32, -0.1, 0.06), (s * 0.36, -0.22, -0.02), 0.09, 0.1, seg=6)
def tampa_bau(p, dentes):  # origem na dobradica de tras
    p.torno("madeira", [(0.0, -0.5), (0.33, -0.5), (0.33, 0.5), (0.0, 0.5)], seg=10, pos=(0, -0.33, 0.02), rot=(0, 90, 0), esc=(0.8, 1))
    for x in (-0.4, 0.4):
        p.torno("ouro", [(0.0, -0.06), (0.36, -0.06), (0.36, 0.06), (0.0, 0.06)], seg=10, pos=(x, -0.33, 0.02), rot=(0, 90, 0), esc=(0.82, 1))
    p.caixa("ouro", (0, -0.69, 0.03), (0.22, 0.08, 0.24), bisel=0.02); p.esfera("escuro", (0, -0.74, 0.04), 0.035, seg=6)
    if dentes:
        for i in range(6):
            p.cone("osso", (-0.42 + i * 0.168, -0.6, -0.05), 0.05, 0.0, 0.16, rot=(180, 0, 0), seg=5)
        for s in (-1, 1):
            p.esfera("creme", (s * 0.24, -0.56, 0.3), 0.13, seg=8); p.esfera("escuro", (s * 0.23, -0.67, 0.31), 0.06, seg=7)
with k.peca("bau_porao") as p:
    corpo_bau(p, False)
with k.peca("bau_porao_tampa") as p:
    tampa_bau(p, False)
with k.peca("mimico_corpo") as p:
    corpo_bau(p, True)
with k.peca("mimico_tampa") as p:
    tampa_bau(p, True)
with k.peca("mimico_lingua") as p:
    p.capsula("lingua", (0, 0, 0), (0, -0.62, 0.02), 0.15, 0.12, seg=8); p.capsula("lingua", (0, -0.62, 0.02), (0, -0.78, -0.12), 0.12, 0.08, seg=8)

# ================================================================== deposito dos esquecidos
with k.peca("estante_perdidos") as p:
    for s in (-1, 1):
        p.caixa("madeira2", (s * 0.86, 0, 1.15), (0.1, 0.6, 2.3), bisel=0.02)
    for j in range(4):
        p.caixa("madeira", (0, 0, 0.12 + j * 0.7), (1.7, 0.62, 0.08), bisel=0.015)
    for i, (x, z, m, t) in enumerate([(-0.55, 0.36, "vermelho", 0), (0.1, 0.34, "azul", 1), (0.58, 0.38, "ouro", 2), (-0.5, 1.05, "verde", 1), (0.05, 1.08, "creme", 0), (0.55, 1.02, "rosa", 2), (-0.4, 1.76, "roxo", 2), (0.3, 1.78, "laranja", 0)]):
        if t == 0:
            p.caixa(m, (x, -0.02, z), (0.42, 0.4, 0.38), (0, 0, i * 13), bisel=0.03); p.caixa("creme", (x, -0.02, z + 0.2), (0.1, 0.42, 0.04), (0, 0, i * 13), bisel=0.01)
        elif t == 1:
            p.esfera(m, (x, 0, z - 0.02), 0.19, seg=8); p.torno("creme", [(0.17, -0.03), (0.2, -0.03), (0.2, 0.03), (0.17, 0.03)], seg=9, pos=(x, 0, z - 0.02), rot=(35, 20, 0))
        else:
            p.torno(m, [(0.0, -0.18), (0.15, -0.18), (0.2, 0.0), (0.09, 0.14), (0.11, 0.2), (0.0, 0.2)], seg=8, pos=(x, 0, z))
with k.peca("caixotes") as p:
    for x, y, z, t, a in [(-0.32, 0.1, 0.36, 0.72, 8), (0.44, -0.12, 0.3, 0.6, -14), (0.02, 0.05, 0.98, 0.54, 24)]:
        p.caixa("tabua", (x, y, z), (t, t, t), (0, 0, a), bisel=0.03)
        for s in (-1, 1):
            p.caixa("madeira2", (x, y, z + s * t * 0.42), (t + 0.05, t + 0.05, 0.08), (0, 0, a), bisel=0.01)
    p.caixa("papel", (-0.32, -0.29, 0.38), (0.24, 0.02, 0.18), (0, 0, 8), bisel=0.005)
with k.peca("manequim") as p:
    p.torno("madeira2", [(0.0, 0.0), (0.36, 0.0), (0.3, 0.08), (0.0, 0.1)], seg=8); p.capsula("ferro", (0, 0, 0.08), (0, 0, 0.8), 0.04, seg=6); p.torno("creme", [(0.0, 0.72), (0.2, 0.74), (0.17, 0.98), (0.26, 1.3), (0.2, 1.48), (0.07, 1.54), (0.06, 1.62), (0.0, 1.64)], seg=9, esc=(1.15, 0.8)); p.torno("pano2", [(0.21, 1.2), (0.29, 1.28), (0.26, 1.42), (0.15, 1.5)], seg=9, esc=(1.18, 0.86)); p.esfera("ouro", (0, 0, 1.7), 0.07, seg=7)
    p.torno("roxo", [(0.36, 1.78), (0.38, 1.82), (0.18, 1.86), (0.17, 2.06), (0.0, 2.08)], seg=9)
with k.peca("relogio_pe") as p:
    p.caixa("madeira2", (0, 0, 0.12), (0.72, 0.5, 0.24), bisel=0.03); p.caixa("madeira", (0, 0, 0.95), (0.54, 0.4, 1.5), bisel=0.03); p.caixa("vidro", (0, -0.2, 0.92), (0.32, 0.04, 1.0), bisel=0.01); p.torno("ouro", [(0.0, -0.02), (0.12, -0.02), (0.12, 0.02), (0.0, 0.02)], seg=9, pos=(0.04, -0.24, 0.66), rot=(90, 0, 0)); p.capsula("ouro", (0, -0.24, 1.36), (0.04, -0.24, 0.7), 0.015, seg=5)
    p.casco("madeira2", [(-0.36, -0.26, 1.72), (0.36, -0.26, 1.72), (0.36, 0.24, 1.72), (-0.36, 0.24, 1.72), (-0.36, -0.26, 2.3), (0.36, -0.26, 2.3), (0.36, 0.24, 2.3), (-0.36, 0.24, 2.3), (0, -0.26, 2.6), (0, 0.24, 2.6)], bisel=0.03)
    p.torno("creme", [(0.0, -0.02), (0.25, -0.02), (0.25, 0.02), (0.0, 0.02)], seg=12, pos=(0, -0.28, 2.02), rot=(90, 0, 0)); p.capsula("escuro", (0, -0.31, 2.02), (0.12, -0.31, 2.12), 0.016, seg=5); p.capsula("escuro", (0, -0.31, 2.02), (-0.02, -0.31, 2.2), 0.013, seg=5)
with k.peca("guarda_chuvas") as p:
    p.torno("latao", [(0.0, 0.0), (0.3, 0.0), (0.34, 0.7), (0.28, 0.72), (0.0, 0.5)], seg=9)
    for i, m in enumerate(["vermelho", "azul", "verde", "roxo"]):
        a = i * pi / 2 + 0.4; b = polar(a, 0.12, 0.45); c = polar(a, 0.34, 1.35)
        p.capsula(m, b, c, 0.09, 0.04, seg=6); p.capsula("madeira2", c, polar(a, 0.42, 1.55), 0.025, seg=5)
with k.peca("poltrona") as p:
    p.caixa("pano2", (0, 0, 0.42), (1.0, 0.9, 0.36), bisel=0.09); p.caixa("pano2", (0, 0.42, 0.95), (1.0, 0.26, 0.95), (-8, 0, 0), bisel=0.1); p.caixa("creme", (0.05, -0.06, 0.64), (0.62, 0.62, 0.14), (0, 0, 7), bisel=0.05)
    for s in (-1, 1):
        p.caixa("pano2", (s * 0.52, -0.04, 0.6), (0.24, 0.9, 0.52), bisel=0.09); p.cone("madeira2", (s * 0.4, -0.34, 0.12), 0.05, 0.07, 0.24, seg=6)

# ================================================================== jardim de cabeca para baixo
with k.peca("raiz_parede") as p:
    for i, (x, h, r) in enumerate([(-0.7, 2.3, 0.2), (-0.15, 2.7, 0.26), (0.45, 2.2, 0.18), (0.85, 1.5, 0.13)]):
        q = [(x * 0.6, 0.35, 0.0), (x + 0.1 * (i % 2 * 2 - 1), 0.05, h * 0.4), (x - 0.14, 0.2, h * 0.75), (x + 0.2, 0.5, h)]
        for a, b, w in zip(q, q[1:], (1.0, 0.75, 0.5)):
            p.capsula("raiz" if i % 2 else "raiz2", a, b, r * w, r * w * 0.75, seg=6)
        for j, (a, b) in enumerate([(q[1], q[2]), (q[2], q[3])]):  # folhas grudadas na raiz
            t = 0.3 + 0.4 * ((i + j) % 2); m = [u + (v - u) * t for u, v in zip(a, b)]
            p.esfera("folha" if (i + j) % 2 else "folha2", (m[0], m[1] - r * 0.6, m[2]), (0.17, 0.12, 0.12), rot=(0, 0, i * 40), seg=6)
with k.peca("raiz_no") as p:
    p.pedra("raiz", (0, 0, 0.42), (0.62, 0.55, 0.48)); p.esfera("folha", (0.12, 0.05, 0.86), (0.42, 0.38, 0.2), seg=7)
    for i in range(6):
        a = i * pi / 3; p.capsula("raiz2" if i % 2 else "raiz", polar(a, 0.35, 0.45), polar(a + 0.3, 1.05, 0.02), 0.16, 0.06, seg=6)
with k.peca("cogumelo_luz") as p:
    for x, y, h, r in [(0, 0, 1.0, 0.42), (0.38, -0.18, 0.6, 0.26), (-0.34, 0.12, 0.45, 0.2)]:
        p.capsula("creme", (x * 0.8, y * 0.8, 0), (x, y, h), 0.12 * (r / 0.42) + 0.03, 0.08 * (r / 0.42) + 0.02, seg=7); p.torno("cogu", [(r, h - 0.03), (r * 0.98, h + 0.08), (r * 0.6, h + r * 0.62), (0.0, h + r * 0.78)], seg=9, pos=(x, y, 0)); p.torno("cogu_luz", [(0.0, h - 0.02), (r * 0.94, h - 0.04), (r * 0.9, h + 0.02), (0.0, h + 0.04)], seg=9, pos=(x, y, 0))
        for i in range(4):
            p.esfera("cogu_luz", (x + cos(i * 1.7) * r * 0.55, y + sin(i * 1.7) * r * 0.55, h + r * 0.58), 0.05, seg=6)
with k.peca("vaso_raiz") as p:  # planta pendurada ao contrario: o vaso em cima e a folhagem embaixo
    p.torno("folha2", [(0.0, 0.0), (0.45, 0.06), (0.62, 0.35), (0.4, 0.7), (0.0, 0.74)], seg=8); p.torno("barro", [(0.0, 0.68), (0.34, 0.68), (0.5, 1.3), (0.56, 1.3), (0.56, 1.48), (0.0, 1.48)], seg=9)
    for i in range(5):
        a = i * 1.26; p.capsula("folha", polar(a, 0.4, 0.4), polar(a, 0.72, 0.08), 0.1, 0.03, seg=5)

# ================================================================== camara fria
with k.peca("geladeira") as p:
    p.caixa("creme", (0, 0, 1.1), (1.2, 0.95, 2.2), bisel=0.08); p.caixa("pano", (0, -0.47, 0.72), (1.08, 0.06, 1.3), bisel=0.04); p.caixa("pano", (0, -0.47, 1.8), (1.08, 0.06, 0.66), bisel=0.04)
    for z, h in ((1.12, 0.32), (1.62, 0.2)):
        p.capsula("ferro", (0.4, -0.55, z - h / 2), (0.4, -0.55, z + h / 2), 0.035, seg=6)
    p.pedra("neve", (0, -0.02, 2.24), (0.62, 0.5, 0.16)); p.casco("gelo", [(-0.55, -0.5, 2.2), (0.55, -0.5, 2.2), (0.5, -0.56, 1.95), (0.2, -0.54, 2.05), (0, -0.56, 1.85), (-0.3, -0.54, 2.05), (-0.45, -0.56, 1.9), (0, -0.3, 2.25)])
    p.esfera("vermelho", (-0.25, -0.52, 1.85), 0.06, seg=6); p.caixa("papel", (-0.2, -0.52, 1.7), (0.2, 0.02, 0.24), (0, 6, 0), bisel=0.004)
with k.peca("bloco_gelo") as p:
    p.caixa("gelo", (-0.2, 0.05, 0.5), (0.95, 0.9, 1.0), (0, 0, 9), bisel=0.08); p.caixa("gelo2", (0.52, -0.2, 0.32), (0.7, 0.66, 0.64), (0, 0, -20), bisel=0.07); p.pedra("neve", (-0.2, 0.05, 1.02), (0.5, 0.48, 0.13))
    p.capsula("laranja", (-0.34, -0.42, 0.42), (-0.06, -0.42, 0.62), 0.09, 0.06, seg=6); p.cone("laranja", (0.02, -0.42, 0.68), 0.12, 0.02, 0.14, rot=(0, 50, 0), seg=4)
with k.peca("pilha_picole") as p:
    for i, (x, y, z, m, a) in enumerate([(-0.35, 0.1, 0.12, "rosa", 0), (0.15, -0.1, 0.12, "laranja", 40), (0.45, 0.25, 0.12, "verde", 80), (-0.1, 0.1, 0.34, "azul", 20), (0.25, 0.1, 0.34, "roxo", -35), (0.05, 0.05, 0.56, "vermelho", 70)]):
        r = math.radians(a); d = (cos(r), sin(r)); p.capsula(m, (x - d[0] * 0.24, y - d[1] * 0.24, z), (x + d[0] * 0.24, y + d[1] * 0.24, z), 0.13, seg=7); p.capsula("tabua", (x + d[0] * 0.3, y + d[1] * 0.3, z), (x + d[0] * 0.6, y + d[1] * 0.6, z), 0.035, seg=5)
    p.pedra("neve", (0, 0.1, 0.02), (0.75, 0.6, 0.12))
with k.peca("cone_neve") as p:
    p.pedra("neve", (0, 0, 0.35), (0.62, 0.58, 0.46)); p.pedra("gelo", (0.42, -0.2, 0.18), (0.24, 0.22, 0.24)); p.cone("laranja", (0, 0, 1.0), 0.3, 0.05, 0.8, seg=8); p.torno("creme", [(0.2, 0.95), (0.235, 0.95), (0.17, 1.12), (0.13, 1.12)], seg=8)

# ================================================================== casa das caldeiras
with k.peca("caldeira") as p:
    p.torno("bronze", [(0.0, 0.2), (0.95, 0.25), (1.08, 0.7), (1.08, 1.7), (0.85, 2.15), (0.0, 2.35)], seg=12)
    for z in (0.6, 1.25, 1.9):
        r = 1.12 if z < 1.8 else 1.03; p.torno("ferro2", [(r - 0.08, z - 0.06), (r + 0.02, z - 0.06), (r + 0.02, z + 0.06), (r - 0.08, z + 0.06)], seg=12)
    p.torno("ferro2", [(0.0, -0.06), (0.42, -0.06), (0.42, 0.06), (0.0, 0.06)], seg=10, pos=(0, -1.05, 0.95), rot=(90, 0, 0)); p.torno("brasa", [(0.0, -0.04), (0.3, -0.04), (0.3, 0.04), (0.0, 0.04)], seg=10, pos=(0, -1.12, 0.95), rot=(90, 0, 0))
    for x in (-0.12, 0.0, 0.12):
        p.capsula("ferro2", (x, -1.18, 0.7), (x, -1.18, 1.2), 0.025, seg=5)
    p.capsula("ferro", (0.2, 0.2, 2.1), (0.2, 0.3, 3.4), 0.2, seg=8); p.torno("creme", [(0.0, -0.03), (0.16, -0.03), (0.16, 0.03), (0.0, 0.03)], seg=9, pos=(0.55, -0.86, 1.6), rot=(90, 0, 35)); p.capsula("vermelho", (0.57, -0.9, 1.6), (0.63, -0.86, 1.69), 0.014, seg=5)
    for i in range(4):
        a = pi / 4 + i * pi / 2; p.cone("ferro2", polar(a, 0.72, 0.14), 0.12, 0.16, 0.3, seg=6)
with k.peca("canos") as p:
    for i, (x, m, h) in enumerate([(-0.55, "bronze", 2.6), (-0.1, "latao", 1.9), (0.4, "ferro", 2.4)]):
        p.capsula(m, (x, 0.2, 0), (x, 0.2, h), 0.13, seg=7); p.capsula(m, (x, 0.2, h), (x + 0.3, 0.55, h + 0.1), 0.13, seg=7); p.torno("ferro2", [(0.0, -0.07), (0.2, -0.07), (0.2, 0.07), (0.0, 0.07)], seg=8, pos=(x, 0.2, h * 0.5))
    p.capsula("bronze", (-0.55, 0.2, 1.0), (0.4, 0.2, 1.3), 0.1, seg=7)
    for i in range(6):
        a, b = i * pi / 3, (i + 1) * pi / 3; p.capsula("vermelho", (-0.1 + cos(a) * 0.2, -0.05, 1.15 + sin(a) * 0.2), (-0.1 + cos(b) * 0.2, -0.05, 1.15 + sin(b) * 0.2), 0.035, seg=5)
    p.capsula("ferro2", (-0.1, 0.2, 1.15), (-0.1, -0.05, 1.15), 0.05, seg=6)
with k.peca("carvao") as p:
    for i, (x, y, z, r) in enumerate([(0, 0, 0.28, 0.5), (0.5, 0.15, 0.2, 0.34), (-0.45, -0.1, 0.2, 0.36), (0.1, -0.45, 0.16, 0.28), (0.05, 0.1, 0.66, 0.3)]):
        p.pedra("carvao" if i % 2 else "carvao2", (x, y, z), (r, r * 0.9, r * 0.8), rot=(0, 0, i * 40))
    p.pedra("brasa", (0.28, -0.3, 0.3), 0.14); p.pedra("brasa", (-0.2, 0.05, 0.52), 0.12); p.capsula("madeira", (0.35, 0.35, 0.2), (0.75, 0.62, 1.35), 0.035, seg=5); p.caixa("ferro", (0.3, 0.32, 0.12), (0.32, 0.06, 0.36), (0, 0, 35), bisel=0.02)
with k.peca("valvula") as p:
    p.torno("ferro2", [(0.0, 0.0), (0.55, 0.0), (0.5, 0.12), (0.0, 0.14)], seg=9); p.capsula("bronze", (0, 0, 0), (0, 0, 0.95), 0.2, seg=8); p.torno("bronze", [(0.0, -0.1), (0.32, -0.1), (0.32, 0.1), (0.0, 0.1)], seg=9, pos=(0, 0, 0.55))
    for i in range(8):
        a, b = i * pi / 4, (i + 1) * pi / 4; p.capsula("vermelho", polar(a, 0.42, 1.12), polar(b, 0.42, 1.12), 0.05, seg=5)
    for i in range(2):
        a = i * pi / 2; p.capsula("vermelho", polar(a, 0.42, 1.12), polar(a + pi, 0.42, 1.12), 0.04, seg=5)

# ================================================================== arquivo morto
with k.peca("arquivo") as p:
    p.caixa("ferro", (0, 0, 0.9), (0.9, 0.8, 1.8), bisel=0.03)
    for j in range(4):
        fora = 0.34 if j == 2 else 0.0
        p.caixa("verde", (0, -0.4 - fora / 2, 0.27 + j * 0.43), (0.8, 0.08 + fora, 0.36), bisel=0.02); p.caixa("creme", (0, -0.45 - fora, 0.34 + j * 0.43), (0.24, 0.02, 0.1), bisel=0.005); p.capsula("ouro", (-0.1, -0.47 - fora, 0.2 + j * 0.43), (0.1, -0.47 - fora, 0.2 + j * 0.43), 0.025, seg=5)
    p.caixa("papel", (0.05, -0.52, 1.36), (0.5, 0.26, 0.2), (12, 0, 5), bisel=0.01); p.caixa("papel2", (-0.1, 0.05, 1.9), (0.5, 0.4, 0.2), (0, 0, 14), bisel=0.01); p.caixa("vermelho", (0.1, 0, 2.04), (0.42, 0.3, 0.08), (0, 0, -12), bisel=0.01)
with k.peca("pilha_papel") as p:
    for i, (x, y, h) in enumerate([(-0.32, 0.1, 9), (0.32, 0.15, 6), (0.05, -0.36, 4)]):
        for j in range(h):
            p.caixa(["papel", "papel2", "creme"][(i + j) % 3], (x + 0.03 * ((j * 7) % 3 - 1), y + 0.02 * ((j * 5) % 3 - 1), 0.08 + j * 0.15), (0.52, 0.4, 0.14), (0, 0, (j * 37 + i * 20) % 30 - 15), bisel=0.01)
    p.capsula("azul", (0.05, -0.36, 0.7), (0.1, -0.5, 0.95), 0.02, seg=5)
with k.peca("mesa_carimbo") as p:
    p.caixa("madeira", (0, 0, 0.82), (1.6, 0.85, 0.1), bisel=0.02)
    for s in (-1, 1):
        p.caixa("madeira2", (s * 0.6, 0.05, 0.4), (0.34, 0.7, 0.78), bisel=0.02)
    p.caixa("papel", (-0.3, -0.08, 0.89), (0.42, 0.32, 0.04), (0, 0, 9), bisel=0.005); p.torno("madeira2", [(0.0, 0.0), (0.13, 0.0), (0.13, 0.08), (0.05, 0.12), (0.05, 0.24), (0.08, 0.32), (0.0, 0.36)], seg=8, pos=(0.32, -0.05, 0.87)); p.caixa("vermelho", (0.58, 0.16, 0.9), (0.24, 0.18, 0.06), bisel=0.01)
    p.capsula("ouro", (-0.62, 0.22, 0.87), (-0.62, 0.22, 1.25), 0.025, seg=5); p.torno("verde", [(0.2, 0.0), (0.13, 0.13), (0.0, 0.14)], seg=8, pos=(-0.62, 0.16, 1.22)); p.esfera("luz", (-0.62, 0.16, 1.22), 0.07, seg=7)

# ================================================================== salas estranhas
with k.peca("mesa_cha") as p:
    p.torno("madeira2", [(0.0, 0.0), (0.4, 0.0), (0.12, 0.12), (0.1, 0.66), (0.0, 0.66)], seg=9); p.torno("creme", [(0.0, 0.64), (0.86, 0.64), (0.92, 0.42), (0.88, 0.42), (0.82, 0.7), (0.0, 0.72)], seg=10)
    p.torno("pano2", [(0.0, 0.0), (0.2, 0.02), (0.24, 0.16), (0.14, 0.28), (0.0, 0.3)], seg=9, pos=(0, 0, 0.72)); p.esfera("ouro", (0, 0, 1.05), 0.05, seg=6); p.capsula("pano2", (0.2, 0, 0.84), (0.36, 0, 0.98), 0.04, 0.03, seg=5)
    for i in range(3):
        a = i * 2 * pi / 3 + 0.5; p.torno("papel", [(0.0, 0.0), (0.07, 0.0), (0.11, 0.1), (0.09, 0.1), (0.0, 0.03)], seg=8, pos=polar(a, 0.55, 0.72))
with k.peca("cadeira_porao") as p:
    p.caixa("madeira", (0, 0, 0.5), (0.52, 0.5, 0.08), bisel=0.02); p.caixa("madeira", (0, 0.23, 1.0), (0.5, 0.06, 0.34), (-6, 0, 0), bisel=0.02)
    for sx in (-1, 1):
        for sy in (-1, 1):
            p.capsula("madeira2", (sx * 0.2, sy * 0.19, 0), (sx * 0.2, sy * 0.19, 0.5 if sy < 0 else 1.18), 0.035, seg=5)
with k.peca("telefone") as p:
    p.torno("madeira2", [(0.0, 0.0), (0.3, 0.0), (0.24, 0.08), (0.07, 0.12), (0.07, 0.95), (0.32, 1.0), (0.32, 1.07), (0.0, 1.08)], seg=9); p.casco("vermelho", [(-0.24, -0.2, 1.08), (0.24, -0.2, 1.08), (0.24, 0.2, 1.08), (-0.24, 0.2, 1.08), (-0.14, -0.04, 1.32), (0.14, -0.04, 1.32), (0.14, 0.12, 1.32), (-0.14, 0.12, 1.32)], bisel=0.03)
    p.capsula("vermelho", (-0.26, 0.04, 1.4), (0.26, 0.04, 1.4), 0.045, seg=6); p.esfera("vermelho", (-0.27, 0.04, 1.36), 0.08, seg=7); p.esfera("vermelho", (0.27, 0.04, 1.36), 0.08, seg=7); p.torno("creme", [(0.0, 0.0), (0.11, 0.0), (0.11, 0.03), (0.0, 0.03)], seg=9, pos=(0, -0.14, 1.2), rot=(38, 0, 0))
with k.peca("aquario") as p:
    p.caixa("madeira2", (0, 0, 0.3), (1.5, 0.8, 0.6), bisel=0.03); p.caixa("vidro", (0, 0, 1.06), (1.4, 0.7, 0.9), bisel=0.02); p.caixa("ferro2", (0, 0, 1.54), (1.48, 0.78, 0.08), bisel=0.01); p.caixa("tabua", (0, -0.02, 0.68), (1.36, 0.72, 0.12), bisel=0.01)
    for x, z, m, s in ((-0.35, 1.0, "laranja", 1), (0.3, 1.2, "laranja", -1)):
        p.esfera(m, (x, -0.37, z), (0.15, 0.03, 0.1), seg=8); p.placa(m, [(0, 0), (-0.12 * s, 0.09), (-0.12 * s, -0.09)], 0.03, (x - 0.12 * s, -0.38, z))
    p.caixa("papel", (0.1, -0.42, 0.3), (0.7, 0.03, 0.24), bisel=0.005)
with k.peca("porta_nada") as p:  # uma porta de pe no meio da sala, sem parede nenhuma
    p.caixa("creme", (0, 0, 0.05), (1.7, 0.7, 0.1), bisel=0.02); p.caixa("azul", (0, 0, 1.25), (1.1, 0.12, 2.3), bisel=0.02); p.esfera("ouro", (0.4, -0.12, 1.2), 0.07, seg=7)
    for s in (-1, 1):
        p.caixa("creme", (s * 0.64, 0, 1.25), (0.18, 0.24, 2.4), bisel=0.02)
    p.caixa("creme", (0, 0, 2.5), (1.46, 0.24, 0.18), bisel=0.02)
    for x in (-0.24, 0.24):
        for z in (0.7, 1.75):
            p.caixa("pano", (x, -0.07, z), (0.36, 0.03, 0.75), bisel=0.01)
with k.peca("vassouras") as p:  # a coleção da Dona Ofelia
    p.caixa("madeira2", (0, 0.2, 1.0), (1.7, 0.08, 0.14), bisel=0.02)
    for s in (-1, 1):
        p.capsula("madeira2", (s * 0.75, 0.25, 0), (s * 0.75, 0.25, 1.1), 0.06, seg=5)
    for i, m in enumerate(["ouro", "rosa", "verde", "azul", "laranja"]):
        x = -0.62 + i * 0.31; p.capsula("tabua", (x, 0.12, 0.42), (x, 0.17, 1.75), 0.028, seg=5); p.casco(m, [(x - 0.13, -0.02, 0.02), (x + 0.13, -0.02, 0.02), (x + 0.13, 0.2, 0.02), (x - 0.13, 0.2, 0.02), (x - 0.06, 0.06, 0.46), (x + 0.06, 0.06, 0.46), (x + 0.06, 0.16, 0.46), (x - 0.06, 0.16, 0.46)])
with k.peca("balde") as p:
    p.torno("azul", [(0.0, 0.0), (0.24, 0.0), (0.34, 0.5), (0.37, 0.5), (0.37, 0.56), (0.31, 0.56), (0.22, 0.08), (0.0, 0.08)], seg=10); p.torno("tela", [(0.0, 0.4), (0.3, 0.42)], seg=10)
    for i in range(6):
        a, b = i * pi / 6, (i + 1) * pi / 6; p.capsula("ferro", (cos(a) * 0.36, 0, 0.52 + sin(a) * 0.32), (cos(b) * 0.36, 0, 0.52 + sin(b) * 0.32), 0.02, seg=5)
with k.peca("esfregao") as p:
    p.capsula("tabua", (0, 0, 0.3), (0.12, 0.05, 1.9), 0.035, seg=5); p.torno("creme", [(0.0, 0.0), (0.34, 0.0), (0.3, 0.1), (0.1, 0.34), (0.0, 0.36)], seg=8)
with k.peca("espelho_porao") as p:
    p.torno("ouro", [(0.0, -0.06), (0.72, -0.06), (0.72, 0.06), (0.0, 0.06)], seg=12, pos=(0, 0, 1.4), rot=(90, 0, 0), esc=(0.8, 1.35)); p.torno("tela", [(0.0, -0.03), (0.6, -0.03), (0.6, 0.03), (0.0, 0.03)], seg=12, pos=(0, -0.06, 1.4), rot=(90, 0, 0), esc=(0.8, 1.38)); p.caixa("madeira2", (0, 0, 0.12), (1.3, 0.5, 0.24), bisel=0.04)
    for s in (-1, 1):
        p.capsula("madeira2", (s * 0.6, 0, 0.2), (s * 0.66, 0, 1.4), 0.06, seg=6)
with k.peca("bolo_ata") as p:  # o aniversario que ninguem cancelou
    p.torno("madeira", [(0.0, 0.0), (0.55, 0.0), (0.12, 0.1), (0.12, 0.7), (0.75, 0.74), (0.75, 0.82), (0.0, 0.82)], seg=10); p.torno("rosa", [(0.0, 0.82), (0.5, 0.82), (0.5, 1.08), (0.0, 1.1)], seg=10); p.torno("creme", [(0.0, 1.08), (0.36, 1.08), (0.36, 1.32), (0.0, 1.34)], seg=10); p.torno("creme", [(0.44, 1.02), (0.54, 1.02), (0.54, 1.12), (0.44, 1.12)], seg=10)
    for i in range(5):
        a = i * 1.257; p.capsula("azul", polar(a, 0.22, 1.32), polar(a, 0.22, 1.52), 0.02, seg=5); p.esfera("luz", polar(a, 0.22, 1.57), (0.03, 0.03, 0.05), seg=5)

# ================================================================== arma do Sindico: o carimbo da ata
with k.peca("arma_carimbo") as p:
    p.capsula("madeira2", (0, 0, -0.24), (0, 0, 0.5), 0.032, seg=6); p.esfera("ouro", (0, 0, -0.26), 0.05, seg=7); p.torno("madeira", [(0.0, 0.42), (0.09, 0.44), (0.06, 0.52), (0.2, 0.6), (0.24, 0.64), (0.24, 0.72), (0.0, 0.72)], seg=10); p.torno("vermelho", [(0.0, 0.72), (0.25, 0.72), (0.25, 0.8), (0.0, 0.8)], seg=10); p.caixa("creme", (0, 0, 0.82), (0.34, 0.08, 0.03), bisel=0.005)

k.exportar(sys.argv[1])
