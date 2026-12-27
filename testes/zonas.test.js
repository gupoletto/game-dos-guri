// Varal de Cima e Sereno Velho: da para andar, voar, respirar, entrar e sair, e nada do mapa de sempre muda.
import assert from 'node:assert/strict';
import test from 'node:test';
import { AR, CORRENTES, POLEIROS, poleiroSob, passoNoAr } from '../src/alto.js';
import { INIMIGOS } from '../src/dados.js';
import { ALEM } from '../src/historia/alem.js';
import { PESSOAS } from '../src/historia/pessoas.js';
import { MISSOES, acontecer, alvosDe, comecar, consertarHist, jaTem } from '../src/missoes.js';
import { novoHeroi } from '../src/regras.js';
import { ACAMPAMENTOS, AGUA, BAUS, PORTAIS, altura, colidir, dentroDeCasa, mover, neveEm, nomeDoLugar, piso } from '../src/terreno.js';
import { noFundo } from '../src/historia/lugares.js';
import { noMar } from '../src/ilhas.js';
import { AROS, AR_LAGO, RAIO_ARO, LISTA_ZONAS, MURAIS, NUVENS, PONTES, RESPIROS, SOPROS, ZONAS, capacete, noAlem, respirar, respiroPerto, soprar, zonaEm } from '../src/zonas.js';

const { hypot, sin, cos, PI, atan2 } = Math, C = ZONAS.ceu, L = ZONAS.lago, heroi = () => Object.assign(novoHeroi({ nome: 'Teste', classe: 'guerreiro', aparencia: {} }), { nivel: 25 });
const anda = (p, x, z, passo = 0.12, teima = 900) => { for (let i = 0; i < teima && hypot(x - p.x, z - p.z) > 1.2; i++) { const a = atan2(x - p.x, z - p.z) + (i % 50 > 36 ? 1.1 * (Math.floor(i / 50) % 2 ? 1 : -1) : 0); mover(p, p.x + sin(a) * passo, p.z + cos(a) * passo, 0.35); } return hypot(x - p.x, z - p.z) <= 1.3; };

/** Gira dentro de uma corrente, do jeito que se sobe jogando. */
const circula = (n, c) => { const d = hypot(c.x - n.x, c.z - n.z); return d > 2.2 ? atan2(c.x - n.x, c.z - n.z) : n.r + 1.4; };

