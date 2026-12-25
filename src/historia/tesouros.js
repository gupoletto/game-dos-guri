// Caca ao tesouro: cada mapa leva ao proximo. O lugar nunca aparece no mapa do jogo, so no desenho e no verso.
// Achar as quatro cacas inteiras junta o mapa rasgado dos seis guris.
import { MESA, RODA_NEVE, marco } from './lugares.js';

const M = (id, dx, dz) => { const m = marco(id); return { x: m.x + dx, z: m.z + dz }; };

export const TESOUROS = [
  {
    id: 't_pescador', boato: 'Dizem que um pescador largou o barco na beira do Lago Sereno, com uma garrafa dentro. Ninguém acredita em nada do que ele fala.', nome: 'O mapa do pescador mentiroso', nivel: 5, peso: 1.0, ouro: 260, acha: { ...M('barco', -3.4, 1.6), peca: 'garrafa', dica: 'Abrir a garrafa' },
    abre: `
: Dentro da garrafa tem um papel que cheira a peixe.
: "Eu, Abelardo, pesquei um dourado do tamanho de um cavalo e ninguém acreditou. Enterrei a prova. Quem achar, por favor, conta pra todo mundo."
`,
    etapas: [
      { t: 'cavar', ...M('espantalho', -7, 5), titulo: 'Primeiro mapa do Abelardo', verso: ['Quem vigia a roça não come nem dorme,', 'tem braço de palha e chapéu desconforme.', 'Atrás de suas costas, onde ele não vê,', 'dez passos pro lado, deixei pra você.'], achou: ': Uma caixa com outro mapa, uma vara de pescar quebrada e um bilhete: "ERA MAIOR QUE ISSO".' },
      { t: 'cavar', ...M('moinho', 7.5, 4.5), titulo: 'Segundo mapa do Abelardo', verso: ['Quatro braços abertos e nenhum abraço,', 'já moeu trigo, hoje mói o cansaço.', 'Na porta não bata, não tem mais ninguém:', 'procure do lado que o vento não vem.'], guarda: ['bandido*2', 'lobo*2'], achou: ': Mais um mapa. E uma escama. Do tamanho de um prato. Hm.' },
      { t: 'cavar', ...M('oca', -8, -7), titulo: 'Último mapa do Abelardo', verso: ['Dentro da árvore cabe uma família,', 'a porta é buraco, a chuva é mobília.', 'Fique de frente, dê a volta por trás:', 'a prova está ali. Eu não minto mais.'], achou: `
: Um baú enorme. Dentro, montado com arame e muito amor, o esqueleto de um dourado do tamanho de um cavalo.
: Ele não estava mentindo.` },
    ],
    item: { slot: 'arma', base: 'lanca', raridade: 4, nome: 'Arpão do Abelardo', poder: 'cadeia' },
  },
  {
    id: 't_dalia', boato: 'Tem uma ossada sentada no mato, ao norte da arena, segurando uma carta. A bandoleira Dália roubou uma coroa e nunca foi vista de novo.', nome: 'As cartas da bandoleira Dália', nivel: 13, peso: 1.15, ouro: 620, acha: { x: 122, z: -104, peca: 'ossada', dica: 'Examinar a ossada' },
    abre: `
: A ossada segura uma carta com três furos de bala. A carta, não a ossada. A ossada parece ter morrido de tédio.
: "Meu bem: roubei a coroa de um rei que nem existia mais. Se me pegarem, é tua. Se não me pegarem, é nossa. Segue as pistas e para de reclamar. Tua, Dália."
`,
    etapas: [
      { t: 'cavar', ...M('estatua', -7, -3), titulo: 'Carta da Dália, 1 de 3', verso: ['Seis e meio amigos de mãos dadas,', 'cem anos de pé, nenhuma palavra falada.', 'Do lado do amigo que ri sem parar,', 'eu dei sete passos e pus-me a cavar.'], achou: ': "Achou? Eu sabia. Você é lento mas é bonito."' },
      { t: 'cavar', ...M('totem0', 5, 4.5), titulo: 'Carta da Dália, 2 de 3', verso: ['Pedra que enrosca, pedra que espia,', 'depois da ponte de ossos, onde a estrada esfria.', 'Ela olha pra um lado. Cava do outro, meu bem.', 'Nunca dê as costas pra quem olhos tem.'], guarda: ['esqueleto*3', 'esqueleto_mago'], achou: ': "Se você está lendo isto, passou pelos mortos por mim. Agora estou sem graça."' },
      { t: 'cavar', ...M('arco', 0, 5), titulo: 'Carta da Dália, 3 de 3', verso: ['Porta sem casa, janela sem chão,', 'o vento passa e pede permissão.', 'Fique no meio, olhando pro mar que não há:', 'cinco passos à frente, a coroa está lá.'], guarda: ['bandido*3', 'bandido!Ex-Noivo da Dália'], achou: `
: A coroa. E a última carta.
: "Esperei aqui três dias. Você não veio. Se um estranho achar isto no teu lugar: fica com ela, estranho. Alguém tem que usar. Dália."` },
    ],
    item: { slot: 'cabeca', base: 'coroa', raridade: 4, nome: 'Coroa da Dália', poder: 'explosao' },
  },
  {
    id: 't_gelo', boato: 'Um contrabandista morreu rindo na neve, a oeste da estrada do pico. O que ele carregava ainda está quente.', nome: 'A rota do gelo quente', nivel: 21, peso: 1.2, ouro: 1100, acha: { x: -38, z: -206, peca: 'ossada', dica: 'Examinar a ossada congelada' },
    abre: `
: Um contrabandista, congelado no meio de uma risada. No bolso, um mapa plastificado com banha.
: "Mercadoria: PIMENTA. Ilegal no norte por ordem do Rei do Gelo (falecido). Rota segura abaixo. Não fumar perto."
`,
    etapas: [
      { t: 'cavar', x: RODA_NEVE.x + 9.5, z: RODA_NEVE.z + 3, titulo: 'Rota, parada 1', verso: ['Sete na roda, só um sem feição,', 'nenhum deles come, nenhum é ladrão.', 'De lá, caminhe pra onde o sol sai:', 'dez passos na neve. A primeira aí vai.'], achou: ': Um barril de pimenta. A neve em volta está derretida num círculo perfeito.' },
      { t: 'cavar', ...M('totem4', -5, 4), titulo: 'Rota, parada 2', verso: ['No canto do mapa, onde ninguém mais vai,', 'uma cobra de pedra se enrosca e não sai.', 'Ela não morde, mas gosta de olhar.', 'Do lado do poente, comece a cavar.'], guarda: ['yeti*2', 'lobo_neve*3'], achou: ': Mais pimenta. E um yeti, atrás de você, espirrando.' },
      { t: 'cavar', ...M('navio', 8, -6), titulo: 'Rota, parada final', verso: ['Navio na terra, que ideia sem jeito,', 'com um rombo do lado e um mastro no peito.', 'Eu guardo o melhor onde a proa apontou,', 'na sombra do casco que nunca molhou.'], guarda: ['golem*2', 'bandido!Sócio Traído'], achou: `
: O último barril não tem pimenta. Tem uma lâmina enrolada em pano, quente como pão.
: "A pimenta era o disfarce. Isto aqui é que era ilegal."` },
    ],
    item: { slot: 'arma', base: 'espada', raridade: 4, nome: 'Ardida', poder: 'explosao' },
  },
  {
    id: 't_pirata', boato: 'Bem longe, a oeste, tem um navio encalhado onde nunca houve mar. O testamento está pregado no casco.', nome: 'O testamento do pirata sem mar', nivel: 29, peso: 1.3, ouro: 1900, acha: { ...M('navio', -4.6, 5.4), peca: 'pagina', dica: 'Ler o testamento pregado no casco' },
    abre: `
: "Eu, Capitão Barnabé, declaro que o mar ERA AQUI quando eu estacionei."
: "Mudaram o mar de lugar e não me avisaram. Como não posso ir até o tesouro, escondi o tesouro em volta de mim. Que o mais teimoso fique com ele. Assinado: Barnabé. Testemunha: um caranguejo."
`,
    etapas: [
      { t: 'cavar', ...M('farol', 6.5, -6), titulo: 'Testamento, cláusula 1', verso: ['Vermelho e branco, um olho no teto,', 'chama navio que nunca vem perto.', 'Eu respondi uma vez, por educação:', 'procure do lado contrário à estação.'], guarda: ['urso*3', 'ent*2'], achou: ': Uma bússola que aponta para você. Não importa como você vire.' },
      { t: 'cavar', x: 236, z: 104, titulo: 'Testamento, cláusula 2', verso: ['Onde a terra tem febre e a pedra é carvão,', 'tem porta de luz e tem um mineiro turrão.', 'Dez passos adentro, antes do fogo,', 'enterrei minha perna. Ganhei-a no jogo.'], guarda: ['cao_brasa*3', 'goblin_fogo*2'], achou: ': Uma perna de pau. Entalhado nela: "agora vai pro alto".' },
      { t: 'cavar', x: 96, z: -276, titulo: 'Testamento, cláusula 3', verso: ['Quatro fogueiras e um bicho de asa,', 'o ponto mais frio pra se fazer casa.', 'Na segunda fogueira, a do lado do dia,', 'desça vinte passos. Que ventania.'], guarda: ['golem*2', 'yeti*2', 'yeti!Imediato Congelado'], achou: `
: O baú do Barnabé. Em cima do ouro, um último papel:
: "Se você chegou até aqui, você é mais marinheiro que eu. O caranguejo concorda."` },
    ],
    item: { slot: 'arma', base: 'alabarda', raridade: 4, nome: 'Âncora do Barnabé', poder: 'gelo' },
  },
  {
    id: 't_seis', boato: '', nome: 'O tesouro dos sete', nivel: 32, peso: 1.6, ouro: 3000, requer: ['t_pescador', 't_dalia', 't_gelo', 't_pirata'], auto: true,
    abre: `
: Nos quatro baús havia, colado no fundo, um pedaço de um mapa muito mais velho que os donos deles.
: Você junta os quatro cantos no chão. Encaixam.
: É um desenho de criança. Sete bonequinhos, uma mesa e um X.
`,
    etapas: [
      { t: 'cavar', x: MESA.x - 4.6, z: MESA.z + 3.2, titulo: 'O mapa das sete crianças', verso: ['Sete cadeiras em volta do pão,', 'uma promessa enterrada no chão.', 'Não é longe, não é fundo, ninguém nunca quis ver:', 'está onde a gente sentava pra comer.'], achou: `
: Uma lata de biscoito. Dentro: um pião, uma mola, uma trança de cabelo, um dente, uma semente, uma moeda de sete pães. E um papel dobrado em sete.
: "Tesouro dos sete. Quem achar tem que ser nosso amigo. Regra é regra."
: Embaixo, sete assinaturas de criança. Seis você consegue ler.
: A sétima está começando a voltar.` },
    ],
    item: { slot: 'anel', base: 'anel', raridade: 4, nome: 'Anel da Regra é Regra', poder: 'cadeia', bonus: { dano: 12, vida: 12, xp: 12, sorte: 20 } },
  },
];
for (const m of TESOUROS) { m.tipo = 'tesouro'; m.minimo ??= Math.max(1, m.nivel - 4); m.fim ??= 'O tesouro é seu.'; }

