// As zonas na tela: monta a cidade no ceu e o fundo do lago, da o ar de cada lugar, cuida das portas, do folego e de quem cai das nuvens. Numeros e chao em zonas.js.
import * as THREE from 'three';
import { AR_LAGO, RAIO_ARO, NUVENS, NUVEM, PONTES, RAIO_LAGO, RESPIROS, ZONAS, alturaNoAlem, beira, calcada, capacete, respirar, respiroPerto, zonaEm } from './zonas.js';
import { som } from './audio.js';
import { U, matSolo } from './materiais.js';
import { criarObjeto } from './modelos.js';
import { ate } from './mundo.js';
import { ruido, suave } from './ruido.js';
import { AGUA, BAUS, altura } from './terreno.js';

const { sin, cos, hypot, min, max, PI, random, sqrt } = Math, cor = (c) => new THREE.Color(c);
const _a = cor('#fff'), _b = cor('#fff'), _fundo = cor('#fff');
/** Malha solta com cor em cada ponta, no mesmo material do cenario. */
class Malha {
  constructor() { this.p = []; this.c = []; this.i = []; }
  v(x, y, z, c) { this.p.push(x, y, z); this.c.push(c.r, c.g, c.b); return this.p.length / 3 - 1; }
  t(a, b, c) { this.i.push(a, b, c); }
  pronta(asp = 0.95) { const g = new THREE.BufferGeometry(), n = this.p.length / 3, m = new Float32Array(n * 3); for (let i = 0; i < n; i++) { m[i * 3] = 7; m[i * 3 + 1] = asp; } g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(m, 3)); g.setIndex(this.i); g.computeVertexNormals(); const o = new THREE.Mesh(g, matSolo); o.receiveShadow = true; return o; }
}
/** Cor do tampo de cada jeito de ilha: [claro, escuro, enfeite]. */
const TAMPO = { praca: ['#8fdc86', '#6cc97a', '#f3e2bd'], flor: ['#a6e07a', '#7fce72', '#ffd98a'], casas: ['#8fd99a', '#69c48c', '#f3e2bd'], rosa: ['#ffc9e2', '#f7a8cf', '#fff1f8'], pedra: ['#c9c6e6', '#a9a6d2', '#e6e3f7'], marmore: ['#b9e6a0', '#93d088', '#fff4e2'] };
const LUZ_LAGO = { alto: cor('#2fa3b2'), horiz: cor('#1b7489'), noite: cor('#0c3048'), sol: cor('#b6f4ee') };

