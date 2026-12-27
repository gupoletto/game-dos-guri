// Missoes das pedras de encaixe, das roupas de conjunto e das oito armas de historia. Os numeros estao em ../gemas.js, ../conjuntos.js e ../lendarias.js.
import { LENDAS } from '../lendarias.js';

const L = (id) => ({ peca: `arma_l_${id}`, cores: { brilho: LENDAS[id].cor } });
export const RELIQUIAS = [
  {
    id: 'm_item1', tipo: 'estranho', arco: 'A gaveta da Dona Brasa', nome: 'Quem rouba uma gaveta?', de: 'ferreiro', nivel: 4, minimo: 4, peso: 0.6, ouro: 120,
    abre: `
ferreiro: {nome}, vem cá. Você viu uma gaveta por aí?
eu: Uma gaveta?
ferreiro: De madeira, puxador torto, cheia de pedra colorida. Era do meu avô. Sumiu ontem. A gaveta. Inteira. A cômoda ficou.
ferreiro: Cada pedra daquela faz uma coisa: a vermelha bate, a verde corre, a amarela tem sorte. É só furar a peça e encaixar.
ferreiro: Elas nascem no meio do minério. Me ajuda a começar de novo? Quebra umas rochas por aí.
`,
    etapas: [
      { t: 'gema', n: 2, o: 'Quebre pedra, minério ou cristal até achar 2 pedras de encaixe' },
      { t: 'encaixar', o: 'Na ferraria, abra a aba Pedras e encaixe uma' },
      { t: 'falar', com: 'ferreiro', o: 'Mostre a peça à Dona Brasa', d: `
ferreiro: Olha o brilho disso! Ficou no lugar certinho, sem folga. Meu avô ia fingir que não gostou.
ferreiro: Achei a gaveta, aliás. Estava embaixo do meu almoço. Não conta para ninguém.
ferreiro: Três pedras iguais viram uma melhor. E pode trocar quando quiser: pedra não guarda mágoa.
` },
    ],
    gemas: [['rubi', 2], ['ametista', 1], ['ambar', 1]],
    item: { slot: 'anel', base: 'anel', raridade: 2, nome: 'Puxador de Gaveta', bonus: { sorte: 3 } },
  },
  {
    id: 'm_item2', tipo: 'estranho', arco: 'A gaveta da Dona Brasa', nome: 'Roupa que combina', de: 'ferreiro', nivel: 8, minimo: 7, peso: 0.8, ouro: 420, requer: ['m_item1'],
    abre: `
ferreiro: Posso falar uma verdade? Você se veste no escuro.
ferreiro: Elmo de um, bota de outro, capa de um terceiro que eu nem quero saber. Roupa também conversa. A sua está brigando.
ferreiro: A Vó Zefa tem os moldes antigos: oito roupas, cada uma com um jeito. A gente não se fala desde a festa junina. Vai você.
`,
    etapas: [
      { t: 'falar', com: 'zefa', o: 'Peça os moldes à Vó Zefa', d: `
zefa: A Brasa mandou você? Aquela mulher pregou um botão com um rebite. Um rebite!
zefa: Os moldes estão aqui. Lobo, tatu, vaga-lume, maré... cada roupa é de um bicho ou de um tempo.
zefa: Duas peças iguais já se ajudam. Três, melhor ainda. Com as cinco, a roupa acorda. Aí você vai ver.
zefa: Diz para ela que o meu ponto é mais firme que a solda dela.
` },
      { t: 'costurar', n: 2, o: 'Na ferraria, abra a aba Conjuntos e costure 2 peças' },
      { t: 'conjunto', n: 2, o: 'Vista 2 peças do mesmo conjunto' },
      { t: 'falar', com: 'ferreiro', o: 'Mostre a roupa à Dona Brasa', d: `
ferreiro: Agora sim! Dá uma volta. Outra. Está bom, para, que eu fiquei tonta.
eu: A Vó Zefa disse que o ponto dela é mais firme que a sua solda.
ferreiro: Ela disse isso? Hum. Leva um pedaço de bolo para ela. Sem dizer que fui eu.
ferreiro: Esta peça vai de presente. Fecha com as suas.
` },
    ],
    item: { conj: true },
  },
  {
    id: 'm_lenda1', tipo: 'estranho', arco: 'Armas com nome', nome: 'O machado que tem opinião', de: 'cida', nivel: 12, minimo: 10, peso: 0.8, ouro: 520, requer: ['m_item1'],
    abre: `
cida: Minha avó tinha um machado que não cortava árvore viva. Se recusava. Dava meia-volta no ar e caía no pé de quem insistisse.
cida: Um dia ela cravou ele num toco, disse "então fica aí" e foi embora. O toco cresceu em volta.
cida: Eu puxo esse cabo desde os meus sete anos. Tenta você. Mas tenta com educação.
`,
    etapas: [
      { t: 'mexer', o: 'Ache o toco com o machado, na clareira ao lado da Cida', pontos: [{ x: 52, z: 206, r: 2.6, ...L('quebratoco'), dica: 'Puxar o machado' }], depois: `
: O machado não se mexe. Mas o cabo está quente, como a mão de alguém.
: Na lâmina, riscado com prego: "Só vou embora com quem deixar três no meu lugar."
eu: Três o quê?
: Uma folha seca cai na sua cabeça. Depois outra. O machado está dando a dica.
` },
      { t: 'mexer', o: 'Plante 3 mudas nas covas da clareira', pontos: [{ x: 50, z: 182, r: 2.6, peca: 'cova', dica: 'Plantar uma muda', fala: ': Você cobre a raiz com terra. Lá longe, o machado faz "tim".' }, { x: 14, z: 204, r: 2.6, peca: 'cova', dica: 'Plantar uma muda', fala: ': A muda se ajeita sozinha na cova. Outro "tim", mais alegre.' }, { x: 58, z: 232, r: 2.6, peca: 'cova', dica: 'Plantar uma muda', fala: ': A última. O "tim" agora parece uma risada.' }] },
      { t: 'luta', o: 'O toco acordou de mau humor. Segure ele', x: 52, z: 206, raio: 14, nivel: 12, ondas: [['aranha*3'], ['urso', 'aranha*2'], ['ent!Toco Ranzinza', 'aranha*2']], sobra: { antes: true, ...L('quebratoco'), dica: 'Pegar o Quebra-Toco', fala: ': O machado sai na sua mão sem esforço nenhum, como se só estivesse esperando alguém pedir direito.' } },
      { t: 'falar', com: 'cida', o: 'Mostre o machado à Cida', d: `
cida: Trinta anos puxando. E ele queria MUDA?
cida: É a cara da minha avó. Nunca explicava nada. Só ficava olhando até a gente entender.
cida: Fica com ele. Machado escolhe. Eu já tenho três, e nenhum me responde.
` },
    ],
    item: { lenda: 'quebratoco' },
  },
  {
    id: 'm_lenda4', tipo: 'estranho', arco: 'Armas com nome', nome: 'Rodamoinho de uma perna só', de: 'zulmira', nivel: 14, minimo: 12, peso: 0.8, ouro: 600, requer: ['m_item1'],
    abre: `
zulmira: Ele passou aqui! Um rodamoinho! Levou meu coador, meu chinelo esquerdo e a tampa da panela!
zulmira: E dentro dele tinha uma faca vermelha rodando. Rodamoinho com faca é Saci armado. É o pior tipo.
zulmira: Saci se pega com peneira. Eu faço uma, mas preciso de linho. Meu último pano ele também levou.
`,
    etapas: [
      { t: 'falar', com: 'zulmira', leva: { linho: 4 }, o: 'Leve 4 linhos à Zulmira para a peneira', d: `
zulmira: Pronta! Tem um furo maior aqui, mas Saci pequeno a gente devolve.
zulmira: Ele corre em volta da tenda e adora que corram atrás. Não deixa ele se cansar de esperar!
` },
      { t: 'corrida', o: 'Corra atrás do rodamoinho', tempo: 46, pontos: [[-74, -72], [-60, -84], [-44, -78], [-36, -62], [-52, -54], [-70, -50], [-90, -48]] },
      { t: 'mexer', o: 'Jogue a peneira no rodamoinho', pontos: [{ x: -96, z: -52, r: 3, ...L('ferrao'), dica: 'Jogar a peneira' }], depois: `
: O vento para na hora. Debaixo da peneira, alguém espirra.
: Uma mão pequena sai pelo furo maior, com um bilhete: "Pegou, pegou. Troco a faca pela peneira. Assinado: ninguém."
> Trocar pela faca | saci=troca
  : A mão some, a peneira some, e a faca fica rodando no chão, contente. De brinde, um chinelo esquerdo.
> Trocar, mas devolver o coador também | saci=coador
  : Silêncio. Depois um suspiro. O coador cai do céu, seguido do chinelo e da tampa. A faca vem por último, rindo.
` },
      { t: 'falar', com: 'zulmira', o: 'Devolva as coisas da Zulmira', d: `
zulmira: Meu chinelo! Está gasto só de um lado. Ele andou usando!
zulmira: E essa faca aí, cuidado. Quando você rola no chão, ela acha que é brincadeira e chama o vento.
zulmira: Eu previ que ia dar certo. Prevejo agora, que já deu.
` },
    ],
    item: { lenda: 'ferrao' },
  },
  {
    id: 'm_lenda2', tipo: 'estranho', arco: 'Armas com nome', nome: 'Quem piscar primeiro', de: 'aristides', nivel: 16, minimo: 14, peso: 0.8, ouro: 680, requer: ['m_item1'],
    abre: `
aristides: Não olha agora. Atrás de você. Em cima da pedra. Ela está ali faz onze dias.
eu: A coruja?
aristides: Ela não PISCA, {nome}! Onze dias! Eu fiz um gráfico!
aristides: Ela deixa cair uma pena por noite, e a pena brilha. Isso é relatório. Ela manda relatório para alguém!
aristides: Junta as penas. Depois encara ela. Se piscar, é bicho. Se não piscar, é o fim do mundo de novo.
`,
    etapas: [
      { t: 'mexer', o: 'Junte 3 penas que brilham em volta do acampamento', pontos: [{ x: 32, z: 156, r: 2.6, peca: 'pena_ouro', dica: 'Pegar a pena', fala: ': A pena está morna. Na ponta, uma letrinha: "relatório 3. Ele achou que eu era estátua."' }, { x: 64, z: 152, r: 2.6, peca: 'pena_ouro', dica: 'Pegar a pena', fala: ': "Relatório 7. Ele fala dormindo. Tem medo de sopa."' }, { x: 52, z: 128, r: 2.6, peca: 'pena_ouro', dica: 'Pegar a pena', fala: ': "Relatório 11. Hoje ele dividiu o pão comigo. Vou ficar mais um pouco."' }] },
      { t: 'emote', e: 'sentar', x: 58, z: 138, raio: 7, o: 'Sente de frente para a coruja e encare (gesto Sentar)', depois: `
: Você encara. Ela encara. O vento para para assistir.
: Passa um minuto. Passam dois. Seu olho arde.
: A coruja pisca. Um olho só. Aquilo foi uma piscadela.
: Ela desce da pedra, pousa num cajado velho encostado ali e fica de pau de novo. Só os olhos continuam acesos.
` },
      { t: 'luta', o: 'Alguém não gostou da coruja ter piscado', x: 58, z: 138, raio: 13, nivel: 15, ondas: [['sem_nome*3'], ['sem_nome*2', 'espectro*2'], ['espectro!O Que Lê os Relatórios', 'sem_nome*2']], sobra: { antes: true, ...L('coruja'), dica: 'Pegar o cajado da coruja', fala: ': O cajado gira a cabeça para você, bem devagar. Os olhos parecem satisfeitos.' } },
      { t: 'falar', com: 'aristides', o: 'Conte ao professor o que a coruja escrevia', d: `
aristides: "Dividiu o pão comigo." Ela escreveu isso?
aristides: Então ela não estava me vigiando. Ela estava me cuidando.
aristides: Leva. Leva ela com você. Mas passa aqui de vez em quando, que eu me acostumei a ter alguém olhando.
` },
    ],
    item: { lenda: 'coruja' },
  },
  {
    id: 'm_lenda3', tipo: 'estranho', arco: 'Armas com nome', nome: 'A viola que atira', de: 'grubnaldo', nivel: 20, minimo: 17, peso: 0.9, ouro: 880, requer: ['m_item1'],
    abre: `
grubnaldo: Levaram a Saudade, {nome}! Levaram a minha Saudade!
eu: Alguém foi embora?
grubnaldo: A SAUDADE! Minha primeira viola! Eu era pobre, fiz ela com um arco de caça. Cada nota sai com uma flecha. O público não ficava muito.
grubnaldo: Ouve. Está tocando lá no mato. E mal! Quem pegou não sabe afinar!
`,
    etapas: [
      { t: 'mexer', o: 'Siga o som desafinado', ordem: true, pontos: [{ x: -140, z: 134, r: 3, dica: 'Escutar', fala: ': Plim. Plom. Uma flecha passa assobiando por cima da sua cabeça. Desafinada.' }, { x: -166, z: 142, r: 3, dica: 'Escutar', fala: ': Mais perto. Alguém grita "agora o refrão!" e três flechas acertam a mesma árvore.' }, { x: -184, z: 136, r: 3, dica: 'Escutar', fala: ': Uma voz pergunta: "Chefe, e se a gente ensaiasse?". Outra responde: "Artista não ensaia".' }] },
      { t: 'luta', o: 'Acabe com o show', x: -192, z: 142, raio: 14, nivel: 19, ondas: [['bandido*3'], ['bandido*2', 'goblin_arqueiro*3'], ['bandido!Zé Refrão', 'goblin_arqueiro!Backing Vocal', 'bandido*2']], sobra: { antes: true, ...L('saudade'), dica: 'Pegar a Saudade', fala: ': Você passa o dedo na corda. Sai uma nota triste, bonita, e uma flecha que acerta exatamente onde você olhou.' } },
      { t: 'falar', com: 'grubnaldo', leva: { seda: 3 }, o: 'Leve a viola e 3 sedas de aranha para as cordas novas', d: `
grubnaldo: Minha Saudade! Ela emagreceu!
: Ele troca as cordas com cuidado, fala baixinho com a madeira e afina de ouvido.
grubnaldo: Escuta, {nome}. Eu tenho palco agora. Ela não cabe mais no meu show: na última música sumiu a primeira fila.
grubnaldo: Leva a Saudade com você. Toca por aí. Saudade parada num canto só pesa.
` },
    ],
    item: { lenda: 'saudade' },
  },
  {
    id: 'm_lenda5', tipo: 'estranho', arco: 'Armas com nome', nome: 'O sino que não dizia nada', de: 'treinador', nivel: 24, minimo: 21, peso: 0.9, ouro: 1100, requer: ['m_item1'],
    abre: `
treinador: Antes do meu apito, quem chamava o povo era um sino. Nas ruínas. Dava para ouvir da neve.
treinador: Aí um dia o sino parou de dizer. Balançava, balançava, e nada. Tinham levado o badalo.
treinador: Sino sem badalo é igual a capitão sem voz. Eu sei bem como é. Descobre quem levou. O Nhô Quim ouve tudo que anda debaixo da terra.
`,
    etapas: [
      { t: 'falar', com: 'quim', o: 'Pergunte ao Nhô Quim sobre o badalo', d: `
quim: O badalo? Está com o Sineiro. Foi enterrado com ele. Pedido do próprio.
quim: Todo dia, ao meio-dia, ele levanta, procura o sino, bate no que encontrar e volta a dormir. Já bateu em mim. Duas vezes.
quim: Se for lá, leva capacete. E tira os outros do caminho antes, que ele vem com o coral.
` },
      { t: 'matar', alvo: ['esqueleto', 'esqueleto_mago'], n: 12, o: 'Faça 12 esqueletos voltarem a deitar' },
      { t: 'luta', o: 'É meio-dia. Enfrente o Sineiro', x: 186, z: -44, raio: 14, nivel: 23, ondas: [['esqueleto*4'], ['esqueleto*2', 'esqueleto_mago*2'], ['esqueleto!O Sineiro', 'esqueleto_mago!Soprano', 'esqueleto*2']], sobra: { antes: true, ...L('badalo'), dica: 'Pegar o badalo', fala: ': É mais pesado que parece. Quando você levanta, ele faz "dom", bem baixinho, e lá longe um cachorro responde.' } },
      { t: 'falar', com: 'treinador', o: 'Leve o badalo ao Capitão Tonho', d: `
: O capitão bate com o nó do dedo no bronze. O som dá a volta na vila inteira.
treinador: ...Era isso. Era esse som. Minha mãe parava a colher no ar quando ouvia.
treinador: O sino quebrou faz tempo, não tem onde pendurar. Então o sino agora é você. Bate forte. E quando bater, a turma levanta.
` },
    ],
    item: { lenda: 'badalo' },
  },
  {
    id: 'm_lenda6', tipo: 'estranho', arco: 'Armas com nome', nome: 'A lâmina que lambe', de: 'ticao', nivel: 28, minimo: 25, peso: 1, ouro: 1500, requer: ['m_item1'],
    abre: `
ticao: Achei uma espada no fundo da mina. Fui limpar com o pano. Ela lambeu o pano.
eu: Lambeu?
ticao: Lambeu e comeu. Depois lambeu a minha marmita. Tinha farofa! Quem é que lambe farofa no fogo?
ticao: O povo antigo falava do Boitatá, cobra de fogo que tomava conta do mato. Dizem que perdeu a língua numa briga. Eu acho que eu achei.
ticao: Joguei num buraco da Terra Queimada e saí correndo. Só que agora os bichos de lá estão brigando por ela.
`,
    etapas: [
      { t: 'matar', alvo: ['cao_brasa', 'slime_magma', 'goblin_fogo'], n: 10, o: 'Espante 10 bichos da Terra Queimada' },
      { t: 'luta', o: 'Tire a lâmina do meio da briga', x: 250, z: 108, raio: 14, nivel: 27, ondas: [['slime_magma*4'], ['cao_brasa*3', 'goblin_fogo*2'], ['cao_brasa!Bafo Quente', 'goblin_fogo!Provador de Pimenta', 'slime_magma*2']], sobra: { antes: true, ...L('lingua'), dica: 'Oferecer farofa à espada', fala: `
: Você estende um punhado de farofa. A lâmina se enrola, prova, pensa.
: Uma lambida morna passa pela sua mão, sem queimar. Parece que fizeram amizade.` } },
      { t: 'falar', com: 'ticao', o: 'Mostre ao Seu Tição que ela é mansa', d: `
ticao: Ela não te queimou. Olha só. Comigo foi uma sobrancelha inteira.
ticao: Boitatá não ataca quem cuida do mato, dizia meu pai. Ele só morde quem põe fogo à toa.
ticao: Fica com ela. E leva farofa. Sempre leva farofa.
` },
    ],
    item: { lenda: 'lingua' },
  },
  {
    id: 'm_lenda7', tipo: 'estranho', arco: 'Armas com nome', nome: 'Ninguém gosta de segunda', de: 'quim', nivel: 32, minimo: 29, peso: 1, ouro: 2000, requer: ['m_item1'],
    abre: `
quim: Eu tenho uma foice que chega cedo. Ponho ela no galpão no domingo. Na segunda, seis da manhã, está em pé na minha porta.
quim: Quem encosta nela lembra que tem serviço. Até defunto. É por isso que eles levantam de tarde, e não de manhã: de manhã estão fugindo dela.
quim: Eu enterrei a danada. Fundo. Agora quatro lápides começaram a bater ponto. Vê isso para mim? Hoje eu tirei folga.
`,
    etapas: [
      { t: 'mexer', o: 'Veja o que as 4 lápides estão marcando', pontos: [{ x: 178, z: -36, r: 2.4, peca: 'lapide', dica: 'Ler a lápide', fala: ': "Aqui jaz Amâncio. Entrada, 6h02. Atrasado."' }, { x: 172, z: -14, r: 2.4, peca: 'lapide', dica: 'Ler a lápide', fala: ': "Aqui jaz Firmina. Pediu férias em vida. Negadas."' }, { x: 184, z: -26, r: 2.4, peca: 'lapide', dica: 'Ler a lápide', fala: ': "Aqui jaz Osório. Volto em cinco minutos."' }, { x: 190, z: -12, r: 2.4, peca: 'lapide', dica: 'Ler a lápide', fala: ': "Aqui jaz a segunda-feira." Alguém riscou por baixo: "mentira".' }] },
      { t: 'luta', o: 'São seis da manhã. Eles vieram trabalhar', x: 190, z: -30, raio: 14, nivel: 31, ondas: [['esqueleto*5'], ['espectro*3', 'esqueleto_mago*2'], ['espectro!O Gerente', 'esqueleto!Hora Extra', 'espectro*2']], sobra: { antes: true, ...L('segunda'), dica: 'Pegar a Segunda-Feira', fala: ': Assim que você segura o cabo, lembra de três coisas que precisava ter feito ontem.' } },
      { t: 'falar', com: 'quim', o: 'Conte ao Nhô Quim que a foice tem dono novo', d: `
quim: Tirou ela daqui? De verdade? Então amanhã é...
quim: Amanhã é domingo. De novo.
: Pela primeira vez em trinta e um anos, o Nhô Quim senta na própria cadeira. Todos os clientes continuam deitados.
quim: Usa em inimigo cansado. Ela não tem paciência com quem está quase acabando.
` },
    ],
    item: { lenda: 'segunda' },
  },
  {
    id: 'm_lenda8', tipo: 'estranho', arco: 'Armas com nome', nome: 'O mar por dentro', de: 'marola', nivel: 30, minimo: 27, peso: 1, ouro: 1800, requer: ['m_item1', 'm_mar3'],
    abre: `
marola: Você já encostou uma concha no ouvido? Então. Tem uma que encosta o ouvido em você.
marola: É da Mãe-d'Água. Grande, com cabo, do tamanho de um remo. Ela batia na água com aquilo quando a maré teimava em não subir.
marola: Os bichos de coral pegaram para enfeitar a ilha deles. Coral não sabe cantar. Está saindo tudo errado: semana passada a maré subiu de lado.
`,
    etapas: [
      { t: 'matar', alvo: ['golem_coral', 'caranguejo', 'agua_viva'], n: 10, o: 'Vença 10 caranguejos, águas-vivas ou golens de coral' },
      { t: 'falar', com: 'marola', leva: { concha: 8, coral_vivo: 2 }, o: 'Leve 8 conchas e 2 corais vivos à Dona Marola', d: `
marola: Isso. Uma concha chama a outra. Vou enfileirar na beira, e a gente só escuta.
: Ela arruma as conchas na areia, da menor para a maior. O mar vem, conta uma por uma e recua.
: Na onda seguinte, uma maça de concha rola até o seu pé, cantarolando.
` },
      { t: 'mexer', o: 'Pegue a Concha da Mãe-d’Água na beira do porto', pontos: [{ x: -377, z: 9, r: 3, ...L('concha'), dica: 'Pegar a concha' }], depois: `
: O canto entra pela mão e sobe pelo braço. Você sente a maré respirar: dentro, fora. Dentro, fora.
` },
      { t: 'falar', com: 'marola', o: 'Agradeça à Dona Marola', d: `
marola: Ouviu? É ela contando a maré. A Mãe-d'Água não some. Só fica longe da beira.
marola: Quando a sua turma estiver no fim do fôlego, bate com isso. O mar vem ajudar. Ele deve favores.
` },
    ],
    item: { lenda: 'concha' },
  },
];
