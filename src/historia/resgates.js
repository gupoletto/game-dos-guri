// Resgates: alguem em perigo pede ajuda na beira do caminho. Aceitar, ir junto, lutar e trazer a pessoa de volta.
// Etapas: 'guiar' (a pessoa vai na frente e espera por voce), 'luta' e 'falar'. O lugar de cada um muda em pessoas.js.
/** p = onde pedem ajuda, q = onde esta quem precisa dela. */
export const LOCAIS = {
  lobos: { p: { x: 38, z: -99 }, q: { x: 83, z: -99 } },
  carga: { p: { x: 178, z: 47 }, q: { x: 226, z: 67 } },
  teia: { p: { x: 17, z: 137 }, q: { x: 58, z: 178 } },
  neve: { p: { x: 68, z: -223 }, q: { x: 112, z: -179 } },
  brasa: { p: { x: 196, z: 82 }, q: { x: 216, z: 130 } },
};
/** Etapa em que a missao esta, contando depois do fim: ha gente que aparece, muda de pose e se muda por causa dela. */
export const fase = (f, a, id) => (f[id] ? 99 : a[id] ? a[id].etapa : -1);
const L = LOCAIS;

export const RESGATES = [
  {
    id: 'r_lobos', tipo: 'resgate', arco: 'Tadeu e Jonas', nome: 'O irmão cercado', de: 'tadeu', nivel: 4, minimo: 1, peso: 0.6, ouro: 90,
    abre: `
tadeu: Por favor, me ajude! Meu irmão está cercado por lobos enormes na floresta!
tadeu: Eu tentei espantar, mas um deles pegou a minha perna. Ai. Não olha. Está feio.
> Calma. Onde ele está?
  tadeu: Em cima de uma pedra, gritando o meu nome. Ou gritando com os lobos. De longe parece igual.
> Enormes quanto?
  tadeu: Sabe um cavalo? Então. Só que com dente.
> Agora eu não posso. ~
  tadeu: Tudo bem. Eu grito para o próximo que passar. Mas volta, se puder!
tadeu: Eu consigo andar, se for mancando. Vem comigo, eu te mostro o caminho!
`,
    etapas: [
      { t: 'guiar', quem: 'tadeu', ate: L.lobos.q, para: 19, o: 'Acompanhe o Tadeu até o irmão dele' },
      { t: 'luta', cerco: true, o: 'Salve o Jonas dos lobos', x: L.lobos.q.x, z: L.lobos.q.z, raio: 12, nivel: 4, ondas: [['lobo*3'], ['lobo*2', 'lobo!Rasga-Bota']] },
      { t: 'falar', com: 'jonas', o: 'Fale com o Jonas', d: `
jonas: Acabou? Acabou mesmo? Eu já tinha dado nome para todos eles.
tadeu: Jonas! Você está inteiro!
jonas: Inteiro, sim. A minha bota é que não. Ela foi muito corajosa.
tadeu: Obrigado, de verdade. Se você não tivesse parado naquela árvore, hoje eu voltava para casa sem ele.
jonas: Fica com isto. Era do nosso avô. Ele dizia que lobo respeita quem anda bem vestido.
` },
    ],
    item: { slot: 'costas', base: 'capa', raridade: 2, nome: 'Capa do Avô Lobeiro', bonus: { vida: 5, defesa: 5 } },
    fim: 'Tadeu e Jonas voltaram para a vila. O Jonas agora anda com um apito de espantar lobo. Ainda não funcionou.',
  },
  {
    id: 'r_carga', tipo: 'resgate', arco: 'A carroça da Jacira', nome: 'Levaram o Beto', de: 'jacira', nivel: 11, peso: 0.6, ouro: 260,
    abre: `
jacira: Não encosta na carroça! Ah. Você não é um deles. Desculpa.
jacira: Foram bandidos. Levaram o queijo, o dinheiro e o Beto, o meu ajudante. O menino tem dezesseis anos!
> Eu trago o Beto de volta.
  jacira: Traz? Então eu vou junto. Eu vi para que lado eles foram.
> E o queijo?
  jacira: O queijo vale muito. O Beto vale mais. Não conta isso para ele.
> Agora eu não posso. ~
  jacira: Eu entendo. Eu vou ficar aqui, com a roda quebrada e uma raiva danada.
jacira: Eles deixaram um rastro de farelo. Vem atrás de mim, e pisa baixinho.
`,
    etapas: [
      { t: 'guiar', quem: 'jacira', ate: L.carga.q, para: 19, o: 'Siga a Jacira pelo rastro de farelo' },
      { t: 'luta', cerco: true, o: 'Derrote os bandidos que levaram o Beto', x: L.carga.q.x, z: L.carga.q.z, raio: 13, nivel: 11, ondas: [['bandido*3'], ['bandido*2', 'goblin_arqueiro*2'], ['bandido!Mão-de-Queijo', 'bandido']], sobra: { peca: 'jaula', antes: true, dica: 'Abrir a jaula', fala: `
: A tranca cai no chão.
: O Beto já estava quase abrindo sozinho. Só faltavam quatro cadeados.
` } },
      { t: 'falar', com: 'beto', o: 'Fale com o Beto', d: `
beto: Eu contei quatro piadas para eles e ninguém riu. Gente perigosa.
jacira: Beto! Eles te machucaram?
beto: Comeram o queijo inteiro, dona Jacira. Na minha frente. Bem devagar.
jacira: Queijo a gente faz outro. Vem cá, menino.
jacira: E você, pega isto aqui. É da carga, mas hoje a loja é por minha conta.
` },
    ],
    item: { slot: 'pes', base: 'botas', raridade: 3, nome: 'Botas de Caravana', bonus: { velocidade: 6, ouro: 10 } },
    fim: 'A carroça voltou para a estrada. O Beto conta essa história toda noite, e cada vez são mais bandidos.',
  },
  {
    id: 'r_teia', tipo: 'resgate', arco: 'Vó Zefa e Nando', nome: 'Embrulhado para presente', de: 'zefa', nivel: 14, peso: 0.6, ouro: 330,
    abre: `
zefa: Meu bem, você tem perna boa? Meu neto entrou nessa mata atrás de uma pipa e não voltou.
zefa: Eu ouvi ele chamar "vó" uma vez só. Depois, só barulho de perninha. Muita perninha.
> Fica aqui, eu busco ele.
  zefa: Eu criei sete filhos, coração. A aranha é que devia ficar aqui.
> Vem comigo, então.
  zefa: Isso. Avó nenhuma espera sentada.
> Agora eu não posso. ~
  zefa: Então eu vou sozinha. Só estou descansando o joelho. Já, já eu vou.
zefa: É por ali. Eu conheço essa mata desde antes de ela ser mata.
`,
    etapas: [
      { t: 'guiar', quem: 'zefa', ate: L.teia.q, para: 19, o: 'Vá com a Vó Zefa procurar o neto' },
      { t: 'luta', cerco: true, o: 'Tire as aranhas de perto do Nando', x: L.teia.q.x, z: L.teia.q.z, raio: 12, nivel: 14, ondas: [['aranha*3'], ['aranha*4'], ['aranha!Dona Oito', 'aranha*2']], sobra: { peca: 'casulo', antes: true, dica: 'Cortar a teia', fala: `
: A teia se abre como papel de presente.
: Lá de dentro saem um menino, uma pipa e metade de um biscoito.
` } },
      { t: 'falar', com: 'nando', o: 'Fale com o Nando', d: `
nando: Vó! Eu fiquei quietinho, igual você ensinou!
zefa: Ficou, meu amor. Ficou direitinho. Deixa eu ver esse rosto.
nando: A aranha grande me embrulhou igual presente. Eu acho que era para alguém.
zefa: Era para mim. E já veio desembrulhado.
zefa: Isto aqui é para você, coração. É da seda delas. Eu costuro enquanto brigo.
` },
    ],
    item: { slot: 'cabeca', base: 'capuz', raridade: 3, nome: 'Capuz de Seda da Vó Zefa', bonus: { critico: 6, vida: 6 } },
    fim: 'O Nando ganhou uma pipa nova. O barbante é de teia e nunca mais arrebentou.',
  },
  {
    id: 'r_neve', tipo: 'resgate', arco: 'Irina e Teo', nome: 'A corda arrebentou', de: 'irina', nivel: 19, peso: 0.6, ouro: 460,
    abre: `
irina: Para! Aí o gelo é fino. Isso. Agora me escuta.
irina: O meu parceiro de escalada caiu na encosta. A corda arrebentou, e os yetis sentiram o cheiro da sopa dele.
> Ele está ferido?
  irina: Ele está em cima de uma pedra, jogando bola de neve neles. É o plano. É o plano inteiro.
> Que sopa?
  irina: De cebola. Eu avisei para ele não trazer a de cebola.
> Agora eu não posso. ~
  irina: Então não perde tempo comigo. Se cruzar com alguém, manda para cá.
irina: Eu torci o tornozelo, mas conheço o caminho. Pisa onde eu pisar.
`,
    etapas: [
      { t: 'guiar', quem: 'irina', ate: L.neve.q, para: 19, o: 'Pise onde a Irina pisar' },
      { t: 'luta', cerco: true, o: 'Salve o Teo dos yetis', x: L.neve.q.x, z: L.neve.q.z, raio: 14, nivel: 19, ondas: [['lobo_neve*4'], ['yeti*2', 'lobo_neve*2'], ['yeti!Nariz de Cebola', 'lobo_neve*2']] },
      { t: 'falar', com: 'teo', o: 'Fale com o Teo', d: `
teo: Você viu a minha pontaria? Acertei três! Um deles até agradeceu.
irina: Seu maluco. Eu achei que tinha te perdido.
teo: Eu perdi a corda, o gorro e a sopa. Você, não. Então está tudo bem.
irina: Leva o meu casaco. Ele já subiu o pico duas vezes. Com você, sobe a terceira.
` },
    ],
    item: { slot: 'peito', base: 'casaco', raridade: 3, nome: 'Casaco de Duas Subidas', bonus: { vida: 9, defesa: 9 } },
    fim: 'Irina e Teo montaram um acampamento novo, mais perto da estrada. A sopa agora é de batata.',
  },
  {
    id: 'r_brasa', tipo: 'resgate', arco: 'Mestre Ovídio e Pilar', nome: 'Areia de lava', de: 'ovidio', nivel: 25, peso: 0.6, ouro: 650,
    abre: `
ovidio: Cof, cof. Quem está aí? Os meus óculos derreteram, eu só enxergo borrão.
ovidio: Eu faço vidro. A minha aprendiz foi buscar areia de lava e o chão acordou. Tem bicho de fogo em volta dela!
> Me mostra para que lado.
  ovidio: Para lá! Aquilo é uma árvore? Então é do lado dela.
> Por que areia de lava?
  ovidio: Porque dá o vidro mais bonito do mundo. Eu disse isso para ela. Eu devia ter dito que areia de praia serve.
> Agora eu não posso. ~
  ovidio: Entendo. Se achar um par de óculos no caminho, já ajuda.
ovidio: Eu vou pelo cheiro. Se eu tropeçar, me levanta e finge que não viu.
`,
    etapas: [
      { t: 'guiar', quem: 'ovidio', ate: L.brasa.q, para: 19, o: 'Acompanhe o Mestre Ovídio pelo cheiro de fumaça' },
      { t: 'luta', cerco: true, o: 'Proteja a Pilar dos bichos de fogo', x: L.brasa.q.x, z: L.brasa.q.z, raio: 13, nivel: 25, ondas: [['cao_brasa*3'], ['slime_magma*3', 'goblin_fogo*2'], ['cao_brasa!Fumaça', 'goblin_fogo*2']] },
      { t: 'falar', com: 'pilar', o: 'Fale com a Pilar', d: `
pilar: Mestre! Eu não soltei o balde! Olha, não caiu nem um grão!
ovidio: O balde? Menina, eu troco todos os baldes do mundo por você.
pilar: Então eu posso jogar fora?
ovidio: Não. Já que você trouxe, né.
pilar: Fica com este anel. É o primeiro vidro que eu fiz que não saiu torto. Quase não saiu.
` },
    ],
    item: { slot: 'anel', base: 'anel', raridade: 4, nome: 'Anel de Vidro Quase Reto', bonus: { dano: 9, critico: 6, vida: 7 } },
    fim: 'Mestre Ovídio tem óculos novos, feitos pela Pilar. Uma lente é maior que a outra. Ele diz que é estilo.',
  },
];
