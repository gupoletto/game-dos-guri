// Bloqueio, teclas novas e som do celular.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ARMAS, GUARDA, PECAS, PULO } from '../src/dados.js';
import { bloquear } from '../src/regras.js';

const ler = (c) => readFileSync(new URL(`../${c}`, import.meta.url), 'utf8'), base = { dano: 40, vidaMax: 200, folego: 100, desde: 9 };

test('a guarda segura de frente e nao segura pelas costas', () => {
  const r = bloquear({ ...base, mao2: 'escudo' }); assert.equal(r.como, 'segurou'); assert.ok(r.dano < 40 && r.dano >= 1); assert.ok(r.folego < 100);
  for (const lado of [Math.PI, -Math.PI, 2, -1.5]) assert.deepEqual(bloquear({ ...base, mao2: 'escudo', lado }), { como: 'fora', dano: 40, folego: 100 }); assert.equal(bloquear({ ...base, lado: 1 }).como, 'segurou');
});
test('escudo de torre segura mais que escudo, que segura mais que arma', () => {
  const [t, e, a, livro] = ['escudo_torre', 'escudo', null, 'livro'].map((mao2) => bloquear({ ...base, mao2 })); assert.ok(t.dano < e.dano && e.dano < a.dano && a.dano < 40); assert.ok(t.folego > e.folego && e.folego > a.folego); assert.equal(livro.dano, a.dano);
  for (const k of Object.keys(GUARDA.segura)) if (k !== 'arma') assert.ok(PECAS.mao2[k], k);
});
test('levantar na hora certa nao deixa passar nada e devolve folego', () => { const r = bloquear({ ...base, folego: 50, desde: GUARDA.perfeito * 0.9 }); assert.deepEqual([r.como, r.dano, r.folego], ['perfeito', 0, 70]); assert.equal(bloquear({ ...base, desde: GUARDA.perfeito + 0.01 }).como, 'segurou'); });
test('ninguem fica atras do escudo para sempre: a guarda abre', () => {
  for (const mao2 of ['escudo_torre', 'escudo', null]) for (const dano of [5, 30, 90]) { let f = 100, n = 0, r; do { r = bloquear({ dano, vidaMax: 200, folego: f, mao2 }); f = r.folego; n++; } while (r.como === 'segurou' && n < 50); assert.equal(r.como, 'abriu'); assert.ok(n >= 2 && n <= 12, `${mao2} ${dano}: ${n}`); assert.ok(r.dano >= 1 && r.dano < Math.max(2, dano)); }
});
test('no duelo a guarda ajuda menos, e nenhuma conta sai quebrada', () => {
  assert.ok(bloquear({ ...base, mao2: 'escudo', duelo: true }).dano > bloquear({ ...base, mao2: 'escudo' }).dano);
  for (const dano of [0.4, 1, 1e5]) for (const folego of [0, 1, 100]) for (const duelo of [true, false]) { const r = bloquear({ dano, vidaMax: 1, folego, duelo }); assert.ok(Number.isFinite(r.dano) && Number.isFinite(r.folego) && r.folego >= 0 && r.folego <= 100); }
});
test('o pulo dura pouco e nao passa por cima de casa', () => { assert.ok(PULO.alto > 0.8 && PULO.alto < 2); assert.ok(PULO.dura > 0.35 && PULO.dura < 0.9); assert.ok(Object.keys(ARMAS).length); });

const guarda = new Map(); globalThis.localStorage = { getItem: (k) => guarda.get(k) ?? null, setItem: (k, v) => guarda.set(k, v) }; globalThis.matchMedia ||= () => ({ matches: false }); globalThis.window ||= globalThis; globalThis.innerWidth ||= 1200;
const { COMANDOS, acertarTeclas } = await import('../src/controles.js');
const usos = (c) => { const l = Object.keys(COMANDOS).flatMap((a) => (a === 'camera' ? [] : (c.teclas[a] || COMANDOS[a][2]))).concat(c.macros.map((m) => m.tecla).filter(Boolean)); return l.filter((k, i) => l.indexOf(k) !== i); };
test('teclas de fabrica: Shift rola, Espaco pula, e nada repete', () => { assert.deepEqual(COMANDOS.esquivar[2], ['ShiftLeft']); assert.deepEqual(COMANDOS.pular[2], ['Space']); assert.ok(COMANDOS.bloquear[2].length); assert.deepEqual(usos({ teclas: {}, macros: [] }), []); });
test('quem ja tinha arrumado as teclas continua sem tecla repetida', () => {
  for (const [teclas, macros] of [[{}, []], [{ esquivar: ['Space', 'KeyZ'] }, []], [{ atacar: ['Mouse0', 'ShiftLeft'] }, []], [{ mapa: ['Space'] }, [{ tecla: 'KeyZ', passos: [] }]], [{ esquivar: ['KeyC'], forte: ['KeyZ'] }, [{ tecla: 'ShiftLeft', passos: [] }]], [{ esquivar: ['Space'], interagir: ['ShiftLeft'] }, []]]) {
    const c = { teclas: structuredClone(teclas), macros }, antes = usos({ teclas: structuredClone(teclas), macros: [] }).filter((k) => k !== 'Space' && k !== 'KeyZ' && k !== 'ShiftLeft'); assert.equal(acertarTeclas(c), true); assert.deepEqual(usos(c).filter((k) => !antes.includes(k)), [], JSON.stringify([teclas, c.teclas])); assert.equal(acertarTeclas(c), false);
  }
});
test('o som liga no toque do celular e nao depende da chave de silencioso', () => {
  const m = ler('src/main.js'), a = ler('src/audio.js'); for (const t of ['pointerup', 'touchend', 'click', 'keydown']) assert.match(m, new RegExp(`'${t}'[^;]*ligarSom, \\{ capture: true`)); assert.match(a, /'playback'/); assert.ok(!/ctx\.state === 'suspended'/.test(a), 'o iPhone tambem usa "interrupted"');
});
