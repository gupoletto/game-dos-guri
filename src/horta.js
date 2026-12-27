// A plantacao do quintal, sem tela: culturas, tempo de crescer, agua, colheita, celeiro e pedidos do dia. Quem poe na cena e plantar.js.
// Cada canteiro e uma peca `leira` do quintal (dados.js) e guarda nela mesma o que cresce: `p` = [cultura, quando plantou (em segundos), regas].
import { xpPara } from './regras.js';

const { floor, min, max, round } = Math, MIN = 60, limitar = (v, a, b) => max(a, min(b, v)), inteiro = (v, a, b) => (Number.isFinite(+v) ? limitar(floor(+v), a, b) : a);
const C = (nome, varios, nivel, tempo, preco, vale, rende, cor, dito) => ({ nome, varios, nivel, tempo: tempo * MIN, preco, vale, rende, cor, dito });
/** `tempo` em segundos, sem regar; `rende` = de quanto a quanto; `preco` da semente e `vale` de cada um no nivel 1. */
export const CULTURAS = {
  rabanete: C('Rabanete', 'rabanetes', 1, 3, 4, 3, [2, 4], '#f0427a', 'O único legume que não faz suspense.'),
  alface: C('Alface', 'alfaces', 1, 8, 5, 3, [3, 5], '#9ad24a', 'Cresce de camada em camada. É tímida.'),
  cenoura: C('Cenoura', 'cenouras', 3, 15, 7, 4, [3, 5], '#ff8420', 'Só se sabe o tamanho na hora de puxar.'),
  tomate: C('Tomate', 'tomates', 5, 30, 10, 5, [3, 6], '#ec3424', 'É fruta. Não comente com a salada.'),
  milho: C('Milho', 'milhos', 7, 45, 12, 8, [3, 4], '#ffc22c', 'Tem orelha. Cuidado com segredo perto dele.'),
  morango: C('Morango', 'morangos', 10, 75, 16, 7, [4, 7], '#ff3a4a', 'De cada três, um some no caminho até o cesto.'),
  abobora: C('Abóbora', 'abóboras', 12, 120, 22, 32, [1, 2], '#ff8420', 'Uma só já ocupa a conversa inteira.'),
  pimenta: C('Pimenta-Brava', 'pimentas-bravas', 16, 180, 28, 13, [4, 6], '#d8281c', 'Fica olhando para você enquanto cresce.'),
  melancia: C('Melancia', 'melancias', 20, 300, 36, 47, [1, 3], '#5fb03c', 'Bata três vezes. Se responderem, está boa.'),
  flor_lua: C('Flor da Lua', 'flores da lua', 24, 480, 55, 75, [1, 3], '#b9a8ff', 'Abre quando ninguém está olhando. Pisque.'),
};
export const ORDEM = Object.keys(CULTURAS), REGAS = 3, GANHO_AGUA = 0.15, LIMITE = 999, GIGANTE = 3, UMA_EM = 14;
/** Quantos canteiros cabem em cada nivel da casa. */
export const LEIRAS = [2, 3, 4, 5, 6], LEIRAS_FORA = [1, 2, 3];
export const maxLeiras = (nivel, comprada) => { const l = comprada ? LEIRAS_FORA : LEIRAS; return l[limitar(nivel, 1, l.length) - 1]; };
const escala = (nivel) => 1 + nivel / 14;
export const precoDaSemente = (id, nivel = 1) => round(CULTURAS[id].preco * escala(nivel)), valeCada = (id, nivel = 1) => round(CULTURAS[id].vale * escala(nivel) * 10) / 10;

