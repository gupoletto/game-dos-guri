"""Grava todas as falas com o Qwen3-TTS (gratis, roda no processador). Pode parar e chamar de novo: so faz o que falta.

Uso: python gera.py <pt|en> <falas.json> <pasta de referencias> <pasta de saida> [--so arquivo.txt] [--semente N]
"""
import argparse, json, sys, time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

sys.path.insert(0, str(Path(__file__).parent))
from elenco import ELENCO, GRITOS, IGUAIS
from texto import falavel

a = argparse.ArgumentParser()
for x in ("lang", "falas", "refs", "saida"): a.add_argument(x)
a.add_argument("--so"); a.add_argument("--folga", type=float, default=1.35); a.add_argument("--semente", type=int, default=1); a.add_argument("--modelo", default="Qwen/Qwen3-TTS-12Hz-1.7B-Base"); a.add_argument("--lote", type=int, default=24); a.add_argument("--fila", action="store_true")
a = a.parse_args(); torch.set_num_threads(4); torch.manual_seed(a.semente)
saida = Path(a.saida); saida.mkdir(parents=True, exist_ok=True); H = [f"h{i}" for i in range(1, 8)]

itens = []
for n, f in enumerate(json.load(open(a.falas))):
    if f.get("op"): continue
    t = falavel(f["k"], f.get(a.lang) or (f["t"] if a.lang == "pt" else ""), a.lang)
    if not t: continue
    ordem = 0 if f["de"].startswith("c") else 1  # a historia principal primeiro
    if f["q"] == "eu": itens += [(ordem, f"{f['k']}-{h}", h, t) for h in H]
    else: itens.append((ordem, f["k"], IGUAIS.get(f["q"], f["q"]), t))
for g, frases in GRITOS.items(): itens += [(2, f"{g}-{h}", h, frases[0 if a.lang == "pt" else 1]) for h in H]
if a.so: so = set(open(a.so).read().split()); itens = [i for i in itens if i[1] in so]
else: itens = [i for i in itens if not (saida / f"{i[1]}.wav").exists()]
itens.sort(key=lambda i: (i[0], len(i[3])))
print(len(itens), "gravacoes,", sum(len(i[3]) for i in itens), "letras", flush=True)
if a.fila: sys.exit()

from qwen_tts import Qwen3TTSModel
m = Qwen3TTSModel.from_pretrained(a.modelo, device_map="cpu", dtype=torch.bfloat16)
nome = "Portuguese" if a.lang == "pt" else "English"
voz = {}
def ref(v):
    if v not in voz:
        acha = lambda l: next((q for q in sorted(Path(a.refs).glob(f"{v}_{l}.*")) if q.suffix in (".wav", ".opus")), None)
        l = a.lang if acha(a.lang) else "pt"  # sem referencia no idioma, a mesma voz do portugues fala o outro
        voz[v] = m.create_voice_clone_prompt(ref_audio=str(acha(l)), ref_text=ELENCO[v][1 if l == "pt" else 2])[0]
    return voz[v]
# A biblioteca decodifica a referencia inteira junto com cada fala e depois joga fora. Os ultimos 50 quadros
# (4 s) dao o mesmo som (diferenca medida: 0,4 dB no espectro) em metade do tempo. Com 25 ja muda (1,1 dB).
QUADRO, CONTEXTO, tam_ref, _decode = 1920, 50, [], m.model.speech_tokenizer.decode
def decode(lista, *r, **k):
    """Aos poucos (no maximo 700 quadros por vez, uns 56 s), para nao encher a memoria."""
    t = time.time(); corte = [max(0, n - CONTEXTO) for n in tam_ref]; c = [{"audio_codes": x["audio_codes"][n:]} for x, n in zip(lista, corte, strict=True)]; w = []
    while len(w) < len(c):
        i = len(w); q = 1
        while i + q < len(c) and (q + 1) * max(len(x["audio_codes"]) for x in c[i:i + q + 1]) <= 700: q += 1
        x, sr = _decode(c[i:i + q], *r, **k); w += x
    decode.t = time.time() - t
    return [np.concatenate([np.zeros(n * QUADRO, x.dtype), x]) for x, n in zip(w, corte)], sr
m.model.speech_tokenizer.decode = decode
feito = 0.0; t0 = time.time()
while itens:
    lote, itens = itens[:a.lote], itens[a.lote:]; t1 = time.time()
    vozes = [ref(i[2]) for i in lote]; tam_ref[:] = [v.ref_code.shape[0] for v in vozes]
    with torch.inference_mode():
        w, sr = m.generate_voice_clone(text=[i[3] for i in lote], language=[nome] * len(lote), voice_clone_prompt=vozes, max_new_tokens=int(20 + max(len(i[3]) for i in lote) * a.folga))
    s = 0
    for i, x in zip(lote, w): sf.write(saida / f"{i[1]}.wav", x, sr); s += len(x) / sr
    feito += s; print(f"{len(itens)} faltam | lote {s:.0f} s de fala em {time.time() - t1:.0f} s, {decode.t:.0f} no audio (x{(time.time() - t1) / s:.2f}) | total {feito / 60:.1f} min em {(time.time() - t0) / 60:.1f}", flush=True)
print("fim", flush=True)
