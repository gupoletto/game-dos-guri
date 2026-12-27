// Missoes do Altino, a oeste da vila: gancho, asas de lona, luvas e o bilhete no alto do moinho.
// Os numeros dos aparelhos ficam em ../alto.js. Os poleiros (`alvo` de `poleiro`) tambem.
export const ALTURAS = [
  {
    id: 'm_alto1', tipo: 'estranho', arco: 'Pé no chão', nome: 'Medo de altura', de: 'altino', nivel: 5, minimo: 4, peso: 0.7, ouro: 60,
    abre: `
altino: Pare aí! Não chegue perto da torre! Ela tem onze metros. Onze!
eu: Quem construiu?
altino: Eu. De olhos fechados.
altino: Eu invento aparelhos de subir. O problema é que alguém precisa testar, e eu fico tonto em cima de tapete.
altino: Me traga umas madeiras para o cabo e eu termino o gancho. Depois você sobe, e eu olho para o outro lado.
`,
    etapas: [
      { t: 'falar', com: 'altino', leva: { madeira: 6 }, alto: 'gancho', o: 'Leve 6 madeiras ao Altino', d: `
altino: Perfeito! Aqui está. Gancho, corda e um pedido de desculpas por escrito.
altino: Mire na bandeirinha vermelha, lance e segure firme. Ele puxa sozinho.
altino: Não me conte como é lá em cima. Se eu perguntar, minta.
` },
      { t: 'poleiro', alvo: 'treino', o: 'Olhe para a bandeira da torre e lance o gancho' },
      { t: 'falar', com: 'altino', o: 'Desça e conte ao Altino', d: `
altino: Já desceu? Todos os ossos? Conte de novo.
eu: É bonito lá em cima. Dá para ver a vila inteira.
altino: Eu pedi para mentir!
altino: Existem bandeirinhas dessas pelo mundo todo. E em cada uma, dizem, tem uma pena dourada. Não fui eu que pus. Eu jamais.
` },
    ],
    item: { slot: 'cabeca', base: 'elmo', raridade: 2, nome: 'Capacete de Quem Não Sobe', bonus: { defesa: 4 } },
  },
  {
    id: 'm_alto2', tipo: 'estranho', arco: 'Pé no chão', nome: 'Asas de segunda mão', de: 'altino', nivel: 8, minimo: 6, peso: 0.8, ouro: 120, requer: ['m_alto1'],
    abre: `
altino: Tive um sonho horrível. Eu estava voando.
eu: E aí?
altino: E aí que eu estava gostando! Acordei debaixo da cama.
altino: Mas o desenho das asas ficou pronto. Só falta pena de verdade para acertar o equilíbrio. Traga três, daquelas douradas.
`,
    etapas: [
      { t: 'pena', n: 3, o: 'Encontre 3 penas douradas no alto dos poleiros' },
      { t: 'falar', com: 'altino', alto: 'asas', o: 'Leve as penas ao Altino', d: `
altino: Que lindas. Leves. Tire de perto de mim.
altino: Pronto! Asas de lona. O tecido é de uma barraca, então elas cheiram um pouco a salsicha.
altino: Pule e, no meio do pulo, pule de novo. Elas abrem. O ventilador ali do lado empurra você para cima. Eu liguei com uma vara comprida.
` },
      { t: 'planar', n: 150, o: 'Plane 150 metros. O ventilador ajuda a subir' },
      { t: 'falar', com: 'altino', o: 'Volte ao Altino', d: `
altino: Eu ouvi um grito de alegria passando por cima da oficina. Era você?
eu: Era.
altino: Curioso. Eu reconheci o grito.
altino: Esqueça. Deve ter sido o vento.
` },
    ],
    item: { slot: 'pes', base: 'botas', raridade: 2, nome: 'Botas de Aterrissar', bonus: { velocidade: 4 } },
  },
  {
    id: 'm_alto3', tipo: 'estranho', arco: 'Pé no chão', nome: 'Mão que não solta', de: 'altino', nivel: 12, minimo: 9, peso: 0.8, ouro: 220, requer: ['m_alto2'],
    abre: `
altino: Gancho falha. Asa rasga. Agora, mão não! A mão está sempre no fim do braço. Eu conferi.
altino: Quero fazer umas luvas que grudam em pedra. Com unha de bicho por dentro.
altino: Me traga as presas. Eu fico aqui, segurando o chão.
`,
    etapas: [
      { t: 'falar', com: 'altino', leva: { presa: 6, minerio: 4 }, alto: 'luvas', o: 'Leve 6 presas e 4 minérios ao Altino', d: `
altino: Luvas prontas! Testei na parede da oficina. Subi um palmo. Foi emocionante.
altino: É só empurrar o corpo contra o barranco, contra a pedra ou contra o tronco. As luvas fazem o resto.
altino: Só preste atenção no fôlego. Quando a mão cansa, ela não avisa: ela abre.
` },
      { t: 'escalar', n: 25, o: 'Escale 25 metros de barranco, pedra ou tronco' },
      { t: 'falar', com: 'altino', o: 'Conte ao Altino', d: `
altino: Vinte e cinco metros. Isso dá sessenta e dois Altinos deitados.
eu: Você nunca quis subir?
altino: Toda noite. Aí eu acordo.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 2, nome: 'Unha de Parede', bonus: { vida: 8, defesa: 3 } },
  },
  {
    id: 'm_alto4', tipo: 'estranho', arco: 'Pé no chão', nome: 'O dia em que Altino olhou para baixo', de: 'altino', nivel: 16, minimo: 12, peso: 1, ouro: 420, requer: ['m_alto3'],
    abre: `
altino: Preciso confessar uma coisa. O desenho das asas não é meu.
altino: Um dia eu acordei com ele no bolso. A letra é minha, a mancha de café é minha. Mas eu não lembro de ter desenhado nada.
altino: Atrás está escrito: procurar no alto do moinho. Eu li isso e deitei no chão por duas horas.
eu: Quer que eu procure?
altino: Quero que você procure, desça e me conte devagar. Com intervalos.
`,
    etapas: [
      { t: 'poleiro', alvo: 'moinho', o: 'Procure no alto do Moinho Parado' },
      { t: 'falar', com: 'altino', o: 'Conte ao Altino, devagar', d: `
eu: Tinha uma caixa. Dentro dela, um bilhete.
altino: Leia. Mas leia sentado.
eu: Se eu esquecer de novo: você voava. Era o melhor de todos. Não foi a queda que doeu. Foi parar.
altino: A letra é minha.
altino: Então eu não tenho medo de altura. Eu tenho medo de lembrar como era bom.
altino: Faça uma coisa por mim. Plane por cima da oficina, bem bonito. Eu vou olhar. Desta vez eu juro que vou olhar.
` },
      { t: 'planar', n: 250, o: 'Plane 250 metros para o Altino ver' },
      { t: 'falar', com: 'altino', o: 'Pergunte se ele olhou', d: `
altino: Eu olhei! Subi num caixote e olhei o tempo inteiro!
eu: Que altura tem o caixote?
altino: Quarenta centímetros. Foi lindo.
altino: Amanhã eu tento dois caixotes.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 3, nome: 'Bilhete do Moinho', bonus: { velocidade: 5, critico: 4, regen: 1.5 } },
  },
];
