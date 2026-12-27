// O que se ve dos dons: a onda, o rojao, a arvore que tomba, a cobra de fogo, a coruja que acompanha e o brilho de quem veste um conjunto inteiro.
// As regras estao em dotes.js. Vale igual para mim e para os outros jogadores.
import * as THREE from 'three';
import { som } from './audio.js';
import { CONJUNTOS, ESPACOS_CONJ } from './conjuntos.js';
import { LENDAS } from './lendarias.js';
import { criarObjeto, matFosco } from './modelos.js';
import { config } from './save.js';
import { altura } from './terreno.js';

const { sin, cos, hypot, min, max, random, PI } = Math, NOTAS = [0, 4, 7, 9, 12];
const inteiro = (v) => { const c = v?.conj?.cabeca; return typeof c === 'string' && Object.hasOwn(CONJUNTOS, c) && ESPACOS_CONJ.every((s) => v.conj[s] === c) ? c : null; };

export class CenaDotes {
  constructor(jogo) { this.j = jogo; this.corujas = new Map(); this.t = 0; }
  ver(k, d, cores) {
    const j = this.j, ef = j.ef, y = altura(d.x, d.z), lg = hypot(d.x - j.eu.x, d.z - j.eu.z); if (lg > 70) return;
    if (k === 'uivo') { ef.anel(d.x, d.z, 2.4, '#c9d6ea', 0.45); ef.jato({ x: d.x, y: y + 1.3, z: d.z, n: 12, cor: '#e6edf5', vel: 1.6, sobe: 1.6, vida: 0.6, tam: 0.16, grav: -2 }); som('uivo', lg); }
    if (k === 'casca') { for (const r of [0.9, 1.5]) ef.anel(d.x, d.z, r, '#d9a86a', 0.4, y + r - 0.6); ef.jato({ x: d.x, y: y + 0.9, z: d.z, n: 16, cor: '#c79a68', vel: 3, vida: 0.5, tam: 0.14, grav: 10, brilho: false }); som('bloqueio', lg); }
    if (k === 'onda') { ef.anel(d.x, d.z, d.r, '#5ad0d8', 0.6); j.apos(0.12, () => ef.anel(d.x, d.z, d.r * 0.8, '#dffcff', 0.5)); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; ef.jato({ x: d.x + sin(a) * d.r * 0.45, y: y + 0.3, z: d.z + cos(a) * d.r * 0.45, n: 3, cor: i % 2 ? '#5ad0d8' : '#c9f6ff', vel: 1.6, sobe: 2.4, dx: sin(a) * 5, dz: cos(a) * 5, vida: 0.55, tam: 0.22, grav: 9 }); } som('agua', lg); }
    if (k === 'rojao') {
      const alto = 3.2, c = cores[d.c] || cores[0]; for (let i = 0; i < 8; i++) j.apos(i * 0.05, () => ef.jato({ x: d.x, y: y + 0.3 + (i / 8) * alto, z: d.z, n: 3, cor: '#ffe9b0', vel: 0.6, vida: 0.35, tam: 0.12, grav: 2 })); som('esquiva', lg);
      j.apos(0.45, () => { for (const [q, n, br] of [[c, 30, false], ['#ffffff', 8, true], [cores[(d.c + 2) % cores.length], 20, false]]) ef.jato({ x: d.x, y: y + alto, z: d.z, n, cor: q, vel: 6.5, sobe: 1, vida: 0.95, tam: 0.3, grav: 5, freio: 2.2, brilho: br }); ef.anel(d.x, d.z, d.r, c, 0.45); ef.piscar(d.x, y + 2, d.z, c, 50); som('impacto', lg); });
    }
    if (k === 'sol') { ef.pilar(d.x, d.z, 1.5, '#ffd76a', 1); ef.anel(d.x, d.z, 4, '#fff3d6', 0.7); ef.curar(d.x, y, d.z, '#ffe28a'); ef.piscar(d.x, y + 1, d.z, '#ffd76a', 60); som('cura', lg); }
    if (k === 'arvore') {
      const o = criarObjeto('dote_arvore', { brilho: LENDAS.quebratoco.cor }, { material: matFosco }), g = new THREE.Group(), q = new THREE.Quaternion(), eixo = new THREE.Vector3(cos(d.a), 0, -sin(d.a)), e = d.r / 7.5; g.add(o); g.position.set(d.x, y - 0.1, d.z); g.scale.setScalar(0.01);
      ef._por3d(g, 1.25, (u) => { const t = u * 1.25, sobe = min(1, t / 0.14), cai = min(1, max(0, (t - 0.12) / 0.42)), some = min(1, (1.25 - t) / 0.25); g.scale.set(e * sobe * some, e * sobe, e * sobe * some); g.quaternion.copy(q.setFromAxisAngle(eixo, cai * cai * 1.5)); }, () => g.removeFromParent());
      som('machadada', lg); j.apos(0.55, () => { for (let i = 1; i < 7; i++) { const x = d.x + sin(d.a) * i * d.r / 6, z = d.z + cos(d.a) * i * d.r / 6; ef.poeira(x, z, 3, 0.7); ef.jato({ x, y: altura(x, z) + 0.5, z, n: 5, cor: i > 3 ? '#8fd65a' : '#a5683a', vel: 3.2, vida: 0.7, tam: 0.16, grav: 9, brilho: i > 3 }); } if (lg < 22) ef.tremer(0.35); som('impacto', lg); });
    }
    if (k === 'sino') { for (let i = 0; i < 3; i++) j.apos(i * 0.13, () => ef.anel(d.x, d.z, d.r * (0.6 + i * 0.2), i === 1 ? '#fff3c4' : '#ffc95a', 0.55, y + i * 0.35)); ef.pilar(d.x, d.z, 1, '#ffc95a', 0.6); som('sino', lg); if (lg < 20) ef.tremer(0.2); }
    if (k === 'cobra') { const n = 12, m = hypot(d.x1 - d.x, d.z1 - d.z) || 1, px = (d.z1 - d.z) / m, pz = -(d.x1 - d.x) / m; for (let i = 0; i <= n; i++) j.apos((i / n) * 0.2, () => { const u = i / n, l = sin(u * 9 + j.t * 6) * 0.55, x = d.x + (d.x1 - d.x) * u + px * l, z = d.z + (d.z1 - d.z) * u + pz * l, c = altura(x, z); ef.jato({ x, y: c + 0.35, z, n: 5, cor: i % 3 ? '#ff6a1c' : '#ffb02c', vel: 1, vida: 0.6, tam: 0.5, grav: -3, brilho: i % 3 === 0 }); if (i % 4 === 0) ef.mancha(x, z, '#3a2018', 0.5); }); som('fogo', lg); }
    if (k === 'vento') { for (let i = 0; i < 26; i++) j.apos(i * 0.016, () => { const a = i * 0.75, r = d.r * (1 - i / 34); ef.jato({ x: d.x + sin(a) * r, y: y + 0.2 + i * 0.09, z: d.z + cos(a) * r, n: 3, cor: i % 3 ? '#e8d8c8' : '#ff4a3a', vel: 0.8, dx: cos(a) * 6, dz: -sin(a) * 6, vida: 0.6, tam: 0.34, grav: -1, brilho: false }); }); for (let i = 1; i < 4; i++) j.apos(i * 0.09, () => ef.anel(d.x, d.z, d.r * (0.45 + i * 0.13), i % 2 ? '#f3e2dc' : '#ff8a7a', 0.4, y + i * 0.55)); ef.anel(d.x, d.z, d.r, '#ff8a7a', 0.4); som('perfeita', lg); }
    if (k === 'nota') { const y1 = altura(d.x1, d.z1) + 1; for (let i = 0; i <= 6; i++) { const u = i / 6; ef.jato({ x: d.x + (d.x1 - d.x) * u, y: y + 1 + (y1 - y - 1) * u + sin(u * PI) * 1.1, z: d.z + (d.z1 - d.z) * u, n: 2, cor: i % 2 ? '#ff8a4a' : '#ffd08a', vel: 0.4, vida: 0.6, tam: 0.26, grav: -0.6, brilho: false }); } j.ui.numero(d.x1, y1 + 1.1, d.z1, d.n % 2 ? '♪' : '♫', 'critico', '#ff9a6a'); som('nota', lg, { n: NOTAS[d.n % 5] }); }
  }
  quadro(dt) {
    this.t += dt; const j = this.j, gente = [{ id: 'eu', b: j.eu.b, x: j.eu.x, y: j.eu.y + (j.eu.pulo || 0), z: j.eu.z, r: j.eu.r, vivo: j.eu.vivo, v: this.meu, corre: j.eu.ultimoCombate }, ...[...j.outros.values()].map((o) => ({ id: o.id, b: o.b, x: o.x, y: o.y ?? altura(o.x, o.z), z: o.z, r: o.r, vivo: o.vivo !== false, v: o.info?.visual }))], fica = new Set();
    const pisca = this.t > (this.brilho || 0) && config.qualidade !== 'baixa'; if (pisca) this.brilho = this.t + 0.22;
    for (const g of gente) {
      if (!g.b || !g.v || !g.vivo || hypot(g.x - j.eu.x, g.z - j.eu.z) > 45) continue;
      if (g.v.lenda === 'coruja' && g.v.arma === 'cajado') { fica.add(g.id); let c = this.corujas.get(g.id); if (!c) { c = criarObjeto('dote_coruja', { brilho: LENDAS.coruja.cor }, { material: matFosco, sombra: false }); c.scale.setScalar(0.01); j.cena.add(c); c.position.set(g.x, g.y + 1.8, g.z); this.corujas.set(g.id, c); }
        const a = this.t * 0.9, px = g.x + sin(a) * 0.95, pz = g.z + cos(a) * 0.95, k = min(1, dt * 5); c.position.x += (px - c.position.x) * k; c.position.z += (pz - c.position.z) * k; c.position.y += (g.y + 1.85 + sin(this.t * 3.1) * 0.1 - c.position.y) * k; c.rotation.y = a + PI / 2; c.rotation.z = sin(this.t * 11) * 0.12; c.scale.setScalar(c.scale.x + (0.62 - c.scale.x) * k); }
      const cj = pisca && inteiro(g.v); if (cj && random() < 0.6) { const a = random() * 6.283, C = CONJUNTOS[cj]; j.ef.jato({ x: g.x + sin(a) * 0.45, y: g.y + 0.15 + random() * 0.7, z: g.z + cos(a) * 0.45, n: 1, cor: C.luz, vel: 0.25, sobe: 1.6, vida: 0.9, tam: 0.1, grav: -0.9 }); }
    }
    for (const [id, c] of this.corujas) if (!fica.has(id)) { c.removeFromParent(); this.corujas.delete(id); }
  }
}
