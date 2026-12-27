// O Mundao: um mundo so para todo mundo que joga, que continua guardado quando a ultima pessoa sai.
// Regras sem tela, iguais no servidor (api/_mundo.js) e no jogo (mundaoVivo.js). As pessoas se enxergam pela sala MUNDAO; o que o
// mundo ja viveu (vila, metas, casas, chefes, historia) mora no servidor. Tudo aqui so cresce: duas pessoas nunca desfazem uma a outra.
import { casaValida } from './casas.js';
import { INIMIGOS, MATERIAIS } from './dados.js';
import { ILHAS } from './ilhas.js';
import { aparenciaValida, limparNome, visualValido } from './pontos.js';
import { OBRAS, custoDe, doar, juntarVila, trava, vilaCompleta, vilaValida } from './vila.js';

export const CODIGO = 'MUNDAO', CANAIS = 6, CABEM = 10, LOTES = 8;
/** Codigo da sala do Mundao. Cada canal e uma sala com ate dez pessoas; o progresso e um so em todos. */
export const ehMundao = (c) => /^MUNDAO[2-6]?$/.test(c || ''), canalDe = (c) => +(/(\d)$/.exec(c || '')?.[1] || 1), codigoDoCanal = (n) => (n > 1 ? `${CODIGO}${n}` : CODIGO);
/** Quem deu sinal ha menos de sete minutos esta jogando. */
export const VIVO = 7 * 60e3, SINAL = 4 * 60e3;
const { min, max, floor, round } = Math, inteiro = (v, teto, piso = 0) => (Number.isFinite(+v) ? min(teto, max(piso, floor(+v))) : piso), obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), tem = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);

// ------------------------------------------------------------------ metas
const CACA = ['goblin', 'lobo', 'javali', 'aranha', 'esqueleto', 'slime', 'urso', 'bandido', 'lobo_neve', 'cao_brasa'];
/** Cada meta: quanto pede no nivel 1 e quanto cresce. O que conta para ela esta em `conta`. */
export const METAS = {
  matar: { nome: 'Limpar as trilhas', icone: 'Swords', base: 160, texto: (n) => `Derrotar ${n} inimigos`, conta: (t) => t === 'matar' },
  cacar: { nome: 'Caçada da vez', icone: 'Crosshair', base: 40, texto: (n, a) => `Derrotar ${n}: ${INIMIGOS[a].nome}`, conta: (t, a, alvo) => t === 'matar' && a === alvo },
  chefe: { nome: 'Derrubar os grandões', icone: 'Skull', base: 2, cresce: 0.25, junto: true, texto: (n) => `Vencer ${n} chefes`, conta: (t) => t === 'chefe' },
  colher: { nome: 'Encher o celeiro', icone: 'Sprout', base: 60, texto: (n) => `Colher ${n} plantas e pedras`, conta: (t) => t === 'colher' },
  missao: { nome: 'Ajudar quem precisa', icone: 'ScrollText', base: 8, cresce: 0.2, texto: (n) => `Terminar ${n} missões da história ou da guilda`, conta: (t) => t === 'missao' },
  subir: { nome: 'Crescer juntos', icone: 'Star', base: 6, cresce: 0.2, texto: (n) => `Subir ${n} níveis, somando todo mundo`, conta: (t) => t === 'nivel' },
  pescar: { nome: 'Peixe para todo mundo', icone: 'Fish', base: 14, cresce: 0.3, texto: (n) => `Pescar ${n} peixes, em qualquer água`, conta: (t) => t === 'pescar' },
  brincar: { nome: 'Animar o largo', icone: 'Ribbon', base: 5, cresce: 0.2, texto: (n) => `Brincar ${n} vezes na chuva do Largo da Festa`, conta: (t) => t === 'brincar' },
  doar: { nome: 'Levantar a vila', icone: 'Hammer', base: 70, texto: (n) => `Doar ${n} materiais para as obras`, conta: (t) => t === 'doar' },
  defender: { nome: 'Segurar os portões', icone: 'Shield', base: 2, cresce: 0.2, junto: true, texto: (n) => `Vencer ${n} ataques à vila`, conta: (t) => t === 'defender' },
};
const RODAS = [['matar', 'cacar', 'chefe'], ['colher', 'missao', 'subir', 'pescar', 'brincar'], ['doar', 'defender']];
export const pedeDa = (id, nivel) => { const m = METAS[id]; return round(m.base * min(9, 1 + (m.cresce ?? 0.35) * (nivel - 1))); };
export const alvoDaMeta = (id, nivel) => (id === 'cacar' ? CACA[(nivel - 1) % CACA.length] : null);
/** Tres metas por nivel do mundo: uma de luta, uma de cuidar e uma da vila. Nunca uma que ninguem consiga cumprir: vila pronta nao pede doacao, e quem ja esta no nivel maximo nao sobe mais. */
export function metasDe(nivel, vila, gente = {}, agora = 0) {
  const l = RODAS.map((r, i) => r[(nivel - 1 + i) % r.length]), resta = Object.values(gente).filter((g) => agora - g.em < 7 * 864e5).reduce((t, g) => t + 50 - g.nivel, 0), sobe = Object.keys(gente).length ? min(pedeDa('subir', nivel), floor(resta * 0.3)) : pedeDa('subir', nivel);
  if (l[2] === 'doar' && vilaCompleta(vila)) l[2] = 'defender'; if (l[1] === 'subir' && sobe < 3) l[1] = 'colher'; return l.map((id) => ({ id, n: 0, de: id === 'subir' ? sobe : pedeDa(id, nivel), alvo: alvoDaMeta(id, nivel), q: {} }));
}
export const textoDaMeta = (m) => METAS[m.id].texto(m.de, m.alvo);

