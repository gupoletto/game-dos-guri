// Elementos nas armas: numeros, precos e o que chega de fora.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DOM, jeitoComArma, precoDoJeito } from '../src/afinidade.js';
import { CLASSES, MATERIAIS } from '../src/dados.js';
import { ENCANTOS, EXTRA, MARCA, MISTURAS, NIVEL_ENC, ORDEM_ENC, PEDE, acordada, aoAcertar, custoEncanto, custoMudanca, custoTroca, encDe, encValido, estouroDe, extraDe, grauQueVale, marcaDe, marcar, materiaisValidos, misturaDe, morteDe, resumo } from '../src/encantos.js';
import { criarItem, itemValido, reforjar, semente } from '../src/regras.js';

const golpes = 4000, media = (el, n, jeito = 1) => {   // dano a mais por golpe, em 4 golpes por 1.6 s, com 1.6 inimigos por perto
  const rnd = semente(7), st = {}; let t = 0, soma = 0, ate = 0, dps = 0;
  for (let i = 0; i < golpes; i++) { t += 0.42; const r = aoAcertar(el, n, st, { t, rnd, dano: 1, jeito, forca: 1 }); soma += extraDe(el, n, jeito); if (r.efeito.dps && (t > ate || r.efeito.dps >= dps)) dps = r.efeito.dps; if (r.efeito.dps) ate = t + 4; if (t < ate) soma += dps * 0.42; if (r.salta) soma += r.saltaMult * 0.6 * Math.min(1, r.salta); if (r.ceifa) soma += r.ceifa; if (r.laminas) soma += 0.36; if (i % 4 === 3) { const b = estouroDe(el, n, jeito); if (b) soma += b.mult * 0.5; } }
  return soma / golpes;
};
test('cada grau e mais forte que o anterior, e nenhum elemento passa da conta', () => {
  const p = ORDEM_ENC.map((el) => [1, 2, 3, 4, 5].map((n) => media(el, n))); p.forEach((l, i) => { for (let k = 1; k < 5; k++) assert.ok(l[k] > l[k - 1], `${ORDEM_ENC[i]} grau ${k + 1}`); assert.ok(l[0] > 0.03 && l[0] < 0.2, `${ORDEM_ENC[i]} grau 1: ${l[0].toFixed(2)}`); assert.ok(l[4] > 0.2 && l[4] < 0.6, `${ORDEM_ENC[i]} grau 5: ${l[4].toFixed(2)}`); });
});
test('os que ferem menos compensam: gelo e terra seguram, luz cura', () => { const tot = (el) => { const st = {}, rnd = semente(3); let a = 0, c = 0; for (let i = 0; i < 2000; i++) { const r = aoAcertar(el, 5, st, { t: i * 0.42, rnd }); a += r.efeito.atordoa || 0; c += r.cura || 0; } return [a / (2000 * 0.42), c / 2000]; }; for (const el of ['gelo', 'terra']) { const [a] = tot(el); assert.ok(a > 0.1 && a < 0.6, `${el} segura ${a.toFixed(2)} do tempo`); } assert.ok(tot('luz')[1] > 0.2); });
test('todo elemento tem tudo, e os materiais existem', () => {
  assert.ok(materiaisValidos()); assert.equal(PEDE.length, NIVEL_ENC); assert.equal(EXTRA.length, NIVEL_ENC + 1);
  for (const el of ORDEM_ENC) { const E = ENCANTOS[el]; for (const k of ['nome', 'cor', 'claro', 'escuro', 'elem', 'icone', 'som', 'faz', 'fim', 'morte']) assert.ok(E[k], `${el}.${k}`); assert.equal(estouroDe(el, 2), null); assert.ok(estouroDe(el, 3)); assert.equal(morteDe(el, 4), null); assert.ok(morteDe(el, 5)); for (let n = 1; n <= 5; n++) assert.ok(resumo(el, n).every((t) => !/undefined|NaN/.test(t)), `${el} ${n}`); }
});
test('preco sobe com o grau, trocar custa menos, e quem tem jeito paga menos', () => {
  for (const el of ORDEM_ENC) for (let n = 1; n <= 5; n++) { const c = custoEncanto(el, n), t = custoTroca(el, n), d = custoEncanto(el, n, 0.75); for (const [k, v] of Object.entries(c)) { assert.ok(Number.isInteger(v) && v > 0, `${el} ${n} ${k}`); assert.ok(k === 'ouro' || MATERIAIS[k], k); assert.ok(t[k] <= v && d[k] <= v); } if (n > 1) assert.ok(c.ouro > custoEncanto(el, n - 1).ouro); assert.ok(custoMudanca(n).ouro > 0); }
});
test('o que vem de fora e conferido', () => {
  assert.deepEqual(encValido(['fogo', 3]), ['fogo', 3]); for (const x of [null, 'fogo', ['fogo', 9], ['fogo', 0], ['nada', 1], ['constructor', 1], [['fogo'], 1], ['fogo', NaN], { 0: 'fogo', 1: 2 }]) assert.equal(encValido(x), null);
  const i = criarItem({ nivel: 20, raridade: 2, slot: 'arma', base: 'arco' }); i.enc = ['raio', 4]; assert.deepEqual(itemValido(JSON.parse(JSON.stringify(i))).enc, ['raio', 4]); i.enc = ['raio', 99]; assert.equal(itemValido(i).enc, undefined); const p = criarItem({ nivel: 20, slot: 'peito' }); p.enc = ['fogo', 2]; assert.equal(itemValido(p).enc, undefined); assert.equal(encDe({ enc: ['toString', 1] }), null);
});
test('reforjar nao apaga o elemento, e arma boa pode cair acordada', () => {
  const i = criarItem({ nivel: 20, raridade: 2, slot: 'arma', base: 'espada' }); i.enc = ['gelo', 3]; Object.assign(i, reforjar(i)); assert.deepEqual(i.enc, ['gelo', 3]);
  let q = 0; for (let k = 0; k < 400; k++) { const x = acordada(criarItem({ nivel: 30, raridade: 4, slot: 'arma' })); if (x.enc) { q++; assert.ok(encValido(x.enc)); } } assert.ok(q > 200 && q < 350, q); assert.equal(acordada(criarItem({ nivel: 30, raridade: 1, slot: 'arma' }), () => 0).enc, undefined); assert.equal(acordada(criarItem({ nivel: 1, raridade: 4, slot: 'arma' }), () => 0).enc, undefined);
});
test('arma forte demais para o nivel so acorda ate onde da', () => { assert.equal(grauQueVale(5, 4), 0); assert.equal(grauQueVale(5, 9), 2); assert.equal(grauQueVale(3, 50), 3); assert.equal(grauQueVale(5, 50), 5); });
test('mistura: precisa de dois elementos diferentes, e cada par conhecido funciona nos dois sentidos', () => {
  for (const k of Object.keys(MISTURAS)) { const [a, b] = k.split('+'); assert.ok(ENCANTOS[a] && ENCANTOS[b], k); assert.equal(misturaDe(a, b), misturaDe(b, a)); const m = {}; assert.ok(!marcar(m, a, 1)); assert.ok(marcar(m, b, 1.5), k); assert.ok(!marcar({}, a, 1)); }
  const m = {}; marcar(m, 'fogo', 0); assert.ok(!marcar(m, 'fogo', 1)); assert.ok(!marcar(m, 'gelo', 99), 'a marca vence'); for (const e of [undefined, 'corte', 'nada']) assert.ok(!marcaDe(e)); assert.ok(MARCA);
});
test('toda classe combina com dois ou tres elementos, e isso ajuda pouco', () => { for (const c of Object.keys(CLASSES)) { const l = DOM[c]?.armas; assert.ok(l?.length >= 2 && l.length <= 3 && l.every((e) => ENCANTOS[e]), c); assert.ok(jeitoComArma({ classe: c }, l[0]) > 1 && precoDoJeito({ classe: c }, l[0]) < 1); } assert.equal(jeitoComArma({ classe: 'propria', classePropria: { attr: 'inteligencia' } }, 'gelo') > 1, true); for (const el of ORDEM_ENC) assert.ok(media(el, 5, 1.2) / media(el, 5) < 1.3, el); });
