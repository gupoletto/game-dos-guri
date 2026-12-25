// O podio da praca, com os tres melhores da semana em pessoa, e a coroa que flutua sobre eles.
import * as THREE from 'three';
import { criarObjeto } from './modelos.js';
import { Boneco } from './personagem.js';
import { LUGAR } from './pontos.js';
import { PODIO, altura } from './terreno.js';

const LADOS = [[0, 0.78], [-1.25, 0.5], [1.25, 0.32]], GESTO = ['comemorar', 'acenar', null];
/** Coroa pequena acima da cabeca. lugar: 1, 2 ou 3; qualquer outra coisa tira. */
export function coroar(b, lugar, t, alto = 1) {
  if (b._lugar !== lugar) { b._coroa?.removeFromParent(); b._coroa = null; b._lugar = lugar; if (lugar >= 1 && lugar <= 3) { const o = criarObjeto('cabeca_coroa', { ouro: LUGAR[lugar - 1].cor }, { sombra: false }); o.children.forEach((m) => { m.position.y = -0.5; }); o.scale.setScalar(lugar === 1 ? 0.62 : 0.5); b._coroa = o; b.grupo.add(o); } }
  if (b._coroa) { b._coroa.position.y = 1.84 * alto + Math.sin(t * 2.2) * 0.035; b._coroa.rotation.y = t * 0.9; }
}
export class Podio {
  constructor(cena) { this.cena = cena; this.v = [null, null, null]; this.t = 0; }
  /** lista: [{ g, p }], do primeiro ao terceiro. */
  atualizar(dt, eu, lista) {
    this.t += dt; const d = Math.hypot(eu.x - PODIO.x, eu.z - PODIO.z), s = Math.sin(PODIO.r), c = Math.cos(PODIO.r);
    for (let i = 0; i < 3; i++) {
      const g = d < 60 ? lista[i]?.g : null, k = g ? g.pk + g.em : null; let v = this.v[i];
      if (v && v.k !== k && (v.g.pk !== g?.pk || JSON.stringify([v.g.ap, v.g.visual]) !== JSON.stringify([g.ap, g.visual]))) { v.b.limpar(); v.b.grupo.removeFromParent(); v = this.v[i] = null; }
      if (!g) continue; if (!v) { const b = new Boneco(); try { b.montar(g.ap, g.visual); } catch { continue; } const [x, y] = LADOS[i]; b.grupo.position.set(PODIO.x + x * c, altura(PODIO.x, PODIO.z) + y, PODIO.z - x * s); b.grupo.rotation.y = PODIO.r; b.t = i * 1.7; this.cena.add(b.grupo); v = this.v[i] = { b, x: b.grupo.position.x, y: b.grupo.position.y, z: b.grupo.position.z }; }
      v.k = k; v.g = g; v.p = lista[i].p; const gesto = (this.t + i * 3) % 9 < 5 ? GESTO[i] : null, a = Math.atan2(eu.x - v.x, eu.z - v.z) - PODIO.r; v.b.animar(dt, { vel: 0, emote: gesto, olha: !gesto && d < 9 && Math.abs(a) < 1.2 ? [a, 0] : null }); coroar(v.b, i + 1, this.t + i, g.ap.altura);
    }
  }
  limpar() { for (const v of this.v) if (v) { v.b.limpar(); v.b.grupo.removeFromParent(); } this.v = [null, null, null]; }
}
