// As alturas: gancho, asas e luvas. Numeros, precos, poleiros, penas douradas, correntes de ar e a conta de cair, planar e escalar. Sem tela.
import { faltaDoBarco } from './barcos.js';
import { ILHAS } from './ilhas.js';
import { MARCOS, TREINO } from './historia/lugares.js';
import { limitar } from './regras.js';
import { ruido } from './ruido.js';
import { LESTE, SOPROS, ZONAS } from './zonas.js';
import { AGUA, CONSTRUCOES, NATUREZA, OBRAS_DA_ILHA, altura, colidir, dentroDeCasa, lavaEm } from './terreno.js';

const { sin, cos, atan2, hypot, min, max, abs, PI, floor, round, exp, sqrt } = Math, volta = (a) => atan2(sin(a), cos(a));

// ------------------------------------------------------------------ equipamento
export const TOPO_ALTO = 5;
/** Tres aparelhos do Altino. O nivel 1 vem das missoes dele; do 2 ao 5 se paga. Cada lista: um numero por nivel. */
export const APARELHOS = {
  gancho: { nome: 'Gancho', icone: 'Anchor', dica: 'Alcança mais longe e volta mais depressa', alcance: [0, 19, 23, 27, 32, 38], recarga: [0, 2.6, 2.2, 1.8, 1.4, 1], custos: [0, 0, { ouro: 160, minerio: 8, seda: 4 }, { ouro: 420, minerio: 16, cristal: 4 }, { ouro: 900, minerio: 28, cristal: 10 }, { ouro: 1900, cristal: 22, essencia: 10 }] },
  asas: { nome: 'Asas de lona', icone: 'Feather', dica: 'Desce mais devagar e voa mais rápido', desce: [0, 2.7, 2.35, 2.05, 1.75, 1.45], vel: [0, 8.2, 9, 9.8, 10.7, 11.8], custos: [0, 0, { ouro: 200, seda: 8, madeira: 14 }, { ouro: 520, seda: 14, linho: 6 }, { ouro: 1100, seda: 22, seiva: 5 }, { ouro: 2300, linho: 16, essencia: 14 }] },
  luvas: { nome: 'Luvas de escalar', icone: 'Hand', dica: 'Sobe mais rápido e cansa menos', sobe: [0, 2, 2.4, 2.9, 3.5, 4.2], gasta: [0, 11, 9.6, 8.3, 7.1, 6], custos: [0, 0, { ouro: 150, minerio: 6, presa: 6 }, { ouro: 400, minerio: 14, seiva: 3 }, { ouro: 850, cristal: 8, seiva: 6 }, { ouro: 1800, cristal: 18, essencia: 9 }] },
};
export const NIVEL_ALTO = [0, 4, 8, 13, 19, 26];
/** Panos das asas. `penas`: quantas penas douradas liberam a cor. */
export const PANOS = [['#f2e3c2', 0], ['#e0703a', 0], ['#3f8fb8', 0], ['#d8432f', 0], ['#5aa33e', 0], ['#8a5fc0', 6], ['#2f3448', 12], ['#ff8fb8', 18], ['#35d0c0', 26], ['#ffffff', 36], ['#ffcf4a', 48]];
export const TIRAS = ['pano', 'pano2', 'pano3'];
export const altoNovo = () => ({ gancho: 0, asas: 0, luvas: 0, panos: [0, 1, 2], penas: [], raiz: 0 });
const inteiro = (v, teto) => limitar(Number.isFinite(+v) ? floor(+v) : 0, 0, teto);
export const panosValidos = (l) => TIRAS.map((_, i) => inteiro(Array.isArray(l) ? l[i] : i, PANOS.length - 1));
export function altoValido(v) {
  const a = altoNovo(); if (!v || typeof v !== 'object') return a; for (const k in APARELHOS) a[k] = inteiro(v[k], TOPO_ALTO); a.panos = panosValidos(v.panos); a.raiz = inteiro(v.raiz, 9);
  a.penas = [...new Set((Array.isArray(v.penas) ? v.penas : []).filter((p) => typeof p === 'string' && /^[a-z0-9_]{1,18}$/.test(p)))].slice(0, 200); return a;
}
/** Penas que existem mesmo, e o folego que elas dao. */
export const penasDe = (a) => (a?.penas || []).filter((p) => POLEIRO_DE.has(p)).length;
export const folegoMax = (a) => 100 + min(60, penasDe(a)) * 1.5;
export function melhorarAlto(h, k) {
  const o = Object.hasOwn(APARELHOS, k) && APARELHOS[k], n = h.alto[k]; if (!o || !n) return 'Primeiro ganhe esse aparelho com o Altino'; if (n >= TOPO_ALTO) return 'No máximo'; if (h.nivel < NIVEL_ALTO[n + 1]) return `Libera no nível ${NIVEL_ALTO[n + 1]}`;
  const c = o.custos[n + 1], f = faltaDoBarco(h, c); if (f) return f; for (const [m, q] of Object.entries(c)) if (m === 'ouro') h.ouro -= q; else h.materiais[m] -= q; h.alto[k]++; return '';
}

