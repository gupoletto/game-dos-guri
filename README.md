# Game dos Guri

RPG 3D de mundo aberto que roda no navegador, no computador e no celular. Dá para jogar sozinho ou com os amigos. Tudo feito com ferramentas gratuitas: sem assinatura, sem servidor pago e sem créditos.

## O que tem

- **Seis guris prontos** para escolher, dar nome e mudar do jeito que quiser: cabelo, rosto, barba, óculos, roupa, cores e altura. Também dá para criar do zero.
- **Seis classes** e a opção de inventar a sua, com atributos, arma e quatro habilidades à escolha.
- **20 armas**, de espada, facão e machado a arco, besta, katana, foice e garras. Cada uma tem sequência de golpes e ataque carregado próprios.
- **Mundo aberto** de floresta, neve e uma cratera de lava, com dia e noite. O nível dos inimigos é do lugar: volte mais forte e fica mais fácil.
- **Seis chefes** que avisam o golpe no chão antes de bater e ficam furiosos na metade da vida, e **hordas** na arena, com chefe a cada cinco ondas.
- **Alquimia**: junte de 2 a 4 ingredientes e descubra poções de força, à prova de fogo, de gigante, de invisibilidade e outras.
- **Casa própria** para mobiliar, **guilda** com missões, ferreiro, loja, baú e viagem por portais.
- Sangue ajustável em *Ajustes*: muito, pouco ou desligado.

## Rodar no seu computador

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo.

```bash
npm install
npm run dev
```

Abra o endereço que aparecer. No celular, use o endereço "Network" com o aparelho na mesma rede Wi-Fi.

## Publicar na Vercel (grátis)

1. Entre em [vercel.com/new](https://vercel.com/new) com a sua conta do GitHub, no plano Hobby.
2. Importe o repositório `game-dos-guri`. A Vercel reconhece o Vite sozinha; não precisa mudar nada.
3. Clique em **Deploy** e mande o endereço para os amigos.

A Vercel publica a branch principal do repositório. As outras branches ganham um endereço de teste.

## Jogar com os amigos

Um cria a sala e manda o convite; os outros abrem o link. Os navegadores conversam direto entre si (WebRTC, com o [Trystero](https://github.com/dmotz/trystero)), por isso não existe servidor para pagar. Quem está na sala há mais tempo cuida dos inimigos; se sair, outro assume. Até 8 pessoas têm casa na vila.

Redes de empresa ou escola podem bloquear essa conexão direta. Nesse caso, use a rede do celular.

O personagem fica salvo no navegador de cada um. Para levar para outro aparelho, use *Ajustes → Copiar personagem* e cole em *Importar*, na tela inicial.

## Controles

| Ação | Computador | Celular |
|---|---|---|
| Andar | WASD ou setas | alavanca |
| Câmera | arrastar com o botão direito | arrastar a tela |
| Atacar / ataque carregado | clique / C | botão vermelho / estrela |
| Esquivar | espaço | botão do vento |
| Habilidades / poções | 1 a 4 / Q, R, T | botões |
| Interagir | F | tocar no aviso |

## Como o código está dividido

| Arquivo | Cuida de |
|---|---|
| `src/dados.js`, `src/regras.js` | Armas, inimigos, classes, contas de dano, itens e poções (sem tela; testados) |
| `src/simulacao.js` | Inimigos, chefes e hordas; roda em quem manda na sala |
| `src/jogo.js` | Jogador, combate, câmera e mensagens da rede |
| `src/personagem.js`, `src/golpes.js`, `src/amigos.js` | Bonecos, animações de ataque e os seis guris |
| `src/mundo.js`, `src/terreno.js`, `src/materiais.js`, `src/imagem.js` | Mundo, luz, sombra, texturas e shaders |
| `src/ui.js`, `src/paineis.js`, `src/inicio.js`, `src/editor.js` | Telas |
| `src/rede.js` | Salas |
| `ferramentas/modelos/` | Scripts que modelam tudo no Blender |

```bash
npm test                 # regras, simulação e terreno
npm run build            # confere se compila
node testes/relay.mjs    # ponto de encontro local, para testar salas sem internet
VITE_RELAY=ws://localhost:8787 npm run dev
```

No console do navegador, `guri.parado = true` congela o jogo e `guri.avancar(2)` roda dois segundos.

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
| [Trystero](https://github.com/dmotz/trystero) | MIT |
| [Lucide](https://lucide.dev/license) (ícones) | ISC |
| [Baloo 2](https://github.com/EkType/Baloo2), [Nunito](https://github.com/googlefonts/nunito) (letras) | OFL 1.1 |
| [Blender](https://www.blender.org/about/license/) | GPL (o que você cria nele é seu) |
| [FLUX.2 klein 4B](https://huggingface.co/OpenVINO/FLUX.2-klein-4B-int4-ov) | Apache 2.0 |
| [TripoSR](https://huggingface.co/stabilityai/TripoSR), [versão ONNX](https://huggingface.co/fernandotonon/QtMeshEditor-triposr-onnx) | MIT |
| [BiRefNet lite](https://huggingface.co/onnx-community/BiRefNet_lite-ONNX) | MIT |
