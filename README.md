# Game dos Guri

Base de um jogo 3D que roda no navegador (computador e celular), feita só com ferramentas gratuitas: sem assinatura, sem conta e sem créditos.

## Rodar o jogo

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo.

```bash
npm install
npm run dev
```

Abra o endereço que aparecer. No celular, use o endereço "Network" com o aparelho na mesma rede Wi-Fi.

## Criar modelos

No Claude Code, é só pedir ("cria um barril de madeira"). O arquivo `.mcp.json` liga o conector `estudio`, que tem quatro ferramentas:

| Ferramenta | O que faz | Tempo na nuvem |
|---|---|---|
| `blender` | Modela, anima e exporta com o Blender 5.3, sem abrir janela | segundos |
| `gerar_imagem` | Cria uma imagem a partir de texto | 1 a 2 min |
| `imagem_para_3d` | Transforma a imagem em modelo 3D com textura | cerca de 1 min |
| `previa_3d` | Mostra o modelo em 4 ângulos | 10 s |

Também dá para usar pelo terminal, com o [uv](https://docs.astral.sh/uv/) instalado:

```bash
uv run --script ferramentas/gerar_imagem.py "wooden barrel" arte/barril.png --objeto
uv run --script ferramentas/imagem_para_3d.py arte/barril.png public/modelos/barril.glb
uv run --script ferramentas/previa.py public/modelos/barril.glb previa.png
```

A primeira execução baixa uns 7 GB de modelos de IA, que ficam em cache na máquina. `gerar_imagem` precisa de 11 GB de memória livre.

## Licenças

| Peça | Licença |
|---|---|
| [Three.js](https://github.com/mrdoob/three.js), [Vite](https://github.com/vitejs/vite) | MIT |
| [Blender](https://www.blender.org/about/license/) | GPL (o que você cria nele é seu) |
| [FLUX.2 klein 4B](https://huggingface.co/OpenVINO/FLUX.2-klein-4B-int4-ov) | Apache 2.0 |
| [TripoSR](https://huggingface.co/stabilityai/TripoSR), [versão ONNX](https://huggingface.co/fernandotonon/QtMeshEditor-triposr-onnx) | MIT |
| [BiRefNet lite](https://huggingface.co/onnx-community/BiRefNet_lite-ONNX) | MIT |
