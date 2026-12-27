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
- Modelos: `uv run --no-project --python 3.13 --with bpy==5.3.1 python ferramentas/modelos/personagens.py public/modelos/personagens.glb` (igual para `criaturas`, `mundo`, `natureza`, `historia`, `vila`, `casas`, `mar`, `alto`, `zonas`, `porao`, `itens`, `pesca`, `convivio`, `horta` e `festas`). A cor vem do nome do material.
- Depois de gerar um `.glb` com esses scripts, passe por `node ferramentas/modelos/comprimir.mjs entrada.glb public/modelos/nome.glb`: o jogo abre a versão comprimida.
- Nomes dos guris: Meira, Gusta, Cezinha, Luis, Luca e Felpes.
- `cabecas.py`, `escultor.py` e `rostos.py` são a versão antiga de rosto realista, guardada como segunda opção. O jogo não usa.

## História
- O texto fica em `src/historia/`. O formato dos diálogos está no topo de `src/conversa.js`; os tipos de etapa, em `src/missoes.js`.
- Etapas do mar: `ilha`, `garrafa`, `barco` e `velejar`. Das alturas: `gancho`, `poleiro`, `pena`, `planar` e `escalar`; `alto: 'gancho'` numa etapa entrega o aparelho. Das zonas: `chegar` e `aros`. Do Subsolo: `andar`. Dos itens: `gema`, `encaixar`, `costurar` e `conjunto`. Da pesca: `pescar`, `cozinhar` e `comer`; `vara: 1` ou `nuvem: 1` numa etapa entrega a vara ou a linha.
- Tipos de missão: `principal`, `ligada` (obrigatória, explica a história), `estranho` (sem relação com ela), `tesouro` e `resgate` (`src/historia/resgates.js`: alguém pede ajuda, a etapa `guiar` leva até o lugar e o `cerco` é a luta).
- `testes/historia.test.js` confere se toda missão pode ser alcançada, se os lugares não caem na água e se o nível acompanha. Rode depois de mexer em qualquer texto ou número.

## Visual
- Estilo pedido pelo usuário: low poly de faces retas, cores vivas e chapadas, céu limpo, personagem parrudo de mão e bota grandes. **Sem textura**: a cor é a do material, e o tom de cada face e o chão saem do shader (`cacos`, `CHAO`, `OBJETO` em `src/materiais.js`).
- As faces retas são calculadas no shader (`faceM`). Só pele, olhos e boca ficam lisos: `REDONDO` em `kit.py` e os materiais `pele` e `macio` em `materiais.js`.
- `kit.py` já reduz lados e aviva as cores. A largura de braço, perna e tronco fica em `GROSSURA` (`personagens.py`).
- `ferramentas/texturas.py` e `arte/texturas/` são do visual antigo, guardados. O jogo não usa.

## Raças
- Humano, anão, elfo e orc: números, peles e porte em `RACAS` (`src/dados.js`); peças `raca_*` em `personagens.py`; troca em `src/raca.js`. `testes/racas.test.js` confere o equilíbrio.
- O guri precisa continuar reconhecível em todas: cabelo, óculos, bigode e roupa não mudam com a raça.

## Cenários
- Cada região de `src/regioes.js` tem chão, árvores, mata baixa, miudezas, clima e frase de chegada só dela. Peça nova entra no `arv` ou no `sub` da região; se barra a passagem, também em `RAIO` ou `SOLIDOS`.
- Não repetir: antes de reaproveitar uma peça em outra região, prefira uma variação dela em `ferramentas/modelos/natureza.py`.
- Os paredões (`ROCHEDOS`) são espalhados sozinhos por `src/terreno.js`, longe de estrada, casa e acampamento.
- Depois de mexer no relevo, na água ou nos marcos, rode `testes/historia.test.js`.

