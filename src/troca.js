// Troca entre dois jogadores, sem servidor no meio. Cada lado guarda a propria oferta e a ultima que recebeu.
// So acontece quando os dois confirmam as MESMAS versoes. Quem confirmou nao mexe mais na oferta sem pedir
// licenca (solta/solto): assim ninguem entrega sem receber, mesmo com mensagens se cruzando no caminho.
import { MATERIAIS } from './dados.js';
import { itemValido, limitar } from './regras.js';

export const LIMITE_TROCA = { itens: 8, material: 999, ouro: 1e6 };
export const ofertaVazia = () => ({ itens: [], materiais: {}, ouro: 0 });
const inteiro = (v, a, b) => limitar(Math.floor(Number(v)) || 0, a, b);
/** Tudo que vem do outro jogador passa por aqui antes de aparecer na tela. */
export function ofertaValida(o) {
  const r = ofertaVazia(); if (!o || typeof o !== 'object') return r;
  if (Array.isArray(o.itens)) for (const x of o.itens.slice(0, LIMITE_TROCA.itens)) { if (x?.lenda) continue; let i = null; try { i = itemValido(x); } catch { /* item estragado */ } if (i) r.itens.push(i); }
  for (const k of Object.keys(MATERIAIS)) if (o.materiais && Object.hasOwn(o.materiais, k)) { const n = inteiro(o.materiais[k], 0, LIMITE_TROCA.material); if (n) r.materiais[k] = n; }
  r.ouro = inteiro(o.ouro, 0, LIMITE_TROCA.ouro); return r;
}
export const vazia = (o) => !o.itens.length && !o.ouro && !Object.keys(o.materiais).length;
export const temOferta = (h, o) => o.ouro <= h.ouro && o.itens.every((i) => h.mochila.some((x) => x.id === i.id)) && Object.entries(o.materiais).every(([k, n]) => (h.materiais[k] || 0) >= n);
export const cabeTroca = (h, dou, recebo, max) => h.mochila.length - dou.itens.length + recebo.itens.length <= max;
export function aplicarTroca(h, dou, recebo) {
  const sai = new Set(dou.itens.map((i) => i.id)); h.mochila = h.mochila.filter((i) => !sai.has(i.id)); h.mochila.push(...recebo.itens);
  for (const [k, n] of Object.entries(dou.materiais)) h.materiais[k] = Math.max(0, (h.materiais[k] || 0) - n); for (const [k, n] of Object.entries(recebo.materiais)) h.materiais[k] = (h.materiais[k] || 0) + n;
  h.ouro = Math.max(0, h.ouro - dou.ouro) + recebo.ouro;
}
/** Um lado da troca. estado: aberta, travada (confirmei), soltando (quero mudar), feita ou cancelada. */
export class Troca {
  constructor({ enviar, aplicar }) { this.enviar = enviar; this.aplicar = aplicar; this.estado = 'aberta'; this.minha = ofertaVazia(); this.v = 0; this.dele = ofertaVazia(); this.vd = 0; this.ok = false; this.n = 0; this.sair = false; }
  get acabou() { return this.estado === 'feita' || this.estado === 'cancelada'; }
  mudar(oferta) { if (this.estado !== 'aberta') return false; this.minha = oferta; this.v++; this.ok = false; this.enviar('oferta', [this.v, oferta]); return true; }
  confirmar() { if (this.estado !== 'aberta') return false; this.estado = 'travada'; this.enviar('pronto', [this.v, this.vd]); if (this.ok) this._fecha(); return true; }
  soltar() { if (this.estado !== 'travada') return false; this.estado = 'soltando'; this.enviar('solta', ++this.n); return true; }
  /** Desistir. Se eu ja tinha confirmado, so fecha depois que o outro lado disser que nao fechou antes. */
  cancelar() { if (this.acabou) return; if (this.estado === 'aberta') { this.estado = 'cancelada'; this.enviar('cancela', 0); } else { this.sair = true; this.soltar(); } }
  caiu() { if (!this.acabou) this.estado = 'cancelada'; }
  _fecha() { this.estado = 'feita'; this.aplicar(this.minha, this.dele); }
  _abre() { this.estado = 'aberta'; if (this.sair) this.cancelar(); }
  receber(t, d) {
    if (this.acabou) return;
    if (t === 'oferta' && Array.isArray(d)) { this.vd = Number(d[0]) || 0; this.dele = ofertaValida(d[1]); this.ok = false; if (this.estado !== 'aberta') this._abre(); } // se ele mudou, a minha confirmacao caiu do lado dele tambem
    else if (t === 'pronto' && Array.isArray(d)) { if (d[0] !== this.vd || d[1] !== this.v) return; if (this.estado === 'aberta') this.ok = true; else this._fecha(); }
    else if (t === 'solta') { this.ok = false; this.enviar('solto', Number(d) || 0); }
    else if (t === 'solto') { if (this.estado === 'soltando' && d === this.n) this._abre(); }
    else if (t === 'cancela') this.estado = 'cancelada';
  }
}