// ------------------------------------------------------------------ poleiros: onde o gancho agarra e onde da para ficar em pe
/** peca: [x, y, z do apoio na peca, tipo, distancia do pe do objeto (0 = so de gancho), barriga da copa]. */
const APOIO = {
  arvore_gigante: [0, 16.95, 0, 'madeira', 1.7, 2.7], arvore_gigante2: [0, 13.4, 0, 'madeira', 1.3, 1.9], rochedo_cinza: [1.4, 6.35, -1.1, 'pedra', 4.4, 0], rochedo_barro: [0, 5.5, 0, 'pedra', 4.2, 0], iceberg_pico: [0.4, 8.6, 0, 'pedra', 4.2, 0], cristal_torre: [0, 5.35, 0, 'pedra', 1.9, 0],
  arvore_araucaria: [0, 9.2, 0, 'madeira', 0.5, 1.9], arvore_araucaria2: [0, 7, 0, 'madeira', 0.5, 1.9], arvore_pinheiro2: [0, 7.5, 0, 'madeira', 0.45, 0.9], arvore_pinheiro_neve2: [0, 7.5, 0, 'madeira', 0.45, 0.9], arvore_congelada: [-0.1, 3.5, 0.4, 'madeira', 0.4, 1], arvore_ipe: [-0.6, 4.95, 0.6, 'madeira', 0.5, 1.5], arvore_outono: [0, 4.7, 0, 'madeira', 0.45, 1.2],
  guilda: [0, 10.4, 3.6, 'telhado', 0, 0], moinho: [0, 7.8, 0, 'telhado', 0, 0], farol: [0, 12.9, 0, 'telhado', 0, 0], arvore_oca: [0, 8, 0, 'madeira', 0, 0], casa_torre: [0.35, 9.5, -0.45, 'telhado', 0, 0], casa_arvore: [1, 9.3, -1.9, 'madeira', 0, 0], navio: [0.9, 9.6, -0.3, 'cesto', 0, 0], arco_pedra: [0, 6.05, 0, 'pedra', 0, 0],
  estaleiro: [0, 6.8, 5, 'telhado', 0, 0], torre_treino: [0, 11, 0, 'madeira', 1.6, 0], farol_mares: [0, 16.7, 0, 'cesto', 0, 0], moinho_vela: [0, 8, 0, 'telhado', 0, 0], rocha_caveira: [-1.1, 9.3, -1, 'pedra', 0, 0], proa_naufragada: [1.6, 8.2, -0.2, 'cesto', 0, 0], cabeca_pedra: [1, 4.75, -0.8, 'pedra', 1.7, 0], mastro_caveira: [0, 6.5, 0, 'cesto', 0, 0], arco_coral: [-0.4, 4.9, 0, 'pedra', 0, 0], costela_baleia: [0, 6.4, -0.3, 'pedra', 0, 0], popa_naufragada: [0, 6.6, 0, 'cesto', 0, 0],
  casa_ceu2: [0, 5.35, 0, 'telhado', 0, 0], casa_ceu: [0, 8.05, 0, 'cesto', 0, 0], pilar_ceu: [0, 4.05, 0, 'pedra', 0, 0], para_raio: [0, 5.75, 0, 'cesto', 0, 0], arvore_nuvem2: [0, 6, 0, 'madeira', 0, 0],
};
export const RAIO_POLEIRO = { madeira: 1.05, pedra: 1.05, telhado: 0.95, cesto: 0.85 };
const COMUM = /^arvore_(arau|pinh|cong|ipe|outo)/, CASA = 52, SEMPRE = new Set(['guilda', 'moinho', 'farol', 'arvore_oca', 'casa_torre', 'casa_arvore', 'navio', 'estaleiro', 'torre_treino', 'arco_pedra']);
function apoio(q, id) {
  const a = APOIO[q.peca], esc = q.esc || 1, r = q.rot ?? q.r ?? 0, s = sin(r), c = cos(r), x = q.x + (a[0] * c + a[2] * s) * esc, z = q.z + (a[2] * c - a[0] * s) * esc, chao = q.y ?? altura(q.x, q.z);
  return { id, x, z, y: chao + a[1] * esc + 0.12, tipo: a[3], r: r % (PI * 2), peca: q.peca, chao, pe: a[4] ? { x: q.x, z: q.z, raio: a[4] * esc, bojo: a[5] * esc } : null, pena: q.peca !== 'torre_treino' };
}
/** Todos os poleiros do mundo: predios e marcos sempre; arvore gigante e rochedo, no maximo um por quadra de 52 m, o mais alto; arvore comum so onde nao ha outro por perto. */
export const POLEIROS = [], POLEIRO_DE = new Map();
{
  const poe = (p) => { if (POLEIRO_DE.has(p.id) || POLEIROS.some((o) => hypot(o.x - p.x, o.z - p.z) < 15)) return; POLEIROS.push(p); POLEIRO_DE.set(p.id, p); };
  for (const q of [...CONSTRUCOES, ...MARCOS]) if (SEMPRE.has(q.peca) && q.x < 1000) poe(apoio(q, `${q.id && /^[a-z0-9_]+$/.test(q.id) ? q.id : q.peca}`));
  const quadras = new Map(); for (const q of NATUREZA) { if (!APOIO[q.peca] || COMUM.test(q.peca)) continue; const p = apoio(q, `q${floor((q.x + 420) / CASA)}_${floor((q.z + 420) / CASA)}`), o = quadras.get(p.id); if (!o || p.y - p.chao > o.y - o.chao) quadras.set(p.id, p); } for (const p of quadras.values()) poe(p);
  const comuns = new Map(); for (const q of NATUREZA) if (COMUM.test(q.peca) && APOIO[q.peca]) { const p = apoio(q, `a${floor((q.x + 420) / 44)}_${floor((q.z + 420) / 44)}`), o = comuns.get(p.id); if (p.y - p.chao > 6.4 && (!o || p.y - p.chao > o.y - o.chao)) comuns.set(p.id, p); } for (const p of comuns.values()) if (!POLEIROS.some((o) => hypot(o.x - p.x, o.z - p.z) < 36)) poe(p);
  for (const i of ILHAS) { let n = 0; for (const q of OBRAS_DA_ILHA(i)) if (APOIO[q.peca]) { const p = apoio(q, `${i.id}_${n}`), t = POLEIROS.length; poe(p); if (POLEIROS.length > t) n++; } }
  { let n = 0; for (const q of ZONAS.ceu.coisas) if (APOIO[q.peca]) { const p = apoio(q, `ceu_${n}`), t = POLEIROS.length; poe(p); if (POLEIROS.length > t) n++; } }
}
export const TOTAL_PENAS = POLEIROS.filter((p) => p.pena).length;