/** Uma ilha do ceu: tampo de grama, barranco de pedra e ponta para baixo. */
function ilha(n) {
  const m = new Malha(), S = n.r > 12 ? 40 : 22, K = n.r > 12 ? 11 : 5, [c1, c2, c3] = TAMPO[n.jeito].map(cor), meio = m.v(n.x, alturaNoAlem(n.x, n.z), n.z, c1), aneis = [], fundo = n.r * 0.95 + 5, P = [cor('#d9b48c'), cor('#b88a62'), cor('#9a6e4c'), cor('#7f5a44')];
  const topo = (x, z, k, a) => { const r = ruido(x * 0.19 + 3, z * 0.19), t = _a.copy(c1).lerp(c2, r > 0.5 ? 0.85 : r * 0.5); const d = hypot(x - n.x, z - n.z); if (n.jeito === 'praca' && (d < 9.5 + ruido(a * 3, 1) * 1.5 || (Math.abs(x - n.x) < 2.2 && z > n.z))) t.copy(c3).multiplyScalar(0.93 + 0.12 * ruido(x, z)); else if (n.jeito === 'casas' && Math.abs(sin(a * 1.5)) * d < 2.4) t.copy(c3).multiplyScalar(0.95); else if (ruido(x * 0.4 + 40, z * 0.4) > 0.74) t.lerp(c3, 0.6); if (k > 0.985) t.lerp(P[0], 0.55); return t; };
  for (let k = 1; k <= K; k++) { const l = []; for (let s = 0; s < S; s++) { const a = (s / S) * PI * 2, R = beira(n, a) * (k === K ? 0.999 : k / K), x = n.x + cos(a) * R, z = n.z + sin(a) * R; l.push(m.v(x, n.y + (alturaSo(n, x, z)), z, topo(x, z, k / K, a))); } aneis.push(l); }
  for (let s = 0; s < S; s++) m.t(meio, aneis[0][(s + 1) % S], aneis[0][s]);
  for (let k = 1; k < K; k++) for (let s = 0; s < S; s++) { const q = (s + 1) % S; m.t(aneis[k - 1][s], aneis[k - 1][q], aneis[k][s]); m.t(aneis[k - 1][q], aneis[k][q], aneis[k][s]); }
  let ant = aneis[K - 1].map((_, s) => { const a = (s / S) * PI * 2, R = beira(n, a) * 1.02, x = n.x + cos(a) * R, z = n.z + sin(a) * R; return m.v(x, n.y - 0.75, z, P[0]); }); // borda dobrada, para a grama nao vazar na pedra
  for (let s = 0; s < S; s++) { const q = (s + 1) % S; m.t(aneis[K - 1][s], aneis[K - 1][q], ant[s]); m.t(aneis[K - 1][q], ant[q], ant[s]); }
  const N = 5; for (let k = 1; k <= N; k++) { const f = k / N, l = []; for (let s = 0; s < S; s++) { const a = (s / S) * PI * 2, w = ruido(cos(a) * 2.3 + n.x, sin(a) * 2.3 + k * 1.7), R = beira(n, a) * max(0.03, (1 - f ** 1.35) * (0.86 + w * 0.3)), y = n.y - 0.75 - f * fundo * (0.86 + w * 0.28); l.push(m.v(n.x + cos(a) * R, y, n.z + sin(a) * R, _a.copy(P[min(3, k - 1)]).multiplyScalar(0.92 + w * 0.2))); } for (let s = 0; s < S; s++) { const q = (s + 1) % S; m.t(ant[s], ant[q], l[s]); m.t(ant[q], l[q], l[s]); } ant = l; }
  const o = m.pronta(); o.castShadow = true; return o;
}
/** Relevo da ilha sem a ponte por cima. */
const alturaSo = (n, x, z) => { const h = alturaNoAlem(x, z); return h < n.y - 3 || h > n.y + 3 ? -0.55 : h - n.y; };

