import assert from 'node:assert/strict';
import test from 'node:test';
import { criarContas } from '../api/_contas.js';
import { guardaMemoria, guardaNostr } from '../api/_guarda.js';
import { LIMITE, docVazio, juntar, maisAdiantado, resumo } from '../src/juntar.js';
import { novoHeroi } from '../src/regras.js';
import { abrirPonto } from './nostr.mjs';

const SEGREDO = 'ab'.repeat(32), copia = (x) => JSON.parse(JSON.stringify(x));
const heroi = (id, nivel = 1, xp = 0) => ({ ...novoHeroi({ nome: `Guri ${id}`, classe: 'mago', aparencia: {} }), id, nivel, xp, salvo: Date.now() });
/** Um aparelho de mentira: guarda os personagens e a base, como o navegador faz. */
class Aparelho {
  constructor() { this.h = new Map(); this.base = {}; this.apagados = []; }
  pedido() { const locais = {}, herois = []; for (const [id, h] of this.h) { locais[id] = resumo(h); if (this.base[id]?.h !== locais[id]) herois.push(copia(h)); } return { base: copia(this.base), locais, herois, apagados: [...this.apagados] }; }
  recebe(r) { for (const h of r.herois) this.h.set(h.id, copia(h)); for (const id of r.remover) this.h.delete(id); this.base = Object.fromEntries(Object.entries(r.base).filter(([, b]) => b)); this.apagados = []; }
  apaga(id) { this.h.delete(id); this.apagados.push(id); }
}
const troca = (doc, a) => { const x = juntar(doc, a.pedido()); a.recebe(x.resposta); return x.doc; };

test('nivel 5 no celular e 9 no computador: os dois aparecem nos dois', () => {
  const cel = new Aparelho(), pc = new Aparelho(); cel.h.set('a1', heroi('a1', 5)); pc.h.set('b2', heroi('b2', 9)); let d = docVazio();
  d = troca(d, cel); d = troca(d, pc); d = troca(d, cel); for (const x of [cel, pc]) assert.deepEqual([...x.h.values()].map((h) => h.nivel).sort(), [5, 9]);
  cel.h.get('b2').nivel = 10; d = troca(d, cel); d = troca(d, pc); assert.equal(pc.h.get('b2').nivel, 10, 'o que avancou no celular aparece no computador');
  assert.equal(juntar(d, pc.pedido()).mudou, false, 'sem novidade nao grava de novo');
});
test('mandou e fechou o jogo antes da resposta: nao vira conflito', () => {
  const cel = new Aparelho(); let d = docVazio(); cel.h.set('a', heroi('a', 5)); d = troca(d, cel); cel.h.get('a').nivel = 6; const p = cel.pedido(), mandei = { a: [p.locais.a] }; d = juntar(d, p).doc;
  cel.h.get('a').nivel = 7; const x = juntar(d, { ...cel.pedido(), mandei }); assert.equal(x.doc.herois.a.d.nivel, 7); assert.equal(x.doc.guardados.length, 0); assert.equal(x.resposta.avisos.length, 0);
});
test('apagar vale nos dois, mas nao apaga quem avancou em outro lugar', () => {
  const cel = new Aparelho(), pc = new Aparelho(); let d = docVazio(); for (const i of ['a', 'b']) cel.h.set(i, heroi(i, 3)); d = troca(d, cel); d = troca(d, pc);
  cel.apaga('a'); d = troca(d, cel); d = troca(d, pc); assert.equal(pc.h.has('a'), false); pc.h.get('b').nivel = 4; d = troca(d, pc); cel.apaga('b'); d = troca(d, cel); assert.equal(cel.h.get('b')?.nivel, 4);
});
test('o mesmo personagem jogado nos dois sem internet: fica o mais adiantado e o outro e guardado', () => {
  const cel = new Aparelho(), pc = new Aparelho(); let d = docVazio(); cel.h.set('a', heroi('a', 5)); d = troca(d, cel); d = troca(d, pc);
  cel.h.get('a').nivel = 6; pc.h.get('a').nivel = 8; d = troca(d, cel); d = troca(d, pc); d = troca(d, cel); assert.equal(cel.h.get('a').nivel, 8); assert.equal(pc.h.get('a').nivel, 8); assert.deepEqual(d.guardados.map((g) => g.d.nivel), [6]);
});
test('conta que voltou no tempo (ponto da rede atrasado) nao leva embora o progresso', () => {
  const pc = new Aparelho(); let d = docVazio(); pc.h.set('a', heroi('a', 5)); d = troca(d, pc); const velha = copia(d); pc.h.get('a').nivel = 9; d = troca(d, pc);
  let v = troca(velha, pc); assert.equal(pc.h.get('a').nivel, 9); v = troca(v, pc); assert.equal(v.herois.a.d.nivel, 9); v = troca(docVazio(), pc); v = troca(v, pc); assert.equal(v.herois.a.d.nivel, 9, 'conta vazia tambem se refaz do aparelho');
});
test('embaralhando tres aparelhos: nenhum avanco some sem ficar guardado', () => {
  let s = 7; const r = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s % n; };
  for (let k = 0; k < 150; k++) {
    const ap = [new Aparelho(), new Aparelho(), new Aparelho()]; let d = docVazio(), maior = 1; ap[0].h.set('a', heroi('a')); d = troca(d, ap[0]);
    for (let p = 0; p < 24; p++) { const x = ap[r(3)], h = x.h.get('a'); if (r(3) && h) { h.nivel += 1 + r(2); maior = Math.max(maior, h.nivel); } else d = troca(d, x); }
    for (let v = 0; v < 2; v++) for (const x of ap) d = troca(d, x); for (const x of ap) assert.equal(x.h.get('a').nivel, maior, 'todos no mais adiantado'); assert.ok(d.guardados.length <= LIMITE.guardados);
  }
});
test('o resumo ignora a hora e a ordem dos campos; lixo nao entra na conta', () => {
  const h = heroi('a', 3); assert.equal(resumo(h), resumo({ ...h, salvo: 1 })); assert.equal(resumo(h), resumo(Object.fromEntries(Object.entries(h).reverse()))); assert.notEqual(resumo(h), resumo({ ...h, ouro: h.ouro + 1 }));
  assert.ok(maisAdiantado(heroi('a', 3), heroi('a', 2))); for (const x of [null, 5, { id: '../x' }, { ...h, id: '__proto__' }, { ...h, nome: 'x'.repeat(50) }, { ...h, lixo: 'x'.repeat(LIMITE.letras) }]) assert.equal(Object.keys(juntar(docVazio(), { herois: [x] }).doc.herois).length, 0);
});

