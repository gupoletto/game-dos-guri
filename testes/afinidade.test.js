// O jeito de cada classe: magia preferida, embalo, dom e elemento de arma.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DOM, JEITO, classeDoJeito, jeitoComMagia, jeitoDe, quemGosta } from '../src/afinidade.js';
import { AFIXOS, CLASSES, FESTAS, HABILIDADES, RANK_MAX } from '../src/dados.js';
import { fichaDuelo } from '../src/duelo.js';
import { ENCANTOS } from '../src/encantos.js';
import { GRAU_MAX, MAGIAS, ORDEM, danoDoJeito, grauDe, manaDaMagia, nivelDaMagia, proximoGrau, usosPara } from '../src/magias.js';
import { apoioDaRede, calcularFicha, classeDe, criarItem, multHabilidade, novoHeroi, poderDe, semente } from '../src/regras.js';

const heroi = (classe) => novoHeroi({ nome: 'T', classe, aparencia: {} });
test('toda classe tem jeito completo, e toda magia combina com alguem', () => {
  assert.deepEqual(Object.keys(DOM).sort(), Object.keys(CLASSES).sort());
  for (const [c, J] of Object.entries(DOM)) { assert.ok(J.magias.length >= 2 && J.magias.every((m) => MAGIAS[m]), c); assert.ok(J.armas.every((a) => ENCANTOS[a]), c); for (const b of [J.dom.bonus, J.embalo.bonus]) for (const k in b) assert.ok(AFIXOS[k], `${c}: ${k}`); assert.ok(J.embalo.nome && J.embalo.diz && J.embalo.icone && J.embalo.dura <= 12 && J.dom.diz, c); }
  for (const id of ORDEM) assert.ok(quemGosta(id).length, id); assert.equal(new Set(Object.values(DOM).map((J) => J.embalo.nome)).size, Object.keys(DOM).length);
});
test('o que foi pedido: ladino ganha critico, guerreiro ganha dano, paladino tem o dele', () => { assert.ok(DOM.ladino.embalo.bonus.critico >= 20 && DOM.ladino.dom.bonus.critico > 0); assert.ok(DOM.guerreiro.embalo.bonus.dano >= 15 && DOM.guerreiro.dom.bonus.dano > 0); assert.ok(DOM.paladino.magias.includes('luz') && DOM.paladino.embalo.escudo); });
test('magia preferida abre antes, bate mais, gasta menos e sobe mais rapido', () => {
  const l = heroi('ladino'), g = heroi('guerreiro');
  for (const id of ORDEM) { const a = jeitoComMagia(l, id); assert.equal(nivelDaMagia(l, id), Math.max(1, MAGIAS[id].nivel - (a ? JEITO.nivel : 0))); assert.equal(danoDoJeito(l, id), a ? JEITO.magia : 1); assert.ok(a ? manaDaMagia(l, id) < MAGIAS[id].mana : manaDaMagia(l, id) === MAGIAS[id].mana); }
  l.magias = { raio: 0 }; g.magias = { raio: 0 }; let antes = 0; for (let n = 0; n <= 170; n++) { l.magias.raio = g.magias.raio = n; assert.ok(grauDe(l, 'raio') >= grauDe(g, 'raio')); antes += grauDe(l, 'raio') > grauDe(g, 'raio'); } assert.ok(antes > 60); assert.equal(grauDe(l, 'raio'), GRAU_MAX); assert.equal(proximoGrau(l, 'raio'), null);
  for (let g2 = 1; g2 < GRAU_MAX; g2++) assert.ok(usosPara(l, 'raio', g2) > usosPara(l, 'raio', g2 - 1));
});
test('classe propria herda o jeito pelo atributo, e classe desconhecida nao quebra', () => { const h = (attr) => ({ classe: 'propria', classePropria: { attr } }); assert.equal(classeDoJeito(h('destreza')), 'ladino'); assert.equal(classeDoJeito(h('inteligencia')), 'mago'); for (const x of [null, {}, { classe: 'constructor' }, h('nada')]) assert.ok(jeitoDe(x).embalo); });
test('nenhuma classe fica muito acima das outras, com ou sem embalo', () => {
  for (const nivel of [10, 30, 50]) for (const emb of [false, true]) { const p = Object.keys(CLASSES).map((c) => { const h = heroi(c); h.nivel = nivel; const a = classeDe(h).attr; h.atributos[a] += nivel * 2; h.atributos.vitalidade += nivel; for (const q of ['arma', 'peito', 'pernas', 'pes']) h.equip[q] = criarItem({ nivel, raridade: 1, slot: q, base: q === 'arma' ? classeDe(h).arma : undefined, rng: semente(5) }), h.equip[q].bonus = {}; const f = calcularFicha(h, emb ? [DOM[c].embalo] : []); return [c, poderDe({ ...f, cadencia: f.cadencia * (f.arma.vale || 1) })]; }), m = p.reduce((s, x) => s + x[1], 0) / p.length; for (const [c, v] of p) assert.ok(v / m > 0.6 && v / m < 1.5, `${c} nv ${nivel}: ${(v / m).toFixed(2)}`); }
});
test('os pontos de atributo do Paladino batem com os do Guerreiro, e as habilidades existem', () => { const s = (c) => Object.values(CLASSES[c].atributos).reduce((a, b) => a + b, 0); assert.equal(s('paladino'), s('guerreiro')); const ja = new Set(); for (const c of Object.values(CLASSES)) for (const h of c.habs) { assert.ok(HABILIDADES[h] && !ja.has(h), h); ja.add(h); } });
test('o jeito da classe nao entra no duelo', () => { const f = Object.keys(CLASSES).map((c) => { const h = heroi(c), x = fichaDuelo(calcularFicha(h), 20); return JSON.stringify([x.vidaMax, x.dano, x.critico, x.defesa, x.velocidade, x.manaMax, x.curaBase]); }); assert.equal(new Set(f).size, 1, [...new Set(f)].join(' | ')); });
test('apoio de outro jogador: o de verdade passa inteiro, o adulterado nao', () => {
  const m = multHabilidade('', RANK_MAX), certo = [...Object.values(HABILIDADES).filter((h) => h.tipo === 'apoio' && h.grupo && h.bonus).map((h) => ({ ...h, bonus: Object.fromEntries(Object.entries(h.bonus).map(([k, v]) => [k, Math.round(v * m * 10) / 10])) })), DOM.clerigo.embalo, ...Object.values(FESTAS)];
  assert.ok(certo.length >= 7); for (const a of certo) { const r = apoioDaRede(JSON.parse(JSON.stringify({ nome: a.nome, bonus: a.bonus, dura: a.dura, cor: a.cor, icone: a.icone, raio: a.raio })), 500); assert.deepEqual([r.nome, r.bonus, r.dura, r.icone], [a.nome, a.bonus, a.dura, a.icone]); }
  assert.deepEqual([apoioDaRede({ cura: 90, raio: 12 }, 500).cura, apoioDaRede({ escudo: 1e9 }, 500).escudo], [90, 500]);
  const f = apoioDaRede({ nome: 'Graça', bonus: { dano: 1e9, regen: 1e9, defesa: NaN }, dura: Infinity, cor: 'x"><img>', icone: '<img>', raio: 1e9 }, 500); assert.deepEqual(f.bonus, { regen: 2 }); assert.ok(f.dura <= 12 && f.raio <= 16 && f.cor === '#ffd24a' && f.icone === 'HeartPulse');
  for (const x of [null, 5, 'oi', [], {}, { cura: NaN }, { cura: -50 }, { cura: '9' }, { nome: 'Inventado', bonus: { dano: 50 } }, { nome: '__proto__', bonus: { dano: 5 } }]) assert.equal(apoioDaRede(x, 500), null);
});
