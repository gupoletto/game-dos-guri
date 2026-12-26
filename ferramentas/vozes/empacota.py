"""Transforma as gravacoes em mp3 pequenos e escreve a lista que o jogo le.

Uso: python empacota.py <pt|en> <pasta wav> <public/vozes> [falas.json com a traducao]
Corta o silencio das pontas, iguala o volume e usa mono 24 kHz. Precisa de ffmpeg.
"""
import hashlib, json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

lang, wavs, fora = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
pasta = fora / lang; pasta.mkdir(parents=True, exist_ok=True)
CORTA = "silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.12,areverse"

def dura(arq):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout)

def um(w):
    s = pasta / f"{w.stem}.mp3"
    if not s.exists() or s.stat().st_mtime < w.stat().st_mtime:
        # Em duas passadas: cortar o silencio e nivelar o volume juntos trava o ffmpeg 6.1 em alguns audios e deixa a fala pela metade
        corte = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", w, "-af", CORTA, "-f", "wav", "-"], check=True, timeout=60, capture_output=True).stdout
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "-", "-af", "loudnorm=I=-17:TP=-1.5:LRA=9,aresample=24000", "-ac", "1", "-c:a", "libmp3lame", "-q:a", "5", s], input=corte, check=True, timeout=60)
        inteiro = (len(corte) - 78) / 48000  # segundos: 24 kHz, 16 bits, um canal
        if (tem := dura(s)) < inteiro - 0.05: s.unlink(); raise SystemExit(f"{w.stem} saiu cortada: {tem:.2f} s de {inteiro:.2f} s")
    return w.stem, round(dura(s), 2), hashlib.md5(s.read_bytes()).hexdigest()[:6]

with ThreadPoolExecutor(3) as e: lista = {k: [d, 0, v] for k, d, v in e.map(um, sorted(wavs.glob("[!_]*.wav"))) if d > 0.15}
if lang != "pt" and len(sys.argv) > 4:
    for f in json.load(open(sys.argv[4])):
        if f.get(lang): x = lista.setdefault(f["k"], [0, 0]); x[1] = f[lang]
for m in pasta.glob("*.mp3"):
    if m.stem not in lista: m.unlink()
(fora / f"{lang}.json").write_text(json.dumps(lista, ensure_ascii=False, separators=(",", ":")))
print(len(lista), "falas,", round(sum(v[0] for v in lista.values()) / 60, 1), "min,", round(sum(m.stat().st_size for m in pasta.glob("*.mp3")) / 1e6, 1), "MB")
