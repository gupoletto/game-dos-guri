// O bicho de montaria em cena: corpo, sela, pulo, e onde fica quem monta. Vale para voce e para os amigos.
import * as THREE from 'three';
import { Criatura } from './criaturas.js';
import { criarObjeto, matFosco } from './modelos.js';
import { montaria } from './montarias.js';
import { ESTABULO, altura } from './terreno.js';

const RITMO = { capivara: 0.95, cavalo: 0.6, galinha: 0.55, javali: 0.72, guara: 0.58, urso: 0.62, dragao: 0.5, onca: 0.6, mula: 0.58 };
const v = new THREE.Vector3(), QUADRIL = 0.55;
/** So o bicho, com ou sem sela (as fotos do painel e o estabulo usam sem dono). */
export function criarMontaria(m, pelo = 0, sela = true) {
  const { cores } = m.pelos[pelo] || m.pelos[0], c = new Criatura(m.rig, cores); c.ritmo = RITMO[m.id] || 1; c.grupo.scale.setScalar(m.escala);
  if (sela) { const s = criarObjeto('sela', sela === 'ouro' ? { manta: '#ffcf3a', sela: '#c8402f' } : { manta: cores.manta }, { material: matFosco }); s.position.set(0, m.sela[0], m.sela[1]); s.scale.setScalar(m.tamSela); c.partes[0].g.add(s); } return c;
}
export class Cavalgada {
  constructor(cena, m, pelo = 0, sela = true) { this.m = m; this.tomba = 0; this.pelo = pelo; this.cena = cena; this.c = criarMontaria(m, pelo, sela); this.grupo = this.c.grupo; cena.add(this.grupo); this.t = 0; this.pulo = 0; this.salto = null; this.y = null; }
  get noAr() { return !!this.salto; }
  saltar() { if (this.salto) return false; this.salto = { t: 0, dur: 0.42 + this.m.salto * 0.14 + (this.m.plana ? 0.3 : 0) }; return true; }
  /** Move o bicho e senta a pessoa nele. `e` tem x, y, z, r, vel; devolve o estado que o Boneco precisa para a pose. */
  atualizar(dt, e, b, esc = 1, rampa = null) {
    const m = this.m, c = this.c, g = this.grupo, { sin, cos, min, PI } = Math; this.t += dt; const entra = min(1, this.t / 0.28), p0 = this.pulo;
    if (this.salto) { this.salto.t += dt / this.salto.dur; const k = min(1, this.salto.t); this.pulo = (m.plana ? sin(PI * k ** 0.62) : sin(PI * k)) * m.salto; if (k >= 1) { this.salto = null; this.pulo = 0; } }
    const flutua = m.voa ? m.voa + sin(this.t * 2.2) * 0.07 : 0; g.position.set(e.x, e.y + this.pulo + flutua * entra, e.z); g.rotation.y = e.r; g.scale.setScalar(m.escala * esc * (0.6 + 0.4 * entra));
    c.animar(dt, { vel: this.salto ? e.vel * 0.35 : e.vel, rampa, voa: !!m.voa || !!(m.plana && this.salto) }); if (this.salto) c.corpo.rotation.x -= Math.max(-0.3, min(0.35, ((this.pulo - p0) / Math.max(dt, 0.004)) * 0.05));
    if (this.tomba) c.corpo.rotation.z -= this.tomba; // rodeio: pende para o lado em que a pessoa esta caindo
    // o assento acompanha o galope: sobe, desce e inclina junto com o corpo do bicho
    v.set(0, m.sela[0], m.sela[1]).multiply(c.corpo.scale).applyEuler(c.corpo.rotation).add(c.corpo.position).multiplyScalar(g.scale.x); const s = sin(e.r), k = cos(e.r), h = b.grupo; h.rotation.order = 'YXZ';
    h.position.set(e.x + v.x * k + v.z * s, g.position.y + v.y - (QUADRIL - 0.03) * (b.base?.y || 1) * esc + (1 - entra) * 0.5, e.z - v.x * s + v.z * k); h.rotation.set(c.corpo.rotation.x * 0.55, e.r, c.corpo.rotation.z);
    return { abre: m.abre, corre: min(1, e.vel / 9), sobe: c.corpo.position.y, ar: !!this.salto };
  }
  /** A pessoa desce; o bicho sai trotando sozinho e some na poeira. */
  soltar(b) { b.grupo.rotation.x = b.grupo.rotation.z = 0; this.livre = { t: 0, r: this.grupo.rotation.y + (Math.random() < 0.5 ? 0.7 : -0.7) }; return this; }
  irEmbora(dt) {
    const l = this.livre, g = this.grupo, p = g.position; l.t += dt / 1.5; const k = Math.min(1, l.t); g.rotation.y += Math.atan2(Math.sin(l.r - g.rotation.y), Math.cos(l.r - g.rotation.y)) * Math.min(1, dt * 6); p.x += Math.sin(g.rotation.y) * 6.5 * dt; p.z += Math.cos(g.rotation.y) * 6.5 * dt; p.y += (altura(p.x, p.z) + (this.m.voa || 0) - p.y) * Math.min(1, dt * 8);
    this.c.animar(dt, { vel: 6.5, voa: !!this.m.voa }); g.scale.setScalar(this.m.escala * (k > 0.75 ? Math.max(0.01, (1 - k) / 0.25) : 1)); if (k >= 1) this.sair(); return k < 1;
  }
  sair() { this.grupo.removeFromParent(); }
}
/** Os bichos que ficam a mostra nas baias do estabulo da vila. */
export class Estabulo {
  constructor(cena) { this.cena = cena; this.l = null; }
  atualizar(dt, eu) {
    const d = Math.hypot(eu.x - ESTABULO.x, eu.z - ESTABULO.z), ve = d < 62; if (!this.l) { if (!ve) return; this.l = [['guara', -2.6], ['cavalo', 0], ['capivara', 2.6]].map(([id, lx]) => { const m = montaria(id), c = criarMontaria(m, 0, false), s = Math.sin(ESTABULO.r), k = Math.cos(ESTABULO.r), lz = 0.35, x = ESTABULO.x + lx * k + lz * s, z = ESTABULO.z - lx * s + lz * k; c.grupo.position.set(x, altura(x, z) + 0.06, z); c.grupo.rotation.y = ESTABULO.r; this.cena.add(c.grupo); return c; }); }
    for (const c of this.l) { c.grupo.visible = ve; if (ve) { const p = c.grupo.position, a = Math.atan2(eu.x - p.x, eu.z - p.z) - ESTABULO.r; c.animar(dt, { vel: 0, olha: d < 10 ? [Math.atan2(Math.sin(a), Math.cos(a)), 0] : null }); } }
  }
}

