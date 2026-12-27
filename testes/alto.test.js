// Gancho, asas e luvas: da para usar, custa o justo, nada atravessa morro e nada vindo da rede passa sem conferir.
import assert from 'node:assert/strict';
import test from 'node:test';
import { APARELHOS, AR, CORRENTES, MODOS, NIVEL_ALTO, PANOS, POLEIROS, POLEIRO_DE, RAIO_POLEIRO, TOPO_ALTO, TOTAL_PENAS, altoDaRede, altoNovo, altoParaRede, altoValido, asasDaRede, caminho, danoDaQueda, duraPuxada, encostado, escalarTronco, folegoMax, forcaDoMergulho, gastoDaEscalada, melhorarAlto, mirarGancho, passoNoAr, penasDe, poleiroSob, ventoEm } from '../src/alto.js';
import { MATERIAIS } from '../src/dados.js';
import { fichaDuelo } from '../src/duelo.js';
import { PESSOAS } from '../src/historia/pessoas.js';
import { TREINO } from '../src/historia/lugares.js';
import { MISSOES, acontecer, andamento, avancar, comecar, etapaDe, alvosDe } from '../src/missoes.js';
import { calcularFicha, novoHeroi } from '../src/regras.js';
import { completar } from '../src/save.js';
import { AGUA, NPCS, altura, colidir } from '../src/terreno.js';

const { hypot, sin, cos, PI, atan2 } = Math, heroi = (nivel = 20) => Object.assign(novoHeroi({ nome: 'Teste', classe: 'guerreiro', aparencia: {} }), { nivel });
const voa = (n, asas, dx, dz, s, passo = 1 / 30) => { let t = 0; for (; t < s; t += passo) { const r = passoNoAr(n, asas, dx, dz, passo, t); if (r === 'chao' || r === 'agua') return { r, t }; } return { r: '', t }; };

