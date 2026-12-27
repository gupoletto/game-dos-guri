// O barco do guri em numeros: da canoa ao navio. Tamanho, leme, casco, canhao, preco e melhoria. Sem tela: testes/mar.test.js confere.
import { MATERIAIS } from './dados.js';
import { limitar } from './regras.js';
import { navega } from './terreno.js';

// vel em metros por segundo; vira em radianos por segundo; calado = agua que o casco pede; comp e larg = meio casco.
// vida e dano sao em relacao a quem manda no barco (vida e ataque do heroi), para valer em qualquer nivel.
// piloto e lugares: [lado, altura, frente] onde cada um fica. bocas: de onde sai o tiro, em cada bordo.
export const BARCOS = [
  { id: 'canoa', nome: 'Canoa', nivel: 1, vel: 7.2, vira: 2.5, calado: 0.35, comp: 2.2, larg: 0.52, vida: 1.1, dano: 0.75, cad: 1.15, alcance: 16, tiro: 'lanca', bocas: [[0, 0.75, 0.9]], piloto: [0, 0.08, -0.35], senta: true, lugares: [[0, 0.1, 0.95]], camera: 1.35,
    fala: 'Cabe você, um amigo e nenhum medo. Você rema e joga arpão.' },
  { id: 'jangada', nome: 'Jangada', nivel: 8, vel: 9.6, vira: 1.9, calado: 0.42, comp: 2.6, larg: 1.05, vida: 1.6, dano: 0.62, cad: 1.2, alcance: 19, tiro: 'pedra', bocas: [[1.12, 1, -0.2], [1.12, 1, 0.3]], piloto: [0, 0.32, -1.15], senta: true, lugares: [[-0.6, 0.3, 0.2], [0.6, 0.3, 1.2]], camera: 1.7, custo: { ouro: 700, madeira: 14, linho: 4 },
    fala: 'Seis troncos, uma vela e dois bodoques. Anda com o vento.' },
  { id: 'saveiro', nome: 'Saveiro', nivel: 16, vel: 12.6, vira: 1.45, calado: 1, comp: 4.3, larg: 1.3, vida: 2.5, dano: 0.88, cad: 1.6, alcance: 24, tiro: 'bala', bocas: [[1.75, 1.5, 0.4], [1.75, 1.5, -1.2]], piloto: [0, 1.36, -3.35], leme: [0, 1.34, -2.75], lugares: [[-0.7, 1, 0.7], [0.7, 1, 0.7], [0, 1, 2.6]], camera: 2.4, custo: { ouro: 3200, madeira: 45, linho: 14, minerio: 14, dobrao: 12 },
    fala: 'Barco de verdade: duas velas, convés e dois canhões de cada lado.' },
  { id: 'navio', nome: 'Navio', nivel: 26, vel: 16.2, vira: 1.05, calado: 1.6, comp: 7.8, larg: 2.4, vida: 4, dano: 0.66, cad: 2, alcance: 30, tiro: 'bala', bocas: [[2.9, 1.8, 4.2], [2.9, 1.8, 2.2], [2.9, 1.8, 0.2], [2.9, 1.8, -1.8]], piloto: [0, 3.41, -5.5], leme: [0, 3.41, -4.85], lugares: [[-1.2, 2.16, 2.4], [1.2, 2.16, 2.4], [-1.2, 2.16, -1.6], [1.2, 2.16, -1.6], [0, 2.16, 5]], camera: 3.7, custo: { ouro: 9500, madeira: 110, linho: 36, minerio: 34, dobrao: 30, perola: 4 },
    fala: 'O navio que ficou parado no mato esperando o mar voltar. Quatro canhões de cada lado.' },
];
export const barco = (id) => BARCOS.find((b) => b.id === id);
/** Melhorias que valem para qualquer casco. */
export const OBRAS_BARCO = {
  casco: { nome: 'Casco', dica: '+18% de resistência', icone: 'Shield', de: (n) => ({ ouro: 220 * n * n, madeira: 6 + n * 5, minerio: 2 * n }) },
  velas: { nome: 'Velas e remos', dica: '+6% de velocidade', icone: 'Wind', de: (n) => ({ ouro: 200 * n * n, linho: 2 + n * 2, ...(n > 2 ? { pena: n * 3 } : {}) }) },
  canhoes: { nome: 'Arsenal', dica: '+14% de dano', icone: 'Bomb', de: (n) => ({ ouro: 260 * n * n, minerio: 4 + n * 4, dobrao: n * 2 }) },
};
export const TOPO_OBRA = 5;
export const PINTURAS = {
  vela: ['#f6ecd2', '#ffffff', '#c8352c', '#2f3f66', '#3fa06a', '#e8b53c', '#2b2f3f', '#d98aff'],
  vela2: ['#c8352c', '#2f6bb5', '#3fa06a', '#e8b53c', '#7a3fb0', '#2b2f3f', '#ffffff', '#ff8a3c'],
  pintura: ['#2f6bb5', '#c8352c', '#3fa06a', '#e8b53c', '#7a3fb0', '#2b2f3f', '#f6ecd2', '#ff9ec4'],
};
const CORES = Object.keys(PINTURAS);

