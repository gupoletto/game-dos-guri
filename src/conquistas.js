// Conquistas e titulos. So contas: quase tudo sai do que o heroi ja guarda, entao quem joga ha tempos recebe o que ja fez. Nada aqui da forca.
import { explorado } from './atlas.js';
import { ilhasDe, LISTA, capitulo } from './missoes.js';
import { INIMIGOS } from './dados.js';
import { CONJUNTOS, contarConj } from './conjuntos.js';
import { IMOVEIS, nivelDaCasa } from './casas.js';
import { LENDAS } from './lendarias.js';
import { MAGIAS, sabe } from './magias.js';
import { MASCOTES, temMascote } from './mascotes.js';
import { PAGINAS } from './historia/tesouros.js';
import { TOTAL_PENAS, penasDe } from './alto.js';
import { ANDAR_MAX } from './masmorra.js';
import { ORDEM_PEIXES, ORDEM_RECEITAS, especies, estrelasDoTam } from './pesca.js';
import { gemasDe } from './gemas.js';
import { medalhas } from './corrida.js';
import { ORDEM as CULTURAS } from './horta.js';
import { N_FESTAS } from './estacoes.js';
import { N as CARTAZES, cartazesVencidos } from './semanal.js';
const { floor, min, max } = Math, chaves = (o) => Object.keys(o || {}).length;

export const GRUPOS_FEITOS = { luta: ['Luta', 'Swords'], historia: ['História', 'BookOpen'], mundo: ['Mundo', 'Map'], oficio: ['Ofícios', 'Hammer'], vila: ['Vila e casa', 'House'], turma: ['Bichos e turma', 'PawPrint'] };
const doTipo = (t) => LISTA.filter((m) => m.tipo === t), feitasDe = (l) => { const ids = l.map((m) => m.id); return (h) => ids.reduce((n, i) => n + (h.hist.feitas[i] ? 1 : 0), 0); };
const CHEFES = Object.keys(INIMIGOS).filter((k) => INIMIGOS[k].chefe && !INIMIGOS[k].semanal), feitas = (id) => (h) => +!!h.hist.feitas[id], pct = (h) => floor(explorado(h.atlas).tudo * 100 + 1e-6);
const soma = (o) => Object.values(o).reduce((n, x) => n + x, 0);
const estranhos = doTipo('estranho'), tesouros = doTipo('tesouro'), resgates = doTipo('resgate'), somaChefes = (h) => Object.values(h.chefes).reduce((n, x) => n + (+x || 0), 0);
const conta = (k) => (h) => h.feitos?.c?.[k] || 0;