// ------------------------------------------------------------------ crescer
/** Quanto a planta leva, em segundos. Cada rega adianta 15% do tempo dela. */
export const tempoDe = (p) => CULTURAS[p[0]].tempo * (1 - GANHO_AGUA * p[2]);
/** De 0 (acabou de plantar) a 1 (madura). `agora` em segundos. */
export const cresceu = (p, agora) => limitar((agora - p[1]) / tempoDe(p), 0, 1);
export const madura = (p, agora) => cresceu(p, agora) >= 1;
/** A terra seca tres vezes: ao plantar, com um terco e com dois tercos do caminho. */
export const seca = (p, agora) => { const k = cresceu(p, agora); return p[2] < REGAS && k < 1 && k >= p[2] / REGAS; };
/** 0 broto, 1 pequena, 2 quase, 3 madura. */
export const estagio = (p, agora) => { const k = cresceu(p, agora); return k >= 1 ? 3 : k > 0.6 ? 2 : k > 0.22 ? 1 : 0; };
export const falta = (p, agora) => max(0, tempoDe(p) - (agora - p[1]));
export const dizFalta = (s) => (s >= 3600 ? `${floor(s / 3600)} h ${round((s % 3600) / 60)} min` : s >= 60 ? `${Math.ceil(s / 60)} min` : `${Math.ceil(s)} s`);
/** Sorteio que da igual em todo aparelho, porque sai da propria planta. */
const dado = (p, n) => { let h = 2166136261 ^ n; for (const c of `${p[0]}${p[1]}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
/** Quem regou as tres vezes tem chance de colher uma gigante. */
export const ehGigante = (p) => p[2] >= REGAS && dado(p, 7) < 1 / UMA_EM;
export const quantoRende = (p, espantalho = false) => { const [a, b] = CULTURAS[p[0]].rende, n = a + floor(dado(p, 3) * (b - a + 1)) + (p[2] >= REGAS ? 1 : 0) + (espantalho ? 1 : 0); return ehGigante(p) ? n * GIGANTE : n; };

// ------------------------------------------------------------------ o que e de cada pessoa
export const hortaNova = () => ({ cel: {}, livro: {}, gig: 0, ajuda: 0, feitos: 0, ped: { d: 0, f: [0, 0, 0] } });
export const abriu = (h, id) => h.nivel >= CULTURAS[id].nivel;
export function plantar(h, leira, id, agora) { if (!Object.hasOwn(CULTURAS, id) || leira.p || !abriu(h, id)) return 'Ainda não dá para plantar isso'; const o = precoDaSemente(id, h.nivel); if (h.ouro < o) return 'Falta ouro'; h.ouro -= o; leira.p = [id, floor(agora), 0]; return null; }
export function regar(leira, agora) { const p = leira.p; if (!p || !seca(p, agora)) return false; const k = cresceu(p, agora); p[2]++; p[1] = floor(agora - k * tempoDe(p)); return true; }
/** Guarda no celeiro: { id, n, gigante, nova }, ou null se ainda esta verde. */
export function colher(h, leira, agora, espantalho = false) {
  const p = leira.p; if (!p || !madura(p, agora)) return null; const [id] = p, n = quantoRende(p, espantalho), gigante = ehGigante(p), H = h.horta, nova = !H.livro[id]; H.cel[id] = min(LIMITE, (H.cel[id] || 0) + n); H.livro[id] = min(99999, (H.livro[id] || 0) + n); if (gigante) H.gig++; delete leira.p; return { id, n, gigante, nova };
}
/** Tirou o canteiro do lugar: o que esta maduro vai para o celeiro, o que esta verde volta em ouro. */
export function desmanchar(h, leira, agora) { if (!leira.p) return null; const c = colher(h, leira, agora); if (c) return c; const o = precoDaSemente(leira.p[0], h.nivel); h.ouro += o; delete leira.p; return { ouro: o }; }
export function vender(h, id, n = 1) { const c = h.horta.cel, q = min(n, c[id] || 0); if (!(q > 0) || !Object.hasOwn(CULTURAS, id)) return 0; const o = max(1, round(q * valeCada(id, h.nivel))); c[id] -= q; if (!c[id]) delete c[id]; h.ouro += o; return o; }

// ------------------------------------------------------------------ pedidos do dia
/** O dia vira a meia-noite de Brasilia. */
export const diaDe = (agora) => floor((agora - 3 * 3600) / 86400);
const QUEM = ['Pipoca', 'Dona Brasa', 'Vó Zefa', 'Seu Lorota', 'Dona Cota', 'Tuca', 'Neide das Neves', 'Mestre Bira', 'Dona Marola', 'Nhô Quim', 'Berenice', 'Seu Valdemar'];
const PRA = ['quer fazer sopa', 'prometeu um jantar', 'está de dieta desde ontem', 'perdeu uma aposta', 'vai receber visita', 'jura que é remédio', 'quer enfeitar a janela', 'está com desejo', 'disse que é para um amigo', 'não quis explicar'];
/** Tres pedidos por dia, do tamanho de quem planta. */
export function pedidosDe(dia, nivel) {
  const l = ORDEM.filter((id) => CULTURAS[id].nivel <= nivel), d = (n) => dado(['ped', dia], n); return [0, 1, 2].map((i) => {
    const k = l[min(l.length - 1, floor(((i + d(i * 5 + 1)) / 3) * l.length))], q = CULTURAS[k], n = max(1, round(((q.rende[0] + q.rende[1]) / 2 + 1) * (1 + floor(d(i * 5 + 2) * 2)))); return { i, id: k, n, quem: QUEM[(floor(d(99) * QUEM.length) + i * 5) % QUEM.length], pra: PRA[(floor(d(98) * PRA.length) + i * 3) % PRA.length], ouro: round(n * valeCada(k, nivel) * 2.2) + 8, xp: max(6, round(xpPara(nivel) * (0.012 + 0.004 * i))) };
  });
}
export function doDia(h, agora) { const d = diaDe(agora), p = h.horta.ped; if (p.d !== d) { p.d = d; p.n = h.nivel; p.f = [0, 0, 0]; } return pedidosDe(d, p.n || h.nivel).map((q) => ({ ...q, feito: !!p.f[q.i] })); }
export function entregar(h, i, agora) { const q = doDia(h, agora)[i]; if (!q || q.feito || (h.horta.cel[q.id] || 0) < q.n) return null; const c = h.horta.cel; c[q.id] -= q.n; if (!c[q.id]) delete c[q.id]; h.horta.ped.f[i] = 1; h.horta.feitos++; return { ...q, todos: h.horta.ped.f.every(Boolean) }; }

// ------------------------------------------------------------------ o que vem de fora
/** O que cresce num canteiro, ou null. */
export function plantaValida(p) { return Array.isArray(p) && typeof p[0] === 'string' && Object.hasOwn(CULTURAS, p[0]) && Number.isFinite(p[1]) && p[1] > 0 && p[1] < 1e11 ? [p[0], floor(p[1]), inteiro(p[2], 0, REGAS)] : null; }
export function hortaValida(v) {
  const h = hortaNova(); if (!v || typeof v !== 'object') return h; for (const id of ORDEM) { const c = inteiro(v.cel?.[id], 0, LIMITE), l = inteiro(v.livro?.[id], 0, 99999); if (c) h.cel[id] = c; if (l || c) h.livro[id] = max(l, c); }
  h.gig = inteiro(v.gig, 0, 9999); h.ajuda = inteiro(v.ajuda, 0, 99999); h.feitos = inteiro(v.feitos, 0, 99999); if (v.ped && typeof v.ped === 'object') { h.ped.d = inteiro(v.ped.d, 0, 1e6); if (Array.isArray(v.ped.f)) h.ped.f = [0, 1, 2].map((i) => (v.ped.f[i] ? 1 : 0)); const n = inteiro(v.ped.n, 0, 50); if (n) h.ped.n = n; } return h;
}
