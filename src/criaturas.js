// Corpo e animacao dos inimigos que nao sao humanoides, com a mesma interface do Boneco.
import * as THREE from 'three';
import { Barco } from './cascos.js';
import { INIMIGOS } from './dados.js';
import { criarObjeto, geometrias, matFosco, matLuz } from './modelos.js';
import { Boneco } from './personagem.js';

// Articulacoes: [parte, x, y, z, espelha]. Precisam bater com ferramentas/modelos/criaturas.py.
const RIGS = {
  slime: { partes: [['corpo', 0, 0, 0]] },
  lobo: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.72, 0.42], ['cauda', 0, 0.62, -0.42], ['perna', 0.13, 0.52, 0.3], ['perna', -0.13, 0.52, 0.3], ['perna', 0.12, 0.52, -0.28], ['perna', -0.12, 0.52, -0.28]] },
  javali: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.56, 0.42], ['cauda', 0, 0.55, -0.5], ['perna', 0.16, 0.37, 0.24], ['perna', -0.16, 0.37, 0.24], ['perna', 0.15, 0.37, -0.26], ['perna', -0.15, 0.37, -0.26]] },
  urso: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 1.08, 0.64], ['cauda', 0, 0.95, -0.76], ['perna', 0.25, 0.7, 0.4], ['perna', -0.25, 0.7, 0.4], ['perna', 0.25, 0.7, -0.42], ['perna', -0.25, 0.7, -0.42]] },
  aranha: { partes: [['corpo', 0, 0, 0], ...[0.2, 0.08, -0.05, -0.18].flatMap((z) => [['perna', 0.18, 0.5, z], ['perna', -0.18, 0.5, z]])] },
  dragao: { partes: [['corpo', 0, 0, 0], ['pescoco', 0, 1.42, 0.8], ['asa', 0.38, 1.6, 0.25], ['asa', -0.38, 1.6, 0.25, true], ['perna', 0.42, 1.02, 0.45], ['perna', -0.42, 1.02, 0.45, true], ['perna', 0.42, 1.02, -0.5], ['perna', -0.42, 1.02, -0.5, true], ['cauda', 0, 1.15, -0.8]] },
  cavalo: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 1.12, 0.46], ['cauda', 0, 1.14, -0.64], ['perna', 0.17, 0.81, 0.34], ['perna', -0.17, 0.81, 0.34], ['perna', 0.17, 0.81, -0.4], ['perna', -0.17, 0.81, -0.4]] },
  capivara: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.66, 0.42], ['cauda', 0, 0.62, -0.62], ['perna', 0.18, 0.32, 0.3], ['perna', -0.18, 0.32, 0.3], ['perna', 0.19, 0.32, -0.34], ['perna', -0.19, 0.32, -0.34]] },
  guara: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 1.12, 0.4], ['cauda', 0, 1.02, -0.5], ['perna', 0.13, 0.87, 0.3], ['perna', -0.13, 0.87, 0.3], ['perna', 0.12, 0.87, -0.34], ['perna', -0.12, 0.87, -0.34]] },
  tatu: { partes: [['corpo', 0, 0, 0], ['bola', 0, 0.3, 0], ['cabeca', 0, 0.27, 0.32], ['cauda', 0, 0.26, -0.38], ['perna', 0.14, 0.19, 0.2], ['perna', -0.14, 0.19, 0.2], ['perna', 0.14, 0.19, -0.2], ['perna', -0.14, 0.19, -0.2]] },
  boto: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.02, 0.26], ['asa', 0.17, -0.05, 0.08], ['asa', -0.17, -0.05, 0.08, true], ['cauda', 0, 0.02, -0.42]] },
  arara: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.16, 0.06], ['asa', 0.1, 0.09, 0], ['asa', -0.1, 0.09, 0, true], ['cauda', 0, -0.1, -0.08]] },
  raposa: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.52, 0.3], ['cauda', 0, 0.46, -0.28], ['cauda', 0.07, 0.44, -0.27], ['cauda', -0.07, 0.44, -0.27], ['perna', 0.1, 0.36, 0.2], ['perna', -0.1, 0.36, 0.2], ['perna', 0.09, 0.36, -0.18], ['perna', -0.09, 0.36, -0.18]] },
  onca: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.98, 0.5], ['cauda', 0, 0.9, -0.56], ['perna', 0.17, 0.74, 0.36], ['perna', -0.17, 0.74, 0.36], ['perna', 0.17, 0.74, -0.4], ['perna', -0.17, 0.74, -0.4]] },
  mula: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 1.52, 0.65], ['cauda', 0, 1.08, -0.6], ['perna', 0.17, 0.78, 0.34], ['perna', -0.17, 0.78, 0.34], ['perna', 0.17, 0.78, -0.4], ['perna', -0.17, 0.78, -0.4]] },
  // do mar e das ilhas
  caranguejo: { partes: [['corpo', 0, 0, 0], ['garra', 0.4, 0.42, 0.24], ['garra', -0.4, 0.42, 0.24, true], ...[0.17, 0, -0.17].flatMap((z) => [['perna', 0.36, 0.33, z], ['perna', -0.36, 0.33, z]])] },
  gaviao: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.14, 0.3], ['asa', 0.14, 0.08, 0.04], ['asa', -0.14, 0.08, 0.04, true], ['cauda', 0, 0.02, -0.34]] },
  morsa: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.66, 0.5], ['asa', 0.44, 0.34, 0.2], ['asa', -0.44, 0.34, 0.2, true], ['cauda', 0, 0.24, -0.96]] },
  aguaviva: { partes: [['corpo', 0, 0, 0], ...[0, 1, 2, 3, 4, 5].map((i) => ['braco', Math.cos(i * 1.047) * 0.3, 0.08, Math.sin(i * 1.047) * 0.3])] },
  tubarao: { partes: [['corpo', 0, 0, 0], ['mandibula', 0, -0.08, 0.64], ['cauda', 0, 0.04, -1.12]] },
  salamandra: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.34, 0.46], ['cauda', 0, 0.32, -0.44], ['perna', 0.23, 0.26, 0.28], ['perna', -0.23, 0.26, 0.28], ['perna', 0.23, 0.26, -0.28], ['perna', -0.23, 0.26, -0.28]] },
  vento: { partes: [['corpo', 0, 0, 0], ['argola', 0, 0.12, 0], ['argola', 0, 0.52, 0], ['argola', 0, 0.94, 0], ['mao', 0.66, 1.34, 0.14], ['mao', -0.66, 1.34, 0.14, true]] },
  mimico: { partes: [['corpo', 0, 0, 0], ['tampa', 0, 0.46, -0.3], ['lingua', 0, 0.4, 0.05]] },
  mae: { partes: [['corpo', 0, 0, 0], ['mao', 0.92, 0.36, 0.22], ['mao', -0.92, 0.36, 0.22, true]] },
  galinha: { partes: [['corpo', 0, 0, 0], ['cabeca', 0, 0.42, 0.2], ['asa', 0.16, 0.36, 0], ['asa', -0.16, 0.36, 0, true], ['perna', 0.08, 0.19, 0.02], ['perna', -0.08, 0.19, 0.02]] },
};
/** Movimento de cada bicho do mar e das ilhas: ninguem anda como lobo. `o`: tempo, passada, velocidade, recuo (junta) e bote do ataque. */
const { sin, cos, abs, min, max, PI } = Math, lado = Math.sign;
const DO_MAR = {
  // anda de lado, com as garras para cima; so vira de frente para beliscar
  caranguejo(c, o) {
    c.vira = (c.vira || 0) + ((o.acao ? 0 : min(1, o.v * 0.8) * 1.25) - (c.vira || 0)) * min(1, o.d * 9); c.corpo.rotation.y = c.vira; c.corpo.rotation.z += sin(o.f * 1.9) * 0.05 * o.m; let i = 0;
    c.corpo.position.y = abs(sin(o.f * 1.9)) * 0.05 * o.m + sin(o.t * 2.2) * 0.012 + sin(min(1, max(0, (o.q - 0.3) / 0.35)) * PI) * (o.acao ? 0.2 : 0); c.corpo.position.z = o.bote * 0.5 - o.junta * 0.3;
    for (const { nome, g, x } of c.partes) {
      if (nome === 'garra') { const l = lado(x), bel = max(0, sin(o.t * 2.6 + l * 0.8)) ** 6; g.rotation.set(-0.35 - o.junta * 1.9 + o.bote * 0.75 + sin(o.t * 1.6 + l) * 0.12 - bel * 0.25, l * (-0.1 + o.bote * 0.45 - o.junta * 0.7), l * bel * 0.2); }
      else if (nome === 'perna') { const n = i >> 1, l = x > 0 ? 0 : PI, k = (n - 1) * 0.42, fase = o.f * 1.9 + n * 2.1 + (x > 0 ? 0 : PI), erg = max(0, sin(fase)); g.rotation.set(0, l + (x > 0 ? k : -k), erg * 0.42 * o.m - cos(fase) * 0.16 * o.m + sin(o.t * 1.7 + i) * 0.02); i++; }
    }
  },
  // paira, bate as asas e mergulha com as garras na frente
  gaviao(c, o) {
    const bat = o.t * (o.v > 1 ? 8.5 : 6.2), plana = max(0, sin(o.t * 0.5)) * min(1, o.v / 5) * (o.acao ? 0 : 1), B = (sin(bat) + sin(bat * 2 - 0.7) * 0.25) * (1 - plana * 0.85);
    c.corpo.position.y = o.voa * (1 - o.bote * 0.72 + o.junta * 0.45) + sin(o.t * 1.7) * 0.1 - B * 0.05; c.corpo.position.z = o.bote * 0.75 - o.junta * 0.35; c.corpo.rotation.x += min(0.35, o.v * 0.05) - o.bote * 0.55 - o.junta * 0.35;
    for (const { nome, g, x } of c.partes) {
      if (nome === 'asa') { g.rotation.z = lado(x) * (0.12 + B * 0.75 + o.junta * 0.7 - o.bote * 0.25); g.rotation.x = cos(bat) * 0.2; g.rotation.y = -lado(x) * o.bote * 0.5; }
      else if (nome === 'cabeca') g.rotation.set(-c.corpo.rotation.x * 0.7 + sin(o.t * 2.1) * 0.05, o.olha, 0); else if (nome === 'cauda') g.rotation.set(0.1 + sin(bat) * 0.1 + o.bote * 0.5, o.cauda * 0.6, 0);
    }
  },
  // pancadas de barriga: ergue a frente, joga o corpo e bate as nadadeiras
  morsa(c, o) {
    const p = o.f * 0.9, sobe = max(0, sin(p)), cai = max(0, -sin(p)); c.corpo.position.y = sobe * 0.14 * o.m + sin(min(1, max(0, (o.q - 0.3) / 0.35)) * PI) * (o.acao ? 0.25 : 0); c.corpo.position.z = sobe * 0.12 * o.m + o.bote * 0.5 - o.junta * 0.25; c.corpo.rotation.x += (-sobe * 0.22 + cai * 0.1) * o.m - o.junta * 0.45 + o.bote * 0.3;
    const mole = 1 + sin(o.t * 1.6) * 0.015 + cai * 0.06 * o.m; c.corpo.scale.set(mole, 2 - mole, 1);
    for (const { nome, g, x } of c.partes) {
      if (nome === 'asa') g.rotation.set(-sobe * 0.7 * o.m + o.junta * 0.9 - o.bote * 0.8, 0, lado(x) * (sobe * 0.35 * o.m + o.junta * 0.9 + sin(o.t * 1.4) * 0.04)); else if (nome === 'cauda') g.rotation.set(sin(p - 0.8) * 0.35 * o.m, o.cauda + sin(o.t * 1.2) * 0.12, 0);
      else if (nome === 'cabeca') g.rotation.set(-c.corpo.rotation.x * 0.6 + sin(o.t * 1.3) * 0.05 - o.junta * 0.5 + o.bote * 0.7, o.olha, sin(o.t * 0.7) * 0.05);
    }
  },
  // o sino fecha, empurra e abre; os bracos vem atrasados
  aguaviva(c, o) {
    const pulso = (sin(o.t * 2.6) + sin(o.t * 5.2 - 0.9) * 0.3) * 0.5 + o.junta * 0.9 - o.bote * 0.6; c.corpo.position.y = 0.16 + sin(o.t * 2.6 - 0.8) * 0.12 + o.junta * 0.35 + o.bote * 0.1; c.corpo.position.z = o.bote * 0.45; c.corpo.rotation.x += min(0.4, o.v * 0.08); let i = 0;
    for (const { nome, g } of c.partes) if (nome === 'corpo') { const k = 1 - pulso * 0.14; g.scale.set(k, 1 + pulso * 0.17, k); } else { const a = i * 1.047; g.rotation.set(sin(o.t * 2.1 - 0.7 + i) * 0.16 + (0.18 + o.bote * 1.5) * -sin(a) + o.v * 0.06, 0, cos(a) * (0.18 + o.bote * 1.5) + sin(o.t * 1.7 + i * 1.3) * 0.16); g.scale.y = 1 + sin(o.t * 2.6 - 1.4) * 0.12 + o.bote * 0.5; i++; }
  },
  // so a barbatana aparece; no bote o corpo inteiro sai da agua
  tubarao(c, o) {
    const nada = o.t * (2.6 + o.v * 0.7), salta = o.acao ? sin(min(1, max(0, (o.q - 0.2) / 0.55)) * PI) : 0; c.corpo.position.y = -0.62 + sin(o.t * 0.9) * 0.05 + salta * 0.95; c.corpo.position.z = o.bote * 1.1 - o.junta * 0.5; c.corpo.rotation.x += -salta * 0.55 + (o.q > 0.55 && o.acao ? (o.q - 0.55) * 1.7 : 0); c.corpo.rotation.y = sin(nada) * 0.09; c.corpo.rotation.z += sin(nada) * 0.05;
    for (const { nome, g } of c.partes) if (nome === 'cauda') g.rotation.y = -sin(nada - 0.9) * (0.3 + 0.12 * o.m) + o.cauda; else if (nome === 'mandibula') g.rotation.x = 0.06 + (o.acao ? sin(min(1, o.q / 0.6) * PI) * 0.75 : max(0, sin(o.t * 0.8)) * 0.06);
  },
  // corre serpenteando, com o corpo e o rabo em S
  salamandra(c, o) {
    const S = sin(o.f * 0.9); c.corpo.rotation.y = S * 0.2 * o.m; c.corpo.position.y = abs(cos(o.f * 0.9)) * 0.03 * o.m - o.junta * 0.08 + sin(min(1, max(0, (o.q - 0.3) / 0.35)) * PI) * (o.acao ? 0.3 : 0); c.corpo.position.z = o.bote * 0.6 - o.junta * 0.3; c.corpo.rotation.x += o.junta * 0.12 - o.bote * 0.2; let i = 0;
    for (const { nome, g, x } of c.partes) {
      if (nome === 'cabeca') g.rotation.set(sin(o.t * 1.6) * 0.06 + o.bote * 0.4 - o.junta * 0.7, o.olha - S * 0.34 * o.m, 0); else if (nome === 'cauda') g.rotation.set(0.05 + o.junta * 0.5, -sin(o.f * 0.9 - 1) * 0.55 * o.m + sin(o.t * 1.5) * 0.24 + o.cauda, 0);
      else if (nome === 'perna') { const p = o.f * 0.9 + ((i % 2) ^ (i > 1 ? 1 : 0)) * PI; g.rotation.set(sin(p) * 0.75 * o.m, 0, lado(x) * (0.42 + max(0, cos(p)) * 0.4 * o.m)); i++; }
    }
  },
  // tres argolas girando em alturas diferentes; as maos soltas empurram o vento
  // um bau que anda aos pulinhos, batendo a tampa; no bote abre inteiro e poe a lingua para fora
  mimico(c, o) {
    const p = o.f * 1.1, pulo = max(0, sin(p)) * o.m, boca = o.acao ? sin(min(1, o.q / 0.62) * PI) * 1.25 : 0.16 + max(0, sin(o.t * 5.2)) * 0.22 + pulo * 0.4; c.corpo.position.y = pulo * 0.3 + sin(min(1, max(0, (o.q - 0.3) / 0.35)) * PI) * (o.acao ? 0.45 : 0); c.corpo.position.z = o.bote * 0.7 - o.junta * 0.3; c.corpo.rotation.x += o.junta * -0.35 + o.bote * 0.35; c.corpo.rotation.z += sin(p * 0.5) * 0.14 * o.m;
    for (const { nome, g } of c.partes) if (nome === 'tampa') g.rotation.x = -boca; else if (nome === 'lingua') { g.rotation.set(-0.1 + sin(o.t * 6) * 0.12, sin(o.t * 3.1) * 0.3, 0); const k = 0.35 + min(1, boca) * 0.75 + o.bote * 0.6; g.scale.set(1, 1, k); }
  },
  vento(c, o) {
    c.corpo.position.y = 0.12 + sin(o.t * 1.8) * 0.09 + o.junta * 0.2; c.corpo.position.z = o.bote * 0.3; c.corpo.rotation.x += min(0.35, o.v * 0.05); let i = 0;
    for (const { nome, g, x } of c.partes) {
      if (nome === 'argola') { const k = [0.42, 0.72, 1.05][i] * (1 + sin(o.t * 3 + i) * 0.06 + o.junta * 0.25); g.rotation.y = o.t * (7.5 - i * 1.5) * (i % 2 ? -1 : 1) * 1 + i; g.rotation.x = sin(o.t * 1.3 + i * 2) * 0.16; g.scale.set(k, 1.4, k); g.position.x = sin(o.t * 2.2 + i * 1.4) * 0.07; i++; }
      else if (nome === 'mao') { const l = lado(x); g.position.set(x + l * (o.junta * 0.25 - o.bote * 0.3), 1.34 + sin(o.t * 2 + l) * 0.09 + o.junta * 0.35, 0.14 - o.junta * 0.45 + o.bote * 0.75); g.rotation.set(-o.junta * 1.1 - o.bote * 1.1, 0, 0); }
      else g.rotation.set(o.bote * 0.12, o.olha * 0.8, sin(o.t * 1.1) * 0.06);
    }
  },
};
const cache = new Map();

