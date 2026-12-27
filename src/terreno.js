// O mundo em numeros: relevo, biomas, estradas, arvores, acampamentos e colisao.
// Nao usa three.js e e deterministico: cada jogador gera exatamente o mesmo mapa.
import { ARENA, LAGO, LUGARES, VILA } from './dados.js';
import { FUNDO, MARCOS, noFundo } from './historia/lugares.js';
import { PESSOAS } from './historia/pessoas.js';
import { BAIA, BREJO, RAIO, REGIOES, ROCHEDOS, SOLIDOS, UNICOS, regiaoEm } from './regioes.js';
import { faunaDe, nivelDoLugar, semente } from './regras.js';
import { fbm, placas, ruido, suave } from './ruido.js';

export const TAM = 420;            // o mapa vai de -420 a 420 metros
const CEL = 2.1, N = 400;          // malha de alturas
const LIM = (N * CEL) / 2;
export const AGUA = -1.4;

export { ruido } from './ruido.js';

/** 0 = floresta, 1 = neve. */
export const neveEm = (x, z) => 1 - suave(-150, -98, z + 34 * (ruido(x * 0.012 + 5, z * 0.012) - 0.5) * 2);

export const ESTRADAS = [
  [[0, 6], [-28, 9], [-60, 20], [-128, 42]],
  [[0, 6], [0, 34], [4, 64], [30, 130], [48, 236]],
  [[0, 0], [34, -8], [90, -6], [205, -18]],
  [[0, 0], [10.5, -16], [15, -44], [28, -90], [40, -140], [58, -220], [72, -334]],
  [[15, -44], [50, -56], [86, -58]],
  [[40, -140], [-40, -172], [-110, -205], [-158, -242]],
  [[90, -6], [168, 44], [226, 98], [268, 132]],
  // ruas da vila: guilda, lojas e a rua das casas
  [[0, 0], [0, -26]], [[0, 0], [-15.5, -11]], [[0, 0], [16.5, -12.5]], [[0, 0], [-20.5, 0.5]],
  Array.from({ length: 13 }, (_, i) => { const a = ((2 + i * 14.6) * Math.PI) / 180; return [26.5 * Math.cos(a), 26.5 * Math.sin(a)]; }),
];
const TRECHOS = new Float64Array(ESTRADAS.flatMap((e) => e.slice(1).flatMap(([bx, bz], i) => { const [ax, az] = e[i], dx = bx - ax, dz = bz - az; return [ax, az, dx, dz, 1 / (dx * dx + dz * dz)]; })));
export function distEstrada(x, z) {
  let menor = 1e12;
  for (let i = 0; i < TRECHOS.length; i += 5) {
    const px = x - TRECHOS[i], pz = z - TRECHOS[i + 1], dx = TRECHOS[i + 2], dz = TRECHOS[i + 3]; let t = (px * dx + pz * dz) * TRECHOS[i + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const a = px - dx * t, b = pz - dz * t, d = a * a + b * b; if (d < menor) menor = d;
  }
  return Math.sqrt(menor) + (ruido(x * 0.3, z * 0.3) - 0.5) * 1.2;
}

const BR = LUGARES.find((l) => l.id === 'brasa');
/** Quanto do chao e lava, de 0 a 1. */
export function lavaEm(x, z) {
  const d = Math.hypot(x - BR.x, z - BR.z);
  if (d > 64) return 0;
  const n = ruido(x * 0.11 + 30, z * 0.11) * 0.7 + ruido(x * 0.27, z * 0.27 + 9) * 0.3;
  return suave(0.5, 0.58, n * suave(11, 16, d) * (1 - suave(46, 62, d)) * suave(2.2, 4.5, distEstrada(x, z)));
}
/** Terra queimada em volta da cratera. */
export const cinzaEm = (x, z) => 1 - suave(52, 84, Math.hypot(x - BR.x, z - BR.z) + (ruido(x * 0.05, z * 0.05) - 0.5) * 22);

/** O jeito do relevo de cada regiao. Recebe a altura comum e devolve a do lugar. */
const RELEVO = {
  dunas(h, x, z) { const v = (x * 0.82 + z * 0.57) * 0.021 + (ruido(x * 0.012, z * 0.012 + 4) - 0.5) * 2.2, f = v - Math.floor(v); return h * 0.5 + 2 + (f < 0.76 ? f / 0.76 : (1 - f) / 0.24) ** 1.3 * (2 + ruido(x * 0.02, z * 0.02) * 2.6); },
  geleira(h) { const s = h / 2.6, i = Math.floor(s); return 2.6 * (i + suave(0.5, 1, s - i)) + 0.4; },
  pico(h, x, z) { const c = 1 - Math.abs(ruido(x * 0.03 + 9, z * 0.03) * 2 - 1); return h + c * c * 5; },
  penitentes: (h) => h * 0.6 + 1, negro: (h) => h * 0.45 + 1, cerrado: (h) => h * 0.6 + 1.2, araucaria: (h) => h * 1.2,
  gigantes(h, x, z) { return h * 0.8 + 1 + fbm(x * 0.06, z * 0.06 + 30) * 2.4; }, tropical(h, x, z) { return h * 0.9 + 0.8 + ruido(x * 0.07, z * 0.07) * 1.8; }, outono: (h) => h * 1.15,
};
/** Pontos da historia que nao podem ficar embaixo d'agua. */
const SECOS = [[150, 262], [96, 268], [100, 214], [142, 236]], ILHA = [228, -292];
function aguados(h, x, z) {
  let d = Math.hypot(x - BREJO.x, z - BREJO.z) + (ruido(x * 0.05, z * 0.05 + 3) - 0.5) * 22, t = 1 - suave(BREJO.raio * 0.62, BREJO.raio + 24, d);
  if (t > 0) { let poca = suave(0.5, 0.62, fbm(x * 0.05 + 20, z * 0.05)); for (const [a, b] of SECOS) poca *= suave(5, 11, Math.hypot(x - a, z - b)); h += (AGUA + 0.62 + (ruido(x * 0.09, z * 0.09) - 0.4) * 0.5 - poca * 1.15 - h) * t; }
  d = Math.hypot(x - BAIA.x, z - BAIA.z) + (ruido(x * 0.045, z * 0.045) - 0.5) * 26; t = 1 - suave(BAIA.raio * 0.82, BAIA.raio + 20, d);
  if (t > 0) { const [c, q] = placas(x / 15, z / 15), tem = q < 0.3 + 0.5 * suave(BAIA.raio * 0.25, BAIA.raio * 0.95, d), raso = suave(BAIA.raio * 0.28, BAIA.raio * 0.74, d), fundo = AGUA - 5 + 4.15 * raso; h += (fundo + (AGUA + 0.4 + q * 0.7 - fundo) * (tem ? suave(0.09, 0.26, c) : 0) - h) * t; const i = 1 - suave(9, 15, Math.hypot(x - ILHA[0], z - ILHA[1])); if (i > 0) h += (AGUA + 0.9 - h) * i; }
  return h;
}
const BASE = { goblins: 1, ruinas: 2.5, bosque: 0.5, geleira: 5, brasa: 3, dragao: 15 };
function calcular(x, z) {
  const neve = neveEm(x, z);
  let h = ((fbm(x * 0.011, z * 0.011) - 0.5) * 24 + (fbm(x * 0.045 + 40, z * 0.045) - 0.5) * 4) * (1 + neve * 0.55) + neve * 4;
  const g = regiaoEm(x, z, neve), ra = RELEVO[g.a], rb = RELEVO[g.b], firme = ra || rb ? suave(0, 0.5, Math.abs(neve - 0.5)) * suave(2, 12, distEstrada(x, z)) : 0;
  if (firme > 0) { const k = g.k; h += ((ra ? ra(h, x, z) : h) * k + (rb ? rb(h, x, z) : h) * (1 - k) - h) * firme; }
  for (const l of LUGARES) if (l.raio) {
    const f = suave(l.raio + 3, l.raio + (l.id === 'dragao' ? 75 : 38), Math.hypot(x - l.x, z - l.z));
    h = BASE[l.id] + (h - BASE[l.id]) * f;
  }
  h *= suave(VILA.raio + 2, VILA.raio + 42, Math.hypot(x, z));
  h = 1 + (h - 1) * suave(ARENA.raio + 2, ARENA.raio + 24, Math.hypot(x - ARENA.x, z - ARENA.z));
  const lago = Math.hypot(x - LAGO.x, z - LAGO.z) + (ruido(x * 0.06, z * 0.06) - 0.5) * 16;
  h = -5 + (h + 5) * suave(LAGO.raio * 0.5, LAGO.raio + 14, lago);
  if (lago > LAGO.raio + 14) h = Math.max(h, AGUA + 0.6);  // agua so no lago, no brejo e na baia
  h = aguados(h, x, z);
  const borda = Math.max(Math.abs(x), Math.abs(z)) + (ruido(x * 0.03, z * 0.03) - 0.5) * 30;
  h -= lavaEm(x, z) * 0.75;
  return h + suave(372, 425, borda) * 48 * (0.6 + 0.8 * ruido(x * 0.02, z * 0.02 + 9));
}

const alturas = new Float32Array((N + 1) * (N + 1));
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) alturas[j * (N + 1) + i] = calcular(i * CEL - LIM, j * CEL - LIM);
export const malha = { CEL, N, LIM, alturas };

