"""Grava as falas em portugues do Brasil com o Chatterbox (gratis, no processador). Pode parar e chamar de novo: so faz o que falta.

Uso: CHATTERBOX=<pasta do codigo> python gera_br.py <falas.json> <../../arte/vozes/brasil> <pasta wav> [--so lista.txt] [--semente N] [--lote N]
"""
import argparse, json, os, subprocess, time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

from brasil import BRASIL, PASSO, falado
from elenco import GRITOS, IGUAIS

HEROIS = [f"h{i}" for i in range(1, 8)]


def lista(falas):
    """(ordem, nome do arquivo, voz, texto falado) de tudo que o jogo diz em portugues."""
    l = []
    for f in json.load(open(falas)):
        if f.get("op") or not (t := falado(f["k"], f["q"], f["t"])): continue
        ordem = 0 if f["de"].startswith("c") else 1  # a historia principal primeiro
        if f["q"] == "eu": l += [(ordem, f"{f['k']}-{h}", h, t) for h in HEROIS]
        else: l.append((ordem, f["k"], IGUAIS.get(f["q"], f["q"]), t))
    return l + [(-1, f"{g}-{h}", h, x[0]) for g, x in GRITOS.items() for h in HEROIS]


def arruma(x, sr, pausa):
    """Tira o silencio das pontas e encurta pausa comprida: desenho animado nao fica esperando."""
    j = sr // 100; n = len(x) // j; e = np.sqrt((x[: n * j].reshape(n, j) ** 2).mean(1)); som = e > max(0.004, e.max() * 0.025); q = np.flatnonzero(som)
    if not len(q): return x
    fica, vazio = np.zeros(n, bool), 0
    for i in range(max(0, q[0] - 3), min(n, q[-1] + 10)): vazio = 0 if som[i] else vazio + 1; fica[i] = vazio <= pausa * 100
    y = x[: n * j].reshape(n, j)[fica].reshape(-1).copy(); f = min(len(y) // 2, sr // 100); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    for c in np.flatnonzero(np.diff(np.flatnonzero(fica)) > 1): a = (c + 1) * j; y[a - 60:a] *= np.linspace(1, 0, 60); y[a:a + 60] *= np.linspace(0, 1, 60)
    return y


def grava(arq, x, sr, voz):
    """Tom muda garganta e nota juntas; passo so apressa ou acalma."""
    tom, passo = 2 ** (BRASIL[voz][2] / 12), PASSO.get(voz, 1); x = arruma(x, sr, 0.6 if BRASIL[voz][3][0] < 0.7 else 0.38)
    if tom == 1 and passo == 1: return sf.write(arq, x, sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"asetrate={round(sr * tom)},aresample={sr},atempo={passo / tom:.4f}", str(arq)], input=x.astype(np.float32).tobytes(), check=True)


if __name__ == "__main__":
    a = argparse.ArgumentParser(); [a.add_argument(x) for x in ("falas", "refs", "saida")]; a.add_argument("--so"); a.add_argument("--semente", type=int, default=1); a.add_argument("--lote", type=int, default=20); a.add_argument("--nucleos", type=int, default=4); a = a.parse_args()
    saida = Path(a.saida); saida.mkdir(parents=True, exist_ok=True); so = set(open(a.so).read().split()) if a.so else None
    itens = sorted((i for i in lista(a.falas) if (i[1] in so if so is not None else not (saida / f"{i[1]}.wav").exists())), key=lambda i: (i[0], len(i[3]))); print(len(itens), "gravacoes", flush=True)
    from motor_br import Motor
    m = Motor(a.nucleos); torch.manual_seed(a.semente); refs = {v: str(next(Path(a.refs).glob(f"{v}.*"))) for v in {i[2] for i in itens}}; feito, t0 = 0, time.time()
    while itens:
        l, itens = itens[: a.lote], itens[a.lote:]; t = time.time(); cod = m.codigos([(x, refs[v], *BRASIL[v][3]) for _, _, v, x in l]); t1 = time.time(); s = 0
        for (_, nome, v, _), w in zip(l, m.sons([(c, refs[i[2]]) for i, (c, _) in zip(l, cod)])): s += len(w) / m.sr; grava(saida / f"_{nome}.wav", w, m.sr, v); os.replace(saida / f"_{nome}.wav", saida / f"{nome}.wav")
        feito += s; print(f"{len(itens)} faltam | {s:.0f} s de fala: codigos {t1 - t:.0f} s, som {time.time() - t1:.0f} s | total {feito / 60:.1f} min em {(time.time() - t0) / 60:.1f}", flush=True)
    print("fim", flush=True)