export class Criatura {
  constructor(tipo, cores = null) {
    const d = cores ? { rig: tipo, cores } : INIMIGOS[tipo] || { rig: tipo };
    this.rig = d.rig; this.tipo = cores ? null : tipo;
    this.grupo = new THREE.Group(); this.corpo = new THREE.Group(); this.grupo.add(this.corpo);
    this.partes = RIGS[d.rig].partes.map(([nome, x, y, z, esp]) => {
      const chave = `${tipo}_${nome}${cores ? JSON.stringify(cores) : ''}`;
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
    const d = min(dt, 0.05), M = (this.m ||= { empina: [0, 0], deita: [0, 0], amassa: [0, 0], cauda: [0, 0], olha: [0, 0] });
    const mola = (m, alvo, forca, freio) => { m[1] += ((alvo - m[0]) * forca - m[1] * freio) * d; m[0] += m[1] * d; return m[0]; };
    const antes = this.vel; this.t += dt; this.vel += ((s.vel || 0) - this.vel) * (1 - Math.exp(-dt * 9)); const v = this.vel, m = min(1.2, v / 4), t = this.t, galope = min(1, max(0, (v - 3.2) / 2));
    this.fase += dt * (v > 0.05 ? 3 + v * 2.1 : 0) * (this.ritmo || 1); const f = this.fase;
    // ataque: recua, salta para a frente e volta. Nada de senoide simetrica.
    const q = s.acao ? min(1, s.acao.t) : 0, a = !s.acao ? 0 : q < 0.34 ? -0.42 * (1 - (1 - q / 0.34) ** 2) : q < 0.52 ? -0.42 + 1.42 * (1 - (1 - (q - 0.34) / 0.18) ** 3) : 1 - ((q - 0.52) / 0.48) ** 2 * (3 - 2 * ((q - 0.52) / 0.48)), bote = max(0, a), junta = max(0, -a);
    const giro = this.grupo.rotation.y; let dg = giro - (this.giroAntes ?? giro); this.giroAntes = giro; dg = Math.atan2(sin(dg), cos(dg));
    const curva = max(-3, min(3, dg / max(dt, 0.004))), deita = mola(M.deita, -curva * 0.045 * min(1, v / 3), 80, 14), empina = mola(M.empina, -(v - antes) / max(dt, 0.004) * 0.008 - (s.rampa?.[0] || 0) * 0.75, 70, 13), cauda = mola(M.cauda, -curva * 0.28, 40, 6);
    this.corpo.rotation.set(empina, 0, deita); this.corpo.position.set(0, 0, 0); this.corpo.scale.set(1, 1, 1); const resp = sin(t * 2.1) * 0.012;
    if (this.rig === 'slime' || this.rig === 'mae') { // pulo de geleia: achata, estica no ar e balanca ao cair
      const lerdo = this.rig === 'mae' ? 0.45 : 1, c = (f * 0.16) % 1, anda = min(1, v * 1.6), ar = c > 0.28 && c < 0.82 ? sin(((c - 0.28) / 0.54) * PI) : 0, prep = c < 0.28 ? sin((c / 0.28) * PI) : c > 0.82 ? sin(((c - 0.82) / 0.18) * PI) * 0.8 : 0;
      const k = 1 + (sin(t * 3 * lerdo) * 0.045) * (1 - anda) + (ar * 0.24 - prep * 0.26) * anda * lerdo - junta * 0.75 * lerdo + (s.acao && q < 0.52 && a > 0 ? a * 0.3 : 0) + (q >= 0.52 ? -sin((q - 0.52) * 14) * 0.22 * (1 - q) * 2 : 0);
      this.corpo.position.y = ar * 0.42 * anda * lerdo + (s.acao ? sin(min(1, max(0, (q - 0.3) / 0.3)) * PI) * 0.55 : 0); this.corpo.position.z = a * 0.6; this.corpo.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); this.corpo.rotation.z += sin(t * 2.3) * 0.03;
      if (this.rig === 'mae') for (const { nome, g, x } of this.partes) if (nome === 'mao') { const l = Math.sign(x); g.position.set(x - l * bote * 0.35, 0.36 + sin(t * 1.7 + l) * 0.05 + junta * 1.5 + ar * 0.15 - bote * 0.2, 0.22 + bote * 0.55 - junta * 0.2); g.rotation.set(-junta * 1.4 + bote * 0.9 + sin(t * 1.3 + l) * 0.1, 0, 0); }
    } else if (DO_MAR[this.rig]) { DO_MAR[this.rig](this, { t, f, v, m, d, dt, q, bote, junta, olha: mola(M.olha, s.olha ? max(-0.9, min(0.9, s.olha[0])) : sin(t * 0.6) * 0.16, 50, 12), deita, cauda, acao: !!s.acao, voa: INIMIGOS[this.tipo]?.voa || 0, preso: s.preso });
    } else {
      let i = 0; const olha = mola(M.olha, s.olha ? max(-0.9, min(0.9, s.olha[0])) : sin(t * 0.6) * 0.16 * (1 - min(1, m)), 50, 12), quica = galope * sin(f), trote = abs(cos(f)) * (1 - galope);
      for (const { nome, g, x, z } of this.partes) {
        if (this.rig === 'tatu') { const bola = !!s.bola; g.visible = (nome === 'bola') === bola; if (nome === 'bola') { g.rotation.x += dt * 16; continue; } }
        if (nome === 'corpo') { g.scale.set(1 + resp, 1 + resp, 1); continue; }
        if (this.rig === 'mula' && nome === 'cabeca') { g.scale.set(1 + sin(t * 17) * 0.09, 1 + sin(t * 13 + 1) * 0.14 + bote * 0.5 + (s.sobe || 0), 1 + sin(t * 19 + 2) * 0.09); g.rotation.set(-min(0.9, v * 0.09) + sin(t * 9) * 0.07, 0, sin(t * 7.3) * 0.09 + deita); continue; }
        if (this.rig === 'boto') { if (nome === 'cauda') g.rotation.x = sin(t * (3 + v * 0.8)) * (0.25 + 0.2 * m); else if (nome === 'asa') g.rotation.z = Math.sign(x) * (-0.25 + sin(t * 2.6) * 0.3); else g.rotation.set(sin(t * 1.4) * 0.06 + bote * 0.3, olha * 0.7, 0); continue; }
        if (nome === 'cabeca') g.rotation.set((this.come = (this.come || 0) + ((s.come ? 0.85 + sin(t * 9) * 0.12 : 0) - (this.come || 0)) * min(1, d * 9)) + sin(t * 1.4) * 0.05 + bote * 0.45 - junta * 0.55 - empina * 0.6 + cos(f - 0.6) * 0.1 * m * (this.rig === 'galinha' ? 2.6 : 1), olha + deita, sin(t * 0.8) * 0.03);
        else if (nome === 'cauda') g.rotation.set(this.rig === 'dragao' ? sin(t * 1.1) * 0.08 - bote * 0.2 : 0.2 - galope * 0.35 + cos(f - 1) * 0.12 * m, cauda + sin(t * (this.rig === 'lobo' || s.feliz ? (s.feliz ? 13 : 4.4) : 1.6) + x * 9) * 0.26 + x * 7, 0);
        else if (nome === 'asa' && this.rig === 'galinha') g.rotation.z = Math.sign(x) * (0.1 + (m > 0.5 ? abs(sin(t * 24)) * 1.3 : abs(sin(t * 1.3)) * 0.08));
        else if (nome === 'pescoco') g.rotation.set(sin(t * 1.2) * 0.06 + bote * 0.6 - junta * 0.5, sin(t * 0.7) * 0.14 + deita, sin(t * 0.9) * 0.04);
        else if (nome === 'asa') { const bat = t * (s.voa ? 9 : 1.8); g.rotation.z = Math.sign(x) * (0.15 + (sin(bat) + sin(bat * 2 - 0.7) * 0.22) * (s.voa ? 0.68 : 0.13) + bote * 0.5 + junta * 0.9); g.rotation.x = cos(bat) * (s.voa ? 0.16 : 0.03); }
        else if (this.rig === 'aranha') { const lado = x > 0 ? 0 : PI, k = Math.floor(i / 2) * 0.42 - 0.62, par = ((i % 2) ^ (Math.floor(i / 2) % 2)) * PI + Math.floor(i / 2) * 0.22, erg = max(0, sin(f * 1.6 + par)); g.rotation.set(0, lado + (x > 0 ? k : -k) - cos(f * 1.6 + par) * 0.3 * m, erg * 0.32 * m + sin(t * 1.7 + i) * 0.025 + (i < 2 ? bote * 0.5 + junta * 1.1 : 0)); i++; }
        else { // trote em diagonal; correndo, as patas da frente e as de tras vao juntas
          const frente = i < 2, par = ((i % 2) ^ (i > 1 ? 1 : 0)) * PI * (1 - galope) + galope * (frente ? 0 : PI * 0.85) + (i % 2) * galope * 0.35, p = f + par; g.rotation.x = (sin(p) + sin(p * 2) * 0.16) * (0.58 + galope * 0.26) * m - (frente ? junta * 0.5 - bote * 0.85 : -junta * 0.3 + bote * 0.35); g.rotation.z = -deita; g.position.y = (g.userData.y ??= g.position.y) + max(0, cos(p)) * 0.045 * m; i++;
        }
      }
      this.corpo.position.y = trote * 0.045 * m + galope * (0.05 + sin(f + 0.5) * 0.06) - junta * 0.07 + sin(min(1, max(0, (q - 0.3) / 0.35)) * PI) * (s.acao ? 0.16 : 0); this.corpo.position.z = a * 0.42; this.corpo.rotation.x += quica * 0.11 - (this.rig !== 'aranha' ? bote * 0.14 - junta * 0.12 : 0);
    }
    const am = max(-0.25, min(0.25, mola(M.amassa, 0, 220, 14))); this.corpo.scale.y *= 1 + am; this.corpo.scale.x *= 1 - am * 0.5; this.corpo.scale.z *= 1 - am * 0.5;
    if (s.morto) { const q0 = (this.queda = min(1, (this.queda || 0) + dt * 2.1)), k = q0 < 0.75 ? (q0 / 0.75) ** 2 : 1 - sin(((q0 - 0.75) / 0.25) * PI) * 0.06; const mole = this.rig === 'slime' || this.rig === 'mae' || this.rig === 'vento'; this.corpo.rotation.set(0, 0, mole ? 0 : (PI / 2) * k * (this.rig === 'caranguejo' || this.rig === 'tubarao' ? 2 : 1)); if (mole) this.corpo.scale.set(1 + k * 0.6, max(0.08, 1 - k * 0.92), 1 + k * 0.6); else this.corpo.position.set(0, sin(k * PI) * 0.12 + (this.rig === 'caranguejo' ? k * 0.55 : INIMIGOS[this.tipo]?.agua ? -k * 1.3 : (INIMIGOS[this.tipo]?.voa || 0) * (1 - k) + (this.rig === 'gaviao' ? 0.15 : 0)), 0); } else this.queda = 0;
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
    const { hypot, atan2 } = Math, g = this.grupo, e = g.scale.y || 1, pos = g.position, r = g.rotation.y; this.t += dt; this.vel += ((s.vel || 0) - this.vel) * min(1, dt * 8);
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
/** Ariete: um carro coberto empurrado por ninguem visivel, com o tronco que balanca para bater. */
class Ariete {
  constructor() { this.rig = 'ariete'; this.grupo = new THREE.Group(); this.corpo = new THREE.Group(); this.grupo.add(this.corpo); const G = (n) => criarObjeto(n, null, { material: matFosco }); this.tronco = G('ariete_tronco'); this.tronco.position.y = 1.78; this.rodas = [[0.86, 0.95], [-0.86, 0.95], [0.86, -0.95], [-0.86, -0.95]].map(([x, z]) => { const r = G('ariete_roda'); r.position.set(x, 0.46, z); return r; }); this.corpo.add(G('ariete_carro'), this.tronco, ...this.rodas); this.t = Math.random() * 9; this.b = 0; this.v = 0; }
  animar(dt, s) {
    const d = Math.min(dt, 0.05); this.t += dt; for (const r of this.rodas) r.rotation.x += (s.vel || 0) * dt * 2.2; const a = s.acao, k = a ? (a.t < 0.45 ? -0.62 * Math.sin((a.t / 0.45) * Math.PI / 2) : a.t < 0.6 ? -0.62 + ((a.t - 0.45) / 0.15) * 1.35 : 0.73 * (1 - (a.t - 0.6) / 0.4)) : Math.sin(this.t * 2.4) * 0.05 * (1 + (s.vel || 0));
    this.v += ((k - this.b) * 420 - this.v * 26) * d; this.b += this.v * d; this.tronco.position.z = this.b * 1.1; this.tronco.rotation.x = -this.b * 0.28; this.corpo.rotation.z = Math.sin(this.t * 7) * 0.012 * (s.vel || 0); this.corpo.position.z = a && a.t > 0.55 && a.t < 0.75 ? 0.08 : 0;
    if (s.morto) { this.morre = Math.min(1, (this.morre || 0) + dt * 1.6); this.corpo.rotation.z = this.morre * this.morre * 1.15; this.corpo.position.y = -this.morre * 0.25; }
  }
}
/** Cabeca que boia e seis tentaculos que saem da agua em volta. Cada tentaculo e uma fila de gomos numa malha so. */
const BRACOS = 6, NOS = 10, _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _r = new THREE.Matrix4(), _v = new THREE.Vector3();
class Kraken {
  constructor(tipo) {
    const cores = INIMIGOS[tipo].cores; this.rig = 'kraken'; this.grupo = new THREE.Group(); this.corpo = new THREE.Group(); this.grupo.add(this.corpo); this.cabeca = criarObjeto('kraken_cabeca', cores); this.corpo.add(this.cabeca);
    const { fosco } = geometrias([{ peca: 'kraken_gomo', cores }]); this.tent = new THREE.InstancedMesh(fosco, matFosco, BRACOS * NOS); this.tent.frustumCulled = false; this.tent.castShadow = true; this.corpo.add(this.tent); this.t = 0; this.vel = 0; this.queda = 0; this.sobe = 0; this.animar(0.01, {});
  }
  animar(dt, s) {
    const d = min(dt, 0.05); this.t += dt; const t = this.t, q = s.acao ? min(1, s.acao.t) : 0, a = s.acao ? (q < 0.45 ? -sin((q / 0.45) * PI / 2) : q < 0.62 ? -1 + ((q - 0.45) / 0.17) * 2 : 1 - (q - 0.62) / 0.38) : 0, junta = max(0, -a), bote = max(0, a); this.sobe = min(1, this.sobe + d * 0.7);
    if (s.morto) this.queda = min(1, this.queda + dt * 0.6); else this.queda = 0; const afunda = this.queda ** 1.5 * 5 + (1 - this.sobe) ** 2 * 5; this.corpo.position.y = sin(t * 0.9) * 0.16 - afunda; this.cabeca.rotation.set(sin(t * 0.7) * 0.05 + bote * 0.2 - junta * 0.12, s.olha ? max(-0.7, min(0.7, s.olha[0])) : sin(t * 0.4) * 0.2, sin(t * 0.55) * 0.05 + this.queda * 0.7); this.cabeca.scale.setScalar(1 + sin(t * 1.4) * 0.015);
    for (let b = 0; b < BRACOS; b++) {
      const az = (b + 0.5) * (PI * 2 / BRACOS), frente = cos(az) > 0.4, soco = frente ? 1 : 0.25, L = 2.7 + (b % 2) * 0.7; _m.makeRotationY(az); _m.multiply(_n.makeTranslation(0, -1.1, L)); _m.multiply(_r.makeRotationX(-0.1 - junta * 0.35 * soco + bote * 1.05 * soco + sin(t * 0.8 + b * 1.7) * 0.1 + (s.preso ? 0.3 : 0)));
      for (let i = 0; i < NOS; i++) {
        const k = i / (NOS - 1), g = (1.05 - k * 0.8) * 1.05, curva = 0.05 + k * 0.42 * (1 - bote * 0.75 * soco) + sin(t * 1.5 - i * 0.55 + b * 2.1) * 0.13 - junta * 0.12 * soco; _m.multiply(_r.makeRotationX(curva)); _m.multiply(_r.makeRotationZ(sin(t * 1.1 - i * 0.4 + b) * 0.07)); this.tent.setMatrixAt(b * NOS + i, _n.copy(_m).scale(_v.set(g, 0.92, g))); _m.multiply(_r.makeTranslation(0, 0.92, 0));
      }
    }
    this.tent.instanceMatrix.needsUpdate = true;
  }
  limpar() { this.tent.dispose(); }
}
export function criarInimigo(tipo) {
  const d = INIMIGOS[tipo];
  const c = d.rig === 'humano' ? new Boneco().montar(null, { arma: d.arma }, d.especie, d.cores && { ...d.cores, _texturas: d.texturas }) : d.rig === 'serpente' ? new Serpente(tipo) : d.rig === 'ariete' ? new Ariete() : d.rig === 'kraken' ? new Kraken(tipo) : d.rig === 'navio' ? new Barco(d.barco, tipo === 'navio_fantasma' ? 'fantasma' : 'pirata') : new Criatura(tipo);
  if (d.leva) { const o = criarObjeto(d.leva, null, { material: matFosco }); o.position.set(0, 0.02, -0.42); o.rotation.x = -0.12; o.scale.setScalar(1.05); c.j.tronco.add(o); c.carga = o; }
  c.grupo.scale.setScalar(d.escala || 1);
  c.animAtaque = d.rig !== 'humano' ? 'golpe' : d.arma === 'arco' || d.arma === 'besta' ? 'arco' : d.arma === 'cajado' ? 'magia' : d.arma ? 'corte' : 'pisao';
  return c;
}
