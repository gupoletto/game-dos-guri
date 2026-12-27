// Pedras de encaixe, conjuntos de roupa, armas de historia e os dons.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONJUNTOS, ESPACOS_CONJ, ORDEM_CONJ, bonusDosConj, conjDe, conjDoInimigo, conjInteiro, conjuntosCertos, contarConj, custoAjuste, custoLustre, custoPeca, dizBonus } from '../src/conjuntos.js';
import { AFIXOS, ARMAS, CLASSES, INIMIGOS, MATERIAIS, PECAS } from '../src/dados.js';
import { DOM_N, Dotes } from '../src/dotes.js';
import { fichaDuelo } from '../src/duelo.js';
import { CABE, GEMAS, GRAU_GEMA, ORDEM_GEMAS, acharGema, bolsaValida, bonusDaGema, dizGema, encaixar, furosDe, ganharGema, gemaValida, gemasDe, juntar, podeFurar, podeJuntar, soltarGemas, temGema, tirarGema, totalDeGemas } from '../src/gemas.js';
import { LENDAS, ORDEM_LENDAS, crescer, criarLenda, lendaDe, lendasGuardadas, temLenda } from '../src/lendarias.js';
import { MISSOES, premioDe } from '../src/missoes.js';
import { visualValido } from '../src/pontos.js';
import { ajustarNivel, calcularFicha, classeDe, criarItem, criarPeca, desmontar, itemValido, lustrar, novoHeroi, poderDe, semente } from '../src/regras.js';
import { completar } from '../src/save.js';
import { ofertaValida } from '../src/troca.js';

const heroi = (classe = 'guerreiro', nivel = 30) => { const h = novoHeroi({ nome: 'T', classe, aparencia: {} }); h.nivel = nivel; const a = classeDe(h).attr; h.atributos[a] += nivel * 2; h.atributos.vitalidade += nivel; return h; };
const SEMPRE = ['arma', 'cabeca', 'peito', 'pernas', 'pes', 'costas', 'anel', 'amuleto'];
const vestir = (h, r = 3, sem = 7) => { const rng = semente(sem); for (const s of SEMPRE) h.equip[s] = criarItem({ nivel: h.nivel, raridade: r, slot: s, base: s === 'arma' ? classeDe(h).arma : undefined, rng }); return h; };

