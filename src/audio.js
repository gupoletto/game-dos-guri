// Sons e musica feitos na hora, sem nenhum arquivo.
let ctx, mestre, musica, efeitos, ruido;
export const volumes = { efeitos: 0.7, musica: 0.35 };
export function ligarSom() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ctx = new C(); mestre = ctx.createDynamicsCompressor(); mestre.connect(ctx.destination);
  efeitos = ctx.createGain(); musica = ctx.createGain(); efeitos.connect(mestre); musica.connect(mestre); aplicarVolume();
  ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  tocarMusica();
}
export function aplicarVolume() { if (ctx) { efeitos.gain.value = volumes.efeitos; musica.gain.value = volumes.musica * 0.5; } }
const env = (g, t, ataque, pico, fim) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pico, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + fim); };
function nota(f, dur, { tipo = 'sine', vol = 0.3, ate = f, t = 0, ataque = 0.005, saida = efeitos } = {}) { const o = ctx.createOscillator(), g = ctx.createGain(), i = ctx.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, i); o.frequency.exponentialRampToValueAtTime(Math.max(20, ate), i + dur); env(g, i, ataque, vol, dur); o.connect(g).connect(saida); o.start(i); o.stop(i + dur + 0.05); }
function chiado(dur, { f = 1200, ate = f, q = 1, vol = 0.3, tipo = 'bandpass', t = 0, ataque = 0.005 } = {}) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), i = ctx.currentTime + t; s.buffer = ruido; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, i); b.frequency.exponentialRampToValueAtTime(Math.max(30, ate), i + dur); env(g, i, ataque, vol, dur); s.connect(b).connect(g).connect(efeitos); s.start(i, Math.random() * 0.5); s.stop(i + dur + 0.05); }
const v = () => 0.92 + Math.random() * 0.16;
const SONS = {
  corte: () => chiado(0.17, { f: 900 * v(), ate: 3800, q: 1.4, vol: 0.35, ataque: 0.05 }), pesado: () => { chiado(0.28, { f: 380 * v(), ate: 1500, q: 1.2, vol: 0.5, ataque: 0.09 }); },
  acerto: () => { nota(170 * v(), 0.13, { ate: 60, tipo: 'triangle', vol: 0.55 }); chiado(0.09, { f: 2400, ate: 500, vol: 0.35 }); chiado(0.14, { f: 420, ate: 180, vol: 0.4, q: 3, t: 0.02 }); },
  critico: () => { nota(220, 0.2, { ate: 50, tipo: 'square', vol: 0.3 }); chiado(0.2, { f: 3600, ate: 600, vol: 0.5 }); nota(1500 * v(), 0.28, { ate: 900, tipo: 'triangle', vol: 0.16 }); }, impacto: () => { nota(95, 0.5, { ate: 28, vol: 0.9 }); chiado(0.45, { f: 500, ate: 80, vol: 0.7, tipo: 'lowpass' }); },
  flecha: () => { chiado(0.16, { f: 2600, ate: 900, q: 2, vol: 0.3 }); nota(320 * v(), 0.09, { ate: 140, tipo: 'triangle', vol: 0.3 }); }, magia: () => { nota(520 * v(), 0.3, { ate: 1250, vol: 0.18 }); nota(780 * v(), 0.26, { ate: 1700, tipo: 'triangle', vol: 0.1, t: 0.03 }); }, fogo: () => { chiado(0.6, { f: 900, ate: 160, vol: 0.55, tipo: 'lowpass' }); nota(110, 0.4, { ate: 40, vol: 0.4 }); },
  gelo: () => [1800, 2300, 2900].forEach((f, i) => nota(f * v(), 0.3, { ate: f * 0.8, tipo: 'triangle', vol: 0.09, t: i * 0.04 })), raio: () => { chiado(0.25, { f: 4500, ate: 700, vol: 0.6, q: 0.7 }); nota(90, 0.2, { ate: 35, tipo: 'sawtooth', vol: 0.3 }); }, cura: () => [523, 659, 784].forEach((f, i) => nota(f, 0.5, { vol: 0.13, t: i * 0.07, ataque: 0.03 })), grito: () => { nota(150 * v(), 0.5, { ate: 95, tipo: 'sawtooth', vol: 0.25, ataque: 0.05 }); chiado(0.45, { f: 700, ate: 350, q: 2, vol: 0.3, ataque: 0.06 }); },
  dor: () => { nota(260 * v(), 0.16, { ate: 130, tipo: 'triangle', vol: 0.4 }); chiado(0.1, { f: 900, vol: 0.3 }); }, morte: () => [330, 262, 196, 131].forEach((f, i) => nota(f, 0.5, { tipo: 'triangle', vol: 0.25, t: i * 0.16 })), nivel: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, 0.55, { tipo: 'triangle', vol: 0.2, t: i * 0.09 })), esquiva: () => chiado(0.24, { f: 500, ate: 1500, q: 0.8, vol: 0.28, ataque: 0.06 }), perfeita: () => { nota(1400, 0.5, { ate: 1900, vol: 0.16 }); chiado(0.4, { f: 5000, ate: 2000, vol: 0.2 }); },
  moeda: () => { nota(1250 * v(), 0.09, { tipo: 'square', vol: 0.06 }); nota(1870 * v(), 0.2, { tipo: 'square', vol: 0.05, t: 0.06 }); }, pegar: () => { nota(620, 0.1, { ate: 930, tipo: 'triangle', vol: 0.2 }); }, item: () => [784, 988, 1175].forEach((f, i) => nota(f, 0.3, { tipo: 'triangle', vol: 0.16, t: i * 0.06 })), raro: () => [659, 880, 1109, 1319, 1760].forEach((f, i) => nota(f, 0.6, { tipo: 'triangle', vol: 0.15, t: i * 0.08 })), clique: () => nota(700, 0.05, { ate: 520, tipo: 'triangle', vol: 0.12 }), erro: () => nota(190, 0.16, { ate: 140, tipo: 'square', vol: 0.09 }),
  colher: () => chiado(0.2, { f: 1800, ate: 3200, q: 1, vol: 0.22, ataque: 0.03 }), pocao: () => { [300, 420, 360, 520].forEach((f, i) => nota(f * v(), 0.1, { ate: f * 1.4, vol: 0.2, t: i * 0.08 })); }, preparar: () => { [200, 260, 230, 330, 440, 660].forEach((f, i) => nota(f, 0.16, { ate: f * 1.5, vol: 0.18, t: i * 0.09 })); }, ferro: () => { nota(1900 * v(), 0.35, { ate: 1700, tipo: 'square', vol: 0.06 }); chiado(0.07, { f: 3000, vol: 0.4 }); }, sino: () => [392, 784, 1180, 1570].forEach((f, i) => nota(f, 2.2, { vol: 0.22 / (i + 1) })), porta: () => { nota(120, 0.18, { ate: 80, tipo: 'triangle', vol: 0.4 }); chiado(0.25, { f: 500, ate: 260, q: 4, vol: 0.2 }); }, portal: () => { nota(220, 0.9, { ate: 880, vol: 0.2, ataque: 0.2 }); nota(330, 0.9, { ate: 1320, vol: 0.12, ataque: 0.2 }); }, rugido: () => { nota(85, 1.1, { ate: 48, tipo: 'sawtooth', vol: 0.45, ataque: 0.1 }); chiado(1, { f: 420, ate: 160, q: 1.5, vol: 0.6, ataque: 0.1 }); }, passo: () => chiado(0.06, { f: 420 * v(), ate: 220, vol: 0.09, q: 0.8 }), chat: () => nota(880, 0.08, { ate: 1100, vol: 0.1 }), missao: () => [587, 740, 880].forEach((f, i) => nota(f, 0.4, { tipo: 'triangle', vol: 0.17, t: i * 0.1 })),
};
const ultimo = {};
export function som(nome, dist = 0) {
  if (!ctx || ctx.state !== 'running' || dist > 32 || !volumes.efeitos) return; const t = ctx.currentTime; if (t - (ultimo[nome] || 0) < 0.045) return; ultimo[nome] = t;
  if (dist > 6) { const g = ctx.createGain(); g.gain.value = 1 - dist / 34; const antes = efeitos; g.connect(antes); efeitos = g; SONS[nome]?.(); efeitos = antes; } else SONS[nome]?.();
}
// Musica: acordes longos e uma melodia sorteada, que mudam com o lugar e com a briga.
const MODOS = { vila: { r: 220, ac: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 9]], esc: [0, 2, 4, 7, 9, 12, 14], bpm: 76, mel: 0.5 }, floresta: { r: 196, ac: [[0, 3, 7], [5, 8, 12], [3, 7, 10], [-2, 2, 5]], esc: [0, 3, 5, 7, 10, 12, 15], bpm: 68, mel: 0.34 }, neve: { r: 246.9, ac: [[0, 7, 14], [-4, 3, 8], [3, 10, 15], [-2, 5, 10]], esc: [0, 2, 3, 7, 8, 12, 14], bpm: 58, mel: 0.3 }, brasa: { r: 164.8, ac: [[0, 1, 7], [0, 5, 8], [1, 5, 8], [0, 3, 7]], esc: [0, 1, 3, 5, 7, 8, 12], bpm: 72, mel: 0.25 }, luta: { r: 146.8, ac: [[0, 3, 7], [0, 3, 8], [-2, 3, 7], [-4, 0, 7]], esc: [0, 3, 5, 7, 10, 12], bpm: 128, mel: 0.5, bate: 1 }, chefe: { r: 130.8, ac: [[0, 3, 6], [1, 4, 8], [0, 3, 7], [-1, 3, 6]], esc: [0, 1, 3, 6, 7, 8, 12], bpm: 144, mel: 0.6, bate: 2 } };
let modo = 'vila', passoM = 0; export const clima = (m) => { modo = m; };
function tocarMusica() {
  const M = MODOS[modo] || MODOS.vila, seg = 30 / M.bpm, s = (n) => M.r * 2 ** (n / 12);
  if (ctx.state === 'running' && volumes.musica && !document.hidden) {
    const i = passoM % 16, ac = M.ac[Math.floor(passoM / 16) % 4], o = { saida: musica };
    if (i === 0) for (const n of ac) { nota(s(n) / 2, seg * 17, { ...o, vol: 0.16, ataque: seg * 4, tipo: 'sine' }); nota(s(n), seg * 15, { ...o, vol: 0.045, ataque: seg * 5, tipo: 'triangle' }); }
    if (Math.random() < M.mel && i % (M.bate ? 1 : 2) === 0) nota(s(M.esc[Math.floor(Math.random() * M.esc.length)]) * 2, seg * 3, { ...o, vol: 0.09, tipo: 'triangle', ataque: 0.01 });
    if (M.bate && i % 4 === 0) nota(82, 0.22, { ...o, ate: 38, vol: 0.6 }); if (M.bate && i % 4 === 2) nota(s(ac[0]) / 4, seg * 1.6, { ...o, vol: 0.22, tipo: 'sawtooth' }); if (M.bate === 2 && i % 8 === 6) nota(62, 0.3, { ...o, ate: 34, vol: 0.6 });
  }
  passoM++; setTimeout(tocarMusica, seg * 1000);
}
