// Desenha a vila que cresce: muralha, portoes que abrem, torres que miram, praca, obras, guardas e estatuas. As regras moram em vila.js e cerco.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AMIGOS } from './amigos.js';
import { CLASSES } from './dados.js';
import { criarObjeto, geometrias, matLuzCenario } from './modelos.js';
import { matObra } from './materiais.js';
import { Boneco } from './personagem.js';
import { LANCES, MURO, OBRA_EM, PORTOES, TORRES, altura, noPortao } from './terreno.js';

const { sin, cos, atan2, hypot, min, max, PI } = Math, TAU = PI * 2;
/** Altura de onde a torre atira, por nivel. */
export const ALTO_TORRE = [0, 3.65, 4.2, 5.15, 6.15, 9.4];
const ALTO_PORTA = [0, 2.6, 3.2, 3.3, 3.6, 4.0], MIRA = [null, 'mira_1', 'mira_1', 'mira_1', 'mira_2', 'mira_3'], ESTATUAS = 3.45;
export const matEstatua = new THREE.MeshLambertMaterial({ color: '#b4b3ad', flatShading: true });
const giraPara = (de, para, k) => { const d = ((para - de + PI * 3) % TAU) - PI; return de + d * min(1, k); };
const olhaCentro = (o) => atan2(-o.x, -o.z);

