// Mascotes: da para domar todos, a comida existe no mapa, ninguem perde nem inventa bicho, e nada disso entra no duelo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COLHEITA, ACAMPAMENTOS, AGUA, altura, colidir, lavaEm } from '../src/terreno.js';
import { INIMIGOS, MATERIAIS } from '../src/dados.js';
import { AMIZADE, ACERTO, ARRANCADA, CRESCE, Carinho, MASCOTES, REDEAS, Rodeio, VIGIA, Vigia, adotar, amizadeDe, bonusDoMascote, forcaDe, mascote, mascoteDaRede, mascoteEmUso, mascoteParaRede, mascotesValidos, nivelDoMascote, nomeDoMascote, redeasDe, somarAmizade, tamanhoDe } from '../src/mascotes.js';
import { fichaDuelo } from '../src/duelo.js';
import { ganharMontaria, impedeMontaria, montaria, montariasValidas, temMontaria } from '../src/montarias.js';
import { calcularFicha, novoHeroi, semente } from '../src/regras.js';
import { completar } from '../src/save.js';
import { AMIGOS } from '../src/amigos.js';

const heroi = (nivel = 1) => { const h = novoHeroi({ nome: 'Teste', classe: 'guerreiro', aparencia: AMIGOS[0].ap }); h.nivel = nivel; return h; };
test('cada mascote mora em lugar seco, plano e sem lava, e gosta de algo que existe', () => {
  for (const m of MASCOTES) {
    const y = altura(m.x, m.z); assert.ok(y > AGUA + 0.4, `${m.id} mora na agua`); assert.ok(lavaEm(m.x, m.z) < 0.05, m.id); const p = colidir({ x: m.x, z: m.z }, 0.5); assert.ok(Math.hypot(p.x - m.x, p.z - m.z) < 0.05, `${m.id} mora dentro de uma pedra`);
    for (let a = 0; a < 8; a++) assert.ok(Math.abs(altura(m.x + 2.5 * Math.sin(a), m.z + 2.5 * Math.cos(a)) - y) < 1, `${m.id}: ladeira`); for (const c of ACAMPAMENTOS) assert.ok(Math.hypot(c.x - m.x, c.z - m.z) > c.raio, `${m.id} mora num acampamento`);
    const [k, n] = m.gosta; assert.ok(MATERIAIS[k] && n > 0); assert.ok(COLHEITA.some((c) => c.tipo === k) || Object.values(INIMIGOS).some((d) => d.solta?.[k] >= 0.1), `${k} nao da para conseguir`); assert.ok(m.montaria ? montaria(m.montaria)?.doma : true);
  }
  for (let i = 1; i < MASCOTES.length; i++) assert.ok(MASCOTES[i].nivel > MASCOTES[i - 1].nivel && MASCOTES[i].arisco > MASCOTES[i - 1].arisco);
});
/** Chega perto a pe. `olho` = quanto a pessoa demora para reagir ao que ve. */
function chegar(m, rng, olho, para = true) { const v = new Vigia(m.arisco, rng); let d = 20, t = 0, fila = [], sustos = 0; const dt = 1 / 30; while (t < 90) { t += dt; fila.push(v.fase); const vejo = fila.length > olho / dt ? fila.shift() : 'come', anda = !para || vejo === 'come' ? 6 : 0, r = v.passo(dt, d, anda); d -= anda * dt; if (r) { sustos++; d = Math.min(20, d + VIGIA.salto); } if (r === 'foge') return { ok: false, t, sustos }; if (d < 2.6) return { ok: true, t, sustos }; } return { ok: false, t, sustos }; }
test('chegar perto: quem para quando ele olha consegue, quem corre direto espanta', () => {
  for (const m of MASCOTES) { let bom = 0, corre = 0, tempo = 0; for (let i = 0; i < 200; i++) { const a = chegar(m, semente(i * 7 + 1), 0.4); bom += a.ok; tempo += a.t; corre += chegar(m, semente(i * 7 + 1), 0, false).ok; } assert.ok(bom >= 190, `${m.id}: ${bom} de 200`); assert.ok(corre < 130, `${m.id}: correr direto deu certo ${corre} vezes`); assert.ok(tempo / 200 > 4 && tempo / 200 < 25, `${m.id}: ${(tempo / 200).toFixed(1)} s`); }
  const v = new Vigia(1, () => 0.5); for (let i = 0; i < 400; i++) assert.equal(v.passo(0.05, 40, 9), null); assert.equal(v.sustos, 0); assert.ok(VIGIA.tolera > 0.2);
});
test('carinho: a hora certa doma, cedo ou tarde conta erro, e toque no intervalo nao castiga', () => {
  for (const m of MASCOTES) { const c = new Carinho(m.ritmo); let n = 0; while (!c.acabou && n++ < 5000) { c.passo(1 / 60); if (c.t >= c.dur - 0.05) c.toque(); } assert.equal(c.acabou, 'domou', m.id); assert.equal(c.otimas, m.ritmo.length); assert.ok(m.ritmo.every((r) => r > ACERTO.bom * 2.5)); }
  const c = new Carinho([1, 1]); assert.equal(c.toque(), null); assert.equal(c.erros, 0); while (c.t < 0.3) c.passo(0.02); assert.equal(c.toque(), 'cedo'); let r = null; while (!r) r = c.passo(0.02); assert.equal(r, 'tarde'); while (!c.acabou) c.passo(0.02); assert.equal(c.acabou, 'foi'); assert.equal(c.toque(), null);
});
/** Monta no bicho bravo com reacao humana: ve o lado do tranco com atraso. */
function rodeio(forca, rng, atraso) { const r = new Rodeio(forca, 8, rng), fila = [], dt = 1 / 30; while (!r.acabou) { fila.push([r.lado, r.x, r.v]); const [l, x, v] = fila.length > atraso / dt ? fila.shift() : [0, 0, 0], q = x + v * 0.4 + l * 0.22; r.passo(dt, Math.abs(q) < 0.08 ? 0 : -Math.sign(q)); } return r.acabou === 'ficou'; }
test('rodeio: parado cai, com reflexo comum da para ficar', () => {
  for (const f of [0.62, ...MASCOTES.filter((m) => m.rodeio).map((m) => m.rodeio)]) { let bom = 0, lento = 0, parado = 0; for (let i = 0; i < 200; i++) { bom += rodeio(f, semente(i * 13 + 5), 0.3); lento += rodeio(f, semente(i * 13 + 5), 0.45); const r = new Rodeio(f, 8, semente(i)); while (!r.acabou) r.passo(1 / 30, 0); parado += r.acabou === 'ficou'; } assert.ok(bom >= 150, `forca ${f}: ${bom} de 200`); assert.ok(lento >= 60, `forca ${f}, reflexo lento: ${lento}`); assert.ok(parado < 20, `forca ${f}: parado ficou ${parado}`); }
});
test('amizade sobe, faz crescer e nao passa do limite', () => {
  const h = heroi(28); assert.equal(mascoteEmUso(h), null); assert.ok(adotar(h, 'mula')); assert.ok(!adotar(h, 'mula')); assert.ok(!adotar(h, 'unicornio')); assert.equal(mascoteEmUso(h).id, 'mula'); assert.equal(nivelDoMascote(h, 'mula'), 1); let subiu = 0; for (let i = 0; i < 900; i++) subiu += somarAmizade(h, 'mula', 4) > 0; assert.equal(subiu, AMIZADE.length - 1); assert.equal(nivelDoMascote(h, 'mula'), AMIZADE.length); assert.equal(h.mascotes.tem.mula.p, AMIZADE.at(-1)); assert.equal(somarAmizade(h, 'onca', 5), 0);
  for (let i = 1; i < AMIZADE.length; i++) { assert.ok(AMIZADE[i] > AMIZADE[i - 1]); assert.equal(amizadeDe(AMIZADE[i]), i + 1); } const m = mascote('mula'); assert.ok(tamanhoDe(m, 1) < tamanhoDe(m, CRESCE)); assert.equal(tamanhoDe(m, CRESCE), tamanhoDe(m, 10)); assert.ok(forcaDe(10) < 1.7);
});
test('a ajuda do mascote e pequena perto da pessoa', () => { for (const m of MASCOTES) if (m.golpe.mult) assert.ok((m.golpe.mult * forcaDe(10)) / m.golpe.cada < 0.6, m.id); else assert.ok((m.golpe.cura * forcaDe(10)) / m.golpe.cada < 0.016, m.id); });
test('montaria encantada so vem de quem domou', () => {
  const h = heroi(40); h.ouro = 1e9; assert.match(impedeMontaria(h, montaria('onca'), 0), /Dome/); assert.ok(ganharMontaria(h, 'onca')); assert.ok(!ganharMontaria(h, 'onca')); assert.ok(temMontaria(h, 'onca')); assert.deepEqual(montariasValidas(h.montarias).tem, { onca: 0 });
  for (let i = 1; i < REDEAS.length; i++) { h.montarias.andou = REDEAS[i].m - 1; assert.equal(redeasDe(h), i); h.montarias.andou = REDEAS[i].m; assert.equal(redeasDe(h), i + 1); } assert.ok(ARRANCADA.recarga > ARRANCADA.dura * 2);
});
test('jogo salvo e dados dos amigos passam pela conferencia', () => {
  assert.deepEqual(mascotesValidos(undefined), { usa: null, tem: {} }); assert.deepEqual(mascotesValidos({ usa: '__proto__', tem: { dragao: { p: 5 }, tatu: { p: 1e9, nome: '<b>Zé\n\u0007 Bolinha comprido demais' }, boto: 3 } }), { usa: null, tem: { tatu: { p: AMIZADE.at(-1), nome: 'bZé Bolinha comp' } } });
  assert.equal(mascoteDaRede(['__proto__', 1, 'x']), null); assert.equal(mascoteDaRede('tatu'), null); assert.equal(mascoteDaRede([{ id: 'tatu' }]), null); const q = mascoteDaRede(['tatu', 99, '<img>']); assert.equal(q.m.id, 'tatu'); assert.equal(q.n, AMIZADE.length); assert.equal(q.nome, 'img'); assert.equal(mascoteDaRede(['tatu', 1, null]).nome, 'Tatu-Estrela');
  const h = heroi(9); adotar(h, 'boto'); h.mascotes.tem.boto.nome = 'Cláudio'; assert.deepEqual(mascoteParaRede(h), ['boto', 1, 'Cláudio']); assert.equal(nomeDoMascote(h, 'boto'), 'Cláudio'); const volta = completar(JSON.parse(JSON.stringify(h))); assert.deepEqual(volta.mascotes, h.mascotes); delete h.mascotes; assert.deepEqual(completar(JSON.parse(JSON.stringify(h))).mascotes, { usa: null, tem: {} });
});
test('mascote ajuda na jornada, mas nao entra no duelo', () => {
  const luta = (f) => { const { ouro, xp, sorte, pocao, ...r } = fichaDuelo(f, 30); return r; }; // ouro, xp e sorte so contam no premio, nao na briga
  const a = heroi(30), b = JSON.parse(JSON.stringify(a)); for (const m of MASCOTES) { adotar(b, m.id); assert.deepEqual(bonusDoMascote(b), m.bonus); const fa = calcularFicha(a), fb = calcularFicha(b); assert.notDeepEqual(fa, fb, m.id); assert.deepEqual(luta(fa), luta(fb), m.id); }
});