## Vozes
- Cada fala gravada é achada pelo texto exato e por quem fala (`src/falas.js`). Mudou o texto, a gravação antiga deixa de valer: refaça com `ferramentas/vozes/` (passos no README). Atualize também a tradução em `ferramentas/vozes/ingles.json`; `testes/vozes.test.js` confere.
- As vozes são inventadas por descrição. Nunca clonar a voz de uma pessoa real.
- Português é **do Brasil** e com cara de desenho animado (pedido do usuário: nada de sotaque de Portugal, nada robótico). Elenco e atuação em `ferramentas/vozes/brasil.py`, gravação com `gera_br.py` (Chatterbox pt-BR). O Qwen3-TTS só inventa as vozes e fala inglês: em português metade das falas dele sai com sotaque de Portugal.
- Toda gravação nova passa por `confere_br.py`, que confere o texto, o sotaque e a altura da voz. Voz de referência gritada estraga o personagem inteiro: a descrição pede ânimo, nunca grito. Criança de referência fala perto de 300 Hz: acima de 400 sai esganiçada e com o texto trocado. Se um personagem inteiro sai ruim, troque a referência dele; regravar com outra semente só resolve fala solta. `falado` troca "está" por "tá" e "para" por "pra" só no áudio, menos nos personagens de `FORMAIS`.
- A lista `public/vozes/pt.json` leva a versão de cada arquivo; sem ela, o navegador continua tocando a gravação antiga.

## Som no celular
- `ligarSom` (`src/audio.js`) roda em todo toque, clique e tecla, na fase de captura: no toque, `pointerdown` ainda não libera o som; só quando o dedo sai da tela. O iPhone também para o som em "interrupted" (ligação, troca de aplicativo): nunca testar só por "suspended".
- O silencioso do iPhone cala o Web Audio; `sessaoDeSom` pede "playback" para tocar mesmo assim. Fala nova passa por `abrirVoz`, que espera o som acordar.

## Luta
- Bloqueio: números em `GUARDA` (`src/dados.js`), conta em `bloquear` (`src/regras.js`), uso em `defender` (`src/jogo.js`). No duelo só entra depois do `Conferente`. Pulo em `PULO`.
- O clique fica na fila (`ctl.clicou`, `eu.pediu`): nunca olhar só se o botão está apertado no quadro, porque um clique rápido termina antes dele.
- Mudou uma tecla de fábrica? Aumente `teclasV` e ajuste `acertarTeclas` (`src/controles.js`), para não repetir tecla de quem já personalizou. `testes/guarda.test.js` confere.
- Ação de painel que muda a lista embaixo do dedo entra em `MEXE` (`src/ui.js`), para o duplo clique não vender o item seguinte.

- `src/combate.js` escolhe o golpe (`escolherGolpe`) e tem guarda e sequência; `src/briga.js` mostra. Golpe novo em `GOLPES` com `forca` divide o dano entre as pancadas. Mexeu no `combo` de uma arma? `ajusteDoCombo` mantém a força dela; `testes/combate.test.js` confere.
- Nada disso entra no duelo: sequência, guarda e elemento da arma ficam de fora (`enc` de `Briga` volta nulo).
- Golpe de várias pancadas só empurra na última, senão as outras passam no vazio.

## Elementos nas armas
- `src/encantos.js` tem números, preços e misturas, sem tela; a arma guarda `enc: [elemento, grau]`. `testes/encantos.test.js` confere o equilíbrio: rode depois de mexer. O que vem de fora passa por `encValido`.
- `src/brilhos.js` desenha aura, rastro e placas com o mesmo desenho por elemento (`PODER`). Elemento claro estoura no branco: ajuste em `CALMO`.
- Efeito novo precisa valer para arma de perto e de longe: o projétil leva `arma` nas opções e chama o mesmo `encantar`.

