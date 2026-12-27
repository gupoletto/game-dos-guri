// O mar e as ilhas em numeros: onde ficam, que relevo tem, quem mora em cada uma. Sem tela, e sem depender do terreno (e ele que pergunta aqui a altura fora do continente).
import { fbm, placas, ruido, suave } from './ruido.js';

/** Ate onde da para navegar, para os quatro lados. Depois de x = 1000 ficam as salas. */
export const MAR = 950;
/** Lado do continente (metade): igual ao da malha do terreno. */
export const TERRA = 420;
export const NIVEL_MAR = -1.4, LEITO = -9;
/** Ondas: [x, z, velocidade, altura]. A tela e o casco usam a mesma conta, para o barco subir junto com a agua. */
export const ONDAS = [[0.105, 0.03, 0.85, 0.2], [-0.05, 0.125, 0.7, 0.15], [0.21, -0.17, 1.25, 0.07], [0.33, 0.29, 1.7, 0.035]];
/** Quanto a agua mexe: quase nada no raso e na baia, inteira longe da terra. */
export const agito = (x, z, fundo) => suave(0.4, 6, fundo) * (0.12 + 0.88 * suave(384, 462, Math.max(Math.abs(x), Math.abs(z))));
export const ondaEm = (x, z, t, forca = 1) => { let y = 0; for (const [a, b, w, h] of ONDAS) y += Math.sin(x * a + z * b + t * w) * h; return y * forca; };
/** Falhas na serra da beira do mapa, por onde se chega ao mar. `r`: meia largura. `tipo`: praia desce de mansinho, canal ja e fundo. */
export const ABERTURAS = [
  { id: 'porto', x: -402, z: 8, r: 34, tipo: 'praia', nome: 'Porto dos Guris' },
  { id: 'enseada', x: -30, z: 402, r: 22, tipo: 'praia', nome: 'Enseada do Sul' },
  { id: 'vermelha', x: 402, z: 78, r: 22, tipo: 'praia', nome: 'Praia Vermelha' },
  { id: 'canal', x: 300, z: -404, r: 24, tipo: 'canal', nome: 'Canal dos Icebergs' },
];
export const noMar = (x, z) => x < 1000 && (Math.abs(x) > TERRA || Math.abs(z) > TERRA);

/** Altura num caminho [x, z, altura]: devolve [distancia, altura] do ponto mais perto. */
function trilha(u, v, l) {
  let d = 1e9, h = 0; for (let i = 0; i + 1 < l.length; i++) { const [ax, az, ah] = l[i], [bx, bz, bh] = l[i + 1], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - az) * dz) / (dx * dx + dz * dz))), q = Math.hypot(u - ax - dx * t, v - az - dz * t); if (q < d) { d = q; h = ah + (bh - ah) * t; } }
  return [d, h];
}
const monte = (u, v, x, z, r, alto) => alto * suave(r, r * 0.12, Math.hypot(u - x, v - z));
const plano = (h, u, v, x, z, r, alvo, folga = 9) => h + (alvo - h) * suave(r + folga, r, Math.hypot(u - x, v - z));
export const SUBIDA_VENTOS = [[44, 6, 0.6], [34, 25, 4.5], [10, 36, 9.5], [-16, 33, 14.5], [-31, 12, 19.5], [-20, -4, 22]];
export const CRATERA = { r: 17, borda: 26, alto: 34, fundo: 25 };

