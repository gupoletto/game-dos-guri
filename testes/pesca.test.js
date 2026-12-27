import { CULTURAS } from '../src/horta.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { FESTAS, LAGO, MATERIAIS } from '../src/dados.js';
import { apoioDaRede, calcularFicha, novoHeroi } from '../src/regras.js';
import { AGUAS, HORAS, LINHA, ORDEM_PEIXES, ORDEM_RECEITAS, PEIXES, Pescaria, RECEITAS, TOPO_VARA, TRALHAS, VARAS, aguaEm, chaveDa, comprarVara, cozinhar, especies, faltaPara, guardar, lanceEm, moradores, parteDoDia, pescaNova, pescaValida, precoDoPeixe, quemMorde, sabe, separar, tirarPrato, vender } from '../src/pesca.js';
import { BREJO } from '../src/regioes.js';
import { ILHAS } from '../src/ilhas.js';
import { LUGARES } from '../src/dados.js';
import { colidir } from '../src/terreno.js';

const sorteio = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const heroi = (o = {}) => ({ nivel: 20, ouro: 1e6, materiais: Object.fromEntries(Object.keys(MATERIAIS).map((k) => [k, 50])), pesca: { ...pescaNova(), vara: 1 }, ...o });

/** Gente pescando: reage com atraso, erra a mao de vez em quando e nao ve numero nenhum, so a cor da linha. */
function joga(op, { atraso = 0.26, solta = 74, volta = 38, sempre = false } = {}) {
  const rng = op.rng || Math.random, p = new Pescaria(op); let quando = null, puxa = false, manda = false, muda = 0; const dt = 1 / 30, ve = (v) => { manda = v; muda = p.total + atraso * (0.7 + rng() * 0.7); };
  for (let q = 0; q < 30 * 240 && !p.fim; q++) {
    const ev = p.passo(dt, puxa); if (ev === 'fisga') quando = p.total + atraso * (0.8 + rng() * 0.9); if (p.fase === 'fisga' && quando && p.total >= quando) { p.aperta(); quando = null; puxa = manda = true; }
    if (p.fase === 'luta') { const quer = sempre || (p.briga > 0 || ev === 'aviso' ? false : p.tensao > solta ? false : p.tensao < volta ? true : manda); if (quer !== manda) ve(quer); if (p.total >= muda) puxa = manda; }
  } return p;
}
/** Gente apressada: segura o botao e pronto. */
const bruto = (op) => joga(op, { sempre: true });
const taxa = (f, n, op) => { let ok = 0, t = 0; const rng = sorteio(77); for (let i = 0; i < n; i++) { const p = f({ ...op, rng }); if (p.fim === 'pegou') ok++; t += p.total; } return { ok: ok / n, t: t / n }; };

