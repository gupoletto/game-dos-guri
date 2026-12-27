// O mar pelas regras: barcos, nado, ilhas, mapa e o que chega de outros jogadores.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LADO, MARCAS, N, atlasNovo, atlasValido, explorado, marcasNovas, revelar, visto } from '../src/atlas.js';
import { BARCOS, OBRAS_BARCO, PINTURAS, TOPO_OBRA, barcoDaRede, barcoNovo, barcoParaRede, barcoValido, cargaBoiando, comprarBarco, fichaBarco, folegoNoMar, juntarBarco, melhorarBarco, navegar } from '../src/barcos.js';
import { INIMIGOS, MATERIAIS } from '../src/dados.js';
import { BOIANDO, GARRAFAS, ILHAS, MAR, PEDRAS_MAR, PORTO, RONDAS } from '../src/ilhas.js';
import { novoHeroi, semente } from '../src/regras.js';
import { ACAMPAMENTOS, AGUA, BAUS, PORTAIS, altura, mover, navega, piso, prepararIlha, profundidade } from '../src/terreno.js';

const heroi = (nivel = 1) => Object.assign(novoHeroi({ nome: 'Teste', classe: 'guerreiro', aparencia: { visual: {} } }), { nivel });
const rico = (h) => { h.ouro = 1e6; for (const k in MATERIAIS) h.materiais[k] = 999; return h; };