## Magia
- A pessoa lança desenhando a runa num traço só. `src/runas.js` reconhece (forma, não tamanho nem lugar) e `src/magias.js` tem os números; os dois sem tela, com `testes/magias.test.js`. Runa nova precisa ser bem diferente das outras: rode o teste, que imita mão tremida.
- `src/magia.js` abre a tela, lança e fere; `src/feitico.js` só desenha a luz e serve também para a magia dos outros jogadores (`remoto` confere tudo que chega).
- As pedras ficam em `PEDRAS` (`src/historia/lugares.js`) e as missões da Dona Zulmira em `src/historia/letras.js`. O que a pessoa sabe mora em `heroi.magias` (`magiasValidas`).
- Magia não entra no duelo (`_nao` em `src/magia.js`). O tempo só desacelera ao desenhar fora de sala.

## Jeito das classes
- `src/afinidade.js`: `DOM` tem, por classe, magias preferidas, elementos de arma, `dom` (bônus de sempre) e `embalo` (bônus ao lançar a magia preferida). Classe nova em `CLASSES` precisa de uma linha ali; toda magia precisa combinar com alguém. Classe própria herda pelo atributo.
- Nível, mana, usos e dano da magia dependem de quem lança: use `nivelDaMagia`, `manaDaMagia`, `usosPara` e `danoDoJeito`, nunca `MAGIAS[id].nivel` direto.
- Não entra no duelo. `testes/afinidade.test.js` confere e compara a força das classes.
- Cura, escudo e bônus de aliado passam por `apoioDaRede` (`src/regras.js`), que só aceita nomes conhecidos: habilidade de grupo, embalo de grupo e `FESTAS` (`src/dados.js`). Bônus novo para a turma precisa estar em uma dessas listas.

## Mascotes
- `src/mascotes.js` tem os bichos, os números e as três etapas de domar (`Vigia`, `Carinho`, `Rodeio`), sem tela; `src/domar.js` põe tudo na cena; `src/telaMascotes.js` é a aba da mochila. `testes/mascotes.test.js` joga cada etapa com reflexo de gente: rode depois de mexer em qualquer tempo ou força.
- Os modelos saem de `criaturas.py`, com esqueleto em `RIGS` (`src/criaturas.js`). As missões da Dona Cota ficam em `src/historia/doma.js`.
- Mascote não entra no duelo, nem o bicho nem o bônus. O que chega de outro jogador passa por `mascoteDaRede`, e o golpe do bicho alheio só aparece: quem fere é o dono.
- Onça e mula viram montaria (`ENCANTADAS` em `src/montarias.js`) com 5 corações. Elas não ficam em `MONTARIAS`, que é a lista à venda.
- Na conversa o bicho fica ao lado de quem fala (`_posto`), para não tapar a câmera.

## Ranking
- Só vai para a internet quem aceitou no painel, e só apelido, classe, nível, pontos e aparência. Tudo que chega passa por `placarValido`.
- Vantagens e pontos ficam em `src/pontos.js`; `testes/ranking.test.js` confere os limites.

## Conta
- Apelido e senha, sem e-mail (pedido do usuário: um progresso só para celular e computador). Servidor em `api/` (Vercel): `_contas.js` tem as regras, `_guarda.js` o armazenamento, `conta.js` a porta. No jogo: `src/conta.js` e `src/telaConta.js`.
- `src/juntar.js` junta os aparelhos e roda igual nos dois lados. Regra de ouro: nenhum progresso some calado; quem perde a disputa vai para "versões guardadas". Rode `testes/conta.test.js` depois de mexer.
- O conteúdo fica cifrado em pontos públicos do Nostr com a chave `CONTAS_SEGREDO` (variável secreta na Vercel). Trocar ou perder essa chave apaga todas as contas. Não use o Vercel Blob: o limite grátis é dividido com outro site da mesma equipe.
- Ajuste do aparelho (qualidade, botões, teclas) não vai para a conta: celular e computador são diferentes.
- Para testar (vale para o Mundão também): `node testes/contas.mjs` e `npm run dev`.