/** Varios iguais num desenho so. lista: [{ x, z, r, sx }]. */
function varios(grupo, peca, lista) {
  const { fosco, luz } = geometrias([{ peca }]), o = new THREE.Object3D();
  for (const [g, m] of [[fosco, matObra], [luz, matLuzCenario]]) if (g) {
    const im = new THREE.InstancedMesh(g, m, lista.length); lista.forEach((l, i) => { o.position.set(l.x, l.y ?? altura(l.x, l.z), l.z); o.rotation.set(0, l.r, 0); o.scale.set(l.sx || 1, 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = im.receiveShadow = m === matObra; im.computeBoundingSphere(); im.matrixAutoUpdate = false; grupo.add(im);
  }
}
const solta = (g) => { g.traverse((m) => { if (m.isInstancedMesh) { m.geometry.dispose(); m.dispose(); } }); g.removeFromParent(); };
/** Transforma um boneco numa estatua: uma pose, uma geometria parada, uma cor. */
export function esculpir(a, pose) {
  const b = new Boneco(); b.montar(a.ap, { peito: 'armadura', pernas: 'placas', pes: 'metal', arma: CLASSES[a.classe]?.arma || 'espada' }); for (let i = 0; i < 12; i++) b.animar(0.05, pose); b.grupo.updateMatrixWorld(true);
  const partes = [], v = new THREE.Vector3(); b.grupo.traverse((m) => {
    if (!m.isMesh || !m.visible || !m.geometry) return; const g = m.geometry, p = g.attributes.position, s = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); s[i * 3] = v.x; s[i * 3 + 1] = v.y; s[i * 3 + 2] = v.z; }
    const n = new THREE.BufferGeometry(); n.setAttribute('position', new THREE.BufferAttribute(s, 3)); if (g.index) n.setIndex(g.index.clone()); partes.push(n.index ? n.toNonIndexed() : n);
  }); b.limpar(); return partes.length ? mergeGeometries(partes) : null;
}

export class CenaVila {
  constructor(cena, mundo, ef) { Object.assign(this, { cena, mundo, ef, n: null, t: 0, partes: {}, folhas: [], miras: [], guardas: [], abre: PORTOES.map(() => 0), treme: PORTOES.map(() => 0) }); this.grupo = new THREE.Group(); mundo.fora.add(this.grupo); }
  _troca(nome, f) { if (this.partes[nome]) solta(this.partes[nome]); const g = this.partes[nome] = new THREE.Group(); this.grupo.add(g); f(g); return g; }
  _peca(g, nome, x, z, r = 0, y = 0) { const o = criarObjeto(nome, null, { material: matObra }); o.position.set(x, altura(x, z) + y, z); o.rotation.y = r; g.add(o); return o; }
  /** Redesenha so o que mudou. */
  definir(n) {
    const a = this.n || {}; this.n = { ...n }; const mudou = (...l) => !this.feito || l.some((k) => a[k] !== n[k]);
    if (mudou('muralha')) {
      this._troca('muro', (g) => { if (!n.muralha) return; varios(g, `muro_${n.muralha}`, LANCES.map((l) => ({ ...l, sx: (l.comp + 0.1) / 7.55 }))); varios(g, `portao_${n.muralha}`, PORTOES); });
      this.folhas = []; this._troca('portas', (g) => { if (n.muralha) PORTOES.forEach((p, i) => { for (const s of [1, -1]) { const o = criarObjeto(`porta_${n.muralha}`, null, { material: matObra }), q = noPortao(p, 0, s * MURO.vao); o.position.set(q.x, altura(q.x, q.z), q.z); g.add(o); this.folhas.push({ o, i, s, base: p.r }); } }); });
      this.cacos = []; this._troca('cacos', (g) => { if (n.muralha) this.cacos = PORTOES.map((p) => { const o = this._peca(g, 'porta_caida', p.x, p.z, p.r); o.visible = false; return o; }); });
    }
    if (mudou('torres')) {
      this._troca('torres', (g) => { if (n.torres) varios(g, `torre_${n.torres}`, TORRES); });
      this.miras = []; this._troca('miras', (g) => { if (n.torres) this.miras = TORRES.map((t) => { const o = this._peca(g, MIRA[n.torres], t.x, t.z, t.r, ALTO_TORRE[n.torres]); return { o, r: t.r, quer: t.r, y: o.position.y }; }); });
    }
    if (mudou('armadilhas')) this._troca('estacas', (g) => { if (n.armadilhas) varios(g, `estacas_${n.armadilhas}`, PORTOES.map((p) => ({ x: p.x, z: p.z, r: p.r }))); });
    for (const k of ['quartel', 'oficina', 'horta']) if (mudou(k)) { const e = OBRA_EM[k]; this._troca(k, (g) => { this._peca(g, n[k] ? `${k}_${n[k]}` : 'cavalete_obra', e.x, e.z, olhaCentro(e)); if (k === 'horta') { this.helice = null; if (n.horta === 3) { const r = olhaCentro(e), c = cos(r), s = sin(r), lx = 3, lz = -0.1; this.helice = this._peca(g, 'helice_moinho', e.x + lx * c + lz * s, e.z - lx * s + lz * c, r, 4.3); } } }); }
    if (mudou('centro')) this._centro(n.centro);
    this.feito = true;
  }
  _centro(n) {
    const poco = this.mundo.porId.get('poco'); if (poco) { poco.userData.some = n > 0; poco.visible = !n; } this.mundo.fontes = this.mundo.fontes.filter((f) => !f.vila); this.chama = null; this.fonte = n >= 3;
    this._troca('centro', (g) => {
      if (!n) return; this._peca(g, `centro_${n}`, 0, 0); if (n >= 2) for (let i = 0; i < 4; i++) { const a = (TAU * (i + 0.5)) / 4; this.mundo.fontes.push({ x: cos(a) * 5.6, z: sin(a) * 5.6, y: 3.1, c: '#ffb65c', vila: true }); }
      if (n >= 4) { this.poses ||= AMIGOS.slice(0, 6).map((a, i) => esculpir(a, [{ vel: 0, emote: 'comemorar' }, { vel: 0, guarda: true }, { vel: 0 }, { vel: 0, emote: 'acenar' }, { vel: 0, guarda: true }, { vel: 0 }][i]));
        for (let i = 0; i < 6; i++) { const a = (TAU * i) / 6 + PI / 6, x = sin(a) * ESTATUAS, z = cos(a) * ESTATUAS; this._peca(g, 'pedestal', x, z, a); if (!this.poses[i]) continue; const m = new THREE.Mesh(this.poses[i], matEstatua); m.position.set(x, altura(x, z) + 1.08, z); m.rotation.y = a; m.castShadow = m.receiveShadow = true; g.add(m); } }
      if (n >= 5) { this.chama = this._peca(g, 'chama_vila', 0, 0, 0, 3.0); this.mundo.fontes.push({ x: 0, z: 0, y: 4.2, c: '#ff9a3c', vila: true }); }
    });
  }

  // ---------------------------------------------------------------- o que se mexe
  /** Quem bateu: o portao (i) treme. */
  bateu(i) { this.treme[i] = 0.35; }
  /** A torre t atira: devolve de onde sai o virote. */
  disparo(t, alvo) { const m = this.miras[t], T = TORRES[t]; if (!m || !T) return null; m.quer = atan2(alvo.x - T.x, alvo.z - T.z); m.r = m.quer; m.coice = 1; return { x: T.x, y: m.y + (this.n.torres === 5 ? 0 : 0.95), z: T.z }; }
  /** `perto`: pessoas que podem abrir o portao. `v`: { portoes: [%], guardas, luta } do ataque ou o que ficou quebrado depois dele. */
  quadro(dt, { eu, perto, v }) {
    this.t += dt; const longe = hypot(eu.x, eu.z) > 190; this.grupo.visible = !longe; if (longe) return; const quebrado = (i) => v && v.portoes[i] <= 0;
    if (this.n?.muralha) {
      PORTOES.forEach((p, i) => { const abre = quebrado(i) || perto.some((q) => hypot(q.x - p.x, q.z - p.z) < (v?.luta ? 4.2 : 6.5)); const a = this.abre[i]; this.abre[i] = abre ? min(1, a + dt * 2.6) : max(0, a - dt * 1.7); this.treme[i] = max(0, this.treme[i] - dt); this.cacos[i].visible = !!quebrado(i); });
      for (const f of this.folhas) { const k = this.abre[f.i], q = k * k * (3 - 2 * k), tr = this.treme[f.i] > 0 ? sin(this.t * 70 + f.s) * 0.05 * this.treme[f.i] * 3 : 0; f.o.visible = !quebrado(f.i); f.o.rotation.y = f.base + (f.s > 0 ? 0 : PI) + f.s * (q * 1.75) + tr; }
    }
    for (const m of this.miras) { m.r = giraPara(m.r, m.quer, dt * 6); m.coice = max(0, (m.coice || 0) - dt * 3); m.o.rotation.y = this.n.torres === 5 ? this.t * 0.8 : m.r; if (this.n.torres === 5) { m.o.position.y = m.y + sin(this.t * 1.6 + m.r) * 0.16; m.o.scale.setScalar(1 + m.coice * 0.35); } else m.o.children.forEach((c) => { c.position.z = -m.coice * 0.22; }); }
    if (this.helice) this.helice.rotation.z += dt * 0.9;
    if (this.chama) { const k = 1 + sin(this.t * 9) * 0.05 + sin(this.t * 5.3) * 0.05; this.chama.scale.set(k, 1.05 + sin(this.t * 7) * 0.09, k); this.chama.rotation.y += dt * 0.7; if (hypot(eu.x, eu.z) < 60 && Math.random() < dt * 9) this.ef.jato({ x: 0, y: 4.1, z: 0, n: 1, cor: '#ffb04a', vel: 0.5, vida: 1.3, tam: 0.2, grav: -1.6, espalha: 0.35 }); }
    if (this.fonte && hypot(eu.x, eu.z) < 28 && Math.random() < dt * 26) { const a = Math.random() * TAU; this.ef.jato({ x: cos(a) * 0.5, y: 2.35, z: sin(a) * 0.5, n: 1, cor: '#bfe9ff', vel: 0.3, sobe: 2, vida: 0.7, tam: 0.12, grav: 5, dx: cos(a) * 0.7, dz: sin(a) * 0.7, brilho: false, alfa: 0.8 }); }
    this._guardas(dt, eu, v);
  }
  /** Guardas do quartel: em paz ficam no portao; no ataque vem da fotografia do anfitriao. */
  _guardas(dt, eu, v) {
    const n = this.n?.quartel || 0; while (this.guardas.length > n) { const g = this.guardas.pop(); g.b.limpar(); g.b.grupo.removeFromParent(); }
    while (this.guardas.length < n) { const i = this.guardas.length, b = new Boneco(), p = noPortao(PORTOES[i % 4], -3.4, i % 2 ? 1.9 : -1.9); try { b.montar(APARENCIA[i], ROUPA); } catch (e) { console.warn(e); } this.cena.add(b.grupo); this.guardas.push({ b, ...p, tx: p.x, tz: p.z, r: PORTOES[i % 4].r, tr: 0, vel: 0, vida: 100, casa: p, base: PORTOES[i % 4].r, nome: NOMES[i] }); }
    this.guardas.forEach((g, i) => {
      const f = v?.guardas?.[i]; if (f) { [g.tx, g.tz, g.tr, g.vel, g.vida] = f; } else { const d = hypot(g.casa.x - g.x, g.casa.z - g.z); g.vida = 100; g.tx = g.casa.x; g.tz = g.casa.z; if (d > 0.4) { g.vel = 3.2; g.tr = atan2(g.casa.x - g.x, g.casa.z - g.z); } else { g.vel = 0; const q = hypot(eu.x - g.x, eu.z - g.z); g.tr = q < 6 ? atan2(eu.x - g.x, eu.z - g.z) : g.base + sin(this.t * 0.3 + i) * 0.4; } }
      const d = hypot(g.tx - g.x, g.tz - g.z), k = f ? 1 - Math.exp(-dt * 9) : min(1, (g.vel * dt) / (d || 1)); if (d > 12 && f) { g.x = g.tx; g.z = g.tz; } g.x += (g.tx - g.x) * k; g.z += (g.tz - g.z) * k; g.r = giraPara(g.r, g.tr, dt * 8); g.y = altura(g.x, g.z);
      if (g.acao) { g.acao.t += dt / g.acao.dur; if (g.acao.t >= 1) g.acao = null; } const perto = hypot(eu.x - g.x, eu.z - g.z) < 60; g.b.grupo.visible = perto; if (!perto) return;
      g.b.animar(dt, { vel: g.vel, acao: g.acao, morto: g.vida <= 0, guarda: !!f && !g.vel && !g.acao }); g.b.grupo.position.set(g.x, g.y, g.z); g.b.grupo.rotation.y = g.r;
    });
  }
  limpar() { for (const g of this.guardas) { g.b.limpar(); g.b.grupo.removeFromParent(); } this.guardas = []; }
}
const NOMES = ['Guarda Neco', 'Guarda Teca', 'Guarda Tião', 'Guarda Lia'], ROUPA = { peito: 'armadura', pernas: 'placas', pes: 'metal', cabeca: 'elmo', arma: 'lanca' };
const base = AMIGOS[2].ap, APARENCIA = [['#c98f63', '#2b211c', 'cheia'], ['#8a5636', '#1d1613', 'nenhum'], ['#e0b08a', '#8d8d92', 'cheia'], ['#a46f48', '#33241c', 'nenhum']].map(([pele, cabelo, barba], i) => ({ ...base, pele, corCabelo: cabelo, corSobrancelha: cabelo, corBarba: cabelo, barba, cabelo: i % 2 ? 'ondulado' : 'raspado', extras: [], rosto: 'nenhum', altura: 1, cores: { ...base.cores, peito: ['#3f6fb5', '#59616e', '#e3b341'], cabeca: ['#59616e', '#3f6fb5', '#e3b341'], pernas: ['#1f2027', '#59616e', '#e3b341'] } }));
