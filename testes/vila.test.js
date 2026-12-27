// A vila que cresce, os ataques e as casas com nivel e decoracao.
import assert from 'node:assert/strict';
import test from 'node:test';
import { IMOVEIS, NIVEIS_CASA, PARTES, SALAS, TINTAS, TOPOS, cabeNaSala, cabeNoQuintal, casaValida, custoDoNivel, depositoValido, encaixar, fichaDaCasa, impedeNivel, naCasa, niveisDe, noMapa, pecaDe, pedeDaPeca, quintalDe, salaDe, subirCasa, vagasDoBau } from '../src/casas.js';
import { AVISO, ondasDe } from '../src/cerco.js';
import { JARDIM, MATERIAIS, MOVEIS } from '../src/dados.js';
import { fichaDuelo } from '../src/duelo.js';
import { calcularFicha, novoHeroi, semente } from '../src/regras.js';
import { completar } from '../src/save.js';
import { Simulacao } from '../src/simulacao.js';
import { AGUA, CASAS, MURO, PORTOES, altura, colidir, mover, muro, noPortao, solidos } from '../src/terreno.js';
import { ESPERA_HORTA, LISTA_OBRAS, OBRAS, aguaDa, colherHorta, custoDe, doacaoDaRede, doar, doarDoHeroi, faltaPara, nivelDa, novaVila, trava, vilaDaSala, vilaValida } from '../src/vila.js';

const heroi = (nivel = 1) => Object.assign(novoHeroi({ nome: 'Teste', classe: 'guerreiro', aparencia: { visual: {} } }), { nivel });
const rico = (h) => { h.ouro = 1e6; for (const k in MATERIAIS) h.materiais[k] = 9999; return h; };

test('obras: da para chegar ao fim, em ordem, e cada nivel cobra e faz alguma coisa', () => {
  const h = rico(heroi(40)); let voltas = 0; while (LISTA_OBRAS.some((o) => custoDe(h.vila, o)) && voltas++ < 60) for (const o of LISTA_OBRAS) if (!trava(h.vila, o)) doarDoHeroi(h, o);
  for (const o of LISTA_OBRAS) { assert.equal(nivelDa(h.vila, o), OBRAS[o].niveis.length, o); assert.equal(OBRAS[o].faz.length, OBRAS[o].niveis.length, `${o}: um texto por nivel`); for (const c of OBRAS[o].niveis) for (const k in c) assert.ok(k === 'ouro' || MATERIAIS[k], `${o} pede ${k}`); } assert.deepEqual(h.vila.prog, {});
});
test('doar: so aceita o que falta, junta aos poucos e nada fica negativo', () => {
  const v = novaVila(), c = custoDe(v, 'centro'); assert.deepEqual(doar(v, 'centro', { ouro: -50, mel: 10 }).usou, {}); const [k, n] = Object.entries(c)[0]; doar(v, 'centro', { [k]: 1 }); assert.equal(faltaPara(v, 'centro')[k] || 0, n - 1);
  const r = doar(v, 'centro', Object.fromEntries(Object.entries(c).map(([m]) => [m, 1e6]))); assert.equal(r.usou[k] || 0, n - 1); assert.equal(r.subiu, 1); assert.equal(nivelDa(v, 'centro'), 1);
  const h = heroi(5); h.ouro = 3; h.materiais = { madeira: 2 }; doarDoHeroi(h, 'centro'); assert.ok(h.ouro >= 0 && (h.materiais.madeira || 0) >= 0);
});
test('vila que vem de fora: so passa o que existe', () => {
  const v = vilaValida({ n: { centro: 99, muralha: '2', constructor: 4, torres: -3 }, prog: { centro: { ouro: 5 }, __proto__: { x: 1 }, quartel: { ouro: 1e9, lixo: 3 } }, vitorias: 'x', sossego: 'sim' });
  assert.equal(v.n.centro, OBRAS.centro.niveis.length); assert.equal(v.n.muralha, 2); assert.equal(v.n.torres, 0); assert.ok(!Object.hasOwn(v.n, 'constructor')); assert.ok(!v.prog.centro); assert.ok(v.prog.quartel.ouro <= OBRAS.quartel.niveis[0].ouro && !v.prog.quartel.lixo); assert.equal(v.vitorias, 0); assert.equal(v.sossego, false);
  const w = novaVila(); assert.equal(doacaoDaRede(w, { o: 'constructor', u: { ouro: 5 } }), null); assert.equal(doacaoDaRede(w, { o: 'centro', u: { ouro: 'NaN' } }), null); assert.ok(doacaoDaRede(w, { o: 'centro', u: { ouro: 5, mel: 3 } }).usou.ouro === 5);
  const s = vilaDaSala([{ centro: 1, muralha: 3 }, null, { centro: 2 }]); assert.equal(s.centro, 2); assert.equal(s.muralha, 3);
});
test('horta: uma colheita por vez e so de material que existe', () => { const v = novaVila(); assert.equal(colherHorta(v, 1e13), null); v.n.horta = 2; const r = colherHorta(v, 1e13); assert.ok(r); for (const k in r) assert.ok(MATERIAIS[k], k); assert.equal(colherHorta(v, 1e13 + ESPERA_HORTA - 1), null); assert.ok(colherHorta(v, 1e13 + ESPERA_HORTA)); });