/** Paginas do caderno da Iara, espalhadas pelo mundo. Ler seis ajuda a entender a cobra no fim. */
export const PAGINAS = [
  { x: 27, z: 74, titulo: 'Primeira folha', texto: 'O Brás achou um poço no meio do campo. Sem corda, sem balde, sem dono. A Aurora disse: "é aqui". Ninguém perguntou aqui o quê. A gente tinha entre nove e catorze anos e fome. Era aqui.' },
  { x: -118, z: 88, titulo: 'Sobre o Juca', texto: 'O Juca dividiu um pão em oito. Somos sete. Ele disse que o oitavo é "pra quem chegar". Todo dia tem um pedaço sobrando na mesa. Todo dia ele come o pedaço à noite, escondido, e acha que ninguém vê.' },
  { x: 182, z: 20, titulo: 'Sobre o Damião', texto: 'O Damião conta a gente antes de dormir. Um, dois, três, quatro, cinco, seis, sete. Se alguém ri, ele começa de novo. Hoje todo mundo riu de propósito onze vezes.' },
  { x: 74, z: 186, titulo: 'Sobre a Rosa', texto: 'Enterramos o passarinho do Bentinho. A Rosa fez um discurso de uma hora. Depois plantou uma coisa em cima e ficou esperando crescer. Dormiu lá. Cresceu.' },
  { x: 24, z: 134, titulo: 'Sobre nós', texto: 'Alguém contou uma história de terror hoje e eu não lembro quem. Escrevi aqui pra lembrar: não lembro quem. Tem uma cadeira vazia do meu lado e o prato está quente.' },
  { x: -96, z: -108, titulo: 'A coisa no poço', texto: 'O poço fala. A Aurora mandou não responder. Ele pergunta sempre a mesma coisa, bem educado: "quem é você?". O caçula respondeu. No dia seguinte ninguém sabia o nome do cachorro.' },
  { x: 222, z: -92, titulo: 'A Noite Grande, dia 9', texto: 'Se é que é dia. O sol esqueceu. Os vizinhos passam por mim e pedem licença, como se eu fosse visita. A minha mãe me perguntou de quem eu sou filha.' },
  { x: -226, z: 44, titulo: 'A Noite Grande, dia 31', texto: 'Ela não é um bicho. Ela chora. Eu ouvi. De noite, embaixo de tudo, ela repete os nomes que comeu, um por um, experimentando. Nenhum serve.' },
  { x: 142, z: 206, titulo: 'A Noite Grande, dia 60', texto: 'O plano é do Brás e da Aurora: seis brasas, seis nós, seis cantos do mundo. Mas nó precisa de alguém segurando a ponta de dentro. Ficou todo mundo olhando pro chão. Ele levantou a mão como quem pede pra ir ao banheiro.' },
  { x: -152, z: -148, titulo: 'Antes de descer', texto: 'Ele me deu o casaco pra segurar. Falou: "Iara, se eu esquecer de voltar, me chama". Eu perguntei: chama como? Ele riu. Achou que era piada. Eu também ri. Meu deus, eu também ri.' },
  { x: 128, z: -196, titulo: 'Depois', texto: 'Deu certo. O sol nasceu. A gente gritou, pulou, se abraçou. E aí o Damião começou a contar.' },
  { x: 176, z: -286, titulo: 'Última folha', texto: 'Eu fico pra lembrar. É o combinado. Mas tenho pensado numa coisa: ela passou a vida perguntando "quem é você?" pra todo mundo, e em nenhum momento nenhum de nós perguntou de volta.' },
];
PAGINAS.forEach((p, i) => { p.id = i; });