export const dentroDeCasa = (x) => x > 1000 && !noFundo(x);
/** Altura exata do triangulo desenhado, para ninguem flutuar nem afundar. */
/** Inclinacao do chao para quem olha na direcao r: [subida para a frente, subida para a esquerda]. */
export function rampaDe(x, z, r) {
  if (x > 1000) return [0, 0]; const s = Math.sin(r) * 0.4, c = Math.cos(r) * 0.4, lim = (v) => Math.max(-0.6, Math.min(0.6, v / 0.8));
  return [lim(altura(x + s, z + c) - altura(x - s, z - c)), lim(altura(x + c, z - s) - altura(x - c, z + s))];
}
export function altura(x, z) {
  if (x > 1000) return 0;
  const fx = Math.max(0, Math.min(N - 0.001, (x + LIM) / CEL)), fz = Math.max(0, Math.min(N - 0.001, (z + LIM) / CEL));
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * (N + 1) + i;
  const a = alturas[k], b = alturas[k + 1], c = alturas[k + N + 1], d = alturas[k + N + 2];
  return u + v <= 1 ? a + u * (b - a) + v * (c - a) : d + (1 - u) * (c - d) + (1 - v) * (b - d);
}

// ------------------------------------------------------------------ vila
const olharCentro = (x, z) => Math.atan2(-x, -z);
export const CASAS = Array.from({ length: 8 }, (_, i) => {
  const a = ((5 + i * (170 / 7)) * Math.PI) / 180, x = 33 * Math.cos(a), z = 33 * Math.sin(a);
  return { x, z, r: olharCentro(x, z) };
});
/** Onde ficam os tres melhores da semana. */
export const PODIO = { x: 10.4, z: -15.6, r: olharCentro(10.4, -15.6) };
export const ESTABULO = { x: -30, z: -11.5, r: olharCentro(-30, -11.5) };
const noEstabulo = (l, f) => ({ x: ESTABULO.x + Math.cos(ESTABULO.r) * l + Math.sin(ESTABULO.r) * f, z: ESTABULO.z - Math.sin(ESTABULO.r) * l + Math.cos(ESTABULO.r) * f, r: ESTABULO.r });
export const CONSTRUCOES = [
  { peca: 'estabulo', id: 'estabulo', ...ESTABULO, caixa: [4.2, 2.1] }, { peca: 'cerca', ...noEstabulo(5.4, 0.9), caixa: [1.05, 0.15] }, { peca: 'cerca', ...noEstabulo(-5.4, 0.9), caixa: [1.05, 0.15] },
  { peca: 'guilda', x: 0, z: -31, r: 0, caixa: [5.7, 4.2] },
  { peca: 'mural', x: 6.8, z: -22.5, r: 0, caixa: [1.1, 0.3] },
  { peca: 'sino', x: -7.5, z: -22, r: 0, caixa: [1.3, 0.4] },
  { peca: 'loja_alquimia', x: -18, z: -13, r: olharCentro(-18, -13), caixa: [1.7, 1.4] },
  { peca: 'loja_ferreiro', x: 19, z: -15, r: olharCentro(19, -15), caixa: [1.8, 1.4] },
  { peca: 'loja_mercador', x: -23, z: 0.5, r: olharCentro(-23, 0.5), caixa: [1.7, 1.4] },
  { peca: 'poco', id: 'poco', x: 0, z: 0, r: 0, circulo: 1.1 }, { peca: 'podio', ...PODIO, caixa: [2, 0.75] },
  ...[[-5, -14], [5, -14], [-9, 6], [9, 3], [-4, 20], [5, 20], [-26, 12], [24, -6]].map(([x, z]) => ({ peca: 'lampiao', x, z, r: olharCentro(x, z), circulo: 0.2 })),
  ...LUGARES.map((l) => ({ peca: 'portal', x: l.portal.x, z: l.portal.z, r: olharCentro(l.portal.x - l.x, l.portal.z - l.z), circulo: 0.6 })),
  { peca: 'placa', x: -10, z: 11, r: 0.4 }, { peca: 'placa', x: 4, z: 26, r: 0 },
  { peca: 'fogueira', x: -128, z: 42, r: 0, circulo: 0.8 },
  ...[0.4, 1.5, 2.6, 3.7, 4.9].map((a) => ({ peca: 'tenda_goblin', x: -128 + 17 * Math.cos(a), z: 42 + 17 * Math.sin(a), r: olharCentro(17 * Math.cos(a), 17 * Math.sin(a)), circulo: 1.6 })),
  ...Array.from({ length: 9 }, (_, i) => ({ peca: 'coluna', x: 205 + 17 * Math.cos(i * 0.7), z: -18 + 17 * Math.sin(i * 0.7), r: i, circulo: 0.75, esc: 0.8 + (i % 3) * 0.25 })),
  ...Array.from({ length: 12 }, (_, i) => ({ peca: 'lapide', x: 199 + (i % 4) * 4, z: -25 + Math.floor(i / 4) * 5.5, r: ((i * 7) % 5) * 0.08 - 0.15, circulo: 0.45 })),
  ...Array.from({ length: 10 }, (_, i) => ({ peca: 'cristal_gelo', x: -158 + 25 * Math.cos(i * 0.628), z: -242 + 25 * Math.sin(i * 0.628), r: i, circulo: 0.7, esc: 1.3 + (i % 3) * 0.5 })),
  ...Array.from({ length: 12 }, (_, i) => ({ peca: 'cristal_gelo', x: 72 + 30 * Math.cos(i * 0.52 + 0.2), z: -334 + 30 * Math.sin(i * 0.52 + 0.2), r: i, circulo: 0.9, esc: 1.8 + (i % 4) * 0.5 })).filter((c) => distEstrada(c.x, c.z) > 5),
  ...MARCOS,
  ...Array.from({ length: 16 }, (_, i) => ({ peca: 'cerca', x: ARENA.x + (ARENA.raio + 1) * Math.cos(i * 0.3927), z: ARENA.z + (ARENA.raio + 1) * Math.sin(i * 0.3927), r: -i * 0.3927 + Math.PI / 2, esc: 1.5 })).filter((c) => distEstrada(c.x, c.z) > 4),
];
export const NPCS = [
  { id: 'mestra', nome: 'Mestra Iara', papel: 'Guilda', x: 3.1, z: -24.4, r: 0, painel: 'guilda' },
  { id: 'alquimista', nome: 'Seu Bento', papel: 'Alquimista', x: -18, z: -13, r: olharCentro(-18, -13), painel: 'alquimia', recuo: 0.1 },
  { id: 'ferreiro', nome: 'Dona Brasa', papel: 'Ferreira', x: 19, z: -15, r: olharCentro(19, -15), painel: 'ferreiro', recuo: 0.1 },
  { id: 'mercador', nome: 'Zé do Saco', papel: 'Mercador', x: -23, z: 0.5, r: olharCentro(-23, 0.5), painel: 'loja', recuo: 0.1 },
  { id: 'cota', nome: 'Dona Cota', papel: 'Montarias', ...noEstabulo(-1.7, 4), painel: 'montarias' },
  { id: 'treinador', nome: 'Capitão Tonho', papel: 'Treinador', x: 8, z: -8, r: -0.6, painel: 'treinador' },
  { id: 'bira', nome: 'Mestre Bira', papel: 'Mestre de obras', x: 10.3, z: 13.4, r: olharCentro(10.3, 13.4), painel: 'obras' },
];
/** Fortaleza em volta da vila. Os portoes ficam onde cada estrada cruza a muralha: `a` e o angulo visto do centro, `r` o giro de quem olha para fora. */
export const MURO = { raio: 47, meio: 0.75, vao: 2.7 };
const NOME_PORTAO = (a) => { const g = ((a * 180) / Math.PI + 360) % 360; return g < 45 || g >= 315 ? ['leste', 'Portão Leste'] : g < 135 ? ['sul', 'Portão Sul'] : g < 225 ? ['oeste', 'Portão Oeste'] : ['norte', 'Portão Norte']; };
export const PORTOES = ESTRADAS.flatMap((e) => e.slice(1).flatMap(([bx, bz], i) => {
  const [ax, az] = e[i], dentro = Math.hypot(ax, az) < MURO.raio; if (dentro === Math.hypot(bx, bz) < MURO.raio) return [];
  let k0 = 0, k1 = 1; for (let n = 0; n < 40; n++) { const k = (k0 + k1) / 2; if (Math.hypot(ax + (bx - ax) * k, az + (bz - az) * k) < MURO.raio === dentro) k0 = k; else k1 = k; }
  const x = ax + (bx - ax) * k0, z = az + (bz - az) * k0, a = Math.atan2(z, x), [id, nome] = NOME_PORTAO(a); return [{ id, nome, x, z, a, r: Math.atan2(x, z) }];
})).filter((g, i, l) => l.findIndex((q) => q.id === g.id) === i);
/** Lugar perto de um portao: `fora` metros para fora da muralha (negativo = para dentro) e `lado` metros para o lado. */
export const noPortao = (g, fora = 0, lado = 0) => { const c = Math.cos(g.a), s = Math.sin(g.a), r = MURO.raio + fora; return { x: c * r - s * lado, z: s * r + c * lado }; };
/** Torres: duas em cada portao e as do meio dos lances. */
export const TORRES = [];
/** Pedacos de muro entre as torres: centro, giro e comprimento. */
export const LANCES = [];
{
  const gs = [...PORTOES].sort((p, q) => p.a - q.a), folga = (MURO.vao + 1.5) / MURO.raio, por = (a, porta) => TORRES.push({ x: Math.cos(a) * MURO.raio, z: Math.sin(a) * MURO.raio, a, r: Math.PI / 2 - a, porta });
  gs.forEach((g, i) => {
    const n = PORTOES.indexOf(g), prox = gs[(i + 1) % gs.length], de = g.a + folga, ate = prox.a + (i + 1 === gs.length ? Math.PI * 2 : 0) - folga, meios = Math.max(1, Math.round(((ate - de) * MURO.raio) / 42)); por(g.a - folga, n); por(g.a + folga, n);
    for (let m = 0; m < meios; m++) {
      const a0 = de + ((ate - de) * m) / meios, a1 = de + ((ate - de) * (m + 1)) / meios, q = Math.max(1, Math.round(((a1 - a0) * MURO.raio) / 7.4)); if (m) por(a0, -1);
      for (let k = 0; k < q; k++) { const b0 = a0 + ((a1 - a0) * k) / q, b1 = a0 + ((a1 - a0) * (k + 1)) / q, a = (b0 + b1) / 2, c = Math.cos((b1 - b0) / 2); LANCES.push({ x: Math.cos(a) * MURO.raio * c, z: Math.sin(a) * MURO.raio * c, a, r: Math.PI / 2 - a, comp: 2 * MURO.raio * Math.sin((b1 - b0) / 2) }); }
    }
  });
}
/** Onde fica cada obra que e um predio, e a mesa de desenho do mestre de obras. */
export const OBRA_EM = { quartel: { x: 24, z: -27, caixa: [3.2, 2.2] }, oficina: { x: 35, z: -19, caixa: [3, 2] }, horta: { x: -16.5, z: 38.7, caixa: [4.2, 2.8] } }, PRANCHETA = { x: 8.6, z: 14.2, r: olharCentro(8.6, 14.2) };
// Quem trabalha na vila tambem conta historia: o lugar de cada um vale para as missoes.
for (const n of NPCS) Object.assign(PESSOAS[n.id], n);

