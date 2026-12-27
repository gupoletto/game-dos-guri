// Missoes da Dona Marola, no Porto dos Guris: nadar, ganhar a canoa, achar as ilhas, chegar ao navio e trazer o avo dela para a janta.
// Os numeros dos barcos ficam em ../barcos.js; as ilhas, em ../ilhas.js.
import { marco } from './lugares.js';
const M = (id, dx = 0, dz = 0) => { const m = marco(id); return { x: m.x + dx, z: m.z + dz }; };
export const SEM_MAR = 'm_mar5';   // quem termina esta sabe onde fica o casco do navio
export const MARE = [
  {
    id: 'm_mar1', tipo: 'estranho', arco: 'O mar lembra', nome: 'Gente que boia', de: 'marola', nivel: 6, minimo: 4, peso: 0.7, ouro: 70,
    abre: `
marola: Opa! Pé no chão, cara de quem nunca engoliu água salgada. Você sabe nadar?
eu: Sei boiar. Um pouco. De costas.
marola: Boiar é metade do serviço! A outra metade é não ter pressa. O mar não gosta de gente apressada.
marola: Está vendo aquela boia vermelha? Vá até lá e volte. Se cansar, pare e boie. Se afundar, me avise.
`,
    etapas: [
      { t: 'ir', x: -428, z: -12, raio: 5, o: 'Nade até a boia, ao lado do píer' },
      { t: 'falar', com: 'marola', leva: { madeira: 8 }, barco: 1, o: 'Leve 8 madeiras à Dona Marola', d: `
marola: Voltou molhado e vivo. Já é mais do que eu esperava!
marola: Com essa madeira eu termino uma canoa que está no estaleiro desde o verão passado. Pronto. É sua.
eu: Minha? De graça?
marola: Barco parado apodrece. Gente parada também. Vá, reme um pouco!
` },
      { t: 'velejar', n: 120, o: 'Chame a canoa na água e reme 120 metros' },
      { t: 'falar', com: 'marola', o: 'Volte à Dona Marola', d: `
marola: Remou torto, mas remou! No mar, torto também chega.
marola: Quando quiser um barco maior, fale comigo. Eu construo jangada, saveiro... e só nunca construí um navio.
marola: O último navio que saiu daqui não voltou. Mas isso é conversa para outro dia.
` },
    ],
    item: { slot: 'cabeca', base: 'bone', raridade: 2, nome: 'Boné de Remador', bonus: { vida: 6 } },
  },
  {
    id: 'm_mar2', tipo: 'estranho', arco: 'O mar lembra', nome: 'Sombra e coco', de: 'marola', nivel: 9, minimo: 7, peso: 0.8, ouro: 140, requer: ['m_mar1'],
    abre: `
marola: Tenho nove ilhas neste mapa e nenhuma coragem de conferir. O joelho não deixa.
marola: A mais perto fica para lá do porto, no rumo do pôr do sol. Dizem que tem sombra, tem coco e tem caranguejo mandando em tudo.
marola: Me traga umas conchas de lá. Concha de ilha guarda o barulho. Eu durmo melhor.
`,
    etapas: [
      { t: 'ilha', alvo: 'coqueiros', o: 'Chegue à Ilha dos Coqueiros de canoa' },
      { t: 'falar', com: 'marola', leva: { concha: 4 }, o: 'Leve 4 conchas à Dona Marola', d: `
marola: Deixa eu ouvir. Ah... é isso mesmo. Esta aqui lembra de uma tempestade.
eu: Concha lembra das coisas?
marola: Em terra as coisas somem, você sabe. No mar, não. O mar guarda tudo o que cai nele. Só não devolve arrumado.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 2, nome: 'Concha que Ronca', bonus: { regen: 1, vida: 5 } },
  },
  {
    id: 'm_mar3', tipo: 'estranho', arco: 'O mar lembra', nome: 'Carta não se afoga', de: 'marola', nivel: 13, minimo: 10, peso: 0.8, ouro: 260, requer: ['m_mar2'],
    abre: `
marola: Você reparou que tem garrafa boiando por aí? Com papel dentro?
marola: É o correio do mar. Demora uns oitenta anos, mas chega.
marola: Eu procuro uma carta. Não vou dizer de quem. Pesque três garrafas e me conte o que elas dizem.
`,
    etapas: [
      { t: 'garrafa', n: 3, o: 'Pegue 3 garrafas que boiam no mar' },
      { t: 'falar', com: 'marola', o: 'Conte à Dona Marola o que leu', d: `
marola: Leia de novo a última. Devagar.
marola: Não. Não é a letra dele. A letra dele era feia, mas era uma feiura diferente.
eu: Dele quem?
marola: Do meu avô. Saiu para comprar sal e disse que voltava para a janta. Eu tinha seis anos. Guardei o prato.
` },
    ],
    item: { slot: 'pes', base: 'botas', raridade: 3, nome: 'Botas de Carteiro do Mar', bonus: { velocidade: 6 } },
  },
  {
    id: 'm_mar4', tipo: 'estranho', arco: 'O mar lembra', nome: 'Barco sem nome', de: 'marola', nivel: 17, minimo: 14, peso: 0.9, ouro: 480, requer: ['m_mar3'],
    abre: `
marola: Os piratas deram para raspar o nome dos barcos dos outros. Barco sem nome não sabe voltar para casa.
marola: Levaram o Teimoso, o Dona Benta e o Só Mais Uma Volta. Tudo barco que eu fiz!
marola: Três piratas a menos já dava para dormir. E leve canhão, que conversa eu já tentei.
`,
    etapas: [
      { t: 'matar', alvo: 'navio_pirata', n: 3, o: 'Afunde 3 barcos piratas' },
      { t: 'falar', com: 'marola', leva: { dobrao: 5 }, o: 'Leve 5 dobrões à Dona Marola', d: `
marola: Estes dobrões vão virar tinta. Vou escrever o nome de volta em cada casco, bem grande.
marola: Um nome bem pintado aguenta sal, sol e maré. É assim que se segura uma coisa no mundo.
marola: Escolha um nome para o seu barco também. Coisa que tem nome dá trabalho de esquecer.
` },
    ],
    item: { slot: 'costas', base: 'capa', raridade: 3, nome: 'Vela de Estimação', bonus: { velocidade: 5, defesa: 5 } },
  },
  {
    id: 'm_mar5', tipo: 'estranho', arco: 'O mar lembra', nome: 'O navio sem mar', de: 'marola', nivel: 26, minimo: 24, peso: 1.1, ouro: 1200, requer: ['m_mar4'],
    abre: `
marola: Sabe aquele navio encalhado no meio do mato, a leste daqui? Todo mundo ri dele. Eu não rio.
marola: Ele é do meu avô. O mar ficava ali quando ele estacionou. Depois o mar foi embora, como tudo que alguém esquece.
marola: Se o casco ainda presta, eu monto um navio de verdade. Dê uma olhada para mim. Eu nunca consegui entrar.
`,
    etapas: [
      { t: 'mexer', o: 'Examine o navio encalhado', pontos: [
        { ...M('navio', -5.4, 4.2), r: 2.2, dica: 'Bater no casco', fala: ': Madeira firme, sem um cupim. Alguém passou óleo nela durante anos, esperando a maré subir.' },
        { ...M('navio', 5.8, 3.2), r: 2.2, dica: 'Limpar a placa do nome', fala: ': Debaixo do limo aparece o nome do navio, letra por letra: "Já Volto".' },
        { ...M('navio', 0.6, -6.6), r: 2.2, dica: 'Ler o diário de bordo', fala: `
: "Dia 1. Estacionei. Dia 2. Cadê o mar? Dia 40. Vou procurar o mar a pé, que ele não deve ter ido longe."
: "Dia 41. Arranjei outro barco. Já volto para a janta. Assinado: Capitão Barnabé."` },
      ] },
      { t: 'falar', com: 'marola', o: 'Conte à Dona Marola sobre o navio', d: `
marola: "Já Volto". Era o nome do navio e era a desculpa dele.
marola: O casco presta. Então está decidido: traga o material e eu ponho esse navio na água. Com quatro canhões de cada lado!
marola: Ele procurou o mar para voltar para casa. Agora o mar vai ter que ajudar.
` },
    ],
    item: { slot: 'peito', base: 'couro', raridade: 3, nome: 'Casaco de Imediato', bonus: { defesa: 8, vida: 6 } },
  },
  {
    id: 'm_mar6', tipo: 'estranho', arco: 'O mar lembra', nome: 'A janta esfriou', de: 'marola', nivel: 31, minimo: 28, peso: 1.4, ouro: 2200, requer: ['m_mar5'],
    abre: `
marola: Os pescadores falam de um navio que brilha verde, lá no mar do leste. Aparece, dá um tiro e pergunta as horas.
marola: Chamam ele de O Atrasado.
eu: A senhora acha que é...
marola: Eu não acho nada. Mas pus o prato na mesa hoje de manhã, e a mão foi sozinha.
marola: Quando ele estiver fraco, chame pelo nome. É Barnabé. Fale alto, que ele sempre foi meio surdo.
`,
    etapas: [
      { t: 'chefe', alvo: 'navio_fantasma', chama: 'Barnabé', o: 'Enfrente O Atrasado no mar do leste', resposta: 'Barnabé... sou eu. Que horas são? A janta já esfriou?' },
      { t: 'falar', com: 'marola', o: 'Conte à Dona Marola quem era', d: `
marola: Ele perguntou da janta?
marola: Esfriou, vô. Esfriou faz sessenta e um anos. Mas eu esquento.
: Ela põe dois pratos na mesa da palafita. Lá fora, por um instante, a água fica verde e bem quieta.
marola: Pronto. Agora ele chegou.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 4, nome: 'Relógio do Atrasado', bonus: { velocidade: 8, critico: 5 }, poder: 'cadeia' },
  },
  {
    id: 'm_mar7', tipo: 'estranho', arco: 'O mar lembra', nome: 'Cabia num balde', de: 'marola', nivel: 35, minimo: 32, peso: 1.5, ouro: 3000, requer: ['m_mar6'],
    abre: `
marola: Achei uma coisa nas gavetas do vô. A foto de um polvinho dentro de um balde. Atrás está escrito: "Filomena, minha tripulante".
marola: Quando ele foi embora, soltaram a Filomena no mar. Ela era deste tamanhinho.
eu: E de que tamanho ela está agora?
marola: Sabe as oito pedras que chamam de Dentes do Kraken? Então. Chame pelo nome. E leve bastante bala de canhão, por educação.
`,
    etapas: [
      { t: 'chefe', alvo: 'kraken', chama: 'Filomena', o: 'Enfrente o Kraken nos Dentes do Kraken', resposta: 'Blub? ...Blub!' },
      { t: 'falar', com: 'marola', o: 'Conte à Dona Marola sobre a Filomena', d: `
marola: Ela reconheceu o nome? Sabia! Polvo tem três corações, em algum deles a gente fica.
marola: Está vendo aquelas bolhas perto do píer? Chegaram hoje cedo. E sumiu um balde meu.
eu: Ela cabe no balde?
marola: Nem uma unha. Mas dorme abraçada nele.
` },
    ],
    item: { slot: 'mao2', base: 'escudo', raridade: 4, nome: 'Tampa do Balde da Filomena', bonus: { defesa: 10, vida: 8 }, poder: 'gelo' },
  },
  {
    id: 'm_mar8', tipo: 'estranho', arco: 'O mar lembra', nome: 'O mapa inteiro', de: 'marola', nivel: 36, minimo: 20, peso: 1.6, ouro: 3600, requer: ['m_mar4'],
    abre: `
marola: Lembra do meu mapa de nove ilhas? Está todo a lápis. Mapa a lápis é boato.
marola: Pise em cada uma. As nove. Quando você voltar, eu passo a caneta.
marola: Tem uma de fogo e tem uma onde o vento carrega chapéu. Vá com o barco em ordem.
`,
    etapas: [
      { t: 'ilha', n: 9, o: 'Descubra as 9 ilhas' },
      { t: 'falar', com: 'marola', o: 'Leve as notícias à Dona Marola', d: `
marola: Nove. Você pisou nas nove!
: Ela molha a caneta e contorna as ilhas, uma por uma, sem tremer.
marola: Meu avô deixou este mapa pela metade. Você terminou. Ponha seu nome aqui no canto, {nome}.
marola: Pronto. Agora, se um dia esquecerem de você em terra, o mar sabe quem é.
` },
    ],
    item: { slot: 'cabeca', base: 'coroa', raridade: 4, nome: 'Coroa da Capitania', bonus: { velocidade: 6, sorte: 8 }, poder: 'explosao' },
  },
];