## Mundão (o "monoserver")
- Um mundo só para todos (pedido do usuário). `src/mundao.js` tem as regras sem tela, iguais no servidor (`api/_mundo.js`) e no jogo (`src/mundaoVivo.js`); painel em `src/telaMundao.js`, dentro de Grupo. Rode `testes/mundao.test.js`: ele atropela gravações de duas máquinas de propósito.
- Tudo no mundo só cresce e é somado, nunca substituído. O que a pessoa faz vai em lotes com número (`Caixa`) e só sai da caixa quando um pedido seguinte confirma. Acontecimento novo que deva contar para todos: um tipo em `aplicar` e uma chamada em `conta`.
- Meta nova em `METAS` precisa ser sempre possível, mesmo com vila completa e todo mundo no nível máximo (`metasDe`). Colheita da horta conta como `colher`; `pescar` e `brincar` têm meta própria.
- No Mundão a vila do herói é a do mundo; `heroi.mundao.base` lembra como ela estava, para levar só o que foi feito fora (`trazer`).
- O bônus do nível do mundo não entra no duelo. Teste em produção só com `?mundo=teste`, nunca no mundo de verdade.

## Vila e ataques
- `src/vila.js` tem as obras, os preços e o que cada nível faz; `src/cerco.js`, o ataque (roda em quem manda na sala); os dois sem tela. `src/fortaleza.js` liga tudo ao jogo e `src/cenaVila.js` desenha. Modelos em `vila.py` (`construir.py` tem parede e telhado).
- O nível que aparece na sala é o melhor de cada obra entre quem está junto (`vilaDaSala`); o que é salvo é de cada pessoa. Doação da rede passa por `doacaoDaRede`.
- Nada de vila é perdido num ataque: o usuário quer defender, não refazer. Mexeu em número de obra, onda ou torre? Rode `testes/vila.test.js`.
- A muralha é sólida só com o portão fechado; a frente dos portões fica sem árvore (`naFrente` em `terreno.js`).

## Casas e decoração
- Regras em `src/casas.js` (sem tela): nível, sala, quintal, o que cabe e quanto custa. `casaValida` e `depositoValido` conferem o que vem de fora. Peças em `MOVEIS` e `JARDIM` (`src/dados.js`), modelos `movel_*` e `jardim_*` em `casas.py`.
- Peça nova com `uso` precisa de uma linha em `usar` e em `_dica` (`src/lar.js`). Os bônus dos móveis não entram no duelo.
- `src/decorar.js` é uma tela cheia por cima da cena: a classe `decorando` esconde o resto. Teste com o dedo em 667x331.

## Mar, barcos e mapa
- O continente vai até `TERRA` (420) e o mar até `MAR` (950). `src/ilhas.js` tem as ilhas, pedras, garrafas, coisas boiando e rondas de bicho, sem tela; `prepararIlha` (`terreno.js`) sorteia o que cresce em cada uma só quando alguém chega perto, igual para todo mundo. Ilha nova precisa de região em `regioes.js` com `ilha: true`.
- `src/barcos.js` tem casco, preço, obra e regra de navegar; `src/mar.js` liga nado, leme, tiro, carona e naufrágio; `src/cascos.js` balança o modelo; `mar.py` faz as peças. Rode `testes/mar.test.js`: ele confere se todo barco chega em toda ilha e se ninguém atravessa pedra.
- Quem está num barco apanha pelo casco, com a vida do barco, não a da pessoa. Barco, casco e tiro não entram no duelo.
- O estado de rede leva 256 (nadando) e 512 (a bordo) e o nono campo `nav`, que passa por `receber` (`mar.js`). Desenhe primeiro quem está no leme (`ordem`) e depois o carona. Mascote a bordo: `bicho`.
- Missões da Dona Marola em `src/historia/mar.js`; o navio só sai depois de `SEM_MAR`.
- Mapa: `src/atlas.js` guarda a névoa em quadrículas de 50 m no herói (`atlasValido`); `src/telaMapa.js` desenha. Lista de portais é sempre `PORTAIS`, nunca `LUGARES`, que só tem o continente.