export const TITULOS = ['Mundo Novo', 'Mundo Desperto', 'Terra Bravia', 'Terra dos Guris', 'Reino em Pé', 'Reino Vivo', 'Grande Reino', 'Era das Fogueiras', 'Era dos Guris', 'Era Lendária'], tituloDo = (n) => TITULOS[min(TITULOS.length - 1, floor((max(1, n) - 1) / 2))];
/** O que o nivel do mundo da a quem joga nele. Nada disso entra no duelo. */
export const bonusDo = (n) => ({ xp: min(20, max(0, n - 1) * 2), ouro: min(20, max(0, n - 1) * 2) });
export const premioDo = (nivel, heroi) => ({ ouro: 60 + 20 * nivel + 14 * heroi, xpDe: 0.22, sorte: min(3, 1 + floor(nivel / 4)) });

// ------------------------------------------------------------------ o mundo
export const mundoNovo = (agora) => { const vila = vilaValida(null); return { v: 1, desde: agora, nivel: 1, metas: metasDe(1, vila), vila, chefes: {}, ilhas: {}, gente: {}, cronica: [], vistos: [] }; };
/** Reabre o que estava guardado: campo que falta ou estranho volta ao valor de um mundo novo. */
export function mundoValido(x, agora) {
  if (!x || typeof x !== 'object' || x.v !== 1) return mundoNovo(agora); const w = mundoNovo(x.desde || agora); w.nivel = inteiro(x.nivel, 999, 1); w.vila = vilaValida(x.vila); w.gente = obj(x.gente); w.chefes = obj(x.chefes); w.ilhas = obj(x.ilhas); w.cronica = Array.isArray(x.cronica) ? x.cronica : []; w.vistos = Array.isArray(x.vistos) ? x.vistos : []; if (x.copia) w.copia = x.copia;
  const m = Array.isArray(x.metas) ? x.metas.filter((k) => k && tem(METAS, k.id) && k.de > 0) : []; w.metas = m.length === 3 ? m.map((k) => ({ id: k.id, n: inteiro(k.n, 1e7), de: k.de, alvo: k.alvo || null, q: obj(k.q), ...(k.ok ? { ok: 1 } : {}), ...(Array.isArray(k.ult) ? { ult: k.ult } : {}) })) : metasDe(w.nivel, w.vila, w.gente, agora); return w;
}
const conta = (w, agora, quem, tipo, a = null, n = null) => { w.cronica.push([agora, quem, tipo, a, n]); if (w.cronica.length > 60) w.cronica.splice(0, w.cronica.length - 60); };
export const vivos = (w, agora, canal = 0) => Object.entries(w.gente).filter(([, g]) => agora - g.em < VIVO && !g.saiu && (!canal || g.c === canal));
/** Primeiro canal com lugar. */
export function canalLivre(w, agora, eu) { for (let c = 1; c <= CANAIS; c++) if (vivos(w, agora, c).filter(([k]) => k !== eu).length < CABEM) return c; return 1; }

