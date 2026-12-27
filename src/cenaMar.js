// O mar na tela: a agua que anda com o heroi, as ilhas que se montam quando alguem chega perto, os rochedos e o que boia.
import * as THREE from 'three';
import { BOIANDO, GARRAFAS, ILHAS, LEITO, PEDRAS_MAR, agito, ilhaEm, malhaDaIlha, noMar, ondaEm } from './ilhas.js';
import { U, criarMar } from './materiais.js';
import { criarObjeto, matChao } from './modelos.js';
import { ate, pintarChao } from './mundo.js';
import { AGUA, BAUS, OBRAS_DA_ILHA, altura, dentroDeCasa, neveEm, prepararIlha } from './terreno.js';

const { abs, hypot, max, min, sin } = Math, suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Passos da grade, do heroi para fora: fina perto, grossa no horizonte. */
const LINHA = (() => { const l = [0]; for (const [n, p] of [[16, 2.5], [8, 5], [8, 10], [4, 20], [5, 60]]) for (let i = 0; i < n; i++) l.push(l[l.length - 1] + p); return [...l.slice(1).reverse().map((v) => -v), ...l]; })();
const PASSO = 10, V = (...v) => new THREE.Vector3(...v);
/** Cor da agua em cada canto: [raso, fundo]. */
const TOM = {
  poente: [V(0.12, 0.62, 0.60), V(0.010, 0.17, 0.33)], quente: [V(0.16, 0.66, 0.56), V(0.012, 0.20, 0.34)], nascente: [V(0.10, 0.46, 0.50), V(0.010, 0.12, 0.27)], gelado: [V(0.12, 0.44, 0.56), V(0.008, 0.10, 0.22)],
  corais: [V(0.22, 0.78, 0.66), V(0.014, 0.27, 0.40)], nevoa: [V(0.10, 0.24, 0.22), V(0.012, 0.055, 0.065)], dentes: [V(0.14, 0.18, 0.34), V(0.020, 0.028, 0.10)], caldeirao: [V(0.20, 0.34, 0.26), V(0.030, 0.075, 0.11)],
};
export function mar(x, z) { const i = ILHAS.find((q) => TOM[q.id] && hypot(x - q.x, z - q.z) < q.raio * 2.6); return TOM[i ? i.id : abs(x) > abs(z) ? (x < 0 ? 'poente' : 'nascente') : z < 0 ? 'gelado' : 'quente']; }