test('precos e niveis: todo aparelho sobe ate o fim, cada nivel melhora e material existe', () => {
  assert.equal(NIVEL_ALTO.length, TOPO_ALTO + 1);
  for (const [k, o] of Object.entries(APARELHOS)) {
    assert.equal(o.custos.length, TOPO_ALTO + 1, k); for (let n = 2; n <= TOPO_ALTO; n++) { assert.ok(o.custos[n].ouro > (o.custos[n - 1].ouro || 0), `${k} ${n}`); for (const m in o.custos[n]) assert.ok(m === 'ouro' || MATERIAIS[m], `${k} ${m}`); }
    const h = heroi(40); assert.ok(melhorarAlto(h, k)); h.alto[k] = 1; assert.match(melhorarAlto(h, k), /Falta/); h.ouro = 1e6; for (const m in MATERIAIS) h.materiais[m] = 999; for (let n = 2; n <= TOPO_ALTO; n++) assert.equal(melhorarAlto(h, k), ''); assert.equal(h.alto[k], TOPO_ALTO); assert.equal(melhorarAlto(h, k), 'No máximo'); assert.ok(h.ouro < 1e6 && Object.values(h.materiais).every((q) => q >= 0));
  }
  const G = APARELHOS.gancho, A = APARELHOS.asas, L = APARELHOS.luvas; for (let n = 2; n <= TOPO_ALTO; n++) assert.ok(G.alcance[n] > G.alcance[n - 1] && G.recarga[n] < G.recarga[n - 1] && A.vel[n] > A.vel[n - 1] && A.desce[n] < A.desce[n - 1] && L.sobe[n] > L.sobe[n - 1] && L.gasta[n] < L.gasta[n - 1]); assert.equal(melhorarAlto(heroi(), 'constructor'), 'Primeiro ganhe esse aparelho com o Altino');
});
test('poleiros: nome unico, pisaveis, espalhados, fora da agua e longe um do outro', () => {
  assert.ok(POLEIROS.length > 90 && TOTAL_PENAS === POLEIROS.length - 1, `${POLEIROS.length}`); assert.ok(TOTAL_PENAS >= PANOS.at(-1)[1] * 2); const quadras = new Set();
  for (const p of POLEIROS) {
    assert.match(p.id, /^[a-z0-9_]{1,18}$/); assert.equal(POLEIRO_DE.get(p.id), p); assert.ok(RAIO_POLEIRO[p.tipo], p.id); assert.ok(p.y - p.chao > 2.5 && p.y < AR.teto - 20, `${p.id} ${p.y}`); assert.ok(p.y > altura(p.x, p.z) + 1.5, p.id); assert.ok(poleiroSob(p.x, p.y + 0.3, p.y - 0.1, p.z) === p, p.id); quadras.add(`${Math.floor(p.x / 140)}_${Math.floor(p.z / 140)}`);
    assert.ok(!POLEIROS.some((o) => o !== p && hypot(o.x - p.x, o.z - p.z) < 14.9), p.id);
  }
  assert.ok(quadras.size > 25, `${quadras.size} quadras`); for (const id of ['treino', 'moinho']) assert.ok(POLEIRO_DE.has(id), id);
});
test('todo poleiro e alcancavel com o primeiro gancho, ou com luvas ou asas, por quem chega andando', () => {
  const sem = POLEIROS.filter((p) => { if (p.pe) return false; for (let k = 0; k < 16; k++) for (const d of [4, 7, 10, 14]) { const x = p.x + d * sin(k * PI / 8), z = p.z + d * cos(k * PI / 8), y = Math.max(altura(x, z), AGUA) + 1; if (hypot(d, p.y - y) <= APARELHOS.gancho.alcance[2] && mirarGancho(x, y, z, atan2(p.x - x, p.z - z), APARELHOS.gancho.alcance[2])) return false; } return true; });
  assert.deepEqual(sem.map((p) => p.id), []); const alto = POLEIROS.filter((p) => p.pe && p.y - p.chao > APARELHOS.gancho.alcance[2]); assert.ok(alto.length < 12, `${alto.length} so com gancho melhor`);
});
test('gancho: escolhe o que a pessoa olha, respeita o alcance, e a puxada chega em pe', () => {
  const t = POLEIRO_DE.get('treino'), x = t.x + 10, z = t.z, y = altura(x, z) + 1, r = atan2(t.x - x, t.z - z); assert.equal(mirarGancho(x, y, z, r, APARELHOS.gancho.alcance[1]), t); assert.equal(mirarGancho(x, y, z, r + PI, APARELHOS.gancho.alcance[1]), null); assert.equal(mirarGancho(x + 60, y, z, r, 19), null); assert.equal(mirarGancho(x, y, z, r, 38, 'treino') === t, false);
  const de = { x, y, z }, fim = caminho(de, t, 1), meio = caminho(de, t, 0.8); assert.ok(hypot(fim.x - t.x, fim.y - t.y, fim.z - t.z) < 1e-9); assert.ok(meio.y > de.y); assert.ok(duraPuxada(5) >= 0.4 && duraPuxada(99) < 1.5);
});
test('queda: do poleiro mais alto doi, nunca mata; na agua nao doi; pulo comum nao doi', () => {
  assert.equal(danoDaQueda(AR.salto, false), 0); assert.equal(danoDaQueda(99, true), 0); assert.ok(danoDaQueda(AR.limite, false) > 0.1 && danoDaQueda(99, false) <= AR.maior); assert.ok(forcaDoMergulho(0) >= 1 && forcaDoMergulho(200) <= 2.6);
  const t = POLEIRO_DE.get('treino'), n = { x: t.x + 3, y: t.y, z: t.z, r: PI / 2, vy: 3, vel: 3 }, q = voa(n, 0, 1, 0, 10); assert.equal(q.r, 'chao'); assert.ok(q.t > 0.8 && q.t < 2.5, `${q.t}`);
});
test('asas: planam longe, cada nivel vai mais longe, o vento sobe e o morro segura', () => {
  let antes = 0; for (let a = 1; a <= TOPO_ALTO; a++) { const n = { x: -60, y: 60, z: -560, r: 0, vy: 0, vel: 6 }, x0 = n.x, z0 = n.z, q = voa(n, a, 0, 1, 200); assert.ok(q.r); const d = hypot(n.x - x0, n.z - z0); assert.ok(d > antes, `nivel ${a}: ${d}`); antes = d; if (a === 1) assert.ok(d > 130, `${d}`); }
  const c = CORRENTES[0]; assert.equal(c.id, 'sopro'); assert.ok(ventoEm(c.x, c.base + 3, c.z) > 5 && ventoEm(c.x + c.raio + 1, c.base + 3, c.z) === 0 && ventoEm(c.x, c.topo + 1, c.z) === 0); const n = { x: c.x, y: c.base + 4, z: c.z, r: 0, vy: 0, vel: 6 }; let topo = 0; for (let t = 0; t < 14; t += 1 / 30) { const a = atan2(c.x - n.x, c.z - n.z), d = hypot(c.x - n.x, c.z - n.z), v = d > 2.2 ? a : n.r + 1.4; passoNoAr(n, 1, sin(v), cos(v), 1 / 30, t); topo = Math.max(topo, n.y); } assert.ok(topo > c.base + 12, `subiu so ${topo - c.base}`);
  for (let k = 0; k < 60; k++) { const n = { x: -300 + (k * 137) % 600, y: 0, z: -300 + (k * 211) % 600, r: k, vy: 0, vel: 9 }; n.y = Math.max(altura(n.x, n.z), AGUA) + 3; for (let t = 0; t < 6; t += 1 / 20) { const r = passoNoAr(n, 3, sin(k), cos(k), 1 / 20, t); assert.ok(n.y >= Math.max(altura(n.x, n.z), AGUA) - 0.36, `${k}: entrou no chao`); if (r === 'chao' || r === 'agua') break; } }
  assert.ok(CORRENTES.length > 40); for (const q of CORRENTES) assert.ok(q.topo > q.base + 15 && q.forca > 4, q.id);
});
test('luvas: chegam no alto de todo tronco e pedra antes de cansar, e dali passam para o poleiro', () => {
  const curtos = []; for (const p of POLEIROS) if (p.pe) {
    const n = { p, a: 0, r0: p.pe.raio + 0.5, raio: p.pe.raio + 0.5, x: p.pe.x, z: p.pe.z, y: p.chao, r: 0 }; let t = 0, ar = folegoMax(altoNovo()), chegou = false; while (t < 60 && !chegou) { chegou = escalarTronco(n, 1, 1, 0, 1 / 30); ar -= gastoDaEscalada(1, 1) / 30; t += 1 / 30; } assert.ok(chegou, p.id); if (ar <= 0) curtos.push(p.id); assert.ok(hypot(n.x - p.x, n.z - p.z) < 6, p.id);
    let da = 0; for (let k = 0; k < 8; k++) { const a = k * PI / 4, q = { x: p.pe.x + sin(a) * (p.pe.raio + 4), z: p.pe.z + cos(a) * (p.pe.raio + 4) }; for (let i = 0; i < 60; i++) { const dx = p.pe.x - q.x, dz = p.pe.z - q.z, m = hypot(dx, dz); if (encostado(q.x, q.z, -sin(a), -cos(a)) === p) { da++; break; } q.x += dx / m * 0.15; q.z += dz / m * 0.15; colidir(q, 0.35); } } assert.ok(da >= 4, `${p.id}: so ${da} lados`);
  }
  assert.ok(curtos.length < 25, `${curtos.length} pedem luva melhor`); assert.ok(gastoDaEscalada(1, 0) < gastoDaEscalada(1, 1) && gastoDaEscalada(1, 1, true) > gastoDaEscalada(1, 1));
});
test('salvo e rede: lixo nao passa', () => {
  for (const v of [null, 3, 'x', [], { gancho: -4, asas: NaN, luvas: 1e9, panos: [99, -1, 'a'], penas: [1, 'moinho', 'moinho', '<b>', 'x'.repeat(40)], raiz: 'z' }]) { const a = altoValido(v); for (const k in APARELHOS) assert.ok(a[k] >= 0 && a[k] <= TOPO_ALTO && Number.isInteger(a[k])); assert.equal(a.panos.length, 3); assert.ok(a.panos.every((q) => PANOS[q])); }
  assert.deepEqual(altoValido({ penas: ['moinho', 'moinho', '<b>'] }).penas, ['moinho']); assert.equal(penasDe({ penas: ['moinho', 'inventada'] }), 1); assert.ok(folegoMax({ penas: POLEIROS.map((p) => p.id) }) <= 190);
  const velho = heroi(); delete velho.alto; assert.deepEqual(completar(velho).alto, altoNovo());
  assert.equal(asasDaRede('x'), null); assert.deepEqual(asasDaRede([99, 99, -5, 'a']).n, TOPO_ALTO); assert.equal(altoDaRede([99, 1], 0, 0), null); assert.equal(altoDaRede([4, 'nan'], 0, 0), null); assert.ok(altoDaRede([4, 9999], 0, 0).y <= AR.teto + 6); assert.equal(altoDaRede([1, 9, '__proto__'], 0, 0).p, null); assert.equal(MODOS.length, 7); assert.equal(altoParaRede(heroi()), 0);
});
test('duelo: aparelho e pena nao mudam nada', () => { const a = heroi(), b = heroi(); b.alto = { gancho: 5, asas: 5, luvas: 5, panos: [1, 1, 1], penas: POLEIROS.map((p) => p.id), raiz: 0 }; assert.deepEqual(JSON.stringify(fichaDuelo(calcularFicha(a), 20)), JSON.stringify(fichaDuelo(calcularFicha(b), 20))); });
test('Altino: as quatro missoes se completam e entregam os tres aparelhos', () => {
  assert.equal(PESSOAS.altino.nome, NPCS.find((n) => n.id === 'altino').nome); assert.ok(hypot(TREINO.torre.x - TREINO.altino.x, TREINO.torre.z - TREINO.altino.z) < 24); const h = heroi(20), acha = POLEIROS.filter((p) => p.pena).map((p) => p.id);
  for (const id of ['m_alto1', 'm_alto2', 'm_alto3', 'm_alto4']) {
    comecar(h, id); for (let k = 0; k < 9 && h.hist.ativas[id]; k++) {
      const e = etapaDe(h.hist, id); assert.ok(andamento(h, id).texto, `${id} ${k}`); assert.ok(alvosDe(h, id, { x: -90, z: 0 }).length, `${id}.${k} sem lugar no mapa`); if (e.t === 'falar') { for (const [m, q] of Object.entries(e.leva || {})) h.materiais[m] = q; avancar(h, id); continue; }
      if (e.t === 'pena') { for (let i = 0; i < e.n; i++) { h.alto.penas.push(acha[i]); acontecer(h, 'pena', acha[i]); } } else if (e.t === 'poleiro') { acontecer(h, 'poleiro', 'farol'); assert.equal(etapaDe(h.hist, id), e, 'poleiro errado nao conta'); acontecer(h, 'poleiro', e.alvo); } else for (let i = 0; i < e.n; i += 5) acontecer(h, e.t, null, 5);
      if (h.hist.ativas[id] && etapaDe(h.hist, id) === e) avancar(h, id);
    } assert.ok(h.hist.feitas[id], id);
  }
  assert.ok(h.alto.gancho && h.alto.asas && h.alto.luvas); assert.ok(MISSOES.get('m_alto4').item);
});