// ------------------------------------------------------------------ colisao
const CB = 6, grade = new Map(), soltos = new Map(), grupos = new Map(), VAZIO = [];
function registrar(c, grade_ = grade) {
  const grade = grade_, r = c.hw ? Math.hypot(c.hw, c.hd) : c.raio;
  for (let i = Math.floor((c.x - r) / CB); i <= Math.floor((c.x + r) / CB); i++) for (let j = Math.floor((c.z - r) / CB); j <= Math.floor((c.z + r) / CB); j++) {
    const k = i * 10007 + j;
    grade.has(k) ? grade.get(k).push(c) : grade.set(k, [c]);
  }
}
/** Coisas que mudam durante o jogo (obras, casas ampliadas, enfeites do quintal). Cada grupo troca a sua lista inteira de uma vez. */
export function solidos(grupo, lista) { if (!lista.length && !grupos.has(grupo)) return; grupos.set(grupo, lista); soltos.clear(); for (const l of grupos.values()) for (const c of l) registrar(c, soltos); }
/** Muralha de pe: nivel 0 = nao existe. */
export const muro = { nivel: 0, torres: 0 };
/** Quanto o ponto esta de lado em relacao ao portao mais perto, ou null longe de todos. */
function ladoDoPortao(x, z) { for (const g of PORTOES) { const c = Math.cos(g.a), s = Math.sin(g.a); if (x * c + z * s > 0) { const l = -x * s + z * c; if (Math.abs(l) < MURO.vao + 3) return [l, c, s]; } } return null; }
function barrarMuro(p, raio) {
  const r = Math.hypot(p.x, p.z), d = r - MURO.raio, m = MURO.meio + raio; if (Math.abs(d) > 4 + raio) return;
  if (muro.torres) for (const t of TORRES) { const dx = p.x - t.x, dz = p.z - t.z, q = Math.hypot(dx, dz), k = 1.35 + raio; if (q < k && q > 1e-4) { p.x = t.x + (dx / q) * k; p.z = t.z + (dz / q) * k; } }
  if (Math.abs(d) >= m) return; const g = ladoDoPortao(p.x, p.z);
  if (g) { const [l, c, s] = g, passa = MURO.vao - raio; if (Math.abs(l) < passa) return; const falta = Math.abs(l) - passa; if (falta < m - Math.abs(d)) { const k = -Math.sign(l) * falta; p.x += -s * k; p.z += c * k; return; } }
  const k = (MURO.raio + (d < 0 ? -m : m)) / (r || 1); p.x *= k; p.z *= k;
}
/** Empurra o ponto para fora de tudo que e solido. Altera e devolve `p`. */
export function colidir(p, raio) {
  if (noFundo(p.x)) { const dx = p.x - FUNDO.x, dz = p.z - FUNDO.z, d = Math.hypot(dx, dz), m = FUNDO.raio - raio; if (d > m) { p.x = FUNDO.x + (dx / d) * m; p.z = FUNDO.z + (dz / d) * m; } return p; }
  if (dentroDeCasa(p.x)) return p;
  for (let volta = 0; volta < 2; volta++) {
    if (muro.nivel) barrarMuro(p, raio);
    const casa = Math.floor(p.x / CB) * 10007 + Math.floor(p.z / CB); for (const l of [grade.get(casa) || VAZIO, soltos.get(casa) || VAZIO]) for (const c of l) {
      let dx = p.x - c.x, dz = p.z - c.z;
      if (c.hw) {
        const s = Math.sin(c.r), co = Math.cos(c.r);
        const lx = dx * co - dz * s, lz = dx * s + dz * co;
        const fx = c.hw + raio - Math.abs(lx), fz = c.hd + raio - Math.abs(lz);
        if (fx <= 0 || fz <= 0) continue;
        const ex = fx < fz ? Math.sign(lx || 1) * fx : 0, ez = fx < fz ? 0 : Math.sign(lz || 1) * fz;
        p.x += ex * co + ez * s; p.z += -ex * s + ez * co;
      } else {
        const d = Math.hypot(dx, dz), m = c.raio + raio;
        if (d >= m) continue;
        if (d < 1e-4) { dx = 1; dz = 0; }
        p.x = c.x + (dx / (d || 1)) * m; p.z = c.z + (dz / (d || 1)) * m;
      }
    }
  }
  p.x = Math.max(-398, Math.min(398, p.x)); p.z = Math.max(-398, Math.min(398, p.z));
  return p;
}
/** Anda de `p` ate (nx, nz) respeitando agua funda, barranco e obstaculos. */
export function mover(p, nx, nz, raio) {
  const passa = (x, z) => dentroDeCasa(x) || (altura(x, z) > AGUA - 1.0 && altura(x, z) - altura(p.x, p.z) < Math.hypot(x - p.x, z - p.z) * 1.7 + 0.02);
  if (muro.nivel && Math.abs(Math.hypot(p.x, p.z) - MURO.raio) < 9) { // passo comprido (arrancada, salto) nao atravessa a muralha
    const d0 = Math.hypot(p.x, p.z) - MURO.raio, r1 = Math.hypot(nx, nz), d1 = r1 - MURO.raio; if (d0 * d1 < 0 && r1 < 400) { const k = Math.abs(d0) / (Math.abs(d0) + Math.abs(d1)), g = ladoDoPortao(p.x + (nx - p.x) * k, p.z + (nz - p.z) * k); if (!g || Math.abs(g[0]) > MURO.vao - raio * 0.5) { const m = (MURO.raio + Math.sign(d0) * (MURO.meio + raio)) / r1; nx *= m; nz *= m; } }
  }
  if (passa(nx, nz)) { p.x = nx; p.z = nz; } else if (passa(nx, p.z)) p.x = nx; else if (passa(p.x, nz)) p.z = nz;
  return colidir(p, raio);
}
for (const c of [...CONSTRUCOES, ...CASAS.map((c) => ({ ...c, caixa: [2.95, 2.45] }))]) {
  if (c.caixa) registrar({ x: c.x, z: c.z, r: c.r, hw: c.caixa[0], hd: c.caixa[1] });
  else if (c.circulo) registrar({ x: c.x, z: c.z, raio: c.circulo * (c.esc || 1) });
}
for (const x of [-5.9, 5.9]) registrar({ x, z: -27.4, raio: 1.3 });

