# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = [
#   "openvino-genai==2026.5.1.0",
#   "huggingface-hub==2.8.0",
#   "pillow>=11",
#   "numpy",
# ]
# ///
"""Gera uma imagem a partir de texto com FLUX.2 klein 4B (Apache 2.0).

Roda na CPU, sem conta e sem créditos. Leva perto de 1,5 minuto por imagem de
512x512 em 4 núcleos e usa uns 11 GB de memória. Na primeira vez baixa 4,4 GB.

Uso: uv run --script ferramentas/gerar_imagem.py "a red barn" saida.png [--objeto]
"""
import argparse
import os
import sys
import time
from pathlib import Path

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
sys.modules["openvino_telemetry"] = None  # sem isso, o OpenVINO manda dados de uso para o Google Analytics

import openvino_genai as ov_genai
from huggingface_hub import hf_hub_download
from PIL import Image

# Com a revisão completa e a lista fixa, o que já está em cache não consulta a
# internet. O Hugging Face bloqueia por uns minutos quem faz pedidos demais.
MODELO = ("OpenVINO/FLUX.2-klein-4B-int4-ov", "bbe14e71af1b35e23613fc50cefe669ba90bdb81")
ARQUIVOS = [
    "model_index.json",
    "scheduler/scheduler_config.json",
    *(f"tokenizer/openvino_{t}.{e}" for t in ("tokenizer", "detokenizer") for e in ("xml", "bin")),
    "tokenizer/tokenizer_config.json",
    "tokenizer/chat_template.jinja",
    *(f"{parte}/{arq}" for parte in ("text_encoder", "transformer", "vae_decoder", "vae_encoder")
      for arq in ("config.json", "openvino_model.xml", "openvino_model.bin")),
]

# Enquadramento que o passo de imagem para 3D entende melhor.
OBJETO = (
    ", single object, centered, full object visible, three-quarter view,"
    " plain light gray background, soft studio lighting, game asset"
)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("descricao", help="em inglês funciona melhor")
    a.add_argument("saida", type=Path)
    a.add_argument("--objeto", action="store_true", help="objeto único em fundo liso, pronto para virar 3D")
    a.add_argument("--largura", type=int, default=512)
    a.add_argument("--altura", type=int, default=512)
    a.add_argument("--semente", type=int, default=7)
    o = a.parse_args()
    if o.largura % 16 or o.altura % 16:
        a.error("largura e altura precisam ser múltiplos de 16")

    t = time.perf_counter()
    for arq in ARQUIVOS:
        caminho = hf_hub_download(MODELO[0], arq, revision=MODELO[1])
    pasta = caminho.removesuffix(str(Path(ARQUIVOS[-1])))
    pipe = ov_genai.Text2ImagePipeline(pasta, "CPU")
    r = pipe.generate(
        o.descricao + (OBJETO if o.objeto else ""),
        width=o.largura, height=o.altura,
        num_inference_steps=4, guidance_scale=1.0, rng_seed=o.semente,
    )
    o.saida.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(r.data[0]).save(o.saida)
    print(f"imagem salva em {o.saida} em {time.perf_counter() - t:.0f}s", file=sys.stderr)


if __name__ == "__main__":
    main()
