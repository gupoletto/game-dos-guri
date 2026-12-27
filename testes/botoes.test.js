// O jeito "tudo pequeno" do celular: nenhum botao toca em outro, nem sai da tela, nem com todas as macros e runas.
import assert from 'node:assert/strict';
import test from 'node:test';
globalThis.matchMedia ??= () => ({ matches: false }); globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { lugaresPequenos } = await import('../src/ajusteControles.js');

test('botoes pequenos cabem em toda tela deitada, sem se tocar', () => {
  for (const [L, A, d, b] of [[852, 393, 59, 21], [734, 343, 47, 21], [667, 331, 8, 6], [800, 360, 8, 6], [932, 430, 59, 21], [640, 320, 8, 6]]) for (const n of [12, 18, 27]) {
    const R = L - d, B = A - b, P = lugaresPequenos({ L, A, R, B }, n), h = P.tam / 2, [cx, cy, G] = P.ataque;
    assert.equal(P.lugares.length, n, `${L}x${A} com ${n}: couberam ${P.lugares.length}`); assert.ok(P.tam >= 30, `${L}x${A} com ${n}: botao de ${P.tam}`); assert.ok(G > 92, 'o ataque e maior que o de fabrica'); assert.ok(cx + G / 2 <= R && cy + G / 2 <= B);
    P.lugares.forEach(([x, y], i) => { assert.ok(x - h > L * 0.42 && x + h <= R && y - h > 100 && y + h <= B, `${L}x${A}: botao ${i} fora do lado direito`); assert.ok(Math.hypot(x - cx, y - cy) >= G / 2 + h, `botao ${i} em cima do ataque`); for (let k = 0; k < i; k++) assert.ok(Math.hypot(x - P.lugares[k][0], y - P.lugares[k][1]) >= P.tam, `${L}x${A}: botoes ${i} e ${k} se tocam`); });
  }
});
