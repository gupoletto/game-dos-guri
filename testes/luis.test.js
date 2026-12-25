// As ideias do Luis: coleta, desenhos, resgates, montarias, casas, troca e duelo.
import assert from 'node:assert/strict';
import test from 'node:test';
import { Coleta } from '../src/coletar.js';
import { COLETA, MATERIAIS } from '../src/dados.js';
import { desenho, imagemDe, temDesenho } from '../src/desenhos.js';
import { GOLPES } from '../src/golpes.js';
import { IMOVEIS, casasValidas, casaValida, comprarCasa, guardarTudo, imovelDoLote, impede, loteDoImovel, portaDe, vagasDoBau } from '../src/casas.js';
import { MONTARIAS, comprarMontaria, escolherMontaria, impedeMontaria, montariaDaRede, montariaEmUso, montariaParaRede, montariasValidas } from '../src/montarias.js';
import { MARCOS } from '../src/historia/lugares.js';
import { PESSOAS } from '../src/historia/pessoas.js';
import { LOCAIS, RESGATES } from '../src/historia/resgates.js';
import { lugarDe, visivel } from '../src/missoes.js';
import { criarItem, novoHeroi, semente } from '../src/regras.js';
import { Simulacao } from '../src/simulacao.js';
import { AGUA, COLHEITA, ESTABULO, NPCS, altura, colidir, mover } from '../src/terreno.js';

const heroi = (nivel = 1) => Object.assign(novoHeroi({ nome: 'Teste', classe: 'guerreiro', aparencia: { visual: {} } }), { nivel });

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

// ------------------------------------------------------------------ resgates
test('quem pede socorro consegue ir andando ate quem precisa dele', () => {
  for (const m of RESGATES) {
    const [g, l] = m.etapas, n = { ...PESSOAS[g.quem] }, p = { x: n.x, z: n.z }; assert.equal(g.t, 'guiar', m.id); assert.equal(l.t, 'luta', m.id); assert.ok(l.cerco && l.raio >= 11, m.id); assert.deepEqual([l.x, l.z], [g.ate.x, g.ate.z], m.id);
    // Mesmas regras da caminhada do jogo: reto, com um desvio quando empaca.
    let preso = 0, lado = 1; for (let k = 0; k < 900 && Math.hypot(p.x - g.ate.x, p.z - g.ate.z) > g.para; k++) { const a = Math.atan2(g.ate.x - p.x, g.ate.z - p.z) + (preso > 0 ? lado * 1.25 : 0), x = p.x, z = p.z; preso -= 0.1; mover(p, x + Math.sin(a) * 0.45, z + Math.cos(a) * 0.45, 0.3); if (Math.hypot(p.x - x, p.z - z) < 0.1 && preso <= 0) { preso = 0.9; lado = -lado; } }
    assert.ok(Math.hypot(p.x - g.ate.x, p.z - g.ate.z) <= g.para + 0.5, `${m.id}: parou em ${p.x.toFixed(0)}, ${p.z.toFixed(0)}`);
  }
});
test('gente resgatada so aparece depois do pedido e muda de lugar no fim', () => {
  for (const m of RESGATES) {
    const quem = PESSOAS[m.etapas[2].com], pede = PESSOAS[m.de], antes = { feitas: {}, ativas: {} }, luta = { feitas: {}, ativas: { [m.id]: { etapa: 1 } } }, fim = { feitas: { [m.id]: 1 }, ativas: {} };
    assert.equal(visivel(antes, quem), false, m.id); assert.ok(visivel(luta, quem) && visivel(fim, quem) && visivel(antes, pede), m.id); assert.ok(lugarDe(luta, quem).pose, m.id); assert.ok(!lugarDe(fim, quem).pose && !lugarDe(fim, pede).pose, m.id);
    for (const q of [quem, pede]) { const l = lugarDe(fim, q); assert.ok(altura(l.x, l.z) > AGUA && Math.hypot(colidir({ x: l.x, z: l.z }, 0.3).x - l.x) < 0.4, `${q.nome} no fim`); }
  }
  assert.equal(Object.keys(LOCAIS).length, RESGATES.length);
});
test('os bichos do cerco ja nascem em volta de quem precisa de ajuda', () => {
  for (const m of RESGATES) {
    const l = m.etapas[1], ev = [], s = new Simulacao({ rng: semente(4), dificuldade: 'normal', emitir: (t, d) => ev.push({ t, d }) }); s.jogador('a', { x: l.x + 14, z: l.z, vivo: true, nivel: m.nivel, vida: 100, vidaMax: 100 }); assert.ok(s.convocar('a', m.id, 1), m.id);
    for (let k = 0; k < 12; k++) s.passo(0.1); const q = [...s.inimigos.values()].filter((x) => x.luta); assert.ok(q.length >= 3, `${m.id}: ${q.length}`); for (const x of q) assert.ok(Math.hypot(x.casaX - l.x, x.casaZ - l.z) < 0.1, m.id);
  }
});

