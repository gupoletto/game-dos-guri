// Missoes do Mestre Bira: cercar a vila, aguentar o primeiro ataque, arrumar a casa e levantar a cidadela. As regras das obras ficam em ../vila.js.
export const OBRAS_HISTORIA = [
  {
    id: 'm_vila1', tipo: 'estranho', arco: 'Torto, mas firme', nome: 'Uma cerca para chamar de nossa', de: 'bira', nivel: 2, minimo: 2, peso: 0.7, ouro: 90,
    abre: `
bira: Opa! Segura aqui essa ponta da trena. Isso. Agora não solta até eu lembrar o que eu estava medindo.
bira: Prazer, Mestre Bira. Construí metade dessa vila. A metade torta.
bira: Reparou que a gente não tem muro nenhum? Goblin entra, olha, escolhe uma galinha e vai embora. Parece feira!
eu: E ninguém nunca fez uma cerca?
bira: Todo mundo fala que vai fazer. Traga madeira e um dinheirinho que eu levanto uma paliçada. Vai ficar torta, mas vai ficar firme!
`,
    etapas: [
      { t: 'obra', alvo: 'muralha', n: 1, o: 'Junte 60 de ouro e 12 madeiras e construa a muralha na prancheta do Bira' },
      { t: 'falar', com: 'bira', o: 'Mostre a muralha ao Mestre Bira', d: `
bira: Olha que beleza! Quatro portões, e três deles abrem de primeira!
bira: O portão reconhece a gente, viu? Abre para quem é da vila e fecha na cara de quem não é.
bira: E isso é só o começo. Dá para fazer torre, quartel, horta, praça com chafariz. Se cada um trouxer um pouco, isso aqui vira uma fortaleza!
` },
    ],
    item: { slot: 'cabeca', base: 'elmo', raridade: 2, nome: 'Capacete do Bira', bonus: { defesa: 6 } },
  },
  {
    id: 'm_vila2', tipo: 'estranho', arco: 'Torto, mas firme', nome: 'Visita sem convite', de: 'bira', nivel: 4, minimo: 4, peso: 0.9, ouro: 160, requer: ['m_vila1'],
    abre: `
bira: Rapaz, notícia ruim. Os goblins ficaram ofendidos com a cerca. Disseram que é falta de educação.
bira: Eles vêm aí com escada, com barril de pólvora e com um tronco que tem nome. O tronco se chama Geraldo.
eu: E o que a gente faz?
bira: Toca a corneta e segura o portão! Se ele rachar, você martela que eu ensinei. Se o do barril aparecer, bate nele longe do muro, pelo amor de Deus!
`,
    etapas: [
      { t: 'defender', n: 1, o: 'Toque a corneta na prancheta do Bira e defenda a vila' },
      { t: 'falar', com: 'bira', o: 'Conte ao Mestre Bira como foi', d: `
bira: Seguramos! Eu fiquei embaixo da mesa, mas torcendo muito!
bira: De vez em quando eles voltam. Quanto mais bonita a vila fica, mais eles querem entrar. Fazer o quê, é elogio.
bira: Se um dia a praça cair, não chora. A gente conserta. Eu sou bom nisso porque eu sempre preciso consertar o que eu faço.
` },
    ],
    item: { slot: 'mao2', base: 'escudo', raridade: 3, nome: 'Tampa do Barril do Geraldo', bonus: { defesa: 10, vida: 6 } },
  },
  {
    id: 'm_vila3', tipo: 'estranho', arco: 'Torto, mas firme', nome: 'Puxadinho', de: 'bira', nivel: 6, minimo: 6, peso: 0.7, ouro: 220, requer: ['m_vila1'],
    abre: `
bira: Eu passei na frente da sua casa e fiquei com pena. Aquilo ali é casa ou é caixa de sapato com telhado?
bira: Todo mundo merece um puxadinho! Sobe um andar, põe uma varanda, planta uma roseira. A casa começa a gostar da gente de volta.
`,
    etapas: [
      { t: 'casa', n: 2, o: 'Aumente a sua casa para o nível 2' },
      { t: 'decorar', n: 3, o: 'Coloque 3 enfeites, dentro ou fora de casa' },
      { t: 'falar', com: 'bira', o: 'Chame o Mestre Bira para ver', d: `
bira: Agora sim! Está com cara de gente! Até a porta ficou mais simpática.
bira: Casa boa não é a mais cara. É a que você conhece no escuro.
bira: Posso contar um segredo? Eu entortei uma janela de propósito. É a minha assinatura.
` },
    ],
    item: { slot: 'costas', base: 'mochila', raridade: 3, nome: 'Mochila de Ferramentas', bonus: { vida: 8 } },
  },
  {
    id: 'm_vila4', tipo: 'estranho', arco: 'Torto, mas firme', nome: 'A planta que ele guardava', de: 'bira', nivel: 14, minimo: 14, peso: 0.9, ouro: 600, requer: ['m_vila2'],
    abre: `
bira: Vou te mostrar uma coisa que eu nunca mostrei para ninguém. É um desenho que eu fiz quando era aprendiz.
bira: A praça grande, com uma fonte de três andares no meio. As torres em volta. Todo mundo passeando sem medo.
eu: É bonito. Por que você guardou?
bira: Porque está reto. Tudo retinho. Eu achei que ninguém ia acreditar que fui eu.
`,
    etapas: [
      { t: 'obra', alvo: 'centro', n: 3, o: 'Leve a praça até o nível 3 e faça a fonte' },
      { t: 'obra', alvo: 'torres', n: 2, o: 'Leve as torres até o nível 2' },
      { t: 'falar', com: 'bira', o: 'Volte ao Mestre Bira com a obra pronta', d: `
bira: É igualzinha. Espera. Igualzinha, não. A de cá está um pouquinho torta.
bira: Ficou melhor assim. No papel não tinha ninguém dentro.
bira: Obrigado, viu? Agora sai da frente que eu estou com um cisco no olho. Nos dois.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 4, nome: 'Trena do Bira', bonus: { defesa: 10, ouro: 12 } },
  },
];

// Missoes da Dona Brasa: acordar a arma com um elemento e aprender a tirar tudo dela. As regras dos encantos ficam em ../encantos.js.
export const FORJA = [
  {
    id: 'm_forja1', tipo: 'estranho', arco: 'Arma acordada', nome: 'Ela só está dormindo', de: 'ferreiro', nivel: 5, minimo: 5, peso: 0.7, ouro: 150,
    abre: `
ferreiro: Me dá essa arma aqui um instante. Hum. Boa de peso, boa de fio. Só que está dormindo.
eu: Arma dorme?
ferreiro: Dorme que ronca! Toda arma nasce com sono. A gente acorda com fogo, com gelo, com raio, com veneno. Cada uma acorda de mau humor de um jeito.
ferreiro: Traga minério e erva-de-fogo. O resto é martelo e palavrão. Os palavrões são por minha conta.
`,
    etapas: [
      { t: 'falar', com: 'ferreiro', leva: { minerio: 3, erva_fogo: 2 }, o: 'Leve 3 minérios e 2 ervas-de-fogo à Dona Brasa', d: `
ferreiro: Isso, põe aí. Agora escolhe com o que ela vai acordar. Escolhe com carinho, porque ela vai te acompanhar.
ferreiro: Espada, machado, lança, arco, cajado, tanto faz. Se você consegue segurar, eu consigo acordar.
` },
      { t: 'encantar', n: 1, o: 'Encante a sua arma na ferraria' },
      { t: 'matar', n: 8, o: 'Experimente a arma acordada em 8 inimigos' },
      { t: 'falar', com: 'ferreiro', o: 'Volte à Dona Brasa', d: `
ferreiro: Olha o brilho! Acordou bonita, acordou brava. Igual a mim de manhã.
ferreiro: Quanto mais forte o encanto, mais ele se espalha. No fim, um golpe seu vira uma tempestade inteira.
ferreiro: Só não guarda ela embaixo do travesseiro. Já aconteceu. Não quero falar sobre isso.
` },
    ],
    item: { slot: 'mao2', base: 'escudo', raridade: 3, nome: 'Avental da Dona Brasa', bonus: { defesa: 8, dano: 4 } },
  },
];
