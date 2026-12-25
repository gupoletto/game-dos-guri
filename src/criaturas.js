// Corpo e animacao dos inimigos que nao sao humanoides, com a mesma interface do Boneco.
import * as THREE from 'three';
import { INIMIGOS } from './dados.js';
import { geometrias, matFosco, matLuz } from './modelos.js';
import { Boneco } from './personagem.js';

// Articulacoes: [parte, x, y, z, espelha]. Precisam bater com ferramentas/modelos/criaturas.py.
const RIGS = {
  slime: { partes: [['corpo', 0, 0, 0]] },
  lobo: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.72, 0.42], ['cauda', 0, 0.62, -0.42], ['perna', 0.13, 0.52, 0.3], ['perna', -0.13, 0.52, 0.3], ['perna', 0.12, 0.52, -0.28], ['perna', -0.12, 0.52, -0.28]] },
  javali: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.56, 0.42], ['cauda', 0, 0.55, -0.5], ['perna', 0.16, 0.37, 0.24], ['perna', -0.16, 0.37, 0.24], ['perna', 0.15, 0.37, -0.26], ['perna', -0.15, 0.37, -0.26]] },
  urso: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 1.08, 0.64], ['cauda', 0, 0.95, -0.76], ['perna', 0.25, 0.7, 0.4], ['perna', -0.25, 0.7, 0.4], ['perna', 0.25, 0.7, -0.42], ['perna', -0.25, 0.7, -0.42]] },
  aranha: { partes: [['corpo', 0, 0, 0], ...[0.2, 0.08, -0.05, -0.18].flatMap((z) => [['perna', 0.18, 0.5, z], ['perna', -0.18, 0.5, z]])] },
  dragao: { partes: [['corpo', 0, 0, 0], ['pescoco', 0, 1.42, 0.8], ['asa', 0.38, 1.6, 0.25], ['asa', -0.38, 1.6, 0.25, true], ['perna', 0.42, 1.02, 0.45], ['perna', -0.42, 1.02, 0.45, true], ['perna', 0.42, 1.02, -0.5], ['perna', -0.42, 1.02, -0.5, true], ['cauda', 0, 1.15, -0.8]] },
  galinha: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.42, 0.2], ['asa', 0.16, 0.36, 0], ['asa', -0.16, 0.36, 0, true], ['perna', 0.08, 0.19, 0.02], ['perna', -0.08, 0.19, 0.02]] },
};
const cache = new Map();