/** raio: tamanho medio da costa. dentro(u, v, k, d): relevo por cima da praia; k vai de 0 (meio) a 1 (beira). */
export const ILHAS = [
  { id: 'coqueiros', nome: 'Ilha dos Coqueiros', x: -540, z: 128, raio: 46, sem: 3.1, nivel: 9, mapa: [0, -58], colhe: { concha: 9, madeira: 4, erva_vento: 3 }, portal: [24, 15],
    dentro: (h, u, v) => { h += ruido(u * 0.05 + 3, v * 0.05) * 2.6; const d = Math.hypot(u + 8, v + 6) + (ruido(u * 0.12, v * 0.12) - 0.5) * 5; return h + (NIVEL_MAR - 1.3 - h) * suave(13, 7, d); },
    camps: [[-27, 14, 8, 3, 8, ['caranguejo']], [16, -24, 8, 3, 9, ['caranguejo', 'slime']], [-20, -26, 8, 4, 10, ['caranguejo']]], baus: [[-33, -4, 10], [2, 30, 11]] },
  { id: 'fmares', nome: 'Farol das Marés', x: -590, z: -178, raio: 37, sem: 8.4, nivel: 13, mapa: [0, -50], colhe: { concha: 5, pedra: 5, erva_mana: 3 }, portal: [18, 14],
    dentro: (h, u, v, k) => { const s = suave(0.86, 0.16, k) * 10 / 2.1, i = Math.floor(s); h += 2.1 * (i + suave(0.25, 1, s - i)) + (fbm(u * 0.09, v * 0.09) - 0.5) * 2.2; return plano(plano(h, u, v, -5, -4, 5, 11, 5), u, v, 18, 14, 3, 1.6, 5); },
    camps: [[17, -16, 7, 3, 12, ['caranguejo', 'gaviao']], [-21, 13, 7, 3, 13, ['gaviao']]], baus: [[-10, -20, 14]] },
  { id: 'caveira', nome: 'Ilha da Caveira', x: -712, z: 330, raio: 64, sem: 14.7, nivel: 17, mapa: [0, -76], colhe: { madeira: 5, minerio: 6, cogumelo: 4 }, portal: [45, -14],
    dentro: (h, u, v) => { h += (fbm(u * 0.04 + 9, v * 0.04) - 0.3) * 5 + monte(u, v, -26, -22, 27, 11); h = plano(h, u, v, 14, 16, 15, 1.4); return plano(h, u, v, -8, -7, 8, 2.4, 7); },
    camps: [[34, 28, 8, 4, 16, ['pirata', 'pirata_tiro']], [-14, 38, 8, 4, 17, ['pirata', 'pirata_tiro']], [-40, 6, 8, 3, 17, ['caranguejo', 'pirata']], [14, 16, 13, 6, 18, ['pirata', 'pirata_tiro'], 'capita']], baus: [[8, 23, 19], [-45, -20, 18], [30, -36, 18]] },
  { id: 'ventos', nome: 'Ilha dos Ventos', x: -650, z: -556, raio: 54, sem: 22.3, nivel: 22, mapa: [0, -68], colhe: { erva_vento: 10, erva_mana: 5 }, portal: [38, 3],
    dentro: (h, u, v, k) => { const q = Math.hypot(u, v) / 54; h += suave(0.66, 0.5, q + (ruido(u * 0.08, v * 0.08) - 0.5) * 0.16) * 21 + ruido(u * 0.07 + 4, v * 0.07) * 1.6; h = plano(h, u, v, -8, -8, 12, 22, 5); const [d, a] = trilha(u, v, SUBIDA_VENTOS); return h + (a - h) * suave(5.4, 2.7, d); },
    camps: [[-10, 12, 7, 3, 22, ['gaviao']], [6, -18, 7, 3, 22, ['gaviao', 'elemental_vento']], [-40, -14, 7, 3, 21, ['caranguejo', 'gaviao']]], baus: [[-16, -16, 24], [-2, 43, 22]] },
  { id: 'corais', nome: 'Ilha dos Corais', x: -236, z: 664, raio: 52, sem: 31.9, nivel: 25, mapa: [0, 66], colhe: { coral_vivo: 12, concha: 7 }, portal: [-6, -31],
    dentro: (h, u, v, k, d) => { h += suave(0.3, 0.7, 0.5 + 0.5 * Math.sin(d * 0.42 + ruido(u * 0.05, v * 0.05) * 5)) * 1.7; const p = suave(0.58, 0.68, fbm(u * 0.06 + 40, v * 0.06)); return plano(plano(h + (NIVEL_MAR - 0.7 - h) * p, u, v, 4, 4, 9, 1.8, 6), u, v, -6, -31, 3.5, 1, 6); },
    camps: [[-27, 10, 8, 3, 24, ['golem_coral', 'caranguejo']], [26, -14, 8, 3, 25, ['golem_coral']], [10, 30, 8, 4, 26, ['golem_coral', 'caranguejo']]], baus: [[4, 5, 27], [-34, -12, 26]] },
  { id: 'nevoa', nome: 'Ilha da Névoa', x: 690, z: 276, raio: 58, sem: 40.2, nivel: 28, mapa: [0, 74], colhe: { madeira: 6, cogumelo: 6 }, portal: [-39, -8],
    dentro: (h, u, v) => { const p = suave(0.47, 0.6, fbm(u * 0.055 + 12, v * 0.055)); h = NIVEL_MAR + 0.9 + ruido(u * 0.08, v * 0.08) * 0.9 - p * 1.5; return plano(plano(h, u, v, 6, 2, 11, 0.6, 6), u, v, -39, -8, 3, 0.6, 5); },
    camps: [[-22, 22, 8, 4, 27, ['marujo_fantasma']], [26, 24, 8, 4, 28, ['marujo_fantasma', 'espectro']], [6, 2, 11, 5, 29, ['marujo_fantasma']], [18, -28, 8, 3, 28, ['espectro']]], baus: [[8, -4, 30], [-10, -32, 29]] },
  { id: 'ossada', nome: 'Ilha da Ossada', x: 74, z: -706, raio: 60, sem: 51.6, nivel: 30, neve: true, mapa: [0, -74], colhe: { erva_gelida: 6, cristal: 6 }, portal: [6, 42],
    dentro: (h, u, v) => { const [c, q] = placas(u / 17 + 5, v / 17); h += 0.8 + q * 2.6 * suave(0.06, 0.3, c) + (fbm(u * 0.05, v * 0.05) - 0.5) * 3; return plano(plano(h, u, v, -2, -4, 19, 2.2, 8), u, v, 6, 42, 3, 1.2, 6); },
    camps: [[-32, 16, 8, 3, 29, ['morsa', 'lobo_neve']], [32, 12, 8, 3, 30, ['morsa']], [-2, -34, 9, 4, 31, ['morsa', 'yeti']]], baus: [[-3, -8, 32], [36, -20, 31]] },
  { id: 'dentes', nome: 'Dentes do Kraken', x: 726, z: -322, raio: 50, sem: 63.3, nivel: 34, mapa: [0, -66], colhe: { minerio: 5, pedra: 4 }, portal: [-33, 20],
    dentro: (h, u, v, k, d) => { h = plano(h + 0.5 + ruido(u * 0.09, v * 0.09) * 1.2, u, v, -33, 20, 3, 1, 6); h += (-6.5 - h) * suave(22, 16.5, d + (ruido(u * 0.1 + 7, v * 0.1) - 0.5) * 4); return v > 0 ? h + (-6 - h) * suave(13.5, 8.5, Math.abs(u - 5 + (ruido(v * 0.12, 4) - 0.5) * 2)) : h; }, // a boca da lagoa fica do lado do continente: da para entrar de navio
    camps: [[0, 0, 13, 2, 34, ['agua_viva'], 'kraken']], baus: [[36, 14, 36], [-6, -36, 35]] },
  { id: 'caldeirao', nome: 'Caldeirão', x: 318, z: 716, raio: 90, sem: 72.8, nivel: 36, brasa: true, mapa: [0, 108], colhe: { erva_fogo: 9, vidro_vulcao: 9, minerio: 6 }, portal: [-14, -66],
    dentro: (h, u, v, k, d) => { h += (fbm(u * 0.05, v * 0.05 + 6) - 0.5) * 5 * suave(0.2, 0.5, k); h += suave(66, CRATERA.borda, d) * (CRATERA.alto - 2.5); return h + (CRATERA.fundo + ruido(u * 0.1, v * 0.1) * 0.5 - h) * suave(CRATERA.borda - 0.5, CRATERA.r, d); },
    camps: [[-46, -30, 9, 4, 35, ['salamandra', 'cao_brasa']], [44, -34, 9, 4, 36, ['salamandra']], [50, 34, 9, 4, 36, ['salamandra', 'golem']], [-48, 36, 9, 4, 37, ['salamandra']], [0, 0, 14, 3, 38, ['salamandra'], 'mae_magma']], baus: [[9, 9, 40], [60, 0, 37], [-30, 58, 37]] },
];
export const ilha = (id) => ILHAS.find((i) => i.id === id);
for (const i of ILHAS) { i.ext = i.raio * 1.85; i.px = i.x + i.portal[0]; i.pz = i.z + i.portal[1]; }