test('peixes: dados inteiros, toda agua tem peixe a qualquer hora e todo peixe pode aparecer', () => {
  assert.ok(ORDEM_PEIXES.length === 30); const nomes = new Set(); for (const id of ORDEM_PEIXES) { const f = PEIXES[id]; assert.ok(AGUAS[f.agua], id); assert.ok(f.hora === null || HORAS[f.hora], id); assert.ok(f.de > 0 && f.ate >= f.de && f.raro >= 1 && f.raro <= 5, id); assert.match(f.cor, /^#[0-9a-f]{6}$/); assert.ok(f.frase.length > 8 && f.frase.length < 90, id); assert.ok(!nomes.has(f.nome)); nomes.add(f.nome); }
  for (const a of Object.keys(AGUAS)) for (const h of Object.keys(HORAS)) assert.ok(moradores(a, h).length >= 1, `${a} ${h}`);
  const vi = new Set(), rng = sorteio(5); for (const a of Object.keys(AGUAS)) for (const h of Object.keys(HORAS)) for (let i = 0; i < 3000; i++) { const q = quemMorde({ agua: a, hora: h, vara: 2, rng }); if (q.peixe) { vi.add(q.peixe); const f = PEIXES[q.peixe]; assert.ok(f.agua === a && (!f.hora || f.hora === h) && q.tam >= f.de && q.tam <= f.ate); } else assert.ok(TRALHAS[q.tralha]); }
  assert.deepEqual(ORDEM_PEIXES.filter((id) => !vi.has(id)), ['jurandir']); assert.equal(quemMorde({ agua: 'lago', hora: 'dia', alvo: 'jurandir', rng }).peixe, 'jurandir');
  for (let h = 0; h < 24; h += 0.25) assert.ok(HORAS[parteDoDia(h)]);
});
test('raridade: comum e comum, raro e raro, e a vara boa ajuda sem virar festa', () => {
  const conta = (vara, sorte) => { const rng = sorteio(11), c = [0, 0, 0, 0, 0, 0]; let n = 0; for (let i = 0; i < 20000; i++) { const q = quemMorde({ agua: 'lago', hora: 'dia', vara, sorte, rng }); if (q.peixe) { c[PEIXES[q.peixe].raro]++; n++; } } return c.map((v) => v / n); };
  const a = conta(1, 0), b = conta(TOPO_VARA, 40); assert.ok(a[1] > 0.7 && a[4] < 0.05, a.join()); assert.ok(b[4] > a[4] * 2 && b[4] < 0.3 && b[1] > 0.3, b.join());
  const rng = sorteio(3); let n = 0; for (let i = 0; i < 400; i++) if (quemMorde({ agua: 'brejo', hora: 'noite', alvo: 'traira', rng }).peixe === 'traira') n++; assert.ok(n > 180, `peixe de missao ${n}`);
});
test('a briga: gente de reflexo comum pega o que a vara aguenta; segurar o botao sem pensar nao basta', () => {
  const caso = (id, vara) => taxa(joga, 260, { agua: PEIXES[id].agua, hora: PEIXES[id].hora || 'dia', vara, alvo: id, livro: {} });
  // so as pescarias em que veio o peixe pedido contam; aqui o alvo entra direto na linha
  const direto = (id, vara, f = joga) => { const rng = sorteio(id.length * 97 + vara); let ok = 0, t = 0; for (let i = 0; i < 260; i++) { const p = f({ agua: 'lago', hora: 'dia', vara, rng, alvo: 'jurandir', fixo: id }); if (p.fim === 'pegou') ok++; t += p.total; } return { ok: ok / 260, t: t / 260 }; };
  assert.ok(caso('lambari', 1).ok > 0.8); const real = PEIXES.jurandir.forca; const linhas = []; try { for (const r of [1, 2, 3, 4, 5]) for (const v of [1, 2, 3, 4]) { PEIXES.jurandir.forca = r; const q = direto('x', v), b = direto('x', v, bruto); linhas.push(`raro ${r} vara ${v}: ${(q.ok * 100).toFixed(0)}% ${q.t.toFixed(0)}s, no bruto ${(b.ok * 100).toFixed(0)}%`); if (r <= v) assert.ok(q.ok > 0.78, linhas.at(-1)); if (r === v + 1) assert.ok(q.ok > 0.55, linhas.at(-1)); if (r >= v + 3) assert.ok(q.ok < 0.6, linhas.at(-1)); if (r >= 2) assert.ok(b.ok < 0.35, linhas.at(-1)); assert.ok(q.t < 45, linhas.at(-1)); } } finally { PEIXES.jurandir.forca = real; if (process.env.VER) console.log(linhas.join('\n')); }
});
test('fisgar: apertar na beliscada espanta, na hora certa fisga, e quem dorme fica sem peixe', () => {
  const p = new Pescaria({ agua: 'lago', rng: sorteio(9) }); while (p.passo(0.05) !== 'caiu'); p.belisca = [p.t + 0.3]; p.morde = p.t + 3; while (p.passo(0.05) !== 'belisca'); assert.equal(p.aperta(), 'cedo'); assert.ok(p.morde > p.t + 1.5); assert.equal(p.aperta(), null); while (p.passo(0.05) !== 'fisga'); assert.equal(p.aperta(), 'fisgou'); assert.equal(p.fase, 'luta');
  const d = new Pescaria({ agua: 'lago', rng: sorteio(4) }); for (let i = 0; i < 2000 && !d.fim; i++) d.passo(0.05); assert.equal(d.fim, 'nada'); assert.ok(d.total < 40);
  assert.ok(LINHA.janela >= 1); // tempo de gente, com toque na tela
});
test('agua: cada uma no seu lugar, e da para pescar da margem em todas', () => {
  assert.equal(aguaEm(LAGO.x, LAGO.z), 'lago'); assert.equal(aguaEm(0, 0), null); assert.equal(aguaEm(1200, 0), null); const vi = new Map();
  const tenta = (cx, cz, r) => { for (let a = 0; a < 6.28; a += 0.13) for (let d = 0; d < r; d += 2.5) { const p = { x: cx + Math.sin(a) * d, z: cz + Math.cos(a) * d }; if (aguaEm(p.x, p.z)) continue; const q = { ...p }; colidir(q, 0.35); if (Math.hypot(q.x - p.x, q.z - p.z) > 0.05) continue; const l = lanceEm(p.x, p.z, a); if (l) { assert.equal(aguaEm(l.x, l.z), l.agua); assert.ok(l.d >= 3 && l.d <= 8.6); vi.set(l.agua, (vi.get(l.agua) || 0) + 1); } } };
  tenta(LAGO.x, LAGO.z, 62); tenta(BREJO.x, BREJO.z, 70); const br = LUGARES.find((l) => l.id === 'brasa'); tenta(br.x, br.z, 90); tenta(300, -290, 110); tenta(-395, 8, 60); for (const i of ILHAS.slice(0, 3)) tenta(i.x, i.z, i.raio + 20); tenta(3000, 0, 40); for (const a of Object.keys(AGUAS)) assert.ok(vi.get(a) > 3, `${a}: ${vi.get(a) || 0}`);
});
test('varas: preco sobe, cada agua especial avisa o que falta', () => {
  const h = heroi({ nivel: 1 }); assert.match(faltaPara(pescaNova(), 'lago'), /vara/); assert.equal(faltaPara(h.pesca, 'lago'), null); assert.match(faltaPara(h.pesca, 'fogo'), /Ferro/); assert.match(faltaPara(h.pesca, 'ceu'), /Pipo/); assert.match(comprarVara(h, 2), /nível/); h.nivel = 50; assert.match(comprarVara(h, 3), /uma de cada vez/); for (let n = 2; n <= TOPO_VARA; n++) { const o = h.ouro; assert.equal(comprarVara(h, n), null); assert.equal(o - h.ouro, VARAS[n].preco.ouro); } assert.equal(faltaPara({ ...h.pesca, nuvem: 1 }, 'ceu'), null); assert.equal(faltaPara(h.pesca, 'fogo'), null);
  for (let n = 2; n <= TOPO_VARA; n++) { assert.ok(VARAS[n].preco.ouro > (VARAS[n - 1].preco?.ouro || 0) && VARAS[n].nivel > VARAS[n - 1].nivel && VARAS[n].forca > VARAS[n - 1].forca); for (const k of Object.keys(VARAS[n].preco)) assert.ok(k === 'ouro' || MATERIAIS[k], k); }
});
test('receitas: todas possiveis, gastam certo e nenhuma vale mais que uma pocao boa', () => {
  assert.equal(ORDEM_RECEITAS.length, 21); for (const id of ORDEM_RECEITAS.filter((k) => !CULTURAS[chaveDa(k)])) {
    const r = RECEITAS[id], c = chaveDa(id); assert.ok(c === null || PEIXES[c], `${id} se aprende com peixe`); for (const k of Object.keys(r.pede)) assert.ok(k === 'peixe' || k === 'tres' || PEIXES[k] || MATERIAIS[k], `${id} ${k}`);
    const h = heroi(); assert.equal(sabe(h, id), c === null); assert.equal(cozinhar(h, id), null, 'sem peixe nao sai'); for (const q of ['lambari', 'tilapia', 'cascudo', c].filter(Boolean)) { guardar(h, q, PEIXES[q].de); guardar(h, q, PEIXES[q].de); guardar(h, q, PEIXES[q].de); } const antes = structuredClone([h.pesca.cesto, h.materiais]), usa = cozinhar(h, id); assert.ok(usa, id); assert.equal(h.pesca.pratos[id], 1);
    for (const [k, v] of Object.entries(r.bonus)) { const g = novoHeroi({ nome: 'T', classe: 'guerreiro', aparencia: {} }); while (g.nivel < 30) { g.nivel++; g.atributos.forca += 2; } assert.notDeepEqual(calcularFicha(g, [{ bonus: { [k]: v } }]), calcularFicha(g, []), `${id}: ${k} nao faz nada`); }
    for (const [k, n] of Object.entries(usa)) assert.equal((PEIXES[k] ? antes[0][k] - (h.pesca.cesto[k] || 0) : antes[1][k] - h.materiais[k]), n); assert.ok(tirarPrato(h, id) && !tirarPrato(h, id));
    const soma = Object.entries(r.bonus).reduce((s, [k, v]) => s + v / ({ frio: 6, fogo: 6, ouro: 3, sorte: 3, xp: 1.4, mana: 2, danoCritico: 2, regen: 0.25, critico: 0.6, velocidade: 0.7, defesa: 1.2, vida: 1.1 }[k] || 1), 0); assert.ok(soma >= 4 && soma <= 15.5, `${id} vale ${soma.toFixed(1)}`);
  }
  const h = heroi(); h.pesca.cesto = { garoupa: 2, lambari: 1, tilapia: 1 }; assert.deepEqual(separar(h, 'frito'), { lambari: 1, tilapia: 1 }); h.pesca.cesto = { garoupa: 9 }; assert.equal(separar(h, 'frito'), null, 'peixe caro nao vai para a frigideira sem querer');
  const f = FESTAS.peixada, a = apoioDaRede({ nome: f.nome, bonus: { ...f.bonus, dano: 999, critico: 50 }, dura: 9e9 }, 100); assert.deepEqual(a.bonus, f.bonus); assert.equal(a.dura, f.dura);
});
test('livro, venda e o que vem de fora', () => {
  const h = heroi(); assert.deepEqual(guardar(h, 'lambari', 9), { novo: true, recorde: false }); assert.deepEqual(guardar(h, 'lambari', 12), { novo: false, recorde: true }); assert.deepEqual(guardar(h, 'lambari', 8), { novo: false, recorde: false }); assert.deepEqual(h.pesca.livro.lambari, [3, 12]); assert.equal(especies(h.pesca), 1); const o = h.ouro; assert.equal(vender(h, 'lambari', 99), 3 * precoDoPeixe('lambari', 20)); assert.equal(h.ouro - o, 3 * precoDoPeixe('lambari', 20)); assert.equal(vender(h, 'lambari', 1), 0); guardar(h, 'jurandir', 340); assert.ok(!h.pesca.cesto.jurandir);
  const v = pescaValida({ vara: 99, nuvem: 'sim', livro: { lambari: [1e9, 1e9], __proto__: [1, 1], nada: [3, 3], truta: 'x' }, cesto: { lambari: 1e9, jurandir: 4, truta: -3, bota: 2 }, pratos: { moqueca: 2.9, x: 1 } }); assert.deepEqual(v, { vara: TOPO_VARA, nuvem: 1, livro: { lambari: [9999, 16] }, cesto: { lambari: 99 }, pratos: { moqueca: 2 }, feitas: {} }); for (const l of [null, 3, 'x', []]) assert.deepEqual(pescaValida(l), pescaNova()); assert.deepEqual(pescaValida(pescaValida(h.pesca)), pescaValida(h.pesca));
});
