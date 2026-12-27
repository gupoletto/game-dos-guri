// Luz das armas: aura do elemento na lamina, rastro do golpe, estrela do impacto, risco do corte e sombra que fica para tras.
// So imagem. Quem decide o que mostrar e briga.js.
import * as THREE from 'three';
import { ENCANTOS, ORDEM_ENC, encValido } from './encantos.js';

const { sin, cos, PI, min, max, random, atan2, hypot, floor } = Math, rnd = (a, b) => a + random() * (b - a), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _p = new THREE.Vector3();
/** Relogio dos desenhos que se mexem sozinhos. */
export const RELOGIO = { value: 0 };
export const passarTempo = (dt) => { RELOGIO.value = (RELOGIO.value + dt) % 600; };

// Um desenho para cada elemento, no espaco da propria arma: p.y corre ao longo da lamina. Devolve cor e cobertura.
const PODER = /* glsl */`
uniform vec3 c1, c2, c3; uniform float el, t;
float hh(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float no(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hh(i), hh(i + vec3(1, 0, 0)), f.x), mix(hh(i + vec3(0, 1, 0)), hh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hh(i + vec3(0, 0, 1)), hh(i + vec3(1, 0, 1)), f.x), mix(hh(i + vec3(0, 1, 1)), hh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
vec4 poder(vec3 p){
  if (el < .5) { float n = no(vec3(p.x * 11., p.y * 6. - t * 3.4, p.z * 11.)) * .65 + no(vec3(p.x * 23., p.y * 13. - t * 6., p.z * 23.)) * .35; return vec4(mix(mix(c3, c1, smoothstep(.4, .5, n)), c2, smoothstep(.56, .62, n)), smoothstep(.36, .44, n)); }
  if (el < 1.5) { vec3 q = floor(p * vec3(17., 8., 17.) + p.yxy * 3.); float s = hh(q), g = step(.9, hh(q + floor(t * 3.) * 7.)); return vec4(mix(c1, c2, min(1., step(.7, s) + g)), .34 + step(.5, s) * .4 + g * .3); }
  if (el < 2.5) { float n = no(vec3(p.x * 9., p.y * 7., p.z * 9.) + floor(t * 15.) * 3.7), l = smoothstep(.07, .015, abs(n - .5)); return vec4(mix(c1, c2, l), l * (.6 + .4 * hh(vec3(floor(t * 20.), 1., 2.))) + .16); }
  if (el < 3.5) { float n = no(vec3(p.x * 13., p.y * 8. + t * 1.3, p.z * 13.)), a = smoothstep(.47, .54, n); return vec4(mix(c3, mix(c1, c2, smoothstep(.64, .68, n)), a), .35 + a * .55); }
  if (el < 4.5) { float n = no(vec3(p.x * 8. + sin(p.y * 9. + t * 2.) * .8, p.y * 5. - t * 1.5, p.z * 8.)), a = smoothstep(.36, .43, n); return vec4(mix(c3, mix(c1, c2, smoothstep(.66, .7, n)), smoothstep(.45, .56, n)), a * .92); }
  if (el < 5.5) { float s = smoothstep(.18, .08, abs(fract(p.y * .9 - t * .75) - .5)); return vec4(mix(c1, c2, s), .36 + .12 * sin(t * 4.) + s * .6); }
  if (el < 6.5) { float s = smoothstep(.55, .66, sin(p.y * 15. - t * 11. + atan(p.z, p.x + .001) * 2.) * .5 + .5); return vec4(mix(c1, c2, s), .1 + s * .8); }
  float n = no(p * vec3(9., 6., 9.)), v = smoothstep(.09, .035, abs(n - .5)); return vec4(mix(c1, c2, v), v * (.85 + .25 * sin(t * 3. + p.y * 6.)) + .08);
}`;
const cor = (c, f = 1) => new THREE.Color(c).multiplyScalar(f), MISTO = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide };
/** Elemento claro estoura no branco: desce um pouco. */
const CALMO = { luz: 0.68, vento: 0.82, gelo: 0.88, terra: 0.85 };
const coresDe = (el, f = 1.5) => { const E = ENCANTOS[el]; f *= CALMO[el] || 1; return { c1: { value: cor(E.cor, f) }, c2: { value: cor(E.claro, f * 1.15) }, c3: { value: cor(E.escuro, f * 0.8) }, el: { value: ORDEM_ENC.indexOf(el) }, t: RELOGIO }; };

