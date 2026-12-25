// Copas com folhas soltas, grama e flores. As folhas sao cartoes com desenho recortado, espalhados por cima da
// copa lisa do modelo: de perto da para ver cada folha, de longe a copa lisa da conta do recado.
import * as THREE from 'three';
import { ehCopa, geometrias, partesDe } from './modelos.js';

const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

// ------------------------------------------------------------------ desenho das folhas
function folha(g, x, y, tam, ang, luz) {
  g.save(); g.translate(x, y); g.rotate(ang);
  const c = (k) => { const v = Math.round(255 * Math.min(1, luz * k)); return `rgb(${v},${v},${Math.round(v * 0.93)})`; }, l = tam * 0.36;
  const gr = g.createLinearGradient(-l, 0, l, 0); gr.addColorStop(0, c(0.8)); gr.addColorStop(0.49, c(0.94)); gr.addColorStop(0.51, c(1.08)); gr.addColorStop(1, c(0.96));
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 1.25, -tam * 0.25, l * 0.9, -tam * 0.75, 0, -tam); g.bezierCurveTo(-l * 0.9, -tam * 0.75, -l * 1.25, -tam * 0.25, 0, 0); g.fill();
  g.strokeStyle = c(0.7); g.lineWidth = Math.max(1, tam * 0.025); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -tam * 0.92); for (const k of [0.3, 0.5, 0.7]) { g.moveTo(0, -tam * k); g.lineTo(l * 0.62, -tam * (k + 0.14)); g.moveTo(0, -tam * k); g.lineTo(-l * 0.62, -tam * (k + 0.14)); } g.stroke();
  g.restore();
}
function ramo(g, L, r) {
  g.save(); g.translate(L / 2, L * 0.03); g.lineCap = 'round';
  const agulhas = (x0, y0, x1, y1, tam, luz) => {
    const n = 34, dx = x1 - x0, dy = y1 - y0, a0 = Math.atan2(dy, dx);
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      const k = i / n, x = x0 + dx * k, y = y0 + dy * k, a = a0 + s * (0.62 + r() * 0.35) * (1 - k * 0.55), t = tam * (1 - k * 0.45) * (0.75 + r() * 0.4), v = Math.round(255 * Math.min(1, luz * (0.66 + r() * 0.42)));
      g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = L * 0.013; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * t * 0.6, y + Math.sin(a) * t * 0.6, x + Math.cos(a) * t, y + Math.sin(a) * t + t * 0.12); g.stroke();
    }
  };
  for (const [x, y] of [[-0.36, 0.5], [0.36, 0.5], [-0.27, 0.72], [0.27, 0.72], [-0.36, 0.28], [0.36, 0.28]]) agulhas(0, L * Math.max(0, y - 0.3), L * x, L * y, L * 0.12, 0.86);
  agulhas(0, 0, 0, L * 0.86, L * 0.17, 1); g.restore();
}
/** Duas figuras lado a lado: buque de folhas e galho de pinheiro. */
export function texturaFolhas(lado = 512) {
  const cv = document.createElement('canvas'), r = azar(41); cv.width = lado * 2; cv.height = lado; const g = cv.getContext('2d');
  // fundo da cor da folha com alfa quase zero: evita contorno escuro quando a imagem diminui
  g.fillStyle = 'rgba(190,190,176,0.004)'; g.fillRect(0, 0, lado * 2, lado);
  for (let i = 0; i < 46; i++) { const k = i / 46, a = i * 2.399 + r() * 0.5, d = lado * 0.32 * Math.sqrt(1 - k) * (0.85 + r() * 0.3), t = lado * (0.2 - 0.03 * r()); folha(g, lado / 2 + Math.cos(a) * d, lado / 2 + Math.sin(a) * d, Math.min(t, lado * 0.49 - d), a + Math.PI / 2 + (r() - 0.5) * 0.9, 0.62 + k * 0.4); }
  g.save(); g.translate(lado, 0); g.beginPath(); g.rect(0, 0, lado, lado); g.clip(); ramo(g, lado, r); g.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

// ------------------------------------------------------------------ copas
/** Separa os pedacos soltos de uma malha (cada bola ou cone da copa) e mede cada um. */
function pedacos(geo) {
  const p = geo.attributes.position, chave = new Map(), pai = [], id = new Int32Array(p.count), raiz = (a) => { while (pai[a] !== a) a = pai[a] = pai[pai[a]]; return a; };
  for (let i = 0; i < p.count; i++) { const k = `${Math.round(p.getX(i) * 400)},${Math.round(p.getY(i) * 400)},${Math.round(p.getZ(i) * 400)}`; if (!chave.has(k)) { chave.set(k, pai.length); pai.push(pai.length); } id[i] = chave.get(k); }
  const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) { const a = raiz(id[ix[i]]); pai[raiz(id[ix[i + 1]])] = a; pai[raiz(id[ix[i + 2]])] = a; }
  const m = new Map(), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { const a = raiz(id[i]); if (!m.has(a)) m.set(a, new THREE.Box3()); m.get(a).expandByPoint(v.fromBufferAttribute(p, i)); }
  return [...m.values()].map((b) => ({ c: b.getCenter(new THREE.Vector3()), r: b.getSize(new THREE.Vector3()).multiplyScalar(0.5), b }));
}
export function cartoes(peca) {
  const partes = partesDe(peca)?.filter((p) => ehCopa(p.material)); if (!partes?.length) return null;
  const pinheiro = /pinheir/.test(peca), agulha = pinheiro || /araucaria/.test(peca) ? 1 : 0, pos = [], nor = [], cor = [], uv = [], mt = [], ix = [], r = azar(peca.length * 977 + 5), todos = partes.flatMap((p) => pedacos(p.geo).map((q) => ({ ...q, p })));
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), N = new THREE.Vector3(), P = new THREE.Vector3(), o = new THREE.Vector3(), c = new THREE.Color();
  const alto = Math.max(...todos.map((q) => q.b.max.y)), baixo = Math.min(...todos.map((q) => q.b.min.y));
  const por = (tw, th, base, luz, quadro) => { // cartao com centro (ou base) em P, eixos X e Y, luz como se fosse a copa redonda
    const n = pos.length / 3; for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { const k = base ? b : b - 0.5; o.copy(P).addScaledVector(X, a * tw * 0.5).addScaledVector(Y, k * th); pos.push(o.x, o.y, o.z); nor.push(N.x, N.y, N.z); cor.push(c.r * luz, c.g * luz, c.b * luz); uv.push((quadro + (a + 1) / 2) / 2, base ? 1 - b : b); mt.push(6, 0.8, 0); }
    ix.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  for (const q of todos) {
    c.copy(q.p.cor); if (pinheiro) {
      const neve = q.p.material === 'neve', R = q.r.x, h = q.r.y * 2, y0 = q.b.min.y; if (neve) c.multiplyScalar(0.97);
      for (const [k, tam] of neve ? [[0.03, 0.6], [0.4, 0.5], [0.72, 0.36]] : [[0.02, 0.66], [0.22, 0.62], [0.42, 0.56], [0.62, 0.46], [0.8, 0.36]]) { const rr = R * (1 - k * 0.84), n = Math.max(5, Math.round((rr * 6.283) / (tam * 0.62))), fase = r() * 6; for (let i = 0; i < n; i++) { const a = fase + (i / n) * 6.283 + (r() - 0.5) * 0.25, s = Math.sin(a), co = Math.cos(a), cai = 0.55 + r() * 0.35; Y.set(s, -cai, co).normalize(); X.set(co, 0, -s); N.set(s * 0.75, 0.66, co * 0.75).normalize(); P.set(q.c.x + s * rr * 0.62, y0 + h * k + rr * 0.38 * cai + (neve ? 0.05 : 0), q.c.z + co * rr * 0.62); por(tam * (0.95 + r() * 0.3), rr * 0.42 + tam * 0.55, true, (0.86 + 0.3 * ((P.y - baixo) / (alto - baixo))) * (0.88 + r() * 0.24) * (neve ? 1.02 : 1.18), 1); } }
      continue;
    }
    const area = 4 * Math.PI * ((q.r.x + q.r.y + q.r.z) / 3) ** 2, tam = Math.min(0.92, 0.36 + (q.r.x + q.r.z) * 0.24), n = Math.round(area / (tam * tam * 0.4));
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + r() * 0.3, h = Math.sqrt(1 - y * y); N.set(Math.cos(a) * h, y, Math.sin(a) * h); P.set(q.c.x + N.x * q.r.x * 0.96, q.c.y + N.y * q.r.y * 0.96, q.c.z + N.z * q.r.z * 0.96);
      if (y < -0.72 || todos.some((w) => w !== q && w.p.material !== 'neve' && ((P.x - w.c.x) / w.r.x) ** 2 + ((P.y - w.c.y) / w.r.y) ** 2 + ((P.z - w.c.z) / w.r.z) ** 2 < 0.72)) continue;
      // cartao inclinado ao acaso em volta da direcao de fora: da silhueta de folhas sem parecer escama
      Y.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); o.copy(N).addScaledVector(Y, 0.95).normalize(); X.crossVectors(o, Y.set(r() - 0.5, r(), r() - 0.5)).normalize(); Y.crossVectors(o, X).normalize();
      c.copy(q.p.cor); c.offsetHSL((r() - 0.5) * 0.035 + 0.012 * N.y, 0, 0); N.y += 0.28; N.normalize(); const sobe = (P.y - baixo) / (alto - baixo || 1); por(tam * (0.85 + r() * 0.4), tam * (0.85 + r() * 0.4), false, (0.8 + 0.46 * sobe) * (0.86 + r() * 0.3) * 1.18, agulha);
    }
  }
  const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['color', cor, 3], ['uv', uv, 2], ['aMat', mt, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(ix); return g;
}

