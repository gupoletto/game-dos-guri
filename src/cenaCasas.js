// Como as casas aparecem: por fora (nivel, cores, enfeite do telhado e quintal) e por dentro (sala, moveis). So desenho; as regras ficam em casas.js.
import * as THREE from 'three';
import { MOVEIS } from './dados.js';
import { coresDaCasa, imovelDoLote, nivelDaCasa, noMapa, salaDe } from './casas.js';
import { esculpir, matEstatua } from './cenaVila.js';
import { matObra } from './materiais.js';
import { criarObjeto, geometrias, matCenario, matLuzCenario } from './modelos.js';
import { altura } from './terreno.js';

const VAZIA = { parede: '#b9ad95', telhado: '#7a7468' }, GIRA = { catavento: 'z', galo: 'y', balao: 'y' };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), UM = new THREE.Vector3(1, 1, 1), CIMA = new THREE.Vector3(0, 1, 0);
const matriz = (x, y, z, r) => M.compose(P.set(x, y, z), Q.setFromAxisAngle(CIMA, r), UM).clone();
/** Junta varias pecas num desenho so. */
function junta(g, lista, mat) {
  const { fosco, luz } = geometrias(lista); if (fosco) { const m = new THREE.Mesh(fosco, mat); m.castShadow = m.receiveShadow = true; g.add(m); } if (luz) g.add(new THREE.Mesh(luz, matLuzCenario)); return g;
}
const limpa = (g) => { g.traverse((m) => { if (m.isMesh && !m.userData.guarda) m.geometry.dispose(); }); g.clear(); };
/** Ponto mais alto do telhado perto da frente: e ali que o enfeite pousa, seja qual for a casa. */
function cumeeira(g) {
  let y = 0, z = 0; g.traverse((m) => { const p = m.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < 0.45 && p.getZ(i) >= -0.1 && p.getZ(i) < 3 && p.getY(i) > y) { y = p.getY(i); z = p.getZ(i); } }); return { y: y - 0.05, z: Math.max(0, z - (z > 1.5 ? 1.2 : 0)) };
}
export const pecasDaCasa = (m, c) => { const n = nivelDaCasa(c, m), cores = coresDaCasa(c); if (!m) return [{ peca: `casa_n${n}`, cores }]; const l = [{ peca: `casa_${m.id}`, cores }]; for (let i = 2; i <= n; i++) l.push({ peca: `mais_${m.id}_${i}`, cores }); return l; };
const estatuas = new Map();
/** A estatua do dono, em pedra, para o pedestal do quintal. */
export function estatuaDe(dono) { const k = JSON.stringify([dono.ap, dono.classe]); if (!estatuas.has(k)) { if (estatuas.size > 8) estatuas.clear(); let g = null; try { g = esculpir(dono, { vel: 0, emote: 'comemorar' }); } catch { /* aparencia estranha: fica so o pedestal */ } estatuas.set(k, g); } return estatuas.get(k); }
/** Um enfeite sozinho, para quem esta decorando. */
export function avulso(t, fora, dono) {
  const g = new THREE.Group(), o = criarObjeto(`${fora ? 'jardim' : 'movel'}_${t}`, null, { material: matObra }); o.traverse((m) => { m.userData.guarda = true; }); g.add(o);
  if (t === 'minha_estatua' && dono) { const e = estatuaDe(dono); if (e) { const m = new THREE.Mesh(e, matEstatua); m.position.y = 0.94; m.castShadow = true; m.userData.guarda = true; g.add(m); } } return g;
}
/** Por fora. `lugar` = { x, z, r } no mapa; `semQuintal` quando a pessoa esta decorando e as pecas ficam soltas. */
export function desenharCasa(g, lugar, m, c, dono, semQuintal) {
  limpa(g); g.userData.topo = null; junta(g, c ? pecasDaCasa(m, c) : m ? [{ peca: `casa_${m.id}`, cores: { parede: m.padrao.parede, telhado: m.padrao.telhado } }] : [{ peca: 'casa_n1', cores: VAZIA }], matCenario); if (!c) return;
  if (c.topo) { const { y, z } = cumeeira(g), o = criarObjeto(`topo_${c.topo}`); o.traverse((q) => { q.userData.guarda = true; }); o.position.set(0, y, z); g.add(o); if (GIRA[c.topo]) g.userData.topo = { o, eixo: GIRA[c.topo] }; }
  if (semQuintal || !c.fora.length) return; const base = altura(lugar.x, lugar.z), chao = (q) => { const p = noMapa(lugar, q.x, q.z); return altura(p.x, p.z) - base; };
  junta(g, c.fora.map((q) => ({ peca: `jardim_${q.t}`, matriz: matriz(q.x, chao(q), q.z, q.r) })), matObra);
  for (const q of c.fora) if (q.t === 'minha_estatua' && dono) { const e = estatuaDe(dono); if (!e) continue; const s = new THREE.Mesh(e, matEstatua); s.userData.guarda = true; s.position.set(q.x, chao(q) + 0.94, q.z); s.rotation.y = q.r; s.castShadow = true; g.add(s); }
}
/** Por dentro. `semMoveis` quando a pessoa esta decorando. */
export function desenharSala(g, lote, c, semMoveis) {
  limpa(g); const im = imovelDoLote(lote), s = salaDe(c, im), cores = { parede: c.parede, ...im?.sala, ...(c.madeira ? { madeira2: c.madeira } : {}) }, piso = c.piso || im?.sala.madeira; if (piso) { cores.piso = piso; if (s.peca === 'sala') cores.madeira = piso; }
  junta(g, [{ peca: s.peca, cores }, ...(im ? [{ peca: `decor_${im.id}`, matriz: matriz(0, 0, -(s.f - 8) / 2, 0) }] : [])], matCenario);
  if (!semMoveis && c.moveis.length) junta(g, c.moveis.map((q) => ({ peca: `movel_${q.t}`, matriz: matriz(q.x, alturaDoMovel(q.t), q.z, q.r) })), matObra);
}
export const alturaDoMovel = (t) => MOVEIS[t].parede || (/^tapete|cama_pet/.test(t) ? 0.01 : 0);
export function girarTopo(g, t) { const q = g.userData.topo; if (q) q.o.children.forEach((c) => { if (q.eixo === 'z') c.rotation.z = 0; }); if (q) q.o.rotation.y = q.eixo === 'y' ? Math.sin(t * 0.35 + g.position.x) * 1.4 : Math.sin(t * 0.2) * 0.3; }