// ------------------------------------------------------------------ correntes de ar: sobem quem esta de asas abertas
/** { x, z, raio, base, topo, forca } */
export const CORRENTES = [{ id: 'sopro', x: TREINO.sopro.x, z: TREINO.sopro.z, raio: 4.4, base: altura(TREINO.sopro.x, TREINO.sopro.z), topo: altura(TREINO.sopro.x, TREINO.sopro.z) + 24, forca: 7.5, maquina: true }];
{
  const L = 84; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { // uma por quadra grande, onde o relevo mais sobe e desce
    let m = null; for (let k = 0; k < 14; k++) { const x = -420 + (i + 0.12 + 0.76 * ruido(i * 7.3 + k * 1.7, j * 3.1)) * L, z = -420 + (j + 0.12 + 0.76 * ruido(j * 5.9 + 40, i * 2.3 + k * 2.1)) * L, h = altura(x, z); if (h < AGUA + 0.4 || abs(x) > 396 || abs(z) > 396 || hypot(x, z) < 64) continue; let d = 0; for (const [a, b] of [[20, 0], [-20, 0], [0, 20], [0, -20]]) d = max(d, abs(altura(x + a, z + b) - h)); if (d > 40 || !colideLivre(x, z)) continue; if (!m || d > m.d) m = { x, z, h, d }; }
    if (m && m.d > 4.5 && !CORRENTES.some((c) => hypot(c.x - m.x, c.z - m.z) < 60)) CORRENTES.push({ id: `c${i}_${j}`, x: m.x, z: m.z, raio: 4.5 + ruido(i + 3, j + 9) * 2, base: m.h, topo: m.h + 26 + ruido(i * 2 + 1, j * 3) * 14, forca: 6.5 });
  }
  for (const i of ILHAS) { const v = i.id === 'caldeirao', x = i.x + (v ? 0 : i.raio * 0.45), z = i.z + (v ? 0 : -i.raio * 0.35), h = altura(x, z); CORRENTES.push({ id: `v_${i.id}`, x, z, raio: v ? 11 : 5.5, base: max(h, AGUA), topo: max(h, AGUA) + (v ? 46 : 30), forca: v ? 10 : 7, quente: v }); }
  const q = ZONAS.ceu.porta, h = altura(q.x, q.z); CORRENTES.push({ id: 'escada', x: q.x, z: q.z, raio: q.raio, base: h, topo: 92, forca: 10, zona: 'ceu' }, ...SOPROS);
}
function colideLivre(x, z) { const p = colidir({ x, z }, 1.5); return abs(p.x - x) + abs(p.z - z) < 0.01; }
/** Quanto o ar sobe neste ponto (m/s). Perto do topo perde a forca. */
export function ventoEm(x, y, z) { for (const c of CORRENTES) { const d = hypot(x - c.x, z - c.z); if (d > c.raio || y < c.base - 1 || y > c.topo) continue; return c.forca * min(1, (c.topo - y) / 5) * min(1, (c.raio - d) / 1.2 + 0.35); } return 0; }