/** Barco de quem ainda nao tem nenhum. `tem`: 0 = nenhum, 1 = canoa ... 4 = navio. `usa`: qual sai do porto. */
export const barcoNovo = () => ({ tem: 0, usa: 0, casco: 0, velas: 0, canhoes: 0, cores: [0, 0, 0], nome: '' });
const inteiro = (v, teto) => (Number.isFinite(+v) ? limitar(Math.floor(+v), 0, teto) : 0);
export const nomeLimpoDeBarco = (v) => (typeof v === 'string' ? v.replace(/[<>&"'`]/g, '').trim().slice(0, 18) : '');
export function barcoValido(v) {
  const b = barcoNovo(); if (!v || typeof v !== 'object') return b; b.tem = inteiro(v.tem, BARCOS.length); b.usa = Math.min(inteiro(v.usa, BARCOS.length), b.tem) || b.tem; for (const k in OBRAS_BARCO) b[k] = inteiro(v[k], TOPO_OBRA);
  b.cores = CORES.map((c, i) => inteiro(Array.isArray(v.cores) ? v.cores[i] : 0, PINTURAS[c].length - 1)); b.nome = nomeLimpoDeBarco(v.nome); return b;
}
/** Junta o barco de dois aparelhos: fica sempre o melhor de cada coisa. `a` manda na pintura e no nome. */
export function juntarBarco(a, b) { a = barcoValido(a); b = barcoValido(b); const r = { ...a, tem: Math.max(a.tem, b.tem), nome: a.nome || b.nome }; for (const k in OBRAS_BARCO) r[k] = Math.max(a[k], b[k]); if (!a.tem) { r.cores = b.cores; r.usa = b.usa; } r.usa = Math.min(r.usa || r.tem, r.tem); return r; }
export const emUso = (h) => (h.barco?.tem ? BARCOS[(h.barco.usa || h.barco.tem) - 1] : null);
export const nomeDoBarco = (h) => h.barco?.nome || emUso(h)?.nome || 'Barco';
export const pinturaDe = (cores) => Object.fromEntries(CORES.map((c, i) => [c, PINTURAS[c][cores?.[i] || 0]]));

/** Numeros finais de quem esta no leme. */
export function fichaBarco(def, b = barcoNovo()) {
  return { vel: def.vel * (1 + b.velas * 0.06), vira: def.vira * (1 + b.velas * 0.03), vida: def.vida * (1 + b.casco * 0.18), dano: def.dano * (1 + b.canhoes * 0.14), cad: def.cad * (1 - b.canhoes * 0.03), alcance: def.alcance };
}
/** O que o proximo casco pede (null se ja tem o navio). */
export const proximo = (b) => BARCOS[b.tem] || null;
export function faltaDoBarco(h, custo) { for (const [k, n] of Object.entries(custo || {})) if ((k === 'ouro' ? h.ouro : h.materiais[k] || 0) < n) return k === 'ouro' ? 'Falta ouro' : `Falta ${MATERIAIS[k].nome.toLowerCase()}`; return ''; }
const pagar = (h, custo) => { for (const [k, n] of Object.entries(custo)) if (k === 'ouro') h.ouro -= n; else h.materiais[k] -= n; };
/** Compra o proximo casco. Devolve '' ou o motivo de nao dar. O navio so com o mapa do estaleiro (missao). */
export function comprarBarco(h, sabeNavio = true) {
  const d = proximo(h.barco); if (!d) return 'Você já tem o maior de todos'; if (!d.custo) return 'A primeira canoa quem dá é a Dona Marola'; if (h.nivel < d.nivel) return `Libera no nível ${d.nivel}`; if (d.id === 'navio' && !sabeNavio) return 'Só com a missão do Navio Sem Mar';
  const f = faltaDoBarco(h, d.custo); if (f) return f; pagar(h, d.custo); h.barco.tem++; h.barco.usa = h.barco.tem; return '';
}
export function melhorarBarco(h, k) {
  const o = Object.hasOwn(OBRAS_BARCO, k) && OBRAS_BARCO[k], n = h.barco[k]; if (!o || !h.barco.tem) return 'Arrume um barco primeiro'; if (n >= TOPO_OBRA) return 'No máximo'; if (n >= h.barco.tem + 1) return `Pede um barco maior que ${BARCOS[h.barco.tem - 1].nome.toLowerCase()}`;
  const c = o.de(n + 1), f = faltaDoBarco(h, c); if (f) return f; pagar(h, c); h.barco[k]++; return '';
}

// ------------------------------------------------------------------ navegar
const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Um passo do barco `n` ({ x, z, r, vel, giro }). (dx, dz): para onde a alavanca aponta, de 0 a 1. Devolve true quando bate em alguma coisa. */
export function navegar(n, def, f, dx, dz, dt, pode = navega) {
  const forca = Math.min(1, Math.hypot(dx, dz)), quer = forca > 0.08 ? volta(Math.atan2(dx, dz) - n.r) : 0, k = Math.min(1, Math.abs(n.vel) / f.vel);
  // o leme obedece melhor com velocidade; parado, o barco ainda gira devagar
  const giro = forca > 0.08 ? limitar(quer * 2.4, -1, 1) * f.vira * (0.5 + 0.5 * k) : 0; n.giro += (giro - n.giro) * (1 - Math.exp(-dt * 5)); const r = n.r + n.giro * dt;
  if (pode(n.x, n.z, r, def.calado, def.comp, def.larg) || !pode(n.x, n.z, n.r, def.calado, def.comp, def.larg)) n.r = volta(r); else n.giro = 0;
  const alvo = forca > 0.08 ? f.vel * forca * Math.max(0.12, Math.cos(quer * 0.85)) : 0; n.vel += (alvo - n.vel) * (1 - Math.exp(-dt * (alvo > n.vel ? 0.9 : 0.7))); if (Math.abs(n.vel) < 0.02 && !alvo) { n.vel = 0; return false; }
  const x = n.x + Math.sin(n.r) * n.vel * dt, z = n.z + Math.cos(n.r) * n.vel * dt, cabe = (a, b) => pode(a, b, n.r, def.calado, def.comp, def.larg);
  if (cabe(x, z)) { n.x = x; n.z = z; return false; }
  // raspou na areia ou na pedra: escorrega de lado se der, perde o embalo
  const forte = n.vel; if (cabe(x, n.z)) n.x = x; else if (cabe(n.x, z)) n.z = z; else { const px = n.x - Math.sin(n.r) * 0.6 * dt, pz = n.z - Math.cos(n.r) * 0.6 * dt; if (!cabe(n.x, n.z)) { const s = saida(n, def, pode); if (s) { n.x += s[0] * dt * 3; n.z += s[1] * dt * 3; } } else if (cabe(px, pz)) { n.x = px; n.z = pz; } }
  n.vel *= Math.exp(-dt * 6); return forte > 3;
}
/** Encalhou (a mare nao muda, mas o porto muda): acha para que lado a agua fica funda. */
function saida(n, def, pode) { for (let d = 1; d < 14; d += 1.5) for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; if (pode(n.x + Math.sin(a) * d, n.z + Math.cos(a) * d, n.r, def.calado, def.comp, def.larg)) return [Math.sin(a), Math.cos(a)]; } return null; }
/** Onde o barco pode aparecer perto de (x, z): agua que o cubra, o mais perto possivel, com a proa para o fundo. */
export function vagaPara(x, z, def, ate = 26, pode = navega) {
  for (let d = def.larg + 1; d <= ate; d += 1.5) { let melhor = null; for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; if (!pode(px, pz, a, def.calado, def.comp, def.larg)) continue; const livre = [8, 16, 26].filter((q) => pode(px + Math.sin(a) * q, pz + Math.cos(a) * q, a, def.calado, def.comp, def.larg)).length; if (!melhor || livre > melhor.livre) melhor = { x: px, z: pz, r: a, livre }; } if (melhor) return melhor; }
  return null;
}
/** De que bordo sai a bordoada: 1 = direita, -1 = esquerda. */
export const bordoDe = (n, alvo) => (alvo ? (Math.sin(volta(Math.atan2(alvo.x - n.x, alvo.z - n.z) - n.r)) >= 0 ? 1 : -1) : 1);
/** Ponto do barco no mundo: [lado, altura, frente] vira [x, y, z]. */
export const noBarco = (n, [l, y, f]) => [n.x + Math.sin(n.r) * f + Math.cos(n.r) * l, y, n.z + Math.cos(n.r) * f - Math.sin(n.r) * l];

// ------------------------------------------------------------------ pela rede
/** Resumo para os outros verem: [qual, pintura x3]. */
export const barcoParaRede = (h) => (h.barco?.tem ? [h.barco.usa || h.barco.tem, ...h.barco.cores] : 0);
export function barcoDaRede(v) { if (!Array.isArray(v) || !BARCOS[(v[0] | 0) - 1]) return null; return { d: BARCOS[(v[0] | 0) - 1], cores: CORES.map((c, i) => inteiro(v[i + 1], PINTURAS[c].length - 1)) }; }

// ------------------------------------------------------------------ nadar e o que boia
/** Folego de quem nada, de 0 a 100. gasta: por segundo nadando; parado: boiando; frio: quantas vezes mais em agua gelada; mare: parte da vida que se perde quando o ar acaba. */
export const NADO = { vel: 0.62, gasta: 1.5, parado: 0.8, frio: 2.2, resFrio: 60, arranque: 9, forte: 0.7, descansa: 1.1, volta: 45, mare: 0.3 };
export function folegoNoMar(ar, dt, { nada = true, anda = 0, gelada = false, resFrio = 0 } = {}) {
  if (!nada) return Math.min(100, ar + NADO.volta * dt); const g = NADO.parado + (NADO.gasta - NADO.parado) * Math.min(1, anda); return Math.max(0, ar - g * (gelada && resFrio < NADO.resFrio ? NADO.frio : 1) * dt);
}
/** O que vem dentro de um caixote boiando. `rnd` de 0 a 1. */
export function cargaBoiando(nivel, rnd = Math.random) {
  const v = rnd(), n = (a, b) => a + Math.floor(rnd() * (b - a + 1)), ouro = Math.round((14 + nivel * 5) * (0.7 + rnd() * 0.7)), mats = [];
  if (v < 0.3) mats.push(['madeira', n(2, 5)]); else if (v < 0.58) mats.push(['linho', n(1, 3)]); else if (v < 0.82) mats.push(['dobrao', n(1, 2 + Math.floor(nivel / 15))]); else if (v < 0.93) mats.push(['minerio', n(2, 4)]); else mats.push(['perola', 1]);
  return { ouro, mats, item: rnd() < 0.09 };
}
/** De quanto em quanto tempo (ms) um caixote volta a boiar no mesmo lugar. */
export const CARGA_VOLTA = 15 * 60e3;
