// A Setima Cadeira: missoes principais e as ligadas (necessarias) a cada capitulo.
//
// tipo: 'principal' ou 'ligada'. requer: missoes que precisam estar feitas. de: quem entrega.
// peso: quanto do proximo nivel a missao rende em experiencia (1 = um nivel inteiro, no nivel da missao).
// Formato das conversas: ver conversa.js.
import { BONECOS, FAROIS_PICO, FUNDO, LAMPIOES, MESA, RODA_NEVE, marco } from './lugares.js';

export const CAPITULOS = [
  { nome: 'O poço', sub: 'Prólogo' },
  { nome: 'O rei da fartura', sub: 'Capítulo 1' },
  { nome: 'Ninguém fica pra trás', sub: 'Capítulo 2' },
  { nome: 'Aqui nada morre', sub: 'Capítulo 3' },
  { nome: 'Até vocês voltarem', sub: 'Capítulo 4' },
  { nome: 'O peso', sub: 'Capítulo 5' },
  { nome: 'A primeira a ver o sol', sub: 'Capítulo 6' },
  { nome: 'A Noite Grande', sub: 'Capítulo final' },
];
/** Quem guarda cada vela da mesa, na ordem das cadeiras. */
export const VELAS = [['c1_rei', 'Juca Fartura'], ['c2_lorde', 'Damião'], ['c3_ent', 'Rosa do Mato'], ['c4_yeti', 'Nino'], ['c5_colosso', 'Brás'], ['c6_dragao', 'Aurora']];
const acender = (nome, d) => ({ t: 'mexer', o: `Acenda a vela de ${nome} na mesa dos sete`, pontos: [{ x: MESA.x + 1.6, z: MESA.z + 3.4, r: 3, dica: 'Acender a vela' }], som: 'fogo', depois: d });

export const PROLOGO = `
: No escuro, uma voz perguntou o seu nome.
: Você respondeu.
: Depois veio a água.
`;

