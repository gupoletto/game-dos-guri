// Ruido que da sempre o mesmo resultado em qualquer aparelho: base do relevo, das regioes e das plantas.
const hash = (x, y) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const suave = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function ruido(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), u = suave(0, 1, x - xi), v = suave(0, 1, y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x, y) => (ruido(x, y) + ruido(x * 2.03 + 11, y * 2.03) * 0.5 + ruido(x * 4.1, y * 4.1 + 7) * 0.25 + ruido(x * 8.2 + 3, y * 8.2) * 0.125) / 1.875;
/** Placas irregulares: distancia ate a rachadura mais perto (0 = em cima dela) e um numero sorteado para a placa. */
export function placas(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9, q = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = xi + i, b = yi + j, d = Math.hypot(a + 0.15 + hash(a, b) * 0.7 - x, b + 0.15 + hash(b + 57, a) * 0.7 - y); if (d < d1) { d2 = d1; d1 = d; q = hash(a + 91, b); } else if (d < d2) d2 = d; }
  return [d2 - d1, q];
}
