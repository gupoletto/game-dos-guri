// O combate sem tela: combos, golpes de momento, guarda que quebra e sequencia.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ARMAS } from '../src/dados.js';
import { GOLPES, forcaDoGolpe, parteDoGolpe } from '../src/golpes.js';
import { Guarda, JANELA, MOMENTOS, Sequencia, abaloDoGolpe, ajusteDoCombo, bonusSequencia, escolherGolpe, presoNaQuebra } from '../src/combate.js';
import { fichaDuelo } from '../src/duelo.js';
import { calcularFicha, criarItem, novoHeroi } from '../src/regras.js';

test('todo combo usa golpe que existe e nenhuma arma ficou mais forte por acaso', () => {
  for (const [k, a] of Object.entries(ARMAS)) {
    assert.ok(a.combo.length >= 3, `${k} tem combo curto`); for (const n of a.combo) assert.ok(Object.hasOwn(GOLPES, n), `${k}: ${n} nao existe`);
    const q = ajusteDoCombo(a); assert.ok(q > 0.85 && q < 1.1, `${k}: combo muda a forca da arma em ${q.toFixed(2)}`);
  }
});
test('golpe de varias pancadas divide o dano sem criar nem perder', () => {
  for (const [n, g] of Object.entries(GOLPES)) if (g.bate?.length > 1 && g.forca) { const s = g.bate.reduce((x, _, i) => x + parteDoGolpe(g, i + 1), 0); assert.ok(s / g.bate.length > 0.7 && s / g.bate.length < 1.3, `${n}: soma ${s}`); }
  for (const [n, g] of Object.entries(GOLPES)) if (g.bate) for (let t = 0; t <= 1; t += 0.05) { const f = forcaDoGolpe(g, t); assert.ok(f >= 0 && f <= 1, `${n} em ${t}: ${f}`); }
});
test('cada momento chama o golpe certo, e a finalizacao vence as outras', () => {
  const a = ARMAS.espada, q = (e, tonto) => escolherGolpe('espada', a, { t: 10, combo: 0, noAr: false, rolouEm: -9, contraAte: 0, ...e }, tonto).quando;
  assert.equal(q({}), null); assert.equal(q({ rolouEm: 10 - JANELA.rolada / 2 }), 'arranco'); assert.equal(q({ rolouEm: 10 - JANELA.rolada - 0.1 }), null); assert.equal(q({ noAr: true }), 'mergulho'); assert.equal(q({ contraAte: 10.5 }), 'contra'); assert.equal(q({ noAr: true, contraAte: 11 }, true), 'executa');
  for (const k of ['arco', 'besta', 'cajado', 'varinha']) { const r = escolherGolpe(k, ARMAS[k], { t: 10, combo: 0, noAr: false, rolouEm: 9.9, contraAte: 0 }, true); assert.ok(Object.hasOwn(GOLPES, r.nome), k); assert.ok(r.g.flechas || r.g.grande || r.g.bate, k); }
});
test('o ultimo golpe do combo e marcado, e o contador da a volta', () => { const a = ARMAS.espada; const l = Array.from({ length: a.combo.length * 2 }, (_, i) => escolherGolpe('espada', a, { t: 1, combo: i, noAr: false, rolouEm: -9, contraAte: 0 }, false)); assert.deepEqual(l.map((x) => !!x.fim), l.map((_, i) => (i + 1) % a.combo.length === 0)); });
test('guarda: enche com pancada, quebra, da folga e esvazia parada', () => {
  const g = new Guarda(); let n = 0; while (!g.somar(0.2, n * 0.4)) n++; assert.equal(n, 4); assert.ok(g.aberta(n * 0.4 + 1)); assert.ok(!g.aberta(n * 0.4 + JANELA.tonto + 0.1)); assert.equal(g.somar(1, n * 0.4 + 1), false, 'nao quebra de novo enquanto esta tonto'); g.fechar(n * 0.4 + 1); assert.ok(!g.aberta(n * 0.4 + 1.1));
  const p = new Guarda(); p.somar(0.5, 0); assert.ok(p.cair(30) < 0.05);
});
test('bicho comum cai antes, chefe aguenta: a guarda dura de alguns golpes a meio minuto', () => {
  for (const [k, a] of Object.entries(ARMAS)) {
    const conta = (op) => { const g = new Guarda(); let t = 0, n = 0; for (;;) { const c = GOLPES[a.combo[n % a.combo.length]]; t += c.tempo / a.cad; n++; if (g.somar(abaloDoGolpe(c.mult, a.cad, op), t) || n > 400) return [n, t]; } };
    const [, tc] = conta({ chefe: true }), [nn] = conta({}); assert.ok(nn >= 3, `${k}: comum quebra em ${nn} golpes`); assert.ok(tc > 6 && tc < 30, `${k}: chefe quebra em ${tc.toFixed(1)} s`);
  }
  assert.ok(presoNaQuebra(true) * 0.3 < JANELA.tonto + 0.5, 'chefe nao fica preso mais do que fica tonto');
});
test('sequencia sobe, cai pela metade ao apanhar e some parada', () => { const s = new Sequencia(); let p = null; for (let i = 0; i < 12; i++) p = s.bater(i * 0.3) || p; assert.equal(s.n, 12); assert.ok(p, 'passou de posto'); s.apanhar(4); assert.equal(s.n, 6); assert.ok(!s.viva(60)); assert.ok(bonusSequencia(9999) <= 0.12 && bonusSequencia(0) === 0); });
test('o duelo nao enxerga encanto nem momento', () => {
  const f = (enc) => { const h = novoHeroi({ nome: 'A', classe: 'guerreiro', aparencia: {} }); h.equip.arma = criarItem({ nivel: 10, slot: 'arma', base: 'espada', rng: () => 0.5 }); if (enc) h.equip.arma.enc = enc; return JSON.stringify(fichaDuelo(calcularFicha(h), 20)); };
  assert.equal(f(), f(['fogo', 5])); assert.ok(Object.keys(MOMENTOS).length === 4);
});
