// Lugares fora do mapa: a cidade no ceu (Varal de Cima) e a cidade no fundo do lago (Sereno Velho). Chao, pontes, coisas, bichos, ar para respirar. Sem tela.
// Cada um mora bem longe do continente no mesmo sistema de coordenadas; terreno.js pergunta aqui quando x > LESTE.
import { PORAO, TEMAS, agora, alturaPorao } from './masmorra.js';
import { fbm, ruido, suave } from './ruido.js';

const { sin, cos, atan2, hypot, min, max, abs, PI, sqrt } = Math;
/** Daqui para la nao e mais o mapa: casas ficam entre 1000 e 1800, o fundo do poco em 2000. */
export const LESTE = 2400;
export const noAlem = (x) => x > LESTE;
/** Altura do vazio entre as ilhas do ceu. Fica abaixo da "agua", que aqui e o mar de nuvens: quem cai nela volta para o mundo. */
export const VAZIO = -40;
const sorteio = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ================================================================== Varal de Cima
const C = { x: 3000, z: 0 };
/** Ilhas do ceu: [id, dx, dz, raio, altura, jeito]. A praca e a primeira. */
const I = (id, dx, dz, r, y, jeito, nome) => ({ id, x: C.x + dx, z: C.z + dz, r, y, jeito, nome });
export const NUVENS = [
  I('praca', 0, 0, 26, 10, 'praca', 'Praça do Varal'), I('pipas', -50, 13, 15, 13, 'flor', 'Quintal das Pipas'), I('rua', 45, -15, 16, 8, 'casas', 'Rua do Vento Encanado'),
  I('bosque', 10, 57, 20, 14, 'rosa', 'Bosque de Algodão'), I('raios', 74, 36, 18, 18, 'pedra', 'Campo dos Para-raios'), I('estatuas', -58, -46, 18, 17, 'marmore', 'Jardim do Menino'),
  I('ninho', 8, -112, 23, 27, 'pedra', 'Ninho do Urubu-Rei'), I('degrau1', -28, -84, 6.5, 21, 'flor'), I('degrau2', 38, -72, 7, 17, 'rosa'), I('degrau3', -18, 92, 6, 19, 'flor'), I('degrau4', 104, 4, 6, 23, 'rosa'), I('degrau5', -88, 4, 6.5, 20, 'rosa'),
];
export const NUVEM = Object.fromEntries(NUVENS.map((n) => [n.id, n]));
/** Contorno de cada ilha: nenhuma e redonda. */
export const beira = (n, a) => n.r * (0.93 + 0.1 * sin(a * 3 + n.x) + 0.055 * sin(a * 5 + n.z * 2.1));
const relevo = (n, x, z, d, R) => (n.jeito === 'praca' ? 0.25 : 0.95) * (fbm(x * 0.07 + n.r, z * 0.07) - 0.5) * 2 * suave(0, 5, R - d) - 0.55 * suave(1.6, 0, R - d);
/** Pontes: [de, para]. Largura de andar 1.6 m; as cordas nao deixam cair. */
export const PONTES = [['praca', 'pipas'], ['praca', 'rua'], ['praca', 'bosque'], ['rua', 'raios'], ['pipas', 'estatuas']].map(([a, b]) => {
  const p = NUVEM[a], q = NUVEM[b], g = atan2(q.x - p.x, q.z - p.z), s = sin(g), c = cos(g), ra = beira(p, atan2(c, s)) - 1.4, rb = beira(q, atan2(-c, -s)) - 1.4, x0 = p.x + s * ra, z0 = p.z + c * ra, x1 = q.x - s * rb, z1 = q.z - c * rb;
  return { a, b, g, s, c, x0, z0, x1, z1, comp: hypot(x1 - x0, z1 - z0), y0: p.y - 0.35, y1: q.y - 0.35 };
});
export const LARGA = 1.6;
/** Ponte sob o ponto: { p, t (0 a 1), l (para o lado) } ou null. */
export function ponteEm(x, z, folga = 0) { for (const p of PONTES) { const dx = x - p.x0, dz = z - p.z0, f = dx * p.s + dz * p.c; if (f < 0 || f > p.comp) continue; const l = dx * p.c - dz * p.s; if (abs(l) < LARGA / 2 + 0.35 + folga) return { p, t: f / p.comp, l }; } return null; }
const alturaDaPonte = (p, t) => p.y0 + (p.y1 - p.y0) * t - sin(t * PI) * min(1.6, p.comp * 0.07);
function alturaCeu(x, z) {
  let h = VAZIO; for (const n of NUVENS) { const dx = x - n.x, dz = z - n.z, d2 = dx * dx + dz * dz; if (d2 > n.r * n.r * 1.25) continue; const d = sqrt(d2), R = beira(n, atan2(dz, dx)); if (d < R) h = max(h, n.y + relevo(n, x, z, d, R)); }
  for (const p of PONTES) { const dx = x - p.x0, dz = z - p.z0, f = dx * p.s + dz * p.c, l = dx * p.c - dz * p.s; if (abs(l) > LARGA / 2 + 0.35 || f < -2.4 || f > p.comp + 2.4) continue; const fora = f < 0 ? -f : f > p.comp ? f - p.comp : 0; if (fora) h = max(h, VAZIO) + (alturaDaPonte(p, f < 0 ? 0 : 1) - h) * (1 - fora / 2.4); else h = alturaDaPonte(p, f / p.comp); } return h; // a beirada desce em rampa ate a tabua da ponte
}
/** Correntes de vento entre as ilhas: { x, z, raio, base, topo, forca }. */
export const SOPROS = [['praca', 14, 14, 24], ['pipas', 5, 9.5, 17], ['rua', 11, 9, 20], ['estatuas', 8, -9, 24], ['raios', 11, -6, 20], ['degrau1', 0, 0, 22], ['degrau2', 0, 0, 24], ['bosque', -10, 11, 20], ['degrau4', 0, 0, 16], ['degrau5', 0, 0, 16], ['degrau3', 0, 0, 16], ['ninho', 0, 17, 18]].map(([id, dx, dz, sobe]) => { const n = NUVEM[id]; return { id: `ceu_${id}`, x: n.x + dx, z: n.z + dz, raio: /degrau/.test(id) ? 4 : 4.6, base: n.y, topo: n.y + sobe, forca: 8 }; });
/** Aros da prova do Pipoca... do menino das pipas: [x, y, z]. Comeca no quintal dele e da a volta na cidade. */
/** Folga para valer a passagem: o aro tem 2.1 m de raio e o corpo ocupa espaco. */
export const RAIO_ARO = 3.1;
/** Passou no aro `i`: o sopro dele empurra para a frente e leva para a altura do seguinte. */
export function soprar(n, i, agora) { n.vel = max(n.vel, 12); n.rajada = agora + 1.4; if (AROS[i + 1]) { n.guia = AROS[i + 1][2] - 0.9; n.guiaAte = agora + 5.5; } }
export const AROS = [[-33, 21, 36], [-14, 23, 47], [16, 24, 36], [44, 22, 14], [62, 25, -12], [40, 27, -44], [6, 27, -56], [-28, 26, -44], [-50, 23, -16], [-50, 18, 8]].map(([x, y, z]) => [C.x + x, C.z + z, y]);
/** Coisas de cada lugar: { peca, x, z, r, esc, c: raio que barra, b: [meia largura, meia fundura] }. */
const E = (id, peca, dx, dz, r = 0, extra = {}) => ({ peca, x: NUVEM[id].x + dx, z: NUVEM[id].z + dz, r, ...extra });
const COISAS_CEU = [
  E('praca', 'prefeitura_ceu', 0, -16, 0, { c: 3.3 }), E('praca', 'casa_ceu', -14.5, -8.5, 0.9, { c: 2.1 }), E('praca', 'casa_ceu2', 14.5, -9, -0.9, { c: 1.75 }), E('praca', 'casa_ceu', 17, 5, -1.8, { c: 2.1, cores: { pano: '#4aa3d8', pano3: '#7cc26a', telha: '#e0703a', telha2: '#b8522a' } }),
  E('praca', 'varal_ceu', -7, 3.5, 0.25), E('praca', 'varal_ceu2', 7, 6.5, -0.35), E('praca', 'varal_ceu2', -13, 12, 0.7), E('praca', 'catavento_ceu', -19, 2, 1.2, { c: 0.5, gira: 5.2 }), E('praca', 'poste_ceu', -4.5, -9.5, 0), E('praca', 'poste_ceu', 4.5, -9.5, PI), E('praca', 'poste_ceu', 3, 19, 2), E('praca', 'placa_ceu', -3.6, 21, 0.3), E('praca', 'banco', 2.5, -4, PI), E('praca', 'canteiro', -2.6, -4.2, 0),
  E('praca', 'portal', 9.5, 16.5, -2.6, { c: 0.6 }),
  E('pipas', 'casa_ceu2', -6, -6.5, 0.7, { c: 1.75, cores: { pano4: '#f5b83d', porta: '#4aa3d8' } }), E('pipas', 'banca_pipa', 5, -5, -0.6, { b: [1.25, 0.5] }), E('pipas', 'poste_ceu', 8, 3, 2.4), E('pipas', 'varal_ceu', -4, 7, 0.5),
  E('rua', 'casa_ceu', -5, -8, 0.5, { c: 2.1, cores: { pano: '#c06ad0', telha: '#7cc26a', telha2: '#4f9a48' } }), E('rua', 'casa_ceu2', 4.5, -8.5, -0.4, { c: 1.75, cores: { pano4: '#e8503f', cal2: '#fff4e2' } }), E('rua', 'casa_ceu', 9.5, 1, -1.5, { c: 2.1 }), E('rua', 'casa_ceu2', 0, 9.5, PI, { c: 1.75, cores: { pano4: '#7cc26a' } }), E('rua', 'varal_ceu2', -1, 0.5, 1.35), E('rua', 'poste_ceu', -8, 3, 1), E('rua', 'catavento_ceu', 4, 4, 2.6, { c: 0.5, gira: 5.2 }),
  E('raios', 'para_raio', -7, 6, 0, { c: 0.75 }), E('raios', 'para_raio', 8, 4, 0, { c: 0.75 }), E('raios', 'para_raio', 0, -9, 0, { c: 0.75 }), E('raios', 'pilar_ceu2', -11, -4, 0.4, { c: 0.7 }), E('raios', 'pilar_ceu', 12, -5, 0, { c: 0.65 }),
  E('estatuas', 'estatua_voo', 0, 0, 0.6, { c: 1.25, esc: 1.35 }), ...[0, 1, 2, 3, 4, 5].map((i) => E('estatuas', i % 3 === 1 ? 'pilar_ceu2' : 'pilar_ceu', cos(i * PI / 3 + 0.3) * 10.5, sin(i * PI / 3 + 0.3) * 10.5, i * 1.3, { c: 0.68 })), E('estatuas', 'banco', 4, 5, PI + 0.6),
  E('ninho', 'ninho_rei', 0, -12, 0, { furos: [[-4.2, 0, 1.1], [4.2, 0, 1.1], [-3.4, -2.8, 1.1], [3.4, -2.8, 1.1], [0, -4.3, 1.2], [-1.8, -4, 1.1], [1.8, -4, 1.1]], esc: 1.25 }), E('ninho', 'varal_ceu', -13, 3, 1.2), E('ninho', 'pilar_ceu2', 13, 6, 1, { c: 0.7 }), E('ninho', 'pilar_ceu2', -11, 11, 2.2, { c: 0.7 }), E('ninho', 'roupa_solta', 6, -5, 1), E('ninho', 'roupa_solta', -7, -4, 2.2), E('ninho', 'roupa_solta', 9, 10, 0.2),
];
/** O que se espalha sozinho em cada ilha: [peca, quantas, esc min, esc max, raio que barra]. */
const MATO_CEU = {
  praca: [['arvore_nuvem', 4, 0.9, 1.2, 0.35], ['moita_nuvem', 9, 0.6, 1, 0], ['girassol', 7, 0.8, 1.1, 0]], pipas: [['arvore_nuvem2', 4, 0.8, 1.1, 0.35], ['flor', 12, 0.9, 1.3, 0], ['moita_nuvem', 5, 0.6, 1, 0]],
  rua: [['moita_nuvem', 6, 0.5, 0.9, 0], ['arvore_nuvem', 2, 0.8, 1, 0.35], ['flor', 6, 0.9, 1.2, 0]], bosque: [['arvore_nuvem2', 13, 0.85, 1.5, 0.35], ['arvore_nuvem', 8, 0.8, 1.3, 0.35], ['moita_nuvem', 12, 0.6, 1.2, 0]],
  raios: [['pedra_vento', 6, 0.5, 1, 0.9], ['moita_nuvem', 4, 0.5, 0.8, 0], ['capim', 14, 0.9, 1.3, 0]], estatuas: [['girassol', 10, 0.8, 1.1, 0], ['moita_nuvem', 8, 0.6, 1, 0], ['arvore_nuvem', 3, 0.9, 1.2, 0.35]], ninho: [['pedra_vento', 5, 0.6, 1.1, 0.9], ['capim', 12, 0.9, 1.3, 0]],
};
for (const n of NUVENS) if (/degrau/.test(n.id)) MATO_CEU[n.id] = [['moita_nuvem', 3, 0.5, 0.9, 0], ['flor', 4, 0.9, 1.2, 0]];

