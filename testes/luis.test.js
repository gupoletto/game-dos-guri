// As ideias do Luis: coleta, desenhos, resgates, montarias, casas, troca e duelo.
import assert from 'node:assert/strict';
import test from 'node:test';
import { Coleta } from '../src/coletar.js';
import { CLASSES, COLETA, HABILIDADES, MATERIAIS, SLOTS, TALENTOS } from '../src/dados.js';
import { desenho, imagemDe, temDesenho } from '../src/desenhos.js';
import { GOLPES } from '../src/golpes.js';
import { IMOVEIS, casasValidas, casaValida, comprarCasa, guardarTudo, imovelDoLote, impede, loteDoImovel, portaDe, vagasDoBau } from '../src/casas.js';
import { MONTARIAS, comprarMontaria, escolherMontaria, impedeMontaria, montariaDaRede, montariaEmUso, montariaParaRede, montariasValidas } from '../src/montarias.js';
import { MARCOS } from '../src/historia/lugares.js';
import { PESSOAS } from '../src/historia/pessoas.js';
import { LOCAIS, RESGATES } from '../src/historia/resgates.js';
import { lugarDe, visivel } from '../src/missoes.js';
import { calcularFicha, criarItem, novoHeroi, semente } from '../src/regras.js';
import { Simulacao } from '../src/simulacao.js';
import { Troca, aplicarTroca, cabeTroca, ofertaValida, ofertaVazia, temOferta } from '../src/troca.js';
import { ILHAS } from '../src/ilhas.js';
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
  const tem = new Set([...COLHEITA.map((c) => c.tipo), ...ILHAS.flatMap((i) => Object.keys(i.colhe))]); assert.deepEqual([...tem].sort(), Object.keys(COLETA).sort());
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
  const c = casaValida({ parede: 'url(x)', telhado: '#112233', moveis: [{ t: 'cama', x: 99, z: 'a', r: 1 }, { t: '__proto__' }, { t: 'bomba' }, null, ...Array(50).fill({ t: 'mesa', x: 0, z: 0, r: 0 })] }); assert.equal(c.parede, '#e6d9bd'); assert.equal(c.telhado, '#112233'); assert.deepEqual(c.moveis[0], { t: 'cama', x: 4.95, z: 0, r: 1 }); assert.equal(c.moveis.length, 24);
  assert.deepEqual(Object.keys(casasValidas({ lago: {}, castelo: {}, __proto__: { torre: {} } })), ['lago']); assert.deepEqual(casasValidas(null), {});
});

// ------------------------------------------------------------------ montarias
test('montarias: nivel, ouro, dragao vencido e pelagem', () => {
  const h = heroi(2), [cap] = MONTARIAS; h.ouro = 1e5; assert.equal(montariaEmUso(h), null); assert.equal(montariaParaRede(h), null); assert.match(impedeMontaria(h, cap), /nível 3/); assert.equal(comprarMontaria(h, cap.id), false);
  h.nivel = 3; h.ouro = cap.ouro - 1; assert.match(impedeMontaria(h, cap), /ouro/); h.ouro = 1e5; assert.ok(comprarMontaria(h, cap.id)); assert.equal(h.ouro, 1e5 - cap.ouro); assert.equal(montariaEmUso(h), cap); assert.equal(comprarMontaria(h, cap.id), false);
  h.nivel = 40; assert.match(impedeMontaria(h, MONTARIAS.at(-1)), /Dragão/); assert.equal(comprarMontaria(h, 'dragao'), false); h.chefes.dragao = 1; assert.ok(comprarMontaria(h, 'dragao')); assert.ok(escolherMontaria(h, 'dragao', '2')); assert.deepEqual(montariaParaRede(h), ['dragao', 2, 0]); assert.ok(escolherMontaria(h, 'dragao', 99)); assert.equal(h.montarias.tem.dragao, 2); assert.equal(escolherMontaria(h, 'urso'), false); assert.equal(montariaEmUso(h).id, 'dragao');
  for (let i = 1; i < MONTARIAS.length; i++) assert.ok(MONTARIAS[i].nivel > MONTARIAS[i - 1].nivel && MONTARIAS[i].ouro > MONTARIAS[i - 1].ouro); for (const m of MONTARIAS) assert.ok(m.vel >= 30 && m.vel <= 100 && m.pelos.length > 1, m.id);
});
test('montaria do jogo salvo e dos amigos passa pela conferencia', () => {
  assert.deepEqual(montariasValidas({ usa: 'unicornio', tem: { cavalo: 99, unicornio: 1, urso: 'x' } }), { usa: 'cavalo', tem: { cavalo: 4, urso: 0 }, andou: 0 }); assert.deepEqual(montariasValidas(undefined), { usa: null, tem: {}, andou: 0 }); assert.equal(montariasValidas({ usa: '__proto__', tem: {} }).usa, null);
  assert.equal(montariaDaRede(['__proto__', 0]), null); assert.equal(montariaDaRede('cavalo'), null); assert.equal(montariaDaRede([{ id: 'cavalo' }, 0]), null); const q = montariaDaRede(['cavalo', -5]); assert.equal(q.m.id, 'cavalo'); assert.equal(q.pelo, 0); assert.equal(q.sela, true); assert.equal(montariaDaRede(['cavalo', 0, 1]).sela, 'ouro'); assert.equal(montariaDaRede(['cavalo', 0, 'x']).sela, true);
});
test('o estabulo e a Dona Cota ficam em lugar que da para chegar', () => {
  const c = NPCS.find((n) => n.id === 'cota'), p = { x: 0, z: 6 }; assert.ok(Math.hypot(c.x - ESTABULO.x, c.z - ESTABULO.z) < 6); const q = colidir({ x: c.x, z: c.z }, 0.3); assert.ok(Math.hypot(q.x - c.x, q.z - c.z) < 0.05);
  for (let k = 0; k < 400 && Math.hypot(p.x - c.x, p.z - c.z) > 2; k++) { const a = Math.atan2(c.x - p.x, c.z - p.z); mover(p, p.x + Math.sin(a) * 0.3, p.z + Math.cos(a) * 0.3, 0.35); } assert.ok(Math.hypot(p.x - c.x, p.z - c.z) <= 2.2);
});