export class Criatura {
  constructor(tipo) {
    const d = INIMIGOS[tipo] || { rig: tipo };
    this.rig = d.rig;
    this.grupo = new THREE.Group(); this.corpo = new THREE.Group(); this.grupo.add(this.corpo);
    this.partes = RIGS[d.rig].partes.map(([nome, x, y, z, esp]) => {
      const chave = `${tipo}_${nome}`;
      if (!cache.has(chave)) cache.set(chave, geometrias([{ peca: `${d.rig}_${nome}`, cores: d.rig === 'dragao' ? { ...d.cores, _texturas: { pelo: 'escama', pelo2: 'escama', escuro: 'escama' } } : d.cores }]));
      const g = new THREE.Group(), { fosco, luz } = cache.get(chave);
      g.position.set(x, y, z);
      if (esp) g.scale.x = -1;
      if (fosco) { const m = new THREE.Mesh(fosco, matFosco); m.castShadow = true; g.add(m); }
      if (luz) g.add(new THREE.Mesh(luz, matLuz));
      this.corpo.add(g);
      return { nome, g, x, z };
    });
    this.fase = Math.random() * 6; this.t = Math.random() * 9; this.vel = 0;
  }
  animar(dt, s) {
    const { sin, cos, abs, min, PI } = Math;
    this.t += dt; this.vel += ((s.vel || 0) - this.vel) * min(1, dt * 10);
    const m = min(1.2, this.vel / 4); this.fase += dt * (1.5 + this.vel * 2.2);
    const f = this.fase, a = s.acao ? sin(min(1, s.acao.t) * PI) : 0;
    this.corpo.rotation.set(0, 0, 0); this.corpo.position.set(0, 0, 0); this.corpo.scale.set(1, 1, 1);
    if (this.rig === 'slime') {
      const h = m > 0.05 ? abs(sin(f * 0.8)) : 0, q = m > 0.05 ? 0.82 + h * 0.36 : 1 + sin(this.t * 3) * 0.05;
      this.corpo.position.y = h * 0.4 * m; this.corpo.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q));
      if (a) { this.corpo.position.z = a * 0.6; this.corpo.position.y = a * 0.5; }
    } else {
      let i = 0;
      for (const { nome, g, x } of this.partes) {
        if (nome === 'corpo') continue;
        if (nome === 'cabeca') g.rotation.set(sin(this.t * 1.4) * 0.06 + a * 0.5 - m * 0.05, sin(this.t * 0.6) * 0.15 * (1 - min(1, m)), 0);
        else if (nome === 'cauda') g.rotation.set(this.rig === 'dragao' ? sin(this.t * 1.1) * 0.08 : 0.2, sin(this.t * (this.rig === 'lobo' ? 5 : 1.6)) * 0.3, 0);
        else if (nome === 'asa' && this.rig === 'galinha') g.rotation.z = Math.sign(x) * (0.1 + (m > 0.5 ? abs(sin(this.t * 24)) * 1.3 : abs(sin(this.t * 1.3)) * 0.08));
        else if (nome === 'pescoco') g.rotation.set(sin(this.t * 1.2) * 0.05 + a * 0.55, sin(this.t * 0.7) * 0.14, 0);
        else if (nome === 'asa') g.rotation.z = Math.sign(x) * (0.15 + sin(this.t * (s.voa ? 9 : 1.8)) * (s.voa ? 0.7 : 0.14) + a * 0.5);
        else if (this.rig === 'aranha') { const lado = x > 0 ? 0 : PI, k = Math.floor(i / 2) * 0.42 - 0.62, par = (i % 2) ^ (Math.floor(i / 2) % 2); g.rotation.set(0, lado + (x > 0 ? k : -k) + sin(f * 1.6 + par * PI) * 0.28 * m, (abs(sin(f * 1.6 + par * PI)) * 0.22 * m) + (i < 2 ? a * 0.6 : 0)); i++; }
        else { const par = (i % 2) ^ (i > 1 ? 1 : 0); g.rotation.x = sin(f + par * PI) * 0.7 * m; i++; }
      }
      this.corpo.position.y = abs(cos(f)) * 0.05 * m; this.corpo.position.z = a * 0.35;
      if (a && this.rig !== 'aranha') this.corpo.rotation.x = -a * 0.16;
    }
    if (s.morto) { this.queda = min(1, (this.queda || 0) + dt * 2.6); this.corpo.rotation.z = this.rig === 'slime' ? 0 : (PI / 2) * this.queda ** 2; if (this.rig === 'slime') this.corpo.scale.set(1 + this.queda * 0.5, 1 - this.queda * 0.9, 1 + this.queda * 0.5); }
  }
  limpar() {}
}
/** Um corpo comprido que segue o caminho da cabeca. O corpo vive solto na cena, porque a cabeca gira e ele nao. */
const GOMOS = 15, PASSO = 0.92;
export class Serpente {
  constructor(tipo) {
    const cores = INIMIGOS[tipo]?.cores, G = (peca) => { const g = new THREE.Group(), { fosco, luz } = geometrias([{ peca, cores }]); if (fosco) { const m = new THREE.Mesh(fosco, matFosco); m.castShadow = true; g.add(m); } if (luz) g.add(new THREE.Mesh(luz, matLuz)); return g; };
    this.rig = 'serpente'; this.grupo = new THREE.Group(); this.corpo = new THREE.Group(); this.grupo.add(this.corpo);
    this.cabeca = new THREE.Group(); this.mandibula = G('serpente_mandibula'); this.cabeca.add(G('serpente_cabeca'), this.mandibula); this.corpo.add(this.cabeca);
    this.longo = new THREE.Group(); const gomo = G('serpente_gomo'); this.gomos = Array.from({ length: GOMOS }, (_, i) => { const g = i === GOMOS - 1 ? G('serpente_cauda') : gomo.clone(); g.rotation.order = 'YXZ'; this.longo.add(g); return g; });
    this.t = 0; this.vel = 0; this.ergue = 1; this.pts = null; this.queda = 0;
  }
  animar(dt, s) {
    const { sin, cos, min, max, hypot, atan2, PI } = Math, g = this.grupo, e = g.scale.y || 1, pos = g.position, r = g.rotation.y; this.t += dt; this.vel += ((s.vel || 0) - this.vel) * min(1, dt * 8);
    if (!this.longo.parent && g.parent) g.parent.add(this.longo);
    const a = s.acao ? sin(min(1, s.acao.t) * PI) : 0, morta = s.morto ? (this.queda = min(1, this.queda + dt * 0.8)) : (this.queda = 0);
    this.ergue += ((s.morto ? 0.12 : s.preso ? 0.62 : 1 - min(0.35, this.vel * 0.05)) - this.ergue) * min(1, dt * 4);
    const alto = 2.15 * this.ergue; this.corpo.position.set(sin(this.t * 0.9) * 0.22 * this.ergue, alto - a * 0.9, a * 1.5); this.cabeca.rotation.set(0.12 + sin(this.t * 1.3) * 0.06 + a * 0.35 + (s.preso ? 0.45 : 0) + morta * 0.3, sin(this.t * 0.7) * 0.16, 0); this.mandibula.rotation.x = 0.08 + a * 0.75 + max(0, sin(this.t * 0.5) - 0.8);
    // cada gomo fica a uma distancia fixa do anterior; parada, ela se enrola em volta de si
    const P = PASSO * e; if (!this.pts) this.pts = this.gomos.map((_, i) => ({ x: pos.x - sin(r) * P * (i + 1), z: pos.z - cos(r) * P * (i + 1) }));
    let ax = pos.x + sin(r) * this.corpo.position.z * e * 0.5, az = pos.z + cos(r) * this.corpo.position.z * e * 0.5, ay = pos.y + this.corpo.position.y * e;
    this.gomos.forEach((q, i) => {
      const p = this.pts[i], onda = sin(this.t * (1.1 + this.vel * 0.35) - i * 0.62) * dt * (0.35 + this.vel * 0.22) * e; let dx = p.x - ax, dz = p.z - az, d = hypot(dx, dz) || 0.01; p.x += (-dz / d) * onda; p.z += (dx / d) * onda; dx = p.x - ax; dz = p.z - az; d = hypot(dx, dz) || 0.01;
      const k = min(1, (i + 1) / 4.2), y = pos.y + (0.42 + (alto - 0.1) * (1 - k) ** 1.6 * (1 - a * 0.2)) * e, subida = max(-0.98 * P, min(0.98 * P, ay - y)), plano = Math.sqrt(P * P - subida * subida); p.x = ax + (dx / d) * plano; p.z = az + (dz / d) * plano;
      q.position.set((p.x + ax) / 2, (y + ay) / 2, (p.z + az) / 2); q.rotation.set(-atan2(ay - y, plano), atan2(ax - p.x, az - p.z), 0); const f = e * (i < 2 ? 0.86 + i * 0.07 : i > 9 ? 1 - (i - 9) * 0.08 : 1); q.scale.set(f, f, e); q.position.y -= morta * 0.15 * e;
      ax = p.x; az = p.z; ay = y;
    });
  }
  limpar() { this.longo.removeFromParent(); }
}
/** Bicho manso, com os mesmos movimentos dos inimigos. */
export const criarAnimal = (rig) => new Criatura(rig);
export function criarInimigo(tipo) {
  const d = INIMIGOS[tipo];
  const c = d.rig === 'humano' ? new Boneco().montar(null, { arma: d.arma }, d.especie, d.cores && { ...d.cores, _texturas: d.texturas }) : d.rig === 'serpente' ? new Serpente(tipo) : new Criatura(tipo);
  c.grupo.scale.setScalar(d.escala || 1);
  c.animAtaque = d.rig !== 'humano' ? 'golpe' : d.arma === 'arco' ? 'arco' : d.arma === 'cajado' ? 'magia' : d.arma ? 'corte' : 'pisao';
  return c;
}
