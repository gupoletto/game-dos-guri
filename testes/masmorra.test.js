// O Subsolo: toda planta sorteada tem caminho, premio e saida; as armadilhas dao para passar; o estado sobrevive a troca de dono da sala.
import test from 'node:test';
import assert from 'node:assert/strict';
import { INIMIGOS, PULO } from '../src/dados.js';
import { CENAS_PORAO } from '../src/historia/porao.js';
import { ANDAR_MAX, BALCAO, CENAS, CISMAS, ESPINHO, LANCHES, Memoria, N, PORAO, Subsolo, T, TEMAS, agora, alturaPorao, dono, espeta, espinho, estadoValido, faltamFusiveis, gerar, lancheDe, nivelDoAndar, noPorao, paradas, portasFechadas, precoDoLanche, premioDoAndar, salaEm, solidosDaPlanta, subsoloValido, xDe, zDe } from '../src/masmorra.js';
import { lerOnda, nomeProprio } from '../src/missoes.js';
import { novoHeroi, semente } from '../src/regras.js';
import { completar } from '../src/save.js';
import { Simulacao } from '../src/simulacao.js';
import { altura, dentroDeCasa, mover, nomeDoLugar, solidos, colidir } from '../src/terreno.js';
import { ELEVADOR, noAlem, zonaEm } from '../src/zonas.js';

const { abs, hypot, floor } = Math, muitas = []; for (let s = 1; s <= 60; s++) for (const a of [1, 2, 3, 4, 6, 9, 13, 18, 30]) muitas.push(gerar(s * 104729, a));
const usar = (p) => { agora.p = p; solidos('porao', solidosDaPlanta(p)); solidos('grades', []); };
/** Anda pelo andar com a regra de colisao de verdade, em passos de meio metro, e devolve ate onde da para ir. */
function alcance(p, de, fechadas = []) {
  usar(p); solidos('grades', fechadas); const P = 0.5, k = (x, z) => `${Math.round(x / P)},${Math.round(z / P)}`, vistos = new Set([k(de.x, de.z)]), fila = [{ x: Math.round(de.x / P) * P, z: Math.round(de.z / P) * P }], cabe = (x, z) => { if (dono(x, z) < 0) return false; const q = { x, z }; colidir(q, 0.35); return hypot(q.x - x, q.z - z) < 0.12; };
  while (fila.length) { const q = fila.pop(); for (const [a, b] of [[P, 0], [-P, 0], [0, P], [0, -P]]) { const x = q.x + a, z = q.z + b, c = k(x, z); if (vistos.has(c) || !cabe(x, z)) continue; vistos.add(c); fila.push({ x, z }); } }
  return (q, r) => { for (const c of vistos) { const [x, z] = c.split(',').map((v) => v * P); if (hypot(x - q.x, z - q.z) < r) return true; } return false; };
}

