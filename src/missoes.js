// Motor das missoes: puro, sem tela. O progresso mora em heroi.hist; o que cada missao pede mora em historia/.
import { LARGADAS } from './corrida.js';
import { CORRENTES, POLEIROS, POLEIRO_DE, penasDe } from './alto.js';
import { INIMIGOS, MATERIAIS, ehPlanta } from './dados.js';
import { ESTRANHOS } from './historia/estranhos.js';
import { DOMA } from './historia/doma.js';
import { FORJA, OBRAS_HISTORIA } from './historia/obras.js';
import { nivelDa, trava, faltaPara } from './vila.js';
import { MARE } from './historia/mar.js';
import { ALTURAS } from './historia/alto.js';
import { ALEM } from './historia/alem.js';
import { SUBSOLO_MISSOES } from './historia/porao.js';
import { RELIQUIAS } from './historia/itens.js';
import { PESCARIAS } from './historia/pesca.js';
import { CONVIVIO } from './historia/convivio.js';
import { BEIRAS, PEIXES } from './pesca.js';
import { CONJUNTOS, ESPACOS_CONJ, ORDEM_CONJ, conjDe, contarConj } from './conjuntos.js';
import { NA_PEDRA, gemasDe, totalDeGemas } from './gemas.js';
import { criarLenda } from './lendarias.js';
import { ELEVADOR, ZONAS } from './zonas.js';
import { GARRAFAS, ILHAS } from './ilhas.js';
import { LETRAS } from './historia/letras.js';
import { PEDRAS } from './historia/lugares.js';
import { agora } from './masmorra.js';
import { MAGIAS, nivelDaMagia, sabe } from './magias.js';
import { mascote, temMascote } from './mascotes.js';
import { HISTORIA } from './historia/principal.js';
import { PESSOAS } from './historia/pessoas.js';
import { RESGATES } from './historia/resgates.js';
import { PAGINAS, TESOUROS } from './historia/tesouros.js';
import { classeDe, criarItem, criarPeca, xpPara } from './regras.js';
import { ACAMPAMENTOS, CASAS, COLHEITA } from './terreno.js';
import { LARGO } from './estacoes.js';

export const LISTA = [...HISTORIA, ...LETRAS, ...DOMA, ...MARE, ...ALTURAS, ...ALEM, ...SUBSOLO_MISSOES, ...RELIQUIAS, ...PESCARIAS, ...CONVIVIO, ...OBRAS_HISTORIA, ...FORJA, ...ESTRANHOS, ...TESOUROS, ...RESGATES];
export const MISSOES = new Map(LISTA.map((m) => [m.id, m]));
for (const m of LISTA) m.minimo ??= Math.max(1, m.nivel - 2);

export const novaHist = () => ({ feitas: {}, ativas: {}, marcas: {}, segue: null, paginas: [], achados: [], cobra: '' });
/** Aceita qualquer coisa salva ou importada e devolve um estado que o jogo entende. */
export function consertarHist(x) {
  const h = novaHist(); if (!x || typeof x !== 'object') return h;
  for (const id of Object.keys(x.feitas || {})) if (MISSOES.has(id)) h.feitas[id] = 1;
  for (const [id, a] of Object.entries(x.ativas || {})) { const m = MISSOES.get(id); if (m && !h.feitas[id] && m.etapas[a?.etapa | 0]) h.ativas[id] = { etapa: a.etapa | 0, n: Math.max(0, +a.n || 0), ok: Array.isArray(a.ok) ? a.ok.filter(Number.isInteger) : [] }; }
  for (const [k, v] of Object.entries(x.marcas || {})) if (/^\w{1,20}$/.test(k)) h.marcas[k] = typeof v === 'number' ? v : String(v).slice(0, 20);
  h.paginas = [...new Set((x.paginas || []).filter((i) => PAGINAS[i]))]; h.achados = [...new Set((x.achados || []).filter((i) => typeof i === 'string'))].slice(0, 400);
  h.segue = h.ativas[x.segue] ? x.segue : Object.keys(h.ativas)[0] || null; h.cobra = String(x.cobra || '').slice(0, 14);
  return h;
}