// ------------------------------------------------------------------ mirar o gancho
/** O melhor poleiro para quem esta em (x, y, z) olhando para `rumo`: o do meio da tela ganha do mais perto. */
export function mirarGancho(x, y, z, rumo, alcance, fora = null, lista = POLEIROS) {
  let melhor = null, nota = 1e9; for (const p of lista) { const dx = p.x - x, dz = p.z - z; if (p.id === fora || abs(dx) > alcance || abs(dz) > alcance) continue; const h = hypot(dx, dz), d = hypot(h, p.y - y); if (d > alcance || d < 3.2 || p.y < y - 14) continue; const c = h < 2.5 ? 0.6 : cos(volta(atan2(dx, dz) - rumo)); if (c < 0.3) continue; const n = d * (1.9 - c); if (n < nota) { nota = n; melhor = p; } } return melhor;
}
export const duraPuxada = (d) => limitar(d / 24, 0.42, 1.35);
/** Caminho da puxada: sobe antes de chegar, para cair em pe na plataforma. */
export function caminho(de, ate, k) { const u = k * k * (3 - 2 * k), topo = max(de.y, ate.y) + 1.6, a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; return { x: a * de.x + b * (de.x * 0.35 + ate.x * 0.65) + c * ate.x, y: a * de.y + b * topo + c * ate.y, z: a * de.z + b * (de.z * 0.35 + ate.z * 0.65) + c * ate.z }; }