/** Um lugar na vila para cada pessoa. Lotado, cede quem nao aparece ha mais tempo: a casa dela fica guardada e volta em outro lugar. */
function lote(w, eu, agora) {
  const g = w.gente[eu]; if (g.lote >= 0) return; const usa = new Map(Object.entries(w.gente).filter(([, x]) => x.lote >= 0).map(([k, x]) => [x.lote, k])); for (let i = 0; i < LOTES; i++) if (!usa.has(i)) { g.lote = i; return; }
  const velho = [...usa.values()].map((k) => w.gente[k]).sort((a, b) => a.em - b.em)[0]; if (agora - velho.em > 2 * 864e5) { g.lote = velho.lote; velho.lote = -1; }
}
/** Sinal de vida: quem e, onde esta e, quando mudou, a cara e a casa. Devolve se vale a pena gravar. */
export function oi(w, eu, d, agora) {
  if (!d || typeof d !== 'object') return false; const nome = limparNome(d.nome) || 'Guri', nivel = inteiro(d.nivel, 50, 1), novo = !w.gente[eu], g = (w.gente[eu] ||= { nome, nivel, em: 0, desde: agora, c: 1, lote: -1, classe: '', pr: [], pts: 0 }), antes = JSON.stringify([g.nome, g.nivel, g.c, g.lote, g.classe, g.ap, g.visual, g.casa]);
  if (novo) conta(w, agora, nome, 'chegou'); else if (floor(nivel / 10) > floor(g.nivel / 10) && nivel > g.nivel) conta(w, agora, nome, 'nivel', floor(nivel / 10) * 10);
  g.nome = nome; g.nivel = nivel; g.c = inteiro(d.canal, CANAIS, 1); g.classe = limparNome(d.classe); if (d.ap) { g.ap = aparenciaValida(d.ap); g.visual = visualValido(d.visual); } if (d.casa) { const c = casaValida(d.casa); if (g.casa && c.nivel > (g.casa.nivel || 1)) conta(w, agora, nome, 'casa', c.nivel); g.casa = c; }
  lote(w, eu, agora); const velho = agora - g.em > SINAL || !!g.saiu, tchau = d.tchau === true; g.em = agora; if (tchau) g.saiu = 1; else delete g.saiu;
  const l = Object.keys(w.gente); if (l.length > 120) for (const k of l.sort((a, b) => w.gente[a].em - w.gente[b].em).slice(0, l.length - 120)) if (k !== eu) delete w.gente[k];
  return novo || velho || tchau || antes !== JSON.stringify([g.nome, g.nivel, g.c, g.lote, g.classe, g.ap, g.visual, g.casa]);
}

