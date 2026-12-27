"""Ouve cada gravacao brasileira e aponta as ruins: texto errado, sotaque de Portugal, grito, voz que mudou de pessoa, fala arrastada ou atropelada.

Uso: python confere_br.py <falas.json> <pasta wav> <notas.tsv> <lista de ruins.txt> [--parte 0/2]
Modelos gratis: Whisper (o que foi dito) e lgris/portuguese-accent-classifier (Brasil x Portugal), nas pastas WHISPER e SOTAQUE.
A nota da voz (Hz) e comparada com a mediana do proprio personagem: muito acima e grito, muito abaixo e outra pessoa. Pode parar e chamar de novo.
"""
import argparse, difflib, json, os, re, subprocess, unicodedata, warnings
from pathlib import Path

import numpy as np

warnings.filterwarnings("ignore"); os.environ["HF_HUB_OFFLINE"] = "1"
IGUAL = {"está": "tá", "estou": "tô", "estava": "tava", "estavam": "tavam", "para": "pra", "pro": "pra o", "pros": "pra os", "pras": "pra as"}
UNID = "zero um dois tres quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezesseis dezessete dezoito dezenove".split()
DEZ, CEM = "vinte trinta quarenta cinquenta sessenta setenta oitenta noventa".split(), "cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos".split()


def extenso(n):
    """O ouvinte escreve 40 onde a pessoa disse quarenta: sem isto, fala certa parece errada."""
    if n < 20: return UNID[n]
    if n < 100: return DEZ[n // 10 - 2] + (f" e {UNID[n % 10]}" if n % 10 else "")
    if n < 1000: return "cem" if n == 100 else CEM[n // 100 - 1] + (f" e {extenso(n % 100)}" if n % 100 else "")
    return (f"{extenso(n // 1000)} mil" if n >= 2000 else "mil") + (f" {extenso(n % 1000)}" if n % 1000 else "") if n < 1e6 else str(n)


def limpa(t):
    t = " ".join(extenso(int(p)) if p.isdigit() else IGUAL.get(p, p) for p in re.findall(r"[\wÀ-ÿ]+", t.lower())); return "".join(re.findall(r"[a-z0-9]", unicodedata.normalize("NFD", t).encode("ascii", "ignore").decode()))
def onda(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32).copy()


def nota(x):
    """Altura do meio da fala, em Hz (0 = sem voz)."""
    import librosa
    if len(x) < 4000: return 0
    f = librosa.yin(x[:128000], fmin=60, fmax=700, sr=16000, frame_length=1024, hop_length=256); e = librosa.feature.rms(y=x[:128000], frame_length=1024, hop_length=256)[0][: len(f)]; f = f[: len(e)][e > e.max() * 0.2]; f = f[(f > 65) & (f < 690)]
    return float(np.median(f)) if len(f) > 6 else 0


def ruim(c, meio):
    """c = [nome, data, igual, br, hz, segundos, letras, texto, ouvido, voz]. Fala curtinha engana o Whisper e o medidor de sotaque: nela so conta o tempo."""
    igual, br, hz, s, n = map(float, c[2:7]); ritmo = n / max(0.2, s); salto = 12 * abs(np.log2(hz / meio[c[9]])) if hz and meio.get(c[9]) else 0
    if n < 8: return s < 0.18 or s > 0.9 + n * 0.14
    return igual < (0.8 if n > 24 else 0.62) or (s > 1.6 and br < 0.5) or salto > 7 or ritmo > 24 or s > 1.2 + n * 0.125


if __name__ == "__main__":
    a = argparse.ArgumentParser(); [a.add_argument(x) for x in ("falas", "wavs", "notas", "ruins")]; a.add_argument("--parte", default="0/1"); a.add_argument("--nucleos", type=int, default=2); a = a.parse_args(); eu, de = map(int, a.parte.split("/"))
    from gera_br import lista
    itens = lista(a.falas); texto, voz = {n: t for _, n, _, t in itens}, {n: v for _, n, v, _ in itens}; notas = Path(a.notas); data = lambda n: str(int(q.stat().st_mtime)) if (q := Path(a.wavs) / f"{n}.wav").exists() else ""
    le = lambda: {c[0]: c for p in sorted(notas.parent.glob(notas.stem + "*.tsv")) for l in p.read_text().splitlines() if (c := l.split("\t"))[1] == data(c[0])}  # nota de gravacao ja trocada nao vale
    ja = le(); fila = [p for i, p in enumerate(sorted(Path(a.wavs).glob("[!_]*.wav"))) if i % de == eu and p.stem in texto and ja.get(p.stem, [0, 0])[1] != str(int(p.stat().st_mtime))]
    if fila:
        import torch
        from faster_whisper import WhisperModel
        from transformers import AutoFeatureExtractor, AutoModelForAudioClassification
        torch.set_num_threads(a.nucleos); w = WhisperModel(os.environ["WHISPER"], device="cpu", compute_type="int8", cpu_threads=a.nucleos); s = AutoModelForAudioClassification.from_pretrained(os.environ["SOTAQUE"]).eval(); fe = AutoFeatureExtractor.from_pretrained(os.environ["SOTAQUE"])
        with torch.inference_mode(), notas.with_name(f"{notas.stem}.{eu}.tsv").open("a") as f:
            for p in fila:
                x = onda(p); o = " ".join(q.text.strip() for q in w.transcribe(x, language="pt", beam_size=1, condition_on_previous_text=False)[0]); t = limpa(texto[p.stem])
                br = np.mean([torch.softmax(s(**fe(x[i:i + 80000], sampling_rate=16000, return_tensors="pt")).logits, -1)[0, 0].item() for i in range(0, max(1, len(x) - 24000), 80000)]) if len(x) > 8000 else 1
                f.write("\t".join([p.stem, str(int(p.stat().st_mtime)), f"{difflib.SequenceMatcher(None, t, limpa(o), autojunk=False).ratio():.2f}", f"{br:.2f}", f"{nota(x):.0f}", f"{len(x) / 16000:.2f}", str(len(t)), texto[p.stem], o, voz[p.stem]]) + "\n"); f.flush()
    todas = [c for c in le().values() if (Path(a.wavs) / f"{c[0]}.wav").exists()]
    for c in todas: c[2] = f"{difflib.SequenceMatcher(None, limpa(c[7]), limpa(c[8]), autojunk=False).ratio():.2f}"
    meio = {v: float(np.median(h)) for v in {c[9] for c in todas} if len(h := [float(c[4]) for c in todas if c[9] == v and float(c[4]) and float(c[5]) > 1])}; mau = [c for c in todas if ruim(c, meio)]; longas = [c for c in todas if float(c[5]) > 1.6]
    if eu == 0:
        Path(a.ruins).write_text("\n".join(c[0] for c in mau)); m = lambda i, l: np.mean([float(c[i]) for c in l]) if l else 0
        print(len(todas), "ouvidas,", len(mau), f"para refazer | brasileiro {m(3, longas):.2f} | texto {m(2, longas):.2f}")
        for c in mau[:40]: print(*c[:1], *c[2:6], "|", c[7][:50], "=>", c[8][:50])
