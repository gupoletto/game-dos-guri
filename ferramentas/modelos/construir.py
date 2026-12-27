"""Pedacos de construcao usados por mais de um arquivo: telhado, janela, porta e paredes. A frente e -Y."""
import math

R = math.radians


def telhado(p, larg, prof, z, alt, mat="telhado", beiral=0.35, esp=0.14, cx=0, cy=0):
    inc = math.degrees(math.atan2(alt, larg / 2 + beiral))
    comp = math.hypot(alt, larg / 2 + beiral)
    for s in (1, -1):
        p.caixa(mat, (cx + s * (larg / 2 + beiral) / 2, cy, z + alt / 2), (comp + 0.1, prof + beiral * 2, esp), rot=(0, s * inc, 0), bisel=0.03)
        for i in range(1, 4):  # fileiras de telhas
            f = i / 4
            p.caixa(mat, (cx + s * (larg / 2 + beiral) * f, cy, z + alt * (1 - f) + 0.1), (0.09, prof + beiral * 2 + 0.04, 0.07), rot=(0, s * inc, 0), bisel=0.02)
    p.capsula("madeira2", (cx, cy - prof / 2 - beiral, z + alt + 0.06), (cx, cy + prof / 2 + beiral, z + alt + 0.06), 0.1, seg=6)
    for y in (-1, 1):
        p.placa("parede", [(-larg / 2, 0), (larg / 2, 0), (0, alt * larg / (larg + 2 * beiral))], 0.12, pos=(cx, cy + y * (prof / 2 - 0.06), z))

def janela(p, x, y, z, rot=0, w=0.8, h=0.8):
    c, s = math.cos(R(rot)), math.sin(R(rot))
    def q(dx, dy):
        return (x + dx * c - dy * s, y + dx * s + dy * c, z)
    p.caixa("vidro", q(0, -0.02), (w, 0.08, h), rot=(0, 0, rot), bisel=0)
    p.caixa("madeira2", q(0, -0.05), (0.07, 0.08, h), rot=(0, 0, rot), bisel=0)
    p.caixa("madeira2", q(0, -0.05), (w, 0.08, 0.07), rot=(0, 0, rot), bisel=0)
    for dz in (-h / 2, h / 2):
        a = q(0, -0.05)
        p.caixa("madeira", (a[0], a[1], z + dz), (w + 0.2, 0.14, 0.1), rot=(0, 0, rot), bisel=0.02)
    for dx in (-w / 2, w / 2):
        p.caixa("madeira", q(dx, -0.05), (0.1, 0.12, h), rot=(0, 0, rot), bisel=0.02)

def porta(p, x, y, w=1.1, h=2.1, mat="madeira"):
    p.caixa(mat, (x, y - 0.03, h / 2), (w, 0.12, h), bisel=0.03)
    for i in range(1, 4):
        p.caixa("madeira2", (x - w / 2 + w * i / 4, y - 0.1, h / 2), (0.03, 0.03, h - 0.1), bisel=0)
    p.caixa("madeira2", (x, y - 0.04, h + 0.08), (w + 0.4, 0.2, 0.18), bisel=0.03)
    for s in (1, -1):
        p.caixa("madeira2", (x + s * (w / 2 + 0.1), y - 0.04, h / 2), (0.18, 0.18, h), bisel=0.03)
    p.esfera("ouro", (x + w * 0.33, y - 0.13, h * 0.48), 0.055, seg=8)

def paredes(p, larg, prof, alt, mat="parede", cx=0, cy=0, z0=0, base=True):
    if base: p.caixa("pedra", (cx, cy, z0 - 0.4), (larg + 0.3, prof + 0.3, 1.3), bisel=0.06)
    p.caixa(mat, (cx, cy, z0 + alt / 2), (larg, prof, alt), bisel=0)
    for x in (-1, 1):
        for y in (-1, 1):
            p.caixa("madeira2", (cx + x * larg / 2, cy + y * prof / 2, z0 + alt / 2), (0.24, 0.24, alt), bisel=0.03)
    for y in (-1, 1):
        p.caixa("madeira2", (cx, cy + y * prof / 2, z0 + alt - 0.1), (larg, 0.2, 0.2), bisel=0.03)
    for x in (-1, 1):
        p.caixa("madeira2", (cx + x * larg / 2, cy, z0 + alt - 0.1), (0.2, prof, 0.2), bisel=0.03)
