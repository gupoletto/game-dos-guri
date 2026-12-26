// Contas do PvP. No duelo todo mundo tem a mesma forca: nivel, equipamento, pocao, raca, talento e ranking ficam de fora.
import { HABILIDADES, NIVEL_MAX } from './dados.js';
import { classeDe, limitar } from './regras.js';

/** Nivel em que o duelo abre. */
export const NIVEL_DUELO = 5;
export const podeDuelar = (nivel) => (Number(nivel) || 1) >= NIVEL_DUELO;
/** Os dois lutam no nivel de quem tem o mais alto. */
export const nivelDoDuelo = (meu, dele) => limitar(Math.round(Math.max(Number(meu) || 1, Number(dele) || 1)), NIVEL_DUELO, NIVEL_MAX);
/** As quatro habilidades da classe, na ordem que a pessoa usa. O que foi comprado na jornada nao entra. */
export function barraDuelo(heroi) {
  const da = classeDe(heroi).habs.filter((id) => HABILIDADES[id]), b = [0, 1, 2, 3].map((i) => (da.includes(heroi.barra[i]) && heroi.barra.indexOf(heroi.barra[i]) === i ? heroi.barra[i] : null)), sobra = da.filter((id) => !b.includes(id));
  return b.map((id) => id || sobra.shift() || null);
}
/** A ficha do duelo: os mesmos numeros para qualquer pessoa. Da ficha verdadeira so ficam o tipo da arma, que e o jeito de lutar, e o que nao mexe na briga. `ativos`: o que a pessoa conjurou dentro da roda. */
export function fichaDuelo(ficha, nivel, ativos = []) {
  const b = {}; for (const a of ativos) for (const k in a.bonus) b[k] = (b[k] || 0) + a.bonus[k];
  const pct = (k) => 1 + (b[k] || 0) / 100, vida = 100 + 20 * nivel;
  return {
    atributos: ficha.atributos, arma: ficha.arma, tipoArma: ficha.tipoArma, ouro: ficha.ouro, xp: ficha.xp, sorte: ficha.sorte, pocao: ficha.pocao,
    igual: true, nivel, poderes: new Set(), vidaMax: vida, manaMax: 150, dano: pct('dano'), curaBase: vida * 0.03, defesa: b.defesa || 0, critico: 10 + (b.critico || 0), danoCritico: 150,
    cadBase: ficha.arma.cad, cadencia: ficha.arma.cad * pct('velAtaque'), velocidade: 6.2 * limitar(pct('velocidade'), 0.5, 1.7), regenVida: 0, regenPct: (b.regen || 0) * 0.2, regenMana: 3.5, roubo: b.roubo || 0,
    furtivo: !!b.furtivo, venenoArma: false, resFogo: 0, resFrio: 0, gigante: false, sangra: 0,
  };
}
/** Quanto do golpe passa por quem se protegeu com uma habilidade (Grito de Guerra, Bencao). */
export const passaDuelo = (defesa) => 1 / (1 + Math.max(0, defesa) / 150);

export const RODA = 15, CONTAGEM = 3.4, FORA_MAX = 4, GOLPE_MAX = 0.2, POR_SEGUNDO = 0.42;
/** Parte da vida (0 a 0,2) que um golpe tira. Arma lenta bate mais forte; no fim, todas dao o mesmo por segundo. */
export const forcaDuelo = (mult, cadencia, critico) => limitar((0.052 * Math.max(0, mult)) / limitar(cadencia || 1, 0.7, 3) * (critico ? 1.5 : 1), 0.002, GOLPE_MAX);
/** So no PvP livre: o nivel ajuda um pouquinho. */
export const vantagemDuelo = (meu, dele) => limitar(Math.sqrt((dele + 12) / (meu + 12)), 0.88, 1.14);
/** Quem apanha confere: numero valido, dentro do limite do golpe e do limite por segundo. */
export class Conferente {
  constructor() { this.l = []; }
  aceitar(f, t) { f = Number(f); if (!(f > 0)) return 0; this.l = this.l.filter((x) => t - x[0] < 1); const ja = this.l.reduce((a, x) => a + x[1], 0), q = Math.min(f, GOLPE_MAX, Math.max(0, POR_SEGUNDO - ja)); if (q > 0) this.l.push([t, q]); return q; }
}
export const duelosValidos = (d) => { const n = (v) => limitar(Math.floor(Number(v)) || 0, 0, 99999); return { v: n(d?.v), d: n(d?.d) }; };
