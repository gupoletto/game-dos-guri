// Pontos, divisoes e vantagens do ranking. So contas: nada aqui fala com a internet nem com a tela.
import { CONJUNTOS } from './conjuntos.js';
import { APARENCIA, ARMAS, CLASSES, NIVEL_MAX, PECAS, VOZES, racaDe } from './dados.js';
import { LENDAS } from './lendarias.js';

const { floor, max, min, round } = Math, DIA = 864e5, SEMANA = 7 * DIA, INICIO = Date.UTC(2026, 0, 5, 3); // segunda, meia-noite de Brasilia
/** Numero da semana. Muda toda segunda, a meia-noite de Brasilia. */
export const temporada = (t = Date.now()) => 1 + floor((t - INICIO) / SEMANA);
export const fimDaTemporada = (s) => INICIO + s * SEMANA;

// ------------------------------------------------------------------ quanto vale cada coisa
const DIF = { tranquilo: 0.7, normal: 1, dificil: 1.35, pesadelo: 1.8 }, MISSAO = { principal: [80, 6], ligada: [60, 5], estranho: [40, 4], tesouro: [70, 5], resgate: [55, 5] };
export const PONTOS = {
  /** Inimigo bem mais fraco que voce quase nao pontua, para ninguem subir batendo em lesma. */
  inimigo: ({ nivel, heroi, elite, chefe, dificuldade }) => round((2 + nivel * 0.4) * (chefe ? 20 : elite ? 3 : 1) * max(0.1, 1 - 0.1 * max(0, heroi - 5 - nivel)) * (DIF[dificuldade] || 1)),
  missao: ({ tipo, nivel }) => { const [a, b] = MISSAO[tipo] || MISSAO.estranho; return a + b * nivel; },
  onda: ({ onda, nivel }) => 10 + onda * 6 + nivel,
  nivel: () => 25,
};

// ------------------------------------------------------------------ vantagens
/** Pela pontuacao da semana. Vale ate jogando sozinho e sem internet. */
export const DIVISOES = [
  { id: 'madeira', nome: 'Madeira', de: 0, cor: '#b98a5e', bonus: {} },
  { id: 'bronze', nome: 'Bronze', de: 400, cor: '#d08a4e', bonus: { xp: 3, ouro: 4 } },
  { id: 'prata', nome: 'Prata', de: 1500, cor: '#c3ced8', bonus: { xp: 5, ouro: 7, sorte: 4 } },
  { id: 'ouro', nome: 'Ouro', de: 4000, cor: '#f2c14a', bonus: { xp: 8, ouro: 10, sorte: 8, vida: 2 } },
  { id: 'diamante', nome: 'Diamante', de: 9000, cor: '#7fdcff', bonus: { xp: 11, ouro: 14, sorte: 12, vida: 4, dano: 2 } },
  { id: 'lenda', nome: 'Lenda', de: 18000, cor: '#d59bff', bonus: { xp: 15, ouro: 20, sorte: 16, vida: 5, dano: 4 } },
];
/** Pelo lugar no ranking online. Soma com a divisao. */
export const LUGAR = [
  { ate: 1, nome: 'Campeão', cor: '#ffd24a', bonus: { dano: 8, vida: 8, velocidade: 3, xp: 12, ouro: 20, sorte: 12 }, desconto: 20 },
  { ate: 2, nome: 'Vice', cor: '#dfe7ef', bonus: { dano: 6, vida: 6, velocidade: 2, xp: 9, ouro: 14, sorte: 9 }, desconto: 15 },
  { ate: 3, nome: 'Terceiro lugar', cor: '#e39a5c', bonus: { dano: 4, vida: 4, velocidade: 1, xp: 7, ouro: 10, sorte: 6 }, desconto: 10 },
  { ate: 10, nome: 'Entre os dez', cor: '#8fe08a', bonus: { dano: 2, vida: 2, xp: 4, ouro: 6, sorte: 3 }, desconto: 5 },
];
export const divisaoDe = (p) => DIVISOES.findLast((d) => p >= d.de) || DIVISOES[0];
/** So conta quem deixou alguem para tras: ser o unico da lista nao da coroa. */
export const lugarDe = (pos, total) => (pos > 0 && pos < total ? LUGAR.find((l) => pos <= l.ate) || null : null);
/** Junta tudo: o lugar de agora ou o da semana passada, o que for melhor, mais a divisao. */
export function vantagens({ pontos = 0, pos = 0, total = 0, antesPos = 0, antesTotal = 0 } = {}) {
  const div = divisaoDe(pontos), a = lugarDe(pos, total), b = lugarDe(antesPos, antesTotal), lugar = !a ? b : !b ? a : a.ate <= b.ate ? a : b, bonus = { ...div.bonus };
  for (const [k, v] of Object.entries(lugar?.bonus || {})) bonus[k] = (bonus[k] || 0) + v;
  return { div, lugar, passada: !!lugar && lugar !== a, bonus, desconto: lugar?.desconto || 0 };
}

// ------------------------------------------------------------------ o placar guardado no heroi: s semana, p pontos dela, a pontos da anterior, t total
/** Vira a semana quando precisa. Devolve os pontos da semana que acabou de fechar, ou 0. */
export function virarSemana(h, agora = Date.now()) {
  const s = temporada(agora), r = (h.rk ||= { s, p: 0, a: 0, t: 0 }); if (r.s === s) return 0;
  const p = r.s < s ? r.p : 0; r.a = r.s === s - 1 ? r.p : 0; r.p = 0; r.s = s; return p;
}
export function pontuar(h, n, agora = Date.now()) { virarSemana(h, agora); const q = max(0, round(n) || 0); h.rk.p += q; h.rk.t += q; return q; }
export const premioDaSemana = (p, nivel) => { const i = DIVISOES.indexOf(divisaoDe(p)); return i ? { ouro: i * (60 + nivel * 25), raridade: min(4, i) } : null; };

