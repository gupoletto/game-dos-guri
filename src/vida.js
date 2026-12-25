// Vida do lugar: borboletas nas flores, bandos no ceu e folhas que o vento leva. So enfeite, roda no aparelho de cada um.
import * as THREE from 'three';
import { REGIOES } from './regioes.js';
import { AGUA, altura, cinzaEm, neveEm } from './terreno.js';

const { sin, cos, hypot, random, PI } = Math, CORES = ['#ffb13d', '#ff7eb0', '#8fb4ff', '#fff3d6', '#c79bff'];
const asa = (pontos) => { const s = new THREE.Shape(); s.moveTo(0, 0); for (const c of pontos) s.bezierCurveTo(...c); const g = new THREE.ShapeGeometry(s, 5); g.rotateX(-PI / 2); return g; };

const _cor = new THREE.Color();

export class Vida {
  constructor(cena) {
    this.g = new THREE.Group(); cena.add(this.g); this.t = random() * 99;
    const ga = asa([[0.02, 0.05, 0.1, 0.12, 0.13, 0.05], [0.14, 0, 0.08, -0.01, 0.06, -0.01], [0.12, -0.03, 0.09, -0.1, 0.05, -0.09], [0.02, -0.08, 0.01, -0.03, 0, 0]]);
    this.borboletas = Array.from({ length: 9 }, (_, i) => { const m = new THREE.MeshLambertMaterial({ color: CORES[i % 5], side: THREE.DoubleSide, emissive: CORES[i % 5], emissiveIntensity: 0.25 }), b = new THREE.Group(), d = new THREE.Mesh(ga, m), e = new THREE.Mesh(ga, m); e.scale.x = -1; b.add(d, e); this.g.add(b); return { b, d, e, x: 0, z: 0, y: 0, a: random() * 6, f: random() * 9, longe: true }; });
    const gp = asa([[0.3, 0.16, 0.75, 0.1, 1.05, -0.12], [0.7, -0.03, 0.35, -0.06, 0, -0.16]]), mp = new THREE.MeshBasicMaterial({ color: '#39424f', side: THREE.DoubleSide });
    this.bando = new THREE.Group(); this.passaros = Array.from({ length: 9 }, (_, i) => { const b = new THREE.Group(), d = new THREE.Mesh(gp, mp), e = new THREE.Mesh(gp, mp); e.scale.x = -1; b.add(d, e); const k = Math.ceil(i / 2), l = i % 2 ? 1 : -1; b.position.set(k * 1.6 * l + random(), random() * 0.8, -k * 1.8 + random()); this.bando.add(b); return { b, d, e, f: random() * 6 }; }); this.g.add(this.bando); this.voo = null;
    const gf = asa([[0.035, 0.03, 0.04, 0.09, 0, 0.13], [-0.04, 0.09, -0.035, 0.03, 0, 0]]); this.nf = 90; this.folhas = new THREE.InstancedMesh(gf, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), this.nf); this.folhas.frustumCulled = false; const c = new THREE.Color(); for (let i = 0; i < this.nf; i++) this.folhas.setColorAt(i, c.set(['#9cb84a', '#d9a53a', '#c9742e', '#f3b6cf', '#7fa83e'][i % 5])); this.g.add(this.folhas);
    this.solta = Array.from({ length: this.nf }, () => ({ x: 1e6, y: 0, z: 0, f: random() * 9, v: 0.5 + random() * 0.6 })); this.o = new THREE.Object3D();
  }
  /** Folhas e petalas da cor das arvores do lugar. */
  _tingir(id) { if (id === this.regiao) return; this.regiao = id; const R = REGIOES[id], l = R?.solta; this.quantas = l ? Math.min(this.nf, Math.round(46 * (R.muitas || 1))) : 0; if (!l) return; for (let i = 0; i < this.nf; i++) this.folhas.setColorAt(i, _cor.set(l[i % l.length])); this.folhas.instanceColor.needsUpdate = true; }
  atualizar(dt, p, noite, neve, brasa, nivel, regiao) {
    const t = (this.t += dt), dia = noite < 0.55, campo = dia && neve < 0.3 && brasa < 0.2; this._tingir(regiao); this.folhas.count = this.quantas || 0; this.folhas.visible = neve < 0.5 && brasa < 0.3 && nivel > 0 && this.quantas > 0; dt = Math.min(dt, 0.1);
    for (const q of this.borboletas) {
      q.b.visible = campo; if (!campo) continue; const d = hypot(q.x - p.x, q.z - p.z);
      if (d > 17 || q.longe) { const a = random() * 6.283, r = 5 + random() * 10; q.x = p.x + sin(a) * r; q.z = p.z + cos(a) * r; q.y = altura(q.x, q.z) + 0.8; q.longe = altura(q.x, q.z) < AGUA || neveEm(q.x, q.z) > 0.4 || cinzaEm(q.x, q.z) > 0.3; if (q.longe) { q.b.visible = false; continue; } }
      q.a += (sin(t * 1.3 + q.f) * 1.8 + sin(t * 2.9 + q.f * 3) * 1.4) * dt; if (d < 1.4) q.a = Math.atan2(q.x - p.x, q.z - p.z); const v = d < 1.4 ? 3 : 0.95; q.x += sin(q.a) * v * dt; q.z += cos(q.a) * v * dt; q.y += (altura(q.x, q.z) + 0.75 + sin(t * 0.9 + q.f) * 0.4 + sin(t * 5.2 + q.f) * 0.1 - q.y) * Math.min(1, dt * 3);
      q.b.position.set(q.x, q.y, q.z); q.b.rotation.set(-0.25, q.a, 0); const bate = 0.25 + (sin(t * 17 + q.f * 5) * 0.5 + 0.5) * 1.1; q.d.rotation.z = bate; q.e.rotation.z = -bate;
    }
    this.bando.visible = dia && !!this.voo; if (dia && !this.voo && random() < dt * 0.06) { const a = random() * 6.283, l = (random() - 0.5) * 50; this.voo = { x: p.x - sin(a) * 120 + cos(a) * l, z: p.z - cos(a) * 120 - sin(a) * l, a, y: p.y + 21 + random() * 12, t: 0 }; }
    if (this.voo) { const v = this.voo; v.t += dt; v.a += sin(t * 0.23) * 0.05 * dt; v.x += sin(v.a) * 8.5 * dt; v.z += cos(v.a) * 8.5 * dt; this.bando.position.set(v.x, v.y + sin(t * 0.5) * 1.2, v.z); this.bando.rotation.y = v.a; if (v.t > 32) this.voo = null; for (const q of this.passaros) { const plana = sin(t * 0.35 + q.f) > 0.35 ? 0.15 : 1, b = 0.12 + sin(t * 8.5 + q.f) * 0.55 * plana; q.d.rotation.z = b; q.e.rotation.z = -b; q.b.position.y += sin(t * 1.3 + q.f) * 0.15 * dt; } }
    if (!this.folhas.visible) return; const o = this.o;
    this.solta.forEach((q, i) => {
      if (Math.abs(q.x - p.x) > 16 || Math.abs(q.z - p.z) > 16) { q.x = p.x + (random() - 0.5) * 30; q.z = p.z + (random() - 0.5) * 30; q.c = altura(q.x, q.z); q.y = q.c + random() * 7; }
      q.y -= q.v * dt; q.x += (0.75 + sin(t * 1.7 + q.f) * 0.7) * dt; q.z += cos(t * 1.4 + q.f) * 0.55 * dt; if (q.y < q.c + 0.02) { q.y = q.c + 5 + random() * 3; q.c = altura(q.x, q.z); }
      o.position.set(q.x, q.y, q.z); o.rotation.set(sin(t * 2.1 + q.f) * 1.1, t * 0.8 + q.f, cos(t * 1.7 + q.f) * 1.1); o.scale.setScalar(Math.min(1.25, Math.max(0, q.y - q.c) * 2)); o.updateMatrix(); this.folhas.setMatrixAt(i, o.matrix);
    }); this.folhas.instanceMatrix.needsUpdate = true;
  }
}