const TETO = { matar: 600, colher: 300, missao: 20, nivel: 12, pescar: 40, brincar: 6, chefe: 1, defender: 1 };
function somar(w, eu, t, alvo, n, agora) {
  for (const m of w.metas) { const M = METAS[m.id]; if (m.n >= m.de || !M.conta(t, alvo, m.alvo)) continue; let k = n; if (M.junto) { const u = m.ult; if (u && u[0] === (alvo ?? '') && u[1] !== eu && agora - u[2] < 150e3) k = 0; else m.ult = [alvo ?? '', eu, agora]; } m.n = min(m.de, m.n + k); m.q[eu] = (m.q[eu] || 0) + n; }
}
/** Fechou as tres metas? O mundo sobe de nivel e quem ajudou em qualquer uma ganha premio. */
function fechar(w, eu, agora) {
  const nome = w.gente[eu]?.nome || 'Guri'; if (vilaCompleta(w.vila)) for (const m of w.metas) if (m.id === 'doar') m.n = m.de;
  for (const m of w.metas) if (m.n >= m.de && !m.ok) { m.ok = 1; conta(w, agora, nome, 'meta', m.id, w.nivel); }
  if (!w.metas.every((m) => m.n >= m.de)) return; for (const k of new Set(w.metas.flatMap((m) => Object.keys(m.q)))) { const g = w.gente[k]; if (g) { (g.pr ||= []).push(w.nivel); if (g.pr.length > 30) g.pr.shift(); } }
  w.nivel++; w.metas = metasDe(w.nivel, w.vila, w.gente, agora); conta(w, agora, nome, 'mundo', w.nivel);
}
/** Doacao: enche a obra pedida e, se passar do que falta, o que sobra ja vale para o proximo nivel dela. O resto volta para a pessoa. */
function doacao(w, eu, obra, mats, agora) {
  const sobra = {}; let deu = 0; if (!tem(OBRAS, obra)) return { sobra, deu }; for (const [k, n] of Object.entries(obj(mats))) if ((k === 'ouro' || tem(MATERIAIS, k)) && inteiro(n, 1e6)) sobra[k] = inteiro(n, 1e6);
  for (let i = 0; i < 6 && Object.keys(sobra).length && !trava(w.vila, obra) && custoDe(w.vila, obra); i++) { const r = doar(w.vila, obra, sobra), l = Object.entries(r.usou); if (!l.length) break; for (const [k, n] of l) { if (!(sobra[k] -= n)) delete sobra[k]; deu += k === 'ouro' ? n / 20 : n; } if (!r.subiu) break; conta(w, agora, w.gente[eu]?.nome || 'Guri', 'obra', obra, r.subiu); }
  return { sobra, deu: round(deu) };
}
/** Soma ao mundo o que uma pessoa fez. `itens` = [tipo, alvo, quanto]. Devolve o que sobrou das doacoes. */
export function aplicar(w, eu, itens, agora) {
  const volta = {}, g = w.gente[eu], nome = g?.nome || 'Guri', recente = (tipo, a) => w.cronica.some((c) => c[2] === tipo && c[3] === a && agora - c[0] < 150e3);
  for (const it of (Array.isArray(itens) ? itens : []).slice(0, 60)) {
    if (!Array.isArray(it)) continue; const [t, a, q] = it;
    if (t === 'obra') { const { sobra, deu } = doacao(w, eu, a, q, agora); if (Object.keys(sobra).length) { const v = (volta[a] ||= {}); for (const [k, n] of Object.entries(sobra)) v[k] = (v[k] || 0) + n; } if (deu) { somar(w, eu, 'doar', null, deu, agora); if (g) g.pts += min(200, deu); } }
    else if (t === 'vila') w.vila = juntarVila(w.vila, a);
    else if (t === 'cap') { const c = inteiro(a, 8, 1); if (g && c > (g.cap || 0)) { g.cap = c; conta(w, agora, nome, 'cap', c); } }
    else if (t === 'ilha') { const i = ILHAS.find((q) => q.id === a); if (!i) continue; if (g) g.pts += 10; if (!tem(w.ilhas, a)) { w.ilhas[a] = [nome, agora]; conta(w, agora, nome, 'ilha', a); } }
    else if (tem(TETO, t)) {
      const alvo = t === 'matar' || t === 'chefe' ? (tem(INIMIGOS, a) ? a : null) : null, n = inteiro(q, TETO[t], 1); if ((t === 'matar' || t === 'chefe') && !alvo) continue; if (t === 'chefe' && !INIMIGOS[alvo].chefe) continue; somar(w, eu, t, alvo, n, agora); if (g) g.pts += t === 'chefe' || t === 'defender' ? 25 : t === 'missao' ? 10 : n;
      if (t === 'chefe') { const c = tem(w.chefes, alvo) ? w.chefes[alvo] : (w.chefes[alvo] = [0, nome, agora]); if (!recente('chefe', alvo)) { c[0]++; conta(w, agora, nome, 'chefe', alvo, c[0]); } }
      if (t === 'defender' && !recente('defesa', null)) { const nv = inteiro(a, 50, 1); w.vila.vitorias++; w.vila.recorde = max(w.vila.recorde, nv); conta(w, agora, nome, 'defesa', null, nv); }
    }
  }
  fechar(w, eu, agora); return volta;
}
/** O que vai para os aparelhos: sem a lista de recibos. */
export const publico = (w) => { const { vistos, copia, ...x } = w; return x; };
/** Resumo para a tela inicial, sem casas nem aparencia. */
export const resumo = (w, agora) => ({ nivel: w.nivel, titulo: tituloDo(w.nivel), centro: w.vila.n.centro || 0, gente: Object.keys(w.gente).length, agora: [...new Set(vivos(w, agora).sort((a, b) => b[1].em - a[1].em).map(([, g]) => g.nome))].slice(0, 12) });
/** Uma linha da historia do mundo, para a tela. */
const nomeDaIlha = (id) => ILHAS.find((i) => i.id === id)?.nome || '';
export function frase([, quem, tipo, a, n]) {
  return { ilha: ILHAS.some((i) => i.id === a) ? `${quem} descobriu ${/^(Ilha|Dentes)/.test(nomeDaIlha(a)) ? (nomeDaIlha(a).startsWith('Ilha') ? 'a ' : 'os ') : 'o '}${nomeDaIlha(a)}` : '', chegou: `${quem} chegou ao Mundão`, nivel: `${quem} chegou ao nível ${a}`, casa: `${quem} aumentou a casa para o nível ${a}`, obra: tem(OBRAS, a) ? `${quem} terminou ${OBRAS[a].nome}, nível ${n}` : '', cap: a >= 8 ? `${quem} terminou a história` : `${quem} chegou ao capítulo ${a} da história`, chefe: tem(INIMIGOS, a) ? (n > 1 ? `${quem} venceu ${INIMIGOS[a].nome}, a ${n}ª vez no mundo` : `${quem} foi a primeira pessoa a vencer ${INIMIGOS[a].nome}`) : '', meta: tem(METAS, a) ? `Meta cumprida: ${METAS[a].nome}` : '', mundo: `O mundo subiu para o nível ${a}: ${tituloDo(a)}`, defesa: `${quem} defendeu a vila de um ataque de nível ${n}` }[tipo] || '';
}

