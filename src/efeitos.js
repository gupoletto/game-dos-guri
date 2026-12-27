// Tudo que pisca, espirra ou explode: sangue, faiscas, rastros de lamina, ondas, avisos no chao e projeteis.
import * as THREE from 'three';
import { criarObjeto, matFosco, matLuz } from './modelos.js';
import { Placas, Rastro, passarTempo, vestir } from './brilhos.js';
import { CORES_TIRO } from './dados.js';
import { ENCANTOS, encValido } from './encantos.js';
import { AGUA, piso as altura, dentroDeCasa } from './terreno.js';

const _c = new THREE.Color(), _v = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), CIMA = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = new THREE.Vector3();
const rnd = (a, b) => a + Math.random() * (b - a);

class Nuvem {   // particulas: brilho soma luz; solida e gota, poeira, folha
  constructor(cena, max, brilho) {
    Object.assign(this, { max, n: 0, lista: Array.from({ length: max }, () => ({ viva: 0 })) });
    const g = (this.g = new THREE.BufferGeometry());
    for (const [k, t] of [['position', 3], ['cor', 3], ['dado', 2]]) { const a = new THREE.BufferAttribute(new Float32Array(max * t), t); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    this.u = { escala: { value: 600 } };
    this.p = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: brilho ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: this.u,
      vertexShader: 'attribute vec3 cor; attribute vec2 dado; uniform float escala; varying vec4 c; void main(){ c = vec4(cor, dado.y); vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = dado.x * escala / max(.4, -p.z); }',
      fragmentShader: brilho ? 'varying vec4 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(1. - d, 0.), 1.7); gl_FragColor = vec4(c.rgb * a * c.a * 2.4, 1.);\n#include <colorspace_fragment>\n}' : 'varying vec4 c; void main(){ vec2 q = gl_PointCoord - .5; float d = length(q) * 2.; if (d > 1.) discard; float luz = .75 + .5 * (-.5 * q.x - q.y); gl_FragColor = vec4(c.rgb * luz, c.a * smoothstep(1., .75, d));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
    }));
    this.p.frustumCulled = false; this.p.renderOrder = 4; cena.add(this.p);
  }
  por(d) { const p = this.lista[(this.n = (this.n + 1) % this.max)]; Object.assign(p, { grav: 9, freio: 0, cresce: 0, alfa: 1, chao: null, ...d }); p.viva = p.vida; return p; }
  atualizar(dt, escala) {
    this.u.escala.value = escala; const { position: P, cor: C, dado: D } = this.g.attributes; let n = 0;
    for (const p of this.lista) {
      if (p.viva <= 0) continue; p.viva -= dt; if (p.viva <= 0) continue;
      p.vy -= p.grav * dt; const f = Math.max(0, 1 - p.freio * dt); p.vx *= f; p.vy *= f; p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.chao && p.y < altura(p.x, p.z) + 0.03) { p.chao(p); p.viva = 0; continue; }
      const k = p.viva / p.vida; P.setXYZ(n, p.x, p.y, p.z); C.setXYZ(n, p.r, p.g, p.b); D.setXY(n, p.tam * (1 + p.cresce * (1 - k)), p.alfa * Math.min(1, k * 2.2)); n++;
    }
    this.g.setDrawRange(0, n); this.p.visible = n > 0;
    if (n) for (const a of [P, C, D]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }
  }
}
function texturaRespingo() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff';
  const bola = (x, y, r) => { g.beginPath(); for (let i = 0; i <= 14; i++) { const a = (i / 14) * 6.283, q = r * rnd(0.82, 1.14); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  bola(128, 128, 48); for (let i = 0; i < 9; i++) { const a = i * 0.7 + rnd(-0.2, 0.2), d = rnd(40, 62); bola(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, rnd(10, 22)); }
  for (let i = 0; i < 26; i++) { const a = rnd(0, 6.283), d = rnd(66, 116); bola(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, rnd(1.5, 8) * (1.3 - d / 150)); }
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;
}
export const matSoma = (frag, u) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, cor: { value: new THREE.Color() }, ...u }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 u; uniform float k; uniform vec3 cor; ${frag}\n` });
const NIVEL_SANGUE = { muito: 1, pouco: 0.35, desligado: 0 };

/** Projeteis com corpo proprio: { cria(grupo, cor, tam), anima(objeto, dt, efeitos) }. Quem desenha a magia registra aqui. */
export const VISUAIS = Object.create(null); // sem heranca: o nome do visual pode vir de outro jogador
export class Efeitos {
  constructor(cena) {
    this.cena = cena; this.vivos = []; this.rastros = new Map(); this.placas = new Placas(cena); this.sangueQt = 1; this.tremor = 0; this.escala = 600;
    this.luz = new Nuvem(cena, 900, true); this.solida = new Nuvem(cena, 900, false);
    const N = (this.maxManchas = 170);
    this.manchas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ alphaMap: texturaRespingo(), transparent: true, depthWrite: false, roughness: 0.28, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), N);
    this.manchas.frustumCulled = false; this.manchas.count = N; this.manchas.receiveShadow = true; this.manchas.renderOrder = 1; this.dadosManchas = Array.from({ length: N }, () => ({ t: 0 })); _m.makeScale(0, 0, 0); for (let i = 0; i < N; i++) { this.manchas.setMatrixAt(i, _m); this.manchas.setColorAt(i, _c.set('#fff')); } this.iMancha = 0; cena.add(this.manchas);
    this.clarao = new THREE.PointLight('#fff', 0, 14, 1.8); cena.add(this.clarao); this.fClarao = 0;
  }
  opcaoSangue(o) { this.sangueQt = NIVEL_SANGUE[o] ?? 1; }

  jato({ x, y, z, n = 10, cor = '#fff', vel = 3, sobe = 1, espalha = 0.2, vida = 0.6, tam = 0.12, grav = 6, freio = 1, brilho = true, dx = 0, dz = 0, cresce = -0.6, alfa = 1, chao = null }) {
    _c.set(cor); const nuvem = brilho ? this.luz : this.solida;
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), h = rnd(-0.35, 1), r = Math.sqrt(Math.max(0, 1 - h * h)) * vel * rnd(0.4, 1), f = rnd(0.75, 1.15); nuvem.por({ x: x + rnd(-espalha, espalha), y: y + rnd(-espalha, espalha), z: z + rnd(-espalha, espalha), vx: Math.cos(a) * r + dx * rnd(0.5, 1.2), vy: h * vel * sobe, vz: Math.sin(a) * r + dz * rnd(0.5, 1.2), r: _c.r * f, g: _c.g * f, b: _c.b * f, vida: vida * rnd(0.6, 1.2), tam: tam * rnd(0.6, 1.4), grav, freio, cresce, alfa, chao }); }
  }
  /** Respingo na direcao do golpe; as gotas que caem deixam mancha no chao. */
  sangue(x, y, z, cor, dx, dz, forca = 1) {
    const q = this.sangueQt; if (!q) return this.jato({ x, y, z, n: 5, cor: '#fff3d0', vel: 3, vida: 0.25, tam: 0.12, grav: 0 });
    const gota = (p) => { if (Math.random() < 0.3 * q) this.mancha(p.x, p.z, cor, rnd(0.12, 0.34)); }, esc = `#${_c.set(cor).multiplyScalar(0.62).getHexString()}`;
    this.jato({ x, y, z, n: Math.round(11 * forca * q) + 2, cor, vel: 2.6 + forca, sobe: 1.5, vida: 1.1, tam: 0.085, grav: 13, freio: 0.2, brilho: false, dx: dx * (2.6 + forca), dz: dz * (2.6 + forca), cresce: 0, chao: gota });
    this.jato({ x, y, z, n: Math.round(4 * forca * q) + 1, cor: esc, vel: 1.1, vida: 0.32, tam: 0.38, grav: 1, brilho: false, dx: dx * 1.6, dz: dz * 1.6, cresce: 0.9, alfa: 0.5 });
  }
  morte(x, y, z, cor, tam = 1) {
    const q = this.sangueQt; this.jato({ x, y, z, n: Math.round(8 + 26 * q * Math.min(2, tam)), cor: q ? cor : '#e8e0cf', vel: 3.4 + tam, sobe: 1.7, vida: 1.3, tam: 0.12 * Math.min(1.8, 0.7 + tam * 0.4), grav: 12, freio: 0.2, brilho: false, cresce: 0, espalha: 0.35 * tam, chao: q ? (p) => { if (Math.random() < 0.35 * q) this.mancha(p.x, p.z, cor, rnd(0.2, 0.5) * Math.min(2, tam)); } : null });
    if (q) this.mancha(x, z, cor, 1.3 * tam * (0.5 + q * 0.5));
  }
  mancha(x, z, cor, tam) {
    if (dentroDeCasa(x)) return; const y = altura(x, z); if (y < AGUA + 0.05) return;
    const i = (this.iMancha = (this.iMancha + 1) % this.maxManchas); _a.set(altura(x - 0.4, z) - altura(x + 0.4, z), 0.8, altura(x, z - 0.4) - altura(x, z + 0.4)).normalize();
    this.dadosManchas[i] = { t: 26, x, y: y + 0.025 + (i % 20) * 0.0012, z, tam, q: new THREE.Quaternion().setFromUnitVectors(CIMA, _a).multiply(_q2.setFromAxisAngle(CIMA, rnd(0, 6.283))) };
    this.manchas.setColorAt(i, _c.set(cor).multiplyScalar(rnd(0.55, 0.8))); this.manchas.instanceColor.needsUpdate = true; this._por(i, 1);
  }
  _por(i, k) { const d = this.dadosManchas[i]; _v.set(d.x, d.y, d.z); _s.setScalar(d.tam * k); this.manchas.setMatrixAt(i, _m.compose(_v, d.q || _q.identity(), _s)); this.manchas.instanceMatrix.needsUpdate = true; }

  _por3d(o, dur, passo, fim) { this.cena.add(o); const e = { o, t: 0, dur, passo, fim }; this.vivos.push(e); return e; }
  piscar(x, y, z, cor, forca = 40) { this.clarao.position.set(x, y + 0.6, z); this.clarao.color.set(cor); this.fClarao = Math.max(this.fClarao, forca); }
  tremer(f) { this.tremor = Math.min(1.2, this.tremor + f); }

  anel(x, z, raio, cor = '#fff', dur = 0.5, y = altura(x, z)) {
    const m = new THREE.Mesh(GEO.anel, matSoma('void main(){ float a = smoothstep(0., .75, u.x) * smoothstep(1., .86, u.x); gl_FragColor = vec4(cor * a * (1. - k) * 2.2, 1.); }')); m.material.uniforms.cor.value.set(cor); m.position.set(x, y + 0.36, z); m.renderOrder = 3;
    this._por3d(m, dur, (k) => { m.scale.setScalar(raio * (1 - (1 - k) ** 2.4) + 0.05); m.material.uniforms.k.value = k; });
  }
  /** Meia-lua luminosa do corte. */
  corte(x, y, z, ang, raio, arco, cor, inclina = 0) {
    const g = new THREE.RingGeometry(0.42, 1, 28, 1, Math.PI / 2 - (arco * Math.PI) / 360, (arco * Math.PI) / 180), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), r = Math.hypot(px, py); uv.setXY(i, (r - 0.42) / 0.58, (i % 29) / 28); p.setXYZ(i, px, 0, py); }
    const m = new THREE.Mesh(g, matSoma('void main(){ float f = smoothstep(k * 1.5 - .5, k * 1.5, 1. - u.y); float a = pow(u.x, 2.2) * smoothstep(1., .92, u.x) * f * smoothstep(0., .12, u.y); gl_FragColor = vec4(cor * a * (1. - k * .7) * 2.6, 1.); }')); m.material.uniforms.cor.value.set(cor); m.position.set(x, y, z); m.rotation.set(0, ang, inclina, 'YXZ'); m.scale.setScalar(raio);
    this._por3d(m, 0.26, (k) => { m.material.uniforms.k.value = k; }, () => g.dispose());
  }
  pilar(x, z, raio, cor, dur = 0.7) {
    const y = altura(x, z), m = new THREE.Mesh(GEO.pilar, matSoma('void main(){ float a = .5 * pow(1. - u.y, 1.8) * (1. - k) * (.7 + .3 * sin(u.x * 60. + k * 30.)); gl_FragColor = vec4(cor * a * 1.8, 1.); }')); m.material.uniforms.cor.value.set(cor); m.position.set(x, y, z);
    this._por3d(m, dur, (k) => { m.scale.set(raio * (1 - k * 0.35), 7, raio * (1 - k * 0.35)); m.material.uniforms.k.value = k; });
  }
  raio(a, b, cor = '#d9ccff', grosso = 0.06, dura = 0.2, luz = true) {
    const pts = [], N = luz ? 8 : 5, d = _v.subVectors(b, a).length(); for (let i = 0; i <= N; i++) { const f = i / N, j = i && i < N ? d * 0.07 : 0; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * f + rnd(-j, j), a.y + (b.y - a.y) * f + rnd(-j, j), a.z + (b.z - a.z) * f + rnd(-j, j))); }
    const v = [], idx = []; for (let i = 0; i < N; i++) for (const [ox, oy] of [[0, 1], [1, 0]]) { const w = grosso, k = v.length / 3; for (const p of [pts[i], pts[i + 1]]) v.push(p.x - ox * w, p.y - oy * w, p.z - ox * w, p.x + ox * w, p.y + oy * w, p.z + ox * w); idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: _c.set(cor).multiplyScalar(4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false;
    this._por3d(m, dura, (k) => { m.material.opacity = 1 - k; }, () => { g.dispose(); m.material.dispose(); }); if (luz) this.piscar(b.x, b.y, b.z, cor, 25);
  }
  /** Faisca fina e curta, sem clarao. */
  fio(a, b, cor, grosso = 0.025, dura = 0.12) { this.raio(a, b, cor, grosso, dura, false); }
  explosao(x, y, z, raio, cor) {
    this.anel(x, z, raio * 1.15, cor, 0.45, y - 0.4); this.jato({ x, y, z, n: Math.round(14 + raio * 5), cor, vel: raio * 2, vida: 0.55, tam: 0.3, grav: 3, freio: 2.5 }); this.jato({ x, y, z, n: 8, cor: '#4a4038', vel: raio, sobe: 1.4, vida: 1, tam: 0.7, grav: -1.5, freio: 2, brilho: false, cresce: 1.3, alfa: 0.35 }); this.piscar(x, y, z, cor, 40 + raio * 8); this.tremer(0.1 + raio * 0.03);
  }
  poeira(x, z, n = 6, tam = 0.4, cor = '#a08a68') { this.jato({ x, y: altura(x, z) + 0.12, z, n, cor, vel: 1.6, sobe: 0.5, vida: 0.7, tam, grav: -0.4, freio: 2, brilho: false, cresce: 1.2, alfa: 0.28 }); }
  curar(x, y, z, cor = '#8fe08a') { for (let i = 0; i < 14; i++) { const a = rnd(0, 6.283); _c.set(cor); this.luz.por({ x: x + Math.cos(a) * 0.6, y: y + rnd(0, 0.5), z: z + Math.sin(a) * 0.6, vx: 0, vy: rnd(1, 2.2), vz: 0, r: _c.r, g: _c.g, b: _c.b, vida: rnd(0.6, 1.1), tam: 0.16, grav: 0, freio: 0.3, cresce: -0.5 }); } }

  /** Marca no chao onde o golpe do chefe vai cair, enchendo ate a hora. */
  aviso({ f, x, z, t, a = 0, r = 3, r0 = 0, ab = 1, w = 2, cor = '#ff5a3c' }) {
    const pos = [], uv = [], idx = [], A = f === 'linha' ? 14 : f === 'cone' ? 18 : 40, B = f === 'linha' ? 4 : f === 'anel' ? 3 : 6, y0 = altura(x, z);
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
      let px, pz, d, l;
      if (f === 'linha') { d = i / A; l = Math.abs(j / B - 0.5) * 2; const c = d * r, s = (j / B - 0.5) * w; px = Math.sin(a) * c + Math.cos(a) * s; pz = Math.cos(a) * c - Math.sin(a) * s; }
      else if (f === 'anel') { const g = (i / A) * 6.2832; l = j / B; d = (r0 + (r - r0) * l) / r; px = Math.sin(g) * d * r; pz = Math.cos(g) * d * r; l = Math.max(l, 1 - l); }
      else { d = j / B; const g = f === 'cone' ? a + (i / A - 0.5) * ab : (i / A) * 6.2832; l = f === 'cone' ? Math.max(d, Math.abs(i / A - 0.5) * 2) : d; px = Math.sin(g) * d * r; pz = Math.cos(g) * d * r; }
      pos.push(px, (dentroDeCasa(x) ? 0 : altura(x + px, z + pz)) - y0 + 0.09, pz); uv.push(d, l);
      if (i < A && j < B) { const k = j * (A + 1) + i; idx.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, matSoma('void main(){ float a = .16 + smoothstep(.9, 1., u.y) * .75 + step(u.x, k) * .28 + smoothstep(.06, 0., abs(u.x - k)) * .6; gl_FragColor = vec4(cor, a * smoothstep(0., .08, k)); }')); m.material.blending = THREE.NormalBlending; m.material.uniforms.cor.value.set(cor).multiplyScalar(1.6); m.position.set(x, y0, z); m.frustumCulled = false; m.renderOrder = 2;
    return this._por3d(m, t, (k) => { m.material.uniforms.k.value = k; }, () => { g.dispose(); m.material.dispose(); });
  }
  meteoro(x, z, raio, atraso, cor) {
    const y = altura(x, z), o = new THREE.Group(), b = new THREE.Mesh(new THREE.IcosahedronGeometry(raio * 0.2, 1), new THREE.MeshBasicMaterial({ color: _c.set(cor).multiplyScalar(3) })); o.add(b);
    this._por3d(o, atraso, (k, dt) => { o.position.set(x + (1 - k) * 9, y + (1 - k) * 26, z - (1 - k) * 6); b.rotation.x += dt * 6; this.jato({ x: o.position.x, y: o.position.y, z: o.position.z, n: 3, cor, vel: 1, vida: 0.5, tam: 0.7, grav: -1 }); }, () => { this.explosao(x, y + 0.5, z, raio, cor); this.tremer(0.6); });
  }
  /** Corpo visivel de um projetil. Quem usa atualiza a posicao e chama `solta`. */
  projetil(visual, cor, tam = 1, enc = null) {
    enc = encValido(enc); const g = new THREE.Group(), c = (enc && ENCANTOS[enc[0]].cor) || cor || CORES_TIRO[visual] || '#fff';
    if (VISUAIS[visual]) VISUAIS[visual].cria(g, c, tam);
    else if (visual === 'flecha') g.add(criarObjeto('flecha', null, { material: matFosco }));
    else if (visual === 'faca') { const o = criarObjeto('arma_adaga', null, { material: matFosco }); o.rotation.x = Math.PI / 2; g.add(o); }
    else if (visual === 'machado' || visual === 'lanca') { const o = criarObjeto(`arma_${visual}`, null, { material: matFosco }); if (visual === 'lanca') o.rotation.x = Math.PI / 2; g.add(o); g.userData.gira = visual === 'machado' ? o : null; }
    else { const r = { orbe: 0.42, fogo: 0.2, estrela: 0.12, luz: 0.2 }[visual] || 0.14, m = new THREE.Mesh(GEO.bola, new THREE.MeshBasicMaterial({ color: _c.set(c).multiplyScalar(3.2) })); m.scale.setScalar(r * tam); g.add(m); g.userData.mat = m.material; }
    if (enc) { const l = []; g.traverse((m) => { if (m.isMesh && m.geometry.attributes.normal && !g.userData.mat) l.push(m); }); vestir(l, enc); g.userData.enc = enc; } g.userData.cor = c; g.userData.visual = visual; this.cena.add(g); return g;
  }
  rastroProjetil(o, dt) {
    const { cor, visual, gira } = o.userData, p = o.position; if (VISUAIS[visual]) return VISUAIS[visual].anima(o, dt, this); if (gira) gira.rotation.x += dt * 22; if (o.userData.enc) this._rastroEnc(o.userData.enc, p, dt);
    if (visual === 'flecha' || visual === 'faca') { if (Math.random() < 0.5) this.jato({ x: p.x, y: p.y, z: p.z, n: 1, cor: '#fff6df', vel: 0.1, vida: 0.22, tam: 0.07, grav: 0, espalha: 0.02 }); }
    else this.jato({ x: p.x, y: p.y, z: p.z, n: visual === 'orbe' || visual === 'fogo' ? 3 : 1, cor, vel: visual === 'orbe' ? 1.6 : 0.5, vida: 0.4, tam: visual === 'orbe' ? 0.3 : 0.2, grav: visual === 'fogo' ? -2 : 0, espalha: 0.08 });
  }
  _rastroEnc([el, n], p) {
    const E = ENCANTOS[el], o = { x: p.x, y: p.y, z: p.z, n: n > 2 ? 2 : 1, cor: Math.random() < 0.35 ? E.claro : E.cor, espalha: 0.06 };
    if (el === 'raio') { if (Math.random() < 0.4) this.fio(_a.set(p.x, p.y, p.z).clone(), _b.set(p.x + rnd(-0.5, 0.5), p.y + rnd(-0.4, 0.4), p.z + rnd(-0.5, 0.5)).clone(), E.claro, 0.025, 0.1); this.jato({ ...o, vel: 0.4, vida: 0.25, tam: 0.12, grav: 0 }); }
    else this.jato({ ...o, vel: 0.5, sobe: el === 'fogo' ? 1.4 : 0.4, vida: 0.5, tam: { fogo: 0.24, sombra: 0.26, gelo: 0.12, terra: 0.12 }[el] || 0.16, grav: { fogo: -2, veneno: 5, gelo: 2, terra: 6 }[el] || 0, brilho: el !== 'terra' && el !== 'veneno' });
  }
  soltar(o) { o.removeFromParent(); o.userData.mat?.dispose(); }

  /** Fita de luz que segue a lamina enquanto o golpe esta passando. `enc` pinta com o elemento da arma. */
  rastro(boneco, ligado, cor, enc = boneco.enc) { let r = this.rastros.get(boneco); if (!r) { if (!ligado) return; r = new Rastro(this.cena); this.rastros.set(boneco, r); } r.ligado = ligado; if (ligado) r.pintar(cor, enc); }
  esquecer(boneco) { const r = this.rastros.get(boneco); if (r) { r.soltar(); this.rastros.delete(boneco); } }
  _rastros(dt) { for (const [b, r] of this.rastros) if (r.ligado || r.pts.length) r.atualizar(dt, b, r.ligado, b.grupo.position); }
  atualizar(dt) {
    this.luz.atualizar(dt, this.escala); this.solida.atualizar(dt, this.escala); this._rastros(dt); this.placas.atualizar(dt); passarTempo(dt);
    for (const e of this.vivos) { e.t += dt; const k = Math.min(1, e.t / e.dur); e.passo(k, dt); if (k >= 1) { e.o.removeFromParent(); e.fim?.(); e.o.material?.dispose?.(); e.morto = true; } }
    if (this.vivos.some((e) => e.morto)) this.vivos = this.vivos.filter((e) => !e.morto);
    this.dadosManchas.forEach((d, i) => { if (d.t > 0) { d.t -= dt; if (d.t < 3) this._por(i, Math.max(0, d.t / 3)); } });
    this.fClarao *= Math.exp(-dt * 9); { const v = this.vela; if (v?.f > this.fClarao) { this.clarao.position.set(v.x, v.y, v.z); this.clarao.color.set(v.cor); this.clarao.intensity = v.f; } else this.clarao.intensity = this.fClarao > 0.3 ? this.fClarao : 0; } this.tremor = Math.max(0, this.tremor - dt * 2.4);
  }
}
const GEO = { bola: new THREE.IcosahedronGeometry(1, 2), pilar: new THREE.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, 0.5, 0), anel: new THREE.RingGeometry(0.62, 1, 56, 1) };
{ const g = GEO.anel, p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y); u.setXY(i, (r - 0.62) / 0.38, 0); p.setXYZ(i, x, 0, y); } }