test('muralha: segura quem anda, menos nos portoes abertos', () => {
  muro.nivel = 3; const t = noPortao(PORTOES[0], -8, 9), p = { x: t.x, z: t.z }; for (let i = 0; i < 300; i++) { const d = Math.hypot(p.x, p.z), k = 1 + 0.12 / d; mover(p, p.x * k, p.z * k, 0.35); } assert.ok(Math.hypot(p.x, p.z) < MURO.raio + 1, 'atravessou o muro');
  for (const g of PORTOES) { const q = noPortao(g, -4), s = { x: q.x, z: q.z }; for (let i = 0; i < 120; i++) { const u = noPortao(g, -4 + i * 0.1); mover(s, u.x, u.z, 0.35); } assert.ok(Math.hypot(s.x, s.z) > MURO.raio + 2, `portao ${g.id} barrou`); } muro.nivel = 0;
});

test('ataque: avisa, vem em ondas pelos portoes e acaba; sem ninguem na vila, some', () => {
  const ev = [], s = new Simulacao({ rng: semente(3), emitir: (t, d) => t === 'cerco' && ev.push([s.t, d]) }); s.definirVila({ centro: 1, muralha: 1 }); muro.nivel = 1; s.jogador('a', { id: 'a', x: 0, z: 6, vivo: true, nivel: 6 }); s.atacarVila(6); let t0 = null, t = 0;
  while (t < 200 && !ev.some(([, d]) => d.fase === 'venceu')) { t += 0.05; s.passo(0.05); for (const e of [...s.inimigos.values()]) if (e.cerco) { t0 ??= s.t; assert.ok(altura(e.x, e.z) > AGUA - 0.2, 'nasceu na agua'); s.golpe('a', { id: e.id, d: e.vida + 1 }); } }
  assert.ok(t0 > AVISO - 1, `sem aviso (${t0})`); assert.equal(ev.filter(([, d]) => d.fase === 'onda').length, ondasDe(1)); assert.ok(ev.some(([, d]) => d.fase === 'venceu'));
  const f = [], q = new Simulacao({ rng: semente(4), emitir: (n, d) => n === 'cerco' && f.push(d.fase) }); q.definirVila({ centro: 0, muralha: 0 }); q.jogador('a', { id: 'a', x: 600, z: 6, vivo: true, nivel: 6 }); q.atacarVila(6); for (let i = 0; i < 1200 && !f.includes('sumiu'); i++) q.passo(0.05); assert.ok(f.includes('sumiu')); muro.nivel = 0;
});

