// Porta do Mundao na Vercel: POST /api/mundo com { op: 'ver' | 'viver', ... }. As regras estao em _mundo.js e src/mundao.js.
import { criarMundo } from './_mundo.js';
import { guardaNostr } from './_guarda.js';

const segredo = /^[0-9a-f]{64}$/.test(process.env.CONTAS_SEGREDO || '') ? process.env.CONTAS_SEGREDO : null, mundo = segredo && criarMundo({ guarda: guardaNostr({ segredo }), segredo });
const responde = (http, x) => new Response(JSON.stringify(x), { status: http, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
export async function POST(req) {
  if (!mundo) return responde(503, { erro: 'fora', msg: 'O Mundão ainda não está ligado neste endereço.' });
  const de = req.headers.get('origin'), casa = req.headers.get('x-forwarded-host') || req.headers.get('host'); if (de && casa && new URL(de).host !== casa) return responde(403, { erro: 'origem', msg: 'Abra o jogo pelo endereço dele.' });
  const t = await req.text(); if (t.length > 2e5) return responde(413, { erro: 'grande', msg: 'Coisa demais de uma vez.' }); let p; try { p = JSON.parse(t); } catch { return responde(400, { erro: 'pedido', msg: 'Não entendi o pedido.' }); }
  return responde(...await mundo.atender(p, (req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || '').split(',')[0].trim()));
}
