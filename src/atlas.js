// O mapa que se descobre andando: quadriculas de 50 m que saem da nevoa, quanto falta e o premio de cada parte. Sem tela: testes/mar.test.js confere.
import { ILHAS, MAR } from './ilhas.js';

export const LADO = 50, N = Math.ceil((MAR * 2) / LADO), TERRA_ATE = 400;
const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', LETRAS = Math.ceil((N * N) / 6);
const cel = (v) => Math.floor((v + MAR) / LADO), meio = (i) => i * LADO - MAR + LADO / 2;
const naTerra = (i, j) => Math.abs(meio(i)) < TERRA_ATE && Math.abs(meio(j)) < TERRA_ATE;
/** Partes do mapa que contam separado. */
export const PARTES = { terra: 'Continente', mar: 'Mar' };
const TOTAL = { terra: 0, mar: 0 }; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) TOTAL[naTerra(i, j) ? 'terra' : 'mar']++;
/** De quanto em quanto vem premio, em % do mapa inteiro. */
export const MARCAS = [10, 25, 50, 75, 100];

export const atlasNovo = () => ({ m: '', p: 0 });
export function atlasValido(x) {
  const a = atlasNovo(); if (!x || typeof x !== 'object') return a; if (typeof x.m === 'string' && x.m.length === LETRAS && /^[\w-]+$/.test(x.m)) a.m = x.m; a.p = Number.isInteger(x.p) ? Math.max(0, Math.min(MARCAS.length, x.p)) : 0; return a;
}
const abrir = (a) => { const v = new Uint8Array(N * N); if (a.m) for (let k = 0; k < LETRAS; k++) { const b = B.indexOf(a.m[k]); for (let q = 0; q < 6; q++) if (b & (1 << q) && k * 6 + q < v.length) v[k * 6 + q] = 1; } return v; };
const fechar = (v) => { let s = ''; for (let k = 0; k < LETRAS; k++) { let b = 0; for (let q = 0; q < 6; q++) if (v[k * 6 + q]) b |= 1 << q; s += B[b]; } return s; };
/** As quadriculas abertas, uma por uma (N x N, por linhas de z). */
let guarda = [null, null];
export function quadros(a) { if (guarda[0] !== a.m) guarda = [a.m, abrir(a)]; return guarda[1]; }
export const visto = (a, x, z) => { const i = cel(x), j = cel(z); return i >= 0 && j >= 0 && i < N && j < N && !!quadros(a)[j * N + i]; };
/** Tira a nevoa em volta de (x, z). Devolve quantas quadriculas novas. */
export function revelar(a, x, z, raio = 70) {
  const v = quadros(a); let novo = null, n = 0; for (let j = Math.max(0, cel(z - raio)); j <= Math.min(N - 1, cel(z + raio)); j++) for (let i = Math.max(0, cel(x - raio)); i <= Math.min(N - 1, cel(x + raio)); i++) {
    const dx = Math.max(0, Math.abs(meio(i) - x) - LADO / 2), dz = Math.max(0, Math.abs(meio(j) - z) - LADO / 2); if (dx * dx + dz * dz > raio * raio || (novo || v)[j * N + i]) continue; novo ||= v.slice(); novo[j * N + i] = 1; n++;
  }
  if (n) { a.m = fechar(novo); guarda = [a.m, novo]; } return n;
}
/** Quanto ja foi visto: { terra, mar, tudo }, de 0 a 1. */
export function explorado(a) { const v = quadros(a), n = { terra: 0, mar: 0 }; for (let k = 0; k < v.length; k++) if (v[k]) n[naTerra(k % N, Math.floor(k / N)) ? 'terra' : 'mar']++; return { terra: n.terra / TOTAL.terra, mar: n.mar / TOTAL.mar, tudo: (n.terra + n.mar) / (TOTAL.terra + TOTAL.mar) }; }
/** Premios que a pessoa acabou de merecer: devolve as marcas novas (em %) e ja anota. */
export function marcasNovas(a) { const k = explorado(a).tudo * 100 + 1e-6, l = []; while (a.p < MARCAS.length && k >= MARCAS[a.p]) l.push(MARCAS[a.p++]); return l; }
/** Quem ja jogava antes do mapa com nevoa comeca com os lugares por onde passou. `lugares`: [{ id, x, z }] que a pessoa conhece. */
export function lembrarAtlas(a, lugares) { for (const l of lugares) revelar(a, l.x, l.z, l.r || 90); return a; }
/** Ilhas que aparecem com "?" no mapa: um bilhete ou uma missao falou delas e ninguem pisou ainda. */
export const boatos = (h, garrafas) => ILHAS.filter((i) => !h.hist.achados.includes(`l_${i.id}`) && (visto(h.atlas, i.x, i.z) || garrafas.some((g) => g.aponta === i.id && h.hist.achados.includes(`g_${g.id}`)) || Object.keys(h.hist.ativas).some((m) => m === 'm_mar2' && i.id === 'coqueiros')));