export class CenaMar {
  constructor(mundo) {
    this.m = mundo; this.amplo = 0; this.fila = []; this.prontas = new Map(); this.t = 0;
    const n = LINHA.length, g = new THREE.BufferGeometry(), pos = new Float32Array(n * n * 3), idx = []; LINHA.forEach((z, j) => LINHA.forEach((x, i) => { const k = (j * n + i) * 3; pos[k] = x; pos[k + 2] = z; if (i + 1 < n && j + 1 < n) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } }));
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); this.fundo = new Float32Array(n * n); g.setAttribute('fundo', new THREE.BufferAttribute(this.fundo, 1)); g.setIndex(idx);
    this.agua = criarMar(g); this.agua.position.y = AGUA; this.agua.visible = false; this.u = this.agua.userData.u; mundo.fora.add(this.agua); const [r, f] = TOM.poente; this.u.uRaso.value.copy(r); this.u.uFundo.value.copy(f); this.vez = 0;
    ate(mundo.plantar(PEDRAS_MAR, 160)); this.soltos = new Map(); this.boias = [...(mundo.boiando || [])]; mundo.boiando = this.boias;
  }
  /** Quanto de mar aberto ha em volta: no mar se enxerga mais longe. Vem antes da neblina. */
  olhar(dt, p, dentro) { const a = dentro ? 0 : suave(376, 440, max(abs(p.x), abs(p.z))); this.amplo += (a - this.amplo) * min(1, dt * 1.2); }
  /** Chao, plantas e coisas de uma ilha. Cede a vez para nao travar a tela. */
  *_montar(i) {
    if (!i.malha) { const it = malhaDaIlha.passos(i); while (!it.next().done) yield; } prepararIlha(i); yield; const M = this.m, h = malhaDaIlha(i), T = 32;
    for (let j = 0; j < h.N; j += T) for (let k = 0; k < h.N; k += T) { const it = pintarChao(h, i.x, i.z, k, j, T); let r = it.next(); while (!r.done) { yield; r = it.next(); } if (r.value.index.count) { const q = new THREE.Mesh(r.value, matChao); q.receiveShadow = true; M.fora.add(q); (i.chao ||= []).push(q); } else r.value.dispose(); }
    yield* M.plantar([...i.natureza, ...i.enfeites]); for (const o of OBRAS_DA_ILHA(i)) { M.erguer(o); if (o.peca === 'portal') M.fontes.push({ x: o.x, z: o.z, y: altura(o.x, o.z) + 1.6, c: '#6fd8ff' }); if (/fogueira|tocha|lanterna/.test(o.peca)) M.fontes.push({ x: o.x, z: o.z, y: altura(o.x, o.z) + 1.4, c: '#ffb65c' }); yield; }
    for (const b of BAUS) if (b.ilha === i.id) { const o = (M.objBaus[b.id] = M.porBau(b)); if (M.bausAbertos.get(b.id)) M.aoMontarBau?.(b, o); } M.colheitaMudou = true; this.vez = 0; this._raso = null;
  }
  /** Deixa pronta agora a ilha deste ponto (portal, carregar o jogo ja numa ilha). */
  garantir(x, z) { for (const i of ILHAS) if (hypot(x - i.x, z - i.z) < i.raio * 2.2) { const f = this.fila.find((q) => q.i === i); if (f) { ate(f.it); this.fila.splice(this.fila.indexOf(f), 1); } else if (!this.prontas.has(i.id)) { this.prontas.set(i.id, 1); ate(this._montar(i)); } } }
  _construir(p) {
    const longe = this.m.q.longe * 1.8 + 60; for (const i of ILHAS) if (!this.prontas.has(i.id) && hypot(p.x - i.x, p.z - i.z) < longe + i.raio) { this.prontas.set(i.id, 1); this.fila.push({ i, it: this._montar(i) }); }
    if (!this.fila.length) return; this.fila.sort((a, b) => hypot(p.x - a.i.x, p.z - a.i.z) - hypot(p.x - b.i.x, p.z - b.i.z)); const f = this.fila[0], d = hypot(p.x - f.i.x, p.z - f.i.z) - f.i.raio, fim = performance.now() + (d < 60 ? 11 : 4); while (performance.now() < fim) if (f.it.next().done) { this.fila.shift(); break; }
  }
  /** Profundidade para a cor da agua. Ilha ainda nao montada conta como fundo. */
  _medir(cx, cz) { const n = LINHA.length, F = this.fundo; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = cx + LINHA[i], z = cz + LINHA[j]; let f; if (abs(x) > 945 || abs(z) > 945) f = 9; else if (x > 1000) f = -1; else { const l = noMar(x, z) && ilhaEm(x, z); f = l && !l.pronta ? 9 : AGUA - altura(x, z); } F[j * n + i] = f; } this.agua.geometry.attributes.fundo.needsUpdate = true; }
  /** Altura da agua em um ponto, com a onda de agora. */
  alturaDa(x, z, fundo = AGUA - altura(x, z)) { return AGUA + ondaEm(x, z, U.uTempo.value, agito(x, z, fundo)); }
  /** [altura, inclina para a frente, inclina de lado] de um casco com proa em `r`. */
  balanco(x, z, r, comp = 2) { const t = U.uTempo.value, f = agito(x, z, AGUA - altura(x, z)), s = Math.sin(r), c = Math.cos(r), q = min(comp, 5), a = ondaEm(x + s * q, z + c * q, t, f), b = ondaEm(x - s * q, z - c * q, t, f), e = ondaEm(x + c * 1.6, z - s * 1.6, t, f), d = ondaEm(x - c * 1.6, z + s * 1.6, t, f); this._o ||= [0, 0, 0]; this._o[0] = (a + b + e + d) / 4; this._o[1] = -(a - b) / (2 * q); this._o[2] = (e - d) / 3.2; return this._o; }
  /** Espuma que fica para tras. */
  rastro(x, z, raio, forca) { const l = this.u.uRastro.value; this.vez = (this.vez + 1) % l.length; l[this.vez].set(x, z, raio, min(1, forca)); }
  atualizar(dt, p) {
    this._construir(p); this.t += dt; const beira = max(abs(p.x), abs(p.z)); this.agua.visible = beira > 372 - this.m.q.longe && !dentroDeCasa(p.x); if (!this.agua.visible) return;
    const cx = Math.round(p.x / PASSO) * PASSO, cz = Math.round(p.z / PASSO) * PASSO; if (this._raso !== cx * 1e4 + cz) { this._raso = cx * 1e4 + cz; this.agua.position.set(cx, AGUA, cz); this._medir(cx, cz); }
    const [r, f] = mar(p.x, p.z), k = min(1, dt * 0.5); this.u.uRaso.value.lerp(r, k); this.u.uFundo.value.lerp(f, k); this.u.uGelo.value += (max(neveEm(p.x, p.z), 0) * suave(-430, -560, p.z) - this.u.uGelo.value) * k;
    for (const q of this.u.uRastro.value) if (q.w > 0) { q.w -= dt * 0.34; q.z += dt * 1.3; }
    this._soltas(p); for (const o of this.boias) if (o.visible) { const w = this.balanco(o.position.x, o.position.z, o.rotation.y, 1); o.position.y = AGUA + w[0] + (o.userData.sobe || 0); o.rotation.x = w[1] * 1.6 + sin(this.t * 0.9 + o.position.x) * 0.04; o.rotation.z = w[2] * 1.6 + sin(this.t * 1.1 + o.position.z) * 0.05; }
  }
  /** Carga e garrafa so existem na cena quando estao perto. `pegos` diz o que ja foi levado. */
  _soltas(p) {
    const longe = this.m.q.longe, agora = Date.now(); for (const [lista, peca, tipo] of [[BOIANDO, 'carga_boiando', 'c'], [GARRAFAS, 'garrafa_boiando', 'g']]) for (const b of lista) { const id = tipo + b.id, tem = this.soltos.get(id), quer = hypot(b.x - p.x, b.z - p.z) < longe && !((this.pegos?.get(id) || 0) > agora);
      if (quer && !tem) { const o = criarObjeto(peca); o.position.set(b.x, AGUA, b.z); o.rotation.order = 'YXZ'; o.rotation.y = b.x; o.scale.setScalar(tipo === 'g' ? 1.7 : 1.1); this.m.fora.add(o); this.boias.push(o); this.soltos.set(id, o); } else if (!quer && tem) { tem.removeFromParent(); this.boias.splice(this.boias.indexOf(tem), 1); this.soltos.delete(id); } }
  }
}