// ------------------------------------------------------------------ troca entre jogadores
/** Dois lados ligados por filas: cada mensagem chega em ordem, mas quando o sorteio quiser. */
function mesaDeTroca() {
  const h = [heroi(10), heroi(10)], fila = [[], []], feitas = [0, 0], t = [0, 1].map((k) => new Troca({ enviar: (a, d) => fila[1 - k].push(JSON.stringify([a, d])), aplicar: (dou, recebo) => { feitas[k]++; aplicarTroca(h[k], dou, recebo); } }));
  return { h, t, fila, feitas, entrega: (k) => { const m = fila[k].shift(); if (m) t[k].receber(...JSON.parse(m)); return !!m; } };
}
const itens = (n) => Array.from({ length: n }, (_, i) => criarItem({ nivel: 10, raridade: i % 4 }));
test('troca: os dois recebem o que combinaram', () => {
  const m = mesaDeTroca(), tudo = () => { while (m.entrega(0) || m.entrega(1)); }; m.h[0].mochila = itens(3); m.h[1].mochila = itens(2); m.h[0].ouro = 500; m.h[1].ouro = 40; m.h[1].materiais = { cristal: 9 }; const nome = m.h[0].mochila[1].nome;
  m.t[0].mudar({ ...ofertaVazia(), itens: [m.h[0].mochila[1]], ouro: 200 }); m.t[1].mudar({ ...ofertaVazia(), materiais: { cristal: 4 } }); tudo(); m.t[0].confirmar(); tudo(); assert.equal(m.t[1].ok, true); assert.deepEqual(m.feitas, [0, 0]); m.t[1].confirmar(); tudo();
  assert.deepEqual(m.feitas, [1, 1]); assert.equal(m.h[0].ouro, 300); assert.equal(m.h[1].ouro, 240); assert.equal(m.h[0].materiais.cristal, 4); assert.equal(m.h[1].materiais.cristal, 5); assert.equal(m.h[0].mochila.length, 2); assert.equal(m.h[1].mochila.at(-1).nome, nome);
});
test('troca: mudar a oferta derruba a confirmacao dos dois', () => {
  const m = mesaDeTroca(), tudo = () => { while (m.entrega(0) || m.entrega(1)); }; m.h[0].ouro = 900; m.t[0].mudar({ ...ofertaVazia(), ouro: 900 }); tudo(); m.t[1].confirmar(); tudo(); assert.equal(m.t[0].ok, true); m.t[0].mudar({ ...ofertaVazia(), ouro: 1 }); assert.equal(m.t[0].ok, false); m.t[0].confirmar(); tudo(); assert.deepEqual(m.feitas, [0, 0]); assert.equal(m.t[1].estado, 'aberta'); assert.equal(m.t[1].dele.ouro, 1); m.t[1].confirmar(); tudo(); assert.deepEqual(m.feitas, [1, 1]);
});
test('troca: com mensagens se cruzando de qualquer jeito, nada some nem duplica', () => {
  let feitas = 0, canceladas = 0; for (let s = 0; s < 4000; s++) {
    const r = semente(s + 1), m = mesaDeTroca(), [a, b] = m.h; a.ouro = b.ouro = 1000; a.materiais = { madeira: 50 }; b.materiais = { madeira: 50 };
    for (let k = 0; k < 60; k++) { const q = r() < 0.5 ? 0 : 1, x = r(); if (x < 0.5) m.entrega(q); else if (x < 0.62) m.t[q].mudar({ ...ofertaVazia(), ouro: Math.floor(r() * 900), materiais: { madeira: 1 + Math.floor(r() * 40) } }); else if (x < 0.86) m.t[q].confirmar(); else if (x < 0.96) m.t[q].soltar(); else if (x < 0.975) m.t[q].cancelar(); }
    while (m.entrega(0) || m.entrega(1)); assert.equal(m.feitas[0], m.feitas[1], `semente ${s}: um lado fechou e o outro nao`); assert.ok(m.feitas[0] <= 1); assert.equal(a.ouro + b.ouro, 2000, `semente ${s}`); assert.equal(a.materiais.madeira + b.materiais.madeira, 100, `semente ${s}`); feitas += m.feitas[0]; canceladas += m.t[0].estado === 'cancelada';
  } assert.ok(feitas > 800 && canceladas > 100, `${feitas} feitas, ${canceladas} canceladas`);
});
test('oferta de outro jogador e conferida, e so sai o que a pessoa tem', () => {
  const o = ofertaValida({ itens: [{ slot: 'arma', base: 'espada', nivel: 9999, raridade: 77, dano: 1e9 }, { slot: 'x' }, null, 'oi', ...itens(20)], materiais: { madeira: 1e9, essencia: -4, __proto__: { cristal: 5 }, ouro: 3 }, ouro: '1e99' });
  assert.ok(o.itens.length <= 8 && o.itens[0].nivel <= 50 && o.itens[0].raridade <= 4 && o.itens[0].dano < 1000); assert.deepEqual(o.materiais, { madeira: 999 }); assert.equal(o.ouro, 1e6); for (const x of [null, 7, 'a', [], { itens: 'a', materiais: 3 }]) assert.deepEqual(ofertaValida(x), ofertaVazia());
  const h = heroi(5); h.ouro = 10; h.mochila = itens(47); assert.equal(temOferta(h, { ...ofertaVazia(), ouro: 11 }), false); assert.equal(temOferta(h, { ...ofertaVazia(), itens: itens(1) }), false); assert.ok(temOferta(h, { ...ofertaVazia(), itens: [h.mochila[3]] })); assert.ok(cabeTroca(h, ofertaVazia(), { ...ofertaVazia(), itens: itens(1) }, 48)); assert.equal(cabeTroca(h, ofertaVazia(), { ...ofertaVazia(), itens: itens(2) }, 48), false);
});

