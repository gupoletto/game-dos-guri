import test from 'node:test';
import assert from 'node:assert/strict';
import { ARENA, INIMIGOS, LUGARES } from '../src/dados.js';
import { semente, fichaInimigo } from '../src/regras.js';
import { ACAMPAMENTOS } from '../src/terreno.js';
import { Simulacao, lerLinha } from '../src/simulacao.js';

const montar = (seed = 1) => { const ev = [], s = new Simulacao({ rng: semente(seed), emitir: (t, d, p) => ev.push({ t, d, p }) }); return { s, ev, corre: (seg, faz) => { for (let i = 0; i < seg * 20; i++) { faz?.(i / 20); s.passo(0.05); } } }; };

test('acampamento acorda perto, ataca, dorme longe', () => {
  const { s, ev, corre } = montar(), c = ACAMPAMENTOS.find((a) => a.nivel === 1);
  s.jogador('a', { x: c.x + 60, z: c.z, vivo: true, nivel: 1 }); corre(1);
  assert.ok(s.inimigos.size >= 3); assert.equal(ev.filter((e) => e.t === 'dano').length, 0);
  s.jogador('a', { x: c.x, z: c.z }); corre(8);
  assert.ok(ev.some((e) => e.t === 'dano' && e.p === 'a' && e.d.d > 0), 'deveria atacar');
  s.jogador('a', { x: 0, z: 0 }); s.jogador('a', { x: c.x, z: c.z + 300 }); corre(2);
  assert.ok(![...s.inimigos.keys()].some((k) => k.startsWith(`${c.id}-`)));
});
test('golpe mata uma vez so, da credito a quem bateu e renasce depois', () => {
  const { s, ev, corre } = montar(), c = ACAMPAMENTOS.find((a) => a.nivel === 1);
  s.jogador('a', { x: c.x + 40, z: c.z, vivo: true, nivel: 1 }); s.jogador('b', { x: 0, z: 0, vivo: true, nivel: 1 }); corre(1);
  const id = `${c.id}-0`, vida = s.inimigos.get(id).vida;
  s.golpe('b', { id, d: 1 }); s.golpe('a', { id, d: vida }); s.golpe('a', { id, d: vida });
  const m = ev.filter((e) => e.t === 'morte'); assert.equal(m.length, 1); assert.deepEqual(m[0].d.quem.sort(), ['a', 'b']);
  corre(30); assert.ok(!s.inimigos.has(id)); corre(60); assert.ok(s.inimigos.has(id));
});
test('forte demais nao e perseguido por bicho fraco', () => {
  const { s, ev, corre } = montar(), c = ACAMPAMENTOS.find((a) => a.nivel === 2);
  s.jogador('a', { x: c.x, z: c.z, vivo: true, nivel: 20 }); corre(6); assert.equal(ev.filter((e) => e.t === 'dano').length, 0);
});
test('todo chefe usa os golpes, entra em furia e morre', () => {
  for (const l of LUGARES.filter((x) => x.chefe)) {
    const { s, ev, corre } = montar(7), camp = ACAMPAMENTOS.find((a) => a.lugar === l.id), id = `${camp.id}-${camp.n}`;
    s.jogador('a', { x: l.x + 6, z: l.z, vivo: true, nivel: l.nivel }); corre(1);
    assert.equal(s.inimigos.get(id)?.tipo, l.chefe);
    corre(50, (t) => { const e = s.inimigos.get(id); if (e) { if (Math.round(t * 20) % 20 === 0) s.golpe('a', { id, d: e.vidaMax * 0.016 }); s.jogador('a', { x: l.x + 8 * Math.cos(t * 0.5), z: l.z + 8 * Math.sin(t * 0.5) }); } });
    const tipos = new Set(ev.map((e) => e.t));
    assert.ok(tipos.has('aviso') && tipos.has('furia'), `${l.chefe}: ${[...tipos]}`);
    if (INIMIGOS[l.chefe].golpes.includes('invocar')) assert.ok(tipos.has('invoca'), `${l.chefe} nao invocou`);
    s.golpe('a', { id, d: 1e9 }); assert.ok(ev.some((e) => e.t === 'morte' && e.d.tipo === l.chefe));
    assert.ok(![...s.inimigos.values()].some((e) => e.cria === id), 'crias somem com o chefe');
  }
});
test('horda: ondas crescem, chefe na quinta, e acaba quando todos caem', () => {
  const { s, ev, corre } = montar(3);
  s.jogador('a', { x: ARENA.x, z: ARENA.z, vivo: true, nivel: 10 }); assert.ok(s.tocarSino(10)); assert.ok(!s.tocarSino(10));
  corre(110, () => { for (const e of [...s.inimigos.values()]) if (e.horda && s.rng() < 0.05) s.golpe('a', { id: e.id, d: 1e9 }); });
  const o = ev.filter((e) => e.t === 'horda' && e.d.fase === 'onda'); assert.ok(o.length >= 5, `${o.length} ondas`); assert.ok(o[4].d.chefe && o[4].d.nivel > 10);
  s.jogador('a', { vivo: false }); corre(9); assert.equal(s.horda, null); assert.ok(ev.some((e) => e.d.fase === 'fim')); assert.ok(![...s.inimigos.values()].some((e) => e.horda));
});
test('foto vai e volta, e outro anfitriao assume sem reiniciar a vida', () => {
  const { s, corre } = montar(), c = ACAMPAMENTOS.find((a) => a.nivel >= 5);
  s.jogador('a', { x: c.x + 20, z: c.z, vivo: true, nivel: 5 }); corre(1); const id = `${c.id}-0`; s.golpe('a', { id, d: 5 });
  const v = JSON.parse(JSON.stringify(s.foto('a'))).e.map(lerLinha); assert.ok(v.length >= 2);
  const n = montar(2); n.s.jogador('b', { x: c.x + 20, z: c.z, vivo: true, nivel: 5 }); n.s.adotar(v); n.corre(0.1);
  assert.equal(n.s.inimigos.get(id).vida, v.find((x) => x.id === id).vida); assert.ok(n.s.inimigos.size >= v.length);
});
test('cooperativo: mais gente, mais vida', () => { assert.ok(fichaInimigo('lobo', 5, 'normal', 3).vida > 2 * fichaInimigo('lobo', 5).vida); });
test('velocidade: um passo com muitos inimigos cabe folgado no quadro', () => {
  const { s, corre } = montar(4); for (let i = 0; i < 4; i++) s.jogador(`j${i}`, { x: -120 + i * 90, z: 120 - i * 70, vivo: true, nivel: 9 }); corre(2);
  const t = performance.now(); corre(5); const ms = (performance.now() - t) / 100; console.log(`${s.inimigos.size} inimigos, ${ms.toFixed(2)} ms por passo`); assert.ok(ms < 6);
});