test('da canoa ao navio: cada casco e melhor que o anterior, so sai com nivel e material, e cobra certo', () => {
  for (let i = 1; i < BARCOS.length; i++) { const a = BARCOS[i - 1], b = BARCOS[i]; assert.ok(b.vel > a.vel && b.vida > a.vida && b.nivel > a.nivel && b.lugares.length > a.lugares.length, b.id); assert.ok(b.dano * b.bocas.length / b.cad > a.dano * a.bocas.length / a.cad, `${b.id}: tiro mais fraco`); assert.ok(b.vira < a.vira && b.calado > a.calado, `${b.id}: casco grande devia ser mais pesado`); for (const k in b.custo) assert.ok(k === 'ouro' || MATERIAIS[k], `${b.id} ${k}`); }
  const h = rico(heroi(50)); assert.match(comprarBarco(h), /Dona Marola/); h.barco.tem = h.barco.usa = 1; h.nivel = 7; assert.match(comprarBarco(h), /nível 8/); h.nivel = 50; h.materiais.linho = 0; assert.match(comprarBarco(h), /pano de vela/i); h.materiais.linho = 999;
  const ouro = h.ouro; assert.equal(comprarBarco(h), ''); assert.equal(h.ouro, ouro - BARCOS[1].custo.ouro); assert.equal(h.materiais.linho, 999 - BARCOS[1].custo.linho); assert.deepEqual([h.barco.tem, h.barco.usa], [2, 2]);
  assert.equal(comprarBarco(h), ''); assert.match(comprarBarco(h, false), /Navio Sem Mar/i); assert.equal(h.barco.tem, 3); assert.equal(comprarBarco(h, true), ''); assert.match(comprarBarco(h, true), /maior/); for (const v of Object.values(h.materiais)) assert.ok(v >= 0);
  for (const k in OBRAS_BARCO) { let n = 0; while (!melhorarBarco(h, k) && n < 20) n++; assert.equal(n, TOPO_OBRA, k); } assert.match(melhorarBarco(h, 'casco'), /máximo/); assert.match(melhorarBarco(h, 'constructor') || 'x', /./);
  const f0 = fichaBarco(BARCOS[3]), f1 = fichaBarco(BARCOS[3], h.barco); assert.ok(f1.vel > f0.vel && f1.vida > f0.vida * 1.5 && f1.dano > f0.dano * 1.5 && f1.cad < f0.cad);
});
test('barco estragado no arquivo ou vindo da rede vira um barco possivel', () => {
  for (const x of [null, 3, 'a', [], { tem: 99, usa: -4, casco: 1e9, cores: 'x', nome: { a: 1 } }, { tem: '3', usa: 7, velas: NaN, cores: [1e9, -2, null], nome: '<img src=x onerror=alert(1)>' }]) { const b = barcoValido(x); assert.ok(b.tem >= 0 && b.tem <= 4 && b.usa <= b.tem, JSON.stringify(x)); for (const k in OBRAS_BARCO) assert.ok(b[k] >= 0 && b[k] <= TOPO_OBRA); Object.values(PINTURAS).forEach((l, i) => assert.ok(l[b.cores[i]])); assert.ok(!/[<>"'&]/.test(b.nome) && b.nome.length <= 18); }
  const h = heroi(); h.barco = barcoValido({ tem: 3, usa: 2, cores: [1, 2, 3], nome: 'Teimoso' }); const r = barcoDaRede(JSON.parse(JSON.stringify(barcoParaRede(h)))); assert.deepEqual([r.d.id, r.cores], ['jangada', [1, 2, 3]]); for (const x of [null, 9, 'x', { cores: {} }, [1, 2]]) assert.doesNotThrow(() => barcoDaRede(x));
  const j = juntarBarco({ tem: 2, usa: 2, casco: 1, nome: 'A' }, { tem: 3, usa: 3, velas: 2, nome: 'B' }); assert.deepEqual([j.tem, j.casco, j.velas, j.nome], [3, 1, 2, 'A']);
});
test('o barco anda para onde a alavanca aponta, para na areia e nao atravessa pedra', () => {
  for (const d of BARCOS) {
    const f = fichaBarco(d), n = { x: -470, z: 20, r: 0, vel: 0, giro: 0 }; for (let i = 0; i < 200; i++) navegar(n, d, f, -1, 0, 0.05); assert.ok(n.x < -500 && Math.abs(n.vel - f.vel) < f.vel * 0.15, `${d.id}: ${n.x.toFixed(0)} a ${n.vel.toFixed(1)}`); for (let i = 0; i < 120; i++) navegar(n, d, f, 0, 0, 0.05); assert.ok(n.vel < f.vel * 0.05, `${d.id} nao para`);
    const t = { x: -440, z: -60, r: Math.PI / 2, vel: 0, giro: 0 }; for (let i = 0; i < 900; i++) { navegar(t, d, f, 1, 0, 0.05); assert.ok(profundidade(t.x, t.z) > 0, `${d.id} subiu na areia`); } assert.ok(t.x > -440 && t.x < -370, `${d.id} parou em ${t.x.toFixed(0)}`);
    const p = PEDRAS_MAR.find((q) => q.raio * q.esc > 2 && [0, 12, 24].every((k) => navega(q.x - 14 - k, q.z, 0, d.calado, d.comp, d.larg))), q = { x: p.x - 24, z: p.z, r: Math.PI / 2, vel: 0, giro: 0 }; for (let i = 0; i < 300; i++) { navegar(q, d, f, 1, 0, 0.05); assert.ok(Math.hypot(q.x - p.x, q.z - p.z) > p.raio * p.esc * 0.8, `${d.id} entrou na pedra`); }
  }
});
test('todo barco chega em toda ilha: tem agua para encostar e portal no seco', () => {
  for (const i of ILHAS) { prepararIlha(i); assert.ok(altura(i.px, i.pz) > AGUA + 0.2, `${i.id}: portal molhado`); const ruins = [];
    for (const d of BARCOS) { let ok = 0; for (let a = 0; a < 6.28; a += 0.13) for (let r = i.raio * 1.6; r > i.raio * 0.7; r -= 1.5) { const x = i.x + Math.cos(a) * r, z = i.z + Math.sin(a) * r; if (navega(x, z, a, d.calado, d.comp, d.larg)) continue; const v = Math.atan2(i.x - x, i.z - z); let seco = false; for (let k = 0; k < d.comp + 11; k += 1) if (altura(x + Math.sin(v) * k, z + Math.cos(v) * k) > AGUA - 0.9) seco = true; if (seco) ok++; break; } if (ok < 5) ruins.push(`${d.id} ${ok}`); } assert.deepEqual(ruins, [], i.id); }
  for (const p of PORTAIS) assert.ok(piso(p.x, p.z) > AGUA, p.id); for (const b of BAUS.filter((q) => Math.abs(q.x) > 420 || Math.abs(q.z) > 420)) assert.ok(altura(b.x, b.z) > AGUA - 1, 'bau no fundo');
});
test('nadar cansa, boiar descansa, e a agua fria cansa mais', () => {
  const gasta = (o) => { let ar = 100, t = 0; while (ar > 0 && t < 900) { ar = folegoNoMar(ar, 0.1, o); t += 0.1; } return t; };
  const nadando = gasta({ nada: true, anda: true, gelada: false, resFrio: 0 }), fria = gasta({ nada: true, anda: true, gelada: true, resFrio: 0 }), casaco = gasta({ nada: true, anda: true, gelada: true, resFrio: 60 }); assert.ok(nadando > 25 && nadando < 140, `${nadando.toFixed(0)} s`); assert.ok(fria < nadando && casaco > fria, `${fria.toFixed(0)} ${casaco.toFixed(0)}`);
  // da para ir do pier ate a boia da primeira missao e voltar
  assert.ok(nadando * 3.2 > Math.hypot(-428 + 412, 12) * 2, 'a primeira missao afoga'); let ar = 0; for (let t = 0; t < 30; t += 0.1) ar = folegoNoMar(ar, 0.1, { nada: false, anda: true, gelada: false, resFrio: 0 }); assert.ok(ar > 95, 'nao recupera em terra');
  const p = { x: -400, z: 60 }; for (let i = 0; i < 400; i++) mover(p, p.x - 0.1, p.z, 0.35); assert.ok(profundidade(p.x, p.z) < 1.3, 'quem nao nada andou no fundo');
});
test('o que boia: material de verdade, dentro do mar, e as garrafas apontam as nove ilhas', () => {
  const r = semente(7); for (let nivel = 1; nivel <= 50; nivel += 7) for (let i = 0; i < 60; i++) { const c = cargaBoiando(nivel, r); assert.ok(c && typeof c === 'object'); for (const [k, n] of c.mats || []) assert.ok(MATERIAIS[k] && n > 0 && n < 12, k); if (c.ouro !== undefined) assert.ok(c.ouro >= 0 && c.ouro < 200 + nivel * 60); }
  assert.deepEqual([...new Set(GARRAFAS.map((g) => g.aponta))].sort(), ILHAS.map((i) => i.id).sort()); for (const g of [...GARRAFAS, ...BOIANDO]) assert.ok(profundidade(g.x, g.z) > 1.5 && Math.abs(g.x) < MAR && Math.abs(g.z) < MAR, JSON.stringify(g));
});
test('bichos do mar ficam na agua, perto do porto e facil e o nivel cresce com a distancia', () => {
  const mar = ACAMPAMENTOS.filter((a) => a.mar); assert.equal(mar.length, RONDAS.length); for (const a of mar) { assert.ok(profundidade(a.x, a.z) > 3, `${a.tipos}`); for (const t of [...a.tipos, a.chefe].filter(Boolean)) assert.ok(INIMIGOS[t].agua, t); }
  const perto = mar.filter((a) => Math.hypot(a.x - PORTO.x, a.z - PORTO.z) < 200), longe = mar.filter((a) => Math.hypot(a.x - PORTO.x, a.z - PORTO.z) > 700); assert.ok(perto.every((a) => a.nivel <= 14) && longe.every((a) => a.nivel >= 22));
});
test('mapa com nevoa: abre onde se passa, guarda em poucas letras, conta e premia uma vez so', () => {
  const a = atlasNovo(); assert.equal(explorado(a).tudo, 0); assert.ok(revelar(a, 0, 0) >= 9); assert.equal(revelar(a, 0, 0), 0); assert.ok(visto(a, 10, 10) && !visto(a, 300, 0)); assert.ok(a.m.length < 260); const b = atlasValido(JSON.parse(JSON.stringify(a))); assert.deepEqual(b, a); assert.ok(visto(b, 10, 10));
  for (const x of [null, 3, { m: 'x' }, { m: '<'.repeat(a.m.length), p: 99 }, { m: 5, p: -1 }]) { const v = atlasValido(x); assert.equal(v.m, ''); assert.ok(v.p >= 0 && v.p <= MARCAS.length); }
  assert.doesNotThrow(() => { revelar(a, 5000, -9000); revelar(a, -MAR, MAR); visto(a, 1e9, 0); }); const l = []; for (let z = -MAR; z <= MAR; z += LADO) for (let x = -MAR; x <= MAR; x += LADO) { revelar(a, x, z); l.push(...marcasNovas(a)); } assert.equal(explorado(a).tudo, 1); assert.deepEqual(l, MARCAS); assert.deepEqual(marcasNovas(a), []); assert.ok(N * N < 2000);
});
