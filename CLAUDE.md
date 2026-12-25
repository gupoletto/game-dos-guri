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

## Jogo
- `npm run dev` abre, `npm run build` confere se compila.
- Precisa funcionar com toque e com mouse, em tela de celular e de computador.
