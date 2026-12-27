// Casas: a da vila, que todo guri ganha, e as que estao a venda pelo mundo.
// Todas abrem o mesmo bau: cada casa nova e cada nivel aumentam as vagas dele. As regras ficam aqui; os paineis, em paineis.js, e a decoracao, em decorar.js.
import { JARDIM, MATERIAIS, MOVEIS } from './dados.js';
import { marco } from './historia/lugares.js';
import { maxLeiras, plantaValida } from './horta.js';

export const VAGAS_VILA = 60, MAX_MOVEIS = 24;
/** O que cada nivel traz. `vagas` = quanto a mais no bau; `sala` = tamanho do lado de dentro; `moveis` e `fora` = quantas pecas cabem. */
export const NIVEIS_CASA = [
  { nome: 'Casinha', vagas: 0, sala: 0, moveis: MAX_MOVEIS, fora: 8 },
  { nome: 'Casa com sótão', vagas: 12, sala: 0, moveis: 30, fora: 14, custo: { ouro: 250, madeira: 14, pedra: 6 } },
  { nome: 'Sobrado', vagas: 28, sala: 1, moveis: 40, fora: 20, custo: { ouro: 900, madeira: 26, pedra: 20 } },
  { nome: 'Casarão', vagas: 48, sala: 1, moveis: 48, fora: 28, custo: { ouro: 2800, madeira: 36, pedra: 36, minerio: 12 } },
  { nome: 'Castelinho', vagas: 75, sala: 2, moveis: 60, fora: 36, custo: { ouro: 7500, pedra: 70, minerio: 24, cristal: 10 } },
];
/** As casas compradas ja nascem prontas: sobem duas vezes, com o preco delas. */
const DAS_COMPRADAS = [{ nome: '', vagas: 0, sala: 0, moveis: 28, fora: 14 }, { nome: 'Ampliada', vagas: 15, sala: 1, moveis: 44, fora: 24, vezes: 0.8 }, { nome: 'De luxo', vagas: 35, sala: 2, moveis: 60, fora: 36, vezes: 1.8 }];
/** Tamanhos do lado de dentro: largura e fundo, em metros. */
export const SALAS = [{ l: 10, f: 8, peca: 'sala' }, { l: 13, f: 10, peca: 'sala2' }, { l: 16, f: 12, peca: 'sala3' }];
const cama = (x, z, r = 0) => ({ t: 'cama', x, z, r }), bau = (x, z, r = 0) => ({ t: 'bau', x, z, r }), movel = (t, x, z, r = 0) => ({ t, x, z, r });
/** `sala` pinta o lado de dentro; `decor` e a peca que so aquela casa tem. */
export const IMOVEIS = [
  { id: 'lago', nome: 'Cabana do Lago', nivel: 5, vagas: 30, custo: { ouro: 600, madeira: 12, pedra: 6 }, onde: 'na beira do Lago Sereno', dito: 'Dorme quem quiser. Os sapos não querem.', sala: { madeira: '#a9794f', madeira2: '#6a452b' }, padrao: { parede: '#cfe0e6', telhado: '#3f6fa8', moveis: [cama(-3.4, -2.2), bau(3.8, -3), movel('tapete', 0, 0), movel('mesa', 2.6, 0.6), movel('cadeira', 2.6, 1.7, Math.PI)] } },
  { id: 'arvore', nome: 'Casa na Árvore', nivel: 12, vagas: 40, custo: { ouro: 1800, madeira: 30, pedra: 10 }, onde: 'no alto da Mata Fechada', dito: 'Sobe pela escada. Desce do jeito que der.', sala: { madeira: '#b98a55', madeira2: '#5f7a3a' }, solido: { x: -2, z: -3.45, raio: 0.6 }, padrao: { parede: '#d9c39a', telhado: '#4b7a4a', moveis: [cama(-3.4, -2.2), bau(3.8, -3), movel('planta', -4, 1.4), movel('planta', 4, 1.8), movel('estante', 1.2, -3.3), movel('tapete', 0, 0.2)] } },
  { id: 'chale', nome: 'Chalé da Neve', nivel: 18, vagas: 50, custo: { ouro: 4000, madeira: 40, pedra: 25 }, onde: 'na Taiga Nevada', dito: 'A lareira é grande. O frio também.', sala: { madeira: '#8f6a4c', madeira2: '#4d3626' }, padrao: { parede: '#f3ecdf', telhado: '#a4483a', moveis: [cama(-3.4, -2.2), bau(2.4, -3.1), movel('lareira', 4.2, 0, -Math.PI / 2), movel('tapete', 0.4, 0), movel('cadeira', 2, 0.9, 1.9), movel('armario', -4, 1.2, Math.PI / 2)] } },
  { id: 'torre', nome: 'Torre de Basalto', nivel: 25, vagas: 70, custo: { ouro: 8000, pedra: 60, cristal: 10 }, onde: 'na Terra Queimada', dito: 'Vista para a lava. Leve água.', sala: { madeira: '#5c5660', madeira2: '#2e2a33' }, padrao: { parede: '#8a7f8c', telhado: '#3a3f4a', moveis: [cama(-3.4, -2.2), bau(2.7, -3.1), movel('caldeirao', 0.9, -2.9), movel('trofeu', -4, 1.6), movel('lustre', 4, 1.2), movel('tapete', 0, 0)] } },
];
for (const m of IMOVEIS) { const { x, z, r } = marco(`casa_${m.id}`); Object.assign(m, { x, z, r }); }
export const imovel = (id) => IMOVEIS.find((m) => m.id === id) || null;
/** Os lotes 0 a 7 sao os da vila; do 8 em diante, uma casa comprada em cada um. */
export const LOTE_IMOVEL = 8, loteDoImovel = (id) => LOTE_IMOVEL + IMOVEIS.findIndex((m) => m.id === id), imovelDoLote = (lote) => IMOVEIS[lote - LOTE_IMOVEL] || null;
export const portaDe = (c, longe = 3.3) => ({ x: c.x + Math.sin(c.r) * longe, z: c.z + Math.cos(c.r) * longe });

