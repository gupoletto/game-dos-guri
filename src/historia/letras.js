// Missoes da magia: a Dona Zulmira ensina a desenhar as runas. As pedras ficam em lugares.js (PEDRAS) e as magias em ../magias.js.
export const LETRAS = [
  {
    id: 'e_letra', tipo: 'estranho', arco: 'As nove letras', nome: 'A letra que acende', de: 'zulmira', nivel: 3, minimo: 3, peso: 0.6, ouro: 50,
    abre: `
zulmira: Eu vi! Você, acendendo uma luz com a ponta do dedo!
eu: Eu nunca fiz isso.
zulmira: Fez, sim. Só não chegou a hora ainda. O tempo é uma bagunça dentro desta tenda.
zulmira: Aqui atrás dorme uma pedra antiga, com uma letra que brilha. Encoste nela e copie o desenho, num traço só.
`,
    etapas: [
      { t: 'aprender', alvo: 'luz', o: 'Copie a runa da pedra atrás da tenda' },
      { t: 'magia', alvo: 'luz', n: 2, o: 'Desenhe a Runa da Luz e lance os vaga-lumes' },
      { t: 'falar', com: 'zulmira', o: 'Mostre os vaga-lumes à Zulmira', d: `
zulmira: Vaga-lumes! Que alívio. Da última vez que ensinei alguém, vieram abelhas.
zulmira: Antes das letras da gente, o povo antigo escrevia na pedra. Cada letra acordava uma coisa: a luz, o trovão, o mar.
eu: Quantas letras existem?
zulmira: Nove. As outras oito dormem espalhadas por aí. E capricha no traço, viu? Magia é vaidosa: sai mais forte quando sai bonita.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 2, nome: 'Vaga-lume no Pote', bonus: { regen: 1 } },
  },
  {
    id: 'e_raio', tipo: 'estranho', arco: 'As nove letras', nome: 'Torto e com pressa', de: 'zulmira', nivel: 5, minimo: 5, peso: 0.6, ouro: 90, requer: ['e_letra'],
    abre: `
zulmira: A primeira letra é um carinho. A segunda é uma bronca do céu. Quer?
zulmira: A pedra do trovão fica no meio do mato. Desenhe o raio do jeito que ele cai: torto e com pressa.
`,
    etapas: [
      { t: 'aprender', alvo: 'raio', o: 'Copie a runa da pedra do trovão' },
      { t: 'magia', alvo: 'raio', n: 3, o: 'Chame 3 trovoadas' },
      { t: 'falar', com: 'zulmira', o: 'Volte à tenda da Zulmira', d: `
zulmira: Eu ouvi daqui! Caiu um raio bem no meu varal. Tem uma ceroula minha voando até agora.
zulmira: Está perdoado. Varal a gente compra. Talento, não.
` },
    ],
    item: { slot: 'anel', base: 'anel', raridade: 3, nome: 'Prendedor do Varal', bonus: { mana: 14 }, poder: 'cadeia' },
  },
  {
    id: 'e_nove', tipo: 'estranho', arco: 'As nove letras', nome: 'As nove letras', de: 'zulmira', nivel: 28, minimo: 6, peso: 0.6, ouro: 900, requer: ['e_raio'],
    abre: `
zulmira: Duas letras acesas. Faltam sete. Ninguém acende as nove desde que o poço era só um poço.
eu: E o que acontece com quem acende todas?
zulmira: Não sei. Nunca deu tempo de perguntar. Vá, e depois me conta!
`,
    etapas: [
      { t: 'aprender', n: 9, o: 'Aprenda as nove runas' },
      { t: 'falar', com: 'zulmira', o: 'Conte à Zulmira o que acontece', d: `
zulmira: As nove! Espera. A bola está fazendo uma coisa nova. Ela está vendo o AGORA!
zulmira: Eu vejo uma pessoa muito teimosa, dentro de uma tenda, que aprendeu a escrever no céu.
: A bola de cristal acende. Por um instante, nove letras giram no teto da tenda.
zulmira: Leve isto. Era do povo antigo. Agora quem escreve é você.
` },
    ],
    item: { slot: 'arma', base: 'minha', raridade: 4, nome: 'Pena das Nove Letras', bonus: { mana: 20 }, poder: 'eco' },
  },
];
