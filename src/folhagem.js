// Capim, flores e miudezas do chao: poucas pecas, grandes e claras, para o chao liso aparecer entre elas.
import * as THREE from 'three';
import { geometrias } from './modelos.js';

const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

// ------------------------------------------------------------------ grama e flores
/** Um tufo de laminas largas que vergam para fora. A cor do lugar entra por instancia. */
export function tufo(laminas = 9) {
  const pos = [], nor = [], cor = [], mt = [], ix = [], r = azar(19);
  for (let i = 0; i < laminas; i++) {
    const a = i * 2.4 + r() * 0.7, d = 0.03 + 0.13 * Math.sqrt(i / laminas), c = Math.cos(a), s = Math.sin(a), h = 0.20 + r() * 0.22, l = 0.024 + r() * 0.012, fora = 0.08 + r() * 0.16, claro = 0.92 + r() * 0.2, n = pos.length / 3;
    for (const [k, w, f, luz] of [[0, 0.8, 0, 0.72], [0.62, 1, 0.34, 0.98], [0.94, 0.7, 0.8, 1.12], [0.86, 0, 1.25, 1.2]]) for (const q of w ? [-1, 1] : [0]) { pos.push(c * (d + fora * f) - s * l * w * q, h * k, s * (d + fora * f) + c * l * w * q); nor.push(c * 0.2, 1, s * 0.2); cor.push(luz * claro, luz * claro, luz * claro * 0.94); mt.push(0, 0.9, 0); }
    ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4, n + 3, n + 5, n + 4, n + 4, n + 5, n + 6);
  }
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', cor], ['aMat', mt]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(ix); return g;
}
/** 0 a 3 sao flores; 4 e 5, cogumelinhos de chapeu pontudo (amarelo e lilas). */
export const FLORES = [{ rosa: '#f48bb6' }, { rosa: '#fffaf0' }, { rosa: '#9a98f5', amarelo: '#fff3c0' }, { rosa: '#ffd23f', amarelo: '#c9792a' }, { peca: 'flor_cogu', rosa: '#f7d02f' }, { peca: 'flor_cogu', rosa: '#a98ae0' }];
export const flor = (i) => { const { peca = 'flor', ...cores } = FLORES[i]; return geometrias([{ peca, cores }]).fosco; };

