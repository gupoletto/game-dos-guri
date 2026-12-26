// Onde as contas ficam: pontos publicos e gratuitos da rede Nostr, os mesmos do ranking. O conteudo vai comprimido e cifrado
// com uma chave que so o servidor tem (AES-256-GCM); ate o nome da conta vira um resumo. Cada conta e um evento so, assinado
// pelo servidor e copiado em todos os pontos: vale o mais novo, e quem ficou para tras recebe a copia de novo.
import { schnorr } from '@noble/secp256k1';
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes } from 'node:crypto';
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib';

export const PONTOS = ['wss://nos.lol', 'wss://relay.damus.io', 'wss://relay.primal.net', 'wss://nostr.mom', 'wss://relay.ditto.pub', 'wss://offchain.pub', 'wss://nostr.oxtr.dev'];
const TIPO = 30078, MARCA = 'game-dos-guri-conta', hex = (b) => Buffer.from(b).toString('hex'), bytes = (h) => new Uint8Array(Buffer.from(h, 'hex'));
export const derivar = (segredo, para) => Buffer.from(hkdfSync('sha256', Buffer.from(segredo, 'hex'), 'game-dos-guri', para, 32));
export class SemRede extends Error {}
export class Cheia extends Error {}

export function guardaNostr({ segredo, pontos = PONTOS, WS = globalThis.WebSocket, prazo = 3500, maximo = 60000 }) {
  const assina = new Uint8Array(derivar(segredo, 'assina')), cifra = derivar(segredo, 'cifra'), nome = derivar(segredo, 'nome'), pk = hex(schnorr.getPublicKey(assina)), vistos = new Map();
  const etiqueta = (chave) => createHmac('sha256', nome).update(chave).digest('hex'), basta = Math.min(3, pontos.length);
  const fechar = (d, doc) => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', cifra, iv); c.setAAD(Buffer.from(d)); const x = Buffer.concat([c.update(brotliCompressSync(Buffer.from(JSON.stringify(doc)))), c.final()]); return Buffer.concat([iv, c.getAuthTag(), x]).toString('base64'); };
  const abrir = (d, t) => { const b = Buffer.from(t, 'base64'), c = createDecipheriv('aes-256-gcm', cifra, b.subarray(0, 12)); c.setAAD(Buffer.from(d)); c.setAuthTag(b.subarray(12, 28)); return JSON.parse(brotliDecompressSync(Buffer.concat([c.update(b.subarray(28)), c.final()]), { maxOutputLength: 4e6 })); };
  const evento = async (d, doc, quando) => { const e = { pubkey: pk, created_at: quando, kind: TIPO, tags: [['d', d], ['t', MARCA]], content: fechar(d, doc) }; if (e.content.length > maximo) throw new Cheia('conta cheia'); const id = createHash('sha256').update(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])).digest(); return { ...e, id: hex(id), sig: hex(await schnorr.signAsync(new Uint8Array(id), assina)) }; };
  /** Abre um ponto e conversa. fala(manda, acaba) devolve quem trata cada resposta. */
  const conversa = (u, fala, tempo) => new Promise((ok) => {
    let w, fim = false; const acaba = (r) => { if (fim) return; fim = true; clearTimeout(rel); try { w?.close(); } catch { /* ja fechou */ } ok(r); }, rel = setTimeout(() => acaba({ erro: 'demorou' }), tempo);
    try { w = new WS(u); } catch { return acaba({ erro: 'nao abriu' }); } let trata = null;
    w.onopen = () => { trata = fala((m) => { try { w.send(JSON.stringify(m)); } catch { acaba({ erro: 'caiu' }); } }, acaba); }; w.onerror = () => acaba({ erro: 'erro' }); w.onclose = () => acaba({ erro: 'fechou' });
    w.onmessage = (m) => { let x; try { x = JSON.parse(m.data); } catch { return; } if (Array.isArray(x)) trata?.(x); };
  });
  const manda = (u, e, tempo = prazo) => conversa(u, (envia, acaba) => { envia(['EVENT', e]); return (x) => { if (x[0] === 'OK' && x[1] === e.id) acaba(x[2] ? { ok: true } : { erro: String(x[3] || 'recusou').slice(0, 80) }); }; }, tempo);
  return {
    pontos,
    /** { doc, quando } da copia mais nova, ou null se a conta nao existe. Sem resposta suficiente, nao arrisca dizer que nao existe. */
    async ler(chave) {
      const d = etiqueta(chave), achados = new Map(); let respostas = 0, melhor = vistos.get(d) || null, pronto; const chega = new Promise((r) => { pronto = r; });
      const todos = Promise.all(pontos.map((u) => { let e = null; return conversa(u, (envia, acaba) => { envia(['REQ', 'c', { kinds: [TIPO], authors: [pk], '#d': [d], limit: 1 }]); return (x) => { if (x[0] === 'EVENT' && x[2]?.pubkey === pk && x[2].kind === TIPO && x[2].tags?.some((t) => t[0] === 'd' && t[1] === d) && (!e || x[2].created_at > e.created_at)) e = x[2]; if (x[0] === 'EOSE') acaba({ ok: true }); if (x[0] === 'CLOSED') acaba({ erro: 'negou' }); }; }, prazo).then((r) => {
        if (e) try { const doc = abrir(d, e.content); if (!melhor || e.created_at > melhor.e.created_at) melhor = { e, doc }; } catch { e = null; }
        if (r.ok) { respostas++; achados.set(u, e?.created_at || 0); } if (respostas >= basta) setTimeout(pronto, 350);
      }); })).then(pronto);
      await Promise.race([todos, chega]); if (!melhor && respostas < basta) throw new SemRede(`so ${respostas} pontos responderam`); if (!melhor) return null;
      vistos.set(d, melhor); if (vistos.size > 400) vistos.delete(vistos.keys().next().value);
      const atras = [...achados].filter(([, t]) => t < melhor.e.created_at).map(([u]) => u); if (atras.length) await Promise.race([Promise.all(atras.map((u) => manda(u, melhor.e, 1500))), new Promise((r) => { setTimeout(r, 900); })]);
      return { doc: structuredClone(melhor.doc), quando: melhor.e.created_at };
    },
    async gravar(chave, doc, depoisDe = 0) {
      const d = etiqueta(chave), e = await evento(d, doc, Math.max(Math.floor(Date.now() / 1000), depoisDe + 1, (vistos.get(d)?.e.created_at || 0) + 1)); let copias = 0, pronto; const chega = new Promise((r) => { pronto = r; });
      const r = Promise.all(pontos.map((u) => manda(u, e).then((x) => { if (x.ok && ++copias >= basta) setTimeout(pronto, 250); return x; }))).then((l) => { pronto(); return l; }); await Promise.race([r, chega]);
      if (copias < Math.min(2, basta)) throw new SemRede(`so ${copias} copias`); vistos.set(d, { e, doc: structuredClone(doc) }); return { copias, quando: e.created_at };
    },
    /** Diz como cada ponto respondeu a uma gravacao de teste. So para conferir a saude da rede. */
    async exame() { const d = etiqueta('exame'), e = await evento(d, { t: Date.now() }, Math.floor(Date.now() / 1000)); return Promise.all(pontos.map(async (u) => { const t = Date.now(), r = await manda(u, e, 6000); return [u.slice(6), r.ok ? 'ok' : r.erro, Date.now() - t]; })); },
  };
}
/** So para testes: guarda na memoria. */
export function guardaMemoria(m = new Map()) { return { m, async ler(k) { const x = m.get(k); return x ? structuredClone(x) : null; }, async gravar(k, doc, depois = 0) { const quando = Math.max(Math.floor(Date.now() / 1000), depois + 1); m.set(k, { doc: structuredClone(doc), quando }); return { copias: 1, quando }; } }; }
