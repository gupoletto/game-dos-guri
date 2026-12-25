"""Ouve cada gravacao com o Whisper (gratis, no processador) e aponta as que nao dizem o texto certo.

Uso: python confere.py <pt|en> <falas.json> <pasta wav> <modelo whisper> <lista de ruins.txt> [pedaco/total]
"""
import difflib, json, re, subprocess, sys, unicodedata
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

sys.path.insert(0, str(Path(__file__).parent))
from elenco import GRITOS
from texto import falavel

lang, falas, wavs, modelo, ruins = sys.argv[1], json.load(open(sys.argv[2])), Path(sys.argv[3]), sys.argv[4], Path(sys.argv[5])
texto = {f["k"]: falavel(f["k"], f.get(lang) or f["t"], lang) for f in falas if not f.get("op")}
texto.update({g: x[0 if lang == "pt" else 1] for g, x in GRITOS.items()})
visto = Path(str(ruins) + ".visto"); ja = dict(l.split("\t")[:2] for l in visto.read_text().splitlines()) if visto.exists() else {}
m = WhisperModel(modelo, device="cpu", compute_type="int8", cpu_threads=2)
so = lambda t: "".join(re.findall(r"[a-z0-9]", unicodedata.normalize("NFD", t.lower()).encode("ascii", "ignore").decode()))
onda = lambda p: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
with visto.open("a") as v:
    for p in sorted(wavs.glob("*.wav")):
        marca = str(int(p.stat().st_mtime)); t = texto.get(re.sub(r"-h\d$", "", p.stem))
        if not t or ja.get(p.stem) == marca: continue
        x = onda(p); s, _ = m.transcribe(x, language=lang, beam_size=1, condition_on_previous_text=False); o = " ".join(q.text.strip() for q in s)
        n = difflib.SequenceMatcher(None, so(t), so(o), autojunk=False).ratio(); seg = len(x) / 16000; ritmo = len(so(t)) / max(0.2, seg)
        v.write(f"{p.stem}\t{marca}\t{n:.2f}\t{seg:.1f}\t{ritmo:.1f}\t{t}\t{o}\n"); v.flush()
todas = {}
for l in visto.read_text().splitlines(): c = l.split("\t"); todas[c[0]] = c
mau = [c for c in todas.values() if (float(c[2]) < (0.72 if len(so(c[5])) > 12 else 0.5)) or float(c[4]) < 4.5 or float(c[4]) > 24]
ruins.write_text("\n".join(c[0] for c in mau)); print(len(todas), "ouvidas,", len(mau), "para refazer")
for c in mau[:60]: print(c[0], c[2], c[4], "|", c[5][:60], "=>", c[6][:60])
