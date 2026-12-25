// Roteiro das conversas. Uma linha por fala, em texto simples:
//   mestra: Oi, {nome}.          alguem fala (a chave e a de pessoas.js; "eu" e o heroi)
//   : O vento para.              narracao
//   > Uma resposta | marca=valor ?condicao !    opcao. "!" = resposta errada, volta e escolhe de novo. "~" = sai sem avancar
//     mestra: So quem escolheu ve isto.         linhas recuadas pertencem a opcao de cima
//   [marca=valor] mestra: ...    fala que so aparece se a marca bater
//   @nome                        pede um nome digitado
const FALA = /^(?:\[(\w+)=(\w+)\]\s*)?(\w*):\s+(.*)$/;

const cache = new Map();
export function ler(texto) {
  if (!cache.has(texto)) cache.set(texto, bloco(texto.split('\n').filter((l) => l.trim()), 0));
  return cache.get(texto);
}
function bloco(linhas) {
  const saida = [];
  for (let i = 0; i < linhas.length; i++) {
    const l = linhas[i].trim();
    if (l.startsWith('> ')) {
      const corpo = []; while (i + 1 < linhas.length && /^\s{2,}/.test(linhas[i + 1])) corpo.push(linhas[++i].replace(/^\s{2}/, ''));
      const op = { ...opcao(l.slice(2)), corpo: bloco(corpo) }, ultimo = saida[saida.length - 1];
      if (ultimo?.op) ultimo.op.push(op); else saida.push({ op: [op] });
    } else if (l.startsWith('@')) saida.push({ pede: l.slice(1) });
    else {
      const m = FALA.exec(l); if (!m) throw new Error(`Linha de conversa sem sentido: ${l}`);
      saida.push({ q: m[3], t: m[4], ...(m[1] ? { se: [m[1], m[2]] } : {}) });
    }
  }
  return saida;
}
function opcao(l) {
  const o = { t: l, marca: null, cond: null, errada: false, sai: false };
  if (/ !$/.test(o.t)) { o.errada = true; o.t = o.t.slice(0, -2); }
  if (/ ~$/.test(o.t)) { o.sai = true; o.t = o.t.slice(0, -2); }
  const [t, resto] = o.t.split(' | '); o.t = t.trim();
  for (const p of (resto || '').split(/\s+/).filter(Boolean)) {
    if (p[0] === '?') o.cond = p.slice(1); else if (p[0] === '+') o.marca = [p.slice(1), '+']; else o.marca = p.split('=');
  }
  return o;
}
/** Anda pela conversa um passo de cada vez. `proximo()` devolve fala, opcoes, pedido ou null no fim. */
export class Conversa {
  constructor(texto, marcas = {}) { this.marcas = marcas; this.pilha = [{ l: ler(texto), i: 0 }]; this.saiu = false; this.negadas = new Set(); }
  proximo() {
    for (;;) {
      const p = this.pilha[this.pilha.length - 1]; if (!p || this.saiu) return null;
      if (p.i >= p.l.length) { this.pilha.pop(); continue; }
      const n = p.l[p.i];
      if (n.se && String(this.marcas[n.se[0]]) !== n.se[1]) { p.i++; continue; }
      if (n.op) return { ...n, op: n.op.filter((o) => !this.negadas.has(o)) };
      p.i++; return n;
    }
  }
  /** A proxima fala, sem andar. Serve para baixar a gravacao antes. */
  espiar() { for (let k = this.pilha.length - 1; k >= 0; k--) { const p = this.pilha[k]; for (let i = p.i; i < p.l.length; i++) { const n = p.l[i]; if (n.se && String(this.marcas[n.se[0]]) !== n.se[1]) continue; return n.op || n.pede ? null : n; } } return null; }
  escolher(o) {
    const p = this.pilha[this.pilha.length - 1];
    if (o.errada) this.negadas.add(o); else p.i++;
    if (o.marca) { const [k, v] = o.marca; this.marcas[k] = v === '+' ? (+this.marcas[k] || 0) + 1 : v; }
    if (o.sai) { this.saiu = true; return; }
    if (o.corpo.length) this.pilha.push({ l: o.corpo, i: 0 });
  }
}
/** Troca {nome}, {cobra}... pelos valores. */
export const preencher = (t, valores) => t.replace(/\{(\w+)\}/g, (_, k) => valores[k] ?? '');
