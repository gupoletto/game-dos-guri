// Vozes gravadas: acha a gravacao de cada fala, toca, mede o volume para a boca e abaixa a musica.
// As gravacoes ficam em public/vozes/<idioma>/ e a lista delas em public/vozes/<idioma>.json (chave: [segundos, texto traduzido]).
import { abrirVoz, abaixar } from './audio.js';
import { chaveDaFala } from './falas.js';
import { baixar, insistir } from './baixar.js';
import { config } from './save.js';

const BASE = import.meta.env?.BASE_URL || '/', prontas = new Map(), listas = {}; let tocando = null;
/** Baixa a lista de gravacoes do idioma. Sem ela o jogo segue, so com o murmurio. */
export function carregarVozes(l = config.idioma) { return (listas[l] ||= insistir(() => baixar(`${BASE}vozes/${l}.json`, 'json')).then((x) => (listas[l].d = x)).catch(() => { delete listas[l]; return {}; })); }
const lista = () => (listas[config.idioma] || carregarVozes())?.d || {}, nomeDe = (q, t, h) => (q === 'eu' ? `${chaveDaFala(q, t)}-${h}` : chaveDaFala(q, t));
/** Texto da fala no idioma escolhido. */
export const noIdioma = (q, t) => (config.idioma === 'pt' ? t : lista()[chaveDaFala(q, t)]?.[1] || t);
function buscar(n) {
  const k = `${config.idioma}/${n}`; if (prontas.has(k)) { const x = prontas.get(k); prontas.delete(k); prontas.set(k, x); return x; } const x = insistir(() => baixar(`${BASE}vozes/${k}.mp3`, 'arrayBuffer'), 3, 300).catch((e) => { prontas.delete(k); throw e; });
  prontas.set(k, x); x.catch(() => {}); if (prontas.size > 40) prontas.delete(prontas.keys().next().value); return x;
}
const liga = () => config.vozes > 0;
export function adiantar(q, t, h) { const n = nomeDe(q, t, h); if (liga() && lista()[n]) buscar(n); }
/** Toca a gravacao `n`. Devolve { dur, fim, nivel(), volume(v), parar() } ou null se nao existir. */
export function tocar(n, { forca = 1 } = {}) {
  const seg = lista()[n]?.[0]; if (!liga() || !seg) return null; let s = null; const v = { dur: seg, fim: false, comecou: false, nivel: () => (s && !v.fim ? s.nivel() : 0), volume: (x) => s?.volume(x * forca), parar: () => { if (v.fim) return; v.fim = true; s?.parar(); } };
  buscar(n).then((b) => abrirVoz(b.slice(0))).then((x) => { if (v.fim || !x) { v.fim = true; x?.parar(); return; } s = x; v.comecou = true; x.volume(forca); x.comecar(() => { v.fim = true; }); }).catch(() => { v.fim = true; }); return v;
}
/** Fala de conversa ou de rua. So uma por vez: a nova corta a anterior. */
export function dizer(q, t, h, op) { tocando?.parar(); tocando = tocar(nomeDe(q || 'narrador', t, h), op); if (tocando && !op?.rua) abaixar(tocando); return tocando; }
let ultimo = 0;
/** Frase curta do heroi durante o jogo. Rara de proposito, para nao cansar. */
export function gritar(nome, h, { chance = 1, espera = 10, forca = 0.9 } = {}) { const t = performance.now() / 1000; if ((tocando && !tocando.fim) || t - ultimo < espera || Math.random() > chance) return null; const v = tocar(`${nome}-${h}`, { forca }); if (v) { ultimo = t; tocando = v; } return v; }