const pedir = async (c, op, x, ip = '1') => { const [http, r] = await c.atender({ op, ...x }, ip); return { http, ...r }; };
test('criar, entrar, errar a senha, trocar com o codigo de resgate e apagar', async () => {
  const g = guardaMemoria(), c = criarContas({ guarda: g, segredo: SEGREDO }), a = await pedir(c, 'criar', { nome: 'Luisão  Gamer', senha: 'churrasco9' }); assert.equal(a.http, 200); assert.match(a.resgate, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.doesNotMatch(JSON.stringify([...g.m.values()]), new RegExp(`churrasco9|${a.resgate}`), 'senha e codigo nunca ficam guardados'); assert.equal((await pedir(c, 'criar', { nome: 'luisao gamer', senha: 'outra-senha' })).erro, 'existe');
  assert.equal((await pedir(c, 'entrar', { nome: 'LUISAO gamer', senha: 'churrasco8' })).erro, 'errada'); assert.equal((await pedir(c, 'entrar', { nome: 'ninguem', senha: 'churrasco8' })).erro, 'nao'); const b = await pedir(c, 'entrar', { nome: 'luisao gamer', senha: 'churrasco9' }); assert.equal(b.nome, 'Luisão  Gamer');
  const cel = new Aparelho(); cel.h.set('a', heroi('a', 5)); const j = await pedir(c, 'juntar', { passe: a.passe, ...cel.pedido() }); assert.equal(j.http, 200); assert.equal((await pedir(c, 'juntar', { passe: b.passe })).herois[0].nivel, 5);
  const t = await pedir(c, 'senha', { nome: 'luisao gamer', resgate: a.resgate.toLowerCase().replace(/-/g, ' '), nova: 'picanha77' }); assert.equal(t.http, 200); assert.notEqual(t.resgate, a.resgate); assert.equal((await pedir(c, 'juntar', { passe: b.passe })).http, 401, 'passe antigo deixa de valer'); assert.equal((await pedir(c, 'senha', { nome: 'luisao gamer', resgate: a.resgate, nova: 'picanha78' })).erro, 'errada', 'codigo so vale uma vez');
  assert.equal((await pedir(c, 'apagar', { passe: t.passe, senha: 'xxxxxx' })).erro, 'errada'); assert.equal((await pedir(c, 'apagar', { passe: t.passe, senha: 'picanha77' })).http, 200); assert.equal((await pedir(c, 'entrar', { nome: 'luisao gamer', senha: 'picanha77' })).erro, 'nao'); assert.equal((await pedir(c, 'criar', { nome: 'luisao gamer', senha: 'picanha77' })).http, 200);
});
test('passe falso, senha fraca, apelido ruim e insistencia sao recusados', async () => {
  const c = criarContas({ guarda: guardaMemoria(), segredo: SEGREDO }), a = await pedir(c, 'criar', { nome: 'Meira', senha: 'tereré!!' }); const [p, s] = a.passe.split('.'), falso = Buffer.from(JSON.stringify({ n: 'gusta', v: 1, e: 9e15 })).toString('base64url');
  for (const x of ['', 'x', `${falso}.${s}`, `${p}.AAAA`, null]) assert.equal((await pedir(c, 'juntar', { passe: x })).http, 401); for (const n of ['ab', '<b>oi</b>', '../x', 'x'.repeat(30), null]) assert.equal((await pedir(c, 'criar', { nome: n, senha: 'churrasco9' })).erro, 'nome'); for (const x of ['12345', '123456', 'Felpes', null, 'x'.repeat(200)]) assert.equal((await pedir(c, 'criar', { nome: 'Felpes', senha: x })).erro, 'senha');
  let u; for (let i = 0; i < 13; i++) u = await pedir(c, 'entrar', { nome: 'Meira', senha: `errada${i}` }, '9'); assert.equal(u.http, 429); assert.equal((await c.atender({ op: 'constructor' }))[0], 400); assert.equal((await c.atender(null))[0], 400);
});
test('dois aparelhos ao mesmo tempo na mesma conta nao gravam por cima um do outro', async () => {
  const c = criarContas({ guarda: guardaMemoria(), segredo: SEGREDO }), a = await pedir(c, 'criar', { nome: 'Cezinha', senha: 'churrasco9' }), l = Array.from({ length: 6 }, (_, i) => { const x = new Aparelho(); x.h.set(`h${i}`, heroi(`h${i}`, i + 1)); return x; });
  await Promise.all(l.map((x) => pedir(c, 'juntar', { passe: a.passe, ...x.pedido() }))); assert.equal((await pedir(c, 'juntar', { passe: a.passe })).herois.length, 6);
});
test('guarda na rede: cifrado, com ponto morto e ponto atrasado', async () => {
  const p = [8931, 8932, 8933, 8934].map((n) => abrirPonto(n)), pontos = [...[8931, 8932, 8933, 8934].map((n) => `ws://localhost:${n}`), 'ws://localhost:1'], g = guardaNostr({ segredo: SEGREDO, pontos, prazo: 1200 });
  try {
    assert.equal(await g.ler('meira'), null); const x = await g.gravar('meira', { segredinho: 'nivel nove', n: 1 }); assert.ok(x.copias >= 3); await new Promise((r) => { setTimeout(r, 300); });
    const cru = JSON.stringify([...p[0].guardados.values()]); assert.doesNotMatch(cru, /segredinho|nivel nove|meira/); const velho = new Map(p[1].guardados);
    await g.gravar('meira', { n: 2 }, x.quando); await new Promise((r) => { setTimeout(r, 300); }); p[1].guardados.clear(); for (const [k, v] of velho) p[1].guardados.set(k, v); p[2].guardados.clear();
    const outro = guardaNostr({ segredo: SEGREDO, pontos, prazo: 1200 }), y = await outro.ler('meira'); assert.equal(y.doc.n, 2); await new Promise((r) => { setTimeout(r, 200); }); assert.equal(p[2].guardados.size, 1, 'quem perdeu recebe a copia de novo');
    const alheio = guardaNostr({ segredo: 'cd'.repeat(32), pontos, prazo: 1200 }); assert.equal(await alheio.ler('meira'), null, 'outra chave nao le nada'); await assert.rejects(g.gravar('meira', { t: Array.from({ length: 9000 }, (_, i) => resumo({ i })) }), /cheia/);
    const morto = guardaNostr({ segredo: SEGREDO, pontos: ['ws://localhost:1', 'ws://localhost:2', 'ws://localhost:3'], prazo: 500 }); await assert.rejects(morto.ler('meira')); const [http, r] = await criarContas({ guarda: morto, segredo: SEGREDO }).atender({ op: 'criar', nome: 'Gusta', senha: 'churrasco9' }); assert.equal(http, 503); assert.equal(r.erro, 'fora', 'sem rede nunca diz que a conta nao existe');
  } finally { for (const x of p) x.fechar(); }
});
