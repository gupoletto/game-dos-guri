// Magia: o desenho e reconhecido mesmo torto, tremido, ao contrario e em qualquer tamanho.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PEDRAS } from '../src/historia/lugares.js';
import { GRAU_MAX, MAGIAS, ORDEM, forcaMagia, grauDe, magiasValidas, proximoGrau, recargaMagia, sabe } from '../src/magias.js';
import { RUNAS, reconhecer, repartir } from '../src/runas.js';
import { AGUA, altura, mover } from '../src/terreno.js';
import { semente } from '../src/regras.js';

/** Imita uma pessoa: tamanho, lugar, inclinacao, achatado, tremor, canto arredondado, sobra e falta no fim. */
export function rabisco(id, r, forca = 1) {
  const n = 18 + Math.floor(r() * 50), t = 60 + r() * 300, g = (r() - 0.5) * 0.5 * forca, ex = 1 + (r() - 0.5) * 0.45 * forca, tre = 0.022 * forca, corta = r() * 0.07 * forca; let p = repartir(RUNAS[id], 90); p = p.slice(Math.floor(corta * 90)); if (r() < 0.5) p = p.reverse();
  const fecha = ['luz', 'fogo', 'vazio', 'estrela'].includes(id); if (fecha && r() < 0.6) { const k = Math.floor(r() * p.length); p = [...p.slice(k), ...p.slice(0, k)]; }
  for (let v = 0; v < 2; v++) p = p.map((q, i) => (i && i < p.length - 1 ? [(p[i - 1][0] + q[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + q[1] * 2 + p[i + 1][1]) / 4] : q)); // canto arredondado
  const ox = r() * 6, oy = r() * 6; return repartir(p, n).map(([x, y], i) => { x = (x - 0.5) * ex + Math.sin(i * 0.35 + ox) * tre * 1.6 + (r() - 0.5) * tre; y = y - 0.5 + Math.sin(i * 0.31 + oy) * tre * 1.6 + (r() - 0.5) * tre; return [300 + (x * Math.cos(g) - y * Math.sin(g)) * t, 200 + (x * Math.sin(g) + y * Math.cos(g)) * t]; });
}
test('reconhece as nove runas feitas por mao tremida', () => {
  const r = semente(7), erra = {}; let certo = 0, total = 0; for (const id in RUNAS) for (let i = 0; i < 160; i++) { const x = reconhecer(rabisco(id, r)); total++; if (x.id === id) certo++; else erra[`${id}>${x.id}`] = (erra[`${id}>${x.id}`] || 0) + 1; }
  assert.ok(certo / total > 0.97, `${((certo / total) * 100).toFixed(1)}% ${JSON.stringify(erra)}`);
});
test('desenho caprichado tira nota alta; rabisco qualquer nao vira magia', () => {
  for (const id in RUNAS) assert.ok(reconhecer(RUNAS[id].map(([x, y]) => [x * 200, y * 200])).nota > 0.95, id); const r = semente(3), m = (f) => { let s = 0; for (const id in RUNAS) for (let i = 0; i < 30; i++) s += reconhecer(rabisco(id, r, f)).nota; return s / 270; }; const bom = m(0.35), ruim = m(1.3); assert.ok(bom > 0.72 && bom - ruim > 0.2, `${bom} ${ruim}`);
  assert.equal(reconhecer([[0, 0], [1, 1]]).id, null); assert.equal(reconhecer([]).id, null); assert.equal(reconhecer(Array.from({ length: 30 }, (_, i) => [i * 5, i * 0.2])).id, null, 'linha reta'); let vira = 0; for (let k = 0; k < 200; k++) { let x = 0, y = 0; vira += reconhecer(Array.from({ length: 40 }, () => [(x += (r() - 0.5) * 60), (y += (r() - 0.5) * 60)])).id ? 1 : 0; } assert.ok(vira < 90, `rabisco virou magia ${vira} de 200`);
});

test('cada magia tem runa, pedra alcancavel e numeros de pe', () => {
  assert.deepEqual([...ORDEM].sort(), Object.keys(RUNAS).sort()); assert.deepEqual(Object.keys(PEDRAS).sort(), Object.keys(MAGIAS).sort()); let antes = 0;
  for (const id of ORDEM) { const M = MAGIAS[id], p = PEDRAS[id]; assert.ok(M.nivel >= antes && M.nivel <= 30 && M.mana > 0 && M.recarga >= 6 && M.nome && M.runa && M.desc, id); antes = M.nivel; assert.ok(M.mana <= novaMana(M.nivel) * 0.75, `${id}: pede mana demais para o nivel ${M.nivel}`); assert.ok(altura(p.x, p.z) > AGUA + 0.3, id); const frente = { x: p.x + Math.sin(p.r) * 2, z: p.z + Math.cos(p.r) * 2 }, q = { ...frente }; mover(q, frente.x, frente.z, 0.35); assert.ok(Math.hypot(q.x - frente.x, q.z - frente.z) < 0.6, `${id}: a frente da pedra esta tampada`); }
  for (const a of Object.values(PEDRAS)) for (const b of Object.values(PEDRAS)) assert.ok(a === b || Math.hypot(a.x - b.x, a.z - b.z) > 60);
});
const novaMana = (n) => 40 + 3 * n;
test('usar sobe o grau, e o capricho ajuda sem virar obrigacao', () => {
  const h = { magias: { raio: 0 } }; assert.equal(grauDe(h, 'raio'), 1); assert.equal(grauDe(h, 'luz'), 0); assert.ok(!sabe(h, 'luz')); let g = 1; for (let i = 1; i <= 400; i++) { h.magias.raio = i; const n = grauDe(h, 'raio'); assert.ok(n >= g); g = n; } assert.equal(g, GRAU_MAX); assert.equal(proximoGrau(h, 'raio'), null);
  for (let i = 1; i <= GRAU_MAX; i++) { assert.equal(forcaMagia(i, null), forcaMagia(i, 0)); assert.ok(forcaMagia(i, 1) <= forcaMagia(i, null) * 1.25 + 1e-9 && forcaMagia(i, 1) > forcaMagia(i, null)); if (i > 1) { assert.ok(forcaMagia(i, 0) > forcaMagia(i - 1, 0)); assert.ok(recargaMagia('raio', i) <= recargaMagia('raio', i - 1)); } }
});
test('progresso estragado nao entra', () => {
  assert.deepEqual(magiasValidas(null), {}); assert.deepEqual(magiasValidas({ raio: 5, luz: '7', inventada: 3, gelo: -4, fogo: NaN, constructor: 9 }).raio, 5); const v = magiasValidas({ inventada: 3, constructor: 9, gelo: -4, agua: 1e12, vento: 2.7 }); assert.ok(!('inventada' in v) && !Object.hasOwn(v, 'constructor')); for (const n of Object.values(v)) assert.ok(Number.isInteger(n) && n >= 0 && n <= 99999);
});