test('as zonas ficam fora do mapa e nao se confundem com casa, poco nem mar', () => {
  for (const q of LISTA_ZONAS) { assert.ok(noAlem(q.x)); assert.equal(zonaEm(q.x), q); assert.ok(!dentroDeCasa(q.x) && !noFundo(q.x) && !noMar(q.x, q.z)); assert.equal(neveEm(q.x, q.z), 0); assert.ok(q.nome && q.dito && !/—/.test(q.dito)); const d = q.porta; assert.ok(!noAlem(d.x) && Math.abs(d.x) < 420); }
  assert.ok(dentroDeCasa(1100) && noFundo(2000) && !noAlem(2000)); assert.equal(zonaEm(0), null); assert.equal(nomeDoLugar(C.x, C.z), 'Varal de Cima'); assert.equal(nomeDoLugar(L.x, L.z + 20), 'Sereno Velho'); assert.equal(nomeDoLugar(L.x, L.z - 50), 'A Torneira');
});
test('no ceu: toda ilha com ponte se alcanca a pe, as cordas seguram e o vazio e vazio', () => {
  const ligadas = new Set(['praca']); for (const p of PONTES) { ligadas.add(p.a); ligadas.add(p.b); const meio = { x: p.x0 + p.s * p.comp * 0.5, z: p.z0 + p.c * p.comp * 0.5 }, q = { ...meio }; for (let i = 0; i < 40; i++) mover(q, q.x + p.c * 0.1, q.z - p.s * 0.1, 0.35, true); assert.ok(altura(q.x, q.z) > 0, `${p.a}-${p.b}: caiu da ponte`); let v = altura(p.x0 - p.s, p.z0 - p.c); for (let t = 0; t <= p.comp + 1; t += 0.4) { const h = altura(p.x0 + p.s * t, p.z0 + p.c * t); assert.ok(Math.abs(h - v) < 0.85, `${p.a}-${p.b}: degrau de ${(h - v).toFixed(2)} em ${t.toFixed(1)}`); v = h; } }
  assert.deepEqual([...ligadas].sort(), ['bosque', 'estatuas', 'pipas', 'praca', 'raios', 'rua']); const p = { x: C.x, z: C.z + 8 };
  for (const b of PONTES) { const n = NUVENS.find((o) => o.id === b.a), q = b.a === 'praca' ? { x: C.x, z: C.z + 4 } : { x: b.x0 - b.s * 3, z: b.z0 - b.c * 3 }; assert.ok(n && anda(q, b.x0 - b.s * 1.5, b.z0 - b.c * 1.5), `${b.a} ate ${b.b}`); assert.ok(anda(q, b.x1 + b.s * 2, b.z1 + b.c * 2, 0.12, 1500), `ponte ate ${b.b}, parou em ${(q.x - C.x).toFixed(0)},${(q.z - C.z).toFixed(0)}`); }
  assert.ok(altura(p.x, p.z) > 9); assert.ok(altura(C.x + 60, C.z - 60) < -10); assert.ok(piso(C.x + 60, C.z - 60) >= AGUA); for (const n of NUVENS) assert.ok(altura(n.x, n.z) > n.y - 1.2, n.id);
});
test('no lago: a cidade inteira se alcanca a pe, e o barranco segura', () => {
  const p = { x: L.chega.x, z: L.chega.z }; for (const m of MURAIS) { const x = m.x + sin(m.r) * 1.7, z = m.z + cos(m.r) * 1.7, q = { x: L.x, z: L.z + 9 }; assert.ok(altura(x, z) >= 0); const s = colidir({ x, z }, 0.35); assert.ok(hypot(s.x - x, s.z - z) < 0.5, 'mural tapado'); void q; }
  assert.ok(anda(p, L.x + 3.6, L.z + 12, 0.12, 2500), `parou em ${(p.x - L.x).toFixed(0)},${(p.z - L.z).toFixed(0)}`); assert.ok(anda(p, L.x + 4.5, L.z - 6, 0.12, 2500)); assert.ok(anda(p, L.x, L.z - 40, 0.12, 2500), `parou em ${(p.x - L.x).toFixed(0)},${(p.z - L.z).toFixed(0)}`); assert.ok(anda(p, L.x, L.z - 56.6, 0.12, 2500), 'nao chega na torneira');
  const f = { x: L.x + 60, z: L.z }; for (let i = 0; i < 400; i++) mover(f, f.x + 0.2, f.z, 0.35, true); assert.ok(hypot(f.x - L.x, f.z - L.z) <= L.raio, 'saiu do lago'); for (let i = 0; i < 300; i++) { const a = i * 2.4, d = (i / 300) * L.raio; assert.ok(altura(L.x + cos(a) * d, L.z + sin(a) * d) >= 0); }
});
test('bichos, baus, portais e pessoas estao em chao firme e livre', () => {
  for (const a of ACAMPAMENTOS.filter((x) => x.zona)) { assert.ok(altura(a.x, a.z) > AGUA); for (const t of [...a.tipos, a.chefe].filter(Boolean)) { const d = INIMIGOS[t]; assert.ok(d && !d.agua, t); assert.ok(d.fraco?.length && d.solta); } if (a.chefe) assert.ok(INIMIGOS[a.chefe].chefe); }
  for (const q of LISTA_ZONAS) { assert.equal(ACAMPAMENTOS.filter((a) => a.zona === q.id && a.chefe).length, 1); assert.ok(BAUS.filter((b) => b.zona === q.id).length >= 4); const p = PORTAIS.find((x) => x.id === q.id); assert.ok(p?.zona && altura(p.x, p.z) > AGUA); const s = colidir({ x: p.x, z: p.z + 2 }, 0.35); assert.ok(altura(s.x, s.z) > AGUA); }
  for (const b of BAUS.filter((x) => x.zona)) assert.ok(altura(b.x, b.z) > AGUA);
  for (const id of ['celeste', 'pipo', 'nestor', 'olegario']) { const p = PESSOAS[id], s = colidir({ x: p.x, z: p.z }, 0.3); assert.ok(hypot(s.x - p.x, s.z - p.z) < 0.25, `${id} preso`); assert.ok(altura(p.x, p.z) > AGUA + 0.2, id); }
  for (const m of ALEM) for (const e of m.etapas) for (const p of e.pontos || []) { assert.ok(altura(p.x, p.z) > AGUA, `${m.id} no vazio`); const s = colidir({ x: p.x, z: p.z }, 0.35); assert.ok(hypot(s.x - p.x, s.z - p.z) < p.r, `${m.id} tapado`); }
});
test('da para subir ate o ceu pela corrente, mesmo com as primeiras asas', () => {
  const q = C.porta, s = CORRENTES.find((c) => c.zona === 'ceu'); assert.ok(s && hypot(s.x - q.x, s.z - q.z) < 0.1 && s.topo > AR.teto); assert.ok(!CORRENTES.some((c) => c !== s && !noAlem(c.x) && hypot(c.x - s.x, c.z - s.z) < c.raio + s.raio + 4));
  const n = { x: q.x, z: q.z + 3, y: altura(q.x, q.z) + 2, r: 0, vy: 2, vel: 6, giro: 0, modo: 'plana' }; let t = 0; for (; t < 60 && n.y < 64; t += 1 / 30) { const a = circula(n, q); passoNoAr(n, 1, sin(a), cos(a), 1 / 30, t); } assert.ok(n.y >= 64, `parou em ${n.y.toFixed(0)} m`); assert.ok(hypot(n.x - q.x, n.z - q.z) < q.raio * 1.9);
});
test('a prova dos dez aros se completa com qualquer asa, dentro do tempo, e ninguem bate o recorde do Altino', () => { for (const asas of [1, 3, 5]) {
  const s = SOPROS.find((x) => x.id === 'ceu_pipas'), e = MISSOES.get('m_ceu3').etapas[0]; assert.equal(e.aros, AROS); const n = { x: s.x, z: s.z, y: s.base + 2, r: 0, vy: 2, vel: 6, giro: 0, modo: 'plana' }; let t = 0, k = 0, espera = 0, pior = 0, ini = 0;
  for (; t < 120 && k < AROS.length; t += 1 / 30) {
    const a = AROS[k], sobe = !k && n.y < a[2], alvo = sobe ? circula(n, s) : atan2(a[0] - n.x, a[1] - n.z); const r = passoNoAr(n, asas, sin(alvo), cos(alvo), 1 / 30, t); assert.ok(r !== 'chao' && r !== 'agua', `caiu antes do aro ${k + 1} (${(n.x - C.x).toFixed(0)}, ${(n.z - C.z).toFixed(0)}, y ${n.y.toFixed(0)}; aro y ${a[2]})`); espera += 1 / 30;
    if (hypot(a[0] - n.x, a[1] - n.z, a[2] - (n.y + 0.9)) < RAIO_ARO) { if (k) pior = Math.max(pior, espera); else ini = t; soprar(n, k++, t); espera = 0; }
  }
  assert.equal(k, AROS.length, `parou no aro ${k}`); assert.ok(pior < e.tempo - 3, `leva ${pior.toFixed(1)} s entre dois aros`); assert.ok(t - ini > 13, `recorde de 11 s ameacado: ${(t - ini).toFixed(1)}`);
} });
test('ar no fundo: o capacete vem do Nestor, os respiros bastam e o tempo cresce', () => {
  const h = consertarHist(null); assert.equal(capacete(h), 0); h.ativas.m_lago1 = { etapa: 1, n: 0, ok: [] }; assert.equal(capacete(h), 1); h.feitas.m_lago1 = 1; assert.equal(capacete(h), 1); h.feitas.m_lago3 = 1; assert.equal(capacete(h), 2);
  let ar = 100, t = 0; while (ar > 0 && t < 999) { ar = respirar(ar, 1, false, 0.1); t += 0.1; } assert.ok(Math.abs(t - AR_LAGO.tempo[1]) < 1); assert.equal(respirar(0, 1, true, 5), 100); assert.ok(AR_LAGO.tempo[0] < AR_LAGO.tempo[1] && AR_LAGO.tempo[1] < AR_LAGO.tempo[2]);
  let pior = 0; for (let i = 0; i < 2000; i++) { const a = i * 2.399, d = Math.sqrt(i / 2000) * (L.raio - 4), x = L.x + cos(a) * d, z = L.z + sin(a) * d; pior = Math.max(pior, Math.min(...RESPIROS.map((r) => hypot(r.x - x, r.z - z)))); } assert.ok(pior / 4 < AR_LAGO.tempo[1] * 0.5, `respiro a ${pior.toFixed(0)} m`); assert.ok(respiroPerto(RESPIROS[0].x, RESPIROS[0].z));
});
test('missoes: chegar conta uma vez so, o alvo certo aparece, e quem ja foi nao repete', () => {
  const h = heroi(), e = MISSOES.get('m_ceu1').etapas[0]; h.hist.feitas.m_alto4 = 1; comecar(h, 'm_ceu1'); assert.equal(jaTem(h, e), 0); assert.deepEqual(alvosDe(h, 'm_ceu1', { x: 0, z: 0 }), [{ x: C.porta.x, z: C.porta.z, r: C.porta.raio }]); h.hist.achados.push('l_ceu'); const l = acontecer(h, 'chegar', 'ceu'); assert.ok(l[0].pronta); assert.equal(jaTem(h, e), 1);
  const g = PESSOAS.altino; assert.equal(g.muda({}, {}), null); assert.ok(noAlem(g.muda({}, { m_ceu5: { etapa: 2 } }).x)); assert.equal(g.muda({ m_ceu5: 1 }, {}), null);
});
test('poleiros do ceu sao pisaveis', () => { const l = POLEIROS.filter((p) => noAlem(p.x)); assert.ok(l.length >= 8); for (const p of l) assert.equal(poleiroSob(p.x, p.y + 0.3, p.y - 0.1, p.z), p); });
