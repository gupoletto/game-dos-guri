# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "pillow", "scipy"]
# ///
"""Monta as texturas do jogo.

Fontes: arte/texturas/polyhaven/*.jpg (Poly Haven, licenca CC0; `_h` e a altura), arte/texturas/*.png e
padroes feitos por conta. Saida (em public/texturas), grades de 4 colunas com quadros que se repetem sem emenda:
  objetos.webp           R = claro/escuro do material, G e B = relevo (normal x e y); quadros de 512
  chao.webp, chao_n.webp cor do chao dividida pela media (o jogo aplica o tom de cada lugar) e relevo + altura; 512
  chao_g*.webp           as mesmas duas com quadros de 1024, para computador
Uso: uv run --script ferramentas/texturas.py
"""
import math
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom

RAIZ = Path(__file__).resolve().parent.parent
T = 512
OBJETOS = ["liso", "tecido", "couro", "metal", "madeira", "casca", "folhas", "rocha", "pelo", "telha", "reboco", "pedras", "pele", "cabelo", "escama", "gelo"]
CHAO = ["grama", "mata", "terra", "neve", "rocha_chao", "lava", "calcada", "areia"]
PH = RAIZ / "arte/texturas/polyhaven"
rng = np.random.default_rng(3)
borra = lambda a, s: gaussian_filter(a, s, mode="wrap")
g = np.stack(np.meshgrid(np.arange(T) / T, np.arange(T) / T, indexing="xy"), 0)
X, Y = g


def carregar(nome):
    if not (RAIZ / "arte/texturas" / f"{nome}.png").exists():
        nome = "terra"
    return np.asarray(Image.open(RAIZ / "arte/texturas" / f"{nome}.png").convert("RGB").resize((T, T), Image.LANCZOS), dtype=np.float32) / 255


