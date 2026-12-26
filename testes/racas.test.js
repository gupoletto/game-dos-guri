// Racas: numeros equilibrados, troca que nao estraga a aparencia e conferencia do que vem da rede.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AFIXOS, APARENCIA, CLASSES, RACAS, TALENTOS, porte, racaDe } from '../src/dados.js';
import { PESSOAS } from '../src/historia/pessoas.js';
import { aparenciaValida } from '../src/pontos.js';
import { calcularFicha, novoHeroi, poderDe } from '../src/regras.js';
import { mudarRaca } from '../src/raca.js';

const ap = (x = {}) => ({ pele: '#e0a884', barba: 'nenhum', altura: 1, ...x });

test('as quatro racas pedidas existem, com texto, porte e pele', () => {
  assert.deepEqual(Object.keys(RACAS), ['humano', 'anao', 'elfo', 'orc']);
  for (const r of Object.values(RACAS)) { assert.ok(r.nome && r.desc && r.vantagem && r.pele.length >= 6 && r.pele.every((c) => /^#[0-9a-f]{6}$/.test(c))); assert.ok(r.corpo.every((v) => v > 0.7 && v < 1.4)); for (const k in r.bonus) assert.ok(k in AFIXOS || Object.values(TALENTOS).some((t) => k in t.bonus), k); }
  assert.ok(porte(ap({ raca: 'anao' })) < porte(ap()) && porte(ap()) < porte(ap({ raca: 'orc' })) && porte(ap({ raca: 'orc' })) < porte(ap({ raca: 'elfo' })));
});

test('nenhuma raca e muito mais forte que a outra', () => {
  for (const classe in CLASSES) for (const nivel of [1, 20, 50]) { const p = Object.keys(RACAS).map((raca) => { const h = novoHeroi({ nome: 'T', classe, aparencia: ap({ raca }) }); h.nivel = nivel; return poderDe(calcularFicha(h)); }); assert.ok(Math.max(...p) / Math.min(...p) < 1.13, `${classe} ${nivel}: ${p}`); }
});

test('trocar de raca e voltar devolve a pele e a barba', () => {
  for (const pele of ['#fbe0cc', '#c98a60', '#123456']) for (const r of ['anao', 'elfo', 'orc']) { const a = ap({ pele }); mudarRaca(a, r); assert.equal(racaDe(a), r); if (r === 'orc') assert.ok(RACAS.orc.pele.includes(a.pele)); if (r === 'anao') assert.equal(a.barba, 'trancada'); mudarRaca(a, 'humano'); assert.equal(a.barba, 'nenhum'); assert.equal(a.pele, pele); }
  const b = ap({ barba: 'bigode_cheio' }); mudarRaca(b, 'anao'); assert.equal(b.barba, 'bigode_cheio'); mudarRaca(b, 'inventada'); assert.equal(racaDe(b), 'anao');
  const c = ap(); mudarRaca(c, 'orc'); mudarRaca(c, 'anao'); mudarRaca(c, 'orc'); mudarRaca(c, 'elfo'); assert.equal(c.pele, '#e0a884');
});

test('raca inventada na rede vira humano; heroi antigo continua valendo', () => {
  for (const raca of [undefined, null, 'dragao', '__proto__', 'constructor', {}, 3]) assert.equal(aparenciaValida({ raca }).raca, 'humano');
  assert.equal(aparenciaValida({ raca: 'orc' }).raca, 'orc'); assert.equal(porte(undefined), 1);
  assert.ok(calcularFicha(novoHeroi({ nome: 'Velho', classe: 'mago', aparencia: { pele: '#fff' } })).vidaMax > 0);
});

test('gente da historia usa raca e barba que existem', () => { for (const p of Object.values(PESSOAS)) if (p.ap) { assert.ok(!p.ap.raca || p.ap.raca in RACAS, p.nome); assert.ok(p.ap.barba in APARENCIA.barba, p.nome); } });