## Alturas: gancho, asas e luvas
- `src/alto.js` tem aparelhos, preços, panos, poleiros, penas, correntes de ar e a conta de cair, planar e escalar, sem tela; `src/voo.js` (`jogo.voo`) liga ao boneco; `src/telaAlto.js` é a oficina do Altino. Modelos em `alto.py`, missões em `src/historia/alto.js`. Rode `testes/alto.test.js` depois de mexer em número, árvore, rochedo ou marco.
- Quem está no alto tem `voo.n` com um dos `MODOS`. A altura vai em `e.pulo`, contada do chão, e nada do jogo a pé (água, lava, empurrão, poção) vale enquanto isso.
- Poleiro sai do `APOIO` de cada peça. Mudou o tamanho de uma árvore ou pedra? Confira o apoio: a tábua precisa encostar nela. O nome do poleiro vem do lugar no mapa e é o que fica salvo nas penas.
- Inimigo de terra esquece quem está no alto (`alto` no `sim.jogador`), e golpe do chão não alcança. Nada disso entra no duelo, que começa sempre com os dois no chão.
- Na rede vai o sinal 1024 e o décimo campo do estado, que passa por `altoDaRede`; os panos vão na ficha e passam por `asasDaRede`.
- O gancho não tem botão próprio no celular: aparece no aviso de interagir quando não há outra coisa por perto.

## Varal de Cima e Sereno Velho (zonas fora do mapa)
- `src/zonas.js` tem tudo sem tela: ilhas de nuvem, pontes, sopros, aros, calçadas, respiros, bichos, baús e as portas. As zonas ficam em x acima de `LESTE` (2400): céu em 3000, lago em 4000. Lugar novo desse tipo entra em `ZONAS` e o resto (altura, colisão, acampamento, portal, minimapa) sai daí.
- `src/cenaZonas.js` (`jogo.alem`) desenha só a zona onde a pessoa está e cuida de entrar, sair, cair, ar e luz. Peça da zona entra em `mundo.pai(x)`, nunca direto na cena: senão aparece no mundo de fora.
- A conta "está no mapa de sempre" precisa olhar `noAlem(x)`, além de `dentroDeCasa` (1000 a 1800) e `noFundo` (até 2400).
- No céu o vazio tem altura `VAZIO` (-40) e quem cai volta para o mapa com `alem.cair()`, sem perder nada. No lago o ar sai de `respirar` e do `capacete`, que vem das missões do Seu Nestor.
- Cada aro da prova sopra a pessoa para a altura do seguinte (`soprar`). Mudou um aro ou a asa? `testes/zonas.test.js` voa a prova inteira e confere se ninguém passa do recorde do Altino, que é falado e gravado.
- Sem duelo, PvP nem montaria nas zonas. Modelos em `zonas.py`, missões em `src/historia/alem.js`.

## O Subsolo (masmorra que muda)
- `src/masmorra.js` tem tudo sem tela: `gerar(semente, andar)` sorteia a planta igual em todo aparelho, `TEMAS`, `CISMAS`, prêmio, balcão e `Subsolo`, que roda em quem manda na sala (`sim.porao`). Existe um andar por sala de jogo; quem chega depois cai no mesmo.
- `src/porao.js` (`jogo.porao`) desenha só as salas já vistas e cuida de grade, espinho, luzes, baú e cena. A foto da sala leva `p` = `[semente, andar, estados, prazo]` e passa por `estadoValido`; pedido vai por `pi`.
- O elevador fica em `ELEVADOR` (`src/zonas.js`) e o Subsolo em x 5200: é uma zona com `porao: true`, sem porta nem mapa próprio como as outras. Peça de sala entra em `beira` ou `meio` do tema; se barra a passagem, o número ao lado é o raio.
- Baú, fonte, máquina e sala estranha são de cada pessoa; fusível é de todos. Quem morre volta para a mata sem perder nada.
- Rode `testes/masmorra.test.js`: ele anda por cada andar com a colisão de verdade, confere se toda sala é alcançável, se a grade segura e se os espinhos dão passagem.
- Modelos em `porao.py`; missões e salas estranhas em `src/historia/porao.js`; etapa nova `andar`. Nada entra no duelo.

