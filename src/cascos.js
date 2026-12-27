// Corpo dos barcos: balanca com as ondas, inclina na curva, recua no tiro, solta espuma e afunda. Serve para o meu, o dos amigos e o dos piratas.
import * as THREE from 'three';
import { BARCOS, barco, pinturaDe } from './barcos.js';
import { criarObjeto, matFosco } from './modelos.js';

const { sin, cos, min, max } = Math;
const TINTAS = { pirata: { vela: '#2b2f3f', vela2: '#c8352c', pintura: '#7d2430' }, fantasma: { vela: '#7fd9c2', vela2: '#3b6f73', pintura: '#2f5f66', madeira: '#4f7f7a', madeira2: '#35595c', tabua: '#6aa39a', ouro: '#a9ffe6', branco: '#d9fff2' } };
/** Bandeira presa em cada casco: [lado, altura, frente, tamanho]. */
const MASTRO = { canoa: null, jangada: [0, 4.9, 0.45, 0.42], saveiro: [0, 7.1, 0.75, 0.62], navio: [0, 10.7, -1.6, 1] };

export class Barco {
  /** cores: indices de PINTURAS, ou 'pirata' / 'fantasma'. */
  constructor(id, cores) {
    this.d = barco(id); this.rig = 'navio'; const c = TINTAS[cores] || pinturaDe(cores); this.fantasma = cores === 'fantasma'; this.grupo = new THREE.Group(); this.corpo = new THREE.Group(); this.corpo.rotation.order = 'YXZ'; this.grupo.add(this.corpo); this.casco = criarObjeto(`barco_${id}`, c, { material: matFosco }); this.corpo.add(this.casco);
    if (this.d.leme) { this.leme = criarObjeto('barco_leme', c, { material: matFosco }); this.leme.position.set(...this.d.leme); this.leme.rotation.y = Math.PI; this.corpo.add(this.leme); }
    const m = MASTRO[id]; if (m) { this.bandeira = criarObjeto('barco_bandeira', TINTAS[cores] ? { vela: '#f4efe2', vela2: c.vela } : c, { material: matFosco }); this.bandeira.position.set(m[0], m[1], m[2]); this.bandeira.scale.setScalar(m[3]); this.corpo.add(this.bandeira); }
    if (id === 'canoa') { this.remo = criarObjeto('barco_remo', c, { material: matFosco }); this.corpo.add(this.remo); }
    this.t = Math.random() * 9; this.deita = [0, 0]; this.empina = [0, 0]; this.recuo = [0, 0]; this.v = 0; this.queda = 0; this.passada = 0;
  }
  /** s: { vel, giro, tiro (bordo), acao, morto, onda: [altura, inclina x, inclina z] } */
  animar(dt, s = {}) {
    const d = min(dt, 0.05), mola = (m, alvo, f, k) => { m[1] += ((alvo - m[0]) * f - m[1] * k) * d; return (m[0] += m[1] * d); }, t = (this.t += dt), L = this.d.comp, vel = s.vel || 0, antes = this.v; this.v += (vel - this.v) * min(1, dt * 4); const k = min(1, this.v / this.d.vel);
    if (s.tiro) this.recuo[1] -= s.tiro * 2.6; if (s.acao && !this._ac) this.recuo[1] -= 1.6; this._ac = !!s.acao;
    const deita = mola(this.deita, -(s.giro || 0) * 0.13 * (0.4 + k), 14, 4.5), empina = mola(this.empina, -(this.v - antes) / max(d, 0.004) * 0.012 - k * 0.035, 12, 4), rec = mola(this.recuo, 0, 60, 7), o = s.onda || [sin(t * 0.9) * 0.08, sin(t * 0.8) * 0.025, sin(t * 1.1) * 0.035], leve = 2.6 / (1.2 + L);
    this.corpo.position.set(rec * 0.16, o[0] + sin(t * 1.9) * 0.02, 0); this.corpo.rotation.set(empina + o[1] * min(1.4, leve + 0.5) + sin(t * 1.3) * 0.012 * leve, 0, deita + o[2] * min(1.5, leve + 0.6) + sin(t * 1.05) * 0.02 * leve + rec * 0.09);
    if (this.bandeira) { const b = this.bandeira; b.rotation.y = sin(t * 2.1) * 0.22 + (s.giro || 0) * 0.3; b.rotation.x = sin(t * 5.2) * 0.07; b.scale.z = b.scale.x * (1 + sin(t * 6.3) * 0.08); }
    if (this.leme) this.leme.children[0] && (this.leme.rotation.z = -(s.giro || 0) * 1.4);
    if (this.remo) { this.passada += dt * (1.6 + this.v * 0.42) * min(1, this.v * 0.6); const p = this.passada, lado = sin(p * 0.25) >= 0 ? 1 : -1, r = this.remo; this.lado = lado; r.position.set(lado * 0.42, 0.98, 0.12 + sin(p) * 0.3); r.rotation.set(sin(p) * 0.6, 0, lado * (0.5 - max(0, cos(p)) * 0.28)); }
    if (s.morto) { this.queda = min(1, this.queda + dt * 0.45); const q = this.queda; this.corpo.position.y -= q * q * (this.d.id === 'navio' ? 13 : 8); this.corpo.rotation.x -= q * 0.55; this.corpo.rotation.z += q * 0.5; } else this.queda = 0;
  }
  /** Onde fica quem esta no lugar `i` (-1 = piloto), ja com o balanco. */
  lugar(i, v) { const p = i < 0 ? this.d.piloto : this.d.lugares[i % this.d.lugares.length]; this.corpo.updateMatrix(); return v.set(...p).applyMatrix4(this.corpo.matrix); }
  limpar() {}
}
export const temBarco = (n) => !!BARCOS[n - 1];
