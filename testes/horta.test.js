// A horta: tempo, agua, colheita, dinheiro, pedidos, receitas e o que chega de fora.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CULTURAS, GIGANTE, LEIRAS, LEIRAS_FORA, ORDEM, REGAS, colher, cresceu, desmanchar, diaDe, doDia, ehGigante, entregar, estagio, falta, hortaNova, hortaValida, madura, maxLeiras, pedidosDe, plantaValida, plantar, precoDaSemente, quantoRende, regar, seca, tempoDe, valeCada, vender } from '../src/horta.js';
import { ORDEM_RECEITAS, PEIXES, RECEITAS, chaveDa, cozinhar, sabe } from '../src/pesca.js';
import { INIMIGOS, JARDIM, MATERIAIS } from '../src/dados.js';
import { NIVEIS_CASA, casaValida } from '../src/casas.js';
import { calcularFicha, novoHeroi } from '../src/regras.js';

const T0 = 1.8e9, heroi = (nivel = 30) => { const h = novoHeroi({ nome: 'T', classe: 'guerreiro', aparencia: {} }); h.nivel = nivel; h.ouro = 1e5; return h; };
test('heroi novo comeca com a horta vazia', () => { assert.deepEqual(heroi().horta, hortaNova()); assert.ok(JARDIM.leira && MATERIAIS && INIMIGOS); });
test('cultura: libera em ordem, sempre paga a semente e quanto mais rapida mais rende por hora', () => {
  let porHora = 1e9, nivel = 0, tempo = 0; for (const id of ORDEM) {
    const c = CULTURAS[id]; assert.ok(!PEIXES[id] && !MATERIAIS[id], `${id}: nome repetido`); assert.ok(c.nivel >= nivel && c.nivel <= 25 && c.tempo > tempo, id); nivel = c.nivel; tempo = c.tempo;
    for (const n of [1, 20, 50]) assert.ok(c.rende[0] * valeCada(id, n) >= precoDaSemente(id, n) * 0.97, `${id} da prejuizo no nivel ${n}`); const lucro = (((c.rende[0] + c.rende[1]) / 2) * c.vale - c.preco) / (c.tempo / 3600); assert.ok(lucro > 9 && lucro < 110 && lucro <= porHora * 1.05, `${id}: ${lucro.toFixed(0)} por hora`); porHora = lucro;
  }
});
test('agua: tres vezes, cada uma na hora certa, e adianta quase metade', () => {
  const h = heroi(), l = { t: 'leira' }; assert.equal(plantar(h, l, 'cenoura', T0), null); assert.equal(plantar(h, l, 'milho', T0), 'Ainda não dá para plantar isso'); assert.ok(seca(l.p, T0)); let t = T0, regas = 0, antes = 0;
  for (; !madura(l.p, t); t += 5) { const k = cresceu(l.p, t); assert.ok(k >= antes - 0.004, 'nunca volta para tras'); antes = k; if (regar(l, t)) { regas++; assert.ok(!seca(l.p, t), 'regou, molhou'); assert.ok(Math.abs(cresceu(l.p, t) - k) < 0.02, 'regar nao da pulo'); antes = cresceu(l.p, t); } }
  assert.equal(regas, REGAS); const levou = (t - T0) / CULTURAS.cenoura.tempo; assert.ok(levou > 0.55 && levou < 0.8, levou); const seco = { t: 'leira', p: ['cenoura', T0, 0] }; assert.ok(!madura(seco.p, T0 + CULTURAS.cenoura.tempo - 2) && madura(seco.p, T0 + CULTURAS.cenoura.tempo + 2), 'sem regar tambem cresce'); assert.equal(falta(seco.p, T0 + 1e6), 0); assert.ok(!regar(seco, T0 + 1e6), 'madura nao pede agua');
  assert.deepEqual([0, 0.3, 0.7, 1].map((k) => estagio(['milho', T0, 0], T0 + k * CULTURAS.milho.tempo + 1)), [0, 1, 2, 3]); assert.equal(tempoDe(['milho', T0, 3]), CULTURAS.milho.tempo * 0.55);
});
test('colheita: rende o que promete, igual em todo aparelho, e a gigante e rara', () => {
  let gig = 0; const N = 6000; for (let i = 0; i < N; i++) { const id = ORDEM[i % 10], p = [id, T0 + i * 7, i % 3 ? 3 : 1], n = quantoRende(p), [a, b] = CULTURAS[id].rende; assert.equal(n, quantoRende([...p])); if (ehGigante(p)) { gig++; assert.equal(n % GIGANTE, 0); assert.equal(p[2], 3); } else assert.ok(n >= a + (p[2] === 3) && n <= b + (p[2] === 3)); assert.ok(quantoRende(p, true) > n); } assert.ok(gig > N * 0.03 && gig < N * 0.065, gig);
  const h = heroi(), l = { t: 'leira', p: ['tomate', T0, 0] }; assert.equal(colher(h, l, T0 + 60), null); const c = colher(h, l, T0 + 1e5); assert.ok(c.nova && c.n >= 3 && !l.p); assert.equal(h.horta.cel.tomate, c.n); assert.equal(h.horta.livro.tomate, c.n); const o = h.ouro; assert.ok(vender(h, 'tomate', 999) > 0 && h.ouro > o && !h.horta.cel.tomate); assert.equal(vender(h, 'tomate', 1), 0); assert.equal(vender(h, '__proto__', 1), 0); assert.equal(vender(h, 'milho', -5), 0);
});
test('tirar o canteiro do lugar nao perde nada', () => { const h = heroi(), o = h.ouro, l = { t: 'leira' }; plantar(h, l, 'melancia', T0); assert.ok(h.ouro < o); desmanchar(h, l, T0 + 100); assert.equal(h.ouro, o); assert.ok(!l.p); plantar(h, l, 'melancia', T0); assert.ok(desmanchar(h, l, T0 + 1e6).n > 0); assert.ok(h.horta.cel.melancia > 0); assert.equal(desmanchar(h, l, T0), null); });
test('pedidos: tres por dia, iguais o dia inteiro, possiveis e valem mais que vender', () => {
  for (const nivel of [1, 4, 12, 30, 50]) for (let d = 20000; d < 20060; d++) { const l = pedidosDe(d, nivel); assert.deepEqual(l, pedidosDe(d, nivel)); assert.equal(l.length, 3); assert.equal(new Set(l.map((q) => q.quem)).size, 3); for (const q of l) { assert.ok(CULTURAS[q.id].nivel <= nivel && q.n >= 1 && q.n <= 16, `${q.id} ${q.n}`); assert.ok(q.ouro > q.n * valeCada(q.id, nivel) * 1.8 && q.xp > 0); } }
  const h = heroi(12), t = 1.8e9, [q] = doDia(h, t); assert.equal(entregar(h, 0, t), null); h.horta.cel[q.id] = q.n + 1; assert.ok(entregar(h, 0, t)); assert.equal(h.horta.cel[q.id], 1); assert.equal(entregar(h, 0, t), null, 'uma vez so'); h.nivel = 40; assert.equal(doDia(h, t)[0].id, q.id, 'subir de nivel nao troca o pedido'); assert.ok(!doDia(h, t + 86400)[0].feito); assert.equal(entregar(h, 9, t), null); assert.notEqual(diaDe(1.8e9), diaDe(1.8e9 + 86400));
});
test('receitas da roca: abrem com a colheita, gastam o celeiro e fazem efeito', () => {
  const l = ORDEM_RECEITAS.filter((id) => CULTURAS[chaveDa(id)]); assert.equal(l.length, 7); for (const id of l) {
    const h = heroi(), r = RECEITAS[id]; assert.ok(!sabe(h, id) && !cozinhar(h, id)); for (const [k, n] of Object.entries(r.pede)) { assert.ok(CULTURAS[k] || MATERIAIS[k], k); if (CULTURAS[k]) { h.horta.cel[k] = n; h.horta.livro[k] = n; } else h.materiais[k] = n; } assert.ok(sabe(h, id) && cozinhar(h, id), id); for (const k of Object.keys(r.pede)) assert.ok(!(h.horta.cel[k] || h.materiais[k]), `${id} gastou ${k}`); assert.equal(h.pesca.pratos[id], 1);
    for (const [k, v] of Object.entries(r.bonus)) assert.notDeepEqual(calcularFicha(h, [{ bonus: { [k]: v } }]), calcularFicha(h, []), `${id}: ${k} nao faz nada`);
    const soma = Object.entries(r.bonus).reduce((s, [k, v]) => s + v / ({ frio: 6, fogo: 6, ouro: 3, sorte: 3, xp: 1.4, mana: 2, regenMana: 0.4, danoCritico: 2, regen: 0.25, critico: 0.6, velocidade: 0.7, defesa: 1.2, vida: 1.1 }[k] || 1), 0); assert.ok(soma >= 4 && soma <= 15.5, `${id} vale ${soma.toFixed(1)}`);
  }
});
test('o que vem de fora: so canteiro de verdade, no limite da casa', () => {
  for (const p of [null, 3, ['nada', T0, 0], ['__proto__', T0, 0], ['milho', NaN, 0], ['milho', -3, 0], ['milho', 1e15, 0], [{}, 1, 1]]) assert.equal(plantaValida(p), null); assert.deepEqual(plantaValida(['milho', T0 + 0.7, 99]), ['milho', T0, 3]);
  assert.equal(LEIRAS.length, NIVEIS_CASA.length); assert.equal(maxLeiras(1), 2); assert.equal(maxLeiras(9), 6); assert.equal(maxLeiras(3, true), LEIRAS_FORA[2]); const leira = { t: 'leira', x: 5, z: 2, r: 0, p: ['milho', T0, 1], mal: 1 }, c = casaValida({ nivel: 1, fora: [leira, { ...leira, p: 'x' }, leira, leira, { t: 'gnomo', x: 1, z: 4, p: ['milho', T0, 1] }] }); assert.deepEqual(c.fora[0], { t: 'leira', x: 5, z: 2, r: 0, p: ['milho', T0, 1] }); assert.ok(!c.fora[1].p); assert.deepEqual(c.fora.map((f) => f.t), ['leira', 'leira', 'gnomo']); assert.ok(!c.fora[2].p);
  const v = hortaValida({ cel: { milho: 1e9, nada: 3, tomate: -4 }, livro: { milho: 2, __proto__: { x: 1 } }, gig: 'x', ajuda: 3.7, feitos: 1e9, ped: { d: 20000, f: [1, 0, 'sim'], n: 99 } }); assert.deepEqual(v, { cel: { milho: 999 }, livro: { milho: 999 }, gig: 0, ajuda: 3, feitos: 99999, ped: { d: 20000, f: [1, 0, 1], n: 50 } }); for (const x of [null, 3, 'x', []]) assert.deepEqual(hortaValida(x), hortaNova()); assert.deepEqual(hortaValida(v), v);
});