// ------------------------------------------------------------------ o que o heroi lembra do Mundao
/** base = a vila como estava da ultima vez no Mundao (para levar so o que foi feito depois); premio = ultimo nivel do mundo ja premiado; visto = ate onde leu a historia. */
export function memoriaValida(x) { const m = obj(x), b = m.base && vilaValida(m.base); return { base: b ? { n: b.n, prog: b.prog } : null, premio: inteiro(m.premio, 999), visto: inteiro(m.visto, 1e14), cap: inteiro(m.cap, 8) }; }
const entregue = (v, k) => { const t = { ...v.prog?.[k] }; for (let i = 0; i < (v.n?.[k] || 0); i++) for (const [m, n] of Object.entries(OBRAS[k].niveis[i])) t[m] = (t[m] || 0) + n; return t; };
/** O que a pessoa construiu jogando fora do Mundao, desde a ultima vez, vira doacao. A praca vai primeiro porque libera as outras. */
export function trazer(base, vila) { const l = []; for (const k of Object.keys(OBRAS)) { const a = base ? entregue(base, k) : null, d = {}; if (!a) continue; for (const [m, n] of Object.entries(entregue(vila, k))) if (n > (a[m] || 0)) d[m] = n - (a[m] || 0); if (Object.keys(d).length) l.push(['obra', k, d]); } return l; }

