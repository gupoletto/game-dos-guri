// Ponto de encontro local, so para testar o multijogador sem depender da internet.
// Uso: node testes/relay.mjs 8787  e  VITE_RELAY=ws://localhost:8787 npm run dev
import { WebSocketServer } from 'ws';
const porta = +(process.argv[2] || 8787), salas = new Map();
new WebSocketServer({ port: porta }).on('connection', (s) => {
  s.on('message', (b) => {
    let m; try { m = JSON.parse(b); } catch { return; }
    const { type, topic, payload } = m; if (typeof topic !== 'string') return;
    const g = salas.get(topic) || salas.set(topic, new Set()).get(topic);
    if (type === 'subscribe') g.add(s); else if (type === 'unsubscribe') g.delete(s);
    else if (type === 'publish') { const t = JSON.stringify({ topic, payload }); for (const o of g) if (o !== s && o.readyState === 1) o.send(t); }
  });
  s.on('close', () => { for (const g of salas.values()) g.delete(s); });
});
console.log(`ponto de encontro em ws://localhost:${porta}`);