// ------------------------------------------------------------------ o que esta aberto
export const liberada = (hist, m) => !hist.feitas[m.id] && !hist.ativas[m.id] && (m.requer || []).every((r) => hist.feitas[r]);
export const podeComecar = (heroi, m) => liberada(heroi.hist, m) && heroi.nivel >= m.minimo;
export const disponiveis = (heroi) => LISTA.filter((m) => liberada(heroi.hist, m));
export const ativas = (hist) => Object.keys(hist.ativas).map((id) => MISSOES.get(id));
export const etapaDe = (hist, id) => { const a = hist.ativas[id]; return a ? MISSOES.get(id).etapas[a.etapa] : null; };
const ORDEM = { principal: 0, ligada: 1, resgate: 2, tesouro: 3, estranho: 4 };

/** O que uma pessoa tem para dizer agora: entregas primeiro, depois missoes novas. */
export function assuntos(heroi, quem) {
  const h = heroi.hist, l = [];
  for (const m of ativas(h)) { const e = etapaDe(h, m.id); if (e.t === 'falar' && e.com === quem) l.push({ tipo: 'entrega', m, falta: faltaLevar(heroi, e) }); }
  for (const m of LISTA) if (m.de === quem && liberada(h, m)) l.push({ tipo: 'nova', m, cedo: heroi.nivel < m.minimo });
  return l.sort((a, b) => (a.tipo === 'entrega' ? 0 : 1) - (b.tipo === 'entrega' ? 0 : 1) || ORDEM[a.m.tipo] - ORDEM[b.m.tipo]);
}
export const faltaLevar = (heroi, e) => (e.leva ? Object.entries(e.leva).filter(([k, n]) => (heroi.materiais[k] || 0) < n).map(([k, n]) => [k, n - (heroi.materiais[k] || 0)]) : []);
export const visivel = (hist, p) => (p.x === undefined ? false : !p.quando || !!p.quando(hist.feitas, hist.ativas));
/** Onde a pessoa esta agora (algumas mudam de lugar com a historia). */
export const lugarDe = (hist, p) => ({ x: p.x, z: p.z, r: p.r, ...(p.muda?.(hist.feitas, hist.ativas) || {}) });
/** Durante "Quem e Tuca?" a vila perde o nome, e so volta quando voce lembra. */
const SEM_NOME = ['alquimista', 'mercador', 'ferreiro', 'treinador'];
export function nomeDe(hist, id) {
  const a = hist.ativas.c7_tuca, k = SEM_NOME.indexOf(id); if (a && k >= 0 && a.etapa <= k) return '???';
  return PESSOAS[id]?.nome || '';
}
export const velasAcesas = (hist) => ['c1_rei', 'c2_lorde', 'c3_ent', 'c4_yeti', 'c5_colosso', 'c6_dragao'].map((id) => !!hist.feitas[id] || (hist.ativas[id]?.etapa ?? 0) >= 3);
export const noiteGrande = (hist) => velasAcesas(hist)[5] && !hist.feitas.c7_fim;
/** Capitulo em que o heroi esta, de 0 a 7 (8 = terminou). */
export function capitulo(hist) { if (hist.feitas.c7_dia) return 8; let c = 0; for (const m of HISTORIA) if (m.tipo === 'principal' && (hist.feitas[m.id] || hist.ativas[m.id])) c = Math.max(c, m.cap); return c; }
export const proximaPrincipal = (hist) => HISTORIA.find((m) => m.tipo === 'principal' && !hist.feitas[m.id]) || null;
/** Quem entendeu a cobra: leu bastante do caderno ou foi gentil no caminho. */
export const entendeu = (hist) => { const m = hist.marcas, bom = [m.juca === 'paz', m.damiao === 'paz', m.rosa === 'entendeu', m.iara === 'junto', m.nino === 'desculpa', m.iara2 === 'agora' || m.iara2 === 'cartas', +m.voz > 0].filter(Boolean).length; return hist.paginas.length >= 6 || bom >= 4; };