// ------------------------------------------------------------------ miudezas do chao
export const MIUDEZAS = ['folhas', 'planta', 'trevo', 'seixo', 'galho', 'cogu', 'pinha', 'seco', 'caco'];
/** Coisinhas espalhadas em volta do heroi. A cor entra por instancia, entao aqui tudo e quase branco. */
export function miudeza(tipo) {
  const pos = [], cor = [], ix = [], r = azar(tipo.length * 131 + tipo.charCodeAt(0)), n0 = [];
  const v = (x, y, z, l, n) => { pos.push(x, y, z); if (typeof l === 'number') cor.push(l, l, l); else cor.push(...l); n0.push(...(n || [0, 1, 0])); return pos.length / 3 - 1; };
  const lamina = (x, z, giro, comp, larg, sobe, cai, luz = 1, passos = 3) => { // folha comprida que sai do chao e verga
    const s = Math.sin(giro), c = Math.cos(giro); let ant = null; for (let i = 0; i <= passos; i++) { const t = i / passos, d = comp * t * (1 - cai * 0.25 * t), y = comp * (sobe * t - cai * t * t), w = larg * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.7, l = luz * (0.62 + 0.5 * t), n = [-s * 0.3 * t, 1, -c * 0.3 * t]; const q = i === passos ? [v(x + s * d, y, z + c * d, l, n)] : [v(x + s * d + c * w, y + w * 0.4, z + c * d - s * w, l, n), v(x + s * d, y, z + c * d, l * 0.86, n), v(x + s * d - c * w, y + w * 0.4, z + c * d + s * w, l, n)];
      if (ant) q.length === 3 ? ix.push(ant[0], ant[1], q[1], ant[0], q[1], q[0], ant[1], ant[2], q[2], ant[1], q[2], q[1]) : ix.push(ant[0], ant[1], q[0], ant[1], ant[2], q[0]); ant = q; } };
  const solido = (g, x, y, z, sx, sy, sz, luz, gira = 0) => { const p = g.attributes.position, b = pos.length / 3, s = Math.sin(gira), c = Math.cos(gira); for (let i = 0; i < p.count; i++) { const a = p.getX(i) * sx, d = p.getZ(i) * sz, h = p.getY(i) * sy, l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)) || 1; v(x + a * c + d * s, y + h, z - a * s + d * c, typeof luz === 'function' ? luz(p.getY(i)) : luz * (0.8 + 0.25 * p.getY(i)), [(p.getX(i) * c + p.getZ(i) * s) / l, p.getY(i) / l, (p.getZ(i) * c - p.getX(i) * s) / l]); } for (let i = 0; i < p.count; i += 3) ix.push(b + i, b + i + 1, b + i + 2); };
  if (tipo === 'folhas') for (let i = 0; i < 9; i++) { // folhas deitadas, cada uma torta de um jeito
    const a = i * 2.4, d = 0.42 * Math.sqrt((i + 0.4) / 9), x = Math.cos(a) * d, z = Math.sin(a) * d, g = r() * 6.28, t = 0.055 + r() * 0.045, s = Math.sin(g), c = Math.cos(g), l = 0.72 + r() * 0.5, h = r() * 0.02, e = r() * 0.03, b = pos.length / 3;
    v(x - s * t, h, z - c * t, l); v(x + c * t * 0.55, h + e + 0.012, z - s * t * 0.55, l * 1.08); v(x + s * t, h + e * 0.5, z + c * t, l); v(x - c * t * 0.55, h + 0.012, z + s * t * 0.55, l * 0.88); ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
  } else if (tipo === 'planta') for (let i = 0; i < 9; i++) lamina(0, 0, i * 2.4, 0.24 + r() * 0.16, 0.042 + r() * 0.02, 0.95 + r() * 0.35, 0.95, 0.85 + r() * 0.3);
  else if (tipo === 'trevo') for (let i = 0; i < 11; i++) { const a = i * 2.4, d = 0.26 * Math.sqrt(i / 11), x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.07 + r() * 0.06, l = 0.85 + r() * 0.35; for (let k = 0; k < 3; k++) { const g = k * 2.09 + a, b = pos.length / 3, s = Math.sin(g), c = Math.cos(g); v(x, h, z, l * 0.7); v(x + s * 0.05 + c * 0.028, h + 0.012, z + c * 0.05 - s * 0.028, l); v(x + s * 0.044, h + 0.004, z + c * 0.044, l * 0.9); v(x + s * 0.05 - c * 0.028, h + 0.012, z + c * 0.05 + s * 0.028, l); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } }
  else if (tipo === 'seixo') for (let i = 0; i < 5; i++) solido(new THREE.IcosahedronGeometry(1, 0), (r() - 0.5) * 0.6, 0.01, (r() - 0.5) * 0.6, 0.05 + r() * 0.09, 0.03 + r() * 0.05, 0.05 + r() * 0.07, 0.8 + r() * 0.35, r() * 6);
  else if (tipo === 'galho') for (let i = 0; i < 3; i++) solido(new THREE.CylinderGeometry(0.7, 1, 2, 5, 1).rotateX(Math.PI / 2).toNonIndexed(), (r() - 0.5) * 0.4, 0.025, (r() - 0.5) * 0.4, 0.016, 0.016, 0.16 + r() * 0.2, 0.85 + r() * 0.3, r() * 6);
  else if (tipo === 'pinha') for (let i = 0; i < 3; i++) { const x = (r() - 0.5) * 0.5, z = (r() - 0.5) * 0.5, g = r() * 6; for (let k = 0; k < 4; k++) solido(new THREE.ConeGeometry(1, 1.5, 6).toNonIndexed(), x, 0.03 + k * 0.028, z, 0.055 - k * 0.011, 0.03, 0.055 - k * 0.011, (y) => 0.75 - y * 0.35 + k * 0.08, g + k); }
  else if (tipo === 'cogu') for (let i = 0; i < 4; i++) { const x = (r() - 0.5) * 0.36, z = (r() - 0.5) * 0.36, h = 0.07 + r() * 0.09, w = 0.035 + r() * 0.04; solido(new THREE.CylinderGeometry(0.75, 1, 1, 5).toNonIndexed(), x, h / 2, z, w * 0.32, h, w * 0.32, () => 2.1); solido(new THREE.SphereGeometry(1, 7, 3, 0, 6.2832, 0, 1.65).toNonIndexed(), x, h, z, w, w * 0.8, w, (y) => 0.75 + y * 0.45); }
  else if (tipo === 'seco') for (let i = 0; i < 12; i++) { lamina(Math.cos(i * 2.4) * 0.05, Math.sin(i * 2.4) * 0.05, i * 2.4 + r(), 0.42 + r() * 0.3, 0.011, 1.5, 0.75 + r() * 0.4, 0.9 + r() * 0.3); }
  else for (let i = 0; i < 6; i++) { const a = i * 1.05, h = i ? 0.1 + r() * 0.1 : 0.2 + r() * 0.08; solido(new THREE.ConeGeometry(1, 2, 5).toNonIndexed().rotateX(i ? 0.5 : 0.08).rotateY(a), Math.sin(a) * (i ? 0.075 : 0), h * 0.6, Math.cos(a) * (i ? 0.075 : 0), 0.05, h, 0.05, 0.95 + r() * 0.3, 0); } // tufo de lascas saindo do chao
  const mt = [], a = { caco: [23, 0.1, 0], seixo: [7, 0.9, 0], galho: [5, 0.95, 0] }[tipo] || [0, 0.85, 0]; for (let i = 0; i < pos.length / 3; i++) mt.push(...a);
  const g = new THREE.BufferGeometry(); for (const [k, l] of [['position', pos], ['normal', n0], ['color', cor], ['aMat', mt]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l, 3)); g.setIndex(ix); return g;
}
