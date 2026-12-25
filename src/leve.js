// Versao com menos triangulos das pecas grandes, para longe e para aparelhos simples.
// Reaproveita os mesmos vertices (so troca a lista de triangulos), entao quase nao gasta memoria.
import * as THREE from 'three';
import { MeshoptSimplifier as S } from 'three/addons/libs/meshopt_simplifier.module.js';

export const leveProntos = S.ready;
/** `razao`: quanto sobra dos triangulos. `erro`: quanto pode fugir da forma, em relacao ao tamanho da peca. */
export function aliviar(g, razao, erro) {
  const p = g.attributes.position, ix = g.index; if (!ix || ix.count < 1050 || !S.supported) return g;
  const pos = p.array instanceof Float32Array && !p.isInterleavedBufferAttribute ? p.array : Float32Array.from({ length: p.count * 3 }, (_, i) => p.getComponent(i / 3 | 0, i % 3));
  const [novo] = S.simplifyWithAttributes(Uint32Array.from(ix.array), pos, 3, g.attributes.color.array, 3, [0.4, 0.4, 0.4], null, Math.floor(ix.count * razao / 3) * 3, erro, ['Permissive', 'Prune']);
  const l = new THREE.BufferGeometry(); for (const k in g.attributes) l.setAttribute(k, g.attributes[k]); l.setIndex(new THREE.BufferAttribute(p.count > 65535 ? novo : Uint16Array.from(novo), 1)); return l;
}