// ------------------------------------------------------------------ andar
export function comecar(heroi, id) { const h = heroi.hist; h.ativas[id] = { etapa: 0, n: 0, ok: [] }; const seguida = MISSOES.get(h.segue), nova = MISSOES.get(id); if (!seguida || nova.tipo === 'principal' || seguida.tipo !== 'principal') h.segue = id; return etapaDe(h, id); }
/** Passa para a proxima etapa. Devolve { acabou, etapa }. */
export function avancar(heroi, id) {
  const h = heroi.hist, m = MISSOES.get(id), a = h.ativas[id]; if (!a) return null;
  const e = m.etapas[a.etapa]; if (e.leva) for (const [k, n] of Object.entries(e.leva)) heroi.materiais[k] = Math.max(0, (heroi.materiais[k] || 0) - n);
  if (e.alto && heroi.alto && !heroi.alto[e.alto]) heroi.alto[e.alto] = 1;
  if (e.vara && heroi.pesca) heroi.pesca.vara = Math.max(heroi.pesca.vara, e.vara); if (e.nuvem && heroi.pesca) heroi.pesca.nuvem = 1; if (e.fitas && heroi.festa) heroi.festa.fitas = Math.min(9999, heroi.festa.fitas + e.fitas); if (e.leira && heroi.deposito) heroi.deposito.leira = Math.min(99, (heroi.deposito.leira || 0) + e.leira);
  if (e.barco && heroi.barco && heroi.barco.tem < e.barco) heroi.barco.tem = heroi.barco.usa = e.barco;
  if (a.etapa + 1 < m.etapas.length) { h.ativas[id] = { etapa: a.etapa + 1, n: 0, ok: [] }; return { acabou: false, etapa: m.etapas[a.etapa + 1] }; }
  delete h.ativas[id]; h.feitas[id] = 1;
  if (h.segue === id) h.segue = ativas(h).sort((x, y) => ORDEM[x.tipo] - ORDEM[y.tipo])[0]?.id || null;
  return { acabou: true, premio: premioDe(heroi, m) };
}
/** Quantos faltam numa etapa de contar. */
export const total = (e) => (e.t === 'mexer' ? e.precisa || e.pontos.length : e.t === 'corrida' ? e.pontos.length : e.t === 'aros' ? e.aros.length : e.n || 1);
const contem = (alvo, x) => !alvo || (Array.isArray(alvo) ? alvo.includes(x) : alvo === x);
/** Quantas das runas pedidas a pessoa ja sabe: quem aprendeu antes da missao nao precisa aprender de novo. */
export const aprendidas = (heroi, e) => Math.min(total(e), Object.keys(MAGIAS).filter((k) => contem(e.alvo, k) && sabe(heroi, k)).length);
const minhas = (h) => [...Object.values(h.equip), ...(h.mochila || [])].filter(Boolean), encaixadas = (h) => minhas(h).reduce((n, i) => n + gemasDe(i).length, 0);
/** Etapa que a pessoa ja cumpriu antes de chegar nela: runa que sabe, bicho que domou. Devolve quantos, ou -1 quando nao se aplica. */
export const jaTem = (heroi, e) => (e.t === 'aprender' ? aprendidas(heroi, e) : e.t === 'domar' ? +temMascote(heroi, e.alvo) : e.t === 'pena' ? Math.min(total(e), penasDe(heroi.alto)) : e.t === 'obra' ? Math.min(total(e), nivelDa(heroi.vila, e.alvo)) : e.t === 'casa' ? Math.min(total(e), heroi.casa.nivel || 1) : e.t === 'gema' ? Math.min(total(e), totalDeGemas(heroi) + encaixadas(heroi)) : e.t === 'encaixar' ? Math.min(total(e), encaixadas(heroi)) : e.t === 'costurar' ? Math.min(total(e), minhas(heroi).filter(conjDe).length) : e.t === 'conjunto' ? Math.min(total(e), Math.max(0, ...Object.values(contarConj(heroi.equip)))) : e.t === 'encantar' ? +(!!heroi.equip.arma?.enc) : e.t === 'ilha' ? Math.min(total(e), ilhasDe(heroi.hist).filter((i) => contem(e.alvo, i.id)).length) : e.t === 'garrafa' ? Math.min(total(e), GARRAFAS.filter((g) => heroi.hist.achados.includes(`g_${g.id}`)).length) : e.t === 'barco' ? Math.min(total(e), heroi.barco?.tem || 0) : e.t === 'andar' ? +((heroi.porao?.fundo || 0) >= e.andar) : e.t === 'chegar' ? +heroi.hist.achados.includes(`l_${e.alvo}`) : -1);
/** Ilhas que a pessoa ja pisou. */
export const ilhasDe = (hist) => ILHAS.filter((i) => hist.achados.includes(`l_${i.id}`));
/** Um acontecimento do jogo (matar, colher, pocao, beber, horda, chefe). Devolve as missoes que mudaram. */
export function acontecer(heroi, tipo, alvo, n = 1) {
  const h = heroi.hist, l = [];
  for (const id of Object.keys(h.ativas)) {
    const e = etapaDe(h, id), a = h.ativas[id]; if (e.t !== tipo || !contem(tipo === 'beber' ? e.efeito : e.alvo, alvo)) continue;
    a.n = jaTem(heroi, e) >= 0 ? jaTem(heroi, e) : Math.min(total(e), a.n + n); l.push({ id, e, n: a.n, pronta: a.n >= total(e) });
  }
  return l;
}
/** Mexeu num ponto. Devolve true quando a etapa inteira acabou. */
export function tocarPonto(hist, id, i) { const a = hist.ativas[id], e = etapaDe(hist, id); if (!a.ok.includes(i)) a.ok.push(i); a.n = a.ok.length; return a.n >= total(e); }
/** Pontos que ainda faltam, na ordem certa quando importa. */
export function pontosDe(hist, id) { const e = etapaDe(hist, id), a = hist.ativas[id]; if (e?.t !== 'mexer') return []; const l = e.pontos.map((p, i) => ({ ...p, i })).filter((p) => !a.ok.includes(p.i)); return e.ordem ? l.slice(0, 1) : l; }

