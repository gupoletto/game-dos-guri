import assert from 'node:assert/strict';
import { test } from 'node:test';
import { schnorr } from '@noble/secp256k1';
import { DIVISOES, LUGAR, PONTOS, divisaoDe, fimDaTemporada, lugarDe, ordenar, placarValido, pontosEm, pontuar, premioDaSemana, temporada, vantagens, virarSemana } from '../src/pontos.js';
import { abrirEvento, assinar, assinaturaBoa } from '../src/ranking.js';

const DIA = 864e5, seg = Date.UTC(2026, 11, 21, 3), bom = (m = {}) => ({ v: 1, n: 'Guri', l: 20, c: 'mago', s: temporada(seg + 3 * DIA), p: 5000, a: 1000, t: 9000, h: 7, ap: { cabelo: 'franja', pele: '#ffcc99' }, vi: { arma: 'arco' }, ...m });
test('a semana vira na segunda, meia-noite de Brasilia', () => { assert.equal(new Date(seg).getUTCDay(), 1); assert.equal(temporada(seg), temporada(seg - 1) + 1); assert.equal(temporada(seg + 7 * DIA - 1), temporada(seg)); assert.equal(fimDaTemporada(temporada(seg)), seg + 7 * DIA); });
test('os pontos passam para a semana anterior e zeram', () => {
  const h = {}; pontuar(h, 100, seg); pontuar(h, 50.4, seg + DIA); assert.deepEqual([h.rk.p, h.rk.t], [150, 150]);
  assert.equal(virarSemana(h, seg + 8 * DIA), 150); assert.deepEqual([h.rk.p, h.rk.a, h.rk.t], [0, 150, 150]); assert.equal(virarSemana(h, seg + 8 * DIA), 0);
  pontuar(h, 10, seg + 30 * DIA); assert.deepEqual([h.rk.p, h.rk.a, h.rk.t], [10, 0, 160]); pontuar(h, -5, seg + 30 * DIA); pontuar(h, NaN, seg + 30 * DIA); assert.equal(h.rk.t, 160);
});
test('bater em inimigo fraco quase nao pontua, chefe vale muito', () => { const p = (m) => PONTOS.inimigo({ nivel: 20, heroi: 20, dificuldade: 'normal', ...m }); assert.ok(p({ nivel: 2 }) <= 1); assert.ok(p({ chefe: true }) > 15 * p({})); assert.ok(p({ dificuldade: 'pesadelo' }) > p({})); assert.ok(PONTOS.missao({ tipo: 'principal', nivel: 10 }) > PONTOS.missao({ tipo: 'estranho', nivel: 10 })); });
test('vantagem cresce com a divisao e com o lugar, sem exagero', () => {
  for (const l of [DIVISOES, [...LUGAR].reverse()]) for (let i = 1; i < l.length; i++) for (const [k, v] of Object.entries(l[i - 1].bonus)) assert.ok(l[i].bonus[k] >= v, `${l[i].nome} ${k}`);
  const m = vantagens({ pontos: 1e6, pos: 1, total: 50 }).bonus; assert.ok(m.dano <= 12 && m.vida <= 14 && m.velocidade <= 4 && m.xp <= 30, JSON.stringify(m)); assert.deepEqual(vantagens({}).bonus, {});
  assert.equal(lugarDe(1, 1), null); assert.equal(lugarDe(1, 2).nome, 'Campeão'); assert.equal(lugarDe(6, 6), null); assert.equal(lugarDe(0, 9), null);
  const v = vantagens({ pos: 9, total: 20, antesPos: 1, antesTotal: 5 }); assert.equal(v.lugar.nome, 'Campeão'); assert.ok(v.passada); assert.equal(divisaoDe(399).id, 'madeira'); assert.equal(divisaoDe(400).id, 'bronze'); assert.equal(premioDaSemana(10, 5), null); assert.ok(premioDaSemana(5000, 20).ouro > premioDaSemana(500, 20).ouro);
});
test('placar estranho e recusado e o resto sai limpo', () => {
  const t = seg + 3 * DIA, ok = placarValido(bom(), t); assert.equal(ok.nome, 'Guri'); assert.equal(ok.classe, 'Mago'); assert.equal(ok.ap.cabelo, 'franja'); assert.equal(ok.visual.arma, 'arco');
  for (const m of [{ v: 2 }, { n: '' }, { n: '<>' }, { l: 0 }, { l: 51 }, { l: 1.5 }, { p: -1 }, { p: 1e6, t: 2e6 }, { p: '5000' }, { p: NaN }, { t: 10 }, { s: temporada(t) + 1 }, { s: 0 }, { a: 4e6, t: 5e6 }]) assert.equal(placarValido(bom(m), t), null, JSON.stringify(m));
  for (const x of [null, 5, 'a', []]) assert.equal(placarValido(x, t), null);
  const mau = placarValido(bom({ n: '<img src=x onerror=alert(1)>', c: '__proto__', ap: { cabelo: 'constructor', pele: 'url(x)', extras: ['x', 'pinta', 'pinta'], altura: 99, cores: { peito: ['red'] } }, vi: { arma: 'toString', peito: 5 } }), t); assert.ok(!/[<>=()]/.test(mau.nome)); assert.equal(mau.ap.cabelo, 'curto'); assert.match(mau.ap.pele, /^#\w{6}$/); assert.deepEqual(mau.ap.extras, ['pinta']); assert.equal(mau.ap.altura, 1.14); assert.equal(mau.visual.arma, null); assert.equal(mau.visual.peito, 'tunica');
});
test('ordem do ranking por semana e geral', () => { const s = 50, g = [{ pk: 'a', s, p: 10, a: 90, t: 100 }, { pk: 'b', s, p: 30, a: 0, t: 30 }, { pk: 'c', s: s - 1, p: 70, a: 5, t: 500 }]; assert.deepEqual(ordenar(g, s).map((x) => x.g.pk), ['b', 'a']); assert.deepEqual(ordenar(g, s - 1).map((x) => x.g.pk), ['a', 'c']); assert.deepEqual(ordenar(g).map((x) => x.g.pk), ['c', 'a', 'b']); assert.equal(pontosEm(g[2], s), 0); });
test('ninguem publica no lugar de outra pessoa', async () => {
  const eu = schnorr.keygen().secretKey, outro = schnorr.keygen().secretKey, agora = Date.now(), x = bom({ s: temporada(agora), p: 100, a: 0 }), base = { kind: 30078, tags: [['d', 'game-dos-guri-ranking']], content: JSON.stringify(x) };
  const e = await assinar(eu, base); assert.ok(await assinaturaBoa(e)); assert.equal(abrirEvento(e).p, 100); const f = await assinar(outro, base);
  assert.ok(!(await assinaturaBoa({ ...e, content: JSON.stringify({ ...x, p: 200 }) }))); assert.ok(!(await assinaturaBoa({ ...f, pubkey: e.pubkey }))); assert.ok(!(await assinaturaBoa({ ...e, sig: f.sig }))); assert.ok(!(await assinaturaBoa({ ...e, sig: 'zz' })));
  for (const m of [{ kind: 1 }, { tags: [] }, { content: '{' }, { content: 'x'.repeat(5000) }, { created_at: Math.floor(agora / 1000) + 9999 }, { pubkey: 'a' }, { tags: null }]) assert.equal(abrirEvento({ ...e, ...m }), null, JSON.stringify(m).slice(0, 60)); assert.ok(abrirEvento({ ...e, content: '{"v":0}' }).saiu);
});
