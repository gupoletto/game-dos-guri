// Missoes do convivio: a Roda da Berenice (../semanal.js) as corridas da Dona Cota (../corrida.js) a roça do Seu Nonô (../horta.js) e a Comissão de Festas da Dona Quitéria (../estacoes.js).
import { MASTROS } from '../estacoes.js';

export const CONVIVIO = [
  {
    id: 'm_arena1', tipo: 'estranho', arco: 'A Roda da Berenice', nome: 'Respeitável público', de: 'berenice', nivel: 7, minimo: 5, peso: 0.9, ouro: 120,
    abre: `
berenice: ...oi.
eu: Oi. Você trabalha aqui?
berenice: Eu sou a locutora. Desculpa.
eu: Desculpa por quê?
berenice: É que eu tenho vergonha de falar em público.
eu: E escolheu ser locutora.
berenice: Com o megafone, não sou eu. É o megafone.
: Ela encosta a boca no megafone e respira fundo.
berenice: Respeitável público! Toda semana, um bicho novo na roda! Quem tem coragem de tocar o gongo?
: Ela solta o megafone e fica vermelha até a orelha.
berenice: ...foi muito?
`,
    etapas: [
      { t: 'cartaz', o: 'Toque o gongo e vença o chefe da semana' },
      { t: 'falar', com: 'berenice', o: 'Fale com a Berenice', d: `
berenice: Você venceu! Eu vi tudo! Quer dizer, vi entre os dedos.
berenice: As galinhas estão pulando até agora. Nunca tive plateia que pulasse.
> Elas vieram por sua causa. | berenice=estrela
  berenice: Por minha causa? ...Vou precisar sentar.
> Vieram pelo milho. | berenice=milho
  berenice: Eu sei. Fui eu que espalhei o milho.
> Fala sem o megafone, só uma vez. | berenice=voz
  berenice: Tá. ...Respeitável público.
  : Foi baixinho. As galinhas todas ficaram quietas para ouvir.
berenice: Toda segunda-feira o cartaz muda. Você volta? Eu anuncio o seu nome. Baixinho, mas anuncio.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 2, nome: 'Crachá da Arquibancada', bonus: { critico: 3, vida: 8 } },
  },
  {
    id: 'm_arena2', tipo: 'estranho', arco: 'A Roda da Berenice', nome: 'Sem o megafone', de: 'berenice', nivel: 13, minimo: 11, peso: 0.9, ouro: 210, requer: ['m_arena1'],
    abre: `
: A Berenice está sentada embaixo do gongo. Sem megafone.
berenice: Levaram. Foram os goblins. Disseram que era um funil.
eu: Funil para quê?
berenice: Sopa. {nome}, tem gente vindo de três vilas hoje. Gente! Com orelha!
eu: Eu busco. Segura a plateia.
berenice: Segurar como? Eu não consigo nem segurar a respiração!
`,
    etapas: [
      { t: 'luta', o: 'Ache os goblins da sopa, ao sul da roda', x: 12, z: 146, raio: 12, nivel: 13, ondas: [['goblin*3', 'goblin_arqueiro'], ['goblin*2', 'goblin_xama', 'goblin!Cozinheiro-Chefe']], vozes: ['Era só um funil!', 'A sopa vai esfriar!', 'Quem mexeu no meu tempero?', 'Alô? Som? Sopa?'], sobra: { peca: 'megafone', dica: 'Pegar o megafone (com sopa)', fala: `
: O megafone está cheio de sopa de batata. Ainda morna.
eu: ...não está ruim.
` } },
      { t: 'falar', com: 'berenice', o: 'Leve o megafone para a Berenice', d: `
: A arquibancada está cheia. A Berenice está de pé, no meio da roda. Sem megafone nenhum.
berenice: ...e aí eu falei. Sem ele. Falei e falei. Ninguém riu! Quer dizer, riram, mas era na parte de rir!
eu: Trouxe o seu megafone.
berenice: Ah. Obrigada. Deixa ali no canto?
> Você não precisa mais dele. | megafone=canto
  berenice: Preciso. Só não o tempo todo.
> Está com gosto de batata. | megafone=sopa
  berenice: ...Está mesmo. Vai ser a minha marca.
> Fala o meu nome, então. Sem megafone. | megafone=nome
  berenice: Respeitável público... {nome}!
  : Dessa vez não foi baixinho.
berenice: Na próxima semana tem mais. Com ou sem sopa.
` },
    ],
    item: { slot: 'cabeca', base: 'coroa', raridade: 3, nome: 'Coroa de Papelão do Público', bonus: { ouro: 8, critico: 4 } },
  },
  {
    id: 'm_corrida1', tipo: 'estranho', arco: 'As corridas da Dona Cota', nome: 'Gente calma demais', de: 'cota', nivel: 6, minimo: 5, peso: 0.8, ouro: 110,
    abre: `
cota: {nome}! Você está com pressa?
eu: Não muito.
cota: Que pena. Abri cinco pistas de corrida e só me aparece gente calma.
eu: Corrida de quê?
cota: De bicho! Cavalo, galinha, javali, o que aguentar você em cima. Na minha pista todo bicho corre igual. O que muda é quem segura a rédea.
cota: Cerca se pula. Cenoura se pega. Lama se evita. Quem troca a ordem vira assunto no jantar.
eu: E se eu não tiver bicho?
cota: Empresto uma capivara. Ela não corre por prêmio, corre por fofoca. Quer chegar antes para contar primeiro.
`,
    etapas: [
      { t: 'correr', alvo: 'muro', o: 'Fique entre os três primeiros na Volta do Muro' },
      { t: 'falar', com: 'cota', o: 'Conte para a Dona Cota', d: `
cota: Eu vi a poeira daqui! Até fechei a janela!
> O bicho fez tudo. | corrida=bicho
  cota: Fez nada. Bicho sozinho para no primeiro capim. Quem não deixou parar foi você.
> Eu comi lama. | corrida=lama
  cota: Faz bem para a pele. É o que diz quem perde.
> Quero ir de novo. | corrida=denovo
  cota: Isso não é pressa, é doença. Eu tenho faz quarenta anos.
cota: São cinco pistas: muro, lago, mata, brasa e gelo. Ouro nas cinco, e a sela dourada é sua.
eu: Alguém já ganhou?
cota: Ninguém. Está virando abajur.
` },
    ],
    item: { slot: 'pes', base: 'botas', raridade: 2, nome: 'Botas de Estribo', bonus: { velocidade: 3, vida: 8 } },
  },
  {
    id: 'm_corrida2', tipo: 'estranho', arco: 'As corridas da Dona Cota', nome: 'Por um bigode', de: 'cota', nivel: 18, minimo: 16, peso: 0.9, ouro: 320, requer: ['m_corrida1'],
    abre: `
: A Dona Cota escova um cavalo com força demais. O cavalo olha para você pedindo socorro.
cota: O Barão do Coice passou aqui. Disse que a minha sela dourada já é dele. Mandou até gravar o bigode!
eu: Gravar o bigode?
cota: Na sela! Trinta e duas vitórias na Pista Quente, {nome}. Todas por um bigode. O bigode cruza a linha antes dele!
eu: Isso vale?
cota: Fui olhar no regulamento. Eu escrevi o regulamento! Não tem uma linha sobre bigode.
cota: Então só tem um jeito. Você chega antes do bigode.
`,
    etapas: [
      { t: 'vencer', alvo: 'brasa', o: 'Vença o Barão do Coice na Pista Quente' },
      { t: 'falar', com: 'cota', o: 'Leve a notícia para a Dona Cota', d: `
: A Dona Cota está com uma fita métrica na mão e um sorriso que não cabe na fita.
cota: Eu medi! Você chegou dois palmos antes do bigode!
> Põe no regulamento: bigode não vale. | barao=regra
  cota: Já pus. Página um. Com desenho.
> Ele correu bem. | barao=bem
  cota: Correu mesmo. Mas não conta para ele. Quando ele sorri, o bigode estica.
> E se eu deixar crescer um? | barao=bigode
  cota: Com essa pressa? Vai crescer para trás.
cota: Ele já pediu revanche. Diz que agora vai usar cera.
cota: Toma, leva isto. Era do bicho mais rápido que eu já tive. Ele fugiu. Por isso eu sei que era o mais rápido.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 3, nome: 'Ferradura do Fujão', bonus: { velocidade: 5, critico: 4, ouro: 6 } },
  },
  {
    id: 'm_horta1', tipo: 'estranho', arco: 'A roça do Seu Nonô', nome: 'O legume sem suspense', de: 'nono', nivel: 4, minimo: 3, peso: 0.7, ouro: 80,
    abre: `
nono: Shhh! A Clotilde está escrevendo sobre a paciência. É o terceiro capítulo. Ela largou nos dois primeiros.
eu: E o senhor, está fazendo o quê?
nono: Plantando! Alguém nesta casa precisa trabalhar.
nono: Leva dois canteiros. Põe no quintal da sua casa, planta e rega. Quando aparecer a gota, a terra está com sede.
eu: E se eu esquecer de regar?
nono: Ela espera. Planta não guarda mágoa. Quem guarda é galinha.
nono: Começa pelo rabanete. É o único legume que não faz suspense.
`,
    etapas: [
      { t: 'mexer', o: 'Pegue os dois canteiros no caixote do Seu Nonô', som: 'raiz', leira: 2, pontos: [{ x: -26.2, z: 87.6, r: 2.6, dica: 'Pegar os canteiros', fala: ': Dois canteiros, um punhado de terra e um bilhete: "Falar com a planta ajuda. Discutir, não."' }] },
      { t: 'decorar', alvo: 'leira', o: 'Ponha um canteiro no quintal: entre em Arrumar a casa, por fora' },
      { t: 'plantar', o: 'Plante alguma coisa no canteiro' },
      { t: 'regar', o: 'Regue a plantação quando aparecer a gota' },
      { t: 'colheita', n: 2, o: 'Colha a sua primeira plantação' },
      { t: 'falar', com: 'nono', o: 'Conte para o Seu Nonô', d: `
nono: Nasceu? Nasceu mesmo? Eu sabia! Quer dizer, eu torci muito.
> Eu conversei com ela. | horta=conversa
  nono: E o que ela respondeu? ...Nada? Então é das educadas.
> Eu só reguei. | horta=rega
  nono: Só! Tem gente que passa a vida inteira sem regar nada.
> Eu quase cavei para ver. | horta=cavei
  nono: Todo mundo quase cava. Eu cavei. Por isso sou calvo.
nono: Traz a colheita para mim. A vizinhança toda faz encomenda, e a Clotilde cobra comissão.
: A galinha olha para você e risca um número no chão. É um número alto.
` },
    ],
    item: { slot: 'cabeca', base: 'bone', raridade: 2, nome: 'Boné de Quem Planta', bonus: { vida: 8, regen: 0.4 } },
  },
  {
    id: 'm_horta2', tipo: 'estranho', arco: 'A roça do Seu Nonô', nome: 'O espantalho pediu demissão', de: 'nono', nivel: 12, minimo: 10, peso: 0.9, ouro: 200, requer: ['m_horta1'],
    abre: `
nono: Tragédia! O espantalho pediu demissão!
eu: O espantalho é de palha.
nono: Palha com carteira assinada! Ele disse que não assusta mais ninguém. Os goblins levam a abóbora e ainda deixam bilhete!
: O bilhete diz: "Estava boa. Faltou sal."
nono: Faltou sal! Na minha abóbora!
eu: Eu falo com eles.
nono: Fala com as duas mãos.
`,
    etapas: [
      { t: 'luta', o: 'Dê um susto nos goblins, ao lado da roça', x: -46, z: 100, raio: 11, nivel: 12, ondas: [['goblin*3', 'goblin_arqueiro'], ['goblin*2', 'goblin_arqueiro', 'goblin!Crítico de Abóbora']], vozes: ['Faltou sal!', 'Cadê a sobremesa?', 'Eu volto pela torta!', 'O espantalho deixou!'], depois: `
: O Crítico de Abóbora larga um caderninho. Página um: "Nota oito. O espantalho é simpático."
eu: ...ele gostava de vocês.
` },
      { t: 'colheita', alvo: 'cenoura', n: 6, o: 'Colha 6 cenouras: o espantalho pediu um nariz novo, e caprichado' },
      { t: 'falar', com: 'nono', o: 'Leve as cenouras para o Seu Nonô', d: `
nono: Seis narizes! Um para cada dia da semana. No domingo ele não assusta ninguém.
eu: Ele voltou?
nono: Voltou! Leu a nota oito e chorou palha. Agora quer autógrafo do goblin.
> Ele é um ótimo espantalho. | espantalho=otimo
  nono: Fala baixo. Se ele ouvir, pede aumento.
> Ele é muito simpático para o cargo. | espantalho=simpatico
  nono: É o que diz a ficha dele. Está escrito em "defeitos".
> E a sétima cenoura? | espantalho=setima
  nono: Que sétima? ...Clotilde! O que é isso no seu bico?
nono: Põe um espantalho no seu quintal também. Planta gosta de companhia: sempre nasce uma a mais.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 3, nome: 'Botão do Espantalho', bonus: { ouro: 8, sorte: 5, defesa: 4 } },
  },
  {
    id: 'm_festa1', tipo: 'estranho', arco: 'A Comissão de Festas', nome: 'A segunda pessoa da Comissão', de: 'quiteria', nivel: 4, minimo: 3, peso: 0.6, ouro: 70,
    abre: `
quiteria: Alto lá! Senha!
eu: Que senha?
quiteria: ...Ninguém nunca tinha perguntado. Pode entrar.
quiteria: Eu sou a Comissão de Festas. A presidente, a tesoureira e o coral.
eu: A comissão é só a senhora?
quiteria: Era! Agora somos dois. Parabéns pela posse.
quiteria: Aqui tem festa o ano inteiro. Acaba uma, começa a outra. Quem descansa é calendário de parede.
quiteria: E os mastros estão sem laço! Sem laço! Corre!
`,
    etapas: [
      { t: 'mexer', o: 'Amarre os laços em três mastros do largo', som: 'papel', pontos: [2, 5, 8].map((i) => ({ x: MASTROS[i].x, z: MASTROS[i].z, r: 2, dica: 'Amarrar o laço', gira: 0.6 })), depois: `
: Os três laços ficam tortos do mesmo jeito. Dá para chamar de estilo.
` },
      { t: 'brincar', o: 'Entre na roda e pegue o que cair do céu', fitas: 20 },
      { t: 'falar', com: 'quiteria', o: 'Faça o relatório para a Dona Quitéria', d: `
quiteria: Relatório!
> Peguei quase tudo. | comissao=tudo
  quiteria: Quase! Adorei o quase. Ninguém confia em quem pega tudo.
> Levei uma na cabeça. | comissao=cabeca
  quiteria: Ferimento em serviço. A Comissão sente orgulho e não paga nada.
> Eu só corri em círculos. | comissao=circulo
  quiteria: Isso se chama coreografia.
quiteria: Tome as suas fitinhas. Elas compram tudo na barraca. Ouro aqui não vale: não combina com laço.
` },
    ],
  },
  {
    id: 'm_festa2', tipo: 'estranho', arco: 'A Comissão de Festas', nome: 'Os penetras', de: 'quiteria', nivel: 15, minimo: 12, peso: 0.9, ouro: 230, requer: ['m_festa1'],
    abre: `
quiteria: Sumiu! A caixa de enfeites sumiu! Quarenta anos de laço!
eu: A senhora viu quem foi?
quiteria: Vi. Quatro goblins, um chapéu de festa e nenhuma vergonha.
quiteria: E a pior parte: estão dando uma festa com os meus enfeites. Sem me convidar!
eu: A senhora quer os enfeites ou o convite?
quiteria: Os dois. Nesta ordem.
`,
    etapas: [
      { t: 'luta', o: 'Entre de penetra na festa dos penetras', x: 82, z: -112, raio: 11, nivel: 15, ondas: [['goblin*3', 'goblin_arqueiro'], ['goblin*2', 'goblin_arqueiro', 'goblin!Goblin Aniversariante']], vozes: ['É festa fechada!', 'Cadê o convite?', 'Não mexe no bolo!', 'Hoje é o meu dia!'], depois: `
: O goblin de chapéu senta no chão. Na frente dele tem uma pedra com uma vela espetada.
eu: ...isso é um bolo?
: Ele faz que sim com a cabeça. É uma pedra.
` },
      { t: 'mexer', o: 'Recolha a caixa de enfeites', som: 'papel', pontos: [{ x: 84, z: -114, r: 2, dica: 'Pegar a caixa', peca: 'cai_presente', fala: ': Dentro da caixa sobrou um laço amarrado com nó de goblin. Está bem bonito.' }] },
      { t: 'falar', com: 'quiteria', o: 'Devolva os enfeites para a Dona Quitéria', d: `
quiteria: Meus laços! Estão com cheiro de goblin. Ficaram melhores.
eu: Era aniversário dele. O bolo era uma pedra.
quiteria: ...Uma pedra? Com vela?
> Com vela. | goblinho=vela
  quiteria: Que coisa mais triste. Semana que vem ele vem aqui. E eu faço um bolo de verdade.
> Eu cantei parabéns. | goblinho=cantei
  quiteria: No meio da briga? Você nasceu para esta Comissão.
> Ele disse que era festa fechada. | goblinho=fechada
  quiteria: Fechada! Festa não tem porta. Anote, que isso vai para o estatuto.
quiteria: Nesta Comissão ninguém fica de fora. Nem quem rouba a caixa.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 3, nome: 'Crachá da Comissão', bonus: { vida: 8, sorte: 6, ouro: 6 } },
  },
];
