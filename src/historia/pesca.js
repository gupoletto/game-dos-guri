// Missoes da pesca: Seu Lorota, a cozinha do Pipoca, a traira do Ze do Saco, o peixe que voa e o Jurandir. As regras estao em ../pesca.js.
export const PESCARIAS = [
  {
    id: 'm_pesca1', tipo: 'estranho', arco: 'História de pescador', nome: 'Deste tamanho!', de: 'lorota', nivel: 3, minimo: 2, peso: 0.7, ouro: 70,
    abre: `
lorota: Ontem eu peguei um peixe deste tamanho!
eu: Isso é um palmo.
lorota: Um palmo entre os olhos! Precisei de duas canoas para trazer. As canoas afundaram. O peixe pediu desculpa.
lorota: Você não acredita. Ninguém acredita. Então faz assim: pega a minha vara reserva, ali do lado do balde, e pesca você.
`,
    etapas: [
      { t: 'mexer', o: 'Pegue a vara de bambu ao lado do balde', som: 'raiz', vara: 1, pontos: [{ x: 78.3, z: 119.6, r: 2.4, dica: 'Pegar a vara de bambu', gira: true, fala: `
lorota: Chegue na beira e lance. A boia mexeu? Calma, é só cochicho. Afundou de vez? Aí sim, fisga!
lorota: Depois é namoro: puxa quando ele cansa, solta quando ele corre. Linha vermelha é linha triste.
` }] },
      { t: 'pescar', n: 3, o: 'Pesque 3 peixes, em qualquer água' },
      { t: 'falar', com: 'lorota', o: 'Conte a pescaria ao Seu Lorota', d: `
lorota: E aí? De que tamanho?
> Deste tamaninho, ó. | pescador=honesto
  lorota: Honestidade! Na beira do lago! Fala baixo, que os outros escutam.
> Do tamanho de uma casa! | pescador=lorota
  lorota: Isso! Isso! Você tem futuro! Só faltou dizer que a casa tinha varanda.
> O meu pediu desculpa também. | pescador=fino
  lorota: ...O meu não pediu de verdade. Mas o seu eu acredito.
lorota: Pode ficar com a vara. Cada água tem os seus peixes, e uns só saem de noite. Eu anoto tudo. Com alguns centímetros de carinho.
` },
    ],
    item: { slot: 'cabeca', base: 'gorro', raridade: 2, nome: 'Chapéu de Pescador', bonus: { sorte: 4 } },
  },
  {
    id: 'm_pesca2', tipo: 'estranho', arco: 'História de pescador', nome: 'Peixe não é sopa', de: 'pipoca', nivel: 6, minimo: 5, peso: 0.6, ouro: 90, requer: ['m_pesca1', 'c1_sopa'],
    abre: `
pipoca: Você está com cheiro de lago. Tem peixe aí? TEM PEIXE AÍ!
pipoca: Aqui no acampamento é sopa, sopa, sopa. Faz cem anos que eu sonho com uma fritura.
pipoca: Traz dois peixes simples para perto de um fogo. O meu serve. Eu ensino, você frita, a gente chora junto.
`,
    etapas: [
      { t: 'cozinhar', alvo: 'frito', o: 'Frite dois peixes comuns no fogo do Pipoca' },
      { t: 'comer', alvo: 'frito', o: 'Coma o peixe frito (em Mochila, Pescaria)' },
      { t: 'falar', com: 'pipoca', o: 'Conte ao Pipoca como ficou', d: `
pipoca: E aí? E aí? Crocante? Diz que é crocante!
eu: Muito crocante.
pipoca: Eu sabia! Eu não lembrava da receita, mas a minha mão lembrava!
pipoca: Prato bom dá força por um tempão. E peixe novo sempre traz receita nova: é só pescar que a ideia aparece.
pipoca: Agora some daqui, que eu vou contar para a panela.
` },
    ],
    premio: { erva_vida: 5, cogumelo: 5 },
  },
  {
    id: 'm_pesca3', tipo: 'estranho', arco: 'História de pescador', nome: 'A traíra', de: 'mercador', nivel: 9, minimo: 7, peso: 0.7, ouro: 180, requer: ['m_pesca1'],
    abre: `
mercador: Fui traído, {nome}. Traído!
eu: Por quem?
mercador: Por uma traíra. Emprestei trinta moedas. Ela disse que era para o aluguel. Peixe nem paga aluguel!
mercador: Ela mora no brejo, no lado fundo. Pesca essa caloteira para mim. Não é pelo dinheiro. É pelo dinheiro e pela mágoa.
`,
    etapas: [
      { t: 'pescar', alvo: 'traira', o: 'Pesque a traíra no Brejo da Neblina' },
      { t: 'falar', com: 'mercador', o: 'Resolva a dívida com o Zé do Saco', d: `
: A traíra olha para o Zé. O Zé olha para a traíra. Ela cospe uma moeda.
mercador: Uma. Faltam vinte e nove.
> Perdoa, Zé. É só um peixe. | traira=perdoa
  mercador: Só um peixe... Está bem. Vai, sua sem-vergonha. Mas eu vou lembrar dessa cara!
  : A traíra pisca. Na manhã seguinte, havia mais três moedas na porta dele.
> Cobra juros. | traira=juros
  mercador: Juros! Boa ideia! Trinta por cento ao mês!
  : A traíra cospe um contrato molhado. Tem letra miúda. O Zé agora deve quarenta.
> Deixa que eu pago. | traira=paga
  mercador: Você faria isso? Não. Não. Guarda. Amigo que paga dívida de peixe é raro demais para ficar pobre.
mercador: Obrigado. A mágoa passou. O dinheiro, eu recupero vendendo guarda-chuva para sapo.
` },
    ],
    item: { slot: 'anel', base: 'anel', raridade: 2, nome: 'Moeda Cuspida', bonus: { ouro: 9, sorte: 3 } },
  },
  {
    id: 'm_pesca4', tipo: 'estranho', arco: 'História de pescador', nome: 'O peixe que não cai', de: 'pipo', nivel: 22, minimo: 17, peso: 0.9, ouro: 620, requer: ['m_pesca1', 'm_ceu1'],
    abre: `
pipo: Olha lá embaixo da nuvem! Viu? Passou um peixe!
eu: Peixe não voa.
pipo: Esse não sabe disso. Ninguém contou para ele!
pipo: Já tentei com linha de pipa, mas ela pesa e ele percebe. Precisa de linha que não pesa nada. Eu sei fazer! Só falta mel para grudar e cristal para brilhar.
`,
    etapas: [
      { t: 'falar', com: 'pipo', leva: { mel: 2, cristal: 3 }, nuvem: 1, o: 'Leve 2 potes de mel e 3 cristais ao Pipo', d: `
pipo: Agora segura aqui... estica... pronto! Linha de vento! Se você olhar direto, ela some.
pipo: Vá até a beirada de qualquer ilha e lance no vazio. A boia fica pendurada no nada. É assim mesmo!
` },
      { t: 'pescar', alvo: 'nuvem', o: 'Pesque um Peixe-Nuvem na beirada do Varal de Cima' },
      { t: 'falar', com: 'pipo', o: 'Mostre o peixe ao Pipo', d: `
pipo: Ele é tão fofo! Posso apertar? Ele chove se apertar?
: O peixe chove. Um pouquinho. No pé do Pipo.
pipo: Melhor dia da minha vida! Vou contar para ele que peixe não voa.
eu: Não conta, não.
pipo: ...Tem razão. Se contar, ele cai.
` },
    ],
    item: { slot: 'costas', base: 'capa', raridade: 3, nome: 'Capa de Neblina', bonus: { velocidade: 6, sorte: 6 } },
  },
  {
    id: 'm_pesca5', tipo: 'estranho', arco: 'História de pescador', nome: 'Jurandir', de: 'lorota', nivel: 18, minimo: 13, peso: 1.1, ouro: 560, requer: ['m_pesca1', 'm_pesca3'],
    abre: `
lorota: Senta aqui. Hoje não tem história. Hoje é verdade.
lorota: Existe um peixe neste lago. Três metros e quarenta. Bigode maior que o meu. O nome dele é Jurandir.
eu: Seu Lorota...
lorota: Eu sei. Passei a vida aumentando peixe. Agora tenho um que não precisa, e ninguém acredita.
lorota: Quarenta anos que a gente se conhece. Ele arrebenta a minha linha toda terça. Eu estou velho, {nome}. Queria que alguém visse, uma vez só.
lorota: Vai com vara boa. De bambu, ele usa como palito.
`,
    etapas: [
      { t: 'pescar', alvo: 'jurandir', o: 'Fisgue o Jurandir no Lago Sereno (com uma vara boa)' },
      { t: 'falar', com: 'lorota', o: 'Mostre o Jurandir ao Seu Lorota', d: `
: Três metros e quarenta. O Seu Lorota não mede. Só tira o chapéu.
lorota: Oi, meu velho.
: O peixe usa um chapeuzinho igual. Ninguém pergunta.
eu: Era verdade.
lorota: Era. Dá uma sensação estranha, sabe? Leve.
> Vamos soltar ele. | jurandir=solto
  lorota: Vamos. Terça-feira ele tem compromisso comigo.
  : O Jurandir desce devagar. Antes de sumir, vira e pisca.
> Vamos mostrar para a vila inteira! | jurandir=vila
  lorota: Não. A vila ia acreditar em mim. Aí acabava a graça.
  : Ele mesmo empurra o Jurandir de volta. O Jurandir pisca.
> Tira uma medida, pelo menos. | jurandir=medida
  lorota: Três e quarenta. Vou anotar três e trinta.
  eu: Menos?
  lorota: Senão ninguém acredita.
lorota: Obrigado por ver. É só isso que história de pescador quer: alguém que veja junto.
` },
    ],
    item: { slot: 'amuleto', base: 'amuleto', raridade: 3, nome: 'Escama do Jurandir', bonus: { vida: 10, sorte: 8 } },
  },
];
