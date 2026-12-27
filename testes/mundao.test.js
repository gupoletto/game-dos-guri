import assert from 'node:assert/strict';
import { test } from 'node:test';
import { criarMundo } from '../api/_mundo.js';
import { guardaMemoria } from '../api/_guarda.js';
import { CABEM, Caixa, METAS, aplicar, bonusDo, canalDe, canalLivre, codigoDoCanal, conferir, ehMundao, frase, memoriaValida, metasDe, mundoNovo, mundoValido, oi, publico, receber, trazer, vivos } from '../src/mundao.js';
import { OBRAS, doar, juntarVila, novaVila, vilaValida } from '../src/vila.js';
import { codigoNovo } from '../src/rede.js';

const T = 1.8e12, pessoa = (nome, nivel = 5, x = {}) => ({ nome, nivel, canal: 1, classe: 'Guerreiro', casa: { nivel: 1, moveis: [{ t: 'cama', x: 0, z: 0, r: 0 }] }, ...x });
const mundo = (...n) => { const w = mundoNovo(T); n.forEach((x) => oi(w, x, pessoa(x), T)); return w; };

test('codigo do Mundao: canais, e sala particular nunca cai nele por acaso', () => {
  for (let c = 1; c <= 6; c++) { assert.ok(ehMundao(codigoDoCanal(c))); assert.equal(canalDe(codigoDoCanal(c)), c); } for (const c of ['MUNDAO7', 'MUNDAO1', 'XMUNDAO', '', null]) assert.ok(!ehMundao(c)); for (let i = 0; i < 300; i++) assert.ok(!ehMundao(codigoNovo()));
});
test('juntar vilas nunca perde: vale o maior de cada obra, em qualquer ordem', () => {
  const a = { ...novaVila(), n: { centro: 2, muralha: 1 }, prog: { centro: { ouro: 50 } } }, b = { ...novaVila(), n: { centro: 2, torres: 1 }, prog: { centro: { ouro: 20, pedra: 4 } }, recorde: 9 }, x = juntarVila(a, b), y = juntarVila(b, a);
  assert.deepEqual(x.n, y.n); assert.deepEqual(x.prog, y.prog); assert.equal(x.n.muralha, 1); assert.equal(x.n.torres, 1); assert.deepEqual(x.prog.centro, { ouro: 50, pedra: 4 }); assert.equal(x.recorde, 9); assert.deepEqual(juntarVila(x, x).prog, x.prog);
});
test('doacao: enche a obra, o excesso vai para o proximo nivel e o que nao serve volta', () => {
  const w = mundo('ana'), c = OBRAS.centro.niveis[0], tudo = Object.fromEntries(Object.entries(c).map(([k, n]) => [k, n + 3])), v = aplicar(w, 'ana', [['obra', 'centro', { ...tudo, essencia: 7, ouro: tudo.ouro, bobagem: 9 }]], T);
  assert.equal(w.vila.n.centro, 1); assert.ok(Object.values(w.vila.prog.centro).some((n) => n === 3)); assert.equal(v.centro.essencia, 7); assert.ok(!('bobagem' in v.centro)); assert.ok(w.cronica.some((x) => x[2] === 'obra')); assert.deepEqual(aplicar(w, 'ana', [['obra', '__proto__', { ouro: 5 }]], T), { __proto__: { ouro: 5 } });
});
test('metas: tres por nivel, possiveis, e o mundo sobe quando as tres fecham', () => {
  for (let n = 1; n < 40; n++) for (const cheia of [false, true]) { const vila = { n: Object.fromEntries(Object.keys(OBRAS).map((k) => [k, cheia ? OBRAS[k].niveis.length : 0])) }, l = metasDe(n, vila, { a: { nivel: 50, em: T } }, T); assert.equal(l.length, 3); assert.ok(l.every((m) => m.de > 0 && METAS[m.id])); assert.ok(!l.some((m) => m.id === 'subir')); if (cheia) assert.ok(!l.some((m) => m.id === 'doar')); }
  const w = mundo('ana', 'bia', 'caio'); aplicar(w, 'ana', [['matar', 'goblin', 100]], T); aplicar(w, 'bia', [['matar', 'lobo', 60]], T); assert.ok(w.metas[0].ok); assert.equal(w.nivel, 1); aplicar(w, 'ana', [['missao', null, 8]], T); aplicar(w, 'ana', [['obra', 'centro', { madeira: 999, pedra: 999, ouro: 99999 }], ['obra', 'muralha', { madeira: 999, pedra: 999, ouro: 99999 }]], T);
  for (let i = 0; i < 20 && w.nivel === 1; i++) aplicar(w, 'ana', [['obra', Object.keys(OBRAS)[i % 7], { madeira: 999, pedra: 999, minerio: 999, ouro: 99999 }]], T); assert.equal(w.nivel, 2); assert.deepEqual(w.gente.ana.pr, [1]); assert.deepEqual(w.gente.bia.pr, [1]); assert.deepEqual(w.gente.caio.pr, []); assert.ok(bonusDo(2).xp > 0); assert.ok(bonusDo(900).xp <= 20);
});
test('pesca e festa tambem empurram o mundo, e toda meta aparece em algum nivel', () => {
  const vila = { n: {} }, vistas = new Set(); for (let n = 1; n < 40; n++) for (const m of metasDe(n, vila, {}, T)) vistas.add(m.id); assert.deepEqual([...vistas].sort(), Object.keys(METAS).sort());
  for (const id of ['pescar', 'brincar']) { const w = mundo('ana', 'bia'); w.metas = [0, 1, 2].map(() => ({ id, n: 0, de: 9, alvo: null, q: {} })); aplicar(w, 'ana', [[id, null, 4]], T); aplicar(w, 'bia', [[id, null, 2]], T); assert.equal(w.metas[0].n, 6); assert.deepEqual(w.metas[0].q, { ana: 4, bia: 2 }); aplicar(w, 'bia', [[id, null, 1e9]], T); assert.equal(w.nivel, 2); }
});
test('chefe vencido em grupo conta uma vez no mundo, mas todo mundo ajuda', () => {
  const w = mundo('ana', 'bia'); w.metas = metasDe(3, w.vila); assert.equal(w.metas[0].id, 'chefe'); aplicar(w, 'ana', [['chefe', 'rei_goblin', 1]], T); aplicar(w, 'bia', [['chefe', 'rei_goblin', 1]], T + 2e4); assert.equal(w.metas[0].n, 1); assert.deepEqual(Object.keys(w.metas[0].q), ['ana', 'bia']); assert.equal(w.chefes.rei_goblin[0], 1); aplicar(w, 'ana', [['chefe', 'rei_goblin', 1]], T + 3e5); assert.equal(w.chefes.rei_goblin[0], 2); aplicar(w, 'ana', [['chefe', 'lobo', 1], ['chefe', 'constructor', 1]], T); assert.deepEqual(Object.keys(w.chefes), ['rei_goblin']);
});
test('lugares da vila: um para cada pessoa; lotado, so cede quem sumiu', () => {
  const w = mundo(...'abcdefgh'); assert.deepEqual(Object.values(w.gente).map((g) => g.lote).sort(), [0, 1, 2, 3, 4, 5, 6, 7]); oi(w, 'i', pessoa('i'), T + 5e3); assert.equal(w.gente.i.lote, -1); for (const k of 'bcdefgh') w.gente[k].em = T + 3 * 864e5; oi(w, 'i', pessoa('i'), T + 3 * 864e5); assert.equal(w.gente.i.lote, 0); assert.equal(w.gente.a.lote, -1); assert.ok(w.gente.a.casa);
});
test('canal cheio manda para o proximo, e quem saiu nao ocupa lugar', () => { const w = mundoNovo(T); for (let i = 0; i < CABEM; i++) oi(w, `p${i}`, pessoa(`p${i}`), T); assert.equal(canalLivre(w, T), 2); oi(w, 'p3', { ...pessoa('p3'), tchau: true }, T); assert.equal(canalLivre(w, T), 1); assert.equal(vivos(w, T).length, CABEM - 1); assert.equal(vivos(w, T + 36e5).length, 0); });
test('o que chega de fora e conferido', () => {
  const w = mundo('ana'); for (const lixo of [null, 5, 'x', [[]], [['matar', 'goblin', -5]], [['matar', 'toString', 5]], [['obra', 'centro', { ouro: -9, madeira: 'x', constructor: 4 }]], [['vila', { n: { centro: 99 } }]], [['cap', 'x']], Array(500).fill(['matar', 'goblin', 1e9])]) aplicar(w, 'ana', lixo, T); assert.ok(w.vila.n.centro <= OBRAS.centro.niveis.length); assert.ok(w.metas.every((m) => m.n <= m.de)); assert.ok(w.gente.ana.pts < 5e4);
  oi(w, 'ana', { nome: '<b>oi</b>'.repeat(9), nivel: 1e9, canal: -4, ap: { x: 1 }, casa: { moveis: 'x' } }, T); assert.ok(!/[<>]/.test(w.gente.ana.nome)); assert.equal(w.gente.ana.nivel, 50); assert.equal(w.gente.ana.c, 1);
  assert.equal(mundoValido({ v: 1, metas: [{ id: 'constructor', de: 1 }], cronica: 4, gente: [] }, T).metas.length, 3); for (const c of w.cronica) assert.ok(frase(c), JSON.stringify(c)); assert.ok(!('vistos' in publico(w)));
});