// ------------------------------------------------------------------ cair, planar, escalar
export const AR = { peso: 21, limite: 26, salto: 7.4, abre: -11, seguro: 17.5, dano: 0.028, maior: 0.4, teto: 74, rajada: 20, folegoRajada: 18, dura: 0.85, volta: 26, mergulho: 27, alto: 2.6 };
/** Parte da vida que a queda tira. Nunca mata: quem cai fica com pelo menos 1 de vida. */
export const danoDaQueda = (vy, naAgua) => (naAgua || vy < AR.seguro ? 0 : min(AR.maior, (vy - AR.seguro) * AR.dano));
/** Golpe do ceu: quanto mais alto comecou, mais forte (ate o dobro e meio da arma). */
export const forcaDoMergulho = (h) => limitar(1.1 + h * 0.075, 1.1, 2.6);
/** Um passo no ar. n: { x, y, z, r, vy, vel }. `guia` ate `guiaAte`: o sopro do aro leva para a altura do proximo. Devolve 'chao', 'agua', 'parede' ou ''. `asas`: nivel (0 = caindo); chao(x, z): altura do piso firme. */
export function passoNoAr(n, asas, dx, dz, dt, agora = 0) {
  const forca = min(1, hypot(dx, dz)), A = APARELHOS.asas; let vento = 0;
  if (asas) {
    const alvo = A.vel[asas] * (n.rajada > agora ? 1.85 : 0.72 + 0.28 * forca); n.vel += (alvo - n.vel) * (1 - exp(-dt * (n.rajada > agora ? 5 : 1.8))); const g = forca > 0.12 ? limitar(volta(atan2(dx, dz) - n.r) * 2.6, -2.5, 2.5) : 0; n.giro = (n.giro || 0) + (g - (n.giro || 0)) * (1 - exp(-dt * 6)); n.r = volta(n.r + n.giro * dt);
    vento = ventoEm(n.x, n.y, n.z); const quer = n.guiaAte > agora ? limitar((n.guia - n.y) * 1.3, -5, 7) : vento > 0.4 ? vento : -A.desce[asas] - (n.rajada > agora ? 1.4 : 0) - abs(n.giro) * 0.25; n.vy += (quer - n.vy) * (1 - exp(-dt * (n.vy < quer - 4 ? 5.5 : 3)));
  } else { n.vy = max(-AR.limite, n.vy - AR.peso * dt); const v = 6.2; n.vx = (n.vx ?? sin(n.r) * n.vel) + (dx * v - (n.vx ?? 0)) * (1 - exp(-dt * 2.2)) * (forca > 0.1 ? 1 : 0.25); n.vz = (n.vz ?? cos(n.r) * n.vel) + (dz * v - (n.vz ?? 0)) * (1 - exp(-dt * 2.2)) * (forca > 0.1 ? 1 : 0.25); n.vel = hypot(n.vx, n.vz); if (forca > 0.1) n.r = volta(n.r + limitar(volta(atan2(dx, dz) - n.r), -9 * dt, 9 * dt)); n.giro = 0; }
  const vx = asas ? sin(n.r) * n.vel : n.vx, vz = asas ? cos(n.r) * n.vel : n.vz; n.vento = vento; n.y = min(n.y + n.vy * dt, AR.teto); return deslizar(n, vx * dt, vz * dt, dt);
}
const _p = { x: 0, z: 0 };
/** Anda no ar respeitando morro, casa e tronco. Bate no morro: para, ou pousa se for manso. */
export function deslizar(n, mx, mz, dt) {
  const chaoDe = (x, z) => max(altura(x, z), AGUA), sobra = (x, z) => n.y - chaoDe(x, z); let x = n.x + mx, z = n.z + mz, bateu = false;
  if (sobra(x, z) < -0.35) { const h = hypot(mx, mz) || 1, rampa = (chaoDe(n.x + (mx / h) * 0.8, n.z + (mz / h) * 0.8) - chaoDe(n.x, n.z)) / 0.8; if (rampa > 1.7) { bateu = true; if (sobra(x, n.z) >= -0.35) z = n.z; else if (sobra(n.x, z) >= -0.35) x = n.x; else { x = n.x; z = n.z; } } }
  const h = sobra(x, z); if (h < 5.5) { _p.x = x; _p.z = z; colidir(_p, 0.4); const ex = _p.x - x, ez = _p.z - z, e = hypot(ex, ez); if (e > 0.01) { const k = min(1, (9 * dt + (h < 1 ? 0.12 : 0)) / e); x += ex * k; z += ez * k; bateu ||= e < 0.6; if (e > 0.5 && h < 2.4) n.y = max(n.y, chaoDe(x, z) + min(2.4, h + 6 * dt)); } }
  if (n.x > LESTE) { n.x = x; n.z = z; } else { n.x = limitar(x, -945, 945); n.z = limitar(z, -945, 945); } const c = chaoDe(n.x, n.z); if (n.y > c) return bateu ? 'parede' : ''; n.y = c; return altura(n.x, n.z) < AGUA - 0.35 ? 'agua' : 'chao';
}
/** Subida do terreno em (x, z), olhando para (dx, dz). */
export const ladeira = (x, z, dx, dz, d = 0.55) => (max(altura(x + dx * d, z + dz * d), AGUA - 1) - max(altura(x, z), AGUA - 1)) / d;
/** Para onde o barranco sobe. */
export function subida(x, z, d = 0.5) { const gx = (altura(x + d, z) - altura(x - d, z)) / (2 * d), gz = (altura(x, z + d) - altura(x, z - d)) / (2 * d); return { gx, gz, g: hypot(gx, gz) }; }
/** Um passo de escalada no barranco. Devolve true quando a parede acabou. */
export function escalarBarranco(n, luvas, dx, dz, dt) {
  const q = subida(n.x, n.z), forca = min(1, hypot(dx, dz)); n.g = q.g; if (q.g > 0.6) n.r = volta(n.r + limitar(volta(atan2(q.gx, q.gz) - n.r), -8 * dt, 8 * dt));
  if (forca > 0.1) { const g = max(0.4, abs(ladeira(n.x, n.z, dx / forca, dz / forca))), sobe = APARELHOS.luvas.sobe[luvas], v = min(3.4, (sobe * 1.05) / sqrt(1 + g * g) + 0.25) * forca, y0 = altura(n.x, n.z); _p.x = n.x + (dx / forca) * v * dt; _p.z = n.z + (dz / forca) * v * dt; colidir(_p, 0.35); n.x = _p.x; n.z = _p.z; n.subiu = max(0, altura(n.x, n.z) - y0); n.anda = forca; } else { n.subiu = 0; n.anda = 0; }
  n.y = max(altura(n.x, n.z), AGUA - 0.9); n.manso = q.g < 1.35 ? (n.manso || 0) + dt : 0; return n.manso > 0.16;
}
/** Escalada em volta de tronco ou rochedo com poleiro. Devolve true ao chegar perto do topo. */
export function escalarTronco(n, luvas, frente, lado, dt) {
  const p = n.p, sobe = APARELHOS.luvas.sobe[luvas], alto = p.y - p.chao, y0 = n.y; n.y = limitar(n.y + frente * sobe * dt, max(p.chao, altura(n.x, n.z)) - 0.2, p.y); n.subiu = max(0, n.y - y0); n.anda = min(1, abs(frente) + abs(lado)); n.a += (lado * sobe * 0.75 * dt) / max(1, n.raio);
  const k = limitar((n.y - p.chao) / alto, 0, 1), bojo = p.pe.bojo * sin(limitar((k - 0.42) / 0.5, 0, 1) * PI); n.raio = n.r0 + (1.7 - n.r0) * k * k + bojo; n.x = p.pe.x + (p.x - p.pe.x) * k + sin(n.a) * n.raio; n.z = p.pe.z + (p.z - p.pe.z) * k + cos(n.a) * n.raio; n.r = volta(n.a + PI); return n.y > p.y - 1.1;
}
/** Poleiro cujo tronco ou pedra esta encostado em (x, z), na direcao (dx, dz). */
export const encostado = (x, z, dx, dz) => POLEIROS.find((p) => { if (!p.pe) return false; const a = p.pe.x - x, b = p.pe.z - z, d = hypot(a, b); return d < p.pe.raio + 1.1 && (a * dx + b * dz) / (d || 1) > 0.55; }) || null;
/** Quem esta em (x, z, y) caindo pisa em algum poleiro? */
export const poleiroSob = (x, y0, y1, z) => POLEIROS.find((p) => abs(p.x - x) < 1.6 && abs(p.z - z) < 1.6 && y0 >= p.y - 0.05 && y1 <= p.y + 0.02 && hypot(p.x - x, p.z - z) < RAIO_POLEIRO[p.tipo] + 0.35) || null;
export const gastoDaEscalada = (luvas, anda, gelo = false) => APARELHOS.luvas.gasta[luvas] * (anda > 0.1 ? 1 : 0.35) * (gelo ? 1.35 : 1);

// ------------------------------------------------------------------ rede
export const MODOS = ['', 'puxa', 'poleiro', 'cai', 'plana', 'escala', 'mergulho'];
export const altoParaRede = (h) => (h.alto?.asas ? [h.alto.asas, ...h.alto.panos] : 0);
export const asasDaRede = (v) => (Array.isArray(v) && v[0] >= 1 ? { n: inteiro(v[0], TOPO_ALTO), panos: panosValidos(v.slice(1, 4)) } : null);
/** Estado de quem esta no alto, vindo de outro jogador: [modo, altura, poleiro, giro]. */
export function altoDaRede(v, x, z) { if (!Array.isArray(v)) return null; const m = MODOS[v[0] | 0], y = +v[1]; if (!m || !Number.isFinite(y)) return null; return { modo: m, y: limitar(y, min(AGUA, altura(x, z)) - 1, AR.teto + 6), p: typeof v[2] === 'string' ? POLEIRO_DE.get(v[2]) || null : null, giro: limitar(+v[3] || 0, -3, 3) }; }
