// Missoes da Dona Cota: domar o primeiro mascote, aguentar o rodeio e descobrir o que a mula queria. As regras dos bichos ficam em ../mascotes.js.
export const DOMA = [
  {
    id: 'm_doma1', tipo: 'estranho', arco: 'A arte de domar', nome: 'Bicho tem opinião', de: 'cota', nivel: 4, minimo: 4, peso: 0.7, ouro: 60,
    abre: `
cota: Psiu! Fala baixo. Tem um Tatu-Estrela rondando o campo, para lá da vila.
cota: Dizem que ele comeu uma estrela cadente achando que era vaga-lume. E eu aqui, de joelho ruim, sem poder ir atrás.
cota: Domar não é mandar, viu? São três regras. Quando ele come, você anda. Quando ele olha, você vira poste.
eu: E a terceira?
cota: Respirar junto. Essa ninguém ensina. Mas leve cogumelo, que ajuda.
`,
    etapas: [
      { t: 'colher', alvo: 'cogumelo', n: 2, o: 'Colha 2 cogumelos para o tatu' },
      { t: 'domar', alvo: 'tatu', o: 'Chegue de mansinho e dome o Tatu-Estrela' },
      { t: 'falar', com: 'cota', o: 'Mostre o tatu à Dona Cota', d: `
cota: Olha só quem veio andando atrás de você! Nem precisou de corda.
cota: Ele come com você, luta com você e cresce com você. Faça carinho de vez em quando. Nele, não em mim.
cota: Tem outros cinco bichos encantados por aí. Cada um gosta de uma comida e tem um jeito só dele de respirar.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 2, nome: 'Apito da Dona Cota', bonus: { defesa: 6 } },
  },
  {
    id: 'm_doma2', tipo: 'estranho', arco: 'A arte de domar', nome: 'Oito segundos', de: 'cota', nivel: 7, minimo: 7, peso: 0.7, ouro: 120, requer: ['m_doma1'],
    abre: `
cota: Mascote você já tem. Agora vamos ver se você para em cima de um. Está vendo aquele cavalo ali? O nome dele é Prefeito.
cota: Já derrubou o padre, o veterinário e o prefeito de verdade. O padre durou dois segundos. Rezando.
cota: Quando ele puxar para um lado, jogue o corpo para o outro. Aguente oito segundos e ele é seu.
`,
    etapas: [
      { t: 'rodeio', bicho: 'cavalo', pelo: 4, ganha: true, nome: 'Prefeito', x: -38, z: -12, forca: 0.62, dur: 8, o: 'Monte no Prefeito e aguente 8 segundos' },
      { t: 'arrancada', n: 3, o: 'Role em cima do bicho: dê 3 arrancadas' },
      { t: 'falar', com: 'cota', o: 'Volte à Dona Cota', d: `
cota: Oito segundos! E nem despenteou. O Prefeito até abanou o rabo, e ele não abana para ninguém desde a eleição.
cota: Rédea não é para segurar o bicho, viu? É para ele saber que você está ali.
cota: Quanto mais vocês andarem juntos, mais ele entende você. Quem vira mestre das rédeas não cai nem levando pancada.
` },
    ],
    item: { slot: 'pes', base: 'botas', raridade: 3, nome: 'Botas de Oito Segundos', bonus: { velocidade: 6 } },
  },
  {
    id: 'm_doma3', tipo: 'estranho', arco: 'A arte de domar', nome: 'A que perdeu a cabeça', de: 'cota', nivel: 28, minimo: 28, peso: 0.7, ouro: 900, requer: ['m_doma2'],
    abre: `
cota: Esta aqui eu conto baixinho. De noite, no Cerrado Dourado, passa uma mula pegando fogo. Sem cabeça nenhuma.
cota: Todo mundo corre dela. Correram tanto que ninguém nunca parou para ver se ela queria alguma coisa.
cota: Ela gosta de trevo. Não me pergunte como ela come.
`,
    etapas: [
      { t: 'domar', alvo: 'mula', o: 'Dome a Mula-sem-Cabeça no Cerrado Dourado' },
      { t: 'falar', com: 'cota', o: 'Leve a mula até a Dona Cota', d: `
cota: Deixa eu ver. Está tremendo, coitada. Isso não é raiva, não. É o frio de quem passou muito tempo sem companhia.
cota: Ninguém nunca fez carinho nela porque ninguém sabia onde.
eu: Eu fiz no pescoço.
cota: Pois então. Às vezes é só isso que faltava.
` },
    ],
    item: { slot: 'costas', base: 'capa', raridade: 4, nome: 'Manta da Mula', bonus: { velocidade: 8, vida: 8 }, poder: 'explosao' },
  },
];
