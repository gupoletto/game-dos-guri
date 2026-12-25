// Ponto da rede Nostr de mentira, so para testar o ranking sem internet. Guarda o ultimo evento de cada pessoa.
// Uso: node testes/nostr.mjs 8788  e  VITE_RANKING=ws://localhost:8788 npm run dev
import { WebSocketServer } from 'ws';
export function abrirPonto(porta, guardados = new Map()) {
  const s = new WebSocketServer({ port: porta }).on('connection', (c) => c.on('message', (b) => {
    let m; try { m = JSON.parse(b); } catch { return; }
    if (m[0] === 'REQ') { const f = m[2]; let n = 0; for (const e of [...guardados.values()].sort((a, z) => z.created_at - a.created_at)) if (f.kinds.includes(e.kind) && e.tags.some((t) => t[0] === 'd' && f['#d'].includes(t[1])) && n++ < (f.limit || 1e9)) c.send(JSON.stringify(['EVENT', m[1], e])); c.send(JSON.stringify(['EOSE', m[1]])); }
    if (m[0] === 'EVENT') { const e = m[1]; if (e.kind === 5) { for (const t of e.tags) if (t[0] === 'a' && t[1].split(':')[1] === e.pubkey) guardados.delete(t[1]); } else { const k = `${e.kind}:${e.pubkey}:${e.tags.find((t) => t[0] === 'd')?.[1]}`, v = guardados.get(k); if (!v || v.created_at <= e.created_at) guardados.set(k, e); } c.send(JSON.stringify(['OK', e.id, true, ''])); }
  }));
  return { s, guardados, fechar: () => { for (const c of s.clients) c.terminate(); s.close(); } };
}
if (process.argv[1]?.endsWith('nostr.mjs')) { abrirPonto(+(process.argv[2] || 8788)); console.log('ranking de teste no ar'); }
