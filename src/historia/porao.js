// O elevador que so desce: as missoes do Seu Valdemar e da Dona Ofelia e as salas estranhas do Subsolo.
// Numeros, plantas e andares ficam em ../masmorra.js. `pecas`: [peca, x, z, giro, tamanho] a partir do meio da sala.
export const CENAS_PORAO = [
  { dica: 'Olhar a mesa posta', pecas: [['mesa_cha', 0, 0], ['cadeira_porao', 0, -1.35, 0], ['cadeira_porao', -1.25, 0.7, 2.1], ['cadeira_porao', 1.25, 0.7, -2.1]], d: `
: Três xícaras de chá, ainda quentes. Três cadeiras vazias.
eu: Eu só estou de passagem, tá?
: Uma das cadeiras se afasta um pouquinho, para você passar.
` },
  { dica: 'Atender o telefone', pecas: [['telefone', 0, 0], ['poltrona', -1.5, -0.6, 0.7]], d: `
: Trim. Trim. Trim.
eu: Alô?
: Uma voz muito longe pergunta se o Valdemar já almoçou.
eu: Acho que não.
: Do outro lado alguém suspira, diz que já imaginava, e desliga.
` },
  { dica: 'Ler a plaquinha do aquário', pecas: [['aquario', 0, 0]], d: `
: A plaquinha diz: não alimente os peixes. Eles já comeram. Eles estão mentindo.
eu: Vocês já comeram?
: Os peixes fazem que não com a cabeça.
` },
  { dica: 'Abrir a porta', pecas: [['porta_nada', 0, 0]], d: `
: É uma porta de pé no meio da sala, sem parede nenhuma. Você abre. Do outro lado, a mesma sala.
eu: Ufa.
: Você fecha a porta. Do outro lado, alguém também diz: ufa.
` },
  { dica: 'Ler as etiquetas', pecas: [['vassouras', 0, 0], ['balde', 1.4, 0.5, 0.4]], d: `
: Cinco vassouras em fila, cada uma com a sua etiqueta: segunda, quarta, quinta, sexta e a boa.
eu: E terça?
: Falta uma vassoura. O chão em volta dela está limpíssimo.
` },
  { dica: 'Olhar no espelho', pecas: [['espelho_porao', 0, -0.3]], d: `
: O espelho mostra a sala inteira. Menos você.
eu: Ai, não. De novo, não.
: Ah, pronto. Lá vem você. O reflexo só estava atrasado.
` },
  { dica: 'Ler o aviso do bolo', pecas: [['bolo_ata', 0, 0], ['cadeira_porao', 1.4, -0.4, -1.2], ['cadeira_porao', -1.4, -0.4, 1.2]], d: `
: Um bolo de aniversário com as velas acesas e um papel espetado em cima.
: Festa adiada por falta de quórum. Todo mundo veio, mas ninguém assinou a lista. Ass.: o Síndico.
eu: Parabéns, seja lá quem for.
: As velas se apagam sozinhas, bem felizes.
` },
  { dica: 'Seguir as pegadas', pecas: [['balde', -0.3, 0, 0.3, 1.2], ['esfregao', 0.6, 0.2, 0.8]], d: `
: Um balde e um esfregão. A água ainda está morna. No chão molhado tem pegadas de chinelo.
: Elas vão até a parede, sobem um pouquinho e viram à esquerda.
` },
];

