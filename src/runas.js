// Runas: os nove desenhos e quem reconhece o risco da pessoa. Puro, sem tela.
// O risco vira uma nuvem de pontos do mesmo tamanho; vale comecar de qualquer ponta e para qualquer lado.
const { sin, cos, PI, hypot, max, min, floor, sqrt } = Math;
const arco = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** Cada runa em um traco so, dentro de um quadrado de 0 a 1 (y para baixo). */
export const RUNAS = {
  luz: arco(28, (k) => [0.5 + 0.5 * sin(k * 2 * PI), 0.5 - 0.5 * cos(k * 2 * PI)]),
  raio: [[0.72, 0], [0.2, 0.56], [0.78, 0.44], [0.26, 1]],
  fogo: [[0.5, 0.04], [1, 0.94], [0, 0.94], [0.5, 0.04]],
  terra: [[0.1, 1], [0.1, 0.06], [0.9, 0.06], [0.9, 1]],
  agua: arco(26, (k) => [k, 0.5 - 0.24 * sin(k * 4 * PI)]),
  vento: arco(40, (k) => { const a = k * 5 * PI, r = 0.06 + 0.44 * k; return [0.5 + r * cos(a), 0.5 + r * sin(a)]; }),
  gelo: [[0, 0.95], [0.25, 0.05], [0.5, 0.95], [0.75, 0.05], [1, 0.95]],
  vazio: arco(36, (k) => { const a = k * 2 * PI + PI / 2, d = 1 + sin(a) ** 2; return [0.5 + (0.5 * cos(a)) / d, 0.5 + (0.62 * sin(a) * cos(a)) / d]; }),
  estrela: [0, 2, 4, 1, 3, 0].map((i) => [0.5 + 0.52 * sin((i * 2 * PI) / 5), 0.54 - 0.52 * cos((i * 2 * PI) / 5)]),
};
const N = 40, d2 = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
export const comprimento = (p) => p.reduce((s, x, i) => (i ? s + d2(x, p[i - 1]) : 0), 0);
/** N pontos com a mesma distancia entre si ao longo do risco. */
export function repartir(p, n = N) {
  const passo = comprimento(p) / (n - 1), s = [p[0]]; let falta = passo; for (let i = 1; i < p.length; i++) { let a = p[i - 1], d = d2(a, p[i]); while (d >= falta && s.length < n && d > 0) { const k = falta / d; a = [a[0] + (p[i][0] - a[0]) * k, a[1] + (p[i][1] - a[1]) * k]; s.push(a); d = d2(a, p[i]); falta = passo; } falta -= d; }
  while (s.length < n) s.push(p[p.length - 1]); return s;
}
/** Mesmo tamanho e mesmo centro para todo mundo. A proporcao fica: onda e runa deitada, raio e runa em pe. */
function normal(p) {
  const x = p.map((q) => q[0]), y = p.map((q) => q[1]), x0 = min(...x), y0 = min(...y), t = max(max(...x) - x0, max(...y) - y0) || 1, l = p.map((q) => [(q[0] - x0) / t, (q[1] - y0) / t]);
  const cx = l.reduce((s, q) => s + q[0], 0) / l.length, cy = l.reduce((s, q) => s + q[1], 0) / l.length; return l.map((q) => [q[0] - cx, q[1] - cy]);
}
function casar(a, b, comeco) {
  const livre = new Array(N).fill(true); let soma = 0, i = comeco; do { let m = 9e9, k = -1; for (let j = 0; j < N; j++) if (livre[j]) { const d = d2(a[i], b[j]); if (d < m) { m = d; k = j; } } livre[k] = false; soma += (1 - ((i - comeco + N) % N) / N) * m; i = (i + 1) % N; } while (i !== comeco); return soma / ((N + 1) / 2);
}
function distancia(a, b) { const passo = floor(sqrt(N)); let m = 9e9; for (let i = 0; i < N; i += passo) m = min(m, casar(a, b, i), casar(b, a, i)); return m; }
/** Voltas que o risco da em torno de si: separa a espiral do circulo. */
function voltas(p) { let s = 0; const l = repartir(p, 48); for (let i = 2; i < l.length; i++) { const a = Math.atan2(l[i - 1][1] - l[i - 2][1], l[i - 1][0] - l[i - 2][0]), b = Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0]); s += ((b - a + PI * 3) % (2 * PI)) - PI; } return Math.abs(s) / (2 * PI); }
const MOLDES = Object.fromEntries(Object.entries(RUNAS).map(([k, p]) => [k, normal(repartir(p))]));
const LIMITE = 0.112, OTIMO = 0.035;
/** Que runa e esta? { id, nota } com nota de 0 a 1, ou id nulo quando nao parece com nenhuma. `pontos`: [[x, y], ...] em qualquer escala. */
export function reconhecer(pontos) {
  const l = pontos.filter((p, i) => !i || d2(p, pontos[i - 1]) > 0); if (l.length < 4 || !(comprimento(l) > 0)) return { id: null, nota: 0 }; { const x = l.map((q) => q[0]), y = l.map((q) => q[1]); if (comprimento(l) < 1.18 * hypot(max(...x) - min(...x), max(...y) - min(...y))) return { id: null, nota: 0 }; } const p = normal(repartir(l)), v = voltas(l); let id = null, m = 9e9;
  for (const k in MOLDES) { let d = distancia(p, MOLDES[k]); if (k === 'vento' ? v < 1.35 : (k === 'luz' || k === 'fogo' || k === 'terra') && v > 1.6) d += 0.1; if (d < m) { m = d; id = k; } }
  const nota = max(0, min(1, 1 - (m - OTIMO) / (LIMITE - OTIMO))); return m > LIMITE ? { id: null, nota: 0, perto: id } : { id, nota };
}
