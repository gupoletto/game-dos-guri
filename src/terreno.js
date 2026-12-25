// O mundo em numeros: relevo, biomas, estradas, arvores, acampamentos e colisao.
// Nao usa three.js e e deterministico: cada jogador gera exatamente o mesmo mapa.
import { ARENA, LAGO, LUGARES, VILA } from './dados.js';
import { FUNDO, MARCOS, noFundo } from './historia/lugares.js';
import { PESSOAS } from './historia/pessoas.js';
import { faunaDe, nivelDoLugar, semente } from './regras.js';

export const TAM = 420;            // o mapa vai de -420 a 420 metros
const CEL = 2.1, N = 400;          // malha de alturas
const LIM = (N * CEL) / 2;
export const AGUA = -1.4;

const hash = (x, y) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const suave = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function ruido(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), u = suave(0, 1, x - xi), v = suave(0, 1, y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y) => (ruido(x, y) + ruido(x * 2.03 + 11, y * 2.03) * 0.5 + ruido(x * 4.1, y * 4.1 + 7) * 0.25 + ruido(x * 8.2 + 3, y * 8.2) * 0.125) / 1.875;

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
export function distEstrada(x, z) {
  let menor = 1e9;
  for (const e of ESTRADAS) for (let i = 0; i < e.length - 1; i++) {
    const [ax, az] = e[i], dx = e[i + 1][0] - ax, dz = e[i + 1][1] - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    menor = Math.min(menor, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return menor + (ruido(x * 0.3, z * 0.3) - 0.5) * 1.2;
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

const BASE = { goblins: 1, ruinas: 2.5, bosque: 0.5, geleira: 5, brasa: 3, dragao: 15 };
function calcular(x, z) {
  const neve = neveEm(x, z);
  let h = ((fbm(x * 0.011, z * 0.011) - 0.5) * 24 + (fbm(x * 0.045 + 40, z * 0.045) - 0.5) * 4) * (1 + neve * 0.55) + neve * 4;
  for (const l of LUGARES) if (l.raio) {
    const f = suave(l.raio + 3, l.raio + (l.id === 'dragao' ? 75 : 38), Math.hypot(x - l.x, z - l.z));
    h = BASE[l.id] + (h - BASE[l.id]) * f;
  }
  h *= suave(VILA.raio + 2, VILA.raio + 42, Math.hypot(x, z));
  h = 1 + (h - 1) * suave(ARENA.raio + 2, ARENA.raio + 24, Math.hypot(x - ARENA.x, z - ARENA.z));
  const lago = Math.hypot(x - LAGO.x, z - LAGO.z) + (ruido(x * 0.06, z * 0.06) - 0.5) * 16;
  h = -5 + (h + 5) * suave(LAGO.raio * 0.5, LAGO.raio + 14, lago);
  if (lago > LAGO.raio + 14) h = Math.max(h, AGUA + 0.6);  // agua so no lago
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
export const CONSTRUCOES = [
  { peca: 'guilda', x: 0, z: -31, r: 0, caixa: [5.7, 4.2] },
  { peca: 'mural', x: 6.8, z: -22.5, r: 0, caixa: [1.1, 0.3] },
  { peca: 'sino', x: -7.5, z: -22, r: 0, caixa: [1.3, 0.4] },
  { peca: 'loja_alquimia', x: -18, z: -13, r: olharCentro(-18, -13), caixa: [1.7, 1.4] },
  { peca: 'loja_ferreiro', x: 19, z: -15, r: olharCentro(19, -15), caixa: [1.8, 1.4] },
  { peca: 'loja_mercador', x: -23, z: 0.5, r: olharCentro(-23, 0.5), caixa: [1.7, 1.4] },
  { peca: 'poco', x: 0, z: 0, r: 0, circulo: 1.1 }, { peca: 'podio', ...PODIO, caixa: [2, 0.75] },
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
  { id: 'treinador', nome: 'Capitão Tonho', papel: 'Treinador', x: 8, z: -8, r: -0.6, painel: 'treinador' },
];
// Quem trabalha na vila tambem conta historia: o lugar de cada um vale para as missoes.
for (const n of NPCS) Object.assign(PESSOAS[n.id], n);

// ------------------------------------------------------------------ colisao
const CB = 6, grade = new Map();
function registrar(c) {
  const r = c.hw ? Math.hypot(c.hw, c.hd) : c.raio;
  for (let i = Math.floor((c.x - r) / CB); i <= Math.floor((c.x + r) / CB); i++) for (let j = Math.floor((c.z - r) / CB); j <= Math.floor((c.z + r) / CB); j++) {
    const k = i * 10007 + j;
    grade.has(k) ? grade.get(k).push(c) : grade.set(k, [c]);
  }
}
/** Empurra o ponto para fora de tudo que e solido. Altera e devolve `p`. */
export function colidir(p, raio) {
  if (noFundo(p.x)) { const dx = p.x - FUNDO.x, dz = p.z - FUNDO.z, d = Math.hypot(dx, dz), m = FUNDO.raio - raio; if (d > m) { p.x = FUNDO.x + (dx / d) * m; p.z = FUNDO.z + (dz / d) * m; } return p; }
  if (dentroDeCasa(p.x)) return p;
  for (let volta = 0; volta < 2; volta++) {
    for (const c of grade.get(Math.floor(p.x / CB) * 10007 + Math.floor(p.z / CB)) || []) {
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
  if (passa(nx, nz)) { p.x = nx; p.z = nz; } else if (passa(nx, p.z)) p.x = nx; else if (passa(p.x, nz)) p.z = nz;
  return colidir(p, raio);
}
for (const c of [...CONSTRUCOES, ...CASAS.map((c) => ({ ...c, caixa: [2.95, 2.45] }))]) {
  if (c.caixa) registrar({ x: c.x, z: c.z, r: c.r, hw: c.caixa[0], hd: c.caixa[1] });
  else if (c.circulo) registrar({ x: c.x, z: c.z, raio: c.circulo * (c.esc || 1) });
}
for (const x of [-5.9, 5.9]) registrar({ x, z: -27.4, raio: 1.3 });

// ------------------------------------------------------------------ natureza, colheita e acampamentos
const livre = (x, z, folga) => Math.hypot(x, z) > VILA.raio - 2 + folga && Math.hypot(x - ARENA.x, z - ARENA.z) > ARENA.raio + 2 + folga
  && LUGARES.every((l) => !l.raio || Math.hypot(x - l.x, z - l.z) > l.raio + folga) && LUGARES.every((l) => Math.hypot(x - l.portal.x, z - l.portal.z) > 5);

/** Clareiras: lugares da historia que ficam sem mato, e gente que nao quer lobo na conversa. */
const CLAREIRAS = [...MARCOS.filter((m) => m.limpa).map((m) => ({ x: m.x, z: m.z, r: m.limpa })), ...Object.values(PESSOAS).filter((q) => q.x !== undefined).map((q) => ({ x: q.x, z: q.z, r: 4 }))];
const naClareira = (x, z, folga = 0) => CLAREIRAS.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + folga);

export const NATUREZA = [];
{
  const rng = semente(20261225);
  for (let gz = -404; gz < 404; gz += 6.4) for (let gx = -404; gx < 404; gx += 6.4) {
    const x = gx + rng() * 6, z = gz + rng() * 6, q = rng(), e = rng(), rot = rng() * 6.283, tipo = rng();
    const mata = fbm(x * 0.02 + 70, z * 0.02), neve = neveEm(x, z), y = altura(x, z);
    const escuro = 1 - suave(60, 120, Math.hypot(x - 48, z - 236));
    if (y < AGUA + 0.5 || !livre(x, z, 0) || distEstrada(x, z) < 3.4 || naClareira(x, z)) continue;
    const dens = neve > 0.5 ? 0.12 + mata * 0.34 : 0.1 + mata * 0.62 + escuro * 0.25;
    const cinza = cinzaEm(x, z);
    if (cinza > 0.35) { if (q < 0.17 && lavaEm(x, z) < 0.05) NATUREZA.push({ peca: tipo < 0.5 ? 'arvore_seca' : 'rocha_vulcao', x, z, y: y - 0.12, rot, esc: 0.8 + e * 0.8, raio: tipo < 0.5 ? 0.25 : 0.7 }); continue; }
    if (q > dens) { if (q > 0.955) NATUREZA.push({ peca: neve > 0.5 ? 'rocha_neve' : `rocha_${1 + Math.floor(tipo * 3)}`, x, z, y: y - 0.1, rot, esc: 0.6 + e * 1.3, raio: 0.75 }); continue; }
    let peca;
    if (neve > 0.45) peca = tipo < 0.9 ? 'arvore_pinheiro_neve' : 'cristal_gelo';
    else if (escuro > 0.4 && tipo < 0.7) peca = 'arvore_sombria';
    else peca = tipo < 0.34 ? 'arvore_carvalho' : tipo < 0.7 ? 'arvore_pinheiro' : tipo < 0.84 ? 'arvore_betula' : tipo < 0.95 ? 'arbusto' : 'toco';
    const arv = peca.startsWith('arvore');
    NATUREZA.push({ peca, x, z, y: y - 0.12, rot, esc: arv ? 0.95 + e * 0.75 : 0.8 + e * 0.5, raio: peca === 'arbusto' ? 0 : arv ? 0.3 : 0.4 });
  }
  for (const n of NATUREZA) if (n.raio) registrar({ x: n.x, z: n.z, raio: n.raio * n.esc });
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
    const x = gx + rng() * 5, z = gz + rng() * 5, q = rng(), e = rng(), rot = rng() * 6.283, y = altura(x, z), dl = Math.hypot(x - LAGO.x, z - LAGO.z);
    if (dl < LAGO.raio + 26 && y < AGUA + 0.5) { if (y < AGUA - 0.35 && y > AGUA - 1.7 && q < 0.42) ENFEITES.push({ peca: 'nenufar', x, z, y: AGUA + 0.015, rot, esc: 0.8 + e * 0.8 }); else if (y > AGUA - 0.55 && q > 0.35) ENFEITES.push({ peca: 'junco', x, z, y: y - 0.05, rot, esc: 0.8 + e * 0.6 }); continue; }
    if (y < AGUA + 0.9 || neveEm(x, z) > 0.35 || cinzaEm(x, z) > 0.25 || !livre(x, z, 0) || distEstrada(x, z) < 2.6 || naClareira(x, z)) continue;
    const mata = fbm(x * 0.02 + 70, z * 0.02); if (q < mata * 0.5) ENFEITES.push({ peca: 'samambaia', x, z, y: y - 0.03, rot, esc: 0.8 + e * 0.9 }); else if (q > 0.988) ENFEITES.push({ peca: 'cogumelao', x, z, y: y - 0.04, rot, esc: 0.7 + e }); else if (q > 0.978 && mata > 0.4) ENFEITES.push({ peca: 'tronco_caido', x, z, y: y - 0.06, rot, esc: 0.9 + e * 0.4 });
  }
}
export const COLHEITA = [];
{
  const rng = semente(77);
  for (let gz = -390; gz < 390; gz += 17) for (let gx = -390; gx < 390; gx += 17) {
    const x = gx + rng() * 15, z = gz + rng() * 15, q = rng(), t = rng(), y = altura(x, z), neve = neveEm(x, z) > 0.5;
    if (q > 0.5 || y < AGUA + 0.4 || Math.hypot(x, z) < VILA.raio - 4 || distEstrada(x, z) < 2) continue;
    if (lavaEm(x, z) > 0.05) continue;
    const tipo = t < 0.13 ? 'minerio' : cinzaEm(x, z) > 0.3 ? 'erva_fogo' : !neve && t > 0.95 ? 'raiz_tita' : neve ? (t < 0.75 ? 'erva_gelida' : 'erva_mana') : t < 0.42 ? 'erva_vida' : t < 0.62 ? 'erva_mana' : t < 0.8 ? 'cogumelo' : 'erva_vento';
    const p = colidir({ x, z }, 0.6);
    COLHEITA.push({ id: COLHEITA.length, tipo, x: p.x, z: p.z, y: altura(p.x, p.z) });
  }
}
const PERTO_DE_GENTE = (x, z) => Object.values(PESSOAS).some((q) => q.x !== undefined && !q.fantasma && Math.hypot(x - q.x, z - q.z) < 24);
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
export function nomeDoLugar(x, z) {
  if (noFundo(x)) return 'O Fundo do Poço';
  if (dentroDeCasa(x)) return 'Casa';
  if (Math.hypot(x, z) < VILA.raio) return 'Vila dos Guri';
  for (const l of LUGARES) if (l.raio && Math.hypot(x - l.x, z - l.z) < l.raio + 14) return l.nome;
  if (Math.hypot(x - ARENA.x, z - ARENA.z) < ARENA.raio + 6) return 'Arena da Horda';
  if (Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.raio + 14) return 'Lago Sereno';
  if (cinzaEm(x, z) > 0.4) return 'Terra Queimada';
  return neveEm(x, z) > 0.5 ? 'Terras Geladas' : Math.hypot(x - 48, z - 236) < 95 ? 'Mata Fechada' : 'Floresta';
}