test('o que a pessoa constroi sozinha soma com o que o mundo andou enquanto isso', () => {
  const w = mundo('ana'), base = { ...vilaValida(null) }; base.n = { ...base.n, centro: 1 }; w.vila = vilaValida(base); const minha = vilaValida(base); doar(minha, 'centro', { ouro: 300, madeira: 14, pedra: 12 }); assert.equal(minha.n.centro, 2); doar(minha, 'centro', { pedra: 5 }); doar(minha, 'muralha', { madeira: 3 });
  aplicar(w, 'ana', [['obra', 'centro', { madeira: 6 }]], T); const l = trazer(memoriaValida({ base }).base, minha); assert.deepEqual(l.find((x) => x[1] === 'centro')[2], { ouro: 300, madeira: 14, pedra: 17 }); aplicar(w, 'ana', l, T); assert.equal(w.vila.n.centro, 2); assert.equal(w.vila.prog.centro.pedra, 5); assert.equal(w.vila.prog.muralha.madeira, 3); assert.deepEqual(trazer(minha, minha), []); assert.deepEqual(trazer(null, minha), []);
});

// ---------------------------------------------------------------- gravacoes que se atropelam
const segredo = 'cd'.repeat(32);
/** Cada servidor tem a propria fila, como duas maquinas da Vercel; os dois leem e gravam no mesmo lugar. */
function doisServidores(espera) { const m = guardaMemoria(), lento = { ler: async (k) => { const x = await m.ler(k); await espera(); return x; }, gravar: async (k, d, q) => { await espera(); return m.gravar(k, d, q); } }; return { m, s: [0, 1].map(() => criarMundo({ guarda: lento, segredo })) }; }
test('duas maquinas gravando juntas: nada some e nada conta duas vezes', async () => {
  let r = 7; const rng = () => (r = (r * 16807) % 2147483647) / 2147483647, { m, s } = doisServidores(() => new Promise((ok) => { setTimeout(ok, rng() * 4); })), gente = ['heroi_a', 'heroi_b', 'heroi_c', 'heroi_d'].map((id) => ({ id, cx: new Caixa(null, () => Math.floor(rng() * 1e12).toString(36).padStart(5, 'x')), fez: 0 })); let perdeu = 0;
  const manda = async (p) => { const q = p.cx.pedido(Date.now()), [http, x] = await s[rng() < 0.5 ? 0 : 1].atender({ op: 'viver', heroi: p.id, oi: pessoa(p.id), ...q }, p.id); assert.equal(http, 200); if (rng() < 0.15) return; perdeu += x.falta.length; p.cx.resposta(q, x, Date.now()); }; // de vez em quando a resposta se perde no caminho
  for (let i = 0; i < 14; i++) await Promise.all(gente.map((p) => { const n = 1 + Math.floor(rng() * 2); p.cx.contar('matar', 'goblin', n); p.fez += n; return manda(p); }));
  for (let i = 0; i < 60 && gente.some((p) => !p.cx.vazia); i++) for (const p of gente) await manda(p); const w = (await m.ler('mundo:guris')).doc;
  assert.ok(perdeu > 0, 'o teste precisa mesmo atropelar'); for (const p of gente) assert.ok(p.cx.vazia); const pts = Object.fromEntries(Object.values(w.gente).map((g) => [g.nome, g.pts])); for (const p of gente) assert.equal(pts[p.id], p.fez, `${p.id}: ${pts[p.id]} de ${p.fez}`);
});
test('o mundo volta da copia se o principal sumir, e o de teste e separado', async () => {
  const m = guardaMemoria(), s = criarMundo({ guarda: m, segredo }); await s.atender({ op: 'viver', heroi: 'heroi_a', oi: pessoa('Ana'), lotes: [{ b: 'abcd1', i: [['vila', { n: { centro: 3 } }]] }] }); await s.atender({ op: 'viver', heroi: 'heroi_a', onde: 'teste', oi: pessoa('Zé') }); assert.equal(m.m.get('mundo:teste').doc.vila.n.centro, 0);
  m.m.delete('mundo:guris'); const [, x] = await criarMundo({ guarda: m, segredo }).atender({ op: 'viver', heroi: 'heroi_b', oi: pessoa('Bia') }); assert.equal(x.mundo.vila.n.centro, 3); assert.equal(Object.keys(x.mundo.gente).length, 2); assert.ok(!JSON.stringify(x).includes('heroi_a'));
  for (const p of [null, {}, { op: 'constructor' }, { op: 'viver' }, { op: 'viver', heroi: '../..' }]) assert.equal((await s.atender(p))[0], 400); const [, v] = await s.atender({ op: 'ver' }); assert.ok(v.resumo.agora.length && v.canal === 1);
});
test('o documento cabe no limite mesmo com muita gente e casa cheia', async () => {
  const { brotliCompressSync } = await import('node:zlib'), { MOVEIS, JARDIM } = await import('../src/dados.js'), w = mundoNovo(T), mv = Object.keys(MOVEIS), jd = Object.keys(JARDIM); for (let i = 0; i < 40; i++) oi(w, `pessoa_${i}`, { ...pessoa(`Pessoa ${i}`, 30), casa: { nivel: 5, moveis: Array.from({ length: 48 }, (_, k) => ({ t: mv[(k * 7 + i) % mv.length], x: Math.sin(k + i) * 4, z: Math.cos(k * i) * 3, r: k })), fora: Array.from({ length: 28 }, (_, k) => ({ t: jd[(k + i) % jd.length], x: Math.sin(k) * 5, z: Math.cos(k * i), r: k })) } }, T);
  for (let i = 0; i < 500; i++) receber(w, `pessoa_${i % 40}`, [{ b: `lote${i}`, i: [['matar', 'goblin', 2]] }], T); assert.equal(conferir(w, ['lote499', 'nao']).falta.length, 1); const t = brotliCompressSync(Buffer.from(JSON.stringify(w))).length * 4 / 3; assert.ok(t < 58000, `ficou com ${Math.round(t)}`); console.log('tamanho com 40 pessoas:', Math.round(t));
});
test('ilha descoberta entra na historia do mundo com o nome de quem achou primeiro', () => {
  const w = mundoNovo(T); oi(w, 'pessoa_1', pessoa('Ana')); oi(w, 'pessoa_2', pessoa('Bia')); receber(w, 'pessoa_1', [{ b: 'lote1', i: [['ilha', 'caveira'], ['ilha', 'constructor'], ['ilha', 5]] }], T); receber(w, 'pessoa_2', [{ b: 'lote2', i: [['ilha', 'caveira']] }], T + 5);
  assert.deepEqual(Object.keys(w.ilhas), ['caveira']); assert.equal(w.ilhas.caveira[0], 'Ana'); assert.equal(w.gente.pessoa_1.pts, w.gente.pessoa_2.pts);
});
