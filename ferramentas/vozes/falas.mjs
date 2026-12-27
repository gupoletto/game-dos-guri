// Junta todas as falas do jogo, uma por linha de dialogo, para gerar as vozes.
// Uso: node ferramentas/vozes/falas.mjs saida.json
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ler } from '../../src/conversa.js';
import { chaveDaFala } from '../../src/falas.js';
import * as estranhos from '../../src/historia/estranhos.js';
import * as mar from '../../src/historia/mar.js';
import * as alto from '../../src/historia/alto.js';
import * as alem from '../../src/historia/alem.js';
import * as porao from '../../src/historia/porao.js';
import * as itens from '../../src/historia/itens.js';
import * as pesca from '../../src/historia/pesca.js';
import * as convivio from '../../src/historia/convivio.js';
import * as doma from '../../src/historia/doma.js';
import * as obras from '../../src/historia/obras.js';
import * as letras from '../../src/historia/letras.js';
import { GARRAFAS } from '../../src/ilhas.js';
import { PAPO } from '../../src/historia/papo.js';
import { PESSOAS } from '../../src/historia/pessoas.js';
import * as principal from '../../src/historia/principal.js';
import * as resgates from '../../src/historia/resgates.js';
import * as tesouros from '../../src/historia/tesouros.js';

const falas = new Map();
const por = (q, t, de, op) => { const k = chaveDaFala(q, t); if (/\p{L}/u.test(t) && !falas.has(k)) falas.set(k, { k, q: q || 'narrador', t, de, ...(op ? { op: 1 } : {}) }); };
const blocos = (l, de) => { for (const n of l) { if (n.op) for (const o of n.op) { por('eu', o.t, de, 1); blocos(o.corpo, de); } else if (n.t) por(n.q, n.t, de); } };
const andar = (o, de) => {
  if (typeof o === 'string') { if (!/^\s*(\[[^\]]*\]\s*)?\w*: /m.test(o) || !o.includes('\n')) return; try { const l = ler(o); if (l.every((n) => n.op || n.pede || !n.q || n.q === 'eu' || PESSOAS[n.q])) blocos(l, de); } catch { /* nao e conversa */ } return; }
  if (Array.isArray(o)) return o.forEach((x) => andar(x, de)); if (o && typeof o === 'object') for (const v of Object.values(o)) andar(v, o.id || de);
};
for (const m of [principal, estranhos, letras, doma, mar, alto, alem, porao, itens, pesca, convivio, obras, tesouros, resgates]) andar({ ...m }, '');
for (const [q, p] of Object.entries(PAPO)) for (const l of Object.values(p)) for (const t of l) por(q, t, 'papo');
for (const g of GARRAFAS) por('', g.texto, 'garrafa'); por('', 'Uma garrafa boiando, com um bilhete dentro.', 'garrafa');
const en = JSON.parse(readFileSync(new URL('./ingles.json', import.meta.url)));
/** Todas as falas do jogo: { k, q, t, de, en, op? }. */
export const FALAS = [...falas.values()].map((f) => ({ ...f, en: en[f.k] || '' }));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(FALAS, null, 1));
  const c = {}, faltam = FALAS.filter((f) => !f.en); for (const f of FALAS) { const x = (c[f.q] ||= [0, 0]); x[0]++; x[1] += f.t.split(/\s+/).length; }
  console.log(FALAS.length, 'falas', FALAS.reduce((a, f) => a + f.t.split(/\s+/).length, 0), 'palavras'); if (faltam.length) console.log(faltam.length, 'sem ingles:', faltam.slice(0, 5).map((f) => f.t).join(' | '));
  console.log(Object.entries(c).sort((a, b) => b[1][1] - a[1][1]).map(([k, [n, w]]) => `${k} ${n}/${w}`).join('  '));
}