function chaoDoLago() {
  const q = ZONAS.lago, m = new Malha(), P = 2.2, R = RAIO_LAGO + 12, n = Math.ceil((2 * R) / P), ids = new Map(), lodo = cor('#7f9a78'), lodo2 = cor('#5f8a78'), areia = cor('#d8cf9e'), pedra = cor('#d9d2b4'), pedra2 = cor('#a8b4a0'), azul = cor('#4aa6cf'), par = cor('#4c7a72');
  const ponto = (i, j) => { const k = i * 1000 + j; if (ids.has(k)) return ids.get(k); const x = q.x - R + i * P, z = q.z - R + j * P, y = alturaNoAlem(x, z), c = calcada(x, z), r = ruido(x * 0.12, z * 0.12), r2 = ruido(x * 0.7, z * 0.7), d = hypot(x - q.x, z - q.z); _a.copy(lodo).lerp(r > 0.55 ? areia : lodo2, r > 0.55 ? 0.75 : 0.6); if (c > 0.02) { _b.copy(pedra).lerp(pedra2, r2 > 0.52 ? 0.8 : 0.1); if (r2 > 0.86) _b.lerp(azul, 0.7); _a.lerp(_b, suave(0.25, 0.8, c)); } _a.lerp(par, suave(RAIO_LAGO - 6, RAIO_LAGO + 4, d)); const v = m.v(x, y, z, _a); ids.set(k, v); return v; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = q.x - R + (i + 0.5) * P, z = q.z - R + (j + 0.5) * P; if (hypot(x - q.x, z - q.z) > R) continue; const a = ponto(i, j), b = ponto(i + 1, j), c = ponto(i, j + 1), d = ponto(i + 1, j + 1); m.t(a, c, b); m.t(b, c, d); }
  return m.pronta();
}
/** Vista de cima, para o minimapa. */
export function desenharZona(q) {
  if (q.desenho) return q.desenho; const ext = q.id === 'ceu' ? 150 : 90, T = 300, e = (ext * 2) / T, cv = document.createElement('canvas'); cv.width = cv.height = T; const g = cv.getContext('2d'), img = g.createImageData(T, T), TOM = { praca: [143, 220, 134], flor: [166, 224, 122], casas: [143, 217, 154], rosa: [255, 190, 220], pedra: [190, 186, 222], marmore: [185, 230, 160] };
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const x = q.x - ext + (i + 0.5) * e, z = q.z - ext + (j + 0.5) * e, y = q.altura(x, z), k = (j * T + i) * 4; let c = [0, 0, 0], a = 255;
    if (q.id === 'ceu') { if (y < -10) a = 0; else { const n = NUVENS.find((o) => hypot(o.x - x, o.z - z) < o.r * 1.08); c = n ? TOM[n.jeito] : [190, 140, 90]; } } else { const d = hypot(x - q.x, z - q.z), s = calcada(x, z); if (d > RAIO_LAGO) a = 0; else c = s > 0.5 ? [214, 206, 176] : [96 + y * 6, 150 + y * 5, 132 + y * 4]; }
    img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = a;
  }
  g.putImageData(img, 0, 0); g.fillStyle = q.id === 'ceu' ? '#e8604a' : '#7a7a68'; for (const o of q.coisas) if (/casa|prefeitura|fonte|torneira_rei|ninho/.test(o.peca)) { g.beginPath(); g.arc((o.x - q.x + ext) / e, (o.z - q.z + ext) / e, 2.6 / e + 1.4, 0, 7); g.fill(); } q.ext = ext; return (q.desenho = cv);
}

export class Alem {
  constructor(j) { this.j = j; this.cenas = {}; this.ar = 100; this.disse = {}; this.desce = 0; this.indo = false; this.portas = null; this.gira = []; }
  get e() { return this.j.eu; }
  get h() { return this.j.heroi; }
  get zona() { return zonaEm(this.e.x); }
  /** Chao lunar: pulo mais alto e mais lento no fundo do lago. */
  pulo(x) { const q = zonaEm(x); if (q?.porao) return this.j.porao.pulo(); return q?.fundo ? { alto: 2.3, dura: 2.1 } : null; }
  _diz(k, t, c = '', cada = 8) { if (this.disse[k] > this.j.t) return; this.disse[k] = this.j.t + cada; this.j.ui.aviso(t, c); }
  parar() { this.desce = 0; this.indo = false; this.ar = 100; this.roda = null; }

