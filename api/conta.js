// Porta de entrada das contas na Vercel: POST /api/conta com { op, ... }. As regras estao em _contas.js e o armazenamento em _guarda.js.
import { criarContas } from './_contas.js';
import { guardaNostr } from './_guarda.js';

const segredo = /^[0-9a-f]{64}$/.test(process.env.CONTAS_SEGREDO || '') ? process.env.CONTAS_SEGREDO : null, contas = segredo && criarContas({ guarda: guardaNostr({ segredo }), segredo });
const responde = (http, x) => new Response(JSON.stringify(x), { status: http, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
export async function POST(req) {
  if (!contas) return responde(503, { erro: 'fora', msg: 'As contas ainda não estão ligadas neste endereço.' });
  const de = req.headers.get('origin'), casa = req.headers.get('x-forwarded-host') || req.headers.get('host'); if (de && casa && new URL(de).host !== casa) return responde(403, { erro: 'origem', msg: 'Abra o jogo pelo endereço dele.' });
  const t = await req.text(); if (t.length > 15e5) return responde(413, { erro: 'grande', msg: 'Coisa demais de uma vez.' }); let p; try { p = JSON.parse(t); } catch { return responde(400, { erro: 'pedido', msg: 'Não entendi o pedido.' }); }
  return responde(...await contas.atender(p, (req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || '').split(',')[0].trim()));
}
