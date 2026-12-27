// Missoes dos dois lugares fora do mapa: Varal de Cima (a cidade no ceu, do Altino e da irma) e Sereno Velho (a cidade no fundo do lago).
// Os lugares, os aros e os murais ficam em ../zonas.js.
import { AROS, MURAIS, NUVEM, ZONAS } from '../zonas.js';

const N = (id, dx, dz) => ({ x: NUVEM[id].x + dx, z: NUVEM[id].z + dz }), F = (dx, dz) => ({ x: ZONAS.lago.x + dx, z: ZONAS.lago.z + dz });
export const ALEM = [
  // ================================================================ Sereno Velho
  {
    id: 'm_lago1', tipo: 'estranho', arco: 'A torneira', nome: 'Pinga, pinga', de: 'nestor', nivel: 14, minimo: 11, peso: 0.9, ouro: 320,
    abre: `
nestor: Shhh. Escute.
: Plic.
nestor: Ouviu? Vem do fundo do lago. Toda noite. Faz quarenta e três anos que eu não durmo direito.
eu: O senhor já foi lá ver?
nestor: Meu joelho não deixa. Minha mulher também não. Mas o capacete de mergulho ainda presta, só falta vedar.
nestor: Gosma de slime serve. E um pouco de minério, para pesar. É para andar no fundo, não para boiar feito rolha.
`,
    etapas: [
      { t: 'falar', com: 'nestor', leva: { gosma: 6, minerio: 4 }, o: 'Leve gosma e minério ao Seu Nestor', d: `
nestor: Perfeito! Nojento, mas perfeito.
nestor: Regra do fundo: o ar acaba. Quando estiver acabando, procure uma concha que sopra bolhas e encha o peito.
nestor: O redemoinho no meio do lago leva direto para baixo. Não lute com ele. Eu lutei. Perdi as calças.
` },
      { t: 'chegar', alvo: 'lago', o: 'Nade até o redemoinho do Lago Sereno e mergulhe' },
      { t: 'falar', com: 'olegario', o: 'Procure alguém no fundo do lago', d: `
olegario: Audiência só com hora marcada! Você marcou hora?
eu: Quem é você?
olegario: Olegário, prefeito de Sereno Velho! A melhor cidade da região. Um pouquinho úmida.
eu: Ela está no fundo de um lago.
olegario: Exagero da oposição. Foi só uma torneira que ficou aberta. Já, já eu fecho.
` },
      { t: 'falar', com: 'nestor', o: 'Suba e conte ao Seu Nestor', d: `
nestor: Uma cidade inteira? Com prefeito e tudo?
eu: E com uma torneira aberta.
nestor: Quarenta e três anos! Eu troquei todas as torneiras da minha casa! Todas! Duas vezes!
` },
    ],
    item: { slot: 'pes', base: 'metal', raridade: 3, nome: 'Botas de Andar no Fundo', bonus: { defesa: 6, vida: 6 } },
  },
  {
    id: 'm_lago2', tipo: 'estranho', arco: 'A torneira', nome: 'Só as partes boas', de: 'olegario', nivel: 16, minimo: 12, peso: 0.9, ouro: 420, requer: ['m_lago1'],
    abre: `
olegario: Já que você veio, preste um serviço à cidade. Temos quatro murais de azulejo que contam a nossa gloriosa história.
olegario: Eu não me lembro muito bem do final. Leia na ordem e venha me contar.
olegario: Só as partes boas.
`,
    etapas: [
      { t: 'mexer', ordem: true, o: 'Leia os quatro murais, na ordem', pontos: [
        { ...frente(MURAIS[0]), r: 2.4, dica: 'Ler o primeiro mural', fala: ': O prefeito Olegário inaugura a maior torneira do mundo. Todos batem palmas, menos um menino, que está olhando para o ralo.' },
        { ...frente(MURAIS[1]), r: 2.4, dica: 'Ler o segundo mural', fala: ': A torneira é aberta para a festa. O menino pergunta quem vai fechar. O prefeito responde: já, já.' },
        { ...frente(MURAIS[2]), r: 2.4, dica: 'Ler o terceiro mural', fala: ': Água no tornozelo. Água no joelho. O prefeito está na mesa do banquete, de guardanapo no pescoço.' },
        { ...frente(MURAIS[3]), r: 2.4, dica: 'Ler o último mural', fala: `
: O povo vai embora de barco, acenando. Na praça ficou uma pessoa só, com o braço esticado para a torneira.
: Embaixo, alguém riscou com a unha: eu ia fechar.` },
      ] },
      { t: 'falar', com: 'olegario', o: 'Conte ao prefeito como a história termina', d: `
eu: No fim, todo mundo foi embora. Só ficou você.
olegario: Eu ia fechar. Eu ia mesmo. Eu só queria terminar a sobremesa.
olegario: E eles? A dona da padaria? O menino do ralo?
eu: Foram de barco. Estavam acenando.
olegario: Acenando. Então ninguém se afogou.
olegario: Faz cem anos que eu não tenho coragem de perguntar.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 3, nome: 'Azulejo do Menino do Ralo', bonus: { regen: 2, sorte: 6 } },
  },
  {
    id: 'm_lago3', tipo: 'estranho', arco: 'A torneira', nome: 'O último decreto', de: 'olegario', nivel: 19, minimo: 15, peso: 1.1, ouro: 700, requer: ['m_lago2'],
    abre: `
olegario: Chega de já, já. Hoje eu fecho aquela torneira!
eu: Finalmente.
olegario: Só tem um probleminha. Eu assinei um decreto: ninguém encosta na torneira além do prefeito. E construí um zelador para cumprir.
eu: Mas o prefeito é você.
olegario: Ele não enxerga fantasma. E é muito literal. Eu me orgulho e me arrependo.
olegario: Eu dei um nome a ele. Toninho. Ninguém chama aquele coitado pelo nome faz cem anos.
`,
    etapas: [
      { t: 'matar', alvo: 'estatua_viva', n: 4, o: 'Abra caminho: vença 4 Estátuas com Pressa' },
      { t: 'chefe', alvo: 'zelador', chama: 'Toninho', o: 'Enfrente o Zelador das Águas e chame-o pelo nome', resposta: 'Toninho ouviu. Toninho... pode descansar?' },
      { t: 'mexer', o: 'Feche a torneira', som: 'porta', pontos: [{ ...F(0, -57.2), r: 3.6, dica: 'Fechar a torneira', gira: true, fala: `
: Você puxa a corrente da roda. Cem anos de ferrugem reclamam de uma vez.
: A água para. Pela primeira vez, o fundo do lago fica em silêncio.` }] },
      { t: 'falar', com: 'olegario', o: 'Fale com o prefeito Olegário', d: `
olegario: Parou. Você ouviu isso? Eu não ouvi nada! Que maravilha, eu não ouvi nada!
eu: Acabou, prefeito.
olegario: Então eu posso ir. Tem um barco que saiu faz cem anos, e eu estou um pouquinho atrasado.
olegario: Se perguntarem por mim, diga que eu fechei.
olegario: Não. Diga que nós fechamos.
` },
      { t: 'falar', com: 'nestor', o: 'Volte à margem e fale com o Seu Nestor', d: `
nestor: Shhh. Escute.
eu: Não estou ouvindo nada.
nestor: Nem eu! Nem eu! Quarenta e três anos!
nestor: Tome, reforcei o seu capacete. Agora ele guarda ar para passear.
nestor: Que silêncio bom. Será que eu consigo dormir sem o barulhinho?
` },
    ],
    item: { slot: 'costas', base: 'capa', raridade: 4, nome: 'Faixa de Prefeito', bonus: { defesa: 8, vida: 8 }, poder: 'gelo' },
  },
  // ================================================================ Varal de Cima
  {
    id: 'm_ceu1', tipo: 'estranho', arco: 'Varal de Cima', nome: 'Caiu uma meia do céu', de: 'altino', nivel: 18, minimo: 14, peso: 0.9, ouro: 480, requer: ['m_alto4'],
    abre: `
altino: Caiu uma meia na minha cabeça! Olhei para cima por reflexo. Fiquei tonto, mas olhei!
altino: Ela veio com etiqueta: favor devolver ao Varal de Cima.
eu: O que é o Varal de Cima?
altino: Não faço ideia. Mas li o nome e minhas orelhas gelaram, do jeito que gelam no vento alto.
altino: Ao norte da oficina tem uma corrente de ar que não acaba nunca. Suba por ela até o fim. Você leva a meia, eu fico com o susto.
`,
    etapas: [
      { t: 'chegar', alvo: 'ceu', o: 'Plane na corrente de ar ao norte da oficina e suba até as nuvens' },
      { t: 'falar', com: 'celeste', o: 'Devolva a meia a quem cuida do lugar', d: `
celeste: Uma visita! De baixo! Faz dez anos que ninguém sobe!
eu: Vim devolver uma meia.
celeste: Tudo o que o vento leva vem parar aqui. Meia, lençol, chapéu, carta de amor. A gente lava, passa e espera o dono.
celeste: Quem fez essas suas asas? Essa costura torta. Eu conheço essa costura.
eu: Foi o Altino.
celeste: Ele está bem? Ele come direito? Esqueça. Não diga que eu perguntei.
` },
    ],
    item: { slot: 'pes', base: 'pelo', raridade: 3, nome: 'Meias que Caíram do Céu', bonus: { velocidade: 6, regen: 1 } },
  },
  {
    id: 'm_ceu2', tipo: 'estranho', arco: 'Varal de Cima', nome: 'Roupa suja se lava nas nuvens', de: 'celeste', nivel: 20, minimo: 15, peso: 0.9, ouro: 560, requer: ['m_ceu1'],
    abre: `
celeste: Os urubus aprenderam a roubar prendedor! Levam a roupa do varal e ainda saem se achando elegantes.
celeste: Tem cinco peças jogadas pelas ilhas. Recolha para mim, antes que virem ninho.
celeste: Vá pelas pontes, ou voando. Se cair, não se preocupe: as nuvens devolvem.
`,
    etapas: [
      { t: 'mexer', o: 'Recolha 5 peças de roupa pelas ilhas', pontos: [
        { ...N('pipas', 9, -1), r: 2, peca: 'roupa_solta', dica: 'Recolher a camisa' }, { ...N('rua', -9.5, 6), r: 2, peca: 'roupa_solta', dica: 'Recolher o lençol' },
        { ...N('bosque', -11, -4), r: 2, peca: 'roupa_solta', dica: 'Recolher a calça' }, { ...N('estatuas', 5, -10.5), r: 2, peca: 'roupa_solta', dica: 'Recolher o cachecol' },
        { ...N('raios', -4, -12), r: 2, peca: 'roupa_solta', dica: 'Recolher a toalha' },
      ] },
      { t: 'matar', alvo: 'urubu', n: 5, o: 'Espante 5 Urubus de Varal' },
      { t: 'falar', com: 'celeste', o: 'Leve a roupa à Dona Celeste', d: `
celeste: Camisa, lençol, calça, toalha. E isto.
: É um cachecol de criança, vermelho, com um nome bordado: Altino.
eu: Ele morou aqui?
celeste: Ele nasceu aqui. É meu irmão. O menino que voava melhor que o vento.
celeste: Um dia errou um pouso. Nem foi grave. Mas teve tanta vergonha de sentir medo que desceu e nunca mais subiu.
celeste: Fizemos até uma estátua. O escultor pediu uma foto do rosto, e ele nunca mandou.
` },
    ],
    item: { slot: 'cabeca', base: 'gorro', raridade: 3, nome: 'Touca de Secar Nuvem', bonus: { mana: 8, regen: 1.5 } },
  },
  {
    id: 'm_ceu3', tipo: 'estranho', arco: 'Varal de Cima', nome: 'A volta do menino', de: 'pipo', nivel: 21, minimo: 16, peso: 0.9, ouro: 600, requer: ['m_ceu1'],
    abre: `
pipo: Ei! Você voa de verdade ou só cai com estilo?
eu: Depende do dia.
pipo: Tem uma prova com dez aros em volta da cidade! O recorde é do Altino. Onze segundos! Ninguém nunca chegou perto!
pipo: Suba no vento aqui do meu quintal e passe no primeiro. Cada aro tem um sopro preso dentro, que joga você para o próximo.
`,
    etapas: [
      { t: 'aros', aros: AROS, tempo: 14, o: 'Planando, passe pelos 10 aros em volta da cidade' },
      { t: 'falar', com: 'pipo', o: 'Volte ao quintal do Pipo', d: `
pipo: Você fez a volta inteira! A Dona Celeste derrubou a xícara!
eu: Bati o recorde?
pipo: Nem de longe! Mas foi a melhor queda com estilo que eu já vi.
pipo: Quando você descer, conte para o Altino que o recorde dele está enferrujando.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 3, nome: 'Rabiola da Sorte', bonus: { velocidade: 7, sorte: 5 } },
  },
  {
    id: 'm_ceu4', tipo: 'estranho', arco: 'Varal de Cima', nome: 'Trovão entupido', de: 'celeste', nivel: 23, minimo: 18, peso: 1, ouro: 720, requer: ['m_ceu2'],
    abre: `
celeste: Três para-raios, três trovões entupidos. Faz semanas que não descarregam, e os trovinhos fizeram casa lá dentro.
celeste: Bata em cada um, na ordem. Quando o cabelo arrepiar, prepare-se.
`,
    etapas: [
      { t: 'mexer', ordem: true, som: 'raio', o: 'Bata nos três para-raios, na ordem', pontos: [{ ...N('raios', -7, 8), r: 2.4, dica: 'Bater no primeiro para-raios', raio: true }, { ...N('raios', 8, 6), r: 2.4, dica: 'Bater no segundo para-raios', raio: true }, { ...N('raios', 0, -6.8), r: 2.4, dica: 'Bater no último para-raios', raio: true }] },
      { t: 'luta', o: 'Aguente a tempestade no Campo dos Para-raios', ...N('raios', 1, 0), raio: 13, nivel: 23, ondas: [['trovinho*3'], ['trovinho*2', 'nuvem_brava*2'], ['nuvem_brava*2', 'trovinho!Trovão Júnior']] },
      { t: 'falar', com: 'celeste', o: 'Avise a Dona Celeste', d: `
celeste: Agora sim! Chuva na hora certa, roupa seca na hora certa.
celeste: Só falta uma coisa. Lá no alto, no ninho grande, mora o Urubu-Rei. É ele que manda os outros roubarem.
celeste: E é estranho. Ele só rouba roupa do tamanho de um menino.
` },
    ],
    item: { slot: 'mao2', base: 'escudo', raridade: 4, nome: 'Tampa de Trovão', bonus: { defesa: 9, critico: 4 }, poder: 'cadeia' },
  },
  {
    id: 'm_ceu5', tipo: 'estranho', arco: 'Varal de Cima', nome: 'De olhos fechados', de: 'celeste', nivel: 26, minimo: 20, peso: 1.3, ouro: 1100, requer: ['m_ceu4'],
    abre: `
celeste: Passei a noite pensando no Urubu-Rei. Quando o Altino era pequeno, ele criou um filhote de urubu numa caixa de sapato.
eu: Como se chamava?
celeste: Penacho. Dormia enrolado no cachecol dele.
celeste: Se for ele, não está roubando. Está procurando. Chame pelo nome.
`,
    etapas: [
      { t: 'chefe', alvo: 'urubu_rei', chama: 'Penacho', o: 'Suba ao ninho, enfrente o Urubu-Rei e chame-o pelo nome', resposta: 'Crá? ...Cachecol?' },
      { t: 'falar', com: 'altino', o: 'Desça e conte tudo ao Altino', d: `
eu: Sua irmã perguntou se você come direito.
altino: Eu não tenho irmã. Eu... Celeste. A Celeste. Ela roncava!
eu: E o Penacho ainda procura você.
altino: Ele está vivo? Aquele frango careca está vivo?
altino: Me dê a mão. Não, a mão não! Vá na frente. Eu subo de olhos fechados. Se eu gritar, é de alegria. Principalmente.
` },
      { t: 'falar', com: 'altino', o: 'Suba de novo e encontre o Altino na praça', d: `
altino: Já posso abrir?
eu: Pode.
altino: É mais alto do que eu lembrava. E mais bonito do que o bilhete dizia.
celeste: Você está magro.
altino: Eu voei, Celeste. Vim gritando, mas voei!
celeste: O recorde ainda é seu, cabeçudo. Venha. O café está na mesa.
: No jardim, alguém finalmente pôs um rosto na estátua. Ela está de olhos fechados, e sorrindo.
` },
    ],
    item: { slot: 'costas', base: 'capa', raridade: 4, nome: 'Cachecol do Penacho', bonus: { velocidade: 9, critico: 6, regen: 2 }, poder: 'explosao' },
  },
];
/** Um passo na frente do mural, para ler de frente. */
function frente(m) { return { x: m.x + Math.sin(m.r) * 1.7, z: m.z + Math.cos(m.r) * 1.7 }; }
