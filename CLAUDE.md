# Game dos Guri

Jogo 3D no navegador com Three.js e Vite. Responda em português.

## Regra principal
Só ferramentas gratuitas. Nada de assinatura, créditos pagos ou serviço que exija cartão. Isso inclui não usar os geradores do conector vidIQ, que gastam créditos.

## Modelos 3D
- Use o conector `estudio` (`.mcp.json`). Se ele não estiver ligado, rode os scripts de `ferramentas/` com `uv run --script`.
- Formas simples, peças modulares e tudo que precisa de esqueleto ou animação: `blender`. Objetos orgânicos ou detalhados: `gerar_imagem` com `objeto=True` e depois `imagem_para_3d`.
- Descrições de imagem em inglês. Para personagem, peça "front view, A-pose, eye-level camera".
- Sempre olhe o resultado com `previa_3d` antes de usar. Se sair tombado, passe `inclinacao`.
- Modelos vão em `public/modelos/*.glb`; imagens de origem, em `arte/`. Medidas em metros, base no chão, frente para +Z no jogo.

## Personagens
- Bonequinhos fofos (cabeça grande), com as características dos amigos. Não fazer rosto realista: o usuário pediu para manter assim.
- O repositório é público: foto de pessoa nunca entra aqui, nem como textura.
- Modelos: `uv run --no-project --python 3.13 --with bpy==5.3.1 python ferramentas/modelos/personagens.py public/modelos/personagens.glb` (igual para `criaturas` e `mundo`). A cor vem do nome do material.
- `cabecas.py`, `escultor.py` e `rostos.py` são a versão antiga de rosto realista, guardada como segunda opção. O jogo não usa.

## Jogo
- `npm run dev` abre, `npm test` testa regras e simulação, `npm run build` confere se compila.
- O README explica a divisão dos arquivos. Números de equilíbrio ficam em `src/dados.js` e `src/regras.js`.
- Tudo que chega de outro jogador precisa ser conferido (`itemValido`, `esc`).
- Para testar sem placa de vídeo: `guri.parado = true` e `guri.avancar(segundos)` no console. Salas: `node testes/relay.mjs` e `VITE_RELAY=ws://localhost:8787 npm run dev`.
- Precisa funcionar com toque e com mouse, em tela de celular (em pé e deitado) e de computador.