// ------------------------------------------------------------------ premio
/** Quem ja passou do nivel da missao aprende menos com ela: a curva se corrige sozinha, sem travar ninguem. */
export const xpDaMissao = (m, nivel = m.nivel) => Math.round(m.peso * xpPara(m.nivel) * Math.min(1, Math.max(0.4, 1 - (m.tipo === 'principal' || m.tipo === 'ligada' ? 0.13 : 0.08) * (nivel - m.nivel))));
export function premioDe(heroi, m) {
  const fim = m.itens?.[heroi.hist.marcas.fim], p = fim || m.item; let item = null;
  if (p?.lenda) item = criarLenda(p.lenda, heroi.nivel);   // arma de historia: cresce com a pessoa
  else if (p?.conj) { const c = Object.entries(contarConj(heroi.equip)).sort((a, b) => b[1] - a[1])[0]?.[0] || ORDEM_CONJ.find((k) => CONJUNTOS[k].combina.includes(heroi.classe)) || ORDEM_CONJ[0]; item = criarPeca(c, ESPACOS_CONJ.find((s) => !minhas(heroi).some((i) => i.slot === s && conjDe(i) === c)) || 'costas', heroi.nivel); }
  else if (p) {
    const base = p.base === 'minha' ? heroi.equip.arma?.base || classeDe(heroi).arma : p.base; item = criarItem({ nivel: m.nivel, raridade: p.raridade, slot: p.slot, base });
    item.nome = p.nome; item.nomeProprio = true; if (p.poder) item.poder = p.poder; for (const [k, v] of Object.entries(p.bonus || {})) item.bonus[k] = Math.round(((item.bonus[k] || 0) + v) * 10) / 10; if (p.slot === 'arma') item.vinculo = true;
  }
  return { xp: xpDaMissao(m, heroi.nivel), ouro: m.ouro, item, gemas: m.gemas || [] };
}