// ------------------------------------------------------------------ natureza, colheita e acampamentos
/** Frente dos portoes sempre limpa: e por ali que a gente chega, e que a tropa vem. */
const naFrente = (x, z, folga) => PORTOES.some((g) => { const c = Math.cos(g.a), s = Math.sin(g.a), f = x * c + z * s - MURO.raio; return f > 0 && f < 24 && Math.abs(-x * s + z * c) < 7 + folga; });
const livre = (x, z, folga) => Math.hypot(x, z) > VILA.raio + 3.5 + folga && !naFrente(x, z, folga) && Math.hypot(x - ARENA.x, z - ARENA.z) > ARENA.raio + 2 + folga
  && LUGARES.every((l) => !l.raio || Math.hypot(x - l.x, z - l.z) > l.raio + folga) && LUGARES.every((l) => Math.hypot(x - l.portal.x, z - l.portal.z) > 5);

/** Clareiras: lugares da historia que ficam sem mato, e gente que nao quer lobo na conversa. */
const CLAREIRAS = [...MARCOS.filter((m) => m.limpa).map((m) => ({ x: m.x, z: m.z, r: m.limpa })), ...Object.values(PESSOAS).filter((q) => q.x !== undefined).map((q) => ({ x: q.x, z: q.z, r: 4 }))];
const naClareira = (x, z, folga = 0) => CLAREIRAS.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + folga);

