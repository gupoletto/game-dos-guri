// Regras da briga: qual golpe sai, quanto ele vale, a sequencia de acertos e a guarda do inimigo que quebra. Sem tela.
import { ARMAS } from './dados.js';
import { GOLPES } from './golpes.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
/** Quanto um golpe tira no total, somando as pancadas (ou as flechas). */
export const rende = (g, projetil) => g.mult * (projetil ? g.flechas || 1 : g.bate.reduce((s, _, i) => s + (g.forca?.[i] ?? 1), 0));
const ajustes = new Map();
/** Todo combo rende o mesmo que rendia antes dos golpes novos: arma nenhuma ganha forca so por ter mais movimentos. */
export function ajusteDoCombo(arma) {
  if (!arma?.combo) return 1; if (ajustes.has(arma)) return ajustes.get(arma); let m = 0, t = 0; for (const n of arma.combo) { const g = GOLPES[n]; m += rende(g, arma.projetil); t += g.tempo; }
  const a = arma.vale ? arma.vale / (m / t) : 1; ajustes.set(arma, a); return a;
}

/** Janelas (em segundos) para soltar os golpes de momento. */
export const JANELA = { rolada: 0.38, contra: 1.3, tonto: 2.8 };
/** Forca extra de cada um, por cima do proprio golpe. Vale igual para todo mundo, ate no duelo: e reflexo, nao jornada. */
export const MOMENTOS = {
  arranco: { nome: 'Arranco', mult: 1, abalo: 0.1 },
  mergulho: { nome: 'Mergulho', mult: 1, abalo: 0.16 },
  contra: { nome: 'Contra-ataque!', mult: 0.85, abalo: 0.42 },
  executa: { nome: 'Finalização!', mult: 1, abalo: 0, critico: 100 },
};
export const NOME_DO_GOLPE = { h: 'Corte', hb: 'Revés', est: 'Estocada', cruz: 'Corte em cruz', pirueta: 'Pirueta', diag: 'Diagonal', diagb: 'Diagonal de volta', chute: 'Chute', salto: 'Salto', saque: 'Saque', sobe: 'Corte alto', moinho: 'Moinho', fundo: 'Golpe a fundo', giro: 'Giro', mortal: 'Mortal', v: 'Marretada', golfe: 'Tacada', rasteira: 'Rasteira', rodopio: 'Rodopio', ceifa: 'Ceifada', dupla: 'Garra dupla', tiro: 'Tiro', tiro2: 'Tiro rápido', tiroS: 'Três flechas', besta: 'Disparo', bestaG: 'Disparo pesado', magia: 'Raio mágico', magia2: 'Raio rápido', magia3: 'Leque mágico', magiaG: 'Explosão mágica' };
const DE_LONGE = { arco: 'tiroS', besta: 'bestaG' };
/** Escolhe o golpe. `e`: { t, combo, noAr, rolouEm, contraAte }; `tonto`: o alvo esta de guarda quebrada e perto. */
export function escolherGolpe(tipo, arma, e, tonto = false) {
  const quando = tonto ? 'executa' : e.contraAte > e.t ? 'contra' : e.noAr ? 'mergulho' : e.t - (e.rolouEm ?? -9) < JANELA.rolada ? 'arranco' : null, longe = !!arma.projetil;
  if (quando && !(longe && quando === 'mergulho')) { const m = MOMENTOS[quando], nome = longe ? DE_LONGE[tipo] || 'magia3' : quando, g = GOLPES[nome], base = GOLPES[quando]; return { nome, g, quando, fim: true, mult: longe ? (rende(base) * m.mult) / rende(g, true) : m.mult, critico: m.critico || 0 }; }
  const i = e.combo % arma.combo.length, nome = arma.combo[i]; return { nome, g: GOLPES[nome], quando: null, fim: i === arma.combo.length - 1 && arma.combo.length > 1, mult: ajusteDoCombo(arma), critico: 0 };
}

// ------------------------------------------------------------------ sequencia de acertos
export const POSTOS = [[8, 'Boa!', '#ffe28a'], [20, 'Brabo!', '#ffb03c'], [40, 'Monstro!', '#ff7a4a'], [70, 'Lenda dos Guri!', '#ff5ad0']];
/** Conta os acertos seguidos. Passou tempo demais, zera; apanhou sem defender, cai pela metade. */
export class Sequencia {
  constructor() { this.n = 0; this.ate = 0; this.melhor = 0; }
  viva(t) { return this.n > 0 && t < this.ate; }
  /** Devolve o posto novo, se subiu. */
  bater(t) { if (!this.viva(t)) this.n = 0; const antes = this.posto; this.n++; this.ate = t + 3.4; this.melhor = Math.max(this.melhor, this.n); const p = this.posto; return p !== antes ? p : null; }
  apanhar(t) { if (this.viva(t)) this.n = Math.floor(this.n / 2); }
  zerar() { this.n = 0; this.ate = 0; }
  get posto() { let p = null; for (const x of POSTOS) if (this.n >= x[0]) p = x; return p; }
  /** Quanto falta para acabar, de 1 a 0. */
  resto(t) { return this.n ? limitar((this.ate - t) / 3.4, 0, 1) : 0; }
}
/** Ate 12% a mais de dano com a sequencia la em cima. */
export const bonusSequencia = (n) => Math.min(0.12, Math.floor(Math.max(0, n) / 5) * 0.01);

// ------------------------------------------------------------------ guarda do inimigo
const RESISTE = { comum: 0.42, elite: 0.7, chefe: 1.05 };
/** Quanto cada golpe abala a guarda. Arma lenta abala mais por pancada; no fim, todas dao o mesmo por segundo. */
export function abaloDoGolpe(mult, cad, { chefe = false, elite = false, critico = false, extra = 0, terra = 1 } = {}) {
  const r = chefe ? RESISTE.chefe : elite ? RESISTE.elite : RESISTE.comum; return limitar((0.058 * Math.max(0, mult) * (1.7 / limitar(cad || 1.7, 0.7, 3)) * (critico ? 1.25 : 1) * terra + extra) / r, 0, 1);
}
/** A guarda de um inimigo: enche apanhando, esvazia sozinha e, cheia, quebra. */
export class Guarda {
  constructor() { this.v = 0; this.visto = -9; this.tonto = 0; this.folga = 0; }
  somar(q, t) { if (t < this.folga) return false; this.cair(t); this.v += q; this.visto = t; if (this.v < 1) return false; this.v = 0; this.tonto = t + JANELA.tonto; this.folga = t + JANELA.tonto + 2.5; return true; }
  cair(t) { const p = t - this.visto - 3; if (p > 0) { this.v = Math.max(0, this.v - p * 0.14); this.visto = t - 3; } return this.v; }
  aberta(t) { return t < this.tonto; }
  fechar(t) { this.tonto = 0; this.folga = t + 2.5; }
}
/** Tempo preso de quem teve a guarda quebrada. O chefe resiste (a simulacao corta para 30%), entao pede mais. */
export const presoNaQuebra = (chefe) => (chefe ? 6 : 2.4);
export const armaDe = (base) => ARMAS[base];
