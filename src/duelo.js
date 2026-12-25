// Contas do PvP. No duelo a vida e contada em porcentagem: quem tem nivel 5 pode encarar quem tem nivel 30.
import { limitar } from './regras.js';

export const RODA = 15, CONTAGEM = 3.4, FORA_MAX = 4, GOLPE_MAX = 0.2, POR_SEGUNDO = 0.42;
/** Parte da vida (0 a 0,2) que um golpe tira. Arma lenta bate mais forte; no fim, todas dao o mesmo por segundo. */
export const forcaDuelo = (mult, cadencia, critico) => limitar((0.052 * Math.max(0, mult)) / limitar(cadencia || 1, 0.7, 3) * (critico ? 1.5 : 1), 0.002, GOLPE_MAX);
/** O nivel ajuda so um pouquinho. */
export const vantagemDuelo = (meu, dele) => limitar(Math.sqrt((dele + 12) / (meu + 12)), 0.88, 1.14);
/** Quem apanha confere: numero valido, dentro do limite do golpe e do limite por segundo. */
export class Conferente {
  constructor() { this.l = []; }
  aceitar(f, t) { f = Number(f); if (!(f > 0)) return 0; this.l = this.l.filter((x) => t - x[0] < 1); const ja = this.l.reduce((a, x) => a + x[1], 0), q = Math.min(f, GOLPE_MAX, Math.max(0, POR_SEGUNDO - ja)); if (q > 0) this.l.push([t, q]); return q; }
}
export const duelosValidos = (d) => { const n = (v) => limitar(Math.floor(Number(v)) || 0, 0, 99999); return { v: n(d?.v), d: n(d?.d) }; };