export const temCasa = (h, id) => !!h.casas?.[id];
/** `m` e o imovel comprado, ou nada para a casa da vila. */
export const niveisDe = (m) => (m ? DAS_COMPRADAS : NIVEIS_CASA);
export const nivelDaCasa = (c, m) => Math.max(1, Math.min(niveisDe(m).length, Math.floor(+c?.nivel) || 1));
export const fichaDaCasa = (c, m) => niveisDe(m)[nivelDaCasa(c, m) - 1];
export const salaDe = (c, m) => SALAS[fichaDaCasa(c, m).sala];
export const vagasDoBau = (h) => VAGAS_VILA + fichaDaCasa(h.casa).vagas + IMOVEIS.reduce((n, m) => n + (temCasa(h, m.id) ? m.vagas + fichaDaCasa(h.casas[m.id], m).vagas : 0), 0);
/** Preco do proximo nivel, ja com o desconto da oficina, ou null no ultimo. */
export function custoDoNivel(c, m, desconto = 0) {
  const p = niveisDe(m)[nivelDaCasa(c, m)]; if (!p) return null; const base = p.custo || Object.fromEntries(Object.entries(m.custo).map(([k, n]) => [k, n * p.vezes]));
  return Object.fromEntries(Object.entries(base).map(([k, n]) => [k, Math.max(1, Math.ceil(n * (1 - desconto / 100)))]));
}
const falta = (h, custo) => { for (const [k, n] of Object.entries(custo)) if ((k === 'ouro' ? h.ouro : h.materiais[k] || 0) < n) return k === 'ouro' ? 'Falta ouro' : `Falta ${MATERIAIS[k].nome.toLowerCase()}`; return ''; };
export const impedeNivel = (h, c, m, desconto = 0) => { const p = custoDoNivel(c, m, desconto); return p ? falta(h, p) : 'Nível máximo'; };
/** Sobe a casa de nivel. O que estava encostado na parede acompanha a parede nova. */
export function subirCasa(h, c, m, desconto = 0) {
  if (impedeNivel(h, c, m, desconto)) return false; const p = custoDoNivel(c, m, desconto), a = salaDe(c, m); for (const [k, n] of Object.entries(p)) if (k === 'ouro') h.ouro -= n; else h.materiais[k] -= n;
  c.nivel = nivelDaCasa(c, m) + 1; const b = salaDe(c, m), dl = (b.l - a.l) / 2, df = (b.f - a.f) / 2; if (dl) for (const q of c.moveis) { if (Math.abs(q.x) > a.l * 0.28) q.x += Math.sign(q.x) * dl; if (Math.abs(q.z) > a.f * 0.28) q.z += Math.sign(q.z) * df; } return true;
}