// ------------------------------------------------------------------ lutas de missao
/** 'bandido!Nó-Cego*1' -> { tipo, nome, n } */
export function lerOnda(onda) { const l = []; for (const t of onda) { const [quem, n] = t.split('*'), [tipo, nome] = quem.split('!'); for (let i = 0; i < (+n || 1); i++) l.push({ tipo, nome: nome || null, elite: !!nome }); } return l; }
const deGuarda = (e, nivel) => (e.guarda ? { x: e.x, z: e.z, raio: 11, nivel, ondas: [e.guarda] } : null);
/** A luta de uma etapa. So sai daqui o que esta escrito na historia: serve para conferir pedidos de outros jogadores. */
export function lutaDe(id, etapa) {
  const m = MISSOES.get(id), e = m?.etapas[etapa]; if (!e) return null;
  if (e.t === 'luta') return e; if (e.t === 'cavar') return deGuarda(e, m.nivel); if (e.emboscada) return e.emboscada; return null;
}
/** Nome proprio de um inimigo de missao, pelo id `q:missao:etapa:onda:indice`. */
export function nomeProprio(idInimigo) { const m = /^q:(\w+):(\d+):(\d+):(\d+)$/.exec(idInimigo); if (!m) return null; const l = m[1] === 'porao' ? agora.p?.salas[+m[2]]?.luta : lutaDe(m[1], +m[2]); return (l?.ondas[+m[3]] && lerOnda(l.ondas[+m[3]])[+m[4]]?.nome) || null; }

