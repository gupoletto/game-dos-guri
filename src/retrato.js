// Fotos 3x4 dos personagens e miniaturas dos itens, tiradas dos proprios modelos do jogo.
import * as THREE from 'three';
import { CONJUNTOS } from './conjuntos.js';
import { RACAS, RARIDADES, porte, racaDe } from './dados.js';
import { LENDAS } from './lendarias.js';
import { U } from './materiais.js';
import { criarObjeto, matFosco, temPeca } from './modelos.js';
import { Boneco } from './personagem.js';

let R, cena, cam, alvo, L = 0; const cache = new Map();
export function ligarRetratos(renderer) {
  R = renderer; cena = new THREE.Scene(); { const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), c = [], a = new THREE.Color('#dbe9ff').multiplyScalar(1.5), b = new THREE.Color('#8c7660').multiplyScalar(0.8), t = new THREE.Color(); for (let i = 0; i < g.attributes.position.count; i++) { t.lerpColors(b, a, THREE.MathUtils.smoothstep(g.attributes.position.getY(i), -4, 5)); c.push(t.r, t.g, t.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const luz = new THREE.Mesh(new THREE.BoxGeometry(5, 5, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 8, 6.5) })); luz.position.set(5, 5, 6); luz.lookAt(0, 0, 0); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })), luz); const p = new THREE.PMREMGenerator(renderer); cena.environment = p.fromScene(s, 0.04, 0.1, 50).texture; p.dispose(); } cena.environmentIntensity = 1; cam = new THREE.PerspectiveCamera(24, 1, 0.05, 40);
  const s = new THREE.DirectionalLight('#fff1d8', 3.2); s.position.set(2.4, 3.4, 4); const c = new THREE.DirectionalLight('#8fc2ff', 1.5); c.position.set(-3, 2, -2.5); cena.add(s, c, new THREE.HemisphereLight('#dfe9ff', '#7a6248', 1.1));
}
function foto(lado) {
  if (L !== lado) { alvo?.dispose(); alvo = new THREE.WebGLRenderTarget(lado, lado, { type: THREE.HalfFloatType, samples: 4 }); L = lado; }
  const g = [U.uDist.value, U.uNuvem.value, U.uNevoa.value.x, U.uNevoa.value.y, U.uNevoa.value.z], cor = R.getClearColor(new THREE.Color()), al = R.getClearAlpha(), sombra = R.shadowMap.autoUpdate;
  U.uDist.value = 0; U.uNuvem.value = 0; const ct = U.uContorno.value; U.uContorno.value = 0.35; U.uNevoa.value.set(500, 900, 0, U.uNevoa.value.w); R.shadowMap.autoUpdate = false; R.setClearColor(0, 0); R.setRenderTarget(alvo); R.clear(); R.render(cena, cam);
  const px = new Uint16Array(lado * lado * 4); R.readRenderTargetPixels(alvo, 0, 0, lado, lado, px); R.setRenderTarget(null); U.uContorno.value = ct; R.setClearColor(cor, al); R.shadowMap.autoUpdate = sombra; U.uDist.value = g[0]; U.uNuvem.value = g[1]; U.uNevoa.value.set(g[2], g[3], g[4], U.uNevoa.value.w);
  const cv = document.createElement('canvas'); cv.width = cv.height = lado; const x = cv.getContext('2d'), im = x.createImageData(lado, lado), f = THREE.DataUtils.fromHalfFloat;
  for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) { const a = ((lado - 1 - j) * lado + i) * 4, b = (j * lado + i) * 4, al2 = f(px[a + 3]); for (let k = 0; k < 3; k++) { const v = Math.max(0, f(px[a + k])) / Math.max(al2, 0.001); im.data[b + k] = 255 * Math.min(1, (v / (1 + v * 0.22)) ** 0.4545 * 1.02); } im.data[b + 3] = 255 * Math.min(1, al2); }
  x.putImageData(im, 0, 0); return cv.toDataURL('image/png');
}
/** Retrato de busto. */
export function retrato(ap, visual, { lado = 176, corpo = false, especie = null } = {}) {
  const k = JSON.stringify([ap, visual, lado, corpo, especie]); if (cache.has(k)) return cache.get(k); if (!R) return '';
  const b = new Boneco(); b.t = 1; try { b.montar(ap, visual, especie); } catch { return ''; } b.animar(0.001, { vel: 0 }); b.grupo.rotation.y = 0.24; cena.add(b.grupo); const alt = especie ? 1 : porte(ap), cab = especie ? 1 : alt * (ap?.cabeca || 1) * RACAS[racaDe(ap)].corpo[2], h = corpo ? 0.78 : alt + 0.2 * cab; cam.position.set(0, h + 0.1, corpo ? 4.6 : 2.35 * (0.4 + 0.6 * cab)); cam.lookAt(0, h, 0); const u = foto(lado); b.grupo.removeFromParent(); b.limpar(); if (cache.size > 160) cache.delete(cache.keys().next().value); cache.set(k, u); return u;
}
const PECA = { arma: (b) => [`arma_${b}`], mao2: (b) => [`mao2_${b}`], cabeca: (b) => [`cabeca_${b}`], costas: (b) => [`costas_${b}`], peito: (b) => [`peito_${b}_tronco`], pernas: (b) => [`pernas_${b}_coxa`, `pernas_${b}_canela`], pes: (b) => [`pes_${b}`] };
/** Miniatura do item; vazio se ele nao tem modelo proprio (anel, amuleto). */
export function miniatura(slot, base, raridade = 0, cores = null, { conj = null, lenda = null } = {}) {
  const k = [slot, base, raridade, cores, conj, lenda].join(); if (cache.has(k)) return cache.get(k); const nomes = (lenda ? [`arma_l_${lenda}`] : conj && (slot === 'cabeca' || slot === 'costas') ? [`${slot}_cj_${conj}`] : PECA[slot]?.(base) || []).filter(temPeca); if (!nomes.length || !R) return '';
  const [r1, r2, r3] = cores || (conj ? CONJUNTOS[conj].cores : ['#6b4428', '#3d74c4', '#d8c49a']), c = { roupa1: r1, roupa2: r2, roupa3: r3, ...(lenda ? { brilho: LENDAS[lenda].cor } : conj ? { brilho: CONJUNTOS[conj].luz } : raridade ? { ouro: RARIDADES[raridade].cor, brilho: RARIDADES[raridade].cor } : {}) }, g = new THREE.Group();
  nomes.forEach((n, i) => { for (const lado of slot === 'pernas' || slot === 'pes' ? [-1, 1] : [1]) { const o = criarObjeto(n, c, { material: matFosco }); o.position.set(slot === 'pernas' || slot === 'pes' ? lado * 0.11 : 0, -i * 0.24, 0); if (lado < 0) o.scale.x = -1; g.add(o); } });
  const w = new THREE.Group(); w.add(g); if (slot === 'arma') g.rotation.set(0, base === 'arco' ? 1.2 : 0.5, 0); else g.rotation.y = slot === 'costas' ? Math.PI + 0.5 : 0.5; w.rotation.z = slot === 'arma' ? -0.7 : 0; w.updateMatrixWorld(true);
  const caixa = new THREE.Box3().setFromObject(w), m = caixa.getCenter(new THREE.Vector3()), t = caixa.getSize(new THREE.Vector3()), d = Math.max(t.x, t.y) * 2.6 + t.z * 0.5; cena.add(w); cam.position.set(m.x, m.y + d * 0.08, m.z + d); cam.lookAt(m); const u = foto(112); w.removeFromParent(); w.traverse((x) => x.isMesh && x.geometry.dispose?.()); cache.set(k, u); return u;
}
/** Foto de uma peca qualquer do cenario ou de um bicho, para o diario. */
export function fotoDe(chave, criar, { lado = 220, giro = 0.6, alto = 0.25, perto = 1 } = {}) {
  const k = `foto|${chave}|${lado}`; if (cache.has(k)) return cache.get(k); if (!R) return ''; const o = criar(); if (!o) return ''; const w = new THREE.Group(); w.add(o); w.rotation.y = giro; w.updateMatrixWorld(true);
  const caixa = new THREE.Box3().setFromObject(w), m = caixa.getCenter(new THREE.Vector3()), t = caixa.getSize(new THREE.Vector3()), d = Math.max(t.x, t.y, t.z * 0.8) * 2.5 * perto + t.z * 0.5; cena.add(w); cam.far = d * 3 + 10; cam.updateProjectionMatrix(); cam.position.set(m.x, m.y + d * alto, m.z + d); cam.lookAt(m); const u = foto(lado); cam.far = 40; cam.updateProjectionMatrix(); w.removeFromParent(); cache.set(k, u); return u;
}