// ================================================================== Sereno Velho
const L = { x: 4000, z: 0 };
export const RAIO_LAGO = 74;
/** Lugares planos do fundo: praca, ruas e a arena da torneira. [dx, dz, raio] e ruas [x0, z0, x1, z1, meia largura]. */
const PRACAS = [[0, 4, 15], [0, -50, 20], [0, 52, 9], [-38, 10, 10], [36, 6, 11], [30, -34, 8]], RUAS = [[0, 52, 0, 4, 3.2], [0, 4, 0, -50, 3.2], [0, 6, -38, 10, 2.8], [0, 4, 36, 6, 2.8], [36, 6, 30, -34, 2.4]];
const daRua = (x, z, [x0, z0, x1, z1]) => { const a = x1 - x0, b = z1 - z0, t = min(1, max(0, ((x - x0) * a + (z - z0) * b) / (a * a + b * b))); return hypot(x - x0 - a * t, z - z0 - b * t); };
/** 1 em cima do calcamento da cidade, 0 na lama. */
export function calcada(x, z) { const dx = x - L.x, dz = z - L.z; let k = 0; for (const [a, b, r] of PRACAS) k = max(k, 1 - suave(r - 1, r + 2.5, hypot(dx - a, dz - b))); for (const r of RUAS) k = max(k, 1 - suave(r[4] - 0.4, r[4] + 2.2, daRua(dx, dz, r))); return k; }
function alturaLago(x, z) { const dx = x - L.x, dz = z - L.z, d = hypot(dx, dz), k = calcada(x, z), lama = 1.1 + (fbm(x * 0.045, z * 0.045 + 9) - 0.42) * 7 + (ruido(x * 0.21, z * 0.21) - 0.5) * 0.6; return max(0, lama) * (1 - k) + 0.12 * k + suave(RAIO_LAGO - 9, RAIO_LAGO + 8, d) * 15; }
const F = (peca, dx, dz, r = 0, extra = {}) => ({ peca, x: L.x + dx, z: L.z + dz, r, ...extra }), CASA = { furos: [[-1.7, 2, 0.75], [1.7, 2, 0.75], [-2.35, 1, 0.6], [-2.35, 0, 0.6], [-2.35, -1, 0.6], [2.35, -0.2, 0.6], [2.35, -1.2, 0.6], [-1.4, -2, 0.7], [0, -2, 0.7], [1.4, -2, 0.7]] };
const COISAS_LAGO = [
  F('ruina_fonte', 0, 4, 0, { c: 3.1 }), F('estatua_prefeito', -8.5, -3.5, 0.75, { c: 1.35 }), F('ruina_casa2', 12.5, -7, -0.7, { c: 2.2 }), F('ruina_casa', -11, 14, 2.3, CASA), F('ruina_casa', 11.5, 15, -2.4, { ...CASA, cores: { ruina: '#b9c4b4', azulejo: '#e8b53c' } }), F('poste_ruina', -4, 11, 0.4), F('poste_ruina', 5, -6, 2.2), F('banco_ruina', -4.8, 0, 1.57, { b: [0.95, 0.35] }), F('banco_ruina', 5.2, 6.5, -1.4, { b: [0.95, 0.35] }),
  F('ruina_arco', 0, 40, 0, { furos: [[-1.95, 0, 0.65], [1.95, 0, 0.65]], esc: 1.15 }), F('ruina_arco', 0, -28, 0, { furos: [[-1.95, 0, 0.65], [1.95, 0, 0.65]], esc: 1.35 }), F('poste_ruina', -4, 31, 0.2), F('poste_ruina', 4, 22, 3), F('poste_ruina', -4, -15, 1), F('ruina_muro', 6, 34, 0.3, { b: [1.65, 0.3] }), F('ruina_muro', -6.5, 26, -0.4, { b: [1.65, 0.3] }),
  F('ruina_casa', -42, 16, 1.7, CASA), F('ruina_casa', -45, 4, 0.9, { ...CASA, cores: { ruina: '#d8b8a0', azulejo: '#58b89a' } }), F('ruina_coluna2', -33, 3, 0.7, { c: 0.8 }), F('poste_ruina', -34, 14.5, 2),
  F('ruina_casa', 41, 12, -1.9, { ...CASA, cores: { azulejo: '#c06ad0' } }), F('ruina_casa', 40, -2, -1.1, CASA), F('ruina_muro', 30, 11, 1.2, { b: [1.65, 0.3] }), F('banco_ruina', 33, 1, 0.4, { b: [0.95, 0.35] }), F('ruina_coluna', 27, -30, 0, { c: 0.8 }), F('ruina_coluna', 35, -38, 1, { c: 0.8 }), F('ruina_coluna2', 25, -39, 2, { c: 0.8 }),
  F('torneira_rei', 0, -62, 0, { c: 2.5, esc: 1.15 }), ...[-1, 1].flatMap((s) => [F('ruina_coluna', s * 9, -36, 0, { c: 0.8 }), F('ruina_coluna', s * 15.5, -45, 0, { c: 0.8 }), F(s > 0 ? 'ruina_coluna' : 'ruina_coluna2', s * 16.5, -56, 0.8, { c: 0.8 })]),
  F('ruina_muro', -22, -22, 0.6, { b: [1.65, 0.3] }), F('ruina_casa2', -25, 34, 0.5, { c: 2.2, esc: 0.9 }), F('ruina_coluna', 22, 42, 0, { c: 0.8 }), F('ruina_coluna2', 27, 37, 1.1, { c: 0.8 }), F('ruina_arco', -24, -8, 1.2, { furos: [[-1.95, 0, 0.65], [1.95, 0, 0.65]] }),
  F('portal', 6, 53, -2.2, { c: 0.6 }),
];
/** Respiros: quem chega perto enche o peito. */
export const RESPIROS = [[-3.5, 47], [9, 6], [-38, 9.5], [35, 5], [29, -35], [-9, -34], [10, -52], [-18, 25], [-50, -22], [52, 30], [-10, -66 + 14]].map(([a, b]) => ({ x: L.x + a, z: L.z + b, raio: 3.4 }));
for (const r of RESPIROS) COISAS_LAGO.push({ peca: 'base_ar', x: r.x, z: r.z, r: r.x, c: 0.9 });
const MATO_LAGO = [['alga_fita', 150, 0.8, 1.9, 0], ['alga_tufo', 120, 0.8, 1.6, 0], ['lirio_fundo', 46, 0.8, 1.4, 0], ['pedra_lodo', 42, 0.6, 1.7, 0.75], ['ruina_coluna2', 5, 0.8, 1.1, 0.8]];
/** Quatro murais de azulejo que contam como a cidade afundou, na ordem. */
export const MURAIS = [[-13, 6.5, 1.2], [-32.5, 17, 2.4], [28.5, 1.5, 1.8], [33.5, -29.5, -2.3]].map(([a, b, r]) => ({ x: L.x + a, z: L.z + b, r }));
for (const m of MURAIS) COISAS_LAGO.push({ peca: 'placa_azulejo', x: m.x, z: m.z, r: m.r, b: [1.55, 0.25] });