## Pedras, conjuntos e armas lendárias
- Sem tela: `src/gemas.js` (oito pedras, cinco graus, furos e preços), `src/conjuntos.js` (oito roupas de cinco peças) e `src/lendarias.js` (oito armas com missão). Na peça: `gemas: [[pedra, grau]]`, `conj` e `lenda`; o que vem de fora passa por `itemValido`, que tira o `lenda`.
- `src/dotes.js` (`jogo.dotes`) decide quando cada dom dispara e `src/cenaDotes.js` desenha. Os números ficam em `DOM_N`: `testes/itens.test.js` confere que um dom vale entre 1,07 e 1,28 da força de quem não tem. Rode depois de mexer.
- Lendária cresce com o nível da pessoa (`crescer`), só se ganha por missão e nunca é vendida, desmontada, trocada ou dada. Quem perdeu a arma busca de novo na ferraria (`lendasGuardadas`): nenhuma pode sumir.
- Dom que aparece para os outros passa por `ver` e vai na rede como `dt`, só com desenho: quem fere e cura é o dono. A roupa e a arma vão no visual (`conj`, `lenda`), conferidas em `visualValido`.
- Bancadas em `src/telaPedras.js` (abas da ferraria), missões em `src/historia/itens.js`, modelos em `itens.py`. Nada disso entra no duelo.

## Pesca e receitas
- `src/pesca.js` tem tudo sem tela: `aguaEm` (que água é esta), `PEIXES`, `VARAS`, a `Pescaria` (voa, espera, fisga, luta), `RECEITAS` e `pescaValida`. `src/pescar.js` (`jogo.pesca`) põe na cena e `src/telaPesca.js` é o painel e a aba da mochila. Missões em `src/historia/pesca.js`, modelos em `pesca.py`.
- Peixe novo: linha em `PEIXES`, modelo `peixe_<id>` e cor em `CORES` (`pesca.py`). Receita nova: `RECEITAS` e `prato_<id>`; quem abre a receita é o primeiro ingrediente. O nome do bônus é o de `calcularFicha` (`fogo` e `frio`, não `resFogo`); o teste confere se faz efeito.
- Mexeu em `LINHA`, `VARAS` ou na raridade? `testes/pesca.test.js` pesca com reflexo de gente e confere que o peixe comum perdoa, o raro pede vara boa e segurar sem soltar não resolve.
- Um prato por vez (`prato` no bônus ativo); só a `peixada` é da turma, e passa por `FESTAS`. Nada disso entra no duelo.
- Na rede vai o efeito `pq`, só com desenho, conferido em `remoto`. Mexer, apanhar, pular ou abrir painel solta a linha.

## Chefe da semana
- `src/semanal.js` tem os dez cartazes, o calendário (a mesma semana do ranking), o nível da luta e o prêmio, sem tela; `src/roda.js` (`jogo.roda`) desenha e `src/telaSemana.js` é o cartaz. As fichas `sem_*` ficam em `INIMIGOS` com `semanal: true`: não entram em guilda, horda nem na conta de chefes do mapa.
- A briga usa `convocar(quem, 'semana', 0)` da simulação. Golpes novos para qualquer chefe: `pulo`, `chuva`, `cruz` e `ondas` (`_golpeEspecial`), sempre com aviso no chão antes.
- O prêmio grande sai só na primeira vitória da semana de cada pessoa (`heroi.arena`). `testes/semanal.test.js` confere se cada chefe usa os golpes dele e se o tempo de luta é justo.
- Modelos em `convivio.py`; missões da Berenice em `src/historia/convivio.js`; etapa `cartaz`.