// ------------------------------------------------------------------ casas
test('casas: preco, nivel, material e vagas do bau', () => {
  const h = heroi(4), [lago] = IMOVEIS; h.ouro = 5000; h.materiais = { madeira: 100, pedra: 200, cristal: 30 }; assert.equal(vagasDoBau(h), 60); assert.match(impede(h, lago), /nível 5/); assert.equal(comprarCasa(h, 'lago'), false); assert.equal(h.ouro, 5000);
  h.nivel = 5; h.materiais.madeira = 1; assert.match(impede(h, lago), /madeira/i); h.materiais.madeira = 100; assert.ok(comprarCasa(h, 'lago', 500)); assert.equal(h.ouro, 4500); assert.equal(h.materiais.madeira, 88); assert.equal(vagasDoBau(h), 90); assert.equal(comprarCasa(h, 'lago'), false); assert.equal(comprarCasa(h, 'nada'), false);
  h.nivel = 40; h.ouro = 1e6; for (const m of IMOVEIS) comprarCasa(h, m.id); assert.equal(vagasDoBau(h), 60 + IMOVEIS.reduce((a, m) => a + m.vagas, 0)); h.casas.arvore.moveis[0].x = 9; assert.notEqual(IMOVEIS[1].padrao.moveis[0].x, 9);
});
test('guardar tudo respeita as vagas e deixa os melhores na mochila', () => {
  const h = heroi(10); h.casa.bau = Array.from({ length: 57 }, () => criarItem({ nivel: 1, raridade: 0 })); h.mochila = [4, 1, 3, 0, 2].map((r) => criarItem({ nivel: 10, raridade: r })); assert.equal(guardarTudo(h), 3); assert.equal(h.casa.bau.length, 60); assert.deepEqual(h.mochila.map((i) => i.raridade).sort(), [3, 4]);
});
test('casas ficam em chao firme, com a porta livre, e cada uma tem o seu lote', () => {
  IMOVEIS.forEach((m, i) => { const p = portaDe(m, 4.4); assert.ok(altura(m.x, m.z) > AGUA && altura(p.x, p.z) > AGUA, m.id); const q = colidir({ ...p }, 0.4); assert.ok(Math.hypot(q.x - p.x, q.z - p.z) < 0.3, `${m.id}: porta bloqueada`); assert.equal(loteDoImovel(m.id), 8 + i); assert.equal(imovelDoLote(8 + i), m); assert.ok(1100 + (8 + i) * 60 < 1800, m.id); assert.ok(MARCOS.some((c) => c.id === `casa_${m.id}` && c.casa)); });
});
test('casa que vem de outro jogador passa pela conferencia', () => {
  const c = casaValida({ parede: 'url(x)', telhado: '#112233', moveis: [{ t: 'cama', x: 99, z: 'a', r: 1 }, { t: '__proto__' }, { t: 'bomba' }, null, ...Array(50).fill({ t: 'mesa', x: 0, z: 0, r: 0 })] }); assert.equal(c.parede, '#e6d9bd'); assert.equal(c.telhado, '#112233'); assert.deepEqual(c.moveis[0], { t: 'cama', x: 4.6, z: 0, r: 1 }); assert.equal(c.moveis.length, 24);
  assert.deepEqual(Object.keys(casasValidas({ lago: {}, castelo: {}, __proto__: { torre: {} } })), ['lago']); assert.deepEqual(casasValidas(null), {});
});