// ------------------------------------------------------------------ aura
const auras = new Map();
/** Casca fina em volta da arma, uma por elemento e grau. */
export function matAura(el, n) {
  const k = el + n; if (auras.has(k)) return auras.get(k);
  const m = new THREE.ShaderMaterial({ ...MISTO, uniforms: { ...coresDe(el, 1.15 + 0.1 * n), f: { value: 0.5 + 0.1 * n }, e: { value: 0.006 + 0.0042 * n } },
    vertexShader: `uniform float e, t, el; varying vec3 q; void main(){ q = position; float o = 1. + .5 * sin(position.y * 13. - t * 7.) * step(el, .5) + .35 * sin(position.y * 9. + t * 3.) * step(3.5, el); vec4 p = modelViewMatrix * vec4(position + normal * e * o, 1.); gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec3 q; uniform float f; ${PODER} void main(){ vec4 p = poder(q); float a = clamp(p.a * f, 0., 1.); gl_FragColor = vec4(p.rgb * a, a * .72); }` });
  auras.set(k, m); return m;
}
/** Veste a arma com o elemento. Devolve as cascas, que saem junto com a malha. */
export function vestir(malhas, enc) { const e = encValido(enc); if (!e) return []; return malhas.map((m) => { const c = new THREE.Mesh(m.geometry, matAura(...e)); c.renderOrder = 2; c.userData.aura = true; m.add(c); return c; }); }

/** O que sai voando da lamina enquanto a pessoa anda por ai com a arma acordada. */
export function faiscar(ef, b, enc, dt, longe) {
  const [el, n] = enc; b.faisca = (b.faisca || 0) - dt; if (b.faisca > 0 || longe || !b.pontos?.(_a, _b)) return; b.faisca = (el === 'raio' ? 0.5 : el === 'gelo' || el === 'terra' ? 0.2 : 0.12) * (1.5 - 0.14 * n) * rnd(0.7, 1.3); const E = ENCANTOS[el], k = rnd(0.1, 1), x = _a.x + (_b.x - _a.x) * k, y = _a.y + (_b.y - _a.y) * k, z = _a.z + (_b.z - _a.z) * k, o = { x, y, z, n: 1, cor: random() < 0.4 ? E.claro : E.cor, espalha: 0.05 };
  if (el === 'fogo') ef.jato({ ...o, vel: 0.35, sobe: 1.6, vida: 0.7, tam: 0.13, grav: -2.6 }); else if (el === 'gelo') ef.jato({ ...o, vel: 0.2, sobe: 0, vida: 0.9, tam: 0.07, grav: 0.8 }); else if (el === 'veneno') ef.jato({ ...o, vel: 0.1, sobe: 0, vida: 0.7, tam: 0.09, grav: 5, brilho: false });
  else if (el === 'sombra') ef.jato({ ...o, cor: E.cor, vel: 0.3, sobe: 0.6, vida: 0.9, tam: 0.17, grav: -0.7 }); else if (el === 'luz') ef.jato({ ...o, vel: 0.25, sobe: 0.5, vida: 0.8, tam: 0.08, grav: -0.5 }); else if (el === 'vento') ef.jato({ ...o, vel: 1.1, sobe: 0.4, vida: 0.4, tam: 0.07, grav: 0 }); else if (el === 'terra') ef.jato({ ...o, cor: E.escuro, vel: 0.3, sobe: 1, vida: 0.6, tam: 0.07, grav: 4, brilho: false });
  else ef.fio?.(_a.clone().lerp(_b, rnd(0, 0.4)), _a.clone().lerp(_b, rnd(0.6, 1)).add(_p.set(rnd(-0.1, 0.1), rnd(-0.05, 0.1), rnd(-0.1, 0.1))), E.claro, 0.022, 0.1);
}

