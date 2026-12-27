// Servidor de contas e do Mundao de mentira, com o mesmo codigo da Vercel e um ponto Nostr local. Uso: node testes/contas.mjs [porta] e npm run dev
// Para imitar queda: curl localhost:8789/cai e curl localhost:8789/volta
import { createServer } from 'node:http';
import { criarContas } from '../api/_contas.js';
import { guardaNostr } from '../api/_guarda.js';
import { criarMundo } from '../api/_mundo.js';
import { abrirPonto } from './nostr.mjs';

const porta = +(process.argv[2] || 8789), segredo = 'ab'.repeat(32); abrirPonto(porta + 100); let caiu = false; const guarda = () => guardaNostr({ segredo, pontos: [`ws://localhost:${porta + 100}`], prazo: 1500 }), contas = criarContas({ segredo, guarda: guarda() }), mundo = criarMundo({ segredo, guarda: guarda() });
createServer(async (q, r) => {
  if (q.method === 'GET') { caiu = q.url === '/cai'; return r.end(caiu ? 'caiu' : 'no ar'); } let t = ''; for await (const b of q) t += b; if (caiu) return q.socket.destroy();
  let p = null; try { p = JSON.parse(t); } catch { /* vira pedido ruim */ } const [http, x] = await (q.url.startsWith('/api/mundo') ? mundo : contas).atender(p, '1'); console.log(p?.op, http, x.erro || '', x.herois ? `vem ${x.herois.length}, tira ${x.remover.length}, copias ${x.copias}` : ''); r.writeHead(http, { 'content-type': 'application/json' }); r.end(JSON.stringify(x));
}).listen(porta, () => console.log('contas de teste no ar'));