/** Barreiras de uma peca, no lugar, giro e tamanho dela. */
function barrar(n) {
  const l = SOLIDOS[n.peca], s = Math.sin(n.rot), k = Math.cos(n.rot);
  if (l) for (const [x, z, r] of l) registrar({ x: n.x + (x * k + z * s) * n.esc, z: n.z + (z * k - x * s) * n.esc, raio: r * n.esc }); else if (n.raio) registrar({ x: n.x, z: n.z, raio: n.raio * n.esc });
}
const raioDe = (peca) => RAIO[peca] ?? (peca.startsWith('arvore') ? 0.3 : 0), escolher = (l, v) => { let t = 0; for (const q of l) t += q[1]; v *= t; for (const q of l) if ((v -= q[1]) <= 0) return q; return l[l.length - 1]; };
const PERTO_DE_GENTE = (x, z) => MARCOS.some((m) => m.casa && Math.hypot(x - m.x, z - m.z) < 26) || Object.values(PESSOAS).some((q) => q.x !== undefined && !q.fantasma && Math.hypot(x - q.x, z - q.z) < 24);
export const ACAMPAMENTOS = [];
{
  const rng = semente(4242);
  // Em volta da vila sempre ha alvos faceis para quem esta comecando.
  for (const [x, z, nivel, tipos] of [[-64, -18, 1, ['slime']], [58, 20, 1, ['slime']], [-44, 48, 1, ['slime', 'slime', 'lobo']], [26, 62, 2, ['lobo', 'slime']], [-22, 70, 2, ['slime', 'lobo']], [-52, -48, 2, ['lobo']], [66, -26, 2, ['slime', 'lobo']]])
    ACAMPAMENTOS.push({ x, z, raio: 7, n: 3, nivel, tipos });
  for (let gz = -380; gz < 380; gz += 40) for (let gx = -380; gx < 380; gx += 40) {
    const x = gx + 6 + rng() * 28, z = gz + 6 + rng() * 28, q = rng(), n = 2 + Math.floor(rng() * 3);
    if (q > 0.8 || PERTO_DE_GENTE(x, z) || altura(x, z) < AGUA + 0.5 || Math.hypot(x, z) < VILA.raio + 34 || !livre(x, z, 14) || Math.max(Math.abs(x), Math.abs(z)) > 372) continue;
    const neve = neveEm(x, z), nivel = nivelDoLugar(x, z, neve), tipos = faunaDe(cinzaEm(x, z) > 0.4 ? 'brasa' : neve > 0.5 ? 'neve' : 'floresta', nivel);
    ACAMPAMENTOS.push({ x, z, raio: 9, n, nivel, tipos });
  }
  for (const l of LUGARES) if (l.raio) ACAMPAMENTOS.push({ x: l.x, z: l.z, raio: l.raio * 0.75, n: 7, nivel: l.nivel, tipos: l.tipos, chefe: l.chefe, lugar: l.id });
  ACAMPAMENTOS.forEach((a, i) => { a.id = i; });
}
/** Mundo afora: [arvore ou pedra, lugar, giro, tamanho]. `alto` e `tomba` deixam cada uma um pouco diferente. */
export const NATUREZA = [];
{
  for (const u of UNICOS) { const n = { peca: u.peca, x: u.x, z: u.z, y: altura(u.x, u.z) - 0.12 * u.esc, rot: u.r || 0, esc: u.esc, raio: raioDe(u.peca), unico: true }; NATUREZA.push(n); CLAREIRAS.push({ x: u.x, z: u.z, r: 2.5 + 2.4 * u.esc }); }
  const rng = semente(20261225), PEDRAS = { sombria: 'rocha_musgo2', tropical: 'rocha_musgo', gigantes: 'rocha_musgo2', pinheiral: 'rocha_musgo', bambu: 'rocha_musgo', cerrado: 'rocha_placas', araucaria: 'rocha_alta', negro: 'rocha_negra_neve', pico: 'rocha_negra_neve', geleira: 'bloco_gelo', baia: 'bloco_gelo' };
  { // rochedos com tampo de grama: longe de estrada, de gente e de acampamento, e so onde o chao e quase plano
    const r = semente(41); for (let gz = -390; gz < 390; gz += 44) for (let gx = -390; gx < 390; gx += 44) {
      const x = gx + r() * 40, z = gz + r() * 40, q = r(), esc = 0.75 + r() * 0.55, rot = r() * 6.283, tipo = r(), g = regiaoEm(x, z, 0), l = ROCHEDOS[g.a]; if (!l || g.k < 0.62 || q > 0.85 || neveEm(x, z) > 0.1 || cinzaEm(x, z) > 0.1) continue;
      const peca = escolher(l, tipo)[0], baixo = /baixo/.test(peca), R = (baixo ? 2.2 : 4.8) * esc; if (distEstrada(x, z) < R + 3.5 || !livre(x, z, R + 3) || naClareira(x, z, R + 3) || ACAMPAMENTOS.some((c) => Math.hypot(x - c.x, z - c.z) < c.raio + R + 1)) continue;
      const hs = Array.from({ length: 8 }, (_, i) => altura(x + Math.cos(i * 0.785) * R, z + Math.sin(i * 0.785) * R)), min = Math.min(...hs); if (min < AGUA + 0.6 || Math.max(...hs) - min > (baixo ? 1 : 2.3) * esc) continue;
      NATUREZA.push({ peca, x, z, y: (min + Math.max(...hs)) / 2 - 0.15, rot, esc, raio: 0, alto: 0.88 + tipo * 0.3 }); CLAREIRAS.push({ x, z, r: R + 1 });
    }
  }
  for (let gz = -404; gz < 404; gz += 6.4) for (let gx = -404; gx < 404; gx += 6.4) {
    const x = gx + rng() * 6, z = gz + rng() * 6, q = rng(), e = rng(), rot = rng() * 6.283, tipo = rng(), quem = rng(), jeito = rng();
    const mata = fbm(x * 0.02 + 70, z * 0.02), neve = neveEm(x, z), y = altura(x, z), nevoso = neve > 0.45;
    if (y < AGUA + 0.5 || !livre(x, z, 0) || distEstrada(x, z) < 3.4 || naClareira(x, z)) continue;
    const g = regiaoEm(x, z, nevoso ? 1 : 0), id = quem < g.k ? g.a : g.b, R = REGIOES[id], dens = R.dens[0] + mata * R.dens[1], alto = 0.88 + jeito * 0.26, tomba = (tipo * 7 % 1 - 0.5) * 0.09;
    const cinza = cinzaEm(x, z);
    if (cinza > 0.35) { if (q < 0.17 && lavaEm(x, z) < 0.05) NATUREZA.push({ peca: tipo < 0.5 ? 'arvore_seca' : 'rocha_vulcao', x, z, y: y - 0.12, rot, esc: 0.8 + e * 0.8, raio: tipo < 0.5 ? 0.25 : 0.7, alto, tomba }); continue; }
    if (q > dens) { if (q > 0.968) { const peca = PEDRAS[id] || (nevoso ? 'rocha_neve' : `rocha_${1 + Math.floor(tipo * 3)}`); NATUREZA.push({ peca, x, z, y: y - 0.1, rot, esc: 0.6 + e * 1.1, raio: raioDe(peca), alto, tomba }); } continue; }
    const [peca, , menor, maior] = escolher(R.arv, tipo), raio = raioDe(peca), reto = R.alinhado !== undefined;
    if (raio > 1.2 && distEstrada(x, z) < 3.4 + raio * 1.6) continue;
    NATUREZA.push({ peca, x, z, y: y - 0.12, rot: reto ? 0.6 + (rot / 6.283 - 0.5) * R.alinhado : rot, esc: menor + e * e * (maior - menor), raio, alto, tomba: raio > 1 ? 0 : tomba });
  }
  { // icebergs: os grandes no meio da baia, com espaco para nadar o olhar entre eles
    const postos = [], tipos = ['iceberg_pico', 'iceberg_mesa', 'iceberg_arco', 'iceberg_liso', 'iceberg_pico', 'iceberg_mesa'];
    for (let i = 0; i < 900 && postos.length < 34; i++) {
      const a = rng() * 6.283, d = BAIA.raio * Math.sqrt(rng()) * 0.92, x = BAIA.x + Math.cos(a) * d, z = BAIA.z + Math.sin(a) * d, grande = postos.length < 13, e = rng(), folga = grande ? 19 : 8; if (altura(x, z) > AGUA - (grande ? 2 : 0.6) || postos.some((p) => Math.hypot(p[0] - x, p[1] - z) < Math.max(folga, p[2]))) continue;
      const peca = grande ? tipos[postos.length % 6] : 'floco', esc = grande ? 0.65 + e * 0.75 : 0.9 + e * 1.3; postos.push([x, z, folga]); NATUREZA.push({ peca, x, z, y: AGUA - (grande ? 0.3 : 0.05), rot: rng() * 6.283, esc, raio: raioDe(peca), alto: grande ? 0.85 + rng() * 0.4 : 1, boia: true });
    }
  }
  NATUREZA.forEach(barrar);
}
/** So para ficar bonito: nada aqui muda regra nem precisa ser igual entre versoes. */
export const ENFEITES = [];
{
  const rng = semente(4242), por = (peca, x, z, rot = 0, esc = 1, raio = 0, dy = 0) => { ENFEITES.push({ peca, x, z, y: altura(x, z) + dy, rot, esc }); if (raio) registrar({ x, z, raio: raio * esc }); };
  const junto = (c, lx, lz) => { const s = Math.sin(c.r), k = Math.cos(c.r); return [c.x + lx * k + lz * s, c.z - lx * s + lz * k]; };
  CASAS.forEach((c, i) => {
    for (const lado of [-1, 1]) por('canteiro', ...junto(c, lado * 1.95, 2.85), c.r);
    por('vaso', ...junto(c, -0.95, 3.1), i); if (i % 2) por('vaso', ...junto(c, 0.95, 3.1), i + 2);
    const canto = [['barril', 0.34], ['lenha', 0.6], ['caixotes', 0.6], ['feno', 0.6]][i % 4]; por(canto[0], ...junto(c, 3.6, 0.9), c.r + i, 1, canto[1]);
    if (i % 3 === 0) por('girassol', ...junto(c, -3.5, 0.4), c.r); if (i % 3 === 1) por('banco', ...junto(c, -3.6, 1.4), c.r + 0.3, 1, 0.55);
  });
  for (const x of [-3.5, 3.5]) por('canteiro', x, -26.3); for (const x of [-2.1, 2.1]) por('vaso', x, -26.4, x, 1.2);
  for (const [x, z] of [[-7.4, 8.9], [6.2, 9.6], [-9.6, -5.2], [10.4, -3.6]]) por('banco', x, z, olharCentro(x, z), 1, 0.6);
  por('varal', 0, -14); por('varal', 0.5, 20, 0, 0.92);
  for (const [n, x, z, l] of [['loja_mercador', 2.6, 0.5, ['caixotes', 'barril']], ['loja_ferreiro', 2.7, 0.4, ['lenha', 'barril']], ['loja_alquimia', 2.6, 0.4, ['barril', 'vaso']]]) { const c = CONSTRUCOES.find((q) => q.peca === n); por(l[0], ...junto(c, x, z), c.r, 1, 0.55); por(l[1], ...junto(c, -x, z), c.r + 1, 1, 0.34); }
  for (let gz = -404; gz < 404; gz += 5.2) for (let gx = -404; gx < 404; gx += 5.2) { // mata baixa e beira do lago
    const x = gx + rng() * 5, z = gz + rng() * 5, q = rng(), e = rng(), rot = rng() * 6.283, y = altura(x, z), dl = Math.hypot(x - LAGO.x, z - LAGO.z), db = Math.hypot(x - BREJO.x, z - BREJO.z) < BREJO.raio + 26;
    if ((dl < LAGO.raio + 26 || db) && y < AGUA + 0.5) { if (y < AGUA - 0.35 && y > AGUA - 1.7 && q < 0.42) ENFEITES.push({ peca: db && q < 0.2 ? 'vitoria_regia' : 'nenufar', x, z, y: AGUA + 0.015, rot, esc: 0.8 + e * 0.8 }); else if (y > AGUA - 0.55 && q > 0.35) ENFEITES.push({ peca: 'junco', x, z, y: y - 0.05, rot, esc: 0.8 + e * 0.6 }); continue; }
    if (y < AGUA + 0.4 || cinzaEm(x, z) > 0.25 || !livre(x, z, 0) || distEstrada(x, z) < 2.6 || naClareira(x, z)) continue;
    const g = regiaoEm(x, z, neveEm(x, z)), [quanto, pecas] = REGIOES[e < g.k ? g.a : g.b].sub; if (q > quanto * (0.45 + fbm(x * 0.045 + 20, z * 0.045 + 9))) continue;
    const [peca, , menor, maior] = escolher(pecas, q / quanto * 7.3 % 1); ENFEITES.push({ peca, x, z, y: y - 0.05, rot, esc: menor + e * (maior - menor), miudo: true });
  }
}
export const COLHEITA = [];
{
  const rng = semente(77);
  for (let gz = -390; gz < 390; gz += 17) for (let gx = -390; gx < 390; gx += 17) {
    const x = gx + rng() * 15, z = gz + rng() * 15, q = rng(), t = rng(), y = altura(x, z), neve = neveEm(x, z) > 0.5;
    if (q > 0.5 || y < AGUA + 0.4 || Math.hypot(x, z) < VILA.raio + 4 || distEstrada(x, z) < 2) continue;
    if (lavaEm(x, z) > 0.05) continue;
    const tipo = t < 0.13 ? 'minerio' : cinzaEm(x, z) > 0.3 ? 'erva_fogo' : !neve && t > 0.95 ? 'raiz_tita' : neve ? (t < 0.75 ? 'erva_gelida' : 'erva_mana') : t < 0.42 ? 'erva_vida' : t < 0.62 ? 'erva_mana' : t < 0.8 ? 'cogumelo' : 'erva_vento';
    const p = colidir({ x, z }, 0.6);
    COLHEITA.push({ id: COLHEITA.length, tipo, x: p.x, z: p.z, y: altura(p.x, p.z) });
  }
  // Pedra, madeira e cristal entram depois, com outro sorteio, para as plantas ficarem onde sempre estiveram.
  const r2 = semente(1907), perto = (x, z) => COLHEITA.some((c) => Math.abs(c.x - x) < 5 && Math.abs(c.z - z) < 5);
  for (let gz = -388; gz < 388; gz += 23) for (let gx = -388; gx < 388; gx += 23) {
    const x = gx + r2() * 21, z = gz + r2() * 21, q = r2(), t = r2(), neve = neveEm(x, z) > 0.5, cinza = cinzaEm(x, z) > 0.3;
    if (q > 0.52 || altura(x, z) < AGUA + 0.5 || Math.hypot(x, z) < VILA.raio + 4 || distEstrada(x, z) < 2.4 || lavaEm(x, z) > 0.05 || naClareira(x, z) || !livre(x, z, 1.1)) continue; const p = colidir({ x, z }, 1.1); if (Math.hypot(p.x - x, p.z - z) > 0.05) continue;
    const tipo = neve ? (t < 0.42 ? 'cristal' : t < 0.7 ? 'pedra' : 'madeira') : cinza ? (t < 0.45 ? 'cristal' : 'pedra') : t < 0.5 ? 'madeira' : t < 0.92 ? 'pedra' : 'cristal';
    if (!perto(x, z)) COLHEITA.push({ id: COLHEITA.length, tipo, x, z, y: altura(x, z) });
  }
}
/** Baus de tesouro: cada jogador abre o seu, e enchem de novo depois de um tempo. */
export const BAUS = [];
{
  const rng = semente(99);
  for (const l of LUGARES) if (l.raio) for (let i = 0; i < 2; i++) BAUS.push({ x: l.x + (rng() - 0.5) * l.raio, z: l.z + (rng() - 0.5) * l.raio, nivel: l.nivel + 1 });
  for (let i = 0; BAUS.length < 34 && i < 900; i++) {
    const x = (rng() - 0.5) * 740, z = (rng() - 0.5) * 740;
    if (altura(x, z) < AGUA + 0.4 || !livre(x, z, 12) || distEstrada(x, z) < 9 || naClareira(x, z, 6) || BAUS.some((b) => Math.hypot(b.x - x, b.z - z) < 65)) continue;
    BAUS.push({ x, z, nivel: nivelDoLugar(x, z, neveEm(x, z)) });
  }
  BAUS.forEach((b, i) => { Object.assign(b, colidir({ x: b.x, z: b.z }, 0.8)); b.id = i; b.r = i * 1.7; });
}
/** Frase de chegada das regioes, achada pelo nome. */
export const DITOS = Object.fromEntries(Object.values(REGIOES).map((r) => [r.nome, r.dito]));
export function nomeDoLugar(x, z) {
  if (noFundo(x)) return 'O Fundo do Poço';
  if (dentroDeCasa(x)) return 'Casa';
  if (Math.hypot(x, z) < VILA.raio) return 'Vila dos Guri';
  for (const l of LUGARES) if (l.raio && Math.hypot(x - l.x, z - l.z) < l.raio + 14) return l.nome;
  if (Math.hypot(x - ARENA.x, z - ARENA.z) < ARENA.raio + 6) return 'Arena da Horda';
  if (Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.raio + 14) return 'Lago Sereno';
  if (cinzaEm(x, z) > 0.4) return 'Terra Queimada';
  return REGIOES[regiaoEm(x, z, neveEm(x, z)).a].nome;
}
