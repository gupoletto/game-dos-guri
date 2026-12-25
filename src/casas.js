// Casas: a da vila, que todo guri ganha, e as que estao a venda pelo mundo.
// Todas abrem o mesmo bau: cada casa nova aumenta as vagas dele. As regras ficam aqui; a tela, em paineis.js.
import { MATERIAIS, MOVEIS } from './dados.js';
import { marco } from './historia/lugares.js';

export const VAGAS_VILA = 60, MAX_MOVEIS = 24;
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
export const vagasDoBau = (h) => VAGAS_VILA + IMOVEIS.reduce((n, m) => n + (temCasa(h, m.id) ? m.vagas : 0), 0);
/** Por que ainda nao da para comprar (ou '' quando da). */
export function impede(h, m, ouro = m.custo.ouro) {
  if (temCasa(h, m.id)) return 'Já é sua'; if (h.nivel < m.nivel) return `Precisa ser nível ${m.nivel}`; if (h.ouro < ouro) return 'Falta ouro';
  for (const [k, n] of Object.entries(m.custo)) if (k !== 'ouro' && (h.materiais[k] || 0) < n) return `Falta ${MATERIAIS[k].nome.toLowerCase()}`; return '';
}
export function comprarCasa(h, id, ouro) {
  const m = imovel(id); if (!m || impede(h, m, ouro)) return false; h.ouro -= ouro ?? m.custo.ouro; for (const [k, n] of Object.entries(m.custo)) if (k !== 'ouro') h.materiais[k] -= n;
  (h.casas ||= {})[id] = { parede: m.padrao.parede, telhado: m.padrao.telhado, moveis: m.padrao.moveis.map((x) => ({ ...x })) }; return true;
}
/** Guarda o que couber, do mais fraco para o mais forte. Devolve quantos foram. */
export function guardarTudo(h) { let n = 0; const vagas = vagasDoBau(h); for (const i of [...h.mochila].sort((a, b) => a.raridade - b.raridade || a.nivel - b.nivel)) { if (h.casa.bau.length >= vagas) break; h.mochila.splice(h.mochila.indexOf(i), 1); h.casa.bau.push(i); n++; } return n; }

const cor = (c, padrao) => (/^#[0-9a-f]{6}$/i.test(c) ? c : padrao), n = (v, a) => (Number.isFinite(+v) ? Math.max(-a, Math.min(a, +v)) : 0);
/** Casa que veio de outro jogador (ou de um arquivo): so passa o que o jogo sabe desenhar. */
export const casaValida = (c) => ({ parede: cor(c?.parede, '#e6d9bd'), telhado: cor(c?.telhado, '#a4483a'), moveis: (Array.isArray(c?.moveis) ? c.moveis : []).filter((m) => m && typeof m === 'object' && Object.hasOwn(MOVEIS, m.t)).slice(0, MAX_MOVEIS).map((m) => ({ t: m.t, x: n(m.x, 4.6), z: n(m.z, 3.6), r: n(m.r, 7) })) });
export const casasValidas = (l) => Object.fromEntries(IMOVEIS.filter((m) => l && typeof l === 'object' && Object.hasOwn(l, m.id)).map((m) => [m.id, casaValida(l[m.id])]));