## Corrida de montarias
- `src/corrida.js` tem as pistas, os rivais, a prova, as medalhas e a sela dourada, sem tela; `src/correr.js` (`jogo.corre`) arma a pista, a câmera, o placar e a corrida com amigos; `src/telaCorrida.js` é o painel. Modelos `pista_*` em `convivio.py`; missões da Dona Cota no fim de `src/historia/convivio.js`; etapas `correr` (ficar entre os três) e `vencer`.
- Toda montaria corre igual: a velocidade é a da prova (`c.vel`), não a do bicho nem a da ficha. O arco da largada é um marco de `LARGADAS`; o resto só existe durante a prova.
- O traçado vem de `node ferramentas/pistas.mjs`, que procura caminho livre. Mudou relevo, árvore, casa ou marco perto de uma pista? `testes/corrida.test.js` corre cada uma com a colisão de verdade e confere se quem capricha ganha e quem só anda perde.
- Quem corre não apanha, não bate e os bichos esquecem (sinal 2048 na rede). Mensagens da corrida em `fx` `cr`, conferidas em `remoto`; com amigos não há rivais do jogo nem medalha.

## Horta do quintal
- `src/horta.js` tem culturas, tempo, água, colheita, celeiro, preços e pedidos do dia, sem tela; `src/plantar.js` (`jogo.roca`) desenha e cuida de plantar, regar, colher e regar a do amigo; `src/telaHorta.js` é o painel (também aberto pelo Seu Nonô). Modelos em `horta.py`; missões no fim de `src/historia/convivio.js`; etapas `plantar`, `regar`, `colheita`; `leira: 2` numa etapa entrega canteiros.
- O canteiro é a peça `leira` do quintal, e o que cresce mora nela: `p` = `[cultura, segundos, regas]`, conferido por `plantaValida` dentro de `casaValida`. O tempo é o do relógio de verdade; nada morre por falta de água.
- Rendimento e planta gigante saem da própria planta (`dado`), para dar igual em todo aparelho. Amigo só rega, por `fx` `ho`; quem confere e muda a horta é o dono.
- Cultura nova: linha em `CULTURAS`, modelos `planta_<id>`, `planta_<id>_v` e `fruto_<id>`, e um nome que não exista em `PEIXES` nem em `MATERIAIS`. Receita com cultura vai em `RECEITAS` (`pesca.js`), que gasta do celeiro por `despensa`. Rode `testes/horta.test.js`.

## Festas do ano
- `src/estacoes.js` tem tudo sem tela: o Largo da Festa, as seis festas pelo calendário do aparelho (`ESTACOES`, `festaDe`), a `Chuva` (o que cai, onde e quando, igual para a mesma semente), fitinhas, lojinha e `festaValida`. `src/festa.js` (`jogo.festa`) enfeita o largo, roda a brincadeira e solta foguetes; `src/telaFesta.js` é o painel da Dona Quitéria. Modelos em `festas.py`; missões no fim de `src/historia/convivio.js`; etapa `brincar`; `fitas: 20` numa etapa entrega fitinhas.
- Para ver outra festa: `guri.jogo.festa.forca = 'junina'` no console. O papo da Quitéria muda com a festa (`PAPO.quiteria[id]`).
- Cada festa tem um jeito de cair (`cisma`). Mexeu em `DURA`, `PEGA` ou no roteiro? `testes/estacoes.test.js` joga cada uma com reflexo de gente e confere que quem capricha ganha e quem fica parado não.
- O nome `FESTAS` em `dados.js` é outra coisa: a lista de bônus de grupo. Chapéu e enfeite com `festa` só saem da lojinha: `criarItem` não sorteia, e o editor de aparência não lista.
- Na rede vão `fe` (chamar a chuva e placar) e `fs` (foguete), só com desenho, conferidos em `remoto`. Nada disso entra no duelo.
- O largo é aplainado em `calcular` e limpo em `CLAREIRAS` (`terreno.js`). A Arena da Horda ocupa o canto plano a nordeste da vila: nada de paz perto dela.