// ================================================================ pedras
test('pedras: tabela completa, crescente e com bonus que o jogo conhece', () => {
  assert.equal(ORDEM_GEMAS.length, 8);
  for (const k of ORDEM_GEMAS) for (const s of ['arma', 'peito']) { for (const [b] of bonusDaGema([k, 1], s)) assert.ok(AFIXOS[b], `${k}: ${b}`); for (let n = 1; n < GRAU_GEMA; n++) assert.ok(bonusDaGema([k, n + 1], s)[0][1] > bonusDaGema([k, n], s)[0][1], k); assert.ok(!/undefined|NaN/.test(dizGema([k, 3], s))); }
  for (const s of Object.keys(CABE)) for (let r = 0; r <= 4; r++) { const i = { slot: s, raridade: r }; assert.ok(furosDe(i) <= CABE[s]); if (podeFurar(i)) assert.equal(furosDe({ ...i, furo: 1 }), furosDe(i) + 1); assert.ok(!podeFurar({ ...i, furo: 1 })); }
});
test('encaixar, tirar, juntar, vender e desmontar nunca perdem nem criam pedra', () => {
  const h = heroi(), rng = semente(3), pecas = SEMPRE.map((s) => criarItem({ nivel: 20, raridade: 4, slot: s, rng })), conta = () => totalDeGemas(h) + pecas.reduce((n, i) => n + gemasDe(i).length, 0); for (let k = 0; k < 60; k++) ganharGema(h, acharGema(30, rng));
  let certo = conta(); assert.equal(certo, 60);
  for (let k = 0; k < 4000; k++) {
    const i = pecas[Math.floor(rng() * pecas.length)], g = [ORDEM_GEMAS[Math.floor(rng() * 8)], 1 + Math.floor(rng() * 5)], q = rng();
    if (q < 0.5) { const tinha = temGema(h, ...g), cabia = gemasDe(i).length < furosDe(i), erro = encaixar(h, i, ...g); assert.equal(erro === null, tinha > 0 && cabia); } else if (q < 0.8) tirarGema(h, i, Math.floor(rng() * 4)); else if (q < 0.9) soltarGemas(h, i); else if (juntar(h, ...g)) certo -= 2;
    assert.equal(conta(), certo); assert.ok(gemasDe(i).length <= furosDe(i)); for (const k2 of ORDEM_GEMAS) assert.ok(h.gemas[k2].every((n) => n >= 0));
  }
  assert.equal(encaixar(h, null, 'rubi', 1), 'Pedra desconhecida'); assert.ok(encaixar(h, pecas[0], '__proto__', 1)); assert.ok(!podeJuntar(h, 'rubi', 5));
});
test('bolsa e pedra estragadas viram coisa certa', () => {
  for (const x of [null, 5, [], 'oi', { rubi: 'x' }, { rubi: [NaN, -4, 1e9, '3', {}] }, { __proto__: { rubi: [1] } }]) { const b = bolsaValida(x); assert.equal(Object.keys(b).length, 8); for (const k of ORDEM_GEMAS) assert.ok(b[k].length === 5 && b[k].every((n) => Number.isInteger(n) && n >= 0 && n <= 9999)); }
  for (const x of [null, 'rubi', ['nada', 1], ['rubi', 0], ['rubi', 6], ['rubi', NaN], ['constructor', 1], [{}, 1]]) assert.equal(gemaValida(x), null); assert.deepEqual(gemaValida(['rubi', '2']), ['rubi', 2]);
});
test('achar pedra: lugar dificil da melhor, e as perfeitas so saem juntando', () => { const rng = semente(9), media = (n) => { let s = 0; for (let k = 0; k < 3000; k++) { const g = acharGema(n, rng); assert.ok(gemaValida(g) && g[1] <= 3); s += g[1]; } return s / 3000; }; const a = media(5), b = media(20), c = media(40); assert.ok(a === 1 && b > a && c > b); });