/** Distancia ate a beira, contando do meio: 0 no centro, 1 na costa. */
const costa = (i, u, v) => { const a = Math.atan2(v, u); return Math.hypot(u, v) / (i.raio * (0.84 + 0.32 * ruido(Math.cos(a) * 1.8 + i.sem, Math.sin(a) * 1.8 + i.sem))); };
export function relevoDaIlha(i, x, z) {
  const u = x - i.x, v = z - i.z, k = costa(i, u, v), h = NIVEL_MAR + 2.6 * suave(1, 0.72, k) + (LEITO - NIVEL_MAR) * suave(0.95, 1.55, k), t = suave(0.97, 0.7, k);
  return t > 0 ? h + (i.dentro(h, u, v, k, Math.hypot(u, v)) - h) * t : h;
}
/** A ilha que tem este ponto dentro da sua malha, ou null no mar aberto. */
export function ilhaEm(x, z) { for (const i of ILHAS) if (Math.abs(x - i.x) < i.ext && Math.abs(z - i.z) < i.ext) return i; return null; }
/** Malha de alturas de cada ilha: so e calculada quando alguem chega perto. */
const CEL = 2.1;
function* fazerMalha(i) {
  if (i.malha) return i.malha; const n = Math.ceil((i.ext * 2) / CEL), a = new Float32Array((n + 1) * (n + 1)), lim = (n * CEL) / 2;
  for (let q = 0; q <= n; q++) { for (let p = 0; p <= n; p++) a[q * (n + 1) + p] = p && q && p < n && q < n ? relevoDaIlha(i, i.x + p * CEL - lim, i.z + q * CEL - lim) : LEITO; if (q % 5 === 4) yield; }
  return (i.malha ||= { CEL, N: n, LIM: lim, alturas: a });
}
export function malhaDaIlha(i) { if (i.malha) return i.malha; const g = fazerMalha(i); let r; do r = g.next(); while (!r.done); return r.value; }
/** A mesma conta, aos poucos. */
malhaDaIlha.passos = fazerMalha;
/** Altura do chao fora do continente (fundo do mar ou ilha), no mesmo triangulo que aparece na tela. */
export function alturaNoMar(x, z) {
  const i = ilhaEm(x, z); if (!i) return LEITO; const m = malhaDaIlha(i), n = m.N, fx = Math.max(0, Math.min(n - 0.001, (x - i.x + m.LIM) / CEL)), fz = Math.max(0, Math.min(n - 0.001, (z - i.z + m.LIM) / CEL));
  const p = Math.floor(fx), q = Math.floor(fz), u = fx - p, v = fz - q, k = q * (n + 1) + p, a = m.alturas[k], b = m.alturas[k + 1], c = m.alturas[k + n + 1], d = m.alturas[k + n + 2];
  return u + v <= 1 ? a + u * (b - a) + v * (c - a) : d + (1 - u) * (c - d) + (1 - v) * (b - d);
}
const VULCAO = ILHAS.find((i) => i.id === 'caldeirao');
/** Rios de lava que descem do Caldeirao e as rachaduras da cratera. */
export function lavaDaIlha(x, z) {
  const u = x - VULCAO.x, v = z - VULCAO.z, d = Math.hypot(u, v); if (d > 80) return 0;
  if (d < CRATERA.r + 3) { const [c] = placas(u / 7 + 2, v / 7); return suave(0.13, 0.05, c) * suave(4, 7, d) * suave(CRATERA.r + 2, CRATERA.r - 1, d); }
  const a = Math.atan2(v, u) + (ruido(d * 0.06, 3) - 0.5) * 1.1; let q = 0; for (const [g, larg, ate] of [[0.35, 2.6, 78], [2.45, 2.9, 78], [4.02, 2.3, 60]]) { const dd = Math.atan2(Math.sin(a - g), Math.cos(a - g)) * d; q = Math.max(q, suave(larg, larg * 0.5, Math.abs(dd)) * suave(ate, ate - 8, d)); }
  return q * suave(CRATERA.borda - 3, CRATERA.borda + 3, d);
}
export const cinzaDaIlha = (x, z) => suave(1.25, 0.8, Math.hypot(x - VULCAO.x, z - VULCAO.z) / VULCAO.raio);
/** 1 = neve, fora do continente: o mar do norte e a Ossada. */
export const neveNoMar = (x, z, base) => { const o = ILHAS.find((i) => i.neve); return Math.max(base * suave(560, 430, Math.abs(x)), suave(o.raio * 2.4, o.raio * 1.5, Math.hypot(x - o.x, z - o.z))); };
/** Nome do trecho de mar aberto. */
export const nomeDoMar = (x, z) => (Math.abs(x) > Math.abs(z) ? (x < 0 ? 'Mar do Poente' : 'Mar do Nascente') : z < 0 ? 'Mar Gelado' : 'Mar Quente');