// ------------------------------------------------------------------ conferir o que chega dos outros
const HEX = /^#[0-9a-f]{6}$/i, inteiro = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : null), cor = (c, p) => (HEX.test(c) ? c : p), faixa = (v, a, b) => min(b, max(a, Number(v) || 1)), ESPACOS = ['peito', 'pernas', 'pes', 'cabeca', 'costas', 'mao2'];
export const limparNome = (t) => String(t ?? '').normalize('NFC').replace(/[^\p{L}\p{N} ._'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 18);
/** So deixa passar opcoes que existem no jogo. */
export function aparenciaValida(x) {
  const a = x && typeof x === 'object' ? x : {}, um = (k, p) => (Object.hasOwn(APARENCIA[k], a[k]) ? a[k] : p), c = a.cores || {};
  return {
    raca: racaDe(a), voz: Object.hasOwn(VOZES, a.voz) ? a.voz : 'h1', pele: cor(a.pele, '#e0a884'), cabelo: um('cabelo', 'curto'), corCabelo: cor(a.corCabelo, '#3b2417'), olhos: um('olhos', 'redondos'), corOlhos: cor(a.corOlhos, '#3b2a20'), sobrancelha: um('sobrancelha', 'normal'), boca: um('boca', 'sorriso'), nariz: um('nariz', 'botao'), barba: um('barba', 'nenhum'),
    corBarba: cor(a.corBarba, null), corSobrancelha: cor(a.corSobrancelha, null), rosto: um('rosto', 'nenhum'), estampa: um('estampa', 'nenhuma'), extras: (Array.isArray(a.extras) ? a.extras : []).filter((e, i, l) => Object.hasOwn(APARENCIA.extras, e) && l.indexOf(e) === i), corEstampa: [0, 1].map((i) => cor(a.corEstampa?.[i], '#1f2027')),
    altura: faixa(a.altura, 0.86, 1.14), largura: faixa(a.largura, 0.86, 1.2), cabeca: faixa(a.cabeca, 0.88, 1.14), cores: Object.fromEntries(ESPACOS.map((s) => [s, [0, 1, 2].map((i) => cor(c[s]?.[i], ['#3d5fa8', '#7a4a2c', '#d8c49a'][i]))])), visual: {},
  };
}
export function visualValido(x) { const v = {}; for (const s of ESPACOS) v[s] = typeof x?.[s] === 'string' && Object.hasOwn(PECAS[s] || {}, x[s]) ? x[s] : null; v.arma = typeof x?.arma === 'string' && Object.hasOwn(ARMAS, x.arma) ? x.arma : null; if (v.arma && ARMAS[v.arma].duas) v.mao2 = null; v.peito ||= 'tunica'; v.pernas ||= 'calca'; v.pes ||= 'botas'; if (typeof x?.lenda === 'string' && Object.hasOwn(LENDAS, x.lenda) && LENDAS[x.lenda].base === v.arma) v.lenda = x.lenda; for (const s of ESPACOS) { const c = x?.conj?.[s]; if (typeof c === 'string' && Object.hasOwn(CONJUNTOS, c)) (v.conj ||= {})[s] = c; } return v; }
/** O maximo que da para juntar jogando de verdade, com folga. Barra placar inventado sem capricho. */
const teto = (nivel, ms) => 600 + (max(0, ms) / 36e5) * (2500 + nivel * 260);
/** Linha do ranking que veio da rede. Devolve a versao limpa, ou null se nao faz sentido. */
export function placarValido(x, agora = Date.now()) {
  if (!x || typeof x !== 'object' || x.v !== 1) return null; const nome = limparNome(x.n), nivel = inteiro(x.l, 1, NIVEL_MAX), sem = temporada(agora), s = inteiro(x.s, 1, sem), p = inteiro(x.p, 0, 5e6), a = inteiro(x.a ?? 0, 0, 5e6), t = inteiro(x.t, 0, 5e8); if (!nome || !nivel || !s || p === null || a === null || t === null || t < p + a) return null;
  const ini = fimDaTemporada(s - 1); if (p > teto(nivel, min(agora, ini + SEMANA) - ini) || a > teto(nivel, SEMANA)) return null;
  return { nome, nivel, s, p, a, t, classe: Object.hasOwn(CLASSES, x.c) ? CLASSES[x.c].nome : limparNome(x.c) || 'Aventureiro', horda: inteiro(x.h, 0, 999) || 0, ap: aparenciaValida(x.ap), visual: visualValido(x.vi) };
}
/** Pontos de alguem numa semana: a de agora, a passada, ou o total quando nao se diz qual. */
export const pontosEm = (g, s) => (s === undefined ? g.t : g.s === s ? g.p : g.s === s + 1 ? g.a : 0);
export function ordenar(gente, s) { return gente.map((g) => ({ g, p: pontosEm(g, s) })).filter((x) => x.p > 0).sort((x, y) => y.p - x.p || (x.g.em || 0) - (y.g.em || 0) || (x.g.pk < y.g.pk ? -1 : 1)); }