## Conquistas e títulos
- `src/conquistas.js`: uma linha por conquista em `L`, com o que contar a partir do próprio herói; quem já jogava recebe o que já fez. Número que o herói não guarda vira contador em `CONTAS` e sobe com `somar`. No Mundão `heroi.vila` é a do mundo: vitória de defesa conta por `defesas`.
- Título é só enfeite, sem gênero ("Braço Quente", não "Guerreiro Bravo"), com até 28 letras. Na rede vai só o nome da conquista (`tituloDaRede`), nunca o texto, e não vai para o ranking da internet.
- Coisa nova no jogo merece uma conquista. `testes/conquistas.test.js` confere que herói novo começa do zero e que tudo tem como ser feito.

## Entre jogadores
- `src/social.js` cuida de convite, troca e duelo; as regras ficam em `src/troca.js` e `src/duelo.js`, sem tela. `testes/luis.test.js` embaralha as mensagens da troca para garantir que nada some nem duplica: rode depois de mexer nela.
- Duelo: libera no nível 5 (`NIVEL_DUELO`) e os dois lutam iguais, no nível de quem tem o mais alto (pedido do usuário: só a habilidade decide). Os números saem todos de `fichaDuelo`; nada da jornada (nível, item, poção, raça, talento, ranking, grau de habilidade, ajuda de fora) pode entrar. Número novo na ficha do herói que mexa na briga precisa entrar igual ali. O PvP livre continua com a força de cada um.
- Quem apanha é quem confere o golpe (`Conferente`): nunca aplicar dano vindo da rede sem passar por ele.
- Para testar com duas pessoas, abra dois navegadores com o servidor de salas local (abaixo).

## Celular
- O foco é **deitado**: ninguém joga em pé. Tudo de `.toque.deitado` fica no fim de `src/estilo.css`; em pé só precisa funcionar.
- Medidas para conferir: 852x393 com entalhe, 734x343, 667x331 e 800x360. Nenhum botão pode cobrir outro, nem com macros, montaria e sala abertas.
- Lugar dos botões: `aplicarBotoes` (`src/ajusteControles.js`). Para soltar um botão, tire `inset` junto com `left`/`top`: o navegador junta os quatro lados nele, e sobrar um jogou tudo para fora da tela. `config.modelo` escolhe entre o de fábrica e o "pequenos" (`lugaresPequenos`, com um botão por runa); `testes/botoes.test.js` confere. Trocar o jeito sempre guarda o anterior em `botoesAntes`, para o "Desfazer".
- O iPhone ignora `user-scalable=no`: dois dedos em botões viram zoom da página. `segurarZoom` (`src/celular.js`) impede; `touch-action` é `none` em tudo e só as listas rolam.
- Arquivo de `public/modelos` se abre com `arquivo('modelos/x.glb')` (`src/arquivos.js`), para levar a versão no endereço.
- O aplicativo é testado no `npm run build` + `npx vite preview`; em `npm run dev` o `sw.js` não liga.

## Jogo
- `npm run dev` abre, `npm test` testa regras e simulação, `npm run build` confere se compila.
- O README explica a divisão dos arquivos. Números de equilíbrio ficam em `src/dados.js` e `src/regras.js`.
- Tudo que chega de outro jogador precisa ser conferido (`itemValido`, `esc`).
- Tecla nunca aparece escrita à mão no código: use `etiqueta('acao')`, porque a pessoa pode trocar.
- Para testar sem placa de vídeo: `guri.parado = true` e `guri.avancar(segundos)` no console. Salas: `node testes/relay.mjs` e `VITE_RELAY=ws://localhost:8787 npm run dev`. Ranking: `node testes/nostr.mjs` e `VITE_RANKING=ws://localhost:8788`.
- Precisa funcionar com toque e com mouse, em tela de celular (em pé e deitado) e de computador.
