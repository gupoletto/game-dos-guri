import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { FALAS } from '../ferramentas/vozes/falas.mjs';
import { VOZES } from '../src/dados.js';

const raiz = new URL('../public/vozes/', import.meta.url), le = (l) => (existsSync(new URL(`${l}.json`, raiz)) ? JSON.parse(readFileSync(new URL(`${l}.json`, raiz))) : {}), chaves = new Set(FALAS.map((f) => f.k));
const marcas = (t) => (t.match(/\{\w+\}/g) || []).sort().join();

test('toda fala tem traducao, com os mesmos espacos para nomes', () => {
  for (const f of FALAS) { assert.ok(f.en, `sem ingles: ${f.t}`); assert.equal(marcas(f.en), marcas(f.t), f.t); }
});
for (const l of ['pt', 'en']) test(`gravacoes de ${l}: nenhuma sobrando, todas com arquivo`, () => {
  for (const [n, [seg, txt]] of Object.entries(le(l))) {
    const [, k, h] = /^(.+?)(?:-(h\d))?$/.exec(n); if (h) assert.ok(VOZES[h], n); assert.ok(chaves.has(k) || /^[a-z]+\d?$/.test(k), `gravacao sem fala: ${n}`);
    if (seg) assert.ok(existsSync(new URL(`${l}/${n}.mp3`, raiz)), `falta o arquivo ${l}/${n}.mp3`); else assert.ok(txt, n);
  }
});