export const HISTORIA = [
  // ================================================================ prologo
  {
    id: 'c0_poco', cap: 0, tipo: 'principal', nome: 'O que o poço cuspiu', de: 'mestra', nivel: 1, peso: 1.1, ouro: 40,
    abre: `
mestra: Calma. Respira. Cospe essa água.
mestra: Isso. Eu sou a Iara, cuido da guilda. Você acabou de sair do poço.
eu: Do... poço?
mestra: Acontece. De tempos em tempos ele cospe um guri. Vocês chegam pingando, com frio, e só com um nome na cabeça. Qual é o seu?
eu: {nome}.
mestra: {nome}. Bonito. Guarda bem guardado. Aqui, nome é a única coisa que não dá pra comprar de novo.
> Por que eu não lembro de mais nada?
  mestra: Ninguém lembra. Eu parei de perguntar faz tempo.
  mestra: Talvez cedo demais.
> O que tem dentro do poço?
  mestra: Água.
  : Ela respondeu rápido demais.
mestra: A vila te dá casa, comida e um canto na guilda. Em troca, você ajuda. Os bichos andam rondando a cerca. Derruba uns cinco e traz umas ervas pro Seu Bento.
mestra: E, {nome}... de noite, não fica conversando perto do poço.
`,
    etapas: [
      { t: 'matar', n: 5, o: 'Derrote 5 criaturas fora da vila' },
      { t: 'colher', n: 3, o: 'Colha 3 ervas ou cogumelos no caminho' },
      { t: 'falar', com: 'mestra', o: 'Volte à Mestra Iara', d: `
mestra: Voltou com as ervas, com o nome e com as duas pernas. Melhor começo que muita gente aqui teve.
eu: Tem outros que saíram do poço?
mestra: Todo mundo da vila, se você for perguntar pros avós dos avós. Por isso se chama Vila dos Guri.
mestra: Agora vai lá com o Seu Bento. Aprende a fazer uma poção antes de precisar de uma.
` },
    ],
  },
  {
    id: 'c0_cadeiras', cap: 0, tipo: 'principal', nome: 'Sete cadeiras', de: 'alquimista', nivel: 2, peso: 1.1, ouro: 60, requer: ['c0_poco'],
    abre: `
alquimista: Ah! Pingando ainda? Entra, entra, só não encosta no frasco verde. Nem no outro verde.
alquimista: Alquimia é simples: duas coisas iguais ficam mais fortes, três coisas diferentes ficam interessantes, e quatro coisas erradas viram a sobrancelha do meu irmão.
alquimista: Prepara uma aí. Qualquer uma. Se explodir, a culpa é do verde.
`,
    etapas: [
      { t: 'pocao', n: 1, o: 'Prepare uma poção com o Seu Bento' },
      { t: 'falar', com: 'alquimista', o: 'Mostre a poção ao Seu Bento', d: `
alquimista: Olha só! Não explodiu! Eu até tinha apostado contra.
alquimista: Toma, leva este pano pra mesa dos fundos, do lado da guilda. É onde a gente almoça no dia de festa. A mesa das seis cadeiras.
` },
      { t: 'mexer', o: 'Vá até a mesa, ao lado da guilda, e conte as cadeiras', pontos: [{ x: MESA.x + 1.6, z: MESA.z + 3.4, r: 3, dica: 'Contar as cadeiras' }], depois: `
: Uma. Duas. Três. Quatro. Cinco. Seis.
: Sete.
: Você conta de novo. Sete. A última é mais escura que as outras, e está sem pó nenhum.
` },
      { t: 'falar', com: 'tuca', o: 'Pergunte à menina que está desenhando ali perto', d: `
tuca: Você contou, né? Eu vi tua boca mexendo.
tuca: Quantas deu?
> Sete. | sete=sim
  tuca: SETE! Eu sabia! Todo mundo aqui fala seis! Eu mostro com o dedo e eles contam seis!
> Seis, ué. | sete=nao
  tuca: ...Mentira. Tua boca contou sete.
tuca: Eu sou a Tuca. Eu desenho as coisas pra elas não sumirem. Olha.
: No caderno há sete bonequinhos de mãos dadas. O rosto do sétimo foi apagado com tanta força que o papel furou.
tuca: Eu não apaguei. Já acordou assim.
` },
    ],
  },
  {
    id: 'c0_noite', cap: 0, tipo: 'principal', nome: 'A noite está comprida', de: 'treinador', nivel: 4, peso: 1.15, ouro: 90, requer: ['c0_cadeiras'], minimo: 3,
    abre: `
treinador: Recruta. Olha aquele lampião lá fora. Apagado. E os outros três também.
treinador: Eu anoto a hora que o sol nasce faz vinte e seis anos. Vinte e seis. A noite está crescendo. Uns minutinhos por semana.
eu: Isso é possível?
treinador: Não. Por isso eu anotei.
treinador: Acende os quatro. Se alguma coisa sair do escuro e não tiver rosto, não conversa. Bate.
`,
    etapas: [
      { t: 'mexer', o: 'Acenda os 4 lampiões em volta da vila', pontos: LAMPIOES.map((l) => ({ ...l, r: 2.6, dica: 'Acender o lampião' })), som: 'fogo' },
      { t: 'luta', o: 'Algo saiu do escuro no último lampião', x: LAMPIOES[3].x, z: LAMPIOES[3].z, raio: 12, nivel: 4, ondas: [['sem_nome*2'], ['sem_nome*3']], depois: `
: Eles não gritam quando caem. Um deles ainda mexe a boca, bem devagar, como quem procura uma palavra na ponta da língua.
: Você demora um pouco pra entender. Ele estava tentando dizer o próprio nome.
` },
      { t: 'falar', com: 'mestra', o: 'Conte à Mestra Iara o que você viu', d: `
mestra: Senta. Isso eu queria te contar com mais calma.
mestra: Muito antes desta vila houve a Noite Grande. O sol se esqueceu de nascer. No escuro acordou uma cobra de fogo que os antigos chamavam de M'Boitatá.
mestra: Ela não come carne. Ela come nome.
eu: Como assim, come nome?
mestra: A coisa continua existindo. Só que ninguém lembra. A mãe põe um prato a mais na mesa e não sabe pra quem. O homem se olha no espelho e não encontra ninguém. Os que você viu hoje são isso: gente que perdeu o nome.
mestra: Seis guris a enfrentaram. Arrancaram dela seis brasas, a luz roubada, e cada um levou a sua pra bem longe. Aí o sol voltou.
eu: E eles?
mestra: Nenhuma história diz. O que eu sei é que as brasas ainda estão por aí, na mão de coisas muito ruins. E que a noite está crescendo de novo.
mestra: Junta as seis, {nome}. Traz pra casa. Quando as seis velas daquela mesa acenderem, acho que o escuro nos deixa em paz.
: Do lado de fora, o balde do poço bateu uma vez na pedra. Não tinha vento.
` },
    ],
  },

  // ================================================================ capitulo 1
  {
    id: 'c1_fome', cap: 1, tipo: 'principal', nome: 'Fome de mentira', de: 'mercador', nivel: 5, peso: 0.9, ouro: 110, requer: ['c0_noite'],
    abre: `
mercador: Freguês! Que bom! Compra qualquer coisa. Rápido. Porque é o que sobrou.
mercador: Os goblins levaram TUDO. A carroça inteira. Farinha, queijo, até o meu sanduíche. E deixaram as moedas! Que ladrão deixa as moedas?
eu: Um ladrão com fome?
mercador: Goblin come pedra, minha gente! Goblin nunca quis pão! Vai lá ver, pelo amor de deus. Foi na estrada do oeste.
`,
    etapas: [
      { t: 'mexer', o: 'Examine a carroça tombada na estrada do oeste', pontos: [{ x: -73.6, z: 18.6, r: 3.2, dica: 'Examinar a carroça' }], depois: `
: Não quebraram nada. Os sacos foram levados com cuidado, um por um. No barro, alguém riscou a mesma palavra várias vezes, cada vez mais torta.
: FARTURA. FARTURA. FARTUR.
` },
      { t: 'luta', o: 'Enfrente os goblins que voltaram para buscar o resto', x: -76, z: 21, raio: 13, nivel: 5, ondas: [['goblin*3'], ['goblin*2', 'goblin_arqueiro*2']] },
      { t: 'falar', com: 'pipoca', o: 'Siga a fumaça até o cozinheiro escondido, perto do acampamento', d: `
pipoca: Não me bate! Eu sou da cozinha! Olha, tenho avental! Tenho alvará!
eu: Por que vocês roubam comida se goblin come pedra?
pipoca: Porque o rei manda! Todo dia: mais pão, mais queijo, mais sopa. E ele não come! Ninguém come! Só empilha!
pipoca: E chora em cima, moça. Moço. Desculpa, vocês são todos iguais.
pipoca: De noite ele abraça um pão velho e pede desculpa pra ele. "Desculpa. Eu não deixo mais faltar." Isso é coisa de goblin?
eu: Não.
pipoca: Pois é. Eu tenho certeza que o Rei Goblin não é goblin. Só não tenho com quem comentar.
pipoca: E tem outra: já derrubaram ele um monte de vezes. Ele levanta de novo, com a mesma tristeza. Só vai parar quando alguém fizer ele lembrar quem é.
` },
    ],
    fim: 'Para o rei cair, ele precisa lembrar quem é. Pipoca e Zé do Saco podem ajudar.',
  },
  {
    id: 'c1_sopa', cap: 1, tipo: 'ligada', nome: 'A sopa que ninguém acerta', de: 'pipoca', nivel: 5, peso: 0.7, ouro: 80, requer: ['c1_fome'],
    abre: `
pipoca: Todo dia ele pede a mesma sopa. E todo dia eu erro. Ele prova, faz uma cara... não é brava. É de quem quase lembrou.
pipoca: Ele murmura uns pedaços: "cogumelo roxo, do pé da árvore". "Mel, que a mãe roubava da abelha". Me ajuda a acertar uma vez na vida?
`,
    etapas: [
      { t: 'colher', alvo: 'cogumelo', n: 4, o: 'Colha 4 cogumelos roxos' },
      { t: 'matar', alvo: ['javali', 'urso', 'lobo'], n: 5, o: 'Afaste 5 feras que rondam as colmeias (lobos, javalis ou ursos)' },
      { t: 'falar', com: 'pipoca', o: 'Leve tudo ao Pipoca', d: `
pipoca: Cogumelo... mel... agora mexe. Mexe mais. Canta! Sopa boa tem que cantar!
eu: Eu não sei nenhuma música.
pipoca: Inventa! É assim que nascem todas!
: O cheiro sobe. Por um instante você enxerga uma cozinha que nunca viu, uma mesa comprida, seis crianças brigando pela raspa da panela. E mais uma, rindo.
pipoca: Chorou por quê? Ficou salgada?
pipoca: Espera. Se até VOCÊ chorou... é essa. É ESSA A SOPA!
` },
    ],
    fim: 'A sopa ficou certa. Falta o nome de quem pedia por ela.',
  },
  {
    id: 'c1_conta', cap: 1, tipo: 'ligada', nome: 'Fiado de cem anos', de: 'mercador', nivel: 6, peso: 0.8, ouro: 100, requer: ['c1_fome'],
    abre: `
mercador: FARTURA? Escrito no barro? Peraí. Peraí, peraí.
mercador: A minha família tem um livro de fiado que passa de pai pra filho faz mais de cem anos. E tem uma conta aberta: sete pães por dia. Todo dia. Pra sempre. E no lugar do nome, um buraco.
eu: Rasgaram?
mercador: Não! A tinta foge! Toda vez que alguém tentava escrever o nome, a tinta escorria da página!
mercador: O livro estava na carroça. Os bandidos da estrada pegaram depois dos goblins e espalharam as folhas. Acha três pra mim?
`,
    etapas: [
      { t: 'luta', o: 'Recupere a primeira folha com os bandidos do noroeste', x: -88, z: -22, raio: 12, nivel: 6, ondas: [['bandido*3']], sobra: { peca: 'pagina', dica: 'Pegar a folha' } },
      { t: 'mexer', o: 'Procure a segunda folha perto do moinho parado', pontos: [{ x: -57, z: 112.5, r: 2.4, dica: 'Pegar a folha', peca: 'pagina' }] },
      { t: 'luta', o: 'Tome a última folha do chefe do bando', x: -34, z: -76, raio: 12, nivel: 7, ondas: [['bandido*2', 'bandido!Mão-Leve']] },
      { t: 'falar', com: 'mercador', o: 'Leve as folhas ao Zé do Saco', d: `
mercador: Olha a letra do meu tataravô! Que garrancho lindo!
mercador: "Sete pães, por conta da casa. Que o rapaz dá tudo que ganha pros outros e fica sem almoço."
mercador: "Fiado em nome de J..." e daqui a tinta escorre. Ó. Está fugindo agora mesmo!
eu: Lê em voz alta. Antes de ela fugir.
mercador: Ju... Juca. Juca Fartura!
: A tinta parou. Tremeu na página, como um bicho que ouviu o dono chamar. E voltou pro lugar.
mercador: Ficou. {nome}, a tinta FICOU!
` },
    ],
    fim: 'O Rei Goblin tem nome: Juca Fartura.',
  },
  {
    id: 'c1_rei', cap: 1, tipo: 'principal', nome: 'O rei da fartura', de: 'pipoca', nivel: 7, peso: 1.15, ouro: 260, requer: ['c1_sopa', 'c1_conta'], minimo: 6,
    item: { slot: 'amuleto', base: 'amuleto', raridade: 3, nome: 'Migalha do Juca', bonus: { vida: 9, regen: 0.6 } },
    abre: `
pipoca: Juca Fartura. Que nome bonito. Nome de quem divide.
pipoca: Leva a sopa. Quando ele estiver mais fraco e mais bravo, chama. Chama alto. Pelo nome.
pipoca: E... {nome}? Não deixa doer mais do que precisa. Ele nunca bateu em ninguém da cozinha.
`,
    etapas: [
      { t: 'chefe', alvo: 'rei_goblin', chama: 'Juca Fartura', o: 'Enfrente o Rei Goblin e chame-o pelo nome', resposta: 'Ju...ca? Quem... quem foi que disse isso?' },
      { t: 'falar', com: 'juca', o: 'Fale com quem ficou no lugar do rei', d: `
juca: Que cheiro é esse? É a sopa da minha mãe?
eu: É. Demorou uns cem anos pra acertar.
juca: Eu jurei que ninguém mais ia passar fome. Era o meu voto. Aí a cobra levou meu nome, e eu esqueci quem era "ninguém". Só sobrou o "não pode faltar".
juca: Então eu guardei. Guardei, guardei, guardei. Tanta comida, e eu não sabia pra quem.
> A vila está de barriga cheia. Você conseguiu. | juca=paz
  juca: Conseguimos, né? Eu lembro de outros comigo. Seis. Não, sete...
> A comida apodreceu, Juca. | juca=verdade
  juca: ...É. Eu senti o cheiro. Eu só não queria parar, porque se eu parasse ia ter que lembrar que esqueci.
juca: Toma a brasa. Pesa menos do que parece. E a mesa? A mesa lá de casa, ainda está lá?
eu: Está.
juca: Então deixa um pão na minha cadeira. Se eu voltar com fome... ah, deixa. Come você.
: Ele ri. E o riso fica no ar um pouco mais que ele.
` },
      acender('Juca', `
: A chama pega na hora, como se só estivesse esperando alguém chegar com o nome certo.
: Na cozinha da guilda, alguém para no meio de uma frase: "Gente... quem foi que inventou a nossa sopa?"
`),
      { t: 'falar', com: 'mestra', o: 'Conte à Mestra Iara', d: `
mestra: Uma vela. Eu nunca vi essa mesa com luz.
eu: O rei era um dos seis guris. Não estava guardando a brasa pra ele. Ele tinha esquecido quem era.
mestra: Então os outros cinco...
eu: Também.
mestra: ...
mestra: Descansa hoje. Amanhã, as ruínas do leste. Tem um coveiro lá reclamando que os mortos não param quietos.
: Naquela noite, bebendo água do poço, você jura que ouviu alguém dizer "obrigada".
` },
    ],
  },

  // ================================================================ capitulo 2
  {
    id: 'c2_covas', cap: 2, tipo: 'principal', nome: 'O coveiro desempregado', de: 'quim', nivel: 9, peso: 0.95, ouro: 180, requer: ['c1_rei'], minimo: 7,
    abre: `
quim: Boa tarde. Ou bom dia. Aqui é sempre meio que enterro.
quim: Eu enterro de manhã, eles levantam de tarde. Trinta e um anos de carreira. Sabe quantos clientes meus continuam deitados? Um. E eu desconfio que é preguiça.
eu: Quem levanta eles?
quim: O Lorde. Lá no meio das ruínas. Não faz por mal, eu acho. Ele chama um por um, conta, e chama de novo. Parece professor em dia de passeio.
quim: Abre caminho pra mim até a estátua velha? Tem uma coisa lá que eu nunca entendi.
`,
    etapas: [
      { t: 'matar', alvo: ['esqueleto', 'esqueleto_mago'], n: 8, o: 'Faça 8 mortos descansarem nas ruínas' },
      { t: 'mexer', o: 'Examine a estátua, ao norte do portal das ruínas', pontos: [{ x: marco('estatua').x + 1, z: marco('estatua').z + 3, r: 4.5, dica: 'Examinar a estátua' }], depois: `
: Seis guris de pedra, de mãos dadas. Um gordinho rindo. Um alto de olho triste. Uma de cabelo comprido. Um pequeno. Um largo como uma porta. Uma de queixo erguido.
: E um sétimo pedestal. Só com os pés.
: Não foi quebrado. A pedra termina lisinha no tornozelo, como se o resto nunca tivesse sido esculpido.
` },
      { t: 'falar', com: 'quim', o: 'Volte ao Nhô Quim', d: `
quim: Viu os pés, né? Meu pai dizia que era erro do escultor. Ninguém erra seis e meio.
quim: O alto de olho triste. Repara nele quando encarar o Lorde. É a mesma cara. Com menos carne.
quim: Se quiser que ele pare, precisa do nome. E nome de morto é comigo mesmo. Mas preciso de uma mãozinha.
` },
    ],
    fim: 'O Lorde dos Ossos é o segundo guri. Nhô Quim e Dona Brasa têm pistas do nome dele.',
  },
  {
    id: 'c2_treze', cap: 2, tipo: 'ligada', nome: 'Doze covas, treze nomes', de: 'quim', nivel: 10, peso: 0.8, ouro: 170, requer: ['c2_covas'],
    abre: `
quim: Lá dentro tem doze covas. No meu caderno tem treze nomes. Trinta e um anos me incomoda.
quim: Lê as lápides pra mim. Uma delas está mentindo.
`,
    etapas: [
      { t: 'mexer', o: 'Leia as lápides no cemitério das ruínas', mostra: true, pontos: [
        { x: 199, z: -23.4, r: 1.9, dica: 'Ler a lápide', fala: ': "Anacleto, 81 anos. Avisou que estava doente."' },
        { x: 207, z: -23.4, r: 1.9, dica: 'Ler a lápide', fala: ': "Benedita, 90 anos. Enterrada com o rádio que ainda não inventaram. Ela insistiu."' },
        { x: 211, z: -17.9, r: 1.9, dica: 'Ler a lápide', fala: ': "Família Moreira. Todos. A casa era pequena mas ninguém quis ir sozinho."' },
        { x: 203, z: -12.4, r: 1.9, dica: 'Ler a lápide', fala: ': "Damião, filho do coveiro. Aqui não tem ninguém. Ele disse que vinha depois que o último viesse."' },
        { x: 199, z: -12.4, r: 1.9, dica: 'Ler a lápide', fala: ': "Rosalvo. Morreu de rir. A piada foi enterrada junto por segurança."' },
      ] },
      { t: 'falar', com: 'quim', o: 'Diga ao Nhô Quim qual lápide mente', d: `
quim: E aí? Qual é a cova vazia?
> A do Rosalvo, da piada. !
  quim: Não, essa eu conferi. E ouvi a piada. Quase me enterro também.
> A do Damião, filho do coveiro.
  quim: Filho... do coveiro.
> A da Benedita, do rádio. !
  quim: A Benedita está lá. De noite dá pra ouvir o chiado.
quim: Coveiro aqui só teve a minha família. Então é parente. É meu tio-bisavô, sei lá. Damião.
quim: "Vinha depois que o último viesse". Ele não larga ninguém, {nome}. É isso que ele está fazendo. Está esperando o último.
` },
    ],
    fim: 'O Lorde dos Ossos tem nome: Damião.',
  },
  {
    id: 'c2_espada', cap: 2, tipo: 'ligada', nome: 'A espada que não cortava', de: 'ferreiro', nivel: 10, peso: 0.85, ouro: 200, requer: ['c2_covas'],
    abre: `
ferreiro: Você anda pelas ruínas? Tem um morto lá que carrega uma lâmina que eu reconheceria no escuro. É aço da minha família.
ferreiro: Meu avô falava dela: "a espada que não corta". Encomenda estranha. O freguês pediu sem fio. Disse que era só pra ficar na frente dos outros.
ferreiro: Um cavaleiro sem cavalo guarda ela, no caminho do norte. Me traz a espada e quatro minérios, que eu leio o que está gravado.
`,
    etapas: [
      { t: 'luta', o: 'Derrote o cavaleiro que guarda a espada', x: 150, z: -92, raio: 13, nivel: 11, ondas: [['esqueleto*3'], ['esqueleto*2', 'esqueleto!Cavaleiro sem Cavalo']] },
      { t: 'falar', com: 'ferreiro', o: 'Leve a espada e 4 minérios à Dona Brasa', leva: { minerio: 4 }, d: `
ferreiro: Vem, espadinha. Faz cem anos que ninguém te limpa.
: Debaixo da ferrugem as letras aparecem, uma por uma, tímidas.
ferreiro: "Pro Damião, que tem medo. E vai na frente assim mesmo. Do teu amigo, Brás."
ferreiro: Brás é nome da minha família. O primeiro ferreiro. Aquele de quem ninguém conta nada.
eu: Eles eram amigos.
ferreiro: Eram. Leva isso pra ele. Não pra bater. Pra ele ler.
` },
    ],
    fim: 'Damião tinha medo e ia na frente assim mesmo.',
  },
  {
    id: 'c2_lorde', cap: 2, tipo: 'principal', nome: 'Ninguém fica pra trás', de: 'quim', nivel: 11, peso: 1.15, ouro: 420, requer: ['c2_treze', 'c2_espada'], minimo: 10,
    item: { slot: 'arma', base: 'montante', raridade: 4, nome: 'A Que Não Cortava', poder: 'gelo' },
    abre: `
quim: Meu bisavô deixou recado pra ele no caderno da família. Uma linha só. Eu achava que era lista de compras.
quim: "Damião, pode vir. Já estão todos aqui."
quim: Diz isso pra ele por mim. Eu ia, mas tenho joelho.
`,
    etapas: [
      { t: 'chefe', alvo: 'lorde_ossos', chama: 'Damião', o: 'Enfrente o Lorde dos Ossos e chame-o pelo nome', resposta: 'Da...mião. Faltava um. Era eu. O que faltava era eu.' },
      { t: 'falar', com: 'damiao', o: 'Fale com Damião', d: `
damiao: Doze, treze, catorze. Está todo mundo. Posso parar de contar?
eu: Pode. Seu pai deixou recado. Já estão todos lá.
damiao: Meu pai...
damiao: Quando ela veio, todo mundo correu, e eu contei. A gente é assim, quem tem medo conta. E faltava um. Sempre faltava um. Eu jurei que não deixava ninguém pra trás.
damiao: Aí ela comeu o nome do que faltava. Eu fiquei com a falta e sem saber de quem.
> Era o sétimo, não era? | damiao=setimo
  damiao: Você também contou sete. Então não fui eu que endoidei.
  damiao: Escuta. Ele não fugiu. Eu lembro das costas dele. Descendo.
> Você cuidou deles esse tempo todo. | damiao=paz
  damiao: Cuidei errado. Mas cuidei.
damiao: Leva a brasa. E um conselho de quem ouviu muito morto: tem voz que agradece antes da hora.
: Pela primeira vez em cem anos, as ruínas ficam em silêncio. É um silêncio bom.
` },
      acender('Damião', `
: Duas chamas. Elas se inclinam uma pra outra, como quem cochicha.
: O balde do poço bateu na pedra. Duas vezes.
`),
      { t: 'falar', com: 'mestra', o: 'Conte à Mestra Iara', d: `
eu: Damião disse que o sétimo guri não fugiu. Que ele desceu.
mestra: Não existe sétimo guri, {nome}. São seis. Sempre foram seis.
: Ela disse isso olhando pra mesa. Os lábios dela se mexeram. Contando.
mestra: ...No sul tem uma mata onde o tempo está doente. A Cida, lenhadora, vai te explicar melhor. Vai logo. Por favor.
` },
    ],
  },

  // ================================================================ capitulo 3
  {
    id: 'c3_tarde', cap: 3, tipo: 'principal', nome: 'Vinte anos numa tarde', de: 'cida', nivel: 13, peso: 0.95, ouro: 280, requer: ['c2_lorde'], minimo: 11,
    abre: `
cida: Meu irmão gêmeo entrou nessa mata pra buscar lenha. Disse "já volto".
eu: Faz tempo?
cida: Vinte anos.
cida: Todo mundo me deu pêsames. Mas eu escuto ele assobiar. Toda tarde, a mesma música, no mesmo pedaço.
cida: Ele está perto da árvore oca. Eu tentei entrar uma vez: dei três passos e, quando voltei, meu cachorro tinha netos. Você saiu do poço, sua conta com o tempo já é meio torta. Vai você.
`,
    etapas: [
      { t: 'falar', com: 'tiao', o: 'Encontre o irmão da Cida na árvore oca', d: `
tiao: Opa! Boa tarde! Você viu minha irmã? Ela vai me matar, estou atrasado quase meia hora.
eu: ...Quanto tempo você acha que está aqui?
tiao: Desde depois do almoço! Olha, o sanduíche ainda está morno.
: Está mesmo.
tiao: Engraçado que aqui não dá fome. Nem sono. Uma folha caiu aquela hora e ainda não chegou no chão. Olha ela ali.
eu: Tião. Vem comigo. Devagar. E não olha muito pro relógio.
` },
      { t: 'seguir', quem: 'tiao', ate: { x: 34, z: 196 }, o: 'Leve Tião até a Cida', emboscada: { x: 14, z: 206, raio: 14, nivel: 13, ondas: [['ent*2', 'aranha*2']] } },
      { t: 'falar', com: 'cida', o: 'Fale com a Cida', d: `
tiao: Cida? Que cabelo é esse?
cida: ...
tiao: Por que você está chorando? Foi só meia hora.
cida: Foi. Foi só meia hora, seu tonto. Vem cá.
: Ela tem quarenta e quatro anos. Ele tem vinte e quatro. São gêmeos.
cida: {nome}. O que faz isso com um lugar?
eu: Um guri que jurou alguma coisa e esqueceu por quê.
cida: Então descobre o nome dele. Porque aquela mata está crescendo.
` },
    ],
    fim: 'Na mata nada morre nem termina. Cida e Seu Bento podem ajudar a descobrir o nome de quem fez isso.',
  },
  {
    id: 'c3_aneis', cap: 3, tipo: 'ligada', nome: 'O que as árvores anotam', de: 'cida', nivel: 14, peso: 0.85, ouro: 240, requer: ['c3_tarde'],
    abre: `
cida: Árvore não mente. Cada anel é um ano: seco, molhado, triste. Eu sei ler.
cida: Três tocos lá dentro têm a idade certa. Passa a mão nos anéis e me conta o que você sentir. Os ents não vão gostar.
`,
    etapas: [
      { t: 'luta', o: 'Chegue ao primeiro toco', x: 100, z: 214, raio: 12, nivel: 15, ondas: [['ent*2', 'urso']], sobra: { peca: 'raiz_anel', dica: 'Tocar os anéis', fala: ': Uma menina planta uma semente do tamanho de uma unha. Diz: "essa aqui é minha amiga".' } },
      { t: 'luta', o: 'Chegue ao segundo toco', x: 12, z: 282, raio: 12, nivel: 15, ondas: [['aranha*4'], ['ent*2']], sobra: { peca: 'raiz_anel', dica: 'Tocar os anéis', fala: ': A noite que não acaba. A floresta morrendo de frio. A menina, agora moça, abraçada na árvore: "ninguém mais morre aqui. Eu não deixo".' } },
      { t: 'mexer', o: 'Toque os anéis do toco mais antigo', pontos: [{ x: 96, z: 268, r: 2.6, dica: 'Tocar os anéis', peca: 'raiz_anel' }], depois: `
: Alguém está rindo no meio das árvores. Várias vozes. Chamam: "Rosa! Ô, Rosa do Mato! Desce daí!"
: E depois um anel inteiro sem nada. Um ano em branco.
` },
      { t: 'falar', com: 'cida', o: 'Conte à Cida o que as árvores lembram', d: `
cida: Rosa do Mato. Minha avó cantava uma cantiga com esse nome. A gente pulava corda com ela.
cida: "Rosa do Mato não deixa cair, folha que cai tem que subir..." Eu achava que era só cantiga.
cida: As crianças lembraram, {nome}. Sem saber do que estavam lembrando.
` },
    ],
    fim: 'O Ent Ancião tem nome: Rosa do Mato.',
  },
  {
    id: 'c3_remedio', cap: 3, tipo: 'ligada', nome: 'Remédio pra quem não morre', de: 'alquimista', nivel: 15, peso: 0.85, ouro: 260, requer: ['c3_tarde'],
    abre: `
alquimista: Uma mata que não deixa nada terminar? Que horror. Já imaginou? Todo livro sem última página.
alquimista: Tem uma receita na minha família. "Para dar sossego". Achei que era chá. Leva seda de aranha, pra segurar com carinho, e raiz de titã, pra soltar com força.
alquimista: Me traz a seda e a raiz. O resto é jeito.
`,
    etapas: [
      { t: 'matar', alvo: ['aranha'], n: 6, o: 'Derrote 6 aranhas gigantes' },
      { t: 'falar', com: 'alquimista', o: 'Leve 4 sedas e 2 raízes de titã ao Seu Bento', leva: { seda: 4, raiz_tita: 2 }, d: `
alquimista: Mexe, mexe... e agora, ó. Vira a folha da receita.
: No verso, com letra de criança: "para o Bentinho da botica, que chora quando passarinho morre. Rosa."
alquimista: Bentinho era meu bisavô. Eu tenho o nome dele.
alquimista: Ela fez um remédio pra ensinar a dizer tchau. E depois esqueceu que sabia.
alquimista: Leva. E, se der, diz tchau por mim.
` },
    ],
    fim: 'O sossego está pronto.',
  },
  {
    id: 'c3_ent', cap: 3, tipo: 'principal', nome: 'Aqui nada morre', de: 'cida', nivel: 16, peso: 1.2, ouro: 620, requer: ['c3_aneis', 'c3_remedio'], minimo: 14,
    item: { slot: 'cabeca', base: 'tiara', raridade: 4, nome: 'Coroa da Rosa do Mato', poder: 'eco' },
    abre: `
cida: O Tião está lá em casa dormindo. Primeira vez em vinte anos que ele tem sono.
cida: Vai devagar com ela. Quem segura tão forte assim é porque já perdeu muito.
`,
    etapas: [
      { t: 'chefe', alvo: 'ent_anciao', chama: 'Rosa do Mato', o: 'Enfrente o Ent Ancião e chame-o pelo nome', resposta: 'Essa... cantiga. As crianças ainda pulam corda?' },
      { t: 'falar', com: 'rosa', o: 'Fale com Rosa', d: `
rosa: A folha caiu! Você viu? Ela finalmente chegou no chão!
eu: Desculpa por isso.
rosa: Não pede. Eu estava tão cansada de segurar.
rosa: Você já tem duas brasas. Três, com a minha. Quem te mandou buscar?
eu: A Iara. Pra acender a mesa e acabar com o escuro.
rosa: ...
rosa: Guri. Árvore tem memória comprida, deixa eu te contar o que as outras não lembram. A gente não roubou as brasas da cobra.
rosa: A gente amarrou a cobra com elas. Seis nós numa corda só. Cada um levou uma ponta pra bem longe e puxou.
> Então cada brasa que eu trago... | rosa=entendeu
  rosa: É um nó a menos.
> Você está mentindo. | rosa=duvidou
  rosa: Queria estar. Conta quantas vezes o balde bateu.
rosa: A corda ia apodrecer de qualquer jeito, a gente já não lembrava por que estava segurando. Não é culpa tua. Mas alguém ensinou a Iara a pedir as brasas. E não fui eu.
rosa: Pergunta pra ela com quem ela sonha.
: Mil folhas caem ao mesmo tempo. Cem outonos, todos de uma vez. É a coisa mais bonita que você já viu.
` },
      acender('Rosa', `
: Três chamas. Metade da mesa.
: O balde bateu três vezes. Depois, bem baixinho, a corda do poço rangeu. Como se tivesse peso.
`),
    ],
    fim: 'As brasas eram os nós que prendiam a cobra. Alguém tem que explicar isso.',
  },
  {
    id: 'c3_quem', cap: 3, tipo: 'principal', nome: 'Com quem você sonha?', de: 'mestra', nivel: 17, peso: 0.7, ouro: 200, requer: ['c3_ent'],
    abre: `
eu: Iara. As brasas não são luz roubada. São os nós que seguram a cobra. Quem mandou você juntar?
mestra: Ninguém mandou. É... é o que sempre se disse.
eu: Quem disse?
mestra: Eu...
: Ela abre a boca. Fecha. Pela primeira vez, a Mestra Iara parece ter medo.
mestra: Eu sonho com água. Toda noite. Uma voz lá embaixo, tão gentil, conta a história dos seis guris, e de manhã eu acho que fui eu que lembrei.
mestra: {nome}. Eu tenho um caderno. Diz que eu escrevi tudo nele, no tempo da Noite Grande.
eu: No tempo da... Iara, isso faz mais de cem anos.
mestra: Faz.
mestra: Eu não envelheço, {nome}. Acho que a morte também esqueceu meu nome.
> Você devia ter me contado. | iara=dura
  mestra: Devia. Eu tinha vergonha de não saber.
> A gente resolve. Junto. | iara=junto
  mestra: Faz muito tempo que ninguém diz "junto" pra mim.
mestra: Olha o caderno.
`,
    etapas: [
      { t: 'mexer', o: 'Abra o caderno, na mesa dos sete', pontos: [{ x: MESA.x + 1.6, z: MESA.z + 3.4, r: 3, dica: 'Abrir o caderno', peca: 'pagina' }], depois: `
: Páginas e páginas em branco. Não é que não escreveram. Dá pra sentir o relevo da pena no papel. A tinta foi embora.
: Só na última folha sobrou um desenho: sete cadeiras em volta de uma mesa. E embaixo, apertado, com uma força que a cobra não conseguiu apagar:
: "ELE DESCEU PRA GENTE SUBIR."
` },
      { t: 'falar', com: 'mestra', o: 'Decida com a Iara o que fazer', d: `
mestra: Três nós soltos. Dá pra parar aqui.
eu: A Rosa disse que a corda já estava podre. Se a gente parar, ela arrebenta sozinha.
mestra: E se a gente continuar, solta de vez.
eu: Mas aí vai ter alguém que sabe os seis nomes esperando ela. Da outra vez ninguém sabia o que ia perder.
mestra: Então é guerra. Com hora marcada, e na nossa casa.
mestra: Os pedaços daquele caderno voaram pelo mundo faz muito tempo. Se achar alguma página, guarda. E vai pro norte. O menino está lá. Eu não sei como eu sei que é um menino.
` },
    ],
    fim: 'O plano mudou: juntar os seis nomes antes que a cobra acorde sozinha.',
  },

  // ================================================================ capitulo 4
  {
    id: 'c4_norte', cap: 4, tipo: 'principal', nome: 'Sete bonecos de neve', de: 'nevinha', nivel: 18, peso: 1.15, ouro: 380, requer: ['c3_quem'], minimo: 16,
    abre: `
nevinha: Entra, entra! Limpa o pé! Você está um picolé!
nevinha: Você veio pelo menino da geleira, não foi? Todo mundo diz "o yeti", "o monstro". Eu digo menino.
nevinha: A minha avó tricotava sete cachecóis por inverno e deixava lá em cima. A avó dela também. Ninguém nunca me disse por quê. Só disseram: "não falha um ano, Nevinha".
nevinha: Vai ver o lugar onde a gente deixa. Aí você entende por que eu não chamo de monstro.
`,
    etapas: [
      { t: 'mexer', o: 'Encontre o lugar dos cachecóis, a oeste da geleira', pontos: [{ x: RODA_NEVE.x, z: RODA_NEVE.z, r: 3.4, dica: 'Olhar em volta' }], depois: `
: Sete bonecos de neve em roda, de mãos dadas. Seis têm rosto, botões e um cachecol novinho.
: O sétimo não tem nada. Mas no chão, na frente dele, o cachecol foi dobrado com muito cuidado. Como quem não sabe onde pôr e não tem coragem de jogar fora.
: Tem pegadas enormes em volta. Rodando, rodando, rodando. Ele brinca com eles.
` },
      { t: 'luta', o: 'Os Sem-Nome acharam a roda. Proteja os bonecos', x: RODA_NEVE.x, z: RODA_NEVE.z, raio: 15, nivel: 19, ondas: [['sem_nome*4'], ['sem_nome*3', 'sem_rosto*2'], ['sem_nome*3', 'sem_nome!O Que Bate na Porta']] },
      { t: 'falar', com: 'nevinha', o: 'Volte à cabana da Dona Nevinha', d: `
nevinha: Você tremeu. Não foi de frio.
eu: Ele fez os amigos dele de neve.
nevinha: E refaz todo inverno, que no verão derrete.
nevinha: Descobre o nome dele, {nome}. Eu sou velha, não quero que o último cachecol fique sem dono.
` },
    ],
    fim: 'O Yeti é um menino esperando os amigos. Nevinha, Capitão Tonho e Tuca sabem coisas sobre ele.',
  },
  {
    id: 'c4_cachecol', cap: 4, tipo: 'ligada', nome: 'O sétimo cachecol', de: 'nevinha', nivel: 19, peso: 1.0, ouro: 320, requer: ['c4_norte'],
    abre: `
nevinha: Minhas mãos não são mais as mesmas. Faltam seis carreiras do último e acabou a lã.
nevinha: Aranha dá uma seda boa. E o pelo dos lobos do gelo, que eles largam na briga, esquenta que é uma beleza.
`,
    etapas: [
      { t: 'matar', alvo: ['lobo_neve'], n: 8, o: 'Junte pelo de 8 lobos do gelo' },
      { t: 'falar', com: 'nevinha', o: 'Leve 5 sedas à Dona Nevinha', leva: { seda: 5 }, d: `
nevinha: Senta aqui. Segura o novelo. Isso.
: Ela tricota sem olhar. Os dedos sabem um caminho mais antigo que ela.
nevinha: Olha, saiu letra na barra! Eu não fiz letra. Eu nunca faço letra. N... I... N... O.
nevinha: A minha avó me ensinou o ponto. Eu achava que era enfeite. Cem anos escrevendo o nome dele, e a gente achando que era enfeite.
` },
    ],
    fim: 'As avós tricotaram o nome durante cem anos: Nino.',
  },
  {
    id: 'c4_patrulha', cap: 4, tipo: 'ligada', nome: 'A última patrulha', de: 'treinador', nivel: 20, peso: 1.15, ouro: 420, requer: ['c4_norte'],
    abre: `
treinador: Geleira do Yeti. É. Eu conheço.
treinador: Trinta anos atrás eu levei três soldados pra lá. Voltei com zero. Todo mundo me chama de capitão, ninguém nunca perguntou capitão de quem.
eu: O que aconteceu?
treinador: Eu corri. Foi isso que aconteceu. Eles ficaram na frente e eu corri.
treinador: Os elmos ainda estão lá. Ada, Miro e Jonas. Eu digo os nomes toda noite pra não esquecer. Me traz os elmos. Eu não consigo passar da ponte.
`,
    etapas: [
      { t: 'mexer', o: 'Recolha os 3 elmos da patrulha na neve', mostra: true, pontos: [
        { x: -66, z: -196, r: 2.4, peca: 'elmo_caido', dica: 'Recolher o elmo da Ada', fala: ': Dentro do elmo da Ada tem um bilhete: "se der ruim, a culpa é do Miro."' },
        { x: -112, z: -268, r: 2.4, peca: 'elmo_caido', dica: 'Recolher o elmo do Miro', fala: ': Dentro do elmo do Miro: "se der ruim, foi ideia da Ada."' },
        { x: -54, z: -252, r: 2.4, peca: 'elmo_caido', dica: 'Recolher o elmo do Jonas', fala: ': Dentro do elmo do Jonas: "o Tonho tem vinte anos e está com medo. A gente segura, ele corre e chama ajuda. Combinado? Combinado. Combinado."' },
      ] },
      { t: 'luta', o: 'Os lobos sentiram seu cheiro. Resista', x: -54, z: -252, raio: 14, nivel: 21, ondas: [['lobo_neve*4'], ['yeti*2', 'lobo_neve*2'], ['golem', 'yeti!Queixo Partido']] },
      { t: 'falar', com: 'treinador', o: 'Leve os elmos ao Capitão Tonho', d: `
treinador: ...São eles.
eu: Lê os bilhetes, capitão.
: Ele lê o do Jonas três vezes. Na terceira, precisa sentar.
treinador: Eles combinaram. Sem me contar. Me mandaram correr e me deixaram achar trinta anos que...
treinador: Tinha uma voz de criança lá em cima, naquela noite. Gritava "não vai embora, brinca comigo". Não era raiva, {nome}. O bicho só não sabe a força que tem.
treinador: Diz pra ele que ninguém está bravo. Diz que foi o Capitão da Ada, do Miro e do Jonas que mandou.
` },
    ],
    fim: 'O Yeti nunca quis machucar ninguém. Só não sabe a força que tem.',
  },
  {
    id: 'c4_desenho', cap: 4, tipo: 'ligada', nome: 'Um, dois, três, lá vou eu', de: 'tuca', nivel: 21, peso: 1.05, ouro: 300, requer: ['c4_norte'],
    abre: `
tuca: Eu tenho um amigo de sonho. Ele é pequeno mas o corpo dele é grandão. Ele só sabe uma brincadeira.
tuca: Ele se esconde e fala "conta até cem e vem me achar". E eu acordo antes de achar.
tuca: Ele falou que está escondido faz muito tempo e que ninguém veio. Vai lá achar ele? É feio deixar alguém escondido.
`,
    etapas: [
      { t: 'mexer', o: 'Brinque de esconde-esconde: procure risadas na neve', ordem: true, segredo: true, pontos: [
        { x: -88, z: -164, r: 3, dica: 'Achei!', fala: `
nino: Ah! Você roubou! Você olhou!
: Uma risadinha sai correndo pela neve. Não tem ninguém, só as marcas dos pés, pequenininhas.
nino: De novo! Conta de novo!` },
        { x: -146, z: -172, r: 3, dica: 'Achei!', fala: `
nino: Você joga bem. O Juca nunca me achava. Ele parava pra comer.
nino: Mais uma! A última! Prometo que é a última!` },
        { x: -178, z: -214, r: 3, dica: 'Achei!', fala: `
nino: ...Você achou mesmo.
nino: Eles falaram: "Nino, se esconde bem, a gente já volta te buscar." E eu me escondi MUITO bem.
nino: Será que eu me escondi bem demais?` },
      ] },
      { t: 'falar', com: 'tuca', o: 'Conte à Tuca que você achou', d: `
tuca: Achou? Ele ficou feliz?
> Ficou. Ele riu.
  tuca: Que bom! Ele ri igual soluço, né?
> Ficou triste. Ninguém tinha ido buscar.
  tuca: Então vai de novo. Pra quem está triste a gente vai duas vezes.
tuca: Eu desenhei você e ele. Ó. Se um dia alguém apagar, você faz outro, tá? Promete.
eu: Prometo.
` },
    ],
    fim: 'Mandaram o Nino se esconder. Ele ainda está esperando.',
  },
  {
    id: 'c4_yeti', cap: 4, tipo: 'principal', nome: 'Até vocês voltarem', de: 'nevinha', nivel: 23, peso: 1.35, ouro: 1100, requer: ['c4_cachecol', 'c4_patrulha', 'c4_desenho'], minimo: 21,
    item: { slot: 'costas', base: 'capa_curta', raridade: 4, nome: 'Cachecol do Nino', poder: 'gelo' },
    abre: `
nevinha: Está pronto. O sétimo. Leva você.
nevinha: E se ele ficar bravo... você já lidou com criança que passou da hora de dormir? É igual. Só que derruba árvore.
`,
    etapas: [
      { t: 'chefe', alvo: 'yeti_colossal', chama: 'Nino', o: 'Enfrente o Yeti Colossal e chame-o pelo nome', resposta: 'Achou! ...Vocês... vocês voltaram?' },
      { t: 'falar', com: 'nino', o: 'Fale com Nino', d: `
nino: Vocês demoraram.
> Desculpa a demora, Nino. | nino=desculpa
  nino: Tudo bem. Eu sabia que vocês vinham. Eu falei pros bonecos.
> Eu não sou eles, Nino. Eles não vão vir. | nino=verdade
  nino: ...Eu sei. Eu acho que eu sei faz um tempão.
  nino: Mas você veio. Isso conta, não conta?
nino: Eu jurei que esperava. Eu não chorei nenhum dia. Só nos de vento.
eu: Tem um cachecol pra você. Tem seu nome.
nino: Eu tenho NOME! Olha! Está escrito! N, I, N, O!
nino: Eu lembro de quem me escondeu. Não foi a Aurora, nem o Brás. Foi o outro. Ele fechou meu casaco, botou o cachecol dele em mim e falou: "conta até cem, que quando você acabar já é de dia."
eu: O sétimo.
nino: Eu contei. Eu contei até cem tantas vezes. Fala pra ele que eu cheguei no cem.
: Ele boceja, encosta no seu braço e, pela primeira vez em cem anos, não está frio na geleira.
` },
      acender('Nino', `
: A menor chama da mesa. É a que menos treme.
: O balde não bateu. Você foi olhar. A corda do poço está esticada, reta, firme. Tem alguma coisa pendurada nela.
`),
    ],
    fim: 'Alguma coisa está subindo pela corda do poço.',
  },
  {
    id: 'c4_balde', cap: 4, tipo: 'principal', nome: 'A mão no balde', de: 'mestra', nivel: 25, peso: 0.7, ouro: 300, requer: ['c4_yeti'],
    abre: `
mestra: Não chega perto. Desde ontem ninguém bebe daquele poço.
mestra: O Zé esqueceu o nome da mãe hoje de manhã. Ele ria. Achou engraçado. Depois foi pra trás da loja e ficou lá.
mestra: Ela já está comendo, {nome}. Pelas beiradas.
`,
    etapas: [
      { t: 'mexer', o: 'Olhe dentro do poço', pontos: [{ x: 0, z: 0, r: 2.6, dica: 'Olhar dentro do poço' }], depois: `
voz: Boa noite, {nome}.
voz: Quatro nós. Obrigada, de novo. Que gentileza a sua.
eu: Você é a M'Boitatá.
voz: É como me chamam. Quer dizer "coisa de fogo". Coisa. Repara: até isso eu tenho emprestado.
> O que você quer? | +voz
  voz: O que todo mundo aí em cima ganha de graça no dia em que nasce.
> Eu vou acabar com você.
  voz: Já me disseram isso. Seis vezes. Quer ver onde eles foram parar?
voz: Antes de ir, responde uma coisa. Quando você acordou no escuro, alguém perguntou como você se chamava. Lembra?
voz: Você achou que era quem?
: A corda afrouxa. A água fica parada. No reflexo, você demora um segundo a mais do que devia pra se mexer.
` },
      { t: 'falar', com: 'mercador', o: 'Veja como está o Zé do Saco', d: `
mercador: Freguês! Bom dia! Compra... compra...
mercador: Como é que eu me chamo mesmo? É coisa curta. Está na placa. Eu não consigo ler a placa.
eu: Zé. Zé do Saco. Tataraneto do homem que dava sete pães fiado.
mercador: ZÉ! Isso! Zé! Ai, que susto. Fala de novo?
eu: Zé do Saco.
mercador: Obrigado. Me chama bastante hoje, tá? Se não for incomodar.
` },
    ],
    fim: 'A cobra já está comendo nomes. Faltam dois guris: a cratera e o pico.',
  },

  // ================================================================ capitulo 5
  {
    id: 'c5_forja', cap: 5, tipo: 'principal', nome: 'A forja que ninguém acendeu', de: 'ticao', nivel: 25, peso: 1.1, ouro: 520, requer: ['c4_balde'], minimo: 23,
    abre: `
ticao: Cuidado com o pé. Aqui o chão tem opinião.
ticao: Escuta. Tum. Tum. Tum. Ouviu? É martelo. Lá no meio da lava. Dia e noite, sem errar um tempo. Vem de antes de ter mina aqui.
eu: O Colosso?
ticao: A gente chama de Compadre. Ele nunca desceu pra pegar ninguém. Ele só não deixa chegar perto da bigorna.
ticao: Se quiser ir ver, bebe alguma coisa à prova de fogo antes. Sola de bota não conta.
`,
    etapas: [
      { t: 'beber', efeito: 'fogo', o: 'Beba uma poção à prova de fogo (ervas de fogo nascem na Terra Queimada)' },
      { t: 'mexer', o: 'Chegue à bigorna no meio da cratera', pontos: [{ x: 276, z: 141, r: 3.4, dica: 'Examinar a bigorna' }], depois: `
: A bigorna está gasta no meio, como um degrau de igreja. Em cima dela tem uma peça inacabada: uma chave. Sem dentes.
: Em volta, no chão, centenas de outras. Todas iguais. Todas sem dentes. Quem fez não lembrava o que era pra abrir.
` },
      { t: 'falar', com: 'ticao', o: 'Conte ao Seu Tição', d: `
ticao: Chave, é? Eu sempre achei que era colher.
ticao: Meu avô contava que o Compadre falou uma vez. Um menino caiu na lava e ele pegou com a mão. Botou no chão e disse: "deixa que eu aguento".
ticao: Só isso. "Deixa que eu aguento." E voltou a bater.
` },
    ],
    fim: 'Dona Brasa e os mineiros do Seu Tição podem ajudar a chegar no Colosso.',
  },
  {
    id: 'c5_heranca', cap: 5, tipo: 'ligada', nome: 'O martelo da família', de: 'ferreiro', nivel: 26, peso: 1.0, ouro: 560, requer: ['c5_forja'],
    abre: `
ferreiro: Chaves sem dente. Brás. É ele, não é? O primeiro ferreiro. O da espada.
ferreiro: Na minha família tem uma regra besta: ferreiro novo faz uma chave antes de fazer qualquer outra coisa. "Pra quando a casa precisar abrir". Ninguém sabe que casa.
ferreiro: O martelo dele sumiu com meu irmão, numa entrega, nas terras queimadas. Os goblins de fogo gostam de coisa que brilha. Me traz de volta. E uns núcleos, que eu quero consertar direito.
`,
    etapas: [
      { t: 'matar', alvo: ['goblin_fogo'], n: 7, o: 'Derrote 7 goblins incendiários' },
      { t: 'luta', o: 'Recupere o martelo com o chefe dos incendiários', x: 214, z: 158, raio: 13, nivel: 28, ondas: [['goblin_fogo*3'], ['cao_brasa*3', 'goblin_fogo!Bafo Quente']] },
      { t: 'falar', com: 'ferreiro', o: 'Leve o martelo e 6 minérios à Dona Brasa', leva: { minerio: 6 }, d: `
: Ela segura o martelo como quem segura a mão de alguém.
ferreiro: Tem o dedo dele aqui no cabo. O sulco. Encaixa no meu.
ferreiro: Sabe por que chave, {nome}? Pra trancar a porta do poço. Está na gravação: "pra quando ele descer, a gente poder abrir de volta".
eu: Ele estava fazendo a chave pra buscar o sétimo.
ferreiro: E esqueceu os dentes. Porque esqueceu a fechadura. E continuou batendo, só porque prometeu.
ferreiro: ...Família é isso, né. A gente nem sabe mais por quê, e continua batendo.
` },
    ],
    fim: 'Brás passou cem anos forjando a chave para buscar o amigo no poço.',
  },
  {
    id: 'c5_mina', cap: 5, tipo: 'ligada', nome: 'Os três da mina', de: 'ticao', nivel: 27, peso: 1.05, ouro: 600, requer: ['c5_forja'],
    abre: `
ticao: Três dos meus ficaram do outro lado quando a lava subiu: a Lina, o Grilo e o Seu Osório. Osório tem setenta e dois anos e diz que não sai sem a marmita.
ticao: Estão vivos, dá pra ouvir a reclamação daqui. Traz eles?
`,
    etapas: [
      { t: 'luta', o: 'Limpe o caminho até a Lina', x: 238, z: 176, raio: 12, nivel: 28, ondas: [['cao_brasa*3', 'slime_magma*2']], sobra: { dica: 'Soltar a Lina', fala: `
: A Lina sai do buraco segurando uma picareta e uma pedra do tamanho de um pão.
: "É a maior que eu já achei. Eu não ia largar. Você largava?"` } },
      { t: 'luta', o: 'Limpe o caminho até o Grilo', x: 308, z: 96, raio: 12, nivel: 28, ondas: [['slime_magma*4'], ['goblin_fogo*3']], sobra: { dica: 'Soltar o Grilo', fala: `
: O Grilo não para de falar um segundo desde que você tirou a primeira pedra. Aparentemente ele não parou nem antes.
: "...e aí o Compadre segurou o teto! Com a MÃO! Três dias! E perguntou se eu estava com frio!"` } },
      { t: 'luta', o: 'Limpe o caminho até o Seu Osório', x: 316, z: 168, raio: 12, nivel: 29, ondas: [['cao_brasa*4'], ['goblin_fogo*2', 'cao_brasa!Fuligem']], sobra: { dica: 'Soltar o Seu Osório', fala: `
: "Achou a marmita?"
: Achou. Está na mão dele.
: "Então vamos. E ó: o grandão, lá. Ele chora ferro. Fica pingando no chão. Alguém devia fazer alguma coisa."` } },
      { t: 'falar', com: 'ticao', o: 'Volte ao Seu Tição', d: `
ticao: Os três! Inteiros! E a marmita!
ticao: Ele segurou o teto. Três dias. Eu sempre falei que o Compadre era gente.
eu: O nome dele é Brás.
ticao: Brás. Combina. Nome que cabe no peito.
ticao: Então vai dizer pra ele que pode soltar, {nome}. Que agora a gente ajuda a segurar.
` },
    ],
    fim: 'O Colosso segurou o teto da mina por três dias. Ele nunca largou nada.',
  },
  {
    id: 'c5_colosso', cap: 5, tipo: 'principal', nome: 'Deixa que eu aguento', de: 'ferreiro', nivel: 28, peso: 1.3, ouro: 1500, requer: ['c5_heranca', 'c5_mina'], minimo: 26,
    item: { slot: 'arma', base: 'martelo', raridade: 4, nome: 'Martelo do Brás', poder: 'explosao' },
    abre: `
ferreiro: Eu ia com você. Mas alguém tem que ficar fazendo os dentes da chave. Eu descobri a fechadura, está na pedra do poço desde sempre.
ferreiro: Mostra o martelo pra ele. E diz... diz que a filha da filha da filha da filha dele aprendeu.
`,
    etapas: [
      { t: 'chefe', alvo: 'colosso', chama: 'Brás', o: 'Enfrente o Colosso de Brasa e chame-o pelo nome', resposta: 'Brás. Brás... Pode soltar? ...Posso soltar?' },
      { t: 'falar', com: 'bras', o: 'Fale com Brás', d: `
bras: Soltei.
bras: ...Nada caiu.
eu: A gente segurou.
bras: Cem anos com medo de abrir a mão. E era só alguém dizer que segurava.
bras: Esse martelo. Tem mão nova nele. Mão boa. De quem?
eu: Da filha da filha da filha da filha da sua filha. Ela terminou a chave.
: O homem mais forte que você já viu cobre o rosto. Do meio dos dedos pinga uma coisa que não é ferro.
bras: Ele me pediu: "Brás, tranca por fora. Se eu bater, não abre." E eu tranquei. Ele nunca bateu.
> Como ele se chamava? | bras=perguntou
  bras: Eu procuro essa palavra todo dia. É curta. Fica aqui, ó, atrás do dente. Quando eu te olho, ela quase vem.
> Você fez o que ele pediu.
  bras: Fiz. E ia fazer a chave. As duas coisas. A gente pode fazer as duas coisas, não pode?
bras: Só falta a Aurora. Cuidado com ela, guri. Ela nunca aprendeu a voltar atrás.
` },
      acender('Brás', `
: Cinco. A mesa está quase quente.
: De dentro do poço, alguém cantarola a cantiga da Rosa do Mato. Desafinada. Aprendendo.
`),
      { t: 'falar', com: 'ferreiro', o: 'Entregue o recado à Dona Brasa', d: `
ferreiro: Ele chorou?
eu: Chorou.
ferreiro: Bom. Bom. Nessa família ninguém chora, estava acumulado.
: Ela põe na sua mão uma chave de ferro preto. Desta vez, com dentes.
ferreiro: Abre por fora e abre por dentro. Fiz questão.
` },
    ],
    fim: 'Você tem a chave do poço. Falta a última: Aurora, no Pico do Dragão.',
  },

  // ================================================================ capitulo 6
  {
    id: 'c6_madrugada', cap: 6, tipo: 'principal', nome: 'Quarenta anos de madrugada', de: 'anselmo', nivel: 29, peso: 1.1, ouro: 760, requer: ['c5_colosso'], minimo: 27,
    abre: `
anselmo: Shhh. Já vai.
eu: O quê?
anselmo: O sol. Eu vim ver nascer daqui do pé do pico. Me disseram que é o melhor lugar do mundo. Faz quarenta anos.
eu: E nunca viu?
anselmo: Todo dia ela levanta voo antes. Abre as asas bem na frente. Fica lá, olhando pro leste, até clarear. Eu só vejo o contorno.
anselmo: No começo eu achava que ela tapava o sol. Agora eu acho que ela está conferindo.
anselmo: Ela deixa cair umas coisas lá de cima. Gelo escrito. Eu junto, mas os bichos tomaram o lugar. Quer ver?
`,
    etapas: [
      { t: 'luta', o: 'Tome de volta o acampamento do Anselmo', x: 34, z: -262, raio: 14, nivel: 30, ondas: [['lobo_neve*4'], ['golem*2', 'yeti'], ['yeti*2', 'golem!Avalanche']] },
      { t: 'mexer', o: 'Leia o gelo escrito', pontos: [{ x: 34, z: -262, r: 3, dica: 'Ler o gelo', peca: 'cristal_gelo' }], depois: `
: As letras foram riscadas com uma garra, com todo o cuidado de quem já teve uma mão pequena.
: "Irmã, hoje também nasceu. Amanhã eu olho de novo. Não me espera acordada."
: Tem centenas. Milhares. Todas dizem a mesma coisa. Todas começam com "Irmã".
` },
      { t: 'falar', com: 'anselmo', o: 'Volte ao Anselmo', d: `
anselmo: Ela escreve pra alguém. Todo dia. E joga na direção do sul.
eu: Da vila.
anselmo: Da vila. Quem é que está há cem anos esperando notícia na vila?
: Você sabe a resposta. Você só não sabe se ela sabe.
` },
    ],
    fim: 'O dragão escreve para a irmã, na vila. Fale com a Mestra Iara e com o Anselmo.',
  },
  {
    id: 'c6_caderno', cap: 6, tipo: 'ligada', nome: 'O caderno em branco', de: 'mestra', nivel: 30, peso: 1.1, ouro: 700, requer: ['c6_madrugada'],
    abre: `
eu: Iara, você tinha uma irmã?
mestra: Não. Por que a perg...
: Ela para. A mão dela, sozinha, faz uma trança no ar.
mestra: ...Por que eu sei fazer trança, {nome}? Eu nunca usei trança.
mestra: Me ajuda a trazer a tinta de volta. Os totens da cobra, aquelas pedras com olho, é por ali que ela bebe o que a gente esquece. Fecha três e traz pó de sombra. Vou ler esse caderno nem que seja com o dedo.
`,
    etapas: [
      { t: 'mexer', o: 'Feche os olhos de 3 totens da cobra', mostra: true, precisa: 3, pontos: [0, 1, 2, 3, 4, 5].map((i) => { const m = marco(`totem${i}`); return { x: m.x, z: m.z, r: 2.8, dica: 'Fechar os olhos do totem', fala: [': A pedra está quente. Quando os olhos apagam, você ouve cem vozes soltarem o ar.', ': Dentro do totem alguém diz, aliviado: "Margarida. É Margarida. Eu sabia que era flor."', ': O totem racha de cima a baixo. Por um segundo o vento cheira a pão.', ': Uma voz de homem: "a minha filha se chama Alice". Só isso. Duas vezes.', ': Os olhos demoram a fechar. Eles olham pra você como quem conhece.', ': Silêncio. Depois, muito longe, alguém ri de uma piada de cem anos atrás.'][i] }; }) },
      { t: 'falar', com: 'mestra', o: 'Leve 4 pós de sombra à Iara', leva: { po_sombra: 4 }, d: `
mestra: Lê comigo. Em voz alta. Se a gente disser junto, ela não consegue levar.
mestra: "Hoje a Aurora fez dezoito anos e já manda em todo mundo."
mestra: "A Aurora disse que vai na frente. A Aurora sempre vai na frente."
mestra: "A minha irmã..."
: A tinta corre pela página como água voltando pro rio. Ela lê a mesma linha dez, onze, doze vezes.
mestra: Aurora. A minha irmã se chama Aurora. Eu trançava o cabelo dela. Ela me fez ficar. Eu queria ir e ela disse "alguém tem que lembrar da gente, Iara".
mestra: E eu esqueci, {nome}. Era a única coisa que eu tinha que fazer.
> Você está lembrando agora. | iara2=agora
  mestra: ...É. Estou, não estou?
> Ela escreve pra você todo dia. | iara2=cartas
  mestra: Todo dia? Ela... todo dia?
` },
    ],
    fim: 'O Dragão de Gelo tem nome: Aurora, irmã da Iara.',
  },
  {
    id: 'c6_farois', cap: 6, tipo: 'ligada', nome: 'Quatro fogueiras', de: 'anselmo', nivel: 31, peso: 1.15, ouro: 800, requer: ['c6_madrugada'],
    abre: `
anselmo: No tempo da Noite Grande acendiam fogo em volta do pico, pra quem subia saber voltar. Quatro. Desde então, nada.
anselmo: Dragão sem fogueira não pousa, sabia? Fica rodando. Eu li num livro que eu mesmo escrevi.
anselmo: Acende as quatro. Se ela souber por onde se volta pra casa, talvez ela deixe você chegar perto.
`,
    etapas: [
      { t: 'mexer', o: 'Acenda as 4 fogueiras em volta do pico', pontos: FAROIS_PICO.map((p) => ({ ...p, r: 2.8, dica: 'Acender a fogueira' })), som: 'fogo' },
      { t: 'luta', o: 'O frio veio apagar o fogo. Defenda a última fogueira', x: FAROIS_PICO[3].x, z: FAROIS_PICO[3].z, raio: 15, nivel: 32, ondas: [['sem_nome*5'], ['sem_rosto*3', 'golem*2'], ['sem_nome*4', 'sem_rosto!A Que Apaga Velas']] },
      { t: 'falar', com: 'anselmo', o: 'Volte ao Anselmo', d: `
anselmo: Olha lá em cima. Ela parou de rodar.
anselmo: Quarenta anos, e eu nunca tinha visto ela parada. É menor do que eu pensava.
eu: Você devia ter visto o seu nascer do sol, Anselmo.
anselmo: Eu vi, sim. Todo dia. Só que com asa.
` },
    ],
    fim: 'O dragão sabe por onde se volta para casa.',
  },
  {
    id: 'c6_dragao', cap: 6, tipo: 'principal', nome: 'A primeira a ver o sol', de: 'mestra', nivel: 32, peso: 1.35, ouro: 2200, requer: ['c6_caderno', 'c6_farois'], minimo: 30,
    item: { slot: 'costas', base: 'asas', raridade: 4, nome: 'Asas da Aurora', poder: 'eco' },
    abre: `
mestra: É o último nó. Quando você trouxer a brasa dela, a corda solta.
mestra: Eu não posso ir. Se eu sair daqui, não fica ninguém que sabe os nomes. Ela me deixou esse serviço, e desta vez eu vou fazer direito.
mestra: Mas fala uma coisa pra minha irmã. Fala que eu esperei acordada.
`,
    etapas: [
      { t: 'chefe', alvo: 'dragao', chama: 'Aurora', o: 'Enfrente o Dragão de Gelo e chame-o pelo nome', resposta: 'Essa voz não é a da Iara. Mas o nome... o nome é meu.' },
      { t: 'falar', com: 'aurora', o: 'Fale com Aurora', d: `
aurora: Hoje também nasceu?
eu: Ainda não. Está demorando.
aurora: Então é hoje.
aurora: Eu jurei trazer o sol de volta. Todo dia eu subia pra ter certeza. Eu não lembrava mais por quê. Só sabia que, se eu dormisse uma vez, ele podia não vir.
eu: A Iara mandou dizer que esperou acordada.
: O queixo erguido da estátua. Ele treme.
aurora: Que teimosa. Eu disse pra ela não me esperar.
aurora: Ela ainda faz trança torta?
> A mais torta do mundo. | aurora=riso
  aurora: Ha! Eu sabia. Cem anos e não aprendeu.
> Ela tinha esquecido você. Ela se odeia por isso. | aurora=verdade
  aurora: Então diz que eu também esqueci. Que escrevi "Irmã" cem anos porque o nome não vinha. Estamos quites.
aurora: Escuta bem, que a gente não tem tempo. Nós seis fizemos os nós. Mas nó precisa de alguém segurando a outra ponta, por dentro. Ele se ofereceu. Era o melhor de nós, e ela comeu tudo dele: nome, rosto, até o buraco que ele deixou.
aurora: Quando você descer, não bate primeiro. Escuta. A gente nunca escutou.
aurora: Olha o leste, guri. Olha comigo.
: Vocês olham. O céu clareia um dedo. Dois.
: E para.
` },
      acender('Aurora', `
: Seis chamas.
: O sol, que estava saindo, volta.
: Não tem barulho. É isso que dá medo. A noite só fecha, devagar, como uma mão.
: E do fundo do poço, uma corda arrebenta.
`),
    ],
    fim: 'Começou a Noite Grande.',
  },

  // ================================================================ final
  {
    id: 'c7_tuca', cap: 7, tipo: 'principal', nome: 'Quem é Tuca?', de: 'mestra', nivel: 33, peso: 1.0, ouro: 600, requer: ['c6_dragao'],
    abre: `
mestra: {nome}. Você eu ainda sei. Fala comigo. Fala qualquer coisa.
eu: Cadê a Tuca? Ela estava aqui do lado, desenhando.
mestra: Quem?
eu: A Tuca. A menina. O caderno.
mestra: {nome}... não tem criança nesta vila. Nunca teve.
: No chão, ao lado da mesa, tem um giz amarelo. Ainda está quente da mão dela.
mestra: Eu não... eu não estou achando o nome dos outros. Eu olho pra eles e é um buraco. Me ajuda. Diz quem eles são. Diz pra eles.
`,
    etapas: [
      { t: 'falar', com: 'alquimista', o: 'Devolva o nome ao alquimista', d: `
alquimista: Boa noite. Desculpa, a loja está... é uma loja? O que eu faço aqui?
> Você é o Seu Benedito, padeiro. !
  alquimista: Padeiro? Não... eu não tenho cheiro de pão. Tenho cheiro de verde.
> Você é o Seu Bento. Alquimista. Bisneto do Bentinho.
  alquimista: Bento... que chora quando passarinho morre. Sou eu. Sou eu, sim. O frasco verde! Não encosta no frasco verde!
> Você é o Seu Brás. !
  alquimista: Esse nome é grande demais pra mim, eu acho. Serve em alguém mais forte.
` },
      { t: 'falar', com: 'mercador', o: 'Devolva o nome ao mercador', d: `
mercador: Você me pediu pra... não, eu pedi. Eu pedi pra alguém me chamar de alguma coisa. Era você?
> Zeca da Carroça. !
  mercador: Quase! Quase! Está quente, eu senti!
> João Fiado. !
  mercador: Bonito, mas não vira a cabeça quando fala.
> Zé do Saco. Sete pães por dia, por conta da casa.
  mercador: ZÉ! DO! SACO! Eu ia chegar lá! ...Obrigado. Você lembrou de me chamar.
` },
      { t: 'falar', com: 'ferreiro', o: 'Devolva o nome à ferreira', d: `
ferreiro: Não chega perto. Eu tenho um martelo e não sei de quem ele é.
> É seu, Dona Brasa. Era do Brás. A sua mão encaixa.
  ferreiro: ...Encaixa. Encaixa mesmo.
  ferreiro: Me devolveram pra mim mesma com um martelo. Está aí uma coisa que eu ia gostar de contar pro velho.
> É da Dona Lava. !
  ferreiro: Isso é nome de tinturaria.
> É do Damião. !
  ferreiro: Damião tinha uma espada. Isso eu sei. Engraçado, ele eu sei.
` },
      { t: 'falar', com: 'treinador', o: 'Devolva o nome ao treinador', d: `
treinador: Ada. Miro. Jonas. Ada. Miro. Jonas.
eu: Capitão?
treinador: Eu sei os três. Não sei o meu. Não faz mal. Os três eu sei.
> Capitão Tonho. Eles mandaram você correr, e você correu pra chamar ajuda.
  treinador: ...Tonho. Presente.
  treinador: Trinta anos depois, mas a ajuda chegou. Reúne a tropa, recruta.
> Capitão Jonas. !
  treinador: Jonas é o do bilhete. Não me dá o nome dele. Esse é dele.
` },
      { t: 'mexer', o: 'Procure o desenho da Tuca, perto da mesa', pontos: [{ x: -10.2, z: -24.6, r: 2.6, dica: 'Pegar o desenho', peca: 'pagina' }], depois: `
: É o desenho que ela fez de você com o Nino. Só que agora você está de mãos dadas com um buraco no papel.
: "Se um dia alguém apagar, você faz outro, tá? Promete."
: Você pega o giz amarelo. Desenha mal. Duas tranças, sardas, um sorriso grande demais. Escreve embaixo, bem forte: TUCA.
: O giz quebra. O desenho fica.
` },
      { t: 'falar', com: 'mestra', o: 'Mostre o desenho à Iara', d: `
mestra: Que menina feia.
eu: Eu desenho mal.
mestra: ...Tem sarda. Ela tem sarda, e fica contando cadeira com o dedo.
mestra: Tuca. Ela está lá embaixo, {nome}. Ela está lá embaixo com aquela coisa.
: Do lado de fora da vila, o escuro começa a ter passos.
` },
    ],
  },
  {
    id: 'c7_vila', cap: 7, tipo: 'principal', nome: 'A vila de pé', de: 'treinador', nivel: 34, peso: 1.35, ouro: 900, requer: ['c7_tuca'],
    abre: `
treinador: Eles vêm pela estrada do sul. Todo mundo que ela já comeu em cem anos.
treinador: Não são inimigos. Bate pra derrubar, não bate com raiva. Cada um que cai solta um nome.
ferreiro: A chave está pronta, a forja está acesa e eu estou de mau humor. Pode mandar.
mercador: Eu trouxe pão! ...Eu não sabia o que trazer!
alquimista: Eu trouxe o frasco verde.
treinador: ...Deus nos ajude. Vai, {nome}. Segura o portão.
`,
    etapas: [
      { t: 'luta', o: 'Defenda o portão sul da vila', x: 2, z: 54, raio: 18, nivel: 34, ondas: [['sem_nome*6'], ['sem_nome*4', 'sem_rosto*3'], ['cao_brasa*3', 'sem_rosto*3', 'sem_nome*2'], ['sem_nome*4', 'sem_nome!O Primeiro Esquecido', 'sem_rosto!A Mãe do Prato a Mais']], vozes: ['Teresa! Era Teresa!', 'Meu nome é Ciro.', 'Alguém avisa a Alice que o pai lembrou.', 'Obrigado. Obrigado. Obrigado.', 'Eu tinha uma rua com o meu nome!', 'Dalva. Prazer. Dalva.'] },
      { t: 'falar', com: 'mestra', o: 'Fale com a Iara no meio da vila', d: `
mestra: Recuaram. Ela chamou de volta. Está juntando força lá embaixo.
mestra: As seis velas estão acesas, mas nenhuma cadeira está cheia. Acho que é isso que falta. A gente nunca sentou.
mestra: Senta naquela mesa, {nome}. Na escura.
` },
    ],
  },
  {
    id: 'c7_cadeira', cap: 7, tipo: 'principal', nome: 'A sétima cadeira', de: 'mestra', nivel: 35, peso: 0.8, ouro: 500, requer: ['c7_vila'],
    abre: `
mestra: Eu fico aqui, falando os nomes. Todos. Enquanto eu tiver voz, ela não leva mais ninguém.
mestra: Juca Fartura. Damião. Rosa do Mato. Nino. Brás. Aurora. Tuca. {nome}.
mestra: Vai. Senta.
`,
    etapas: [
      { t: 'mexer', o: 'Sente na sétima cadeira', pontos: [{ x: MESA.x, z: MESA.z + 2.6, r: 3.6, dica: 'Sentar na sétima cadeira' }], senta: true, depois: `
: A cadeira escura é a única que serve em você como se já conhecesse suas costas.
: Uma por uma, as outras rangem.
juca: Chegou! Eu falei que chegava! Guardei a raspa da panela!
damiao: Cinco, seis... sete. Sete. Está todo mundo.
rosa: Olha esse cabelo. Continua igual.
nino: Eu contei até cem. Eu contei até cem um montão de vezes. Você falou que quando acabasse já ia ser dia.
bras: Não lembra, Nino. Calma.
aurora: Então a gente lembra junto. É pra isso que a gente serve.
eu: Eu sou...
aurora: Você desceu. Alguém tinha que segurar a corda por dentro, e você disse "deixa, eu nado bem". Mentira. Você nunca soube nadar.
damiao: Ela comeu teu nome. Teu rosto. A gente ficou com seis e uma falta.
rosa: Só que você não soltou. Cem anos no escuro, sem saber quem era, sem saber por que segurava. E não soltou.
juca: Até ela cansar e te cuspir.
bras: Desculpa eu ter trancado.
> Eu pedi pra trancar.
  bras: Pediu. Mas eu devia ter feito a chave antes.
> Eu bati na porta alguma vez?
  bras: Nenhuma. Eu fiquei escutando. Nenhuma.
aurora: O nome que você usa agora, {nome}. Não é o que a gente te conhecia. Esse você escolheu. Lembra de onde?
: No escuro, uma voz perguntou o seu nome. Você respondeu.
eu: Foi ela que perguntou.
aurora: Foi. Então ela sabe. É por ele que ela vai te puxar.
nino: Mas a gente também sabe agora! São sete contra uma!
` },
      { t: 'falar', com: 'mestra', o: 'Despeça-se da Iara', d: `
mestra: Eu ouvi vocês rindo. Eu ouvi minha irmã.
mestra: Era você. O tempo todo era você. Eu te recebi pingando do poço, e te mandei buscar erva.
eu: Foi um bom começo.
mestra: Você volta?
> Volto. Eu trouxe a chave. | volta=sim
  mestra: Então eu não vou esperar acordada. Vou deixar a sopa no fogo.
> Não sei. | volta=talvez
  mestra: Honesto. Vai assim mesmo, né? Vocês sempre foram assim.
mestra: Quando quiser, o poço está aberto. Leva poção, leva tudo. E {nome}...
mestra: Obrigada por segurar a corda.
` },
    ],
    fim: 'A chave abre o poço. Prepare-se antes de descer.',
  },
  {
    id: 'c7_fim', cap: 7, tipo: 'principal', nome: 'Como você se chama?', nivel: 35, peso: 2.2, ouro: 4000, requer: ['c7_cadeira'], auto: true, minimo: 33,
    etapas: [
      { t: 'mexer', o: 'Desça pelo poço, no centro da vila', pontos: [{ x: 0, z: 0, r: 2.8, dica: 'Destrancar e descer' }], desce: true, depois: `
: Fundo. Fundo. Fundo. Não tem água. Nunca teve.
: Sete cadeiras de pedra em volta de um lago preto. E em volta das cadeiras, em volta de tudo, a cobra.
: Cada escama tem um olho. Cada olho pertenceu a alguém. Um deles é seu.
voz: Que bom que você voltou, {nome}.
voz: Você ficou cem anos aqui e não me disse uma palavra. Eu perguntei todo dia. Eu só queria conversar.
eu: Cadê a Tuca?
voz: Ela me desenhou. Olha. É a primeira vez que alguém me desenha com cara de feliz.
voz: Eu ia devolver. Mas depois eu vou ficar aqui embaixo de novo, com o que sobra dos outros. Não, {nome}. Desta vez eu quero tudo.
` },
      { t: 'luta', o: "Enfrente M'Boitatá no fundo do poço", x: FUNDO.x, z: FUNDO.z - 8, raio: 40, nivel: 37, ondas: [['mboitata']], fundo: true },
      { t: 'falar', com: 'cobra', o: 'Escute', fundo: true, final: true, d: `
: A cobra encolhe. Volta por volta, os olhos dos outros se fecham e somem, e o que sobra no meio é pequeno. Muito menor do que devia.
cobra: Pode. Pode acabar.
cobra: Todo mundo que nasce, alguém olha e diz: você é fulano. Quando eu nasci não tinha ninguém. Só escuro. Eu esperei tanto que comecei a pegar o dos outros.
cobra: Nenhum serviu.
tuca: Ela não é má, {nome}. Ela só nunca ganhou um.
> Dar um nome a ela. | fim=nome ?escuta
  eu: Eu acordei no escuro e alguém me perguntou uma coisa. Agora é a minha vez.
  eu: Como você se chama?
  cobra: ...Eu não sei. Ninguém nunca me disse.
  eu: Então eu digo.
  @nome
  cobra: {cobra}.
  cobra: {cobra}. Que barulhinho bonito. É meu? É meu mesmo? Não preciso devolver?
  tuca: É seu! Eu vou escrever no desenho!
  : A luz que ela guardou por mil anos sai de uma vez. Não queima. É só dia. Muito dia guardado.
  : Milhares de nomes sobem pelo poço feito vaga-lumes, cada um sabendo o caminho de casa.
> Ficar e segurar a corda. Ela dorme, e o mundo segue. | fim=guarda
  eu: Eu já fiz isso uma vez. Eu sei como é.
  tuca: NÃO! Você prometeu!
  eu: Eu prometi que ia desenhar de novo se apagasse. Não apagou. Olha: agora todo mundo sabe meu nome.
  : Você senta na sétima cadeira e pega a corda. Só que desta vez ela não está sozinha na sua mão. Uma mão grande. Uma pequena. Seis, contando as suas.
  aurora: Turnos. Cada noite um segura. A gente devia ter pensado nisso cem anos atrás.
  juca: Eu fico com a noite de sexta!
  : A cobra fecha os olhos. Alguém começa a cantiga da Rosa do Mato. Ela dorme ouvindo.
> Tomar o fogo dela. Que ninguém mais tenha esse poder, só eu. | fim=fogo
  tuca: {nome}? {nome}, não olha assim.
  : Você enfia a mão no peito da cobra e puxa. É leve. É tão leve.
  cobra: Ah. Agora... eu vou poder descansar. Cuidado, {nome}. Dá fome.
  : O mundo inteiro brilha nos seus olhos. Você sabe o nome de tudo. De todos. Você sente cada um, como fruta madura no pé.
  : Você não vai pegar nenhum. Claro que não.
  : Não hoje.
> Ainda não sei. Preciso pensar. ~
` },
    ],
    // Cada final deixa uma lembranca diferente. 'minha' = a mesma arma que voce usa.
    itens: {
      nome: { slot: 'amuleto', base: 'amuleto', raridade: 4, nome: 'O Primeiro Nome', poder: 'eco', bonus: { vida: 15, xp: 15, regen: 0.8 } },
      guarda: { slot: 'costas', base: 'capa', raridade: 4, nome: 'Corda dos Sete', poder: 'gelo', bonus: { vida: 18, defesa: 14 } },
      fogo: { slot: 'arma', base: 'minha', raridade: 4, nome: 'Fome de Fogo', poder: 'explosao', bonus: { dano: 12, roubo: 4 } },
    },
  },
  {
    id: 'c7_dia', cap: 7, tipo: 'principal', nome: 'Bom dia', nivel: 36, peso: 1.0, ouro: 1500, requer: ['c7_fim'], auto: true,
    etapas: [
      { t: 'falar', com: 'tuca', o: 'Procure a Tuca na vila', d: `
tuca: Olha! Olha o céu! Está laranja! Eu não tenho giz laranja!
tuca: Eu desenhei a gente de novo. Contei com o dedo pra não errar. Sete.
[fim=nome] tuca: E aqui no cantinho é a {cobra}. Ela falou que quer aprender a ler.
[fim=guarda] tuca: E aqui embaixo é o poço, com vocês se revezando. De dia você sobe, né? Você prometeu que de dia você sobe.
[fim=fogo] tuca: Teu olho está diferente. Fica laranja quando você olha muito tempo pra alguém. ...Eu desenhei assim mesmo.
tuca: Vai falar com a Iara. Ela está chorando e rindo e não sabe qual dos dois.
` },
      { t: 'falar', com: 'mestra', o: 'Fale com a Iara', d: `
mestra: Achei um fio branco hoje. No cabelo. O primeiro em cem anos.
mestra: Eu vou envelhecer, {nome}. Que maravilha.
[fim=nome] mestra: Dar um nome pra ela. Tanta gente valente, tanta espada, e ninguém nunca tinha pensado em perguntar.
[fim=guarda] mestra: Hoje é a vez da Aurora na corda. Eu levei um banquinho e fiz trança nela a noite inteira. Torta.
[fim=fogo] mestra: Eu sei o que você carrega aí. Eu não vou contar pra ninguém. Mas eu vou ficar de olho, viu? Eu sou boa em lembrar, agora.
mestra: O fiado do Juca eu paguei. O Quim fechou a cova treze. A Nevinha está fazendo um cachecol pra você, e a Brasa já fez cópia da chave, que chave só com uma pessoa é perigoso.
mestra: Ah. E a gente achou seu nome. O antigo. Estava gravado embaixo do assento, da sétima cadeira, esse tempo todo.
> Não quero saber. O meu é {nome}. | antigo=nao
  mestra: Foi o que a Aurora disse que você ia dizer. Então a gente lixou.
> Me diz.
  : Ela se inclina e fala no seu ouvido. É curto. Serve direitinho. Você guarda ao lado do outro.
  eu: Dá pra ter dois?
  mestra: Quem segurou uma corda por cem anos pode ter quantos quiser.
mestra: Bom dia, {nome}.
eu: Bom dia, Iara.
` },
    ],
    fim: 'Fim. A mesa continua posta: ainda tem estranhos, tesouros e hordas esperando por você.',
  },
];
export { BONECOS };