/** Quem mora no mar aberto: [x, z, raio, quantos, nivel, tipos, chefe]. */
export const RONDAS = [
  [-476, -62, 14, 2, 7, ['agua_viva']], [-468, 236, 16, 2, 9, ['agua_viva']], [-572, 28, 16, 2, 11, ['tubarao']], [-664, -76, 16, 2, 14, ['tubarao', 'agua_viva']], [-628, 226, 22, 2, 15, ['navio_pirata']], [-596, 424, 22, 2, 17, ['navio_pirata', 'tubarao']], [-822, 236, 22, 2, 18, ['navio_pirata']],
  [-606, -366, 16, 3, 20, ['tubarao']], [-846, -300, 22, 2, 22, ['navio_pirata']], [-470, 540, 18, 3, 22, ['agua_viva', 'tubarao']], [-60, 548, 18, 3, 24, ['agua_viva']], [-384, -640, 22, 2, 25, ['navio_pirata']], [-150, -560, 18, 3, 26, ['agua_viva', 'tubarao']], [536, 160, 18, 3, 26, ['agua_viva']], [330, -560, 18, 3, 29, ['tubarao']], [80, 640, 20, 3, 28, ['tubarao']],
  [586, 40, 24, 0, 30, [], 'navio_fantasma'], [556, 430, 18, 3, 31, ['tubarao', 'agua_viva']], [566, -190, 18, 3, 32, ['tubarao']], [862, -70, 20, 3, 33, ['tubarao', 'agua_viva']], [640, 640, 22, 3, 35, ['navio_pirata']]];

