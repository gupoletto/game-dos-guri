// Celular: camera que acompanha, personagem no endereco, codigo de sala e o que o aplicativo precisa ter.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { FOLGA, atras, giroSozinho } from '../src/seguir.js';
import { apertar, soltar } from '../src/celular.js';
import { codigoDe } from '../src/rede.js';

const ler = (c) => readFileSync(new URL(`../${c}`, import.meta.url), 'utf8'), PI = Math.PI, frente = (yaw) => yaw + PI;

test('a camera so gira sozinha quando o dedo esta longe dela', () => {
  assert.equal(giroSozinho({ yaw: 0, x: 1, livre: 0.2, dt: 0.1 }), 0); assert.equal(giroSozinho({ yaw: 0, alvo: 1, livre: 0.5, dt: 0.1 }), 0); assert.notEqual(giroSozinho({ yaw: 0, x: 1, livre: 3, dt: 0.1 }), 0);
});
test('andar de frente, de costas ou tremer o dedo nao gira', () => { for (const [x, y] of [[0, 1], [0, -1], [0.1, -0.9], [0, 0]]) assert.equal(Math.abs(giroSozinho({ yaw: 1, x, y, dt: 0.1 })), 0); });
test('andar para o lado vira a camera para onde se anda', () => {
  // mesma conta do jogo: vx = x cos(yaw) + y sen(yaw), vz = -x sen(yaw) + y cos(yaw)
  for (const yaw of [-2.5, 0, 1.3, 9]) for (const x of [1, -1]) { const rumo = Math.atan2(x * Math.cos(yaw), -x * Math.sin(yaw)), longe = (y) => Math.abs(atras(y, rumo)); assert.ok(longe(yaw + giroSozinho({ yaw, x, dt: 0.2 })) < longe(yaw)); }
});
test('na luta a camera acha o inimigo, para dentro da folga e nunca passa do ponto', () => {
  for (const falta of [-3, -1.2, 0.8, 2.9]) for (const dt of [1 / 60, 0.05]) { let yaw = 0.4; const alvo = frente(yaw) + falta; let antes = Infinity; for (let t = 0; t < 4; t += dt) { yaw += giroSozinho({ yaw, x: 1, alvo, dt }); const f = Math.abs(atras(yaw, alvo)); assert.ok(f <= antes + 1e-9); antes = f; } assert.ok(antes <= FOLGA + 0.01 && antes > FOLGA - 0.05, `parou a ${antes}`); }
  assert.equal(giroSozinho({ yaw: 0, x: 1, alvo: PI + FOLGA * 0.9, dt: 0.1 }), 0);
});
test('o personagem cabe no endereco e volta igual', async () => { const t = 'GURI1.' + Buffer.from(JSON.stringify({ nome: 'Zé ❄', mochila: Array.from({ length: 48 }, (_, i) => ({ id: i, base: 'espada', raridade: i % 5, efeitos: [['forca', i], ['vida', i * 2]] })) })).toString('base64'), c = await apertar(t); assert.match(c, /^[\w-]+$/); assert.ok(c.length < t.length); assert.equal(await soltar(c), t); });
test('codigo de sala vale digitado ou colado com o link inteiro', () => { assert.equal(codigoDe(' ab3 cd '), 'AB3CD'); assert.equal(codigoDe('https://x.y/?sala=QWERT'), 'QWERT'); assert.equal(codigoDe('Vem jogar! https://x.y/?a=1&sala=qwert#z'), 'QWERT'); assert.equal(codigoDe('https://x.y/'), ''); assert.equal(codigoDe(null), ''); });
test('o aplicativo tem tudo que o manifesto promete e abre deitado', () => {
  const m = JSON.parse(ler('public/app.webmanifest')), html = ler('index.html'); assert.equal(m.orientation, 'landscape'); assert.equal(m.display, 'fullscreen');
  for (const i of m.icons) { const b = readFileSync(new URL(`../public${i.src}`, import.meta.url)), [l, a] = i.sizes.split('x').map(Number); assert.equal(b.readUInt32BE(16), l); assert.equal(b.readUInt32BE(20), a); }
  for (const [, c] of html.matchAll(/href="(\/[^"]+)"/g)) assert.ok(existsSync(new URL(`../public${c}`, import.meta.url)), c); assert.match(html, /maximum-scale=1/); assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
});
