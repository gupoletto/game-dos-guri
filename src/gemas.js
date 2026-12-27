// Pedras de encaixe: oito pedras, cinco graus, e os furos das pecas. So numeros e regras, sem tela.
// O saquinho mora em heroi.gemas: { rubi: [quantas do grau 1, do grau 2, ...] }. O que esta encaixado mora no item: gemas: [['rubi', 2], ...].
import { AFIXOS } from './dados.js';

export const GRAU_GEMA = 5;
export const GRAUS_GEMA = ['', 'Lascada', 'Bruta', 'Lapidada', 'Polida', 'Perfeita'];
const TODOS = ['forca', 'destreza', 'inteligencia', 'sabedoria'];
/** `arma` e `corpo`: o que a pedra da em cada lugar. Joia (anel e amuleto) conta como arma. Uma lista de nomes da o mesmo numero em todos. */
export const GEMAS = {
  rubi: { nome: 'Rubi', g: 'o', cor: '#ff4a5e', claro: '#ffc2c4', arma: ['dano', [2, 3.2, 4.8, 6.6, 9]], corpo: ['vida', [1.2, 1.9, 2.8, 3.8, 5]] },
  esmeralda: { nome: 'Esmeralda', cor: '#2fd07a', claro: '#c6ffd8', arma: ['velAtaque', [1.4, 2.3, 3.4, 4.7, 6.4]], corpo: ['velocidade', [0.5, 0.8, 1.1, 1.5, 2]] },
  safira: { nome: 'Safira', cor: '#3f86ff', claro: '#c8dcff', arma: ['regenMana', [5, 8, 12, 17, 24]], corpo: ['mana', [2.5, 4, 6, 8.5, 12]] },
  topazio: { nome: 'Topázio', g: 'o', cor: '#ffc02e', claro: '#fff0b8', arma: ['critico', [1, 1.6, 2.4, 3.3, 4.5]], corpo: ['ouro', [3, 4.5, 6.5, 9, 13]] },
  ametista: { nome: 'Ametista', cor: '#a95cff', claro: '#e6ccff', arma: ['danoCritico', [5, 8, 12, 17, 24]], corpo: ['defesa', [2.5, 4, 6, 8.5, 12]] },
  ambar: { nome: 'Âmbar', g: 'o', cor: '#ff8a2e', claro: '#ffdcae', arma: ['roubo', [0.4, 0.65, 0.95, 1.3, 1.8]], corpo: ['regen', [0.06, 0.09, 0.13, 0.18, 0.25]] },
  opala: { nome: 'Opala', cor: '#8fe8ea', claro: '#ffe3f6', arma: ['xp', [1.5, 2.3, 3.3, 4.5, 6]], corpo: ['sorte', [2, 3.2, 4.8, 6.6, 9]] },
  onix: { nome: 'Ônix', g: 'o', cor: '#5a5470', claro: '#c9c2e6', arma: [TODOS, [1, 2, 3, 4.5, 6.5]], corpo: ['vitalidade', [1, 1.7, 2.6, 3.8, 5.5]] },
};
export const ORDEM_GEMAS = Object.keys(GEMAS);
/** Quantos furos cada espaco aguenta. A raridade tambem limita: rara 1, epica 2, lendaria 3. */
export const CABE = { arma: 3, mao2: 2, cabeca: 2, peito: 3, pernas: 2, pes: 1, costas: 1, anel: 1, amuleto: 1 };
const PELA_RARIDADE = [0, 0, 1, 2, 3];
export const furosDe = (item) => (item ? Math.min(CABE[item.slot] || 0, (PELA_RARIDADE[item.raridade] || 0) + (item.furo ? 1 : 0)) : 0);
/** Um furo a mais por peca, se couber. */
export const podeFurar = (item) => !!item && !item.furo && furosDe({ ...item, furo: 1 }) > furosDe(item);
export const custoFuro = (item) => ({ ouro: 150 + item.nivel * 30, essencia: 3 + Math.floor(item.nivel / 10), cristal: 4 });