// ------------------------------------------------------------------ cores e enfeites
/** Partes da casa que a pessoa pinta. `piso` so aparece do lado de dentro. */
export const PARTES = { parede: 'Paredes', telhado: 'Telhado', porta: 'Porta', madeira: 'Vigas e janelas', piso: 'Piso' };
export const TINTAS = {
  parede: ['#e6d9bd', '#f3ecdf', '#cfd9e0', '#a8b8d9', '#b9cfa6', '#d9b99a', '#e6b8a8', '#c9a7c9', '#f2cb4a', '#8a8f98'],
  telhado: ['#a4483a', '#c98a3a', '#8a5a34', '#4b7a4a', '#2f8f7f', '#3f6fa8', '#6b4a8a', '#b84a78', '#3a3f4a', '#d8b45c'],
  porta: ['#8a5c38', '#5b3b25', '#a4483a', '#3f6fa8', '#4b7a4a', '#f2cb4a', '#6b4a8a', '#e88bb0', '#f3ecdf', '#3a3f4a'],
  madeira: ['#5b3b25', '#8a5c38', '#3a2a22', '#a9794f', '#f3ecdf', '#3a3f4a', '#6b4a8a', '#3f6fa8', '#4b7a4a', '#a4483a'],
  piso: ['#8a5c38', '#a9794f', '#5b3b25', '#d9b99a', '#cfd9e0', '#5c5660', '#a4483a', '#3f6fa8', '#4b7a4a', '#c9a7c9'],
};
/** Enfeite que vai em cima do telhado. */
export const TOPOS = { nenhum: { nome: 'Nada', preco: 0 }, galo: { nome: 'Galo dos ventos', preco: 60 }, catavento: { nome: 'Cata-vento', preco: 60 }, bandeira: { nome: 'Bandeira da guilda', preco: 80 }, luneta: { nome: 'Luneta', preco: 180 }, chifres: { nome: 'Chifres', preco: 120 }, estrela: { nome: 'Estrela', preco: 200 }, balao: { nome: 'Balão', preco: 400 } };
export const coresDaCasa = (c) => ({ parede: c.parede, telhado: c.telhado, ...(c.porta ? { porta: c.porta } : {}), ...(c.madeira ? { madeira2: c.madeira } : {}) });
/** Quintal: retangulo em volta da casa, no rumo dela (z positivo = frente). `casa` e o que a construcao ocupa. */
export const quintalDe = (m, nivel = 1) => (m ? { extras: extrasDe(m, nivel), x: 7.5, z0: -7.5, z1: 8.5, casa: { x: 3.9, z0: -4.2, z1: 3.7 } } : { x: 6.1, z0: -8.4, z1: 4.6, casa: { x: 3.25, z0: nivel >= 4 ? -6.6 : nivel >= 3 ? -5.2 : -2.8, z1: 2.7 } });
/** O que cada nivel da casa comprada poe em volta dela, em circulos: { x, z, raio }. */
const EXTRAS = { lago: [[], [[-3.05, -1.4, 0.95]]], arvore: [[[3.3, -1.2, 0.5]], []], chale: [[[4.6, -0.1, 1.15], [4.6, -1.2, 1.15]], [[-4.6, 0.2, 1.7], [-4.6, -1.6, 1.7], [3.9, 2.6, 0.6]]], torre: [[[3.6, 1.6, 0.6]], []] };
export const extrasDe = (m, nivel) => (m ? EXTRAS[m.id].slice(0, nivel - 1).flat().map(([x, z, raio]) => ({ x, z, raio })) : []);
/** O ponto (x, z) do quintal esta livre? A frente da porta fica sempre aberta. */
export const cabeNoQuintal = (q, x, z, raio = 0) => !q.extras?.some((c) => Math.hypot(x - c.x, z - c.z) < c.raio + raio) && Math.abs(x) <= q.x && z >= q.z0 && z <= q.z1 && !(Math.abs(x) < q.casa.x + raio && z > q.casa.z0 - raio && z < q.casa.z1 + raio) && !(Math.abs(x) < 0.95 + raio * 0.6 && z > 0);
/** Um ponto da casa no mapa. */
export const noMapa = (c, x, z) => { const s = Math.sin(c.r), k = Math.cos(c.r); return { x: c.x + x * k + z * s, z: c.z - x * s + z * k }; };
export const naCasa = (c, x, z) => { const s = Math.sin(c.r), k = Math.cos(c.r), dx = x - c.x, dz = z - c.z; return { x: dx * k - dz * s, z: dx * s + dz * k }; };
/** Mantem um movel dentro da sala. O de parede vai para a parede mais perto e olha para dentro. */
export function encaixar(sala, m) {
  const def = MOVEIS[m.t], l = sala.l / 2, f = sala.f / 2, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  if (def?.parede) { const d = [[f + m.z, 0], [l + m.x, Math.PI / 2], [l - m.x, -Math.PI / 2]].sort((a, b) => a[0] - b[0])[0][1]; if (d === 0) { m.z = -f + 0.06; m.x = lim(m.x, -l + 0.6, l - 0.6); } else { m.x = -Math.sign(d) * (l - 0.06); m.z = lim(m.z, -f + 0.6, f - 0.8); } m.r = d; return m; }
  m.x = lim(m.x, -l + 0.4, l - 0.4); m.z = lim(m.z, -f + 0.45, f - 0.75); return m;
}
/** Na sala so a frente da porta precisa ficar livre. */
export const cabeNaSala = (sala, m) => !MOVEIS[m.t]?.raio || !(Math.abs(m.x) < 0.8 + MOVEIS[m.t].raio * 0.6 && m.z > sala.f / 2 - 1.5 - MOVEIS[m.t].raio * 0.5);
/** O que falta para poder comprar uma peca especial (ou ''). */
export function pedeDaPeca(h, def) {
  const p = def.pede; if (!p) return ''; if (p.bicho && !h.bestiario?.[p.bicho]?.n) return p.bicho === 'dragao' ? 'Derrote o Dragão de Gelo' : 'Derrote um urso'; const c = Math.max(nivelDaCasa(h.casa), ...Object.keys(h.casas || {}).map((k) => nivelDaCasa(h.casas[k], imovel(k)) + 1));
  if (p.casa && c < p.casa) return `Casa nível ${p.casa}`; if (p.defesas && (h.vila?.vitorias || 0) < p.defesas) return `Defenda a vila ${p.defesas} vezes`; return '';
}
export const pecaDe = (t) => (t.startsWith('topo_') && t !== 'topo_nenhum' && Object.hasOwn(TOPOS, t.slice(5)) ? TOPOS[t.slice(5)] : Object.hasOwn(MOVEIS, t) ? MOVEIS[t] : Object.hasOwn(JARDIM, t) ? JARDIM[t] : null);

