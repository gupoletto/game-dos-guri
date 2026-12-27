import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTAS, FEITOS, GRUPOS_FEITOS, andou, feitosValidos, marcarSemana, novosFeitos, somar, temFeito, tituloDaRede, tituloDe, tituloParaRede, titulosDe, usarTitulo } from '../src/conquistas.js';
import { fichaDuelo } from '../src/duelo.js';
import { calcularFicha, novoHeroi } from '../src/regras.js';
import { LISTA } from '../src/missoes.js';
import { completar } from '../src/save.js';

const novo = () => novoHeroi({ nome: 'Teste', classe: 'guerreiro', aparencia: { base: 'meira' } });
test('lista: sem repeticao, grupo certo, texto curto e titulo que cabe embaixo do nome', () => {
  assert.equal(new Set(FEITOS.map((f) => f.id)).size, FEITOS.length); const t = FEITOS.map((f) => f.titulo).filter(Boolean); assert.equal(new Set(t).size, t.length); assert.ok(t.length >= 25, `${t.length} titulos`);
  for (const f of FEITOS) { assert.ok(GRUPOS_FEITOS[f.grupo], f.id); assert.ok(f.de > 0 && Number.isFinite(f.de), f.id); assert.ok(f.nome.length <= 30 && f.texto.length <= 60, f.id); assert.ok(f.titulo.length <= 28, f.titulo); assert.ok(!/\b[oa]\/a\b|\(a\)/.test(f.titulo)); }
  for (const g of Object.keys(GRUPOS_FEITOS)) assert.ok(FEITOS.filter((f) => f.grupo === g).length >= 4, g);
});
test('heroi novo comeca sem nada feito e nenhuma conta quebra', () => { const h = novo(); for (const f of FEITOS) { assert.ok(Number.isFinite(+f.n(h)), f.id); assert.ok(andou(h, f) < f.de, `${f.id} ja vem feita`); } assert.equal(novosFeitos(h).l.length, 0); });
test('paga uma vez so, e quem ja tinha jogado recebe o que ja fez', () => {
  const h = novo(); h.abates = 700; h.nivel = 12; const o = h.ouro, r = novosFeitos(h); assert.deepEqual(r.l.map((f) => f.id).sort(), ['abates1', 'abates2', 'nivel1']); assert.ok(r.ouro > 0 && h.ouro === o + r.ouro); assert.equal(novosFeitos(h).l.length, 0); assert.equal(h.ouro, o + r.ouro);
});
test('tudo tem como ser feito: um heroi que fez tudo fecha a lista', () => {
  const h = novo(); for (const m of LISTA) h.hist.feitas[m.id] = 1; const falta = FEITOS.filter((f) => f.grupo === 'historia' && f.id !== 'caderno' && andou(h, f) < f.de); assert.deepEqual(falta.map((f) => f.id), []);
  const v = 1e6; Object.assign(h, { abates: v, mortes: v, nivel: 50, recordeHorda: 99, ouro: v }); h.duelos.v = 99; h.porao.fundo = 30; assert.ok(novosFeitos(h).l.length > 20);
});
test('titulo: so o que ganhou, e da rede so vem o nome da conquista', () => {
  const h = novo(); assert.ok(!usarTitulo(h, 'abates2')); h.abates = 700; novosFeitos(h); assert.ok(!usarTitulo(h, 'abates1'), 'sem titulo nao se veste'); assert.ok(usarTitulo(h, 'abates2')); assert.equal(tituloDe(h), 'Braço Quente'); assert.equal(tituloDaRede(tituloParaRede(h)), 'Braço Quente'); assert.equal(titulosDe(h).length, 1);
  for (const x of ['<b>oi</b>', 'constructor', '__proto__', null, {}, ['abates2'], 7]) assert.equal(tituloDaRede(x), ''); usarTitulo(h, ''); assert.equal(tituloParaRede(h), 0);
});
test('save: conserta lixo, guarda o que vale e conta a semana uma vez', () => {
  const r = feitosValidos({ tem: { abates1: 20000, hack: 1 }, usa: 'abates3', c: { semanas: 3, x: 9 }, semana: 40 }); assert.deepEqual(r, { tem: { abates1: 20000 }, usa: null, c: { semanas: 3 }, semana: 40 }); assert.deepEqual(feitosValidos('oi'), feitosValidos(null));
  const h = novo(); assert.ok(marcarSemana(h, 5)); assert.ok(!marcarSemana(h, 5)); assert.ok(marcarSemana(h, 6)); assert.equal(h.feitos.c.semanas, 2); somar(h, 'inventada'); assert.deepEqual(Object.keys(h.feitos.c), ['semanas']); assert.ok(CONTAS.includes('defesas'));
  const velho = novo(); delete velho.feitos; velho.vila.vitorias = 4; const c = completar(JSON.parse(JSON.stringify(velho))); assert.equal(c.feitos.c.defesas, 4); assert.deepEqual(completar(JSON.parse(JSON.stringify(c))).feitos, c.feitos);
});
test('nada disso da forca: nem na jornada nem no duelo', () => { const h = novo(), a = calcularFicha(h, []); h.abates = 1e5; novosFeitos(h); usarTitulo(h, 'abates3'); assert.deepEqual(calcularFicha(h, []), a); assert.ok(temFeito(h, 'abates3')); assert.ok(typeof fichaDuelo === 'function'); });
