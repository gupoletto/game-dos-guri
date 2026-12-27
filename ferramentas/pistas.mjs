// Traca as pistas de corrida: liga os pontos escolhidos a mao por um caminho largo, longe de arvore, agua, barranco e acampamento.
// Uso: node ferramentas/pistas.mjs [pista]   (o resultado vai colado em src/corrida.js)
import { ACAMPAMENTOS, altura, colidir, profundidade } from '../src/terreno.js';
const PONTOS = {
  muro: [[-61, 18], [-57, -26], [-28, -56], [10, -60], [48, -46], [62, -10], [62, 26], [38, 54], [2, 62], [-36, 56]],
  lago: [[62, 116], [74, 146], [112, 170], [150, 160], [172, 128], [168, 90], [146, 62], [112, 52], [82, 58], [64, 80]],
  geada: [[33, -100], [40, -136], [14, -158], [-22, -164], [-48, -150], [-54, -124], [-34, -94], [-8, -86], [14, -78]],
  brasa: [[150, 30], [186, 56], [214, 86], [232, 70], [240, 40], [226, 12], [196, 8], [160, 0]],
  mata: [[6, 72], [18, 104], [30, 132], [38, 164], [16, 190], [-16, 180], [-44, 160], [-60, 128], [-52, 96], [-24, 76]],
};
/** Espaco livre em volta: `colidir` so olha de perto, entao sonda varios pontos do circulo. */
const livre = (x, z, R) => { for (let r = 0; r <= R; r += 0.75) for (let a = 0, n = r ? Math.ceil(r * 7) : 1; a < n; a++) { const p = { x: x + Math.cos((a / n) * 6.283) * r, z: z + Math.sin((a / n) * 6.283) * r }, X = p.x, Z = p.z; colidir(p, 0.4); if (Math.hypot(p.x - X, p.z - Z) > 0.01) return r; } return 99; };
const P = 1.5, { hypot, abs, round, max, min } = Math, chave = (i, j) => i * 4096 + j, memo = new Map();
function custo(i, j) {
  const k = chave(i, j); if (memo.has(k)) return memo.get(k); const x = (i - 2048) * P, z = (j - 2048) * P; let c = 1; const l = livre(x, z, 3.75);
  if (l < 2.2 || profundidade(x, z) > 0.05 || hypot(x, z) < 54) c = Infinity;
  else { c += l < 4 ? (4 - l) * 1.6 : 0; const h = altura(x, z); c += max(0, max(abs(altura(x + 2, z) - h), abs(altura(x, z + 2) - h), abs(altura(x - 2, z) - h), abs(altura(x, z - 2) - h)) / 2 - 0.22) * 9; for (const a of ACAMPAMENTOS) { const d = hypot(a.x - x, a.z - z), r = (a.raio || 10) + 5; if (d < r) c += (r - d) * 0.25; } }
  memo.set(k, c); return c;
}
function liga(a, b) {
  const A = a.map((v) => round(v / P) + 2048), B = b.map((v) => round(v / P) + 2048), ab = [[0, 0, ...A]], g = new Map([[chave(...A), 0]]), de = new Map(), h = (i, j) => hypot(i - B[0], j - B[1]);
  while (ab.length) { let m = 0; for (let i = 1; i < ab.length; i++) if (ab[i][0] < ab[m][0]) m = i; const [, d, i, j] = ab.splice(m, 1)[0]; if (d > g.get(chave(i, j))) continue; if (i === B[0] && j === B[1]) { const l = [[i, j]]; let k = chave(i, j); while (de.has(k)) { k = de.get(k); l.push([Math.floor(k / 4096), k % 4096]); } return l.reverse().map(([x, z]) => [(x - 2048) * P, (z - 2048) * P]); }
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) { if (!x && !z) continue; const c = custo(i + x, j + z); if (c === Infinity) continue; const n = d + hypot(x, z) * c, k = chave(i + x, j + z); if (n < (g.get(k) ?? Infinity)) { g.set(k, n); de.set(k, chave(i, j)); ab.push([n + h(i + x, j + z), n, i + x, j + z]); } } }
  return null;
}
const perto = ([x, z]) => { for (let r = 0; r < 14; r++) for (let a = 0; a < 16; a++) { const i = round((x + Math.cos(a * 0.393) * r) / P) + 2048, j = round((z + Math.sin(a * 0.393) * r) / P) + 2048; if (custo(i, j) < 1.6) return [(i - 2048) * P, (j - 2048) * P]; } return [x, z]; };
for (const [id, l0] of Object.entries(PONTOS)) {
  if (process.argv[2] && process.argv[2] !== id) continue; const l = l0.map(perto); let c = [];
  for (let i = 0; i < l.length; i++) { const q = liga(l[i], l[(i + 1) % l.length]); if (!q) { console.log(id, 'sem caminho', l[i], l[(i + 1) % l.length]); c = null; break; } c.push(...q.slice(0, -1)); } if (!c) continue;
  for (let v = 0; v < 14; v++) c = c.map((p, i) => { const a = c[(i + c.length - 1) % c.length], b = c[(i + 1) % c.length], n = [p[0] * 0.4 + (a[0] + b[0]) * 0.3, p[1] * 0.4 + (a[1] + b[1]) * 0.3], l = livre(...n, 3); return (l > 2.2 || l >= livre(...p, 3)) && profundidade(...n) < 0.05 ? n : p; });
  for (let v = 0; v < 21; v++) c = c.map((p, i) => { if (v % 2) { const a = c[(i + c.length - 1) % c.length], b = c[(i + 1) % c.length], n = [(a[0] + b[0] + p[0]) / 3, (a[1] + b[1] + p[1]) / 3]; return livre(...n, 3) > 2.3 ? n : p; } let m = p, l = livre(...p, 3); if (l > 2.3) return p; for (let k = 0; k < 8; k++) { const n = [p[0] + Math.cos(k * 0.785) * 0.7, p[1] + Math.sin(k * 0.785) * 0.7], q = livre(...n, 3); if (q > l && profundidade(...n) < 0.05) { l = q; m = n; } } return m; });
  const tot = c.reduce((t, a, i) => t + hypot(a[0] - c[(i + 1) % c.length][0], a[1] - c[(i + 1) % c.length][1]), 0), passo = tot / round(tot / 3), s = []; let resto = 0; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length], d = hypot(b[0] - a[0], b[1] - a[1]); for (; resto < d; resto += passo) s.push([a[0] + ((b[0] - a[0]) * resto) / d, a[1] + ((b[1] - a[1]) * resto) / d]); resto -= d; }
  if (s.length > round(tot / 3)) s.pop(); const comp = s.reduce((t, p, i) => t + hypot(p[0] - s[(i + 1) % s.length][0], p[1] - s[(i + 1) % s.length][1]), 0); console.log(`${id} ${comp.toFixed(0)} m`); console.log(JSON.stringify(s.map((p) => p.map((v) => +v.toFixed(1)))));
}