test('duelo: golpe tem teto, arma lenta e rápida empatam e o nível pesa pouco', async () => {
  const D = await import('../src/duelo.js');
  for (const [m, c, k] of [[0.1, 3, false], [1, 1, false], [9, 0.7, true], [-4, 1, false], [2.5, NaN, true]]) { const f = D.forcaDuelo(m, c, k); assert.ok(f >= 0.002 && f <= D.GOLPE_MAX, `${m} ${c} ${f}`); }
  const seg = (c) => D.forcaDuelo(1, c, false) * c; assert.ok(Math.abs(seg(0.9) - seg(2.4)) < 1e-9); assert.ok(1 / seg(1) > 8 && 1 / seg(1) < 30, 'um duelo so de golpe basico dura entre 8 e 30 segundos');
  assert.ok(D.vantagemDuelo(1, 40) <= 1.14 && D.vantagemDuelo(40, 1) >= 0.88 && Math.abs(D.vantagemDuelo(9, 9) - 1) < 1e-9);
});
test('duelo: quem apanha não aceita golpe absurdo nem chuva de golpes', async () => {
  const D = await import('../src/duelo.js'), c = new D.Conferente();
  for (const x of [NaN, -1, 'a', null, undefined, {}]) assert.equal(c.aceitar(x, 0), 0); assert.equal(c.aceitar(999, 0), D.GOLPE_MAX); let s = D.GOLPE_MAX; for (let i = 0; i < 50; i++) s += c.aceitar(0.2, 0.01 * i); assert.ok(s <= D.POR_SEGUNDO + 1e-9); assert.ok(c.aceitar(0.1, 5) > 0.09);
  assert.deepEqual(D.duelosValidos({ v: 'x', d: -3 }), { v: 0, d: 0 }); assert.deepEqual(D.duelosValidos({ v: 3.9, d: 1e9 }), { v: 3, d: 99999 }); assert.deepEqual(D.duelosValidos(null), { v: 0, d: 0 });
});