// ------------------------------------------------------------------ caixa de saida
/**
 * O que a pessoa fez fica nesta caixa ate o servidor confirmar em um pedido seguinte. Se duas pessoas gravarem no mesmo
 * instante e uma gravacao se perder, o lote perdido nao aparece nos recibos e vai de novo: nada some e nada conta duas vezes.
 */
export class Caixa {
  constructor(d, id = () => Math.random().toString(36).slice(2, 10)) { this.id = id; this.soma = obj(d?.soma); this.lotes = Array.isArray(d?.lotes) ? d.lotes.filter((l) => l && Array.isArray(l.i) && typeof l.b === 'string') : []; }
  dados() { return { soma: this.soma, lotes: this.lotes }; }
  get vazia() { return !Object.keys(this.soma).length && !this.lotes.length; }
  get nova() { return Object.keys(this.soma).length > 0 || this.lotes.some((l) => !l.foi); }
  /** Contagem simples: junta tudo de um tipo em uma linha so. */
  contar(t, a, n) { const k = `${t}|${a ?? ''}`; this.soma[k] = (this.soma[k] || 0) + n; }
  /** Coisa que vai inteira (doacao, chefe, defesa). */
  por(item, agora) { this._fecha(agora); this.lotes.push({ b: this.id(), em: agora, i: [item] }); }
  _fecha(agora) { const l = Object.entries(this.soma); if (!l.length) return; this.soma = {}; this.lotes.push({ b: this.id(), em: agora, i: l.map(([k, n]) => { const [t, a] = k.split('|'); return [t, a || null, n]; }) }); }
  pedido(agora) { this._fecha(agora); this.lotes = this.lotes.filter((l) => !l.foi || agora - l.foi < 2 * 864e5); const vai = this.lotes.filter((l) => !l.foi).slice(0, 12); return { lotes: vai.map(({ b, i }) => ({ b, i })), confere: this.lotes.filter((l) => l.foi).map((l) => l.b).slice(0, 60) }; }
  /** Resposta do servidor. Devolve o que voltou das doacoes ja confirmadas. */
  resposta(p, r, agora) {
    const volta = []; for (const { b } of p.lotes) { const l = this.lotes.find((x) => x.b === b); if (l) l.foi = agora; }
    for (const b of p.confere) { const l = this.lotes.find((x) => x.b === b); if (!l) continue; if (r.falta?.includes(b)) delete l.foi; else { this.lotes = this.lotes.filter((x) => x !== l); if (r.volta?.[b]) volta.push(r.volta[b]); } } return volta;
  }
}
/** Recebe os lotes de uma pessoa: cada um vale uma vez so. */
export function receber(w, eu, lotes, agora) { let mudou = false; for (const l of (Array.isArray(lotes) ? lotes : []).slice(0, 12)) { if (!l || typeof l.b !== 'string' || !/^[a-z0-9]{4,12}$/.test(l.b) || w.vistos.some((v) => v[0] === l.b)) continue; const volta = aplicar(w, eu, l.i, agora); w.vistos.push(Object.keys(volta).length ? [l.b, volta] : [l.b]); mudou = true; } if (w.vistos.length > 500) w.vistos.splice(0, w.vistos.length - 500); return mudou; }
export function conferir(w, ids) { const falta = [], volta = {}; for (const b of (Array.isArray(ids) ? ids : []).slice(0, 60)) { const v = w.vistos.find((x) => x[0] === b); if (!v) falta.push(String(b).slice(0, 12)); else if (v[1]) volta[v[0]] = v[1]; } return { falta, volta }; }