/** Rochedos soltos no mar aberto e o que boia por ai. Sorteados uma vez, iguais para todo mundo. */
const sorte = (n) => () => { n = (n * 1664525 + 1013904223) % 4294967296; return n / 4294967296; };
const longeDeTudo = (x, z, folga) => ILHAS.every((i) => Math.hypot(x - i.x, z - i.z) > i.raio * 1.6 + folga) && ABERTURAS.every((a) => Math.hypot(x - a.x, z - a.z) > 74 + folga) && Math.max(Math.abs(x), Math.abs(z)) > 452;
export const PEDRAS_MAR = [], BOIANDO = [];
{ const r = sorte(77), RAIO = { rochedo_mar: 3.1, rochedo_mar2: 2.7, rochedo_mar3: 3.4 }, pecas = Object.keys(RAIO);
  for (let t = 0; PEDRAS_MAR.length < 54 && t < 900; t++) { // de vez em quando um grupinho de tres
    const x = (r() - 0.5) * 2 * (MAR - 60), z = (r() - 0.5) * 2 * (MAR - 60), n = r() < 0.4 ? 3 : 1; if (!longeDeTudo(x, z, 14) || RONDAS.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2] + 22) || PEDRAS_MAR.some((q) => Math.hypot(q.x - x, q.z - z) < 62)) continue;
    for (let i = 0; i < n; i++) { const peca = pecas[Math.floor(r() * 3)], a = r() * 6.283, d = i ? 7 + r() * 6 : 0, esc = (i ? 0.6 : 0.95) + r() * 0.8; PEDRAS_MAR.push({ peca, x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, y: NIVEL_MAR, rot: r() * 6.283, esc, raio: RAIO[peca] }); }
  }
  for (let t = 0; BOIANDO.length < 70 && t < 1500; t++) { const x = (r() - 0.5) * 2 * (MAR - 30), z = (r() - 0.5) * 2 * (MAR - 30); if (!longeDeTudo(x, z, -30) || BOIANDO.some((q) => Math.hypot(q.x - x, q.z - z) < 78) || PEDRAS_MAR.some((q) => Math.hypot(q.x - x, q.z - z) < 12)) continue; BOIANDO.push({ id: BOIANDO.length, x, z, tipo: 'carga' }); }
}
/** Garrafas com bilhete: cada uma so se pega uma vez e conta de um lugar para procurar. */
export const GARRAFAS = [
  { id: 'g1', x: -462, z: 66, texto: 'Quem achar isto: siga pro oeste do porto. Tem uma ilha com sombra e coco. Eu fiquei. Não me procurem.', aponta: 'coqueiros' },
  { id: 'g2', x: -512, z: -128, texto: 'O farol pisca três vezes. Pisquei de volta com a lanterna. Agora ele pisca quatro.', aponta: 'fmares' },
  { id: 'g3', x: -618, z: 262, texto: 'Aviso aos navegantes: a Capitã canta quando vai atacar. Se ouvir desafinar, reme.', aponta: 'caveira' },
  { id: 'g4', x: -560, z: -420, texto: 'Meu chapéu voou. Depois minha rede. Depois meu irmão. Ele está bem, está rindo lá em cima.', aponta: 'ventos' },
  { id: 'g5', x: -300, z: 540, texto: 'As pedras são coloridas e andam. Isso não é mapa, é desabafo.', aponta: 'corais' },
  { id: 'g6', x: 590, z: 214, texto: 'Entramos na névoa às seis. O relógio ainda marca seis. O cozinheiro diz que é a terceira vez que ele faz essa janta.', aponta: 'nevoa' },
  { id: 'g7', x: 168, z: -600, texto: 'Montamos acampamento numa caverna branca. De manhã vi que a caverna tinha dentes.', aponta: 'ossada' },
  { id: 'g8', x: 620, z: -250, texto: 'Oito pedras em roda, e a água no meio não faz onda. Bicho grande segura a respiração quando você passa.', aponta: 'dentes' },
  { id: 'g9', x: 210, z: 560, texto: 'Dá pra fritar ovo no chão. O ovo, a frigideira e a bota. Vale a visita.', aponta: 'caldeirao' },
];