// ================================================================ conjuntos
test('conjuntos: moldes, materiais, bichos e nomes existem, e toda classe tem um que combina', () => {
  assert.ok(conjuntosCertos()); assert.equal(ORDEM_CONJ.length, 8); const nomes = new Set();
  for (const k of ORDEM_CONJ) {
    const C = CONJUNTOS[k]; for (const s of ESPACOS_CONJ) { assert.ok(PECAS[s][C.pecas[s][0]], `${k} ${s}`); nomes.add(C.pecas[s][1]); } assert.ok(C.de.every((t) => INIMIGOS[t]), k); assert.ok(C.combina.every((c) => CLASSES[c]), k); assert.ok(C.cores.length === 3 && [...C.cores, C.luz].every((c) => /^#[0-9a-f]{6}$/.test(c)), k);
    for (const p of [2, 3]) { assert.ok(!/undefined|NaN/.test(dizBonus(C.bonus[p])), k); } for (const n of [1, 25, 50]) for (const c of [custoPeca(k, n)]) for (const m of Object.keys(c)) assert.ok(m === 'ouro' || MATERIAIS[m], m);
  }
  assert.equal(nomes.size, 40); for (const c of Object.keys(CLASSES)) assert.ok(ORDEM_CONJ.some((k) => CONJUNTOS[k].combina.includes(c)), c);
});
test('contar pecas, ligar bonus e o dom so com as cinco', () => {
  const h = heroi(), rng = semente(1); assert.deepEqual(contarConj(h.equip), {});
  ESPACOS_CONJ.forEach((s, k) => { h.equip[s] = criarPeca('brasa', s, 30, 3, rng); assert.equal(contarConj(h.equip).brasa, k + 1); assert.equal(conjInteiro(h.equip), k === 4 ? 'brasa' : null); assert.equal(!!bonusDosConj(h.equip).fogo, k >= 1); assert.equal(!!bonusDosConj(h.equip).danoCritico, k >= 2); });
  h.equip.pes = criarPeca('geada', 'pes', 30, 3, rng); assert.equal(conjInteiro(h.equip), null); assert.equal(conjDe({ slot: 'peito', base: 'manto', conj: 'brasa' }), null); assert.equal(conjDe({ slot: 'peito', base: 'manto', conj: '__proto__' }), null);
});
test('ajustar e lustrar deixam a peca melhor sem trocar o que ela e', () => {
  const i = criarPeca('mare', 'peito', 10, 3, semente(4)), antes = i.defesa; i.gemas = [['rubi', 2]]; i.mais = 3; ajustarNivel(i, 30); assert.ok(i.nivel === 30 && i.defesa > antes && conjDe(i) === 'mare' && i.mais === 3 && gemasDe(i).length === 1 && i.nome === CONJUNTOS.mare.pecas.peito[1]);
  const d = i.defesa, f = furosDe(i); lustrar(i, semente(5)); assert.ok(i.raridade === 4 && i.defesa > d && furosDe(i) > f && conjDe(i) === 'mare' && i.poder); assert.ok(custoAjuste(i, 30).ouro < custoAjuste(i, 45).ouro && custoLustre(i).ouro > 0);
});
test('conjunto cai de quem deveria, e raro', () => { const rng = semente(2); let c = 0, b = 0; for (let k = 0; k < 4000; k++) { const x = conjDoInimigo('rei_goblin', { chefe: true }, rng), y = conjDoInimigo('lobo', {}, rng); if (x) { c++; assert.equal(x.conj, 'arraial'); assert.ok(CONJUNTOS[x.conj].pecas[x.slot]); } if (y) b++; } assert.ok(c / 4000 > 0.35 && c / 4000 < 0.55); assert.ok(b / 4000 < 0.02 && b > 0); assert.equal(conjDoInimigo('inventado', { chefe: true }, () => 0), null); });

// ================================================================ armas de historia
test('oito armas de historia: molde, missao, dona e numeros sem sorteio', () => {
  assert.equal(ORDEM_LENDAS.length, 8); assert.equal(new Set(ORDEM_LENDAS.map((k) => LENDAS[k].base)).size, 8);
  for (const id of ORDEM_LENDAS) { const L = LENDAS[id], m = MISSOES.get(L.missao); assert.ok(ARMAS[L.base], id); assert.equal(m?.item?.lenda, id); assert.deepEqual(criarLenda(id, 20), criarLenda(id, 20)); const a = criarLenda(id, 10), b = criarLenda(id, 40); assert.ok(b.dano > a.dano); assert.ok(crescer(a, 40) && !crescer(a, 40)); assert.deepEqual(a, b); assert.ok(L.combina.every((c) => CLASSES[c])); for (const k of L.bonus) assert.ok(AFIXOS[k]); }
  for (const c of Object.keys(CLASSES)) assert.ok(ORDEM_LENDAS.some((k) => LENDAS[k].combina.includes(c)), c);
});
test('a forca da arma de historia fica junto da lendaria comum do mesmo nivel', () => { for (const id of ORDEM_LENDAS) for (const n of [12, 30, 50]) { let s = 0; for (let k = 0; k < 40; k++) s += criarItem({ nivel: n, raridade: 4, slot: 'arma', base: LENDAS[id].base, rng: semente(k) }).dano; const r = criarLenda(id, n).dano / (s / 40); assert.ok(r > 0.95 && r < 1.15, `${id} ${n}: ${r}`); } });
test('arma de historia nao vai para outra pessoa e volta se sumir', () => {
  const h = heroi(), i = criarLenda('coruja', 30); assert.equal(lendaDe(itemValido(i)), null); assert.equal(ofertaValida({ itens: [i], materiais: {}, ouro: 0 }).itens.length, 0); h.hist.feitas.m_lenda2 = 1; assert.deepEqual(lendasGuardadas(h), ['coruja']); h.casa.bau.push(i); assert.ok(temLenda(h, 'coruja') && !lendasGuardadas(h).length); assert.equal(lendaDe({ slot: 'arma', base: 'espada', lenda: 'coruja' }), null); assert.equal(lendaDe({ slot: 'arma', base: 'espada', lenda: 'constructor' }), null);
});
test('premio das missoes: arma no nivel da pessoa, peca do conjunto que ela ja usa', () => {
  const h = heroi('mago', 22); assert.equal(premioDe(h, MISSOES.get('m_lenda2')).item.nivel, 22); let p = premioDe(h, MISSOES.get('m_item2')).item; assert.equal(CONJUNTOS[conjDe(p)].combina.includes('mago'), true); h.equip.cabeca = criarPeca('tatu', 'cabeca', 20); h.mochila.push(criarPeca('tatu', 'peito', 20)); p = premioDe(h, MISSOES.get('m_item2')).item; assert.deepEqual([conjDe(p), p.slot], ['tatu', 'pernas']); assert.ok(premioDe(h, MISSOES.get('m_item1')).gemas.every(gemaValida));
});

// ================================================================ o que entra de fora
test('item de outra pessoa: pedra, furo e conjunto passam se forem de verdade', () => {
  const i = criarPeca('alvorada', 'peito', 20, 4, semente(1)); i.furo = 1; i.gemas = [['rubi', 5], ['onix', 1]]; const v = itemValido(JSON.parse(JSON.stringify(i))); assert.deepEqual([v.conj, v.furo, v.gemas], ['alvorada', 1, [['rubi', 5], ['onix', 1]]]);
  const f = itemValido({ slot: 'peito', base: 'manto', raridade: 1, nivel: 5, conj: 'alvorada', furo: 99, gemas: [['rubi', 5], ['rubi', 5], ['x', 1]] }); assert.ok(!f.conj && !f.furo && !gemasDe(f).length); for (const x of ['a', 5, {}, [null, [1]], [['rubi', 'x']]]) assert.ok(!gemasDe(itemValido({ ...i, gemas: x })).length);
});
test('visual de outra pessoa: conjunto e arma de historia so com nome conhecido', () => {
  const v = visualValido({ peito: 'armadura', arma: 'cajado', lenda: 'coruja', conj: { peito: 'alvorada', cabeca: '__proto__', arma: 'x' } }); assert.equal(v.lenda, 'coruja'); assert.deepEqual(v.conj, { peito: 'alvorada' }); assert.ok(!visualValido({ arma: 'espada', lenda: 'coruja' }).lenda); assert.ok(!visualValido({ conj: 5 }).conj);
});
test('heroi antigo ganha o saquinho vazio, e o novo guarda as pedras', () => { const h = heroi(); delete h.gemas; assert.equal(totalDeGemas(completar(JSON.parse(JSON.stringify(h)))), 0); ganharGema(h, ['opala', 4], 3); assert.equal(temGema(completar(JSON.parse(JSON.stringify(h))), 'opala', 4), 3); });

// ================================================================ equilibrio
test('pedras e bonus de conjunto somam sem estourar a ficha', () => {
  for (const c of Object.keys(CLASSES)) for (const n of [12, 30, 50]) {
    const h = vestir(heroi(c, n), 4), base = poderDe(calcularFicha(h)), com = (g) => { for (const i of Object.values(h.equip).filter(Boolean)) { delete i.gemas; const l = []; for (let k = 0; k < furosDe(i); k++) l.push(g); i.gemas = l; } return poderDe(calcularFicha(h)) / base; };
    const p2 = Math.max(...ORDEM_GEMAS.map((k) => com([k, 2]))), p5 = Math.max(...ORDEM_GEMAS.map((k) => com([k, 5]))); assert.ok(p2 > 1.04 && p2 < 1.3, `${c} ${n} grau 2: ${p2.toFixed(2)}`); assert.ok(p5 > 1.12 && p5 < 1.75, `${c} ${n} grau 5: ${p5.toFixed(2)}`);
    for (const k of ORDEM_CONJ) { const a = vestir(heroi(c, n), 3), rng = semente(8); for (const s of ESPACOS_CONJ) a.equip[s] = criarPeca(k, s, n, 3, rng); const cheio = poderDe(calcularFicha(a)); for (const s of ESPACOS_CONJ) delete a.equip[s].conj; const r = cheio / poderDe(calcularFicha(a)); assert.ok(r >= 1 && r < 1.22, `${c} ${n} ${k}: ${r.toFixed(2)}`); }
  }
});
/** Uma luta de brincadeira: cinco inimigos em volta, golpes no ritmo de sempre, e o que os dons somam ao dano. */
function luta(conj, lenda, seg = 240) {
  const rng = semente(11), antes = Math.random; Math.random = rng; const h = heroi(); for (const s of ESPACOS_CONJ) h.equip[s] = conj ? criarPeca(conj, s, 30, 3, rng) : null; h.equip.arma = lenda ? criarLenda(lenda, 30) : null;
  const e = { x: 0, z: 0, y: 0, r: 0, vivo: true, vida: 500, mana: 100, escudo: 0, ativos: [], recargas: { a: 1e9, pocao: 5 }, ultimoCombate: 0 }, fila = [], nasce = (n) => ({ id: n, x: Math.sin(n) * 2.2, z: Math.cos(n) * 2.2, y: 0, topo: 1, raio: 0.4, vida: 12, vidaMax: 12, d: {} }), j = { t: 0, heroi: h, eu: e, ficha: { vidaMax: 1000, manaMax: 100 }, social: {}, rede: { online: false }, inimigos: new Map(), ui: { falaHab() {} }, ef: new Proxy({}, { get: () => () => {} }), apos: (s, f) => fila.push({ t: j.t + s, f }), curar: (v) => { cura += v; }, ativar: (a) => { e.ativos = e.ativos.filter((x) => x.nome !== a.nome).concat({ ...a, ate: j.t + a.dura }); }, _golpear() {}, _lancar: (d, mult, a, alvo) => j.ferir(alvo, mult, { silencio: true }) };
  let dano = 0, cura = 0, prox = 5, erros = 0; for (let n = 0; n < 5; n++) j.inimigos.set(n, nasce(n));
  const D = new Dotes(j); j.dotes = D; j.ferir = (i, mult, o = {}) => { if (i.morto) return 0; const critico = rng() * 100 < 22 + (o.silencio ? 0 : D.critico(o.arma)), b = e.ativos.reduce((s, x) => s + (x.bonus?.dano || 0), 0), d = mult * D.mult(i) * (critico ? 1.7 : 1) * (1 + b / 100); if (!Number.isFinite(d)) erros++; const f = o.silencio ? 0 : D.executa(i, d, o.arma), t = Math.min(i.vida, f || d); dano += t; i.vida -= f || d; if (i.vida <= 0) { i.morto = true; j.inimigos.delete(i.id); D.caiu(i); const n = nasce(prox++); j.apos(0.6, () => j.inimigos.set(n.id, n)); } D.acertou(i, { critico, pesado: o.pesado, arma: o.arma, silencio: o.silencio, dx: 0, dz: 1 }); return d; };
  let bate = 0, golpe = 0, hab = 0, sofre = 0, levou = 0, bruto = 0, rola = 0;
  while (j.t < seg) {
    j.t += 0.05; e.ultimoCombate = j.t; e.ativos = e.ativos.filter((a) => a.ate > j.t); for (const q of fila.splice(0).filter((q) => (q.t > j.t ? (fila.push(q), false) : true))) q.f(); D.passo(0.05); if (j.t > rola) { rola = j.t + 5; D.esquivou(); }
    const vel = 1 + e.ativos.reduce((s, x) => s + (x.bonus?.velAtaque || 0), 0) / 100; bate -= 0.05 * vel; const l = [...j.inimigos.values()].filter((i) => !i.morto); if (bate <= 0 && l.length) { bate = 0.62; golpe++; j.ferir(l[0], 1, { arma: { ultima: true, fim: golpe % 4 === 0 } }); if (l[1] && !l[1].morto) j.ferir(l[1], 0.8, { arma: { ultima: true, fim: golpe % 4 === 0 } }); }
    if (j.t > hab) { hab = j.t + 5; for (const i of l.slice(0, 3)) j.ferir(i, 1.4, {}); D.habilidade(); } if (j.t > sofre) { sofre = j.t + 1.6; const i = l[0] || { x: 0, z: 0 }; bruto += 60; levou += D.apanhar(60, i.x, i.z); }
  }
  Math.random = antes; assert.equal(erros, 0); return { dano, cura: cura / 1000 / (seg / 60), levou: levou / bruto };
}
test('cada dom ajuda de verdade, e nenhum manda no jogo', () => {
  const base = luta(null, null), linhas = []; assert.equal(base.cura, 0); assert.equal(base.levou, 1);
  for (const [k, q] of [...ORDEM_CONJ.map((k) => [k, luta(k, null)]), ...ORDEM_LENDAS.map((k) => [k, luta(null, k)])]) { const r = q.dano / base.dano, valor = r + q.cura * 0.35 + (1 - q.levou) * 0.9; linhas.push(`${k}: dano ×${r.toFixed(2)}, cura ${(q.cura * 100).toFixed(0)}% da vida por minuto, leva ${(q.levou * 100).toFixed(0)}%, valor ${valor.toFixed(2)}`); if (process.env.VER) console.log(linhas.at(-1)); if (k !== 'alvorada') assert.ok(valor > (process.env.VER ? 0 : 1.06) && valor < 1.55, linhas.at(-1)); }
});
test('Segundo Folego: so no aperto, uma vez por minuto, e nao levanta morto', () => {
  const h = heroi(); for (const s of ESPACOS_CONJ) h.equip[s] = criarPeca('alvorada', s, 30); const e = { vivo: true, vida: 900, escudo: 0, x: 0, z: 0 }; let curou = 0; const j = { t: 0, heroi: h, eu: e, ficha: { vidaMax: 1000 }, social: {}, rede: {}, curar: (v) => { curou++; e.vida += v; }, ui: { falaHab() {} } }, D = new Dotes(j);
  D.perdeu(); assert.equal(curou, 0); e.vida = 200; D.perdeu(); assert.ok(curou === 1 && e.vida === 550 && e.escudo === 180); e.vida = 100; j.t = 30; D.perdeu(); assert.equal(curou, 1); j.t = 61; e.vida = 0; D.perdeu(); assert.equal(curou, 1); e.vida = 90; D.perdeu(); assert.equal(curou, 2);
});
test('nada disto entra no duelo', () => {
  const a = vestir(heroi('mago', 30), 1), b = vestir(heroi('mago', 30), 4); for (const s of ESPACOS_CONJ) b.equip[s] = criarPeca('vagalume', s, 30, 4); for (const i of Object.values(b.equip).filter(Boolean)) i.gemas = Array.from({ length: furosDe(i) }, () => ['rubi', 5]); b.equip.arma = { ...criarLenda('coruja', 30), gemas: [['rubi', 5]] };
  const f = (h) => { const x = fichaDuelo(calcularFicha(h), 30); return JSON.stringify([x.vidaMax, x.dano, x.critico, x.defesa, x.velocidade, x.manaMax, x.cadencia]); }; assert.equal(f(a), f(b));
  const D = new Dotes({ heroi: b, social: { duelo: {} }, eu: {}, t: 0 }); for (const k of Object.keys(DOM_N)) assert.equal(D.com(k), null); assert.equal(D.apanhar(50, 0, 0), 50); assert.equal(D.mult({ lento: 1 }), 1);
});
test('efeito de outra tela: nome estranho e numero quebrado nao passam', () => { const vi = [], D = new Dotes({ heroi: null }); D.cena = { ver: (k, d) => vi.push([k, d]) }; for (const x of [null, 5, ['nada'], ['__proto__'], [{}]]) D.remoto(x); assert.equal(vi.length, 0); D.remoto(['onda', 'x', NaN, 1e9, null, {}, [], 99, 99]); assert.equal(vi.length, 1); assert.ok(Object.values(vi[0][1]).every(Number.isFinite) && vi[0][1].r <= 9 && vi[0][1].n <= 9); });