test('casa: cada nivel vale a pena, cobra e da para pagar', () => {
  for (const m of [null, ...IMOVEIS]) {
    const h = rico(heroi(30)), c = m ? casaValida({}, m) : h.casa, L = niveisDe(m); if (m) h.casas = { [m.id]: c };
    for (let n = 1; n < L.length; n++) { const a = fichaDaCasa(c, m), v = vagasDoBau(h), p = custoDoNivel(c, m); assert.ok(p.ouro > 0); for (const k in p) assert.ok(k === 'ouro' || MATERIAIS[k], k); assert.ok(custoDoNivel(c, m, 25).ouro < p.ouro); assert.ok(subirCasa(h, c, m)); const b = fichaDaCasa(c, m); assert.ok(b.moveis >= a.moveis && b.fora > a.fora && vagasDoBau(h) > v, `${m?.id} ${n}`); }
    assert.equal(impedeNivel(h, c, m), 'Nível máximo'); assert.equal(subirCasa(h, c, m), false);
  }
  const pobre = heroi(5); pobre.ouro = 0; assert.ok(impedeNivel(pobre, pobre.casa)); assert.equal(subirCasa(pobre, pobre.casa), false); assert.equal(pobre.ouro, 0);
});
test('casa que cresce empurra os moveis de parede para a parede nova', () => {
  const h = rico(heroi(20)); h.casa.nivel = 2; h.casa.moveis.push(encaixar(SALAS[0], { t: 'quadro', x: 1, z: -3.9, r: 0 })); subirCasa(h, h.casa); const s = salaDe(h.casa), q = h.casa.moveis.find((m) => m.t === 'quadro'); assert.ok(Math.abs(q.z + s.f / 2) < 0.2 || Math.abs(Math.abs(q.x) - s.l / 2) < 0.2, JSON.stringify(q));
});
test('decoracao: a porta fica livre por dentro e por fora, e o quintal nao cai na agua', () => {
  const ids = new Set(); for (const t of [...Object.keys(MOVEIS), ...Object.keys(JARDIM)]) { assert.ok(!ids.has(t), `${t} repetido`); ids.add(t); const p = pecaDe(t); assert.ok(p.nome && p.preco >= 0, t); assert.equal(typeof pedeDaPeca(heroi(1), p), 'string'); }
  for (const s of SALAS) for (const [t, d] of Object.entries(MOVEIS)) if (d.raio) assert.equal(cabeNaSala(s, { t, x: 0, z: s.f / 2 - 0.8 }), false, `${t} tapou a porta`);
  for (const m of [null, ...IMOVEIS]) for (let n = 1; n <= niveisDe(m).length; n++) { const q = quintalDe(m, n); assert.equal(cabeNoQuintal(q, 0, q.casa.z1 + 1, 0.5), false, 'tapou a porta'); assert.equal(cabeNoQuintal(q, 0, 0, 0.3), false, 'dentro da casa'); let livres = 0; for (let x = -q.x; x <= q.x; x++) for (let z = q.z0; z <= q.z1; z++) livres += cabeNoQuintal(q, x, z, 0.4); assert.ok(livres >= fichaDaCasa({ nivel: n }, m).fora, `${m?.id} nivel ${n}: ${livres} lugares`); }
  for (const c of CASAS) for (const z of [-8, 4]) for (const x of [-6, 6]) { const p = noMapa(c, x, z); assert.ok(altura(p.x, p.z) > AGUA, 'quintal na agua'); const v = naCasa(c, p.x, p.z); assert.ok(Math.abs(v.x - x) < 1e-6 && Math.abs(v.z - z) < 1e-6); }
});
test('casa e deposito que vem de fora: so passa o que o jogo conhece', () => {
  const c = casaValida({ nivel: 99, parede: 'red', porta: '#00ff00', piso: 'javascript:1', topo: 'constructor', moveis: [{ t: 'cama', x: 1e9, z: 'a' }, { t: '__proto__' }, null], fora: Array.from({ length: 500 }, () => ({ t: 'ipe', x: 0, z: 0 })) });
  assert.equal(c.nivel, NIVEIS_CASA.length); assert.match(c.parede, /^#/); assert.equal(c.porta, '#00ff00'); assert.ok(!('piso' in c) && !('topo' in c)); assert.equal(c.moveis.length, 1); assert.ok(Math.abs(c.moveis[0].x) <= SALAS[2].l / 2); assert.equal(c.fora.length, NIVEIS_CASA.at(-1).fora);
  assert.deepEqual(depositoValido({ cama: 2, topo_galo: 1, topo_nenhum: 3, constructor: 5, lixo: 1, ipe: -4 }), { cama: 2, topo_galo: 1 }); for (const p in PARTES) for (const x of TINTAS[p]) assert.match(x, /^#[0-9a-f]{6}$/); assert.ok(Object.keys(TOPOS).length > 4);
});
test('heroi antigo, de antes das obras, abre com vila e casa novas sem perder nada', () => {
  const h = heroi(12); h.casa = { parede: '#cfd9e0', telhado: '#3f6fa8', moveis: [{ t: 'cama', x: 1, z: 1, r: 0 }], bau: [] }; delete h.vila; delete h.deposito; const n = completar(JSON.parse(JSON.stringify(h))); assert.equal(n.casa.parede, '#cfd9e0'); assert.equal(n.casa.moveis.length, 1); assert.deepEqual(n.casa.bau, []); assert.equal(n.casa.nivel, 1); assert.equal(n.vila.n.centro, 0); assert.deepEqual(n.deposito, {});
});
test('enfeite do quintal barra a passagem, e sai do caminho quando e guardado', () => { const c = CASAS[0], p = noMapa(c, 5, 3), q = { x: p.x, z: p.z }; solidos('casas', [{ ...p, raio: 1 }]); colidir(q, 0.35); assert.ok(Math.hypot(q.x - p.x, q.z - p.z) > 1.2); solidos('casas', []); const r = { x: p.x, z: p.z }; colidir(r, 0.35); assert.ok(Math.hypot(r.x - p.x, r.z - p.z) < 0.3); });
test('vila e casa nao entram no duelo', () => { const h = heroi(10), a = fichaDuelo(calcularFicha(h, []), 10, []), b = fichaDuelo(calcularFicha(h, [aguaDa(5), { nome: 'Churrasco dos guris', bonus: { dano: 5, vida: 5 } }]), 10, [aguaDa(5)]); for (const k of ['dano', 'vidaMax', 'defesa', 'critico']) assert.equal(a[k], b[k], k); });