// ------------------------------------------------------------------ montarias
test('montarias: nivel, ouro, dragao vencido e pelagem', () => {
  const h = heroi(2), [cap] = MONTARIAS; h.ouro = 1e5; assert.equal(montariaEmUso(h), null); assert.equal(montariaParaRede(h), null); assert.match(impedeMontaria(h, cap), /nível 3/); assert.equal(comprarMontaria(h, cap.id), false);
  h.nivel = 3; h.ouro = cap.ouro - 1; assert.match(impedeMontaria(h, cap), /ouro/); h.ouro = 1e5; assert.ok(comprarMontaria(h, cap.id)); assert.equal(h.ouro, 1e5 - cap.ouro); assert.equal(montariaEmUso(h), cap); assert.equal(comprarMontaria(h, cap.id), false);
  h.nivel = 40; assert.match(impedeMontaria(h, MONTARIAS.at(-1)), /Dragão/); assert.equal(comprarMontaria(h, 'dragao'), false); h.chefes.dragao = 1; assert.ok(comprarMontaria(h, 'dragao')); assert.ok(escolherMontaria(h, 'dragao', '2')); assert.deepEqual(montariaParaRede(h), ['dragao', 2]); assert.ok(escolherMontaria(h, 'dragao', 99)); assert.equal(h.montarias.tem.dragao, 2); assert.equal(escolherMontaria(h, 'urso'), false); assert.equal(montariaEmUso(h).id, 'dragao');
  for (let i = 1; i < MONTARIAS.length; i++) assert.ok(MONTARIAS[i].nivel > MONTARIAS[i - 1].nivel && MONTARIAS[i].ouro > MONTARIAS[i - 1].ouro); for (const m of MONTARIAS) assert.ok(m.vel >= 30 && m.vel <= 100 && m.pelos.length > 1, m.id);
});
test('montaria do jogo salvo e dos amigos passa pela conferencia', () => {
  assert.deepEqual(montariasValidas({ usa: 'unicornio', tem: { cavalo: 99, unicornio: 1, urso: 'x' } }), { usa: 'cavalo', tem: { cavalo: 4, urso: 0 } }); assert.deepEqual(montariasValidas(undefined), { usa: null, tem: {} }); assert.equal(montariasValidas({ usa: '__proto__', tem: {} }).usa, null);
  assert.equal(montariaDaRede(['__proto__', 0]), null); assert.equal(montariaDaRede('cavalo'), null); assert.equal(montariaDaRede([{ id: 'cavalo' }, 0]), null); const q = montariaDaRede(['cavalo', -5]); assert.equal(q.m.id, 'cavalo'); assert.equal(q.pelo, 0);
});
test('o estabulo e a Dona Cota ficam em lugar que da para chegar', () => {
  const c = NPCS.find((n) => n.id === 'cota'), p = { x: 0, z: 6 }; assert.ok(Math.hypot(c.x - ESTABULO.x, c.z - ESTABULO.z) < 6); const q = colidir({ x: c.x, z: c.z }, 0.3); assert.ok(Math.hypot(q.x - c.x, q.z - c.z) < 0.05);
  for (let k = 0; k < 400 && Math.hypot(p.x - c.x, p.z - c.z) > 2; k++) { const a = Math.atan2(c.x - p.x, c.z - p.z); mover(p, p.x + Math.sin(a) * 0.3, p.z + Math.cos(a) * 0.3, 0.35); } assert.ok(Math.hypot(p.x - c.x, p.z - c.z) <= 2.2);
});
