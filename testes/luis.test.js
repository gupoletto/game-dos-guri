// As ideias do Luis: coleta, desenhos, resgates, montarias, casas, troca e duelo.
import assert from 'node:assert/strict';
import test from 'node:test';
import { Coleta } from '../src/coletar.js';
import { COLETA, MATERIAIS } from '../src/dados.js';
import { desenho, imagemDe, temDesenho } from '../src/desenhos.js';
import { GOLPES } from '../src/golpes.js';
import { COLHEITA } from '../src/terreno.js';

/** Colhe um pe inteiro. `quando(coleta)` diz se a pessoa aperta agora. */
function colher(tipo, quando) {
  const k = new Coleta(tipo, () => 0.5), ev = []; for (let t = 0; t < 20 && !k.fim; t += 1 / 60) { const e = k.passo(1 / 60); if (e) ev.push(e); if (!k.fim && quando(k)) ev.push(k.aperta()); } return { k, ev };
}
test('todo material tem desenho proprio', () => {
  const vistos = new Set(); for (const m in MATERIAIS) { assert.ok(temDesenho(m), m); vistos.add(desenho(m)); assert.match(imagemDe(m), /^data:image\/svg\+xml,%3Csvg/); } assert.equal(vistos.size, Object.keys(MATERIAIS).length);
});
test('cada recurso do mapa tem jeito de colher, movimento e lugar no mundo', () => {
  const tem = new Set(COLHEITA.map((c) => c.tipo)); assert.deepEqual([...tem].sort(), Object.keys(COLETA).sort());
  for (const [t, d] of Object.entries(COLETA)) { assert.ok(MATERIAIS[t], t); assert.ok(GOLPES[d.anim]?.ferr, `${t} sem ferramenta`); }
});
test('colher sempre termina, mesmo sem apertar nada, e o capricho rende', () => {
  for (const t in COLETA) {
    const nada = colher(t, () => false).k; assert.ok(nada.fim, t); assert.ok(nada.total < 6, `${t} demora ${nada.total}`); assert.equal(nada.bonus, 0, t);
    const d = COLETA[t], bom = colher(t, (k) => (d.jogo === 'golpes' ? !k.usou && k.t >= d.dur / 2 - 0.03 : d.jogo === 'puxar' ? Math.random() < 0.14 : Math.abs(k.agulha - k.centro) < 0.05)).k;
    assert.ok(bom.fim && bom.bonus > 0.3, `${t} ${bom.bonus}`); assert.ok(bom.total <= nada.total, t); assert.ok(bom.rende(0, () => 0) >= d.rende + 1); assert.equal(nada.rende(0, () => 0.99), d.rende);
  }
});
test('errar o tempo nao da bonus nem duas chances na mesma pancada', () => {
  const { k, ev } = colher('minerio', (q) => q.t < 0.1); assert.ok(ev.includes('erro')); assert.ok(!ev.includes('certo')); assert.equal(k.bonus, 0); assert.equal(k.golpes, COLETA.minerio.n);
});