/** Bolsa com qualquer coisa dentro vira bolsa certa: pedra que nao existe some e numero estranho vira zero. */
export function bolsaValida(x) {
  const b = {}; for (const k of ORDEM_GEMAS) { const l = Array.isArray(x?.[k]) ? x[k] : []; b[k] = Array.from({ length: GRAU_GEMA }, (_, i) => Math.max(0, Math.min(9999, Math.floor(Number(l[i])) || 0))); } return b;
}
export function gemaValida(g) { if (!Array.isArray(g) || typeof g[0] !== 'string' || !Object.hasOwn(GEMAS, g[0])) return null; const n = Math.round(Number(g[1])); return n >= 1 && n <= GRAU_GEMA ? [g[0], n] : null; }
/** As pedras de um item, sem passar dos furos que ele tem. */
export const gemasDe = (item) => (Array.isArray(item?.gemas) ? item.gemas.map(gemaValida).filter(Boolean).slice(0, furosDe(item)) : []);
const deArma = (slot) => slot === 'arma' || slot === 'anel' || slot === 'amuleto';
/** [[nome do bonus, valor], ...] da pedra naquele espaco. */
export function bonusDaGema([k, n], slot) { const [q, v] = GEMAS[k][deArma(slot) ? 'arma' : 'corpo']; return [].concat(q).map((a) => [a, v[n - 1]]); }
/** Rubi Polido, Safira Polida. */
export const grauDaGema = (k, n) => (GEMAS[k].g ? `${GRAUS_GEMA[n].slice(0, -1)}${GEMAS[k].g}` : GRAUS_GEMA[n]);
export const nomeDaGema = ([k, n]) => `${GEMAS[k].nome} ${grauDaGema(k, n)}`;
const num = (v) => String(v).replace('.', ',');
export function dizGema(g, slot) { const l = bonusDaGema(g, slot); return l.length > 1 ? `+${num(l[0][1])} em Força, Destreza, Inteligência e Sabedoria` : `+${num(l[0][1])}${AFIXOS[l[0][0]].pct ? '%' : ''} de ${AFIXOS[l[0][0]].nome}`; }

export const temGema = (heroi, k, n) => heroi.gemas?.[k]?.[n - 1] || 0;
export const totalDeGemas = (heroi) => ORDEM_GEMAS.reduce((a, k) => a + (heroi.gemas?.[k] || []).reduce((x, y) => x + y, 0), 0);
export function ganharGema(heroi, [k, n], q = 1) { heroi.gemas = bolsaValida(heroi.gemas); heroi.gemas[k][n - 1] += q; return [k, n]; }
/** Encaixa no primeiro furo livre. Devolve o motivo quando nao da, ou null quando deu certo. */
export function encaixar(heroi, item, k, n) {
  const g = gemaValida([k, n]); if (!item || !g) return 'Pedra desconhecida'; if (temGema(heroi, k, n) < 1) return `Você não tem ${nomeDaGema(g)}`; const l = gemasDe(item); if (l.length >= furosDe(item)) return furosDe(item) ? 'Não sobrou furo livre' : 'Esta peça não tem furo';
  heroi.gemas[k][n - 1]--; item.gemas = [...l, g]; return null;
}
export function tirarGema(heroi, item, i) { const l = gemasDe(item), g = l[i]; if (!g) return null; ganharGema(heroi, g); l.splice(i, 1); if (l.length) item.gemas = l; else delete item.gemas; return g; }
/** Vendeu ou desmontou: as pedras voltam para o saquinho. Devolve quantas. */
export function soltarGemas(heroi, item) { const l = gemasDe(item); for (const g of l) ganharGema(heroi, g); delete item.gemas; return l.length; }

/** Tres iguais viram uma do grau seguinte. */
export const JUNTA = 3;
const OURO_JUNTAR = [0, 40, 130, 380, 1000];
export const custoJuntar = (n) => ({ ouro: OURO_JUNTAR[n] });
export const podeJuntar = (heroi, k, n) => n < GRAU_GEMA && temGema(heroi, k, n) >= JUNTA;
export function juntar(heroi, k, n) { if (!podeJuntar(heroi, k, n)) return null; heroi.gemas[k][n - 1] -= JUNTA; heroi.gemas[k][n]++; return [k, n + 1]; }

/** Uma pedra achada por ai. Lugar mais dificil da pedra melhor; as mais altas so saem juntando. */
export function acharGema(nivel, rnd = Math.random, sorte = 0) {
  const k = ORDEM_GEMAS[Math.floor(rnd() * ORDEM_GEMAS.length)], x = rnd() / (1 + sorte / 200); return [k, nivel >= 30 && x < 0.1 ? 3 : nivel >= 16 && x < 0.3 ? 2 : 1];
}
/** Chance de a pedra sair junto com cada coisa colhida, e de cada tipo de inimigo. */
export const NA_PEDRA = { cristal: 0.16, minerio: 0.07, pedra: 0.04, vidro_vulcao: 0.18, coral_vivo: 0.08 };
export const NO_BICHO = { comum: 0.012, elite: 0.14, chefe: 1 };
