// Missoes do convivio: a Roda da Berenice. As regras estao em ../semanal.js.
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
];