test('o Subsolo fica num canto so dele do mapa, longe das casas e das outras zonas', () => {
  assert.ok(noAlem(PORAO.x) && noPorao(PORAO.x) && !dentroDeCasa(PORAO.x)); assert.equal(zonaEm(PORAO.x).id, 'porao'); assert.equal(zonaEm(4000).id, 'lago'); assert.equal(zonaEm(3000).id, 'ceu'); assert.ok(!noPorao(4000) && !noPorao(ELEVADOR.x));
  agora.p = null; assert.equal(nomeDoLugar(PORAO.x, 0), 'O Subsolo'); assert.ok(xDe(N - 1) + T < PORAO.x + 300);
});
test('mesma semente, mesmo andar: igual em todo aparelho; semente diferente: andar diferente', () => {
  const a = gerar(777, 5), b = gerar(777, 5); assert.deepEqual([...a.mapa], [...b.mapa]); assert.deepEqual(a.coisas, b.coisas); assert.deepEqual(a.salas, b.salas);
  const formas = new Set(); for (let s = 0; s < 60; s++) formas.add([...gerar(s * 31 + 5, 4).mapa].join('')); assert.ok(formas.size > 55, `${formas.size} plantas diferentes em 60`);
  const temas = new Set(muitas.map((p) => p.tema)), cismas = new Set(muitas.map((p) => p.cisma)), formatos = new Set(muitas.flatMap((p) => p.salas.map((s) => s.forma))); assert.equal(temas.size, 5); assert.equal(cismas.size, Object.keys(CISMAS).length + 1); assert.ok(formatos.size >= 4);
});
test('toda planta tem comeco, fim, premio e fusiveis, e so bicho que existe', () => {
  for (const p of muitas) {
    const q = `andar ${p.andar} semente ${p.semente}`, t = (k) => p.salas.filter((s) => s.tipo === k).length; assert.equal(t('entrada'), 1, q); assert.equal(t(p.chefe ? 'chefe' : 'saida'), 1, q); assert.ok(p.salas.every((s) => s.tipo), q); assert.ok(t('tesouro') + t('mimico') >= 1, `${q}: sem bau`); assert.ok(p.fusiveis >= 1 && p.fusiveis <= 3, q);
    assert.ok(t('mimico') <= 1, q); if (p.andar === 1) assert.equal(t('mimico'), 0, q); assert.ok(p.salas[p.fim].dist >= 2, `${q}: saida colada na entrada`);
    for (const s of p.salas) if (s.luta) for (const o of s.luta.ondas) for (const x of lerOnda(o)) { assert.ok(INIMIGOS[x.tipo] && !INIMIGOS[x.tipo].cerco, `${q}: ${x.tipo}`); assert.ok(x.tipo !== 'sindico' || p.andar % 9 === 0); }
    if (p.andar % 9 === 0) assert.equal(lerOnda(p.salas[p.fim].luta.ondas[0])[0].tipo, 'sindico'); for (const s of p.salas) if (s.tipo === 'memoria') { assert.ok(s.ordem.length >= 3 && s.ordem.length <= 6); assert.ok(s.ordem.every((v, i) => v >= 0 && v < 4 && v !== s.ordem[i - 1]), q); }
  }
  assert.equal(CENAS, CENAS_PORAO.length); for (const T_ of Object.values(TEMAS)) for (const c of T_.chefes) assert.ok(INIMIGOS[c].chefe);
});
test('de pe no chao: da para ir da entrada a toda sala, a todo fusivel e ao elevador', () => {
  for (const p of muitas.filter((_, i) => i % 5 === 0)) {
    const q = `andar ${p.andar} semente ${p.semente}`, vai = alcance(p, p.salas[0].frente); for (const s of p.salas) { assert.ok(vai(s.frente || s, s.frente ? 0.8 : s.tipo === 'estranha' ? 2.4 : 1.8), `${q}: nao chega na sala ${s.i} (${s.tipo})`); if (s.placas) for (const [i, l] of s.placas.entries()) assert.ok(vai(l, 0.9), `${q}: placa ${i} tapada`); }
    for (const s of p.salas) if (s.luta) { const c = Array(p.salas.length).fill(0); c[s.i] = 1; const f = portasFechadas(p, c); assert.equal(f.length, s.viz.length, `${q}: grade`); const so = alcance(p, s.tipo === 'chefe' ? s.frente : { x: s.x + (s.tipo === 'mimico' ? 1.4 : 0), z: s.z }, f); for (const o of p.salas) if (o !== s) assert.ok(!so(o, 2.5), `${q}: a grade da sala ${s.i} deixa passar para ${o.i}`); }
  } agora.p = null; solidos('porao', []); solidos('grades', []);
});
test('parede e parede: ninguem anda, nasce ou cai fora do andar', () => {
  const p = gerar(4242, 6); usar(p); assert.equal(alturaPorao(p.salas[0].x, p.salas[0].z), 0); assert.ok(altura(xDe(0), zDe(0)) > 10); const s = p.salas[0], e = { x: s.x, z: s.z }; let fora = 0; const rng = semente(9); for (let i = 0; i < 4000; i++) { const a = floor(i / 40) * 2.4 + rng(); mover(e, e.x + Math.sin(a) * 0.2, e.z + Math.cos(a) * 0.2, 0.35); if (dono(e.x, e.z) < 0) fora++; } assert.equal(fora, 0); assert.ok(salaEm(s.x, s.z) === s); agora.p = null; solidos('porao', []);
});
test('espinhos: sempre existe uma hora de passar, e a alavanca se alcanca sem apanhar', () => {
  let livre = 0; for (let t = 0; t < 27; t += 0.01) livre += espinho(0, t) < 0.7; const parte = livre / 2700; assert.ok(parte > 0.55 && parte < 0.75, `${parte}`); assert.ok(ESPINHO.dano * 5 < 0.6, 'cinco descuidos nao matam');
  // quem anda a 5 m/s da porta ate o meio, saindo na hora certa, chega inteiro
  for (const p of muitas.filter((q) => q.salas.some((s) => s.espinhos)).slice(0, 60)) { const s = p.salas.find((q) => q.espinhos); for (const c of p.corredores) for (const d of c.portas) { if (d.sala !== s.i) continue; let deu = false; for (let t0 = 0; t0 < 2.7 && !deu; t0 += 0.05) { let t = t0, k = 0, dor = false; const D = hypot(d.x - s.x, d.z - s.z) - 1.2, para = [0, 0]; while (k < D && t < t0 + 9) { const x = d.x + ((s.x - d.x) * k) / hypot(d.x - s.x, d.z - s.z), z = d.z + ((s.z - d.z) * k) / hypot(d.x - s.x, d.z - s.z); if (espeta(s.espinhos, x, z, t)) { dor = true; break; } const nk = k + 5 * 0.02, nx = d.x + ((s.x - d.x) * nk) / hypot(d.x - s.x, d.z - s.z), nz = d.z + ((s.z - d.z) * nk) / hypot(d.x - s.x, d.z - s.z); let perigo = false; for (let f = 0; f < 0.42; f += 0.06) perigo ||= !!espeta(s.espinhos, nx + ((s.x - d.x) / D) * 5 * f, nz + ((s.z - d.z) / D) * 5 * f, t + f); if (!perigo) k = nk; t += 0.02; } deu = !dor && k >= D; } assert.ok(deu, `andar ${p.andar} semente ${p.semente}: espinhos sem passagem`); } }
  assert.ok(PULO.alto > 0.55, 'pulo passa por cima');
});
test('jogo das luzes: mostra a ordem inteira, aceita a certa e recomeca na errada', () => {
  const m = new Memoria([2, 0, 3]), vi = []; assert.equal(m.pisar(2), ''); m.mostrar(); let antes = -1; for (let t = 0; t < 4; t += 0.02) { const a = m.passo(0.02); if (a !== antes && a >= 0) vi.push(a); antes = a; } assert.deepEqual(vi, [2, 0, 3]); assert.equal(m.fase, 'vez');
  assert.equal(m.pisar(2), 'boa'); assert.equal(m.pisar(1), 'errou'); assert.equal(m.pisar(0), ''); m.mostrar(); for (let t = 0; t < 4; t += 0.02) m.passo(0.02); assert.equal(m.pisar(2), 'boa'); assert.equal(m.pisar(0), 'boa'); assert.equal(m.pisar(3), 'certo'); assert.equal(m.fase, 'certo');
});
const jog = (id, x, z) => ({ id, x, z, r: 0, vel: 0, vida: 500, vidaMax: 500, vivo: true, nivel: 20, flags: 1 });
function sala(seed = 3) { const ev = [], s = new Simulacao({ rng: semente(seed), emitir: (t, d) => ev.push({ t, d }) }); return { s, ev, poe: (id, x, z) => s.jogador(id, jog(id, x, z)), corre: (seg) => { for (let i = 0; i < seg * 20; i++) s.passo(0.05); } }; }
test('visita inteira: entra, a grade fecha, vence, acende tudo, desce com todo mundo e some quando esvazia', () => {
  const { s, ev, poe, corre } = sala(); poe('a', ELEVADOR.x, ELEVADOR.z); assert.ok(s.porao.pedir('a', ['entra', 1])); let v = s.porao.v; usar(v.p); assert.equal(v.p.andar, 1); assert.equal(estadoValido(s.foto('a').p).semente, v.p.semente);
  const E = v.p.salas[0]; poe('a', E.x, E.z); poe('b', ELEVADOR.x, ELEVADOR.z); const planta = v.p; assert.ok(s.porao.pedir('b', ['entra', 4])); assert.equal(s.porao.v.p, planta, 'quem chega depois cai no mesmo andar'); assert.ok(!s.porao.pedir('a', ['desce']), 'sem fusivel nao desce');
  for (const q of v.p.salas) { if (!q.fusivel) continue; if (q.luta) { assert.ok(!s.porao.pedir('a', ['sala', q.i]) || dist(q, E) < 18, 'longe demais'); poe('a', q.x, q.z); s.porao.pedir('a', ['sala', q.i]); assert.equal(v.salas[q.i], 1); for (let n = 0; n < 60 && v.salas[q.i] === 1; n++) { corre(1); for (const e of [...s.inimigos.values()]) if (e.luta === `porao:${q.i}`) { assert.ok(dono(e.x, e.z) >= 0, 'nasceu na parede'); s.golpe('a', { id: e.id, d: 1e9, e: 'neutro' }); } } assert.equal(v.salas[q.i], 2, 'sala vencida'); } else { poe('a', q.x, q.z); assert.ok(s.porao.pedir('a', ['feito', q.i])); assert.ok(!s.porao.pedir('a', ['feito', q.i]), 'uma vez so'); } }
  assert.equal(faltamFusiveis(v.p, v.salas), 0); const c = v.p.salas[v.p.fim].cabine; poe('a', c.x, c.z + 1); assert.ok(s.porao.pedir('a', ['desce'])); assert.ok(s.foto('a').p[3] > 0); corre(7); v = s.porao.v; assert.equal(v.p.andar, 2); assert.notEqual(v.p.semente, planta.semente); assert.ok(v.salas.every((x) => x === 0));
  poe('a', ELEVADOR.x, ELEVADOR.z); corre(27); assert.equal(s.porao.v, null); assert.ok(!('p' in s.foto('a'))); assert.equal([...s.inimigos.values()].filter((e) => /^porao/.test(e.luta || '')).length, 0); assert.ok(ev.some((e) => e.t === 'luta' && e.d.k.startsWith('porao:') && e.d.fase === 'venceu')); agora.p = null;
});
const dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
test('todo mundo caiu: a sala se arruma e da para tentar de novo; o Bau Que Morde nasce onde estava o bau', () => {
  let p, seed = 1; const { s, poe, corre } = sala(5); while (!(p = gerar(seed, 2)).salas.some((q) => q.tipo === 'mimico')) seed++; poe('a', ELEVADOR.x, ELEVADOR.z); s.porao._abrir(2, seed); usar(s.porao.v.p); const q = s.porao.v.p.salas.find((x) => x.tipo === 'mimico'); poe('a', q.x + 1.5, q.z); assert.ok(s.porao.pedir('a', ['sala', q.i])); corre(1.2); const m = [...s.inimigos.values()].find((e) => e.tipo === 'mimico'); assert.ok(m && dist(m, q) < 2.5);
  poe('a', ELEVADOR.x, ELEVADOR.z); poe('b', s.porao.v.p.salas[0].x, s.porao.v.p.salas[0].z); corre(8); if (dist(s.porao.v.p.salas[0], q) > q.luta.raio * 2 + 16) { assert.equal(s.porao.v.salas[q.i], 0); assert.ok(![...s.inimigos.values()].some((e) => e.tipo === 'mimico')); } agora.p = null;
});
test('o dono da sala saiu: o outro aparelho segue no mesmo andar, com os mesmos fusiveis', () => {
  const a = sala(8), b = sala(9); a.poe('a', ELEVADOR.x, ELEVADOR.z); a.s.porao.pedir('a', ['entra', 1]); const v = a.s.porao.v; usar(v.p); const q = v.p.salas.find((x) => x.fusivel && !x.luta); a.poe('a', q.x, q.z); a.s.porao.pedir('a', ['feito', q.i]); const foto = JSON.parse(JSON.stringify(a.s.foto('a').p)); b.poe('a', q.x, q.z); b.s.adotar([], null, foto);
  assert.equal(b.s.porao.v.p.semente, v.p.semente); assert.equal(b.s.porao.v.salas[q.i], 2); assert.deepEqual([...b.s.porao.v.p.mapa], [...v.p.mapa]); agora.p = null;
});
test('o que vem da rede e do que foi salvo passa por conferencia', () => {
  for (const x of [null, 5, [], [1], [1, 0, '000', 0], [1, 99, '0000', 0], [1, 2, 'zzzz', 0], [1.5, 2, '0000', 0], [1, 2, '0'.repeat(40), 0]]) assert.equal(estadoValido(x), null); assert.deepEqual(estadoValido([-1, 3, '01200', 999]), { semente: 4294967295, andar: 3, salas: [0, 1, 2, 0, 0], prazo: 60 });
  assert.deepEqual(subsoloValido({ fundo: 999, fichas: -4, andares: '7' }), { fundo: ANDAR_MAX, fichas: 0, andares: 7 }); assert.deepEqual(subsoloValido('oi'), { fundo: 0, fichas: 0, andares: 0 }); const novo = novoHeroi({ nome: 'x', classe: 'guerreiro', aparencia: { visual: {} } }); delete novo.porao; const h = completar(novo); assert.deepEqual(h.porao, { fundo: 0, fichas: 0, andares: 0 });
  const { s, poe } = sala(); poe('a', ELEVADOR.x, ELEVADOR.z); for (const d of [null, 3, ['sala', 1], ['feito', 0], ['desce'], ['x']]) assert.ok(!s.porao.pedir('a', d)); assert.ok(!s.porao.pedir('ninguem', ['entra', 1])); s.porao.pedir('a', ['entra', 1e9]); assert.equal(s.porao.v.p.andar, ANDAR_MAX);
});
test('equilibrio: o nivel sobe com o andar, o premio acompanha e repetir andar facil rende pouco', () => {
  for (let n = 2; n <= ANDAR_MAX; n++) assert.ok(nivelDoAndar(n) >= nivelDoAndar(n - 1)); assert.ok(nivelDoAndar(1) <= 8 && nivelDoAndar(9) <= 30); assert.deepEqual(paradas(0), [1]); assert.deepEqual(paradas(7), [1, 4, 7]); assert.ok(paradas(30).at(-1) <= ANDAR_MAX);
  const p = gerar(5, 1); assert.ok(premioDoAndar(p, 1e9, 50).xp < 0.05); assert.ok(premioDoAndar(p, 1e9, 7).xp <= 0.35); const pr = muitas.find((q) => q.cisma === 'pressa'); assert.equal(premioDoAndar(pr, 100).fichas, premioDoAndar(pr, 999).fichas * 2);
  for (const o of BALCAO) assert.ok(o.custo > 0 && (o.material || o.raridade)); for (const l of LANCHES) assert.ok(l.cura || l.bonus); assert.ok(LANCHES.includes(lancheDe(p, 3))); assert.ok(precoDoLanche(p) < 100);
  agora.p = muitas.find((q) => q.salas.some((s) => s.luta?.ondas.flat().some((o) => o.includes('!')))); const s = agora.p.salas.find((q) => q.luta?.ondas.flat().some((o) => o.includes('!'))), o = s.luta.ondas.findIndex((x) => x.some((y) => y.includes('!'))), i = lerOnda(s.luta.ondas[o]).findIndex((x) => x.nome); assert.ok(nomeProprio(`q:porao:${s.i}:${o}:${i}`)); agora.p = null;
});