def sem_emenda(a, borda=0.22):
    """Mistura a imagem com ela mesma deslocada, usando a deslocada so perto das bordas."""
    b = np.roll(a, (T // 2, T // 2), (0, 1))
    d = np.minimum.reduce([X, 1 - X, Y, 1 - Y])
    m = np.clip(d / borda, 0, 1)
    m = m * m * (3 - 2 * m)
    # a divisa segue os claros e escuros, para nao parecer um degrade
    lum = borra(a.mean(2) - b.mean(2), 2)
    m = np.clip((m - 0.5 + lum * 0.9 * (1 - abs(2 * m - 1))) * 3 + 0.5, 0, 1)
    m = np.where(d < 0.004, 0, borra(m, 2.5))[..., None]
    return a * m + b * (1 - m)


def aplainar(a, s=70):
    """Tira manchas grandes de luz, que denunciariam a repeticao."""
    return a / np.maximum(gaussian_filter(a, (s, s, 0) if a.ndim == 3 else s, mode="wrap"), 0.05)


def relevo(h, forca):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * forca
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * forca
    n = 1 / np.sqrt(dx * dx + dy * dy + 1)
    return -dx * n, dy * n


def fbm(freq, oct=5, persiste=0.5, estica=(1, 1)):
    r, amp, tot = 0, 1.0, 0
    for o in range(oct):
        n = freq * 2 ** o
        a, b = max(1, int(n * estica[1])), max(1, int(n * estica[0]))
        if max(a, b) > T // 2:
            break
        q = rng.random((a, b))
        q = np.pad(q, 2, mode="wrap")
        z = zoom(q, (T / a, T / b), order=3, mode="nearest", grid_mode=True)
        i, j = int(round(2 * T / a)), int(round(2 * T / b))
        r = r + z[i:i + T, j:j + T] * amp
        tot += amp
        amp *= persiste
    return r / tot


def norm(a, dp=0.16):
    a = a - a.mean()
    return np.clip(0.5 + a / max(a.std(), 1e-6) * dp, 0.04, 1)


def celulas(n, anis=1.0):
    """Distancias ao ponto mais perto e ao segundo, num campo de pontos que se repete."""
    p = np.stack(np.meshgrid(np.arange(n), np.arange(n), indexing="xy"), -1).reshape(-1, 2)
    p = (p + 0.5 + rng.uniform(-0.38, 0.38, p.shape)) / n
    d1, d2, quem = np.full((T, T), 9.0), np.full((T, T), 9.0), np.zeros((T, T), int)
    for i, (a, b) in enumerate(p):
        dx, dy = np.abs(X - a), np.abs(Y - b)
        d = np.hypot(np.minimum(dx, 1 - dx), np.minimum(dy, 1 - dy) * anis)
        novo = d < d1
        d2 = np.where(novo, d1, np.minimum(d2, d))
        quem = np.where(novo, i, quem)
        d1 = np.where(novo, d, d1)
    return d1 * n, d2 * n, quem


def feita(nome):
    if nome == "liso":
        h = fbm(8, 5)
        return norm(h, 0.05), h, 0.6
    if nome == "tecido":
        n = 64
        a, b = np.sin(X * n * 2 * math.pi), np.sin(Y * n * 2 * math.pi)
        xadrez = np.sign(np.sin(X * n * math.pi) * np.sin(Y * n * math.pi))
        h = np.where(xadrez > 0, np.abs(np.cos(X * n * math.pi)) ** 0.6, np.abs(np.cos(Y * n * math.pi)) ** 0.6) + fbm(60, 2) * 0.35
        return norm(borra(h, 0.8) + fbm(5, 4) * 0.5, 0.10), borra(h, 0.9), 1.5
    if nome == "metal":
        riscos = fbm(3, 7, 0.75, (1, 40)) * 0.6 + fbm(6, 5) * 0.7
        amassado = borra(rng.random((T, T)), 9) * 14
        return norm(riscos, 0.09), riscos * 0.4 + amassado * 0.12, 3.0
    if nome == "pele":
        d1, d2, _ = celulas(40)
        h = np.clip(d2 - d1, 0, 0.4)
        return norm(fbm(6, 5) + h * 0.15, 0.035), h, 0.5
    if nome == "cabelo":
        h = fbm(28, 3, 0.7, (3, 0.10)) + fbm(8, 3, 0.6, (3, 0.15)) * 0.8
        return norm(h, 0.17), h, 2.6
    if nome == "escama":
        n = 14
        yy = Y * n
        fila = np.floor(yy)
        melhor = np.zeros((T, T))
        for k in (0, 1):
            f = fila - k
            cx = X * n + (f % 2) * 0.5
            u, v = cx - np.floor(cx) - 0.5, yy - f
            r = np.hypot(u * 1.0, (v - 0.45) * 0.95)
            melhor = np.where((r < 0.62) & (melhor == 0), (1.15 - r) * (1 - 0.35 * k) * 0.8, melhor)
        return norm(melhor, 0.13), borra(melhor, 1.2), 4.5
    if nome == "gelo":
        d1, d2, _ = celulas(5)
        racha = np.exp(-((d2 - d1) / 0.035) ** 2)
        h = fbm(4, 6) + racha * 0.35
        return norm(h, 0.10), h, 2.2


def ph(nome, altura, lado):
    m = "L" if altura else "RGB"
    return np.asarray(Image.open(PH / f"{nome}{'_h' if altura else ''}.jpg").convert(m).resize((lado, lado), Image.LANCZOS), dtype=np.float32) / 255


def quadro_objeto(nome):
    global rng
    rng = np.random.default_rng(3 + OBJETOS.index(nome))
    if (PH / f"{nome}.jpg").exists():
        a, h = aplainar(ph(nome, False, T), 90).mean(2), ph(nome, True, T)
        nx, ny = relevo(norm(h, 0.2), {"tecido": 1.6, "couro": 1.8, "reboco": 1.5, "madeira": 2.0}.get(nome, 2.6))
        return np.stack([norm(a, {"tecido": 0.09, "reboco": 0.08, "madeira": 0.13, "couro": 0.12}.get(nome, 0.17)), nx * 0.5 + 0.5, ny * 0.5 + 0.5], 2)
    f = RAIZ / "arte/texturas" / f"{nome}.png"
    if f.exists():
        a = aplainar(sem_emenda(carregar(nome))).mean(2)
        r, h, forca = norm(a, 0.17), borra(a, 1.1), {"folhas": 2.2, "pelo": 2.4, "telha": 2.6}.get(nome, 2.8)
    else:
        r, h, forca = feita(nome)
    nx, ny = relevo(h, forca)
    return np.stack([r, nx * 0.5 + 0.5, ny * 0.5 + 0.5], 2)


def quadro_chao(par):
    """Cor e relevo de uma camada do chao, no tamanho pedido."""
    n, lado = par
    pronto = (PH / f"{n}.jpg").exists()
    b = ph(n, False, lado) if pronto else np.asarray(Image.fromarray((np.clip(sem_emenda(carregar(n)), 0, 1) * 255).astype(np.uint8)).resize((lado, lado), Image.LANCZOS), dtype=np.float32) / 255
    if n == "lava":
        cor, h = b, borra(-b[..., 0], 1.2 * lado / T)
    else:
        a = aplainar(b, 90 * lado / T)
        a = a / a.reshape(-1, 3).mean(0)
        cor = np.clip((a * 0.72 + a.mean(2, keepdims=True) * 0.28) * 0.5, 0, 1)
        h = ph(n, True, lado) if pronto else borra(a.mean(2), 1.2)
    h = norm(h, 0.2)
    nx, ny = relevo(h, {"neve": 2.6, "areia": 2.2, "grama": 1.7, "mata": 1.7, "lava": 2.6}.get(n, 2.4) * lado / T)
    return cor, np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, h], 2)


def grade(quadros, nome, qual):
    t = quadros[0].shape[0]
    o = np.full((t * math.ceil(len(quadros) / 4), t * 4, 3), 0.5, dtype=np.float32)
    for i, q in enumerate(quadros):
        o[(i // 4) * t:(i // 4 + 1) * t, (i % 4) * t:(i % 4 + 1) * t] = q
    s = RAIZ / "public/texturas" / nome
    s.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray((np.clip(o, 0, 1) * 255 + 0.5).astype(np.uint8)).save(s, quality=qual, method=5)
    print(s.relative_to(RAIZ), f"{s.stat().st_size / 1024:.0f} kB", flush=True)


if __name__ == "__main__":
    with ProcessPoolExecutor(3) as ex:
        obj = ex.map(quadro_objeto, OBJETOS)
        pq, gr = list(ex.map(quadro_chao, [(n, 512) for n in CHAO])), list(ex.map(quadro_chao, [(n, 1024) for n in CHAO]))
        feito = [ex.submit(grade, *x) for x in ((list(obj), "objetos.webp", 88), ([c for c, _ in pq], "chao.webp", 84), ([n for _, n in pq], "chao_n.webp", 82), ([c for c, _ in gr], "chao_g.webp", 80), ([n for _, n in gr], "chao_gn.webp", 78))]
        for f in feito:
            f.result()
