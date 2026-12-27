// O que se ve de cada magia: circulo no chao, raio, onda, redemoinho, fenix, cristais, buraco negro, estrelas.
// So imagem e som. Quem fere e magia.js; os outros jogadores recebem os mesmos dados e veem a mesma coisa.
import * as THREE from 'three';
import { som } from './audio.js';
import { VISUAIS, matSoma } from './efeitos.js';
import { MAGIAS } from './magias.js';
import { semente } from './regras.js';
import { RUNAS } from './runas.js';
import { config } from './save.js';
import { piso as altura } from './terreno.js';

const { sin, cos, PI, min, max, random, hypot, atan2 } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + random() * (b - a), _c = new THREE.Color();
const sobe = (k) => (k >= 1 ? 1 : 1 + 2.6 * (k - 1) ** 3 + 1.6 * (k - 1) ** 2); // passa um pouco do ponto e volta
export const CORES_ESTRELA = ['#ffd24a', '#ff7ab8', '#6fd8ff', '#9dff8a', '#c79bff', '#ff9a4a'];
const chapado = (op = {}) => new THREE.MeshLambertMaterial({ flatShading: true, ...op }), aceso = (cor, f = 1.8, op = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(f), side: THREE.DoubleSide, ...op });

/** A runa como fita de luz em pe, no plano XY, com `t` de altura. */
const fitas = new Map();
function geoFita(id, larg = 0.075) {
  const k = `${id}${larg}`; if (fitas.has(k)) return fitas.get(k); const p = RUNAS[id].map(([x, y]) => [x - 0.5, 0.5 - y]), v = [], tri = (a, b, c) => v.push(a[0], a[1], 0, b[0], b[1], 0, c[0], c[1], 0);
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[i + 1]; for (let j = 0; j < 7; j++) { const g = (j / 7) * PI * 2, q = ((j + 1) / 7) * PI * 2, r = larg / 2; tri(a, [a[0] + cos(g) * r, a[1] + sin(g) * r], [a[0] + cos(q) * r, a[1] + sin(q) * r]); } if (!b) continue; const d = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / d) * larg / 2, ny = ((b[0] - a[0]) / d) * larg / 2; tri([a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] + nx, b[1] + ny]); tri([b[0] + nx, b[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeBoundingSphere(); fitas.set(k, g); return g;
}
export const fitaRuna = (id, tam, forca = 1.7, larg) => { const m = new THREE.Mesh(geoFita(id, larg), aceso(MAGIAS[id].cor, forca, { transparent: true, depthWrite: false })); m.scale.setScalar(tam); m.renderOrder = 3; return m; };

// ------------------------------------------------------------------ formas de faces retas
function malha(faces, cores) { const v = [], c = []; faces.forEach((f, i) => { _c.set(Array.isArray(cores) ? cores[i % cores.length] : cores); for (let k = 1; k < f.length - 1; k++) for (const p of [f[0], f[k], f[k + 1]]) { v.push(...p); c.push(_c.r, _c.g, _c.b); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }
const G = {};
const geo = (n, f) => (G[n] ||= f());
const gEstrela = () => geo('estrela', () => { const p = Array.from({ length: 10 }, (_, i) => { const a = (i * PI) / 5, r = i % 2 ? 0.42 : 1; return [sin(a) * r, cos(a) * r, 0]; }), f = []; for (let i = 0; i < 10; i++) { f.push([[0, 0, 0.34], p[(i + 1) % 10], p[i]], [[0, 0, -0.34], p[i], p[(i + 1) % 10]]); } return malha(f, ['#ffffff', '#cfcfcf', '#f2f2f2', '#dcdcdc']); });
const gCristal = () => geo('cristal', () => { const g = new THREE.CylinderGeometry(0.16, 0.34, 0.78, 5, 1).translate(0, 0.39, 0).toNonIndexed(), p = new THREE.ConeGeometry(0.16, 0.24, 5).translate(0, 0.9, 0).toNonIndexed(), v = [...g.attributes.position.array, ...p.attributes.position.array], o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); o.computeVertexNormals(); return o; });
const gPilar = () => geo('pilar', () => { const g = new THREE.CylinderGeometry(0.36, 0.6, 1, 6, 2).translate(0, 0.5, 0).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.16 * sin(x * 9 + y * 7) * cos(z * 8); p.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals(); return g; });
const gOnda = () => geo('onda', () => { // perfil da crista, repetido em arco
  const P = [[-0.95, 0], [-0.55, 0.5], [-0.12, 0.92], [0.34, 1.08], [0.52, 0.86], [0.2, 0.7], [0.12, 0.3], [0.42, 0]], N = 12, f = [], cor = [], pt = (j, [z, y]) => { const u = (j / N) * 2 - 1, h = 1 - 0.55 * u * u + 0.1 * sin(j * 2.1); return [u * 0.5, y * h, z * h - u * u * 0.9]; }; for (let j = 0; j < N; j++) for (let i = 0; i < P.length - 1; i++) { f.push([pt(j, P[i]), pt(j, P[i + 1]), pt(j + 1, P[i + 1]), pt(j + 1, P[i])]); cor.push(i === 2 || i === 3 ? '#ffffff' : i === 4 ? '#bfeefc' : ['#2f97d0', '#3aaade'][i] || '#6fd6f4'); } return malha(f, cor); });
const gAsa = (s) => geo(`asa${s}`, () => malha([[[0, 0, 0.25], [s * 0.9, 0.18, 0.1], [s * 0.7, 0.02, -0.45], [0, 0, -0.35]], [[s * 0.9, 0.18, 0.1], [s * 1.7, 0.1, -0.5], [s * 1.2, 0, -0.6], [s * 0.7, 0.02, -0.45]], [[s * 0.7, 0.02, -0.45], [s * 1.2, 0, -0.6], [s * 0.8, 0, -1]], [[0, 0, -0.35], [s * 0.7, 0.02, -0.45], [s * 0.35, 0, -0.95]]], ['#ffd45a', '#ff8a3c', '#ff5a2a', '#ffb03c']));
const gCorpo = () => geo('fenix', () => { const n = [0, 0.05, 1], a = [0.2, 0, 0.2], b = [-0.2, 0, 0.2], c = [0, 0.24, 0.1], d = [0, -0.16, 0.1], r = [0, 0.04, -0.5]; return malha([[n, a, c], [n, c, b], [n, b, d], [n, d, a], [r, c, a], [r, b, c], [r, d, b], [r, a, d], [[0, 0.3, 0.62], [0.05, 0.14, 0.7], [0, 0.42, 0.32]], [r, [0.14, 0.04, -0.6], [0.34, 0.12, -1.7], [0.06, 0.02, -0.9]], [r, [-0.06, 0.02, -0.9], [-0.34, 0.12, -1.7], [-0.14, 0.04, -0.6]], [r, [0.08, 0.05, -0.9], [0, 0.2, -2.1], [-0.08, 0.05, -0.9]]], ['#ffe08a', '#ffd45a', '#ffb03c', '#ff9a3c', '#ffc34a', '#ffb03c', '#ff7a2c', '#ff8a3c', '#fff0b0', '#ff5a2a', '#ff5a2a', '#ff3c2a']); });

VISUAIS.fenix = {
  cria(g, cor, tam = 1) { const m = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.7, 1.5, 1.3), side: THREE.DoubleSide }), e = new THREE.Mesh(gAsa(1), m), d = new THREE.Mesh(gAsa(-1), m); g.add(new THREE.Mesh(gCorpo(), m), e, d); g.scale.setScalar(1.15 * tam); Object.assign(g.userData, { mat: m, asas: [e, d], t: 0 }); },
  anima(o, dt, ef) { const u = o.userData, p = o.position, k = sin((u.t += dt) * 13) * 0.75 + 0.15; u.asas[0].rotation.z = k; u.asas[1].rotation.z = -k; ef.jato({ x: p.x, y: p.y, z: p.z, n: 4, cor: random() < 0.4 ? '#ffe08a' : '#ff7a2c', vel: 1.1, vida: 0.55, tam: 0.34, grav: -2.4, espalha: 0.35 }); if ((u.passo = (u.passo || 0) - dt) < 0) { u.passo = 0.07; const y = altura(p.x, p.z); ef.jato({ x: p.x, y: y + 0.12, z: p.z, n: 3, cor: '#ff8a3c', vel: 0.5, sobe: 2, vida: 1.1, tam: 0.36, grav: -2.2, espalha: 0.35 }); ef.piscar(p.x, p.y, p.z, '#ff9a4a', 22); } },
};

export class Feiticos {
  constructor(jogo) { this.j = jogo; this.ef = jogo.ef; }
  _p(o, dur, passo, fim) { return this.ef._por3d(o, dur, passo, fim); }
  _perto(d, r = 45) { return hypot(d.x - this.j.eu.x, d.z - this.j.eu.z) < r; }
  _treme(d, f) { const g = hypot(d.x - this.j.eu.x, d.z - this.j.eu.z); if (g < 26) this.ef.tremer(f * (1 - g / 32)); }
  /** Uma piscada so na tela, fraca, e nenhuma para quem desligou o tremor. */
  ceu(tipo) { if (!config.tremor) return; let c = document.getElementById('clarao'); if (!c) { c = document.createElement('div'); c.id = 'clarao'; document.getElementById('hud').before(c); } c.className = ''; void c.offsetWidth; c.className = tipo; }

  /** Circulo no chao e runa girando em cima de quem conjura. `o` pode andar. */
  circulo(o, id, dur = 0.9, tam = 1.7) {
    const M = MAGIAS[id], c = new THREE.Mesh(geo('chao', () => new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2)), matSoma('void main(){ vec2 p = u * 2. - 1.; float d = length(p), a = atan(p.y, p.x) + k * 5.; float l = smoothstep(.03, 0., abs(d - .94)) + smoothstep(.02, 0., abs(d - .8)) + smoothstep(.02, 0., abs(d - .46)) * .8; l += step(.8, d) * step(d, .94) * step(.62, fract(a * 2.864)) * .8; l += step(.46, d) * step(d, .8) * smoothstep(.06, 0., abs(fract(a * .4775 - k * 2.) - .5) * d) * .9; gl_FragColor = vec4(cor * l * smoothstep(0., .18, k) * smoothstep(1., .7, k) * 1.8, 1.); }')), f = fitaRuna(id, 0.85); c.material.uniforms.cor.value.set(M.cor); c.renderOrder = 3; const g = new THREE.Group(); g.add(c, f);
    this._p(g, dur, (k) => { const y = o.y ?? altura(o.x, o.z); g.position.set(o.x, y, o.z); c.position.y = 0.14; c.scale.setScalar(tam * min(1, 0.35 + k * 4)); c.material.uniforms.k.value = k; f.position.y = (o.alto || 1.7) + 0.75 + k * 0.4; f.rotation.y = k * 7; f.scale.setScalar(0.85 * sobe(min(1, k * 5))); f.material.opacity = min(1, (1 - k) * 3); }, () => { c.material.dispose(); f.material.dispose(); });
    this.ef.jato({ x: o.x, y: (o.y ?? altura(o.x, o.z)) + 0.3, z: o.z, n: 16, cor: M.claro, vel: 1.6, sobe: 2, vida: 0.8, tam: 0.13, grav: -1.5, espalha: 0.7 }); this.ef.piscar(o.x, (o.y ?? 0) + 1, o.z, M.cor, 30);
  }
  /** Mostra uma magia. `d.m` diz qual; o resto sao numeros. Devolve o que se mexe sozinho (o redemoinho). */
  ver(d, dono) { return this[`_${d.m}`]?.(d, dono); }

  // ---------------------------------------------------------------- raio
  _fio(p, larg, cor, forca, dur) { const v = []; for (let i = 0; i < p.length - 1; i++) for (const [ox, oz] of [[1, 0], [0, 1]]) { const w = larg * (1 - (i / p.length) * 0.45), a = p[i], b = p[i + 1]; const q = [a.x - ox * w, a.y, a.z - oz * w, a.x + ox * w, a.y, a.z + oz * w, b.x - ox * w, b.y, b.z - oz * w, b.x + ox * w, b.y, b.z + oz * w]; v.push(...q.slice(0, 9), ...q.slice(6, 9), ...q.slice(3, 6), ...q.slice(9, 12)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const m = new THREE.Mesh(g, aceso(cor, forca, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.frustumCulled = false; this._p(m, dur, (k) => { m.material.opacity = 1 - k * k; }, () => g.dispose()); }
  relampago(a, b, cor, larg = 0.13, galhos = 3) {
    const N = 11, d = a.distanceTo(b), p = Array.from({ length: N + 1 }, (_, i) => { const q = a.clone().lerp(b, i / N), j = i && i < N ? d * 0.045 : 0; return q.add(V(rnd(-j, j), 0, rnd(-j, j))); }); this._fio(p, larg, '#ffffff', 2.4, 0.16); this._fio(p, larg * 2.6, cor, 1, 0.22);
    for (let g = 0; g < galhos; g++) { const i = 2 + Math.floor(random() * (N - 4)), q = [p[i].clone()], v = V(rnd(-1, 1), rnd(-1.3, -0.5), rnd(-1, 1)).multiplyScalar(d * 0.07); for (let k = 0; k < 4; k++) q.push(q[k].clone().add(v).add(V(rnd(-0.5, 0.5), 0, rnd(-0.5, 0.5)))); this._fio(q, larg * 0.5, cor, 1.6, 0.16); }
  }
  _raio(d) {
    const M = MAGIAS.raio, y = altura(d.x, d.z), chao = V(d.x, y, d.z), topo = () => V(d.x + rnd(-5, 5), y + 25, d.z + rnd(-5, 5)); if (this._perto(d, 34)) this.ceu('raio');
    for (const [t, l, g] of [[0, 0.07, 1], [0.1, 0.2, 5], [0.19, 0.12, 3]]) this.j.apos(t, () => { this.relampago(topo(), chao, M.cor, l * (d.f || 1), g); this.ef.piscar(d.x, y + 1, d.z, '#d9ccff', l > 0.15 ? 150 : 50); if (l > 0.15) { som('raio', hypot(d.x - this.j.eu.x, d.z - this.j.eu.z)); this._treme(d, 0.45); this.ef.anel(d.x, d.z, d.r || 3.2, M.cor, 0.5); this.ef.jato({ x: d.x, y: y + 0.4, z: d.z, n: 30, cor: '#e9e0ff', vel: 7, vida: 0.5, tam: 0.14, grav: 9 }); this.ef.poeira(d.x, d.z, 8, 0.7, '#6b6478'); this.ef.mancha?.(d.x, d.z, '#2c2438', 2.2); } });
  }
  // ---------------------------------------------------------------- vento
  _vento(d) {
    const M = MAGIAS.vento, g = new THREE.Group(), aneis = [], y0 = altura(d.x, d.z), s = { x: d.x, z: d.z, fim: false }; for (let i = 0; i < 8; i++) { const r = 0.45 + i * 0.27 + (i > 5 ? 0.25 : 0), m = new THREE.Mesh(geo(`anel${i}`, () => new THREE.TorusGeometry(r, 0.1 + i * 0.028, 4, 11, PI * 1.72).rotateX(PI / 2)), new THREE.MeshBasicMaterial({ color: new THREE.Color(i % 2 ? M.claro : M.cor).multiplyScalar(1.05), transparent: true, opacity: 0.62 - i * 0.03, depthWrite: false })); m.position.y = 0.25 + i * 0.52; aneis.push(m); g.add(m); }
    let t = 0, folha = 0; som('esquiva', hypot(d.x - this.j.eu.x, d.z - this.j.eu.z)); this._p(g, d.t, (k, dt) => {
      t += dt; const a = this.j.magia.perseguido(s, 15); if (a) { const m = hypot(a.x - s.x, a.z - s.z); if (m > 0.6) { s.x += ((a.x - s.x) / m) * 4.2 * dt; s.z += ((a.z - s.z) / m) * 4.2 * dt; } } else { s.x += sin(d.a) * 2.4 * dt; s.z += cos(d.a) * 2.4 * dt; } const y = altura(s.x, s.z), e = min(1, k * 7, (1 - k) * 6); g.position.set(s.x, y, s.z); g.scale.set(e * (d.f || 1), e, e * (d.f || 1)); aneis.forEach((m, i) => { m.rotation.y = -t * (13 - i * 0.7); m.position.x = sin(t * 3.4 + i * 0.55) * 0.07 * i; m.position.z = cos(t * 2.9 + i * 0.55) * 0.07 * i; });
      if ((folha -= dt) < 0) { folha = 0.045; const q = random() * 6.28, r = rnd(0.6, 2.6), h = rnd(0.1, 3.8); _c.set(['#7fbf5a', '#d79a4c', '#c9b28a', M.claro][Math.floor(random() * 4)]); this.ef.solida.por({ x: s.x + cos(q) * r, y: y + h, z: s.z + sin(q) * r, vx: -sin(q) * 7, vy: rnd(1, 3), vz: cos(q) * 7, r: _c.r, g: _c.g, b: _c.b, vida: 0.7, tam: rnd(0.1, 0.2), grav: 0, freio: 1.5, cresce: 0 }); if (random() < 0.4) this.ef.poeira(s.x, s.z, 2, 0.6); }
    }, () => { s.fim = true; for (const m of aneis) m.material.dispose(); }); s.y0 = y0; return s;
  }
  // ---------------------------------------------------------------- agua
  _agua(d) {
    const M = MAGIAS.agua, m = new THREE.Mesh(gOnda(), chapado({ vertexColors: true, emissive: '#1c5c7c', emissiveIntensity: 0.5, side: THREE.DoubleSide })), f = d.f || 1; som('agua', hypot(d.x - this.j.eu.x, d.z - this.j.eu.z)); m.rotation.y = d.a; let gota = 0;
    this._p(m, d.t, (k, dt) => { const p = d.v * k * d.t + 0.8, x = d.x + sin(d.a) * p, z = d.z + cos(d.a) * p, e = min(1, k * 5) * min(1, (1 - k) * 3.2); m.position.set(x, altura(x, z) - 0.15, z); m.scale.set(d.l * (0.5 + 0.5 * min(1, k * 2.4)), 2.3 * f * e + 0.05, 2.3 * f * (0.5 + e * 0.5)); if ((gota -= dt) < 0) { gota = 0.035; const u = rnd(-0.5, 0.5) * d.l, gx = x + cos(d.a) * u, gz = z - sin(d.a) * u; this.ef.jato({ x: gx, y: altura(gx, gz) + 1.9 * e * f, z: gz, n: 3, cor: '#e9fbff', vel: 1.8, sobe: 1.6, vida: 0.7, tam: 0.18, grav: 9, brilho: false, dx: sin(d.a) * 4, dz: cos(d.a) * 4, alfa: 0.85 }); this.ef.jato({ x: gx, y: altura(gx, gz) + 0.2, z: gz, n: 1, cor: M.cor, vel: 1, vida: 0.8, tam: 0.6, grav: 0, brilho: false, alfa: 0.4, cresce: 1 }); } });
  }
  // ---------------------------------------------------------------- gelo
  /** Onde cada cristal nasce: o mesmo leque para quem lanca e para quem assiste. */
  leque(d) { const r = semente(d.s || 1), l = []; for (let k = 0; k < 7; k++) { const dist = 2 + k * 1.75, n = 1 + Math.floor(k * 0.72); for (let i = 0; i < n; i++) { const a = d.a + (n > 1 ? (i / (n - 1) - 0.5) * d.ab : 0) + (r() - 0.5) * 0.14, q = dist + (r() - 0.5) * 0.7; l.push({ x: d.x + sin(a) * q, z: d.z + cos(a) * q, t: k * 0.055 + r() * 0.03, h: (1 + r() * 0.7) * (1 + k * 0.14), g: r() * 6, i: (r() - 0.5) * 0.5 }); } } return l; }
  _gelo(d) {
    const M = MAGIAS.gelo, l = this.leque(d), mat = chapado({ color: M.cor, emissive: '#2f8fc4', emissiveIntensity: 0.55 }), claro = chapado({ color: '#e2f6ff', emissive: '#5fb4dc', emissiveIntensity: 0.45 }), g = new THREE.Group(), T = 2.3, longe = hypot(d.x - this.j.eu.x, d.z - this.j.eu.z); som('gelo', longe);
    const ms = l.map((c, i) => { const m = new THREE.Mesh(gCristal(), i % 3 ? mat : claro), n = new THREE.Mesh(gCristal(), i % 2 ? claro : mat); m.position.set(c.x, altura(c.x, c.z) - 0.1, c.z); m.rotation.set(c.i, c.g, -c.i); n.position.set(0.32, 0, 0.12); n.rotation.z = -0.5; n.scale.setScalar(0.55); m.add(n); m.visible = false; g.add(m); return m; }), nasceu = new Set();
    this._p(g, T, (k) => { const t = k * T; l.forEach((c, i) => { const q = (t - c.t) / 0.16, s = t > T - 0.25 ? max(0, (T - t) / 0.25) : 1; if (q < 0) return; const m = ms[i]; m.visible = s > 0.02; const e = sobe(min(1, q)) * c.h * (d.f || 1); m.scale.set(e * 0.95 * s, e * 1.25 * s, e * 0.95 * s); if (!nasceu.has(i)) { nasceu.add(i); this.ef.jato({ x: c.x, y: m.position.y + 0.4, z: c.z, n: 4, cor: '#dff6ff', vel: 2.6, vida: 0.5, tam: 0.16, grav: 7 }); } }); }, () => { mat.dispose(); claro.dispose(); for (const c of l) this.ef.jato({ x: c.x, y: altura(c.x, c.z) + 0.7, z: c.z, n: 4, cor: '#e9faff', vel: 3, vida: 0.5, tam: 0.14, grav: 10, brilho: false }); som('gelo', longe); });
    this.ef.piscar(d.x + sin(d.a) * 5, altura(d.x, d.z) + 1, d.z + cos(d.a) * 5, M.cor, 45);
  }
  // ---------------------------------------------------------------- terra
  _terra(d) {
    const N = 11, mat = chapado({ color: '#a89c8c' }), mat2 = chapado({ color: '#8a7f72' }), topo = chapado({ color: '#5fae5c' }), g = new THREE.Group(), T = 2.1, r = d.r * 0.58; const ms = Array.from({ length: N }, (_, i) => { const a = (i / N) * PI * 2 + 0.2, m = new THREE.Mesh(gPilar(), i % 2 ? mat : mat2), x = d.x + sin(a) * r, z = d.z + cos(a) * r, c = new THREE.Mesh(gPilar(), topo); c.scale.set(1.04, 0.09, 1.04); c.position.y = 0.96; m.add(c); m.position.set(x, altura(x, z) - 0.2, z); m.rotation.set(cos(a) * 0.22, i * 1.7, -sin(a) * 0.22); g.add(m); return { m, t: i * 0.022, h: 1.5 + 0.7 * sin(i * 2.4) ** 2 }; });
    som('impacto', hypot(d.x - this.j.eu.x, d.z - this.j.eu.z)); this._treme(d, 0.5); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; this.ef.poeira(d.x + sin(a) * r, d.z + cos(a) * r, 4, 0.75); } this.ef.anel(d.x, d.z, d.r, '#ffcf8a', 0.5); this.ef.jato({ x: d.x, y: altura(d.x, d.z) + 0.3, z: d.z, n: 26, cor: '#8a7a62', vel: 6, sobe: 1.6, vida: 0.9, tam: 0.2, grav: 14, brilho: false, espalha: r * 0.6 });
    this._p(g, T, (k) => { const t = k * T; for (const o of ms) { const q = max(0, (t - o.t) / 0.17), s = t > T - 0.35 ? max(0, (T - t) / 0.35) : 1; o.m.visible = q > 0; const e = d.f || 1; o.m.scale.set(0.95 * e, max(0.01, sobe(min(1, q)) * o.h * s * e), 0.95 * e); } }, () => { mat.dispose(); mat2.dispose(); topo.dispose(); });
  }
  // ---------------------------------------------------------------- vazio
  _vazio(d) {
    const M = MAGIAS.vazio, y = altura(d.x, d.z) + 1.5, g = new THREE.Group(), b = new THREE.Mesh(geo('bola', () => new THREE.IcosahedronGeometry(1, 2)), new THREE.MeshBasicMaterial({ color: '#08030f' })), disco = (raio, inc) => { const m = new THREE.Mesh(geo('chao', () => new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2)), matSoma('void main(){ vec2 p = u * 2. - 1.; float d = length(p), a = atan(p.y, p.x); float b = smoothstep(.34, .5, d) * smoothstep(1., .55, d); float s = .55 + .45 * sin(a * 3. + d * 14. - k * 90.); gl_FragColor = vec4(mix(vec3(1.4, 1.1, 1.6), cor, smoothstep(.4, .8, d)) * b * s * 1.9 * smoothstep(0., .1, k), 1.); }')); m.material.uniforms.cor.value.set(M.cor); m.scale.setScalar(raio); m.rotation.set(inc, 0, inc * 0.6); m.renderOrder = 4; return m; }, a1 = disco(2.7, 0.35), a2 = disco(2, -1.1);
    g.add(b, a1, a2); g.position.set(d.x, y, d.z); som('portal', hypot(d.x - this.j.eu.x, d.z - this.j.eu.z)); if (this._perto(d, 24)) this.ceu('vazio'); let t = 0, f = d.f || 1;
    this._p(g, d.t, (k, dt) => { t += dt; const e = (k < 0.88 ? sobe(min(1, k * 5)) * (0.8 + k * 0.35) : (1 - k) / 0.12 + 0.02) * f; g.scale.setScalar(e); b.rotation.y = t * 2; a1.material.uniforms.k.value = a2.material.uniforms.k.value = k; a1.rotation.y = -t * 3; for (let i = 0; i < 2; i++) { const a = random() * 6.28, r = rnd(3, d.r), h = rnd(-1.2, 1.6), v = r * 1.9; _c.set(random() < 0.5 ? M.cor : M.claro); this.ef.luz.por({ x: d.x + cos(a) * r, y: y + h, z: d.z + sin(a) * r, vx: -cos(a) * v - sin(a) * 3, vy: -h * 1.9, vz: -sin(a) * v + cos(a) * 3, r: _c.r, g: _c.g, b: _c.b, vida: 0.5, tam: 0.18, grav: 0, freio: 0, cresce: -0.4 }); } this.ef.piscar(d.x, y, d.z, M.cor, 20); },
      () => { b.material.dispose(); a1.material.dispose(); a2.material.dispose(); this.ef.explosao(d.x, y, d.z, d.r * 0.8, M.cor); this.ef.jato({ x: d.x, y, z: d.z, n: 44, cor: M.claro, vel: 11, vida: 0.7, tam: 0.2, grav: 2, freio: 1.5 }); this.ef.anel(d.x, d.z, d.r * 1.3, '#ffffff', 0.45); som('critico'); som('impacto', hypot(d.x - this.j.eu.x, d.z - this.j.eu.z)); this._treme(d, 0.7); });
  }
  // ---------------------------------------------------------------- estrelas
  _estrela(d) {
    if (this._perto(d, 30)) this.ceu('estrelas'); const n = d.p.length / 3; for (let i = 0; i < n; i++) { const [x, z, t] = d.p.slice(i * 3, i * 3 + 3), grande = i === n - 1, cor = grande ? '#ffd24a' : CORES_ESTRELA[i % CORES_ESTRELA.length], tam = (grande ? 1.5 : 0.42 + (i % 3) * 0.1) * (d.f || 1); this.j.apos(max(0, t - 0.62), () => {
      const m = new THREE.Mesh(gEstrela(), new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(cor).multiplyScalar(1.9) })), y = altura(x, z); m.scale.setScalar(tam);
      this._p(m, 0.62, (k, dt) => { const q = 1 - k; m.position.set(x - q * 9, y + 0.4 + q * 21, z - q * 5); m.rotation.x += dt * 7; m.rotation.z += dt * 9; this.ef.jato({ x: m.position.x, y: m.position.y, z: m.position.z, n: grande ? 4 : 2, cor, vel: 0.5, vida: 0.55, tam: 0.24 * (grande ? 2.4 : 1), grav: 0, espalha: tam * 0.4 }); }, () => { this.ef.anel(x, z, grande ? 5 : 2.4, cor, 0.45); this.ef.jato({ x, y: y + 0.4, z, n: grande ? 46 : 14, cor, vel: grande ? 9 : 4.6, vida: 0.7, tam: 0.18, grav: 8 }); this.ef.jato({ x, y: y + 0.4, z, n: grande ? 20 : 5, cor: '#ffffff', vel: grande ? 6 : 3, vida: 0.5, tam: 0.12, grav: 6 }); this.ef.piscar(x, y + 1, z, cor, grande ? 110 : 34); som(grande ? 'impacto' : 'acerto', hypot(x - this.j.eu.x, z - this.j.eu.z)); if (grande) this._treme({ x, z }, 0.6); });
    }); }
  }
  // ---------------------------------------------------------------- aprender
  /** A runa sai da pedra, sobe girando e entra em quem copiou o desenho. */
  aprende(p, id, eu) {
    const M = MAGIAS[id], f = fitaRuna(id, 1, 2.2), y = altura(p.x, p.z), a = V(p.x + sin(p.r) * 0.6, y + 1.5, p.z + cos(p.r) * 0.6); let t = 0; this.ef.pilar(p.x, p.z, 1.5, M.cor, 2.2); this.ef.anel(p.x, p.z, 5, M.cor, 0.9);
    this._p(f, 1.9, (k, dt) => { t += dt; const q = k < 0.55 ? 0 : (k - 0.55) / 0.45, s = q * q; f.position.set(a.x + (eu.x - a.x) * s, a.y + min(1, k * 2.2) * 1.5 * (1 - s) + (eu.y + 1 - a.y) * s, a.z + (eu.z - a.z) * s); f.rotation.y = p.r + t * t * 5; f.scale.setScalar((1 + min(1, k * 2.2) * 0.7) * (1 - s * 0.85)); this.ef.jato({ x: f.position.x, y: f.position.y, z: f.position.z, n: 3, cor: M.claro, vel: 0.9, vida: 0.7, tam: 0.14, grav: -0.5, espalha: 0.5 }); this.ef.piscar(f.position.x, f.position.y, f.position.z, M.cor, 26); }, () => { this.ef.pilar(eu.x, eu.z, 1.1, M.cor, 1); this.ef.anel(eu.x, eu.z, 3.4, M.claro, 0.6); this.ef.jato({ x: eu.x, y: eu.y + 1, z: eu.z, n: 40, cor: M.cor, vel: 4.6, vida: 0.9, tam: 0.18, grav: 2 }); this.ef.piscar(eu.x, eu.y + 1, eu.z, M.cor, 90); });
  }
}
