// A brincadeira de colher: cada recurso pede uma coisa diferente. Aqui so tem regra e tempo; quem mostra e jogo.js e ui.js.
import { COLETA } from './dados.js';

const JANELA = 0.15;   // folga, em segundos, para acertar a pancada
export class Coleta {
  constructor(tipo, rng = Math.random) {
    this.tipo = tipo; this.d = COLETA[tipo]; this.t = 0; this.total = 0; this.feito = 0; this.golpes = 0; this.certos = 0; this.usou = this.bateu = this.fim = false; this.fase = 'joga'; this.bonus = 0;
    this.centro = 0.3 + rng() * 0.4;
  }
  get jogo() { return this.d.jogo; }
  /** Quanto ja foi, de 0 a 1. */
  get k() { return this.jogo === 'golpes' ? Math.min(1, this.feito / this.d.n) : this.jogo === 'puxar' ? this.feito : this.fase === 'pega' ? 1 : 0; }
  /** Agulha que vai e volta, de 0 a 1. */
  get agulha() { const u = (this.total * this.d.ritmo * 0.62) % 2; return u < 1 ? u : 2 - u; }
  /** Falta quanto para a pancada: 1 = comecou agora, 0 = bateu, negativo = ja passou. */
  get falta() { return 1 - this.t / (this.d.dur / 2); }
  /** Anda no tempo. Devolve 'golpe' (nova pancada comeca), 'bate' ou 'fim', se aconteceu. */
  passo(dt) {
    if (this.fim) return null; const d = this.d, comeca = this.total === 0; this.t += dt; this.total += dt;
    if (d.jogo === 'golpes') {
      if (comeca) { this.golpes = 1; return 'golpe'; }
      if (!this.bateu && this.t >= d.dur / 2) { this.bateu = true; this.feito++; return 'bate'; }
      if (this.t >= d.dur) { if (this.feito >= d.n) return this._fim(this.certos / this.golpes); this.t = 0; this.golpes++; this.usou = this.bateu = false; return 'golpe'; }
    } else if (d.jogo === 'puxar') {
      this.feito = Math.min(1, this.feito + dt * 0.24); if (this.feito >= 1) return this._fim(Math.max(0, Math.min(1, (3.4 - this.total) / 1.6)));
    } else if (this.fase === 'joga') { if (this.total > 3) this._pega(); }
    else if (!this.bateu && this.t >= d.dur * 0.55) { this.bateu = true; return 'bate'; }
    else if (this.t >= d.dur) return this._fim(this.certos);
    return null;
  }
  _pega() { this.fase = 'pega'; this.t = 0; }
  _fim(bonus) { this.fim = true; this.bonus = bonus; return 'fim'; }
  /** A pessoa apertou. Devolve 'certo', 'erro', 'puxa' ou null (nao valeu). */
  aperta() {
    const d = this.d; if (this.fim) return null;
    if (d.jogo === 'puxar') { this.feito = Math.min(1, this.feito + 1 / d.forca); return 'puxa'; }
    if (d.jogo === 'golpes') { if (this.usou || this.total === 0) return null; this.usou = true; if (Math.abs(this.t - d.dur / 2) > JANELA) return 'erro'; this.certos++; this.feito++; return 'certo'; }
    if (this.fase !== 'joga' || this.total < 0.18) return null; const ok = Math.abs(this.agulha - this.centro) <= d.faixa / 2; if (ok) this.certos = 1; this._pega(); return ok ? 'certo' : 'erro';
  }
  /** Quantos vieram: sorte ajuda, capricho ajuda mais. */
  rende(sorte = 0, rng = Math.random) { return this.d.rende + (rng() < 0.3 + sorte / 200 + this.bonus * 0.55 ? 1 : 0) + (this.bonus > 0.95 && rng() < 0.2 ? 1 : 0); }
}