  // ------------------------------------------------------------------ montar
  _monta(q) {
    if (this.cenas[q.id]) return this.cenas[q.id]; const M = this.j.mundo, g = M.alem[q.id], c = (this.cenas[q.id] = { g, q, matas: [], gira: [], bolhas: [], peixes: [], pipas: [], nuvens: null }); M.ambiente = (...a) => this.ambiente(...a);
    for (const o of q.coisas) { const p = criarObjeto(o.peca, o.cores || null); p.position.set(o.x, alturaNoAlem(o.x, o.z) + (o.y || 0), o.z); p.rotation.y = o.r || 0; p.scale.setScalar(o.esc || 1); g.add(p); if (o.gira) { const h = criarObjeto('catavento_pas'); h.position.set(0, o.gira, 0.28); p.add(h); c.gira.push(h); } if (o.peca === 'torneira_rei') { c.roda = criarObjeto('torneira_roda'); c.roda.position.set(o.x, p.position.y + 7.15, o.z - 0.69); g.add(c.roda); } }
    ate(M.plantar(q.mato.map((o) => ({ ...o, rot: o.r, y: alturaNoAlem(o.x, o.z) - 0.05 })), 48, g, c.matas)); for (const b of BAUS) if (b.zona === q.id) { M.objBaus[b.id] = M.porBau(b, g); }
    if (q.id === 'ceu') this._ceu(c); else this._lago(c); return c;
  }
  _ceu(c) {
    const { g, q } = c; for (const n of NUVENS) g.add(ilha(n));
    for (const p of PONTES) { const k = Math.round(p.comp / 1.95), L = p.comp / k; for (let i = 0; i < k; i++) { const t0 = i / k, t1 = (i + 1) / k, y = (t) => p.y0 + (p.y1 - p.y0) * t - sin(t * PI) * min(1.6, p.comp * 0.07), o = criarObjeto('ponte_ceu'), t = (t0 + t1) / 2; o.position.set(p.x0 + p.s * p.comp * t, (y(t0) + y(t1)) / 2, p.z0 + p.c * p.comp * t); o.rotation.order = 'YXZ'; o.rotation.y = p.g; o.rotation.x = -Math.atan2(y(t1) - y(t0), L); o.scale.z = (L / 2) * 1.03; g.add(o); } }
    { const m = new Malha(), S = 48, R = [0, 60, 130, 230, 420, 700], w = cor('#ffffff'), w2 = cor('#dcecfb'), l = R.map((r, k) => Array.from({ length: S }, (_, s) => { const a = (s / S) * PI * 2, x = q.x + cos(a) * r, z = q.z + sin(a) * r; return m.v(x, -9 + (ruido(x * 0.03, z * 0.03) - 0.5) * 6, z, ruido(x * 0.05 + 9, z * 0.05) > 0.5 ? w : w2); })); for (let k = 1; k < R.length; k++) for (let s = 0; s < S; s++) { const t = (s + 1) % S; m.t(l[k - 1][s], l[k - 1][t], l[k][s]); m.t(l[k - 1][t], l[k][t], l[k][s]); } g.add(m.pronta()); }
    const nuv = (c.nuvens = new THREE.Group()), lista = []; nuv.position.set(q.x, 0, q.z); let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 130; i++) { const a = r() * PI * 2, d = 26 + sqrt(r()) * 270; lista.push({ peca: i % 3 ? 'nuvem_b' : 'nuvem_a', x: cos(a) * d, z: sin(a) * d, y: -8.5 + r() * 3, rot: r() * 6, esc: 1.6 + r() * 3.2, miudo: true }); } // mar de nuvens
    for (let i = 0; i < 26; i++) { const a = r() * PI * 2, d = 120 + r() * 170; lista.push({ peca: i % 2 ? 'nuvem_b' : 'nuvem_a', x: cos(a) * d, z: sin(a) * d, y: 10 + r() * 46, rot: r() * 6, esc: 1.2 + r() * 2.4, miudo: true }); } // soltas em volta
    for (const n of NUVENS) for (let i = 0; i < 5; i++) { const a = i * 1.26 + n.r, d = n.r * (0.45 + r() * 0.3); lista.push({ peca: 'nuvem_a', x: n.x - q.x + cos(a) * d, z: n.z - q.z + sin(a) * d, y: n.y - n.r * 0.42 - 4 - r() * 3, rot: r() * 6, esc: n.r * 0.09 + 0.4, miudo: true, fixa: true }); }
    ate(this.j.mundo.plantar(lista.filter((o) => !o.fixa), 140, nuv, [])); const fixo = new THREE.Group(); fixo.position.copy(nuv.position); ate(this.j.mundo.plantar(lista.filter((o) => o.fixa), 90, fixo, [])); g.add(nuv, fixo); for (const m of nuv.children) { m.matrixAutoUpdate = false; m.receiveShadow = m.castShadow = false; }
    const pi = NUVEM.pipas, CORES = [null, { pano4: '#e8503f', pano3: '#fff1d6', pano: '#4aa3d8' }, { pano4: '#7cc26a', pano3: '#ffcf4a', pano: '#c06ad0' }]; CORES.forEach((k, i) => { const o = criarObjeto('pipa', k); o.position.set(pi.x + i * 5 - 6, pi.y + 9 + i * 2.5, pi.z - 3 + i * 4); g.add(o); c.pipas.push({ o, x: o.position.x, y: o.position.y, z: o.position.z, f: i * 2.1 }); });
  }
  _lago(c) {
    const { g, q } = c; g.add(chaoDoLago()); const teto = new THREE.Mesh(new THREE.CircleGeometry(RAIO_LAGO * 2.2, 40).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#8fe8ea', transparent: true, opacity: 0.32, depthWrite: false, fog: false })); teto.position.set(q.x, 30, q.z); g.add(teto); c.teto = teto;
    const raio = new THREE.MeshBasicMaterial({ color: '#bff6ee', transparent: true, opacity: 0.075, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }); c.raios = []; for (let i = 0; i < 11; i++) { const a = i * 2.4, d = 12 + (i * 17) % 52, m = new THREE.Mesh(new THREE.CylinderGeometry(1.1 + (i % 3) * 0.7, 3.4 + (i % 4), 34, 7, 1, true), raio); m.position.set(q.x + cos(a) * d, 15, q.z + sin(a) * d); m.rotation.set(0.16, 0, 0.22); g.add(m); c.raios.push(m); }
    { const m = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.6, 34, 10, 1, true), raio.clone()); m.material.opacity = 0.22; m.position.set(q.sobe.x, 15, q.sobe.z); g.add(m); }
    const vidro = new THREE.MeshBasicMaterial({ color: '#c9fbf6', transparent: true, opacity: 0.13, depthWrite: false, fog: false }), bola = new THREE.IcosahedronGeometry(1, 2); for (const r of RESPIROS) { const m = new THREE.Mesh(bola, vidro); m.position.set(r.x, alturaNoAlem(r.x, r.z) + 1.1, r.z); m.scale.setScalar(r.raio); g.add(m); c.bolhas.push({ m, r }); }
    for (let i = 0; i < 16; i++) { const o = criarObjeto('peixe_lago', i % 3 ? { peixe: ['#ffb03a', '#4aa3d8', '#ff7aa8'][i % 3], peixe2: '#ffffff' } : null, { sombra: false }), a = i * 1.9, d = 10 + (i * 13) % 50; o.scale.setScalar(1.1 + (i % 4) * 0.35); g.add(o); c.peixes.push({ o, x: q.x + cos(a) * d, z: q.z + sin(a) * d, r: 3 + (i % 5) * 1.6, v: (0.25 + (i % 3) * 0.12) * (i % 2 ? 1 : -1), f: i, y: 2.2 + (i % 6) * 1.1 }); }
  }
  /** As duas portas no mundo de todo dia: a nuvem com varal la em cima e o redemoinho no lago. */
  _portas() {
    const M = this.j.mundo, g = new THREE.Group(), c = ZONAS.ceu.porta, l = ZONAS.lago.porta, po = (peca, x, y, z, r = 0, e = 1) => { const o = criarObjeto(peca, null, { sombra: false }); o.position.set(x, y, z); o.rotation.y = r; o.scale.setScalar(e); g.add(o); return o; };
    for (let i = 0; i < 7; i++) po(i % 2 ? 'nuvem_a' : 'nuvem_b', c.x + cos(i * 0.9) * 13, 73 + (i % 3) * 2, c.z + sin(i * 0.9) * 13, i, 2.1 + (i % 3) * 0.7); po('varal_ceu', c.x + 1, 68.2, c.z + 15, 0.4, 1.7); po('varal_ceu2', c.x - 14, 67.4, c.z + 4, 1.4, 1.7); po('placa_ceu', c.x + 7.5, altura(c.x + 7.5, c.z + 6), c.z + 6, 0.6, 1.15); po('roupa_solta', c.x + 4, altura(c.x + 4, c.z + 7.6), c.z + 7.6, 1);
    this.portas = { g, giro: po('redemoinho', l.x, AGUA + 0.08, l.z) }; M.fora.add(g);
  }

  // ------------------------------------------------------------------ ir e voltar
  /** Chamado por todo salto de lugar: monta a zona na hora se precisar e esconde a outra. */
  garantir(x) { const q = zonaEm(x); if (q) { if (!q.porao) this._monta(q); this.j.desmontar(true); } if (!q) { this.desce = 0; this.ar = 100; } }
  entrar(id) {
    const j = this.j, q = ZONAS[id], e = this.e; if (this.indo || !e.vivo) return; this.indo = true; som(id === 'ceu' ? 'sopro' : 'mergulho'); if (id === 'lago') j.mar.respingo(e.x, e.z, 26, 1.4);
    j.ui.cortina(id === 'ceu' ? '#ffffff' : '#0c4a5c', () => { this.indo = false; j.irPara(q.chega.x, q.chega.z); e.r = q.chega.r; j.cam.yaw = 0; e.invul = j.t + 3; if (id === 'ceu') { e.y = alturaNoAlem(e.x, e.z) < -10 ? AGUA : e.y; const n = j.voo._comeca('plana', { vel: 7 }); n.y = q.chega.y; n.r = q.chega.r; j.cam.y = q.chega.y; som('asas'); } else { this.ar = 100; this.desce = 1; } this.h.hist.achados.includes(`l_${id}`) || j.apos(0.6, () => j.ui.banner(q.nome, q.dito)); });
  }
  /** Sair pela corda do lago. */
  subir() { const j = this.j, q = ZONAS.lago; if (this.indo) return; this.indo = true; som('mergulho'); j.ui.cortina('#c9f6f4', () => { this.indo = false; j.irPara(q.sai.x, q.sai.z); this.e.r = q.sai.r; j.cam.yaw = q.sai.r + PI; som('onda'); }); }
  /** Caiu do ceu: atravessa as nuvens e sai planando em cima do mundo. */
  cair() {
    const j = this.j, e = this.e, c = ZONAS.ceu.porta; if (this.indo) return; this.indo = true; j.voo.largar(); som('sopro'); j.ui.cortina('#ffffff', () => { this.indo = false; if (!e.vivo) return j.irPara(c.x + 9, c.z + 9); j.irPara(c.x + 17, c.z + 13); e.invul = j.t + 3; if (!this.h.alto.asas) return; const n = j.voo._comeca('plana', { vel: 8 }); n.y = 56; n.r = Math.atan2(-c.x, -c.z); j.cam.yaw = n.r + PI; j.cam.y = 56; som('asas'); this._diz('caiu', 'Você atravessou as nuvens! A corrente de ar leva de volta', 'bom', 40); });
  }
  /** O que da para fazer aqui. */
  perto(por) {
    const e = this.e, q = this.zona, l = ZONAS.lago.porta; if (q?.sobe) por(q.sobe, 3.2, 'Subir para o Lago Sereno', () => this.subir()); if (q?.beirada && !this.j.voo.n) por(q.beirada, 2.2, 'Pular de volta para o mundo', () => this.cair()); if (q || this.j.mar.abordo) return;
    por(l, l.raio + 1.2, 'Mergulhar no redemoinho', () => { if (capacete(this.h.hist)) this.entrar('lago'); else { som('erro'); this._diz('capacete', 'A água puxa com força. Sem capacete de mergulho não dá: procure o Seu Nestor, na beira do lago', 'ruim', 3); } }, 2);
  }

  // ------------------------------------------------------------------ cada quadro
  /** Depois que o chao do heroi foi decidido: quem desce no lago afunda devagar. */
  assentar(dt) { if (this.desce > 0) { this.desce = max(0, this.desce - dt / 2.6); const e = this.e; e.pulo = 13 * this.desce ** 1.6; if (!this.desce) { e.pulo = 0; this.j.ef.poeira(e.x, e.z, 10, 0.6, '#cfe0b8'); som('passo'); } } }
  quadro(dt) {
    const j = this.j, e = this.e, q = this.zona, v = j.voo.n; if (!this.portas) this._portas();
    if (!q) { const p = ZONAS.ceu.porta, d = hypot(e.x - p.x, e.z - p.z); this.portas.giro.rotation.y -= dt * 1.4; if (hypot(e.x - 118, e.z - 112) < 60 && random() < dt * 8) { const a = random() * 6.28; j.ef.jato({ x: 118 + sin(a) * 2.4, y: AGUA + 0.1, z: 112 + cos(a) * 2.4, n: 1, cor: '#dffcff', vel: 0.4, sobe: 1.2, vida: 0.8, tam: 0.12, brilho: false }); } if (v && d < p.raio * 1.9 && v.y > 63 && v.modo === 'plana') this.entrar('ceu'); if (e.x < 1000) return; }
    if (!q) return; const c = this.cenas[q.id]; if (!c) return; const t = j.t; if (j._q % 15 === 0) j.mundo.podar(c.matas, e, j.mundo.q.longe * (q.voa ? 2 : 1.1)); if (q.id === 'ceu') this._vidaCeu(c, dt, t); else this._vidaLago(c, dt, t);
    if (q.id === 'ceu' && !v && !this.indo && e.vivo && alturaNoAlem(e.x, e.z) < -10) this.cair();
  }
  get fechada() { const h = this.h.hist; return !!h.feitas.m_lago3 || (h.ativas.m_lago3?.etapa || 0) >= 3; }
  _vidaCeu(c, dt, t) { for (const o of c.gira) o.rotation.z -= dt * 2.1; c.nuvens.rotation.y += dt * 0.0035; for (const p of c.pipas) { p.o.position.set(p.x + sin(t * 0.5 + p.f) * 3.2, p.y + sin(t * 0.8 + p.f * 2) * 1.3, p.z + cos(t * 0.4 + p.f) * 2.6); p.o.rotation.set(-0.3 + sin(t * 1.3 + p.f) * 0.15, sin(t * 0.4 + p.f) * 0.6, sin(t * 0.9 + p.f) * 0.35); } }
  _vidaLago(c, dt, t) {
    const j = this.j, e = this.e, q = c.q, nv = capacete(this.h.hist), r = respiroPerto(e.x, e.z), para = j.emCena || j.palco.ativa || j.ui.aberto || !e.vivo || this.desce > 0; c.teto.material.opacity = 0.3 + sin(t * 0.7) * 0.05; for (const b of c.bolhas) { const s = b.r.raio * (1 + sin(t * 1.4 + b.r.x) * 0.025); b.m.scale.set(s, s * 0.92, s); } if (c.roda && this.fecha) { this.fecha = max(0, this.fecha - dt); c.roda.rotation.y -= dt * 2.6; }
    for (const p of c.peixes) { const a = t * p.v + p.f, d = hypot(p.x - e.x, p.z - e.z) < p.r + 3 ? 1.5 : 1; p.d = (p.d || 1) + (d - (p.d || 1)) * min(1, dt * 2); const x = p.x + cos(a) * p.r * p.d, z = p.z + sin(a) * p.r * p.d; p.o.position.set(x, alturaNoAlem(x, z) + p.y + sin(t + p.f) * 0.4, z); p.o.rotation.y = -a + (p.v > 0 ? 0 : PI); p.o.rotation.z = 0; p.o.children[0] && (p.o.children[0].rotation.y = sin(t * 9 + p.f) * 0.16); }
    if (random() < dt * 1.6) j.ef.jato({ x: e.x, y: e.y + (e.pulo || 0) + 1.5, z: e.z, n: 2, cor: '#e6ffff', vel: 0.3, sobe: 1, vida: 1.8, tam: 0.1, grav: -2.2, alfa: 0.8, espalha: 0.15 }); for (const b of RESPIROS) if (hypot(b.x - e.x, b.z - e.z) < 34 && random() < dt * 5) j.ef.jato({ x: b.x, y: alturaNoAlem(b.x, b.z) + 0.9, z: b.z, n: 1, cor: '#ffffff', vel: 0.4, sobe: 1.4, vida: 2.4, tam: 0.15, grav: -2.4, alfa: 0.75, espalha: 0.4 });
    if (!this.fechada && hypot(e.x - q.x, e.z - q.z + 58) < 46 && random() < dt * 22) j.ef.jato({ x: q.x, y: 3.6, z: q.z - 57.4, n: 2, cor: random() < 0.5 ? '#bff6ff' : '#ffffff', vel: 0.8, sobe: -2.4, vida: 1.3, tam: 0.26, grav: 1.2, alfa: 0.8, espalha: 0.5 });
    if (para) return; const antes = this.ar; this.ar = respirar(this.ar, nv, !!r, dt); if (r && antes < 96 && !(this.somAr > t)) { this.somAr = t + 1.4; som('sopro'); } if (this.ar < 28 && !r) this._diz('ar', 'O ar está acabando! Entre numa bolha de respirar', 'ruim', 9);
    if (this.ar <= 0) { this.dor = (this.dor || 0) + dt; if (this.dor > 0.9) { this.dor = 0; j._perder(j.ficha.vidaMax * AR_LAGO.dano, ''); som('dor'); } } else this.dor = 0;
  }
  /** Bicho vencido no fundo solta uma bolha de ar. */
  venceu() { if (this.zona?.fundo) this.ar = min(100, this.ar + AR_LAGO.premio); }
  barra() { return this.zona?.fundo ? ['Wind', this.ar, this.ar < 28] : null; }
  /** Aro da vez, para a prova de voo. */
  passouAro(a) { const e = this.e; return hypot(a[0] - e.x, a[1] - e.z, a[2] - (e.y + (e.pulo || 0) + 0.9)) < RAIO_ARO; }
  get camera() { return this.zona?.fundo ? { longe: 0.6 } : null; }

  // ------------------------------------------------------------------ o ar de cada lugar, chamado por mundo.atualizar depois da conta de sempre
  ambiente(q, m, noite) {
    if (q.porao) return this.j.porao.ambiente(m);
    const longe = m.q.longe, claro = 1 - noite * 0.55;
    if (q.id === 'ceu') { U.uNevoa.value.set(longe * 0.95, longe * 2.1, 0.3 + noite * 0.1, 0); m.amb.groundColor.set('#dfeaf6').multiplyScalar(0.35 + 0.65 * (1 - noite)); m.amb.intensity *= 1.12; U.uNuvem.value *= 0.5; return; }
    U.uCeuCor.value.copy(LUZ_LAGO.alto).lerp(LUZ_LAGO.noite, noite * 0.55); const horiz = U.uHoriz.value.copy(LUZ_LAGO.horiz).lerp(LUZ_LAGO.noite, noite * 0.55); U.uSolCor.value.copy(LUZ_LAGO.sol).multiplyScalar(claro); U.uAurora.value = 0;
    m.sol.intensity = 1.55 * claro; m.sol.color.copy(LUZ_LAGO.sol); m.solM.set(0.25, 1, 0.3).normalize(); m.amb.intensity = 1.35 * claro + 0.15; m.amb.color.set('#7fd8e2'); m.amb.groundColor.set('#2f7a78'); m.ceu.visible = false; m.cena.background = _fundo.copy(horiz); m.cena.environmentIntensity = 0.3; U.uContorno.value = 0.5; U.uNevoa.value.set(9, 64, 0, 0); U.uNuvem.value = 0.42;
  }
}