// ================================================================== o que o resto do jogo usa
const CAMP = (c, dx, dz, raio, n, nivel, tipos, chefe) => ({ x: c.x + dx, z: c.z + dz, raio, n, nivel, tipos, ...(chefe ? { chefe } : {}) });
export const ZONAS = {
  ceu: {
    id: 'ceu', nome: 'Varal de Cima', dito: 'Toda roupa que o vento leva acaba aqui', nivel: 20, x: C.x, z: C.z, raio: 150, voa: true, altura: alturaCeu, coisas: COISAS_CEU,
    chega: { x: C.x + 3, z: C.z + 40, y: 27, r: PI }, beirada: { x: C.x - 1.5, z: C.z + 23.4 }, portal: { x: C.x + 9.5, z: C.z + 16.5 },
    /** No mundo: a corrente que sobe ate la, a oeste da vila. */
    porta: { x: -84, z: -60, raio: 8.5 },
    camps: [CAMP(C, 10, 60, 9, 4, 20, ['urubu', 'urubu', 'nuvem_brava']), CAMP(C, 76, 38, 9, 4, 23, ['trovinho', 'nuvem_brava', 'trovinho']), CAMP(C, -64, -53, 8, 4, 22, ['urubu', 'trovinho', 'urubu']), CAMP(C, 8, -110, 11, 4, 26, ['urubu', 'nuvem_brava'], 'urubu_rei')],
    baus: [[104, 4, 23], [-88, 4, 23], [-18, 92, 22], [-67, -40, 24], [14, -124, 27]],
  },
  lago: {
    id: 'lago', nome: 'Sereno Velho', dito: 'A cidade que esperou o prefeito fechar a torneira', nivel: 15, x: L.x, z: L.z, raio: RAIO_LAGO, fundo: true, altura: alturaLago, coisas: COISAS_LAGO,
    chega: { x: L.x, z: L.z + 50, y: 12, r: PI }, portal: { x: L.x + 6, z: L.z + 53 }, sobe: { x: L.x, z: L.z + 57 }, sai: { x: 81, z: 78, r: 2.4 },
    /** No mundo: o redemoinho no meio do Lago Sereno. */
    porta: { x: 118, z: 112, raio: 3.6 },
    camps: [CAMP(L, -30, 36, 9, 4, 14, ['caranguejo_bronze', 'agua_viva_lume']), CAMP(L, 46, 30, 9, 4, 16, ['agua_viva_lume', 'caranguejo_bronze']), CAMP(L, -46, -20, 9, 4, 17, ['estatua_viva', 'agua_viva_lume']), CAMP(L, 44, -22, 8, 4, 18, ['estatua_viva', 'caranguejo_bronze']), CAMP(L, 0, -48, 11, 3, 20, ['estatua_viva', 'caranguejo_bronze'], 'zelador')],
    baus: [[-56, 34, 16], [58, 12, 17], [-54, -36, 19], [40, -52, 21]],
  },
};
export const LISTA_ZONAS = Object.values(ZONAS);
/** O elevador do Seu Valdemar, na beira do Pinheiral. */
export const ELEVADOR = { x: 20, z: -100, r: -0.2 };
/** O Subsolo muda a cada visita (masmorra.js): fica fora da lista das zonas fixas, que tem portal, bau e bicho marcado. */
export const SUBSOLO = { id: 'porao', nome: 'O Subsolo', dito: 'O elevador só desce', nivel: 7, x: PORAO.x, z: PORAO.z, raio: 80, porao: true, altura: alturaPorao, coisas: [], porta: ELEVADOR };
export const zonaEm = (x) => (x > LESTE ? (abs(x - PORAO.x) < 420 ? SUBSOLO : LISTA_ZONAS.find((z) => abs(x - z.x) < 420) || null) : null);
export const alturaNoAlem = (x, z) => { const q = zonaEm(x); return q ? q.altura(x, z) : 0; };
export function nomeNoAlem(x, z) { const q = zonaEm(x); if (!q) return ''; if (q.porao) return agora.p ? TEMAS[agora.p.tema].nome : q.nome; if (q.id === 'ceu') for (const n of NUVENS) if (n.nome && hypot(x - n.x, z - n.z) < n.r + 3) return n.id === 'praca' ? q.nome : n.nome; if (q.id === 'lago' && hypot(x - q.x, z - q.z + 52) < 22) return 'A Torneira'; return q.nome; }
/** Segura quem anda dentro dos limites: as cordas da ponte no ceu, o barranco no lago. */
export function cercar(p, raio) {
  const q = zonaEm(p.x); if (!q) return p; if (q.id === 'lago') { const d = hypot(p.x - q.x, p.z - q.z), R = RAIO_LAGO - raio; if (d > R) { p.x = q.x + ((p.x - q.x) / d) * R; p.z = q.z + ((p.z - q.z) / d) * R; } return p; }
  if (q.id === 'ceu') { const b = ponteEm(p.x, p.z, 0.4); if (b && b.t > 0.03 && b.t < 0.97 && !NUVENS.some((n) => hypot(p.x - n.x, p.z - n.z) < n.r * 0.86)) { const lim = LARGA / 2 - 0.1, l = max(-lim, min(lim, b.l)); if (l !== b.l) { p.x += b.p.c * (l - b.l); p.z -= b.p.s * (l - b.l); } } } return p;
}
/** Fora das pontes tem corda; quem voa passa por cima. */
export const barreiras = []; // { x, z, raio } ou { x, z, r, hw, hd }: terreno.js registra
const solido = (o) => { const e = o.esc || 1; if (o.c) barreiras.push({ x: o.x, z: o.z, raio: o.c * e }); if (o.b) barreiras.push({ x: o.x, z: o.z, r: o.r || 0, hw: o.b[0] * e, hd: o.b[1] * e }); if (o.furos) { const s = sin(o.r || 0), c = cos(o.r || 0); for (const [x, z, r] of o.furos) barreiras.push({ x: o.x + (x * c + z * s) * e, z: o.z + (z * c - x * s) * e, raio: r * e }); } };
for (const q of LISTA_ZONAS) q.coisas.forEach(solido);
{
  const livre = (q, x, z, f) => q.coisas.every((o) => hypot(o.x - x, o.z - z) > (o.c || (o.b ? o.b[0] : o.furos ? 3 : 1.2)) * (o.esc || 1) + f) && q.camps.every((c) => hypot(c.x - x, c.z - z) > c.raio * 0.5 + f) && q.baus.every(([a, b]) => hypot(q.x + a - x, q.z + b - z) > 1.8 + f) && hypot(q.portal.x - x, q.portal.z - z) > 3 + f && hypot(q.chega.x - x, q.chega.z - z) > 3;
  const poe = (q, lista, peca, x, z, rng, a, b, c) => { const o = { peca, x, z, r: rng() * PI * 2, esc: a + rng() * (b - a), miudo: !c }; if (c) { o.c = c; solido(o); } lista.push(o); };
  { const rng = sorteio(707), q = ZONAS.ceu; q.mato = []; for (const n of NUVENS) { const l = []; for (const [peca, qt, a, b, c] of MATO_CEU[n.id] || []) for (let i = 0, t = 0; i < qt && t < 200; t++) { const g = rng() * PI * 2, d = sqrt(rng()) * (n.r - 2.2), x = n.x + cos(g) * d, z = n.z + sin(g) * d; if (d > beira(n, g) - 1.6 || !livre(q, x, z, c ? 1.2 : 0.4) || ponteEm(x, z, 2.2) || (n.id === 'praca' && (d < 9 || abs(x - n.x) < 2.6)) || PONTES.some((p) => hypot(p.x0 - x, p.z0 - z) < 3 || hypot(p.x1 - x, p.z1 - z) < 3) || l.some((o) => hypot(o.x - x, o.z - z) < (c || o.c ? 2.1 : 1)) || (c && SOPROS.some((s) => hypot(s.x - x, s.z - z) < s.raio))) continue; poe(q, l, peca, x, z, rng, a, b, c); l[l.length - 1].onde = n.id; i++; } q.mato.push(...l); } }
  { const rng = sorteio(808), q = ZONAS.lago; q.mato = []; for (const [peca, qt, a, b, c] of MATO_LAGO) for (let i = 0, t = 0; i < qt && t < 2500; t++) { const g = rng() * PI * 2, d = sqrt(rng()) * (RAIO_LAGO - 1), x = q.x + cos(g) * d, z = q.z + sin(g) * d; if (calcada(x, z) > (c ? 0.02 : 0.35) || !livre(q, x, z, c ? 1.4 : 0.5) || (peca === 'alga_fita' && fbm(x * 0.05 + 3, z * 0.05) < 0.46) || RESPIROS.some((s) => hypot(s.x - x, s.z - z) < 2.6) || q.mato.some((o) => hypot(o.x - x, o.z - z) < (c || o.c ? 1.9 : 0.8))) continue; poe(q, q.mato, peca, x, z, rng, a, b, c); q.mato[q.mato.length - 1].onde = `${Math.floor((x - q.x + 90) / 45)}_${Math.floor((z - q.z + 90) / 45)}`; i++; } }
}

// ------------------------------------------------------------------ folego no fundo do lago
/** Segundos de ar do capacete, quanto volta por segundo num respiro e quanto da vida se perde sem ar. */
export const AR_LAGO = { tempo: [38, 80, 200], enche: 55, dano: 0.05, premio: 9 };
/** 0 sem capacete, 1 com o do Nestor, 2 depois de fechar a torneira. */
export const capacete = (hist) => (hist.feitas.m_lago3 ? 2 : hist.feitas.m_lago1 || (hist.ativas.m_lago1?.etapa || 0) >= 1 ? 1 : 0);
/** Um passo de folego (0 a 100). */
export function respirar(ar, nivel, noRespiro, dt) { return max(0, min(100, ar + (noRespiro ? AR_LAGO.enche : -100 / AR_LAGO.tempo[nivel]) * dt)); }
export const respiroPerto = (x, z) => RESPIROS.find((r) => hypot(r.x - x, r.z - z) < r.raio) || null;