// ------------------------------------------------------------------ rastro
const N = 40, GUARDA = 14, DURA = 0.2;
/** Fita que segue a lamina. Passa uma curva pelos pontos, em volta do corpo: mesmo com poucos quadros por segundo o corte sai redondo. */
export class Rastro {
  constructor(cena) {
    const g = new THREE.BufferGeometry(), idx = [], uv = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 9), 3)); for (let i = 0; i < N; i++) { const k = 1 - i / (N - 1); uv.push(k, 0, k, 0.55, k, 1); if (i < N - 1) for (const j of [0, 1]) { const a = i * 3 + j; idx.push(a, a + 1, a + 3, a + 3, a + 1, a + 4); } } g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...MISTO, uniforms: { c1: { value: cor('#dfe9ff') }, c2: { value: cor('#ffffff', 1.6) }, c3: { value: cor('#7088b0') }, el: { value: -1 }, t: RELOGIO, f: { value: 1 }, vivo: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 u; uniform float f, vivo; ${PODER} void main(){
        float cauda = u.x * vivo, borda = smoothstep(0., .3, u.y), n = no(vec3(u.x * 7. - t * 4., u.y * 4., t * 2.));
        float a = borda * smoothstep(0., .5, cauda) * smoothstep(.95 - cauda, 1.35 - cauda, n * .55 + .55 + u.y * .25); vec3 c = mix(c1, c2, smoothstep(.72, .97, u.y) * (.35 + .65 * u.x));
        if (el > -.5) { vec4 p = poder(vec3(u.x * 1.4, u.y * .7, u.x * .6)); c = mix(c, p.rgb * 1.25, .75 * p.a); a *= .55 + .45 * p.a; }
        a = clamp(a * f, 0., 1.); gl_FragColor = vec4(c * a, a * .5); }` }));
    this.m.frustumCulled = false; this.m.renderOrder = 3; this.m.visible = false; this.pts = []; this.t = 0; cena.add(this.m);
  }
  pintar(c, enc) { const k = `${c}${enc || ''}`; if (k === this.k) return; this.k = k; const u = this.m.material.uniforms, E = enc && ENCANTOS[enc[0]]; if (E) { const f = CALMO[enc[0]] || 1; u.c1.value.set(E.cor).multiplyScalar(1.45 * f); u.c2.value.set(E.claro).multiplyScalar(1.8 * f); u.c3.value.set(E.escuro); u.el.value = ORDEM_ENC.indexOf(enc[0]); this.estica = 1.06 + 0.05 * enc[1]; } else { u.c1.value.set(c || '#dfe9ff').multiplyScalar(1.15); u.c2.value.set('#ffffff').multiplyScalar(1.7); u.c3.value.set(c || '#7088b0'); u.el.value = -1; this.estica = 1.03; } }
  /** `centro` = quem segura a arma. */
  atualizar(dt, b, ligado, centro) {
    this.t += dt; for (const p of this.pts) p.i += dt; while (this.pts.length && this.pts[this.pts.length - 1].i > DURA) this.pts.pop();
    if (ligado && b.lamina?.(_a, _b)) { _b.sub(_a).multiplyScalar(this.estica || 1).add(_a); const P = (v) => { const x = v.x - centro.x, z = v.z - centro.z; return [atan2(x, z), hypot(x, z), v.y]; }, p = { i: 0, x: centro.x, z: centro.z, a: P(_a), b: P(_b) }, q = this.pts[0]; if (q) for (const k of ['a', 'b']) { while (p[k][0] - q[k][0] > PI) p[k][0] -= PI * 2; while (p[k][0] - q[k][0] < -PI) p[k][0] += PI * 2; } this.pts.unshift(p); if (this.pts.length > GUARDA) this.pts.length = GUARDA; }
    const L = this.pts, m = this.m; m.visible = L.length > 2; if (!m.visible) return; const V = m.geometry.attributes.position, T = L.length - 1; m.material.uniforms.vivo.value = max(0, 1 - L[0].i / DURA);
    const C = (k, i, u, j) => { const p0 = L[max(0, i - 1)][k][j], p1 = L[i][k][j], p2 = L[min(T, i + 1)][k][j], p3 = L[min(T, i + 2)][k][j]; return p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); };
    for (let n = 0; n < N; n++) { const s = (n / (N - 1)) * T, i = min(T - 1, floor(s)), u = s - i, x = L[i].x + (L[i + 1].x - L[i].x) * u, z = L[i].z + (L[i + 1].z - L[i].z) * u, F = (k) => { const a = C(k, i, u, 0), r = C(k, i, u, 1); return [x + sin(a) * r, C(k, i, u, 2), z + cos(a) * r]; }, A = F('a'), B = F('b'); V.setXYZ(n * 3, ...A); V.setXYZ(n * 3 + 1, A[0] + (B[0] - A[0]) * 0.55, A[1] + (B[1] - A[1]) * 0.55, A[2] + (B[2] - A[2]) * 0.55); V.setXYZ(n * 3 + 2, ...B); } V.needsUpdate = true;
  }
  soltar() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); }
}

// ------------------------------------------------------------------ estrela, risco e onda: placas viradas para a camera
const PLACA = new THREE.PlaneGeometry(2, 2);
const FORMAS = { estrela: 0, risco: 1, onda: 2, cruz: 3 };
/** Um punhado de placas reaproveitadas: acerto atras de acerto nao cria nada novo. */
export class Placas {
  constructor(cena, quantas = 18) {
    this.l = Array.from({ length: quantas }, () => { const m = new THREE.Mesh(PLACA, new THREE.ShaderMaterial({ ...MISTO, depthTest: false, uniforms: { k: { value: 0 }, c: { value: new THREE.Color() }, tam: { value: new THREE.Vector2(1, 1) }, giro: { value: 0 }, forma: { value: 0 }, pontas: { value: 5 } },
      vertexShader: 'varying vec2 u; uniform vec2 tam; uniform float giro; void main(){ u = uv * 2. - 1.; vec2 p = position.xy * tam; float s = sin(giro), o = cos(giro); vec4 v = modelViewMatrix * vec4(0., 0., 0., 1.); v.xy += vec2(p.x * o - p.y * s, p.x * s + p.y * o); v.z += .35; gl_Position = projectionMatrix * v; }',
      fragmentShader: `varying vec2 u; uniform float k, forma, pontas; uniform vec3 c; void main(){ float a = 0.; vec3 q = c; float r = length(u);
        if (forma < .5) { float g = atan(u.y, u.x) * pontas * .5, d = abs(fract(g / 3.14159) - .5) * 2., R = mix(.2, 1., d * d * d) * (1. - k * .55); float some = k * k; a = step(r, R) * step(some * .8, r + .12 * (1. - k)); q = mix(vec3(2.6), c, smoothstep(.12, .5, r / max(R, .01) - k * .3)); }
        else if (forma < 1.5) { float e = (1. - u.x * u.x) * (1. - k) * (1. - k); a = step(abs(u.y), e) * step(-1. + k * 1.6, u.x); q = mix(vec3(2.8), c, smoothstep(.25, .9, abs(u.y) / max(e, .001))); }
        else if (forma < 2.5) { float R = 1. - (1. - k) * (1. - k) * .8; a = smoothstep(R, R - .03, r) * smoothstep(R - .3 * (1. - k), R - .3 * (1. - k) + .03, r) * (1. - k * k); }
        else { float e = max((1. - abs(u.x)) * step(abs(u.y), (1. - abs(u.x)) * .16), (1. - abs(u.y)) * step(abs(u.x), (1. - abs(u.y)) * .16)); a = step(.001, e) * step(r, 1. - k); a = max(a, step(r, .3 * (1. - k))); q = mix(vec3(2.6), c, smoothstep(.1, .8, r)); }
        if (a < .01) discard; gl_FragColor = vec4(q * a, a * .55); }` })); m.visible = false; m.frustumCulled = false; m.renderOrder = 5; m.userData.t = 9; cena.add(m); return m; }); this.i = 0;
  }
  por(forma, x, y, z, { cor: c = '#fff', tam = 1, largo = 1, giro = 0, dura = 0.2, pontas = 5 } = {}) { const m = this.l[(this.i = (this.i + 1) % this.l.length)], u = m.material.uniforms; m.position.set(x, y, z); u.c.value.set(c).multiplyScalar(1.7); u.tam.value.set(tam * largo, tam); u.giro.value = giro; u.forma.value = FORMAS[forma]; u.pontas.value = pontas; u.k.value = 0; m.userData.t = 0; m.userData.dura = dura; m.visible = true; }
  atualizar(dt) { for (const m of this.l) { if (!m.visible) continue; m.userData.t += dt; const k = m.userData.t / m.userData.dura; if (k >= 1) m.visible = false; else m.material.uniforms.k.value = k; } }
}

// ------------------------------------------------------------------ sombra que fica para tras
const matFantasma = (c) => new THREE.ShaderMaterial({ ...MISTO, uniforms: { c: { value: cor(c, 1.5) }, k: { value: 0 } }, vertexShader: 'varying float b; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); b = 1. - abs(dot(n, normalize(-p.xyz))); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float b; uniform vec3 c; uniform float k; void main(){ float a = (.16 + .84 * b * b) * (1. - k) * .8; gl_FragColor = vec4(c * a, a * .35); }' });
/** Copia da pose de agora, que some devagar. As pecas dividem a geometria: nada e copiado alem das posicoes. */
export function fantasma(ef, b, c = '#9fe8ff', dura = 0.38) {
  const g = new THREE.Group(), mat = matFantasma(c); g.matrixAutoUpdate = false; b.grupo.updateMatrixWorld(true); b.grupo.traverse((m) => { if (!m.isMesh || m.isSkinnedMesh || !m.visible || m.userData.aura || m.userData.foraDoFantasma) return; const q = new THREE.Mesh(m.geometry, mat); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); q.matrixWorld.copy(m.matrixWorld); q.frustumCulled = false; q.renderOrder = 2; g.add(q); });
  ef._por3d(g, dura, (k) => { mat.uniforms.k.value = k; }, () => mat.dispose());
}