export const SUBSOLO_MISSOES = [
  {
    id: 'm_sub1', tipo: 'estranho', arco: 'O elevador', nome: 'Aqui só desce', de: 'valdemar', nivel: 9, minimo: 6, peso: 0.9, ouro: 220,
    abre: `
valdemar: Boa tarde! Qual andar?
eu: Isso é um elevador? No meio do mato?
valdemar: Primeiro fizeram o elevador. O prédio ficou para depois.
eu: E ele sobe?
valdemar: Subir, não sobe. Só desce. Eu aperto o botão há quarenta anos e nunca vi o fim.
valdemar: Me faz um favor? Tem alguém arrastando móvel lá embaixo. Toda noite. Eu ouço daqui.
valdemar: Só não decore o caminho. Não adianta nada.
`,
    etapas: [
      { t: 'andar', andar: 1, o: 'Desça no elevador do Seu Valdemar e termine o 1º andar' },
      { t: 'falar', com: 'valdemar', o: 'Conte ao Seu Valdemar o que viu lá embaixo', d: `
valdemar: E então? Quem é que arrasta?
eu: Não vi ninguém. Mas a sala por onde eu entrei não estava mais lá.
valdemar: Pois é! Uma vez eu desenhei um mapa. Na quarta-feira ele já era de outro lugar.
valdemar: Guarde as fichas que você ganhar. A máquina de lá não aceita, mas eu aceito.
` },
    ],
    item: { slot: 'costas', base: 'mochila', raridade: 2, nome: 'Mochila do Ascensorista', bonus: { ouro: 6, vida: 5 } },
  },
  {
    id: 'm_sub2', tipo: 'estranho', arco: 'O elevador', nome: 'Achados e perdidos', de: 'valdemar', nivel: 13, minimo: 9, peso: 0.9, ouro: 340, requer: ['m_sub1'],
    abre: `
valdemar: Sabe quem limpava este elevador? A Dona Ofélia. Um dia ela desceu para buscar um balde.
eu: Faz tempo?
valdemar: Eu ainda tinha cabelo.
valdemar: Ela falou: segura o elevador, que eu já volto. E eu estou segurando.
valdemar: Se achar alguma coisa dela lá embaixo, me traz? Olhe dentro dos baús. Mas olhe de longe, que tem uns que mordem.
`,
    etapas: [
      { t: 'matar', alvo: 'mimico', n: 1, o: 'Encontre e vença um Baú Que Morde no Subsolo', depois: `
: No fundo do baú tem um bilhete, dobrado em quatro.
: Varri aqui. Não deixem nada no chão. Assinado: Ofélia.
` },
      { t: 'andar', andar: 3, o: 'Termine o 3º andar do Subsolo' },
      { t: 'falar', com: 'valdemar', o: 'Leve o bilhete ao Seu Valdemar', d: `
valdemar: É a letra dela! E não tem um grão de poeira!
valdemar: Ela está lá embaixo. Ela está lá embaixo, e está varrendo!
eu: Então é ela que muda as salas de lugar?
valdemar: Ela sempre arrastou tudo para varrer atrás. Eu reclamava. Nossa, como eu reclamava.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 3, nome: 'Bilhete Sem Poeira', bonus: { sorte: 8, xp: 4 } },
  },
  {
    id: 'm_sub3', tipo: 'estranho', arco: 'O elevador', nome: 'Assembleia extraordinária', de: 'valdemar', nivel: 28, minimo: 20, peso: 1.1, ouro: 900, requer: ['m_sub2'],
    abre: `
valdemar: Mandei um bilhete no cesto, pedindo para a Ofélia subir. Voltou carimbado: indeferido.
eu: Por quem?
valdemar: Pelo Síndico. Nono andar. Ele não deixa ninguém ir embora sem assinar a ata da reunião.
eu: E por que ninguém assina?
valdemar: Porque a ata não acaba nunca. Ele tem medo de encerrar a reunião e ficar sozinho lá embaixo.
valdemar: Quando ele era pequeno, a mãe dele trazia o almoço aqui e gritava no meu elevador: Betinho! Ele ficava vermelho. Mas comia tudo.
`,
    etapas: [
      { t: 'chefe', alvo: 'sindico', chama: 'Betinho', o: 'Desça até o 9º andar, enfrente O Síndico e chame-o pelo nome', resposta: 'Quem... quem deixou você me chamar assim?', depois: `
: O Síndico olha para a ata. São quatrocentas e doze páginas. Ninguém assinou nenhuma.
: Ele vira a última folha e escreve, bem pequeno: nada mais havendo a tratar.
: Uma senhora de chinelo passa por você com um balde, entra no elevador e limpa o botão antes de apertar.
` },
      { t: 'falar', com: 'ofelia', o: 'Volte à mata e procure a Dona Ofélia', d: `
ofelia: Ai, que claridade! Quem deixou esse sol aceso?
valdemar: Ofélia?
ofelia: Valdemar! Cadê o seu cabelo?
valdemar: Você falou que já voltava.
ofelia: E voltei! Só dei uma passadinha no nono andar. E no trigésimo. Que poeira, meu Deus.
valdemar: Eu segurei o elevador.
ofelia: Eu sei. Eu ouvia o motorzinho ligado, lá do fundo. Foi por isso que eu nunca me perdi.
` },
    ],
    item: { slot: 'arma', base: 'minha', raridade: 4, nome: 'Carimbo de Deferido', bonus: { dano: 6, critico: 4 } },
    fim: 'O elevador apita: plim. Ele nunca tinha feito isso.',
  },
  {
    id: 'm_sub4', tipo: 'estranho', arco: 'O elevador', nome: 'Hoje é terça', de: 'ofelia', nivel: 34, minimo: 26, peso: 1.1, ouro: 1200, requer: ['m_sub3'],
    abre: `
ofelia: Já tomei três cafés hoje. Que coisa boa, café em cima da terra.
eu: Então agora as salas vão parar de mudar?
ofelia: Parar? Meu bem, hoje é terça!
ofelia: Quem arrasta um sofá descobre cada coisa embaixo. Eu desço, varro um pouquinho, e ele segura a porta.
ofelia: Só que no décimo segundo tem uma sujeira que eu não alcanço. Você, que tem braço bom, me ajuda?
`,
    etapas: [
      { t: 'andar', andar: 12, o: 'Termine o 12º andar do Subsolo' },
      { t: 'falar', com: 'ofelia', o: 'Conte à Dona Ofélia que ficou limpo', d: `
ofelia: Um brinco! Dá até para ver o chão.
ofelia: Ih. Aquele chão tem um botão.
valdemar: Que botão?
ofelia: Um para cima.
valdemar: Quarenta anos, Ofélia.
ofelia: Deixa ele lá. Quem é que precisa subir? O café está aqui.
` },
    ],
    item: { slot: 'costas', base: 'capa', raridade: 4, nome: 'Avental da Dona Ofélia', bonus: { defesa: 10, regen: 3, sorte: 6 } },
    fim: 'Às terças, se você encostar o ouvido no chão, dá para ouvir alguém cantando e arrastando um sofá.',
  },
];