/** Por que ainda nao da para comprar (ou '' quando da). */
export function impede(h, m, ouro = m.custo.ouro) {
  if (temCasa(h, m.id)) return 'Já é sua'; if (h.nivel < m.nivel) return `Precisa ser nível ${m.nivel}`; if (h.ouro < ouro) return 'Falta ouro';
  for (const [k, n] of Object.entries(m.custo)) if (k !== 'ouro' && (h.materiais[k] || 0) < n) return `Falta ${MATERIAIS[k].nome.toLowerCase()}`; return '';
}
export function comprarCasa(h, id, ouro) {
  const m = imovel(id); if (!m || impede(h, m, ouro)) return false; h.ouro -= ouro ?? m.custo.ouro; for (const [k, n] of Object.entries(m.custo)) if (k !== 'ouro') h.materiais[k] -= n;
  (h.casas ||= {})[id] = casaValida({ parede: m.padrao.parede, telhado: m.padrao.telhado, moveis: m.padrao.moveis }, m); return true;
}
/** Guarda o que couber, do mais fraco para o mais forte. Devolve quantos foram. */
export function guardarTudo(h) { let n = 0; const vagas = vagasDoBau(h); for (const i of [...h.mochila].sort((a, b) => a.raridade - b.raridade || a.nivel - b.nivel)) { if (h.casa.bau.length >= vagas) break; h.mochila.splice(h.mochila.indexOf(i), 1); h.casa.bau.push(i); n++; } return n; }