const volta = (n, r, f, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * Math.PI * 2; return f(Math.cos(a) * r, Math.sin(a) * r, a, i); });
/** O porto do continente: de onde o barco sai. */
export const PORTO = { id: 'porto', nome: 'Porto dos Guris', x: -372, z: 8, nivel: 6, portal: { x: -350, z: 21 } };
/** Tampos do pier: [x0, x1, z0, z1]. Da para andar em cima, e barco nao passa. */
export const TAMPO = 0.35, TAMPOS = [[-412, -375, 6.7, 9.3], [-413.3, -410.7, -6, 22]];
export function noPier(x, z) { if (x > -374 || x < -414 || z < -7 || z > 23) return false; for (const [a, b, c, d] of TAMPOS) if (x > a && x < b && z > c && z < d) return true; return false; }
/** O que so existe em cada ilha, contado a partir do meio dela. `y`: quanto sobe ou afunda. `furos`: onde uma peca grande barra a passagem. */
export const COISAS = {
  coqueiros: [
    { peca: 'castelo_areia', x: 27, z: -10, r: 2.2, circulo: 1.5, esc: 1.4 }, { peca: 'guarda_sol', x: -25, z: 22, r: 0.4, circulo: 0.2 }, { peca: 'guarda_sol', x: -19, z: 27, r: 1.7, circulo: 0.2, esc: 0.9 }, { peca: 'rede_dormir', x: -2, z: 13, r: 0.5, circulo: 0.3 }, { peca: 'bote_virado', x: 31, z: 6, r: 1.1, circulo: 1.3 }, { peca: 'concha_gigante', x: -9, z: 31, r: 0.3, circulo: 0.9 }, { peca: 'tocha_praia', x: 21, z: 18, circulo: 0.2 }, { peca: 'tocha_praia', x: 26, z: 11, circulo: 0.2 }],
  fmares: [
    { peca: 'farol_mares', x: -5, z: -4, r: 0.9, circulo: 3.1 }, { peca: 'ancora', x: 9, z: 6, r: 2, circulo: 0.9, esc: 1.2 }, { peca: 'rede_pesca', x: 23, z: 5, r: 0.8, circulo: 0.8 }, { peca: 'barco_quebrado', x: -8, z: 34, r: 2.3, circulo: 2 }, { peca: 'boia_mar', x: 41, z: 21, esc: 1.2, boia: true }, { peca: 'boia_mar', x: -38, z: -24, esc: 1.2, boia: true }],
  caveira: [
    { peca: 'rocha_caveira', x: -24, z: -21, r: 0.85, esc: 1.35, furos: [[-4.2, 0, 2.6], [4.2, 0, 2.6], [0, -4, 3.4], [-3, -3, 2.6], [3, -3, 2.6]] },
    ...[[6, 6, 0.6], [23, 24, 3.6], [4, 25, 1.9]].map(([x, z, r]) => ({ peca: 'tenda_pirata', x, z, r, circulo: 1.8 })), { peca: 'mastro_caveira', x: 14, z: 14, r: 0.6, circulo: 0.5 }, { peca: 'fogueira', x: 14, z: 19, circulo: 0.8 },
    ...[[28, 8, -0.7], [30, 14, -0.4], [28, 20, 0]].map(([x, z, r]) => ({ peca: 'canhao', x, z, r: 1.57 + r, circulo: 0.8 })), ...[[2, 12, 0], [19, 6, 1], [9, 28, 2]].map(([x, z, r]) => ({ peca: 'barris_rum', x, z, r, circulo: 0.8 })), { peca: 'gaiola', x: 21, z: 13, r: 1, circulo: 0.9 }, { peca: 'x_tesouro', x: 30, z: -36, r: 0.6 }],
  ventos: [
    { peca: 'moinho_vela', x: -8, z: -10, r: 0.7, circulo: 2.4 }, ...volta(7, 15, (x, z, a, i) => ({ peca: 'cata_vento', x: x - 8, z: z - 8, r: i * 1.3, circulo: 0.25, esc: 0.9 + (i % 3) * 0.3 }), 0.4), ...[[24, -30, 13], [-34, -36, 17], [4, 8, 31], [-26, -2, 34], [36, 28, 15]].map(([x, z, y], i) => ({ peca: 'ilhota_no_ar', x, z, y, noAr: true, r: i * 1.7, esc: 0.8 + (i % 3) * 0.35 }))],
  corais: [
    { peca: 'arco_coral', x: 4, z: -16, r: 0.3, esc: 1.3, furos: [[-3.6, 0, 1.2], [3.6, 0, 1.2]] }, { peca: 'ostra_gigante', x: 4, z: 9, r: Math.PI, circulo: 1.6 }, { peca: 'coral_torre', x: -18, z: -8, r: 1, circulo: 1.5, esc: 1.3 }, { peca: 'coral_torre', x: 20, z: 16, r: 3, circulo: 1.5, esc: 1.7 }, { peca: 'coral_torre', x: -10, z: 24, r: 5, circulo: 1.5 }],
  nevoa: [
    { peca: 'proa_naufragada', x: 6, z: -9, r: 0.5, esc: 1.2, furos: [[0, 0, 2.6], [0, 3.6, 2.2], [0, -3.4, 1.8]] }, { peca: 'popa_naufragada', x: -20, z: -14, r: 2.4, esc: 1.1, furos: [[0, 0, 2.8], [0, 3, 2.4]] }, { peca: 'mastro_quebrado', x: 22, z: 8, r: 1.9, circulo: 0.6 }, { peca: 'mastro_quebrado', x: -12, z: 26, r: 4, circulo: 0.6, esc: 0.8 }, { peca: 'ancora', x: 16, z: -18, r: 0.8, circulo: 1.1, esc: 1.8 }, ...[[-32, -4], [-24, 6], [-10, 4], [18, 14], [28, -8]].map(([x, z], i) => ({ peca: 'lanterna_fantasma', x, z, r: i * 1.1, circulo: 0.2 }))],
  ossada: [
    { peca: 'cranio_baleia', x: -2, z: 11, r: 0, esc: 1.5, furos: [[0, 0, 2.2], [0, 2.4, 1.6]] }, ...Array.from({ length: 6 }, (_, i) => ({ peca: 'costela_baleia', x: -2, z: 5 - i * 3.6, r: 0, esc: [1.15, 1.35, 1.42, 1.32, 1.12, 0.86][i], furos: [[-3.4, 0, 0.5], [3.4, 0, 0.5]] })), ...Array.from({ length: 5 }, (_, i) => ({ peca: 'vertebra_baleia', x: -2 + Math.sin(i * 0.5) * 1.6, z: -18 - i * 2.4, r: i * 0.15, circulo: 0.7, esc: 1.2 - i * 0.16 })), { peca: 'trono_gelo', x: 30, z: -24, r: -0.9, circulo: 1.4 }],
  dentes: volta(9, 31, (x, z, a, i) => ({ peca: 'dente_pedra', x: x * (0.86 + (i % 3) * 0.14), z: z * (0.86 + (i % 3) * 0.14), r: Math.PI / 2 - a, circulo: 2.1, esc: 1 + ((i * 7) % 5) * 0.16 }), 0.35).filter((o) => Math.hypot(o.x + 33, o.z - 20) > 9),
  caldeirao: [
    ...volta(8, 27, (x, z, a, i) => ({ peca: 'espinho_lava', x, z, r: Math.PI / 2 - a, circulo: 1.3, esc: 1 + ((i * 5) % 4) * 0.22 }), 0.2), { peca: 'cabeca_pedra', x: -20, z: -62, r: 0.2 + Math.PI, circulo: 1.5, esc: 1.5 }, { peca: 'cabeca_pedra', x: -6, z: -61, r: Math.PI - 0.2, circulo: 1.5, esc: 1.35 }, { peca: 'cabeca_pedra', x: 62, z: 14, r: 1.4, circulo: 1.5, esc: 1.7 }, { peca: 'cabeca_pedra', x: -58, z: 22, r: -1.7, circulo: 1.5, esc: 1.4 }, ...[[30, -48], [-52, -10], [46, 46], [-20, 62]].map(([x, z], i) => ({ peca: 'fumarola', x, z, r: i, circulo: 0.9, esc: 1 + (i % 2) * 0.3 }))],
};
