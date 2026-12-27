import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/terreno.js';
import { INIMIGOS, LUGARES } from '../src/dados.js';

test('vila plana e estradas transitaveis ate todos os lugares', () => {
  for (let a = 0; a < 6.3; a += 0.3) assert.ok(Math.abs(T.altura(40 * Math.cos(a), 40 * Math.sin(a))) < 0.05);
  for (const e of T.ESTRADAS) {
    const p = { x: e[0][0], z: e[0][1] };
    if (Math.hypot(p.x, p.z) < 2) p.x += 2.5;
    let passos = 0;
    for (const [tx, tz] of e.slice(1)) while (Math.hypot(tx - p.x, tz - p.z) > 3 && passos++ < 9000) {
      const d = Math.hypot(tx - p.x, tz - p.z), j = passos % 40 > 30 ? 0.8 : 0;  // desvia de obstaculos
      T.mover(p, p.x + ((tx - p.x) / d) * 0.15 + j * 0.1 * ((tz - p.z) / d), p.z + ((tz - p.z) / d) * 0.15 - j * 0.1 * ((tx - p.x) / d), 0.4);
    }
    const [fx, fz] = e.at(-1);
    assert.ok(Math.hypot(fx - p.x, fz - p.z) <= 3.1, `parou em ${p.x.toFixed(0)},${p.z.toFixed(0)} indo para ${fx},${fz}`);
  }
});
test('quantidades razoaveis', () => {
  console.log({ natureza: T.NATUREZA.length, colheita: T.COLHEITA.length, acampamentos: T.ACAMPAMENTOS.length });
  assert.ok(T.NATUREZA.length > 2000 && T.NATUREZA.length < 9000);
  assert.ok(T.COLHEITA.length > 300 && T.ACAMPAMENTOS.length > 100);
});
test('acampamentos acessiveis, com niveis que crescem para longe', () => {
  for (const a of T.ACAMPAMENTOS) { assert.ok(a.agua ? T.altura(a.x, a.z) < T.AGUA - 1 : T.altura(a.x, a.z) > T.AGUA, `${a.tipos} em ${a.x},${a.z}`); for (const t of a.tipos) assert.ok(INIMIGOS[t]); }
  const perto = T.ACAMPAMENTOS.filter((a) => Math.hypot(a.x, a.z) < 85), longe = T.ACAMPAMENTOS.filter((a) => a.z < -300 && !a.mar && !a.ilha);
  assert.ok(perto.length >= 4 && perto.every((a) => a.nivel <= 3), 'iniciante precisa de alvos faceis');
  assert.ok(longe.every((a) => a.nivel >= 22));
});
test('colisao tira de dentro da casa e nao prende', () => {
  const c = T.CASAS[2], p = T.colidir({ x: c.x + 0.4, z: c.z + 0.2 }, 0.4), q = { ...p };
  assert.ok(Math.hypot(p.x - c.x, p.z - c.z) > 2.4);
  T.colidir(q, 0.4);
  assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < 0.01);
  for (const l of LUGARES) { const s = T.colidir({ x: l.portal.x, z: l.portal.z + 2 }, 0.4); assert.ok(T.altura(s.x, s.z) > T.AGUA); }
});