/** Alguem forte de tudo e alguem que acabou de chegar ao nivel 5. */
function rivais() {
  const forte = novoHeroi({ nome: 'Forte', classe: 'mago', aparencia: { raca: 'orc' } }), novo = novoHeroi({ nome: 'Novo', classe: 'mago', aparencia: { raca: 'elfo' } });
  forte.nivel = 42; forte.atributos = { forca: 60, destreza: 60, inteligencia: 90, sabedoria: 60, vitalidade: 80 }; for (const s of Object.keys(SLOTS)) forte.equip[s] = criarItem({ nivel: 50, raridade: 4, slot: s, ...(s === 'arma' ? { base: 'cajado' } : {}) }); forte.equip.arma.mais = 10; for (const t of Object.keys(TALENTOS)) forte.talentos[t] = 3; for (const k of forte.barra) forte.habilidades[k] = 5; novo.nivel = 5; return { forte, novo };
}
test('duelo: libera no nivel 5 e usa o nivel de quem tem o mais alto', async () => {
  const D = await import('../src/duelo.js'); assert.equal(D.NIVEL_DUELO, 5); assert.deepEqual([1, 4, 5, 50, undefined, 'x', NaN].map(D.podeDuelar), [false, false, true, true, false, false, false]);
  assert.equal(D.nivelDoDuelo(5, 42), 42); assert.equal(D.nivelDoDuelo(42, 5), 42); for (const x of [NaN, 'x', null, undefined, -9, 1e9, Infinity]) { const n = D.nivelDoDuelo(7, x); assert.ok(n >= 7 && n <= 50, String(x)); }
});
test('duelo: nivel, equipamento lendario, talento, raca e pocao nao mudam nada', async () => {
  const D = await import('../src/duelo.js'), { forte, novo } = rivais(), pocao = [{ bonus: { dano: 80, vida: 60, critico: 50, gigante: 30, velAtaque: 90 } }], cheia = calcularFicha(forte, pocao), n = D.nivelDoDuelo(forte.nivel, novo.nivel); assert.ok(cheia.dano > calcularFicha(novo).dano * 10, 'fora do duelo a diferenca e enorme');
  const livre = ({ atributos, ouro, xp, sorte, pocao: p, ...f }) => ({ ...f, poderes: [...f.poderes] }), a = livre(D.fichaDuelo(cheia, n)), b = livre(D.fichaDuelo(calcularFicha(novo), n)); assert.deepEqual(a, b); assert.deepEqual(a.poderes, []);
  for (const k of ['vidaMax', 'manaMax', 'dano', 'curaBase', 'critico', 'cadencia', 'velocidade', 'regenMana']) assert.ok(a[k] > 0, k); const g = (f) => D.forcaDuelo(f.dano, f.cadBase, false); assert.equal(g(a), g(b));
});
test('duelo: habilidade usada dentro da roda vale, e vale igual para os dois', async () => {
  const D = await import('../src/duelo.js'), { forte, novo } = rivais(), furia = [{ bonus: { velAtaque: 40, roubo: 8, dano: 15 } }], a = D.fichaDuelo(calcularFicha(forte), 42, furia), b = D.fichaDuelo(calcularFicha(novo), 42, furia); assert.equal(a.dano, b.dano); assert.equal(a.cadencia, b.cadencia); assert.ok(a.dano > 1.1 && a.cadencia > a.cadBase && a.roubo === 8);
  assert.equal(D.passaDuelo(0), 1); assert.ok(D.passaDuelo(30) > 0.75 && D.passaDuelo(30) < 0.9); for (const h of Object.values(HABILIDADES)) if (h.cura) assert.ok(h.cura * 0.03 < 0.1, `${h.nome} nao pode curar um duelo inteiro`);
});
test('duelo: cada um entra com as quatro habilidades da classe, na ordem que usa', async () => {
  const { barraDuelo } = await import('../src/duelo.js'), { forte, novo } = rivais(), c = CLASSES.mago.habs; assert.deepEqual(barraDuelo(novo), c); forte.barra = ['renovar', c[2], c[0], 'drenar']; assert.deepEqual(barraDuelo(forte), [c[1], c[2], c[0], c[3]]); forte.barra = [c[1], c[1], null, undefined]; assert.deepEqual([...barraDuelo(forte)].sort(), [...c].sort()); assert.equal(barraDuelo(forte)[0], c[1]);
  forte.classe = 'propria'; forte.classePropria = { ...CLASSES.mago, habs: ['luz', 'giro', 'nada'] }; assert.deepEqual(barraDuelo(forte).filter(Boolean).sort(), ['giro', 'luz']);
});
