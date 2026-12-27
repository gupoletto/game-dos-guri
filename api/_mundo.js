// O Mundao guardado: um documento so, no mesmo lugar gratuito e cifrado das contas (_guarda.js). As regras vem de src/mundao.js.
import { createHmac } from 'node:crypto';
import { Cheia, SemRede, derivar } from './_guarda.js';
import { canalLivre, conferir, mundoValido, oi, publico, receber, resumo } from '../src/mundao.js';

const ONDE = { guris: 'mundo:guris', teste: 'mundo:teste' }, FRESCO = 6e3, COPIA = 6 * 36e5;
class Recusa extends Error { constructor(codigo, msg, http = 400) { super(msg); this.codigo = codigo; this.http = http; } }

export function criarMundo({ guarda, segredo, agora = () => Date.now() }) {
  const selo = derivar(segredo, 'mundo'), usos = new Map(), perto = new Map(); let fila = Promise.resolve();
  /** O aparelho manda o numero do heroi, que ninguem mais ve; para os outros vai so este resumo dele. */
  const quem = (h) => { if (typeof h !== 'string' || !/^[A-Za-z0-9_-]{4,40}$/.test(h)) throw new Recusa('heroi', 'Personagem sem identificação.'); return createHmac('sha256', selo).update(h).digest('base64url').slice(0, 10); };
  const freio = (k, max) => { const t = agora(), x = usos.get(k); if (!x || x.ate < t) usos.set(k, { n: 1, ate: t + 6e5 }); else if (++x.n > max) throw new Recusa('calma', 'Pedidos demais. Espere um pouco.', 429); if (usos.size > 5000) usos.delete(usos.keys().next().value); };
  const naFila = (f) => { const eu = fila.catch(() => {}).then(f); fila = eu; return eu; };
  async function pega(k) {
    let x = await guarda.ler(k), quando = x?.quando || 0; if (!x) { x = await guarda.ler(`${k}:copia`); } // o principal sumiu dos pontos: volta da copia, nunca do zero
    const w = mundoValido(x?.doc, agora()); perto.set(k, { w, quando, em: agora() }); return { w, quando };
  }
  /** Se nao couber, encurta a historia, os recibos e a lista de quem nao aparece mais. */
  async function grava(k, w, quando) {
    const t = agora(); if (t - (w.copia || 0) > COPIA) { w.copia = t; await guarda.gravar(`${k}:copia`, w, 0).catch(() => { w.copia = 0; }); }
    for (let i = 0; ; i++) try { const r = await guarda.gravar(k, w, quando); perto.set(k, { w, quando: r.quando, em: agora() }); return r.quando; } catch (e) { if (!(e instanceof Cheia) || i > 5) throw e; w.cronica.splice(0, 12); w.vistos.splice(0, 100); const l = Object.values(w.gente).filter((g) => g.casa || g.ap).sort((a, b) => a.em - b.em); for (const g of l.slice(0, Math.ceil(l.length / 4))) { delete g.ap; delete g.visual; delete g.casa; } }
  }
  const OP = {
    async ver(p, k) { const x = perto.get(k), { w } = x && agora() - x.em < FRESCO ? x : await naFila(() => pega(k)); return { resumo: resumo(w, agora()), canal: canalLivre(w, agora()) }; },
    async viver(p, k) {
      const eu = quem(p.heroi); freio(eu, 90); return naFila(async () => {
        const { w, quando } = await pega(k), t = agora(); let muda = oi(w, eu, p.oi, t); muda = receber(w, eu, p.lotes, t) || muda; const q = muda ? await grava(k, w, quando) : quando;
        return { voce: eu, agora: t, quando: q, canal: canalLivre(w, t, eu), ...conferir(w, p.confere), mundo: p.tem && p.tem === q ? null : publico(w) };
      });
    },
  };
  return {
    async atender(p, ip = '') {
      try { if (!p || typeof p !== 'object' || !Object.hasOwn(OP, p.op)) throw new Recusa('pedido', 'Não entendi o pedido.'); freio(`ip ${ip}`, 600); return [200, await OP[p.op](p, ONDE[p.onde === 'teste' ? 'teste' : 'guris'])]; }
      catch (e) { if (e instanceof Recusa) return [e.http, { erro: e.codigo, msg: e.message }]; if (e instanceof SemRede) return [503, { erro: 'sem', msg: 'O Mundão não respondeu agora.' }]; console.error('mundo:', e?.message); return [500, { erro: 'falha', msg: 'Algo deu errado no Mundão.' }]; }
    },
  };
}