const cor = (c, padrao) => (/^#[0-9a-f]{6}$/i.test(c) ? c : padrao), n = (v, a) => (Number.isFinite(+v) ? Math.max(-a, Math.min(a, +v)) : 0);
const pecas = (l, tabela, teto, x, z) => (Array.isArray(l) ? l : []).filter((m) => m && typeof m === 'object' && typeof m.t === 'string' && Object.hasOwn(tabela, m.t)).slice(0, teto).map((m) => { const q = { t: m.t, x: n(m.x, x), z: n(m.z, z), r: n(m.r, 7) }, p = m.t === 'leira' && plantaValida(m.p); if (p) q.p = p; return q; });
/** Casa que veio de outro jogador (ou de um arquivo): so passa o que o jogo sabe desenhar. `m` = imovel comprado, ou nada para a da vila. */
export function casaValida(c, m) {
  const nivel = nivelDaCasa(c, m), f = niveisDe(m)[nivel - 1], s = SALAS[f.sala], q = quintalDe(m, nivel), r = { nivel, parede: cor(c?.parede, '#e6d9bd'), telhado: cor(c?.telhado, '#a4483a'), moveis: pecas(c?.moveis, MOVEIS, f.moveis, s.l / 2 - 0.05, s.f / 2 - 0.05), fora: pecas(c?.fora, JARDIM, f.fora, q.x, Math.max(-q.z0, q.z1)) }; let leiras = 0; r.fora = r.fora.filter((p) => p.t !== 'leira' || ++leiras <= maxLeiras(nivel, !!m));
  for (const k of ['porta', 'madeira', 'piso']) if (cor(c?.[k], '')) r[k] = c[k]; if (typeof c?.topo === 'string' && c.topo !== 'nenhum' && Object.hasOwn(TOPOS, c.topo)) r.topo = c.topo; return r;
}
export const casasValidas = (l) => Object.fromEntries(IMOVEIS.filter((m) => l && typeof l === 'object' && Object.hasOwn(l, m.id)).map((m) => [m.id, casaValida(l[m.id], m)]));
/** Pecas guardadas: { cama: 2 }. Valem para qualquer casa da pessoa. */
export const depositoValido = (d) => Object.fromEntries(Object.entries(d && typeof d === 'object' ? d : {}).filter(([k, v]) => pecaDe(k) && Math.floor(+v) > 0).map(([k, v]) => [k, Math.min(99, Math.floor(+v))]));
