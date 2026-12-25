// Estranhos e doidos: historias curtas que nao tem nada a ver com a principal. So diversao, experiencia e premio esquisito.
import { marco } from './lugares.js';

const roca = marco('espantalho'), palco = marco('palco'), vid = marco('vidente');

export const ESTRANHOS = [
  // ---------------------------------------------------------------- Seu Nono e a galinha filosofa
  {
    id: 'e_nono1', arco: 'Seu Nonô e a galinha', nome: 'Clotilde pensa, logo foge', de: 'nono', nivel: 3, peso: 0.55, ouro: 60,
    abre: `
nono: ALTO LÁ! Você pisou no argumento dela!
eu: ...No quê?
nono: No argumento! A Clotilde estava ciscando uma tese! Olha ali: "o milho existe antes do bico?". Agora só dá pra ler "o milho existe".
nono: Clotilde é a maior filósofa viva. Eu sou só o secretário. E ela fugiu! Disse que a cerca é "uma construção social"!
nono: Traz ela de volta? Com respeito. Ela não gosta de ser pega sem debate.
`,
    etapas: [
      { t: 'pegar', bicho: 'galinha', n: 3, x: roca.x + 2, z: roca.z - 2, raio: 17, o: 'Pegue a Clotilde (ela escapa umas vezes)', gritos: ['Có! (tradução: "isto é coerção")', 'Có-có! ("refuto")', 'Cóóó. ("cedo, mas não concordo")'] },
      { t: 'falar', com: 'nono', o: 'Leve a Clotilde ao Seu Nonô', d: `
nono: Clotilde! Meu amor! O que ela falou no caminho?
eu: Có.
nono: "Có"! ...Ela não dizia isso desde a crise de abril. Você mexeu com ela.
: Quando Nonô vira de costas, a galinha olha bem no seu olho. E pisca. Um olho de cada vez.
` },
    ],
  },
  {
    id: 'e_nono2', arco: 'Seu Nonô e a galinha', nome: 'O paradoxo da raposa', de: 'nono', nivel: 6, peso: 0.6, ouro: 90, requer: ['e_nono1'],
    abre: `
nono: A Clotilde publicou! Riscou a obra completa no chão da roça! E sabe o que aconteceu? CRÍTICOS.
eu: Críticos?
nono: Lobos. Mas com opinião. Eles pisam em cima do texto e uivam. É o que a academia tem de pior.
nono: Afasta uns, por favor. A Clotilde não lida bem com revisão por pares.
`,
    etapas: [
      { t: 'luta', o: 'Defenda a obra completa da Clotilde', x: roca.x, z: roca.z, raio: 14, nivel: 6, ondas: [['lobo*3'], ['lobo*3', 'javali'], ['lobo*2', 'lobo!Parecerista Número 2']] },
      { t: 'falar', com: 'clotilde', o: 'Fale com a Clotilde', d: `
clotilde: Có.
eu: ...
clotilde: Tá bom, chega. O Nonô está longe?
eu: VOCÊ FALA?
clotilde: Baixo! Claro que eu falo. Todo mundo fala. Eu só não tenho nada pra dizer pro Nonô, ele se diverte tanto sozinho.
clotilde: Eu risco no chão procurando minhoca, criatura. Minhoca! Aí ele lê "tese". O que eu vou fazer, desmentir? Ele fez um chapeuzinho pra mim.
clotilde: Não conta pra ele. É sério. Eu gosto do chapéu.
` },
      { t: 'falar', com: 'nono', o: 'Volte ao Seu Nonô', d: `
nono: E aí? Ela disse alguma coisa?
> Disse "có".
  nono: Que clareza! Que síntese! Eu vou bordar isso.
> Disse que gosta do chapéu.
  nono: ...
  nono: Eu sabia. Eu sabia que ela gostava. Ela nunca fala dessas coisas.
  : Ele fica um tempo olhando pra roça. Assoa o nariz.
` },
    ],
    item: { slot: 'cabeca', base: 'bone', raridade: 3, nome: 'Chapeuzinho da Clotilde', bonus: { sorte: 14, xp: 6 } },
  },

  // ---------------------------------------------------------------- Dr. Pasqual, dentista de monstro
  {
    id: 'e_pasqual1', arco: 'Dr. Pasqual', nome: 'Abre bem a boquinha', de: 'pasqual', nivel: 5, peso: 0.55, ouro: 80,
    abre: `
pasqual: Paciente? Não? Ah, melhor ainda: assistente!
pasqual: Pasqual, dentista de monstro. Formado por correspondência. O diploma veio mastigado, achei bom sinal.
pasqual: Você já reparou que lobo é bravo? É cárie, minha gente! Noventa por cento da maldade no mundo é siso!
pasqual: Preciso de amostras. Consegue uns lobos e javalis pra mim? Eles não vêm com hora marcada.
`,
    etapas: [
      { t: 'matar', alvo: ['lobo', 'javali'], n: 8, o: 'Convença 8 lobos ou javalis a colaborar com a ciência' },
      { t: 'falar', com: 'pasqual', o: 'Leve 5 presas ao Dr. Pasqual', leva: { presa: 5 }, d: `
pasqual: Que lindeza! Olha esse canino! Olha o tártaro! Isso é tártaro de lobo rico!
pasqual: Agora a fase dois: anestesia. Você já deu injeção num urso?
eu: Não.
pasqual: Nem eu! Volta quando estiver mais forte.
` },
    ],
  },
  {
    id: 'e_pasqual2', arco: 'Dr. Pasqual', nome: 'O maior siso do mundo', de: 'pasqual', nivel: 9, peso: 0.7, ouro: 160, requer: ['e_pasqual1'],
    abre: `
pasqual: Assistente! Emergência! Tem um urso no morro atrás daqui com um siso INCLUSO! Ele já derrubou onze árvores!
eu: Isso não é dor de dente, é um urso.
pasqual: É um urso com dor de dente! Ele se chama Genival. Segura ele pra mim. Segura com carinho. Segura com muita força.
`,
    etapas: [
      { t: 'luta', o: 'Segure o Genival para a consulta', x: 92, z: 34, raio: 13, nivel: 10, ondas: [['urso!Genival']] },
      { t: 'falar', com: 'pasqual', o: 'Volte ao Dr. Pasqual', d: `
pasqual: SAIU! Inteirinho! Olha o tamanho disso, dá pra fazer uma canoa!
eu: E o Genival?
pasqual: Dormindo. Acordou, comeu mel, me lambeu. Na cara. Chorei. Vou emoldurar o jaleco.
pasqual: Sabe, {nome}, ninguém acreditava em mim. Meu pai queria que eu fosse caçador. Mas eu olhava o bicho e só pensava: coitado, ninguém nunca perguntou se dói.
: Por um segundo ele parece o homem mais são que você conheceu hoje.
pasqual: Enfim! Toma um dente!
` },
    ],
    item: { slot: 'arma', base: 'clava', raridade: 3, nome: 'Siso do Genival', bonus: { vida: 8, forca: 8 } },
  },

  // ---------------------------------------------------------------- Duda Relampago
  {
    id: 'e_duda1', arco: 'Duda Relâmpago', nome: 'Entrega expressa', de: 'duda', nivel: 3, peso: 0.45, ouro: 50,
    abre: `
duda: Não encosta que eu estou no meio de um recorde.
eu: Você está parada.
duda: Recorde de ficar parada. Onze segundos. Pronto, acabou, foi horrível.
duda: Duda Relâmpago. A carteira mais rápida do mundo. Já entreguei convite de casamento antes do pedido. Deu briga.
duda: Duvido que você acompanhe. Passa pelos anéis antes do tempo acabar.
`,
    etapas: [
      { t: 'corrida', o: 'Passe por todos os anéis antes do tempo', tempo: 48, pontos: [[14, 72], [34, 86], [54, 74], [70, 54], [60, 34], [44, 46], [24, 58]] },
      { t: 'falar', com: 'duda', o: 'Fale com a Duda', d: `
duda: Hm. Nada mal pra quem corre com os braços assim.
eu: Assim como?
duda: Assim. Como se tivesse pedindo desculpa pro vento. Volta outro dia.
` },
    ],
  },
  {
    id: 'e_duda2', arco: 'Duda Relâmpago', nome: 'A rota da montanha', de: 'duda', nivel: 12, peso: 0.55, ouro: 180, requer: ['e_duda1'],
    abre: `
duda: Tenho uma confissão. Sabe por que eu corro?
eu: Porque é a mais rápida do mundo?
duda: Porque eu esqueci uma carta. Faz seis anos. Caiu atrás do armário. Achei ano passado. Era "volta logo", de uma mãe pra um filho.
duda: Entreguei. Ele já tinha voltado. Tinham rido disso. Mas EU não durmo. Então eu corro. Nunca mais atraso nada.
duda: Essa rota sobe pra neve. Bora.
`,
    etapas: [
      { t: 'corrida', o: 'Complete a rota da montanha', tempo: 62, pontos: [[24, -72], [34, -96], [42, -124], [30, -146], [2, -160], [-26, -168], [-14, -138], [4, -112], [16, -84]] },
      { t: 'falar', com: 'duda', o: 'Volte à Duda, na estrada do sul', d: `
duda: Você chegou antes. ANTES.
duda: Sabe o que é estranho? Eu não fiquei com raiva. Fiquei... aliviada. Se tem dois rápidos, um pode tomar um café.
duda: Toma. Eram as minhas de reserva.
` },
    ],
    item: { slot: 'pes', base: 'tenis', raridade: 4, nome: 'Tênis da Duda', poder: 'eco' },
  },

  // ---------------------------------------------------------------- Tobias e Tobias
  {
    id: 'e_tobias1', arco: 'Tobias e Tobias', nome: 'Qual Tobias?', de: 'tobias', nivel: 8, peso: 0.6, ouro: 130,
    abre: `
tobias: Graças a deus! Uma testemunha! Diz pra ele que EU sou o Tobias!
tobias2: Que cara de pau! EU sou o Tobias! Ele apareceu ontem no espelho da água!
tobias: Eu tenho a cicatriz do fogão!
tobias2: EU tenho a cicatriz do fogão! Igualzinha! Olha!
: Igualzinha.
eu: Façam uma pergunta que só o Tobias saiba.
tobias: Do que a gente tem medo?
tobias2: De slime.
tobias: ...Droga. Essa era boa.
eu: Os dois se afastem. Vou perguntar pra quem mora por aqui.
`,
    etapas: [
      { t: 'matar', alvo: ['slime', 'slime_gelo', 'slime_magma'], n: 6, o: 'Derrote 6 slimes e veja como os Tobias reagem' },
      { t: 'falar', com: 'tobias', o: 'Volte aos Tobias e decida', d: `
eu: Matei seis slimes no caminho.
tobias: Que horror! Digo, que bom! Eu odeio slime!
tobias2: Eles sofreram? ...Digo. Bem feito.
: Uma gota verde escorre da orelha do segundo Tobias. Ele limpa rápido.
: Uma gota verde escorre da orelha do primeiro Tobias. Ele também.
eu: Vocês DOIS são slimes.
tobias: ...
tobias2: ...
tobias: A gente se enganou?!
tobias2: Eu achava que VOCÊ era o de verdade!
tobias: Eu estava com tanta inveja de você!
> Então cadê o Tobias de verdade?
  tobias2: Amarrado numa árvore. Com carinho! A gente deu travesseiro!
tobias: Fica perto da estátua dos guris. Eu vou com você. Ele fica aqui, pensando no que fez. No que fizemos. É confuso.
` },
    ],
  },
  {
    id: 'e_tobias2', arco: 'Tobias e Tobias', nome: 'O Tobias que sobrou', de: 'tobias', nivel: 10, peso: 0.6, ouro: 160, requer: ['e_tobias1'],
    abre: `
tobias: Olha, eu preciso te contar uma coisa antes de a gente soltar ele.
tobias: A vida do Tobias é muito boa. Tem café. Tem rede. Tem uma vizinha que dá tchau. Ser slime é só... poça.
tobias: Vamos logo antes que eu mude de ideia.
`,
    etapas: [
      { t: 'luta', o: 'Bandidos acharam o Tobias amarrado. Salve-o', x: 134, z: -58, raio: 12, nivel: 10, ondas: [['bandido*3'], ['bandido*2', 'bandido!Nó-Cego']], sobra: { dica: 'Desamarrar o Tobias', fala: `
: O Tobias de verdade está dormindo. Num travesseiro muito bom.
: "Já acabou? Que pena. Fazia anos que eu não descansava. Eles até lavaram minha louça."` } },
      { t: 'falar', com: 'tobias', o: 'Conte ao Tobias falso', d: `
tobias: Ele está bravo?
> Ele convidou vocês pra morar lá. Três é bom pra truco.
  tobias: Pra... truco? Com a gente?
  : Ele derrete um pouquinho de emoção. Literalmente. Você pisa em volta.
> Ele pediu pra você ficar com o emprego e deixar ele com a rede.
  tobias: Eu ACEITO. Eu amo aquele emprego. Tem um carimbo!
tobias: Obrigado, {nome}. Pela primeira vez eu sei quem eu sou. Sou o Tobias. Também.
` },
    ],
    item: { slot: 'anel', base: 'anel', raridade: 3, nome: 'Anel dos Três Tobias', bonus: { dano: 7, vida: 7, sorte: 10 } },
  },

  // ---------------------------------------------------------------- Dona Zulmira
  {
    id: 'e_zulmira1', arco: 'Dona Zulmira', nome: 'Eu já sabia', de: 'zulmira', nivel: 6, peso: 0.55, ouro: 90,
    abre: `
zulmira: Entre, viajante. Eu vejo... eu vejo... que você nasceu.
eu: Impressionante.
zulmira: Vejo que você já matou {abates} criaturas. Vejo que você já caiu {mortes} vezes. Vejo que hoje você entrou numa tenda.
eu: Você só vê o passado.
zulmira: EU SEI! É horrível! Todo mundo quer saber amanhã, e eu só pego ontem! Uma vez previ um incêndio. Eu estava dentro dele.
zulmira: É a bola. Está suja. Bola de cristal se limpa com teia de aranha e sangue frio. Aranha tem as duas coisas.
`,
    etapas: [
      { t: 'matar', alvo: ['aranha', 'bandido', 'goblin', 'lobo'], n: 8, o: 'Derrote 8 criaturas da floresta para limpar o destino' },
      { t: 'falar', com: 'zulmira', o: 'Leve 2 sedas de aranha à Zulmira', leva: { seda: 2 }, d: `
zulmira: Silêncio! Está funcionando! Eu vejo o FUTURO!
zulmira: Eu vejo você... saindo desta tenda!
: Você não se mexe, de propósito.
zulmira: Eu vejo você sendo uma pessoa muito teimosa.
zulmira: ...Espera. Tem outra coisa. Uma mesa. Sete cadeiras. Que coisa esquisita, a sétima está...
: Ela tampa a bola com o xale e não fala mais nisso.
` },
    ],
  },
  {
    id: 'e_zulmira2', arco: 'Dona Zulmira', nome: 'A profecia atrasada', de: 'zulmira', nivel: 13, peso: 0.65, ouro: 220, requer: ['e_zulmira1'],
    abre: `
zulmira: ESTE AQUI É DO FUTURO MESMO! Olha: "ao meio-dia, a Tenda da Zulmira será atacada por três ondas de coisas feias".
eu: Que horas são?
zulmira: Meio-dia e dois.
`,
    etapas: [
      { t: 'luta', o: 'Defenda a tenda, com dois minutos de atraso', x: vid.x + 3, z: vid.z + 3, raio: 14, nivel: 13, ondas: [['aranha*3', 'bandido*2'], ['urso*2', 'goblin_arqueiro*2'], ['urso', 'bandido*2', 'aranha!Coisa Mais Feia']] },
      { t: 'falar', com: 'zulmira', o: 'Fale com a Zulmira', d: `
zulmira: Acertei! ACERTEI! Três ondas! De coisas feias! Alguém anota!
zulmira: Trinta e sete anos de carreira, e a minha primeira previsão certa foi sobre eu mesma apanhando.
eu: Você previu dois minutos depois.
zulmira: Detalhe técnico. Toma, viajante. Eu já sabia que ia te dar isto. Vi hoje de tarde.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 4, nome: 'Bola de Cristal de Bolso', poder: 'cadeia' },
  },

  // ---------------------------------------------------------------- Conde Valdomiro
  {
    id: 'e_conde1', arco: 'Conde Valdomiro', nome: 'Vampiro tem medo de quê?', de: 'conde', nivel: 12, peso: 0.6, ouro: 190,
    abre: `
conde: Boa noite, mortal. Eu sou o CONDE VALDOMIRO. Trema.
eu: É de dia.
conde: Sim. Eu sei. É que... de noite é escuro.
conde: Não ri. Seiscentos anos disso. Meu pai transformava gente em morcego e eu dormia com a vela acesa. Ele nunca falou nada. Mas suspirava.
conde: Tem uma coisa no mato, perto do lago, que estala de noite. TODA noite. Descobre o que é? Eu vou logo atrás de você. Bem atrás. Aqui.
`,
    etapas: [
      { t: 'mexer', o: 'Investigue os estalos perto do lago', pontos: [{ x: 129, z: 61, r: 3, dica: 'Olhar atrás da moita' }], depois: `
: Atrás da moita tem um morcego. Pequeno. Mastigando castanha.
: Estala. Ele olha pra você. Estala de novo.
` },
      { t: 'luta', o: 'E tem mais alguém atrás da moita', x: 129, z: 61, raio: 12, nivel: 12, ondas: [['aranha*4'], ['urso', 'aranha*2']] },
      { t: 'falar', com: 'conde', o: 'Conte ao Conde', d: `
eu: Era um morcego comendo castanha.
conde: Um morcego. Eu fugi seis séculos de um MORCEGO. Eu VIRO morcego!
conde: ...Ele parecia bem?
eu: Parecia sozinho.
conde: Ah.
: Ele olha pro mato. Arruma a capa. Dá um passo. Volta. Dá dois.
` },
    ],
  },
  {
    id: 'e_conde2', arco: 'Conde Valdomiro', nome: 'Uma vela para o Conde', de: 'conde', nivel: 16, peso: 0.7, ouro: 280, requer: ['e_conde1'],
    abre: `
conde: {nome}! O morcego se chama Paçoca. Ele mora no meu chapéu agora.
conde: Decidimos passar uma noite no escuro. Os dois. Sem vela. Bom, com UMA vela. Eu queria uma cera boa, da marca "abelha".
eu: Mel.
conde: Mel. E alguém pra espantar o que aparecer. Por favor. Eu sou um predador noturno muito nervoso.
`,
    etapas: [
      { t: 'luta', o: 'Espante o que apareceu na noite do Conde', x: 136, z: 54, raio: 13, nivel: 16, ondas: [['ent*2', 'aranha*2'], ['sem_nome*3', 'urso'], ['sem_nome*2', 'sem_nome!O Estalo de Verdade']] },
      { t: 'falar', com: 'conde', o: 'Leve 2 potes de mel ao Conde', leva: { mel: 2 }, d: `
conde: A noite inteira. Eu fiquei a noite INTEIRA. O Paçoca dormiu na minha mão.
conde: Sabe o que eu descobri? O escuro não faz nada. Ele só está ali. Igual eu. Um senhor de capa parado no escuro.
conde: Será que o escuro também tem medo de mim?
conde: Fica com isto. Era do meu pai. Ele ia suspirar, mas de outro jeito.
` },
    ],
    item: { slot: 'costas', base: 'capa', raridade: 4, nome: 'Capa do Conde Valdomiro', bonus: { roubo: 3 }, poder: 'gelo' },
  },

  // ---------------------------------------------------------------- Prof. Aristides
  {
    id: 'e_aristides1', arco: 'Prof. Aristides', nome: 'O mundo tem parede', de: 'aristides', nivel: 10, peso: 0.65, ouro: 170,
    abre: `
aristides: Você! Você tem cara de quem anda! Já foi até o FIM?
eu: O fim de quê?
aristides: Do MUNDO! Ele acaba! Trezentos e noventa e oito passos do poço! Eu bati a testa! Olha o galo!
aristides: Me chamam de louco. Eu digo: vai lá e anda pro sul. Você anda, anda, e uma hora você anda E NÃO ANDA.
aristides: Vai nas bordas sul e leste. Encosta a mão. E me diz se eu sou louco.
`,
    etapas: [
      { t: 'ir', x: 40, z: 396, raio: 9, o: 'Vá até o fim do mundo, ao sul', depois: `
: Você anda. As pernas mexem. O chão não passa.
: Tem mais montanha na sua frente. Parece pintada.
: Você empurra. O ar empurra de volta, educado.
` },
      { t: 'ir', x: 396, z: 60, raio: 9, o: 'Vá até o fim do mundo, ao leste', depois: `
: Aqui também. Alguém já esteve aqui antes: tem uma marca de testa no ar, na altura de um metro e setenta.
` },
      { t: 'falar', com: 'aristides', o: 'Conte ao professor', d: `
eu: Tem uma parede.
aristides: ...
aristides: Tem?
aristides: Você também viu? Não está dizendo só pra eu parar de falar?
: Os olhos dele se enchem d'água. Trinta anos é muito tempo pra ter razão em silêncio.
aristides: Então a próxima pergunta é óbvia. QUEM FEZ A PAREDE?
` },
    ],
  },
  {
    id: 'e_aristides2', arco: 'Prof. Aristides', nome: 'Alguém está olhando', de: 'aristides', nivel: 18, peso: 0.75, ouro: 320, requer: ['e_aristides1'],
    abre: `
aristides: Senta. Fala baixo. Eu descobri.
aristides: Repara: por que você nunca vê suas próprias costas, mas eu VEJO que tem uma coisa flutuando atrás de você? Sempre. A uns oito metros. Um pouquinho pra cima.
eu: Que coisa?
aristides: Um OLHO. Não olha! Ele gira quando você gira! Ele chega mais perto quando chove!
aristides: Alguém está te usando, {nome}. Alguém te faz andar. Quando essa pessoa vai jantar, você CONGELA. Eu já vi. Ficou quarenta minutos ali, em pé, só respirando.
aristides: Vamos fazer contato. Dá um tchau pra ela. Aqui no meu círculo.
`,
    etapas: [
      { t: 'emote', e: 'acenar', x: 44, z: 142, raio: 9, o: 'Acene para quem está olhando (gesto Acenar)', depois: `
: Você acena pra cima e pra trás. Pra ninguém.
: E, de algum jeito, tem certeza de que alguém viu.
` },
      { t: 'luta', o: 'O professor chamou atenção demais', x: 44, z: 142, raio: 13, nivel: 18, ondas: [['ent*2', 'urso*2'], ['urso*2', 'ent!Argumento Contrário']] },
      { t: 'falar', com: 'aristides', o: 'Fale com o professor', d: `
aristides: E então? A pessoa respondeu?
> Acho que ela sorriu.
  aristides: SORRIU! Então é do bem! Oi, pessoa! Obrigado pela parte da árvore! Ficou bonita!
> Acho que ela só quer a recompensa.
  aristides: Ah. Justo. Eu também ia querer. Toma, pessoa. É pra você, viu? Não é pra {nome}.
aristides: Se um dia você for embora, pessoa... salva antes, tá? Eu não sei o que isso quer dizer. Só me veio.
` },
    ],
    item: { slot: 'mao2', base: 'livro', raridade: 4, nome: 'O Mundo Tem Parede, vol. 1', poder: 'eco' },
  },

  // ---------------------------------------------------------------- Grubnaldo
  {
    id: 'e_grub1', arco: 'Grubnaldo', nome: 'Sofrência verde', de: 'grubnaldo', nivel: 8, peso: 0.6, ouro: 130,
    abre: `
grubnaldo: Um, dois, um, dois, testando. ♪ Você roubou meu coraçãããão... e a minha pedra de estimação ♪
eu: Você é goblin.
grubnaldo: Goblin SERTANEJO! Grubnaldo, sem dupla. O Grubnelson me largou. Foi pro pagode.
grubnaldo: Hoje era a estreia. Vendi trinta ingressos. Vieram três pessoas. Você e duas moitas.
grubnaldo: Dança na frente do palco? Se tiver um dançando os outros chegam!
`,
    etapas: [
      { t: 'emote', e: 'dancar', x: palco.x + 1, z: palco.z + 5, raio: 7, dura: 6, o: 'Dance na frente do palco (gesto Dançar, 6 segundos)', depois: `
: Você dança. Mal. Com convicção.
: Aos poucos, umas cabecinhas verdes aparecem no mato. Uma delas está chorando. A outra está segurando uma tocha acesa, balançando.
` },
      { t: 'luta', o: 'Chegaram os críticos musicais', x: palco.x + 1, z: palco.z + 6, raio: 14, nivel: 9, ondas: [['bandido*3'], ['bandido*2', 'bandido!Dó Menor']] },
      { t: 'falar', com: 'grubnaldo', o: 'Fale com o Grubnaldo', d: `
grubnaldo: Você viu? Eles CANTARAM junto! No refrão da pedra!
grubnaldo: Minha mãe dizia: "Grubnaldo, goblin não canta, goblin morde". Hoje eu não mordi ninguém, mãe! Só um pouquinho o microfone!
` },
    ],
  },
  {
    id: 'e_grub2', arco: 'Grubnaldo', nome: 'Turnê de despedida (da floresta)', de: 'grubnaldo', nivel: 14, peso: 0.75, ouro: 260, requer: ['e_grub1'],
    abre: `
grubnaldo: Fechei contrato! Show na ARENA! Aquela do sino! Lotação garantida, porque o público não pode sair!
eu: Grubnaldo, o público de lá quer matar gente.
grubnaldo: Público exigente! É o que faz o artista crescer! Toca o sino e segura duas ondas enquanto eu aqueço a voz?
`,
    etapas: [
      { t: 'horda', n: 2, o: 'Toque o sino e vença 2 ondas na arena para abrir o show' },
      { t: 'falar', com: 'grubnaldo', o: 'Volte ao Grubnaldo', d: `
grubnaldo: Eu fui. Eu cantei. Eu cantei a nova, a "Fechadura Enferrujada do Meu Peito".
eu: E aí?
grubnaldo: Um esqueleto CHOROU, {nome}. Esqueleto não tem nem de onde tirar!
grubnaldo: E o Grubnelson estava lá. No fundo. Ele levantou o polegar. O pagode não deu certo.
grubnaldo: Vamos voltar. Grubnaldo e Grubnelson! Toma, este é o disco de ouro. É uma pedra pintada. É a de estimação.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 3, nome: 'Pedra de Estimação', bonus: { ouro: 22, velAtaque: 6 } },
  },

  // ---------------------------------------------------------------- Neide das Neves
  {
    id: 'e_neide1', arco: 'Neide das Neves', nome: 'Gelo com entrega', de: 'neide', nivel: 18, peso: 0.7, ouro: 340,
    abre: `
neide: Gelo! Olha o gelo! Geladinho! Fresquinho! Leva dois, paga um, o segundo é a neve do chão!
eu: Você vende gelo. Na neve.
neide: Todo mundo fala isso. Sabe o que ninguém fala? "Quanto é, Neide".
neide: MAS! Recebi um pedido! O primeiro em onze anos! Lá da Terra Queimada! Um tal de Seu Freitas, "urgente, está quente, socorro".
neide: O problema é que derrete. Você corre? E nada de portal, que gelo de portal chega com gosto de luz.
`,
    etapas: [
      { t: 'corrida', o: 'Leve o gelo à Terra Queimada antes de derreter (sem usar portal)', tempo: 110, carga: 'O gelo derreteu', pontos: [[46, -150], [28, -92], [40, -30], [88, -8], [140, 24], [172, 48], [206, 80]] },
      { t: 'mexer', o: 'Entregue o gelo ao Seu Freitas', pontos: [{ x: 209, z: 82, r: 3.4, dica: 'Chamar o Seu Freitas' }], depois: `
: Uma pedra levanta o braço. Não é uma pedra. É um golem pequeno, muito vermelho, muito suado.
: Ele abraça o bloco de gelo. Fecha os olhos. "Aaaaah."
: Ele te dá três moedas quentes e uma carta de recomendação escrita com o dedo: "GELO BOM".
` },
      { t: 'falar', com: 'neide', o: 'Leve a carta à Neide', d: `
neide: "Gelo bom". GELO BOM! Eu vou botar na placa!
neide: Onze anos, {nome}. Minha irmã mandava eu vender cobertor. Cobertor! Qualquer um vende cobertor!
` },
    ],
  },
  {
    id: 'e_neide2', arco: 'Neide das Neves', nome: 'Guerra fria', de: 'neide', nivel: 22, peso: 0.75, ouro: 460, requer: ['e_neide1'],
    abre: `
neide: Concorrência. Apareceu CONCORRÊNCIA.
eu: Alguém mais vende gelo na neve?
neide: Os golems! De graça! Eles SÃO de gelo! É concorrência desleal, é dumping, é um absurdo!
neide: Tem três deles com plaquinha. PLAQUINHA, {nome}! Vai lá negociar.
`,
    etapas: [
      { t: 'luta', o: 'Negocie com os golems da concorrência', x: 96, z: -204, raio: 14, nivel: 22, ondas: [['golem*2'], ['golem*2', 'lobo_neve*2'], ['golem!Gerente Regional']] },
      { t: 'falar', com: 'neide', o: 'Volte à Neide', d: `
neide: E aí?
eu: Eles aceitaram a fusão.
neide: Neide e Golems, Gelo Atacado e Varejo! Eu vou ter FILIAL!
neide: O gerente regional é um amor. Ele só fala "hnnn", mas é um "hnnn" muito profissional.
neide: Toma. Brinde de inauguração. Não derrete, eu testei.
` },
    ],
    item: { slot: 'mao2', base: 'escudo_torre', raridade: 4, nome: 'Bloco Que Não Derrete', poder: 'gelo' },
  },

  // ---------------------------------------------------------------- Sir Deitado
  {
    id: 'e_deitado1', arco: 'Sir Deitado', nome: 'O cavaleiro horizontal', de: 'deitado', nivel: 14, peso: 0.6, ouro: 230,
    abre: `
deitado: Quem se aproxima? Identifique-se. Mais perto. Mais. Não vou levantar a cabeça.
eu: Você está dormindo de armadura no meio do mato.
deitado: Dormindo, não. Guardando. Deitado. Sir Deitado, da Ordem do Travesseiro.
deitado: Todos os meus colegas lutaram de pé. Todos morreram de pé. Eu tenho cento e quatro duelos e zero derrotas. Pensa nisso.
eu: Ninguém te derrubou porque...
deitado: Porque eu já estou aqui embaixo. Exato. Traz seda pro meu travesseiro, escudeiro. Este está me vencendo.
`,
    etapas: [
      { t: 'falar', com: 'deitado', o: 'Leve 4 sedas ao Sir Deitado', leva: { seda: 4 }, d: `
deitado: Ohhh. Ohhh, que nobreza de penugem.
deitado: Escudeiro, você tem futuro. Um dia talvez chegue à minha altura. Uns quarenta centímetros.
` },
    ],
  },
  {
    id: 'e_deitado2', arco: 'Sir Deitado', nome: 'Duelo ao nascer do sono', de: 'deitado', nivel: 19, peso: 0.7, ouro: 340, requer: ['e_deitado1'],
    abre: `
deitado: Escudeiro. Uns cavaleiros esqueletos me desafiaram. Vou enfrentar todos. Daqui.
eu: Daqui.
deitado: Eu cuido da parte moral. Você cuida da parte... de bater.
`,
    etapas: [
      { t: 'luta', o: 'Ajude Sir Deitado a vencer o duelo', x: 104, z: -114, raio: 13, nivel: 19, ondas: [['esqueleto*4'], ['esqueleto*3', 'esqueleto_mago*2'], ['esqueleto*2', 'esqueleto!Sir Em-Pé']] },
      { t: 'falar', com: 'deitado', o: 'Fale com Sir Deitado', d: `
deitado: Cento e cinco duelos. Zero derrotas.
deitado: Você viu aquele momento em que eu quase abri o olho?
eu: Vi.
deitado: Foi por pouco. Eles sentiram.
` },
    ],
  },
  {
    id: 'e_deitado3', arco: 'Sir Deitado', nome: 'De pé', de: 'deitado', nivel: 26, peso: 0.85, ouro: 620, requer: ['e_deitado2'],
    abre: `
deitado: Escudeiro. Vou te contar um segredo. Chega aqui. Mais baixo.
deitado: Eu não deitei por preguiça. Deitei porque a última vez que levantei, uma coisa enorme me viu. E eu vi que ela me viu. E eu pensei: se eu ficar bem quietinho...
eu: Faz quanto tempo?
deitado: Doze anos. As pernas estão ótimas. O problema nunca foi as pernas.
: O chão treme. Uma vez. Mais perto.
deitado: ...É ela.
`,
    etapas: [
      { t: 'luta', o: 'Fique entre a coisa enorme e o Sir Deitado', x: 104, z: -112, raio: 15, nivel: 26, ondas: [['yeti*3'], ['golem*2', 'yeti'], ['yeti!A Coisa Enorme', 'lobo_neve*3']], depois: `
: No meio da briga você escuta um barulho atrás de você. Metal. Muito metal. Metal que não se mexe faz doze anos.
: Sir Deitado levanta. E levanta. E continua levantando.
: Ele tem três metros.
` },
      { t: 'falar', com: 'deitado', o: 'Fale com Sir... De Pé?', d: `
eu: VOCÊ TEM TRÊS METROS?
deitado: Tenho? Ah. É por isso que ela me viu.
deitado: Que vista, escudeiro. Olha o lago dali. Eu tinha esquecido do lago.
deitado: Acho que vou andar um pouco. Se eu gostar, amanhã ando de novo. Cuida da minha cama. Não deixa ninguém DE PÉ encostar nela.
` },
    ],
    item: { slot: 'peito', base: 'armadura', raridade: 4, nome: 'Armadura do Sir Deitado', bonus: { vida: 10 }, poder: 'explosao' },
  },
];
for (const m of ESTRANHOS) { m.tipo = 'estranho'; m.minimo ??= Math.max(1, m.nivel - 3); }