/** [id, grupo, nome, o que fazer, quanto, conta, titulo] */
const L = [
  ['abates1', 'luta', 'Aquecimento', 'Derrote 50 inimigos', 50, (h) => h.abates, ''],
  ['abates2', 'luta', 'Braço quente', 'Derrote 500 inimigos', 500, (h) => h.abates, 'Braço Quente'],
  ['abates3', 'luta', 'Uma tempestade de botas', 'Derrote 3.000 inimigos', 3000, (h) => h.abates, 'Tempestade de Botas'],
  ['chefe1', 'luta', 'Coisa grande', 'Derrote um chefe', 1, somaChefes, ''],
  ['chefe2', 'luta', 'Quanto maior, melhor', 'Derrote 7 chefes diferentes', 7, (h) => CHEFES.filter((k) => h.chefes[k]).length, 'Quebra-Gigante'],
  ['chefe3', 'luta', 'Não sobrou nenhum', `Derrote os ${CHEFES.length} chefes do jogo`, CHEFES.length, (h) => CHEFES.filter((k) => h.chefes[k]).length, 'Pesadelo dos Pesadelos'],
  ['horda1', 'luta', 'Toca o sino', 'Vença 5 ondas da horda', 5, (h) => h.recordeHorda, ''],
  ['horda2', 'luta', 'Toca de novo', 'Vença 15 ondas da horda', 15, (h) => h.recordeHorda, 'Muralha de Gente'],
  ['horta1', 'oficio', 'Terra na unha', 'Colha 10 coisas da sua horta', 10, (h) => soma(h.horta.livro), ''],
  ['horta2', 'oficio', 'De tudo um pouco', `Colha as ${CULTURAS.length} culturas`, CULTURAS.length, (h) => Object.keys(h.horta.livro).length, 'Dedo Verde'],
  ['horta3', 'oficio', 'Não passa na porta', 'Colha uma gigante', 1, (h) => h.horta.gig, 'Mão Santa'],
  ['horta4', 'oficio', 'Freguesia', 'Entregue 30 pedidos do Seu Nonô', 30, (h) => h.horta.feitos, ''],
  ['horta5', 'turma', 'Chuva de bolso', 'Regue 10 canteiros dos amigos', 10, (h) => h.horta.ajuda, ''],
  ['festa1', 'turma', 'Primeira festa', 'Brinque na chuva do Largo da Festa', 1, (h) => soma(h.festa.foi), ''],
  ['festa2', 'turma', 'Convite aberto', 'Brinque em 3 festas diferentes', 3, (h) => Object.keys(h.festa.foi).length, 'Arroz de Festa'],
  ['festa3', 'turma', 'O ano inteiro', `Brinque nas ${N_FESTAS} festas do ano`, N_FESTAS, (h) => Object.keys(h.festa.foi).length, 'Comissão de Festas'],
  ['festa4', 'turma', 'Mão cheia', 'Faça 100 pontos numa chuva', 100, (h) => Math.max(0, ...Object.values(h.festa.rec)), 'Mão Ligeira'],
  ['corrida1', 'mundo', 'Poeira nos outros', 'Vença uma corrida de montarias', 1, (h) => h.corridas.v, ''],
  ['corrida2', 'mundo', 'Cinco vezes ouro', 'Ganhe medalha de ouro nas cinco pistas', 5, (h) => medalhas(h, 1), 'Rédea Solta'],
  ['corrida3', 'turma', 'Come poeira', 'Vença 3 corridas com amigos', 3, (h) => h.corridas.a, 'Come Poeira'],
  ['cartaz1', 'luta', 'Casa cheia', 'Vença um chefe da semana', 1, cartazesVencidos, ''],
  ['cartaz2', 'luta', 'Nome no cartaz', 'Vença 4 chefes da semana diferentes', 4, cartazesVencidos, 'Nome no Cartaz'],
  ['cartaz3', 'luta', 'Coleção de cartazes', `Vença os ${CARTAZES} chefes da semana`, CARTAZES, cartazesVencidos, 'Casa Lotada'],
  ['duelo1', 'luta', 'Aperto de mão', 'Vença um duelo', 1, (h) => h.duelos.v, ''],
  ['duelo2', 'luta', 'Dez apertos de mão', 'Vença 10 duelos', 10, (h) => h.duelos.v, 'Dez a Zero'],
  ['mortes', 'luta', 'Levanta e anda', 'Caia 25 vezes. Vai acontecer', 25, (h) => h.mortes, 'Osso Duro'],
  ['nivel1', 'luta', 'Já é gente', 'Chegue ao nível 10', 10, (h) => h.nivel, ''],
  ['nivel2', 'luta', 'Já é lenda', 'Chegue ao nível 30', 30, (h) => h.nivel, ''],
  ['nivel3', 'luta', 'Não cabe mais', 'Chegue ao nível 50', 50, (h) => h.nivel, 'Meio Cem'],

  ['cap1', 'historia', 'Três velas', 'Termine o capítulo 3 da história', 4, (h) => min(4, capitulo(h.hist)), ''],
  ['cap2', 'historia', 'Quem lembrou', 'Termine a história principal', 1, feitas('c7_dia'), 'Quem Lembrou'],
  ['estranho1', 'historia', 'Isso não faz sentido', 'Resolva 10 casos estranhos', 10, feitasDe(estranhos), ''],
  ['estranho2', 'historia', 'Isso faz sentido', 'Resolva 30 casos estranhos', 30, feitasDe(estranhos), 'Ímã de Gente Estranha'],
  ['estranho3', 'historia', 'Tudo faz sentido', `Resolva todos os ${estranhos.length} casos estranhos`, estranhos.length, feitasDe(estranhos), 'O Mais Estranho de Todos'],
  ['resgate', 'historia', 'Mão estendida', 'Atenda a todos os pedidos de ajuda', resgates.length, feitasDe(resgates), 'Mão Estendida'],
  ['tesouro', 'historia', 'X marca o lugar', 'Desenterre todos os tesouros', tesouros.length, feitasDe(tesouros), 'Pá de Ouro'],
  ['caderno', 'historia', 'Caderno inteiro', 'Junte todas as folhas do caderno rasgado', PAGINAS.length, (h) => h.hist.paginas.length, 'Traça de Livro'],

  ['mapa1', 'mundo', 'Pé na estrada', 'Descubra um quarto do mapa', 25, pct, ''],
  ['mapa2', 'mundo', 'Pé no barro', 'Descubra metade do mapa', 50, pct, 'Sola Furada'],
  ['mapa3', 'mundo', 'Pé em tudo', 'Descubra o mapa inteiro', 100, pct, 'Mapa que Anda'],
  ['ilhas', 'mundo', 'Terra à vista', 'Pise em 9 ilhas', 9, (h) => ilhasDe(h.hist).length, 'Alma do Mar'],
  ['navio', 'mundo', 'Grande demais para o porto', 'Compre o navio', 4, (h) => h.barco.tem, ''],
  ['kraken', 'mundo', 'Oito braços a menos', 'Derrote o Kraken', 1, (h) => h.chefes.kraken || 0, 'Tempero de Lula'],
  ['pena1', 'mundo', 'Pena por pena', 'Ache 20 penas douradas', 20, (h) => penasDe(h.alto), ''],
  ['pena2', 'mundo', 'Quase um passarinho', 'Ache 72 penas douradas', 72, (h) => penasDe(h.alto), 'Cabeça de Vento'],
  ['pena3', 'mundo', 'Passarinho inteiro', `Ache as ${TOTAL_PENAS} penas douradas`, TOTAL_PENAS, (h) => penasDe(h.alto), 'Nasceu para Voar'],
  ['ceu', 'mundo', 'Roupa no varal', 'Suba ao Varal de Cima', 1, (h) => +h.hist.achados.includes('l_ceu'), ''],
  ['fundo1', 'mundo', 'Desce, por favor', 'Chegue ao 9º andar do Subsolo', 9, (h) => h.porao.fundo, ''],
  ['fundo2', 'mundo', 'Última parada', `Chegue ao ${ANDAR_MAX}º andar do Subsolo`, ANDAR_MAX, (h) => h.porao.fundo, 'Última Parada'],

  ['magia1', 'oficio', 'Risco no ar', 'Aprenda 3 magias', 3, (h) => Object.keys(MAGIAS).filter((k) => sabe(h, k)).length, ''],
  ['magia2', 'oficio', 'Dedos de luz', 'Aprenda todas as magias', chaves(MAGIAS), (h) => Object.keys(MAGIAS).filter((k) => sabe(h, k)).length, 'Dedos de Luz'],
  ['peixe1', 'oficio', 'Deste tamanho', 'Pesque 8 espécies de peixe', 8, (h) => especies(h.pesca), ''],
  ['peixe2', 'oficio', 'Não coube na foto', `Complete o livro com os ${ORDEM_PEIXES.length} peixes`, ORDEM_PEIXES.length, (h) => especies(h.pesca), 'História de Pescador'],
  ['peixe3', 'oficio', 'Três e quarenta', 'Pesque o Jurandir', 1, (h) => +!!h.pesca.livro.jurandir, 'Testemunha do Jurandir'],
  ['peixe4', 'oficio', 'Só dos grandes', 'Tenha 10 recordes de três estrelas', 10, (h) => ORDEM_PEIXES.filter((k) => h.pesca.livro[k] && estrelasDoTam(k, h.pesca.livro[k][1]) >= 3).length, ''],
  ['prato', 'oficio', 'Barriga cheia', `Cozinhe os ${ORDEM_RECEITAS.length} pratos`, ORDEM_RECEITAS.length, (h) => ORDEM_RECEITAS.filter((k) => h.pesca.feitas[k]).length, 'Mão de Panela'],
  ['gema', 'oficio', 'Brilha muito', 'Tenha uma pedra de grau 5', 1, (h) => +(Object.values(h.gemas).some((l) => l?.[4] > 0) || Object.values(h.equip).some((i) => gemasDe(i).some((g) => g?.[1] === 5))), ''],
  ['conjunto', 'oficio', 'Combinando', 'Vista um conjunto completo', 5, (h) => max(0, ...Object.keys(CONJUNTOS).map((k) => contarConj(h.equip)[k] || 0)), 'Roupa de Domingo'],
  ['lenda1', 'oficio', 'Arma com nome', 'Conquiste uma arma lendária', 1, (h) => Object.values(LENDAS).filter((l) => h.hist.feitas[l.missao]).length, ''],
  ['lenda2', 'oficio', 'Arma com sobrenome', 'Conquiste as oito armas lendárias', chaves(LENDAS), (h) => Object.values(LENDAS).filter((l) => h.hist.feitas[l.missao]).length, 'Nome de Lenda'],

  ['centro', 'vila', 'Obra sem fim', 'Leve o centro da vila ao nível máximo', 5, (h) => h.vila.n.centro || 0, 'Pedra Fundamental'],
  ['defesa1', 'vila', 'Portão fechado', 'Defenda a vila uma vez', 1, conta('defesas'), ''],
  ['defesa2', 'vila', 'Aqui não', 'Defenda a vila 15 vezes', 15, conta('defesas'), 'Aqui Não Passa'],
  ['casa1', 'vila', 'Lar, doce lar', 'Leve a sua casa ao nível 3', 3, (h) => nivelDaCasa(h.casa), ''],
  ['casa2', 'vila', 'Molho de chaves', `Compre as ${IMOVEIS.length} casas à venda`, IMOVEIS.length, (h) => chaves(h.casas), 'Molho de Chaves'],
  ['moveis', 'vila', 'Falta uma almofada', 'Tenha 30 peças de decoração', 30, (h) => [h.casa, ...Object.values(h.casas)].reduce((n, c) => n + (c.moveis?.length || 0) + (c.fora?.length || 0), 0), 'Falta uma Almofada'],
  ['ouro', 'vila', 'Colchão pesado', 'Tenha 50.000 de ouro de uma vez', 50000, (h) => h.ouro, 'Colchão Pesado'],

  ['bicho1', 'turma', 'Ele me escolheu', 'Tenha um mascote', 1, (h) => MASCOTES.filter((m) => temMascote(h, m.id)).length, ''],
  ['bicho2', 'turma', 'Não cabe na cama', `Dome os ${MASCOTES.length} mascotes`, MASCOTES.length, (h) => MASCOTES.filter((m) => temMascote(h, m.id)).length, 'Amizade com Tudo que Anda'],
  ['sela', 'turma', 'Garagem de capim', 'Tenha 4 montarias', 4, (h) => chaves(h.montarias.tem), 'Garagem de Capim'],
  ['semanas', 'turma', 'Cara conhecida', 'Jogue em 4 semanas diferentes', 4, conta('semanas'), 'De Casa'],
];
export const FEITOS = L.map(([id, grupo, nome, texto, de, n, titulo]) => ({ id, grupo, nome, texto, de, n, titulo }));
const POR_ID = new Map(FEITOS.map((f) => [f.id, f]));
export const feitoDe = (id) => (typeof id === 'string' && POR_ID.get(id)) || null;
/** Quanto ja andou, sem passar do pedido. Conta quebrada num save velho vale zero, nunca derruba o jogo. */
export function andou(h, f) { try { return min(f.de, max(0, floor(+f.n(h)) || 0)); } catch { return 0; } }
export const temFeito = (h, id) => !!h.feitos?.tem?.[id];
export const ouroDoFeito = (f, nivel) => (f.titulo ? 120 : 50) + nivel * (f.titulo ? 14 : 6);
/** O que acabou de se completar. Marca, paga uma vez so e devolve a lista. */
export function novosFeitos(h, agora = Date.now()) {
  const l = FEITOS.filter((f) => !h.feitos.tem[f.id] && andou(h, f) >= f.de); let ouro = 0;
  for (const f of l) { h.feitos.tem[f.id] = floor(agora / 864e5); ouro += ouroDoFeito(f, h.nivel); }
  h.ouro += ouro; return { l, ouro };
}
/** Uma marca por semana jogada. */
export function marcarSemana(h, semana) { if (h.feitos.semana === semana) return false; h.feitos.semana = semana; somar(h, 'semanas'); return true; }
export const CONTAS = ['semanas', 'defesas'];
export function somar(h, k, n = 1) { if (CONTAS.includes(k)) h.feitos.c[k] = min(1e6, (h.feitos.c[k] || 0) + n); }
export const titulosDe = (h) => FEITOS.filter((f) => f.titulo && temFeito(h, f.id));
export function usarTitulo(h, id) { if (id && !(temFeito(h, id) && feitoDe(id)?.titulo)) return false; h.feitos.usa = id || null; return true; }
export const tituloDe = (h) => (temFeito(h, h.feitos?.usa) && feitoDe(h.feitos.usa)?.titulo) || '';
export const tituloParaRede = (h) => (tituloDe(h) ? h.feitos.usa : 0);
/** De outro jogador so vem o nome da conquista; o texto e sempre o daqui. */
export const tituloDaRede = (v) => feitoDe(v)?.titulo || '';
export const feitosNovos = () => ({ tem: {}, usa: null, c: {}, semana: 0 });
export function feitosValidos(x) {
  const n = (v, m) => max(0, min(m, floor(+v) || 0)), r = feitosNovos(); if (!x || typeof x !== 'object') return r;
  for (const f of FEITOS) if (x.tem && Object.hasOwn(x.tem, f.id)) r.tem[f.id] = n(x.tem[f.id], 1e6);
  for (const k of CONTAS) if (x.c && Object.hasOwn(x.c, k)) r.c[k] = n(x.c[k], 1e6);
  r.usa = r.tem[x.usa] !== undefined && feitoDe(x.usa)?.titulo ? x.usa : null; r.semana = n(x.semana, 1e6); return r;
}