// ------------------------------------------------------------------ grama e flores
/** Um tufo de laminas curvas: escuro na base, claro na ponta. A cor do lugar entra por instancia. */
export function tufo(laminas = 13) {
  const pos = [], nor = [], cor = [], mt = [], ix = [], r = azar(19);
  for (let i = 0; i < laminas; i++) {
    const a = i * 2.4 + r() * 0.6, d = 0.05 + 0.2 * Math.sqrt(i / laminas), x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.24 + r() * 0.24, l = 0.016 + r() * 0.012, vira = r() * 6.283, cx = Math.cos(vira), cz = Math.sin(vira), cai = 0.05 + r() * 0.15, n = pos.length / 3, claro = 0.9 + r() * 0.24;
    for (const [k, w, f, luz] of [[0, 1, 0, 0.5], [0.5, 0.86, 0.3, 0.92], [1, 0, 1, 1.32]]) for (const s of w ? [-1, 1] : [0]) { pos.push(x + cx * l * w * s - cz * cai * f, h * k * (1 - f * 0.12), z + cz * l * w * s + cx * cai * f); nor.push(-cz * 0.22 * f, 1, cx * 0.22 * f); cor.push(luz * claro, luz * claro, luz * claro * 0.9); mt.push(0, 0.85, 0); }
    ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4);
  }
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', cor], ['aMat', mt]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(ix); return g;
}
export const FLORES = [{ rosa: '#f07fae' }, { rosa: '#fdf6ec' }, { rosa: '#8d8cf0', amarelo: '#fff3c0' }, { rosa: '#ffc53d', amarelo: '#8a4b1c' }];
export const flor = (i) => geometrias([{ peca: 'flor', cores: FLORES[i] }]).fosco;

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
