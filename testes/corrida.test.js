import test from 'node:test';
import assert from 'node:assert/strict';
import { APARENCIA } from '../src/dados.js';
import { CONTA, Corrida, LARGADAS, ORDEM_PISTAS, PISTAS, RIVAIS, VEL, chegou, chegouComAmigos, corridasNovas, corridasValidas, dizTempo, ponto, projetar, selaDeOuro, tempoMinimo, tracado, vaga } from '../src/corrida.js';
import { montaria } from '../src/montarias.js';
import { altura, colidir, mover, profundidade } from '../src/terreno.js';

const semente = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
test('toda pista e larga, seca, sem barranco e nao passa por cima de nada', () => {
  for (const id of ORDEM_PISTAS) { const p = tracado(id); assert.ok(p.comp > 240 && p.comp < 460, id); for (let s = 0; s < p.comp; s += 1.5) { const a = ponto(p, s), livre = [-1.1, -0.55, 0, 0.55, 1.1].every((l) => { const b = ponto(p, s, l), q = { x: b.x, z: b.z }; colidir(q, 0.45); return Math.hypot(q.x - b.x, q.z - b.z) < 0.05; }); assert.ok(livre, `${id} ${s}: tem coisa em ${a.x.toFixed(1)}, ${a.z.toFixed(1)}`); assert.ok(profundidade(a.x, a.z) < 0.05, `${id}: agua`); const b = ponto(p, s + 1.5); assert.ok(Math.abs(altura(a.x, a.z) - altura(b.x, b.z)) < 1.3, `${id} ${s}: barranco`); assert.ok(Math.abs(Math.atan2(Math.sin(b.r - a.r), Math.cos(b.r - a.r))) < 0.62, `${id} ${s}: curva fechada demais`); }
    const cer = p.coisas.filter((c) => c.t === 'cerca'); assert.ok(cer.length >= 4 && p.coisas.filter((c) => c.t === 'cenoura').length >= 6 && p.coisas.some((c) => c.t === 'lama'), id); for (const c of p.coisas) { assert.ok(c.s > 25 && c.s < p.comp - 12, id); assert.equal(profundidade(c.x, c.z), 0); }
    for (let i = 0; i < 10; i++) { const v = vaga(p, i), q = { x: v.x, z: v.z }; colidir(q, 0.5); assert.ok(Math.hypot(q.x - v.x, q.z - v.z) < 0.6, `${id}: vaga ${i} apertada`); } assert.ok(PISTAS[id].rivais.length === 3 && PISTAS[id].rivais.every((r) => RIVAIS[r])); }
  for (const r of Object.values(RIVAIS)) { assert.ok(montaria(r.monta)?.pelos[r.pelo], r.nome); assert.ok(APARENCIA.cabelo[r.ap[1]] || Object.hasOwn(APARENCIA.cabelo, r.ap[1]), r.nome); } assert.equal(LARGADAS.length, 5);
});
test('atalho nao conta', () => { const p = tracado('muro'); assert.ok(projetar(p, 0, 0, 10).d > 20); const q = ponto(p, 200); assert.ok(projetar(p, q.x, q.z, 10).d > 20); const c = new Corrida({ id: 'muro', rivais: [] }); c.t = 0; c.fase = 'corre'; c.passo(0.1, q.x, q.z); assert.ok(c.s < 5 && c.fora); });
/** Uma pessoa de mentira: mira na pista um pouco adiante, com reflexo e atencao. */
const joga = (id, { atento = 1, pula = 1, seed = 1, rivais = null, sempre = false } = {}) => {
  const rng = semente(seed * 7919 + 13), c = new Corrida({ id, rng, rivais }), p = c.p, v = vaga(p, 0); let x = v.x, z = v.z, vx = 0, vz = 0, r = v.r, salto = 0, pulo = 0, dt = 1 / 30, viu = -1, alvo = 0, ev = [], quer = 0, cerca = -1;
  for (let t = 0; t < 200 && c.fase !== 'fim'; t += dt) {
    const m = ((c.s % p.comp) + p.comp) % p.comp, volta = Math.floor(Math.max(0, c.s) / p.comp), prox = p.coisas.find((o) => o.s > m + 1); if (prox && prox.i + volta * 100 !== viu) { viu = prox.i + volta * 100; quer = prox.t === 'cenoura' && rng() < atento ? prox.lado : prox.t === 'lama' && rng() < atento ? -Math.sign(prox.lado) * 1.8 : (rng() - 0.5) * 2; }
    const o = prox && prox.s - m < 9 ? prox.s - m + 0.2 : 5; const a = ponto(p, c.s + Math.min(6, Math.max(2.5, o)), quer), rumo = Math.atan2(a.x - x, a.z - z), d = Math.atan2(Math.sin(rumo - r), Math.cos(rumo - r)); r += d * Math.min(1, dt * 7);
    const vel = c.vel, k = 1 - Math.exp(-dt * 15 * 0.34); vx += (Math.sin(rumo) * vel - vx) * k; vz += (Math.cos(rumo) * vel - vz) * k; const q = { x, z }; mover(q, x + vx * dt, z + vz * dt, 0.5, true); x = q.x; z = q.z;
    const cp = p.coisas.find((o) => o.t === 'cerca' && o.s > m - 0.5 && o.s - m < 2.6); if (cp && cerca !== cp.i + volta * 100) { cerca = cp.i + volta * 100; if (rng() < pula) salto ||= 0.0001; } if (sempre && !salto) salto = 0.0001; if (salto) { salto += dt / 0.63; pulo = salto < 1 ? Math.sin(Math.PI * salto) * 1.2 : 0; if (salto >= 1) salto = 0; }
    ev.push(...c.passo(dt, x, z, pulo));
  } return { c, ev };
};
test('a prova inteira na colisao de verdade: quem capricha ganha, quem so anda perde', () => {
  for (const id of ORDEM_PISTAS) { const bom = [], medio = [], ruim = []; for (let s = 1; s <= 8; s++) { const a = joga(id, { atento: 0.95, pula: 0.98, seed: s }), b = joga(id, { atento: 0.55, pula: 0.85, seed: s }), d = joga(id, { atento: 0, pula: 0.1, seed: s }); for (const q of [a, b, d]) assert.equal(q.c.fase, 'fim', `${id}: nao terminou`); bom.push(a.c.lugar); medio.push(b.c.lugar); ruim.push(d.c.lugar); assert.ok(a.c.tempo > tempoMinimo(id) && a.c.tempo < 130, `${id} ${a.c.tempo}`); assert.ok(a.ev.filter(([t]) => t === 'cenoura').length >= 4 * PISTAS[id].voltas); }
    const media = (l) => l.reduce((x, y) => x + y, 0) / l.length; if (process.env.VER) console.log(id, 'bom', media(bom), 'medio', media(medio), 'ruim', media(ruim)); if (process.env.VER) continue; assert.ok(bom.filter((l) => l === 1).length >= (id === 'geada' ? 3 : 5), `${id}: bom ${bom}`); assert.ok(media(medio) > 1.3 && media(medio) < 3.4, `${id}: medio ${medio}`); assert.ok(media(ruim) > 3.2, `${id}: ruim ${ruim}`); }
});
test('pular sem parar nao e atalho', () => { let p = 0; for (const id of ORDEM_PISTAS) for (let s = 1; s <= 3; s++) { const a = joga(id, { atento: 0.9, pula: 0.95, seed: s }).c, b = joga(id, { atento: 0.9, sempre: true, seed: s }).c; if (b.tempo < a.tempo) p++; } assert.ok(p <= 2, `ganhou ${p} vezes`); });
test('contagem, volta e colocacao', () => { const { ev, c } = joga('mata', { seed: 3 }); assert.deepEqual(ev.filter(([t]) => t === 'conta').map((e) => e[1]), [3, 2, 1]); assert.equal(ev.filter(([t]) => t === 'ja').length, 1); assert.deepEqual(ev.filter(([t]) => t === 'volta').map((e) => e[1]), [2]); assert.equal(c.gente, 4); const q = new Corrida({ id: 'muro', rivais: [] }); assert.equal(q.vel, 0); assert.ok(CONTA > 3); q.amigos.set('a', { s: 50 }); assert.equal(q.colocacao(), 2); assert.equal(q.gente, 2); });
test('medalhas, recordes e a sela dourada', () => {
  const h = { nivel: 20, corridas: corridasNovas() }; let r = chegou(h, 'muro', 3, 50); assert.ok(r.nova && r.recorde && r.ouro > 0); const o3 = r.ouro; r = chegou(h, 'muro', 1, 47.456); assert.ok(r.nova && r.ouro > o3); assert.equal(h.corridas.t.muro, 47.46); r = chegou(h, 'muro', 1, 49); assert.ok(!r.nova && !r.recorde && r.ouro > 0 && r.ouro < 60); assert.equal(chegou(h, 'muro', 4, 80).ouro, 0); assert.equal(h.corridas.m.muro, 1);
  for (const k of ORDEM_PISTAS.slice(1)) r = chegou(h, k, 1, 90); assert.ok(r.sela && selaDeOuro(h)); assert.ok(!chegou(h, 'lago', 1, 60).sela); assert.deepEqual(corridasValidas(JSON.parse(JSON.stringify(h.corridas))), h.corridas); assert.deepEqual(corridasValidas({ t: { muro: 1, x: 3 }, m: { muro: 7 }, sela: 1 }), { ...corridasNovas(), m: { muro: 3 } }); assert.deepEqual(corridasValidas(null), corridasNovas());
  assert.equal(chegouComAmigos(h, 1, 1).ouro, 0); assert.ok(chegouComAmigos(h, 1, 3).ouro > chegouComAmigos(h, 3, 3).ouro); assert.equal(h.corridas.a, 1); assert.equal(dizTempo(47.456), '47,46'); assert.equal(dizTempo(75.1), '1:15,10'); assert.ok(VEL > 5);
});
