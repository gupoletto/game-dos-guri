import test from 'node:test';
import assert from 'node:assert/strict';
import { INIMIGOS } from '../src/dados.js';
import { criarItem, calcularFicha, fichaInimigo, novoHeroi, reducao } from '../src/regras.js';
import { CARTAZES, DESCANSO, N, ORDEM_CARTAZ, RODA, arenaNova, arenaValida, cartazDa, cartazesVencidos, jaVenceu, lutaDaSemana, nivelDaSemana, semanaAgora, venceuSemana } from '../src/semanal.js';
import { Simulacao } from '../src/simulacao.js';
import { altura, colidir, distEstrada, profundidade } from '../src/terreno.js';

const semente = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const novo = (nivel = 20) => ({ ...novoHeroi({ nome: 'T', classe: 'guerreiro', aparencia: {} }), nivel });
test('dez cartazes, um por semana, sem repetir antes de todos passarem', () => {
  assert.equal(N, 10); const vistos = new Set(); for (let s = 51; s < 61; s++) vistos.add(cartazDa(s)); assert.equal(vistos.size, 10); assert.equal(cartazDa(51), cartazDa(61)); assert.ok(semanaAgora() >= 1); assert.ok(cartazDa(0) && cartazDa(-3));
  for (const k of ORDEM_CARTAZ) { const d = INIMIGOS[k]; assert.ok(d.chefe && d.semanal && d.golpes.length === 3 && d.fraco.length && Object.keys(d.solta).length, k); assert.ok(CARTAZES[k].frase && CARTAZES[k].dica, k); if (d.golpes.includes('invocar')) assert.ok(INIMIGOS[d.invoca], k); if (d.golpes.includes('radial') || d.golpes.includes('sopro')) assert.ok(d.tiro, k); }
  for (let i = 0; i < N; i++) assert.notDeepEqual([...INIMIGOS[ORDEM_CARTAZ[i]].golpes].sort(), [...INIMIGOS[ORDEM_CARTAZ[(i + 1) % N]].golpes].sort());
});
test('a roda e plana, seca, livre e fora da estrada', () => {
  const c = altura(RODA.x, RODA.z); for (let r = 0; r <= RODA.raio; r += 3) for (let i = 0; i < 24; i++) { const x = RODA.x + Math.cos(i * 0.2618) * r, z = RODA.z + Math.sin(i * 0.2618) * r; assert.ok(Math.abs(altura(x, z) - c) < 0.25, `${r} ${i}: ${altura(x, z) - c}`); assert.equal(profundidade(x, z), 0); const p = { x, z }; colidir(p, 0.5); assert.ok(Math.hypot(p.x - x, p.z - z) < 0.01, `tem coisa em ${x.toFixed(1)}, ${z.toFixed(1)}`); }
  assert.ok(distEstrada(RODA.x, RODA.z) > RODA.raio);
});
test('nivel da luta: ninguem fraco enfrenta mais do que o mais forte, sozinho e no seu nivel', () => { assert.equal(nivelDaSemana([20]), 20); assert.equal(nivelDaSemana([10, 30]), 23); assert.ok(nivelDaSemana([5, 50]) < 40); assert.equal(nivelDaSemana([]), 5); assert.equal(nivelDaSemana([2]), 5); assert.equal(nivelDaSemana([50, 50]), 50); });
test('premio grande uma vez por semana, para cada pessoa', () => {
  const h = novo(20); const p = venceuSemana(h, 'sem_galo', 51); assert.ok(p.ouro > 0 && p.grau === 3); assert.ok(jaVenceu(h, 51)); assert.equal(venceuSemana(h, 'sem_galo', 51), null); assert.equal(h.arena.n, 2); assert.ok(venceuSemana(h, 'sem_gelatina', 52)); assert.equal(cartazesVencidos(h), 2); assert.equal(venceuSemana(h, 'dragao', 53), null); assert.ok(!jaVenceu(h, 53));
  assert.deepEqual(arenaValida({ s: 5, n: 2, v: { sem_galo: 3, dragao: 9 } }), { s: 5, n: 2, v: { sem_galo: 3 } }); assert.deepEqual(arenaValida('x'), arenaNova());
});
const luta = (tipo, { nivel = 20, gente = 1, seed = 7, s = 60 } = {}) => {
  const ev = []; const sim = new Simulacao({ emitir: (t, d, p) => ev.push([t, d, p]), rng: semente(seed) }); for (let i = 0; i < gente; i++) sim.jogador(`j${i}`, { x: RODA.x + i, z: RODA.z - 8, vivo: true, nivel }); const e = sim.criar('b', tipo, nivel, RODA.x, RODA.z, { luta: 'x:0' }); e.odio.set('j0', 1);
  const dt = 1 / 20; for (let t = 0; t < s; t += dt) { if (t > s / 2) { e.vida = Math.min(e.vida, e.vidaMax * 0.4); } for (let i = 0; i < gente; i++) sim.jogador(`j${i}`, { x: RODA.x + Math.cos(t * 0.6 + i * 2) * 9, z: RODA.z + Math.sin(t * 0.6 + i * 2) * 9 }); sim.passo(dt); assert.ok(Math.hypot(e.x - RODA.x, e.z - RODA.z) < 40, `${tipo} fugiu da roda`); } return { ev, e, sim };
};
test('cada chefe usa os tres golpes dele, e todo golpe avisa antes', () => {
  for (const k of ORDEM_CARTAZ) { const ev = [7, 8, 9, 10].flatMap((seed) => luta(k, { gente: 3, seed }).ev), av = ev.filter(([t]) => t === 'aviso').map(([, d]) => d), G = INIMIGOS[k].golpes; for (const d of av) { assert.ok(d.t >= 0.9, `${k}: aviso curto ${d.t}`); assert.ok(Number.isFinite(d.x + d.z + d.d + (d.r || 0)), k); }
    const tem = { cruz: () => av.filter((d) => d.f === 'linha').length >= 8, ondas: () => av.some((d) => d.f === 'anel' && d.r0 > 9), chuva: () => av.filter((d) => d.f === 'circulo' && d.r === 2.1).length > 10, pulo: () => ev.some(([t, d]) => t === 'acao' && d.a === 'pulo'), investida: () => av.some((d) => d.f === 'linha'), sopro: () => av.some((d) => d.f === 'cone'), raizes: () => av.some((d) => d.raiz), radial: () => ev.filter(([t]) => t === 'tiro').length >= 12, pisao: () => av.some((d) => d.f === 'circulo' && d.r > 6), invocar: () => ev.some(([t]) => t === 'invoca') };
    for (const g of G) assert.ok(tem[g](), `${k} nunca usou ${g}`); }
});
test('ondas e cruz sempre deixam um lugar seguro', () => {
  for (const k of ['sem_vento', 'sem_gelatina', 'sem_lobo']) { const { ev } = luta(k, { gente: 1, s: 80 }), av = ev.filter(([t]) => t === 'aviso').map(([, d]) => d); for (const d of av.filter((x) => x.f === 'anel')) assert.ok(d.r - d.r0 <= 5.6, 'anel fino o bastante para atravessar correndo'); }
});
test('convocar: so perto da roda, um por vez, com descanso depois', () => {
  const ev = [], sim = new Simulacao({ emitir: (t, d) => ev.push([t, d]), rng: semente(3) }); sim.jogador('a', { x: 0, z: 0, vivo: true, nivel: 20 }); assert.ok(!sim.convocar('a', 'semana', 0)); sim.jogador('a', { x: RODA.x, z: RODA.z - 10, vivo: true, nivel: 20 }); sim.jogador('b', { x: RODA.x + 3, z: RODA.z - 10, vivo: true, nivel: 10 }); assert.ok(!sim.convocar('a', 'semana', 1)); assert.ok(sim.convocar('a', 'semana', 0)); assert.ok(!sim.convocar('b', 'semana', 0));
  for (let t = 0; t < 2; t += 0.05) sim.passo(0.05); const e = [...sim.inimigos.values()].find((x) => x.luta === 'semana:0'); assert.equal(e.tipo, cartazDa(semanaAgora())); assert.equal(e.nivel, nivelDaSemana([20, 10])); sim.golpe('a', { id: e.id, d: 1e9 }); for (let t = 0; t < 5; t += 0.05) sim.passo(0.05); const v = ev.find(([t, d]) => t === 'luta' && d.fase === 'venceu'); assert.ok(v && v[1].quem.includes('b')); assert.ok(!sim.convocar('a', 'semana', 0), 'gongo descansando'); sim.t += DESCANSO; assert.ok(sim.convocar('a', 'semana', 0));
});
test('dificil, mas da: sozinho no nivel certo leva de um a cinco minutos', () => {
  for (const nv of [10, 25, 45]) { const h = novo(1); while (h.nivel < nv) { h.nivel++; h.atributos.forca += 2; h.atributos.vitalidade += 1; } for (const s of ['cabeca', 'peito', 'pernas', 'pes', 'arma']) h.equip[s] = criarItem({ nivel: nv, raridade: 2, slot: s, ...(s === 'arma' ? { base: 'machado' } : {}), rng: semente(5) }); const f = calcularFicha(h, []);
    for (const k of ORDEM_CARTAZ) { const i = fichaInimigo(k, nv), seg = i.vida / (f.dano * f.cadencia * (1 + (f.critico / 100) * 0.7)); assert.ok(seg > 45 && seg < 420, `${k} nivel ${nv}: ${seg.toFixed(0)} s`); assert.ok(i.dano * 1.5 * (1 - reducao(f.defesa, nv)) < f.vidaMax * 0.5, `${k} nivel ${nv} mata rapido demais`); } }
});