// ------------------------------------------------------------------ onde ir
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2, maisPerto = (l, p) => l.reduce((m, x) => (!m || d2(x, p) < d2(m, p) ? x : m), null);
export const fontesDe = (mat) => Object.entries(INIMIGOS).filter(([, d]) => d.solta?.[mat] >= 0.25 && !d.chefe && !d.cerco).map(([k]) => k);
const bichos = (tipos, p, nivel) => { const l = ACAMPAMENTOS.filter((a) => a.tipos.some((t) => !tipos || tipos.includes(t))), bom = l.filter((a) => a.nivel <= nivel + 2 && a.nivel >= nivel - 7); return maisPerto(bom.length ? bom : l, p); };
const planta = (tipo, p) => maisPerto(COLHEITA.filter((c) => (tipo ? c.tipo === tipo : ehPlanta(c.tipo))), p);
/** Para onde a missao aponta: [{ x, z, r? }]. Lista vazia quando o jogador precisa descobrir sozinho. */
/** Pessoa vira so um ponto: o `r` dela e a direcao do corpo, nao o raio de uma area. */
const onde = (h, q) => { const l = lugarDe(h, q); return l?.x === undefined ? [] : [{ x: l.x, z: l.z }]; };
export function alvosDe(heroi, id, p) {
  const h = heroi.hist, m = MISSOES.get(id), e = etapaDe(h, id); if (!e) { if (m.de && liberada(h, m)) return onde(h, PESSOAS[m.de]); return []; }
  const lista = (t) => (t ? (Array.isArray(t) ? t : [t]) : null);
  switch (e.t) {
    case 'falar': {
      const f = faltaLevar(heroi, e)[0]; if (f) { const pl = COLHEITA.some((c) => c.tipo === f[0]) && planta(f[0], p), b = fontesDe(f[0]), c = b.length ? bichos(b, p, heroi.nivel) : null; return [pl || c].filter(Boolean).map((q) => ({ x: q.x, z: q.z, r: 12 })); }
      const q = e.fundo ? null : PESSOAS[e.com]; return q ? onde(h, q) : [];
    }
    case 'matar': { const c = bichos(lista(e.alvo), p, heroi.nivel); return c ? [{ x: c.x, z: c.z, r: c.raio + 4 }] : lista(e.alvo).includes('mimico') ? [{ x: ELEVADOR.x, z: ELEVADOR.z }] : []; }
    case 'colher': { const c = planta(e.alvo, p); return c ? [{ x: c.x, z: c.z }] : []; }
    case 'beber': { const c = planta('erva_fogo', p); return [c && { x: c.x, z: c.z }, ...onde(h, PESSOAS.alquimista)].filter(Boolean); }
    case 'aprender': { const l = Object.values(PEDRAS).filter((q) => contem(e.alvo, q.id) && !sabe(heroi, q.id)), pode = l.filter((q) => nivelDaMagia(heroi, q.id) <= heroi.nivel), c = maisPerto(pode.length ? pode : l, p); return c ? [{ x: c.x + 1.8 * Math.sin(c.r), z: c.z + 1.8 * Math.cos(c.r) }] : []; }
    case 'domar': { const q = mascote(e.alvo), [k, n] = q.gosta; if ((heroi.materiais[k] || 0) < n) { const pl = COLHEITA.some((c) => c.tipo === k) && planta(k, p), b = fontesDe(k), c = pl || (b.length ? bichos(b, p, heroi.nivel) : null); if (c) return [{ x: c.x, z: c.z, r: 12 }]; } return [{ x: q.x, z: q.z, r: 9 }]; }
    case 'rodeio': return [{ x: e.x, z: e.z }];
    case 'ilha': { const i = maisPerto(ILHAS.filter((q) => contem(e.alvo, q.id) && !h.achados.includes(`l_${q.id}`)), p); return i ? [{ x: i.x, z: i.z, r: i.raio }] : []; }
    case 'andar': return [{ x: ELEVADOR.x, z: ELEVADOR.z }];
    case 'chegar': { const q = ZONAS[e.alvo].porta; return [{ x: q.x, z: q.z, r: q.raio }]; }
    case 'aros': { const q = e.aros[Math.min(e.aros.length - 1, h.ativas[id].n)]; return [{ x: q[0], z: q[1] }]; }
    case 'poleiro': { const q = e.alvo ? POLEIRO_DE.get([].concat(e.alvo)[0]) : maisPerto(POLEIROS, p); return q ? [{ x: q.x, z: q.z }] : []; }
    case 'pena': { const q = maisPerto(POLEIROS.filter((o) => o.pena && o.y - o.chao < 14 && !heroi.alto.penas.includes(o.id)), p); return q ? [{ x: q.x, z: q.z }] : []; }
    case 'planar': { const q = maisPerto(CORRENTES, p); return q ? [{ x: q.x, z: q.z }] : []; }
    case 'escalar': { const q = maisPerto(POLEIROS.filter((o) => o.pe), p); return q ? [{ x: q.x, z: q.z }] : []; }
    case 'garrafa': { const g = maisPerto(GARRAFAS.filter((q) => !h.achados.includes(`g_${q.id}`)), p); return g ? [{ x: g.x, z: g.z, r: 30 }] : []; }
    case 'pescar': { const q = e.alvo ? BEIRAS[PEIXES[e.alvo]?.agua] : BEIRAS.lago; return q ? [{ x: q.x, z: q.z, r: 14 }] : []; }
    case 'cozinhar': return onde(h, PESSOAS.pipoca); case 'comer': return []; case 'cartaz': return [{ x: 44, z: 78.6, r: 5 }]; case 'pedido': return onde(h, PESSOAS.nono); case 'brincar': return [{ x: LARGO.x, z: LARGO.z, r: 7 }]; case 'plantar': case 'regar': case 'colheita': return CASAS[p.lote] ? [{ x: CASAS[p.lote].x, z: CASAS[p.lote].z, r: 7 }] : []; case 'correr': case 'vencer': { const l = LARGADAS.find((q) => q.id === e.alvo); return l ? [{ x: l.x, z: l.z, r: 7 }] : []; }
    case 'gema': { const c = maisPerto(COLHEITA.filter((q) => NA_PEDRA[q.tipo] && q.x < 1000), p); return c ? [{ x: c.x, z: c.z }] : []; }
    case 'encaixar': case 'costurar': return onde(h, PESSOAS.ferreiro);
    case 'arrancada': case 'encantar': return e.t === 'encantar' ? onde(h, PESSOAS.ferreiro) : [];
    case 'obra': { const f = trava(heroi.vila, e.alvo) ? {} : faltaPara(heroi.vila, e.alvo), k = Object.keys(f).find((q) => q !== 'ouro' && (heroi.materiais[q] || 0) < f[q]), c = k && COLHEITA.some((q) => q.tipo === k) && planta(k, p); return c ? [{ x: c.x, z: c.z, r: 12 }] : onde(h, PESSOAS.bira); }
    case 'defender': case 'casa': case 'decorar': return e.t === 'defender' ? onde(h, PESSOAS.bira) : e.alvo && CASAS[p.lote] ? [{ x: CASAS[p.lote].x, z: CASAS[p.lote].z, r: 7 }] : [];
    case 'pocao': return onde(h, PESSOAS.alquimista);
    case 'horda': return [{ x: -7.5, z: -22 }];
    case 'chefe': { const l = ACAMPAMENTOS.find((a) => a.chefe === e.alvo); return l ? [{ x: l.x, z: l.z, r: 10 }] : [{ x: ELEVADOR.x, z: ELEVADOR.z }]; }
    case 'luta': return e.fundo ? [] : [{ x: e.x, z: e.z, r: e.raio }];
    case 'mexer': return pontosDe(h, id).map((q) => (e.segredo ? { x: q.x + 9 * Math.sin(q.i * 5 + 1), z: q.z + 9 * Math.cos(q.i * 5 + 1), r: 24 } : { x: q.x, z: q.z }));
    case 'seguir': case 'guiar': return [{ ...e.ate, r: 5 }];
    case 'ir': case 'emote': return [{ x: e.x, z: e.z, r: e.raio }];
    case 'pegar': return [{ x: e.x, z: e.z, r: e.raio }];
    case 'corrida': { const q = e.pontos[Math.min(e.pontos.length - 1, h.ativas[id].n)]; return [{ x: q[0], z: q[1] }]; }
    default: return [];   // cavar: o mapa desenhado e o verso sao a unica pista
  }
}
/** Texto da etapa com o andamento. */
export function andamento(heroi, id) {
  const h = heroi.hist, e = etapaDe(h, id), a = h.ativas[id]; if (!e) return { texto: '', conta: '' };
  if (e.t === 'domar') { const [k, q] = mascote(e.alvo).gosta; return { texto: e.o, conta: `${MATERIAIS[k].nome}: ${Math.min(q, heroi.materiais[k] || 0)}/${q}` }; }
  if (e.t === 'obra') { const v = heroi.vila, n = nivelDa(v, e.alvo), f = Object.entries(faltaPara(v, e.alvo)); return { texto: e.o, conta: trava(v, e.alvo) || (total(e) > 1 ? `nível ${n}/${total(e)}` : f.map(([k, q]) => `${k === 'ouro' ? 'Ouro' : MATERIAIS[k].nome}: ${Math.min(q, k === 'ouro' ? heroi.ouro : heroi.materiais[k] || 0)}/${q}`).join(' · ')) }; }
  const falta = e.leva && Object.entries(e.leva).map(([k, n]) => `${Math.min(n, heroi.materiais[k] || 0)}/${n}`).join(' · '), n = total(e);
  return { texto: e.o || (e.t === 'cavar' ? `Decifre: ${e.titulo}` : ''), conta: falta || (n > 1 && e.t !== 'luta' ? `${Math.min(n, a.n)}/${n}` : '') };
}
