// A historia inteira, conferida sem abrir o jogo: textos, lugares, premios e o caminho do comeco ao fim.
import { PISTAS } from '../src/corrida.js';
import { CULTURAS } from '../src/horta.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Conversa, ler, preencher } from '../src/conversa.js';
import { AFIXOS, ARMAS, EMOTES, HABILIDADES, ELEMENTOS, INIMIGOS, MATERIAIS, PECAS, PODERES } from '../src/dados.js';
import { FUNDO, MARCOS } from '../src/historia/lugares.js';
import { PESSOAS } from '../src/historia/pessoas.js';
import { MAGIAS, sabe } from '../src/magias.js';
import { CAPITULOS, HISTORIA, PROLOGO } from '../src/historia/principal.js';
import { ESTRANHOS } from '../src/historia/estranhos.js';
import { PORTO, noMar } from '../src/ilhas.js';
import { MARE } from '../src/historia/mar.js';
import { ALTURAS } from '../src/historia/alto.js';
import { ALEM } from '../src/historia/alem.js';
import { nivelDoAndar } from '../src/masmorra.js';
import { CENAS_PORAO, SUBSOLO_MISSOES } from '../src/historia/porao.js';
import { RELIQUIAS } from '../src/historia/itens.js';
import { PESCARIAS } from '../src/historia/pesca.js';
import { CONVIVIO } from '../src/historia/convivio.js';
import { BEIRAS, PEIXES, RECEITAS, cozinhar, faltaPara, guardar, lanceEm, tirarPrato } from '../src/pesca.js';
import { encaixar, ganharGema } from '../src/gemas.js';
import { LENDAS } from '../src/lendarias.js';
import { criarPeca } from '../src/regras.js';
import { DOMA } from '../src/historia/doma.js';
import { FORJA, OBRAS_HISTORIA } from '../src/historia/obras.js';
import { OBRAS, doar, nivelDa, trava as travaDa } from '../src/vila.js';
import { LETRAS } from '../src/historia/letras.js';
import { MASCOTES, adotar, mascote } from '../src/mascotes.js';
import { LOCAIS, RESGATES } from '../src/historia/resgates.js';
import { PAGINAS, TESOUROS } from '../src/historia/tesouros.js';
import { LISTA, MISSOES, acontecer, alvosDe, andamento, assuntos, avancar, comecar, consertarHist, disponiveis, entendeu, etapaDe, faltaLevar, lerOnda, lugarDe, lutaDe, noiteGrande, nomeDe, nomeProprio, podeComecar, pontosDe, premioDe, tocarPonto, total, velasAcesas, visivel, xpDaMissao } from '../src/missoes.js';
import { fichaInimigo, ganharXp, itemValido, novoHeroi, semente, xpInimigo, xpPara } from '../src/regras.js';
import { AGUA, altura, mover, nomeDoLugar } from '../src/terreno.js';
import { Simulacao } from '../src/simulacao.js';

const heroi = (nivel = 1) => Object.assign(novoHeroi({ nome: 'Teste', classe: 'guerreiro', aparencia: { visual: {} } }), { nivel });
const TIPOS = new Set(['brincar', 'plantar', 'regar', 'colheita', 'pedido', 'correr', 'vencer', 'cartaz', 'pescar', 'cozinhar', 'comer', 'gema', 'encaixar', 'costurar', 'conjunto', 'falar', 'matar', 'luta', 'colher', 'mexer', 'cavar', 'pocao', 'beber', 'emote', 'seguir', 'pegar', 'corrida', 'chefe', 'horda', 'ir', 'guiar', 'aprender', 'magia', 'domar', 'rodeio', 'arrancada', 'obra', 'defender', 'casa', 'decorar', 'encantar', 'ilha', 'garrafa', 'gancho', 'poleiro', 'pena', 'planar', 'escalar', 'barco', 'velejar', 'chegar', 'aros', 'andar']);
const textos = (m) => [['abre', m.abre], ...m.etapas.flatMap((e, i) => [[`${i}.d`, e.d], [`${i}.depois`, e.depois], [`${i}.achou`, e.achou], [`${i}.sobra`, e.sobra?.fala], ...(e.pontos || []).map((p, k) => [`${i}.p${k}`, p?.fala])])].filter(([, t]) => t);

test('todo dialogo tem fala de gente que existe e termina, qualquer que seja a escolha', () => {
  for (const [nome, t] of [['prologo', PROLOGO], ...CENAS_PORAO.map((c, i) => [`cena ${i}`, c.d]), ...LISTA.flatMap((m) => textos(m).map(([k, t]) => [`${m.id} ${k}`, t]))]) {
    const olha = (l) => { for (const n of l) { if (n.op) { assert.ok(n.op.some((o) => !o.errada && !o.cond), `${nome}: sem saida livre`); n.op.forEach((o) => olha(o.corpo)); } else if (!n.pede) { assert.ok(n.q === '' || n.q === 'eu' || PESSOAS[n.q], `${nome}: quem e ${n.q}?`); assert.ok(n.t.length < 420, `${nome}: fala comprida demais (${n.t.length}) ${n.t.slice(0, 40)}`); assert.ok(!/\{(?!nome|cobra|abates|mortes)/.test(n.t), n.t); } } };
    olha(ler(t));
    for (let s = 1; s <= 6; s++) { const r = semente(s), c = new Conversa(t, {}); let n, passos = 0; while ((n = c.proximo())) { assert.ok(++passos < 200, `${nome} nao acaba`); if (n.op) c.escolher(n.op[Math.floor(r() * n.op.length)]); } }
  }
  assert.equal(preencher('Oi, {nome}.', { nome: 'Zeca' }), 'Oi, Zeca.');
});
test('resposta errada volta para a pergunta; marca muda falas de depois', () => {
  const c = new Conversa('\nmestra: A?\n> Errada !\n  mestra: Nao.\n> Certa | x=1\n  mestra: Isso.\n[x=1] mestra: Lembrei.\n[x=2] mestra: Nunca.\n', {});
  assert.equal(c.proximo().t, 'A?'); let n = c.proximo(); assert.equal(n.op.length, 2); c.escolher(n.op[0]); assert.equal(c.proximo().t, 'Nao.');
  n = c.proximo(); assert.equal(n.op.length, 1); c.escolher(n.op[0]); assert.equal(c.proximo().t, 'Isso.'); assert.equal(c.proximo().t, 'Lembrei.'); assert.equal(c.proximo(), null);
});
test('dados das missoes: tipos, inimigos, materiais, premios e ligacoes certos', () => {
  assert.equal(MISSOES.size, HISTORIA.length + ESTRANHOS.length + LETRAS.length + DOMA.length + MARE.length + ALTURAS.length + ALEM.length + SUBSOLO_MISSOES.length + RELIQUIAS.length + PESCARIAS.length + CONVIVIO.length + OBRAS_HISTORIA.length + FORJA.length + TESOUROS.length + RESGATES.length); assert.equal(CAPITULOS.length, 8);
  for (const m of LISTA) {
    assert.ok(m.nome && m.peso > 0 && m.nivel >= m.minimo && m.etapas.length, m.id); for (const r of m.requer || []) assert.ok(MISSOES.has(r), `${m.id} pede ${r}`);
    assert.ok(m.de ? PESSOAS[m.de] : m.auto || m.acha, `${m.id}: ninguem entrega`); if (m.de) assert.ok(m.abre, m.id);
    m.etapas.forEach((e, i) => {
      const q = `${m.id}.${i}`; assert.ok(TIPOS.has(e.t), `${q}: ${e.t}`); assert.ok(e.o || e.t === 'cavar' || e.d, q);
      if (e.t === 'falar') { assert.ok(PESSOAS[e.com] && e.d, q); for (const k in e.leva || {}) assert.ok(MATERIAIS[k], q); }
      if (e.t === 'matar') for (const a of [].concat(e.alvo || [])) assert.ok(INIMIGOS[a], `${q} ${a}`);
      if (e.t === 'pescar' && e.alvo) assert.ok(PEIXES[e.alvo], q); if (e.t === 'cozinhar' || e.t === 'comer') assert.ok(RECEITAS[e.alvo], q);
      if (e.t === 'chefe') assert.ok(INIMIGOS[e.alvo].chefe && e.chama && e.resposta, q);
      if (e.t === 'emote') assert.ok(EMOTES[e.e], q); if (e.t === 'guiar') assert.ok(PESSOAS[e.quem] && e.para > 5 && e.o, q);
      const l = lutaDe(m.id, i); if (l) { assert.ok(l.ondas.length && l.nivel > 0 && l.raio > 5, q); l.ondas.forEach((o, k) => lerOnda(o).forEach((x, n) => { assert.ok(INIMIGOS[x.tipo], `${q} ${x.tipo}`); assert.equal(nomeProprio(`q:${m.id}:${i}:${k}:${n}`), x.nome); })); }
    });
    for (const p of [m.item, ...Object.values(m.itens || {})].filter(Boolean)) { if (p.lenda || p.conj) { assert.ok(!p.lenda || Object.hasOwn(LENDAS, p.lenda), m.id); continue; }
      if (p.base !== 'minha') assert.ok(p.slot === 'arma' ? ARMAS[p.base] : PECAS[p.slot]?.[p.base], `${m.id}: ${p.base}`); if (p.poder) assert.ok(PODERES[p.poder], m.id); for (const k in p.bonus || {}) assert.ok(AFIXOS[k], `${m.id} ${k}`);
      const h = heroi(m.nivel); if (m.itens) h.hist.marcas.fim = Object.keys(m.itens).find((k) => m.itens[k] === p); const { item } = premioDe(h, m); assert.equal(item.nome, p.nome); const v = itemValido(item); assert.equal(v.nome, p.nome); assert.equal(!!v.vinculo, p.slot === 'arma' && p.raridade === 4);
    }
  }
  for (const [k, d] of Object.entries(INIMIGOS)) for (const e of [...(d.fraco || []), ...(d.forte || [])]) assert.ok(ELEMENTOS[e], `${k}: ${e}`);
  for (const h of Object.values(HABILIDADES)) if (h.elem) assert.ok(ELEMENTOS[h.elem]);
});

// Anda pelo mapa de verdade, com as mesmas regras do jogador, para saber onde da para chegar a pe.
const P = 1.5, LADO = 266, chave = (i, j) => (j + LADO) * (2 * LADO + 1) + i + LADO;
const alcance = (() => {
  const visto = new Uint8Array((2 * LADO + 1) ** 2), fila = [[0, 4]]; visto[chave(0, 4)] = 1;
  while (fila.length) { const [i, j] = fila.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (Math.abs(x) > LADO || Math.abs(y) > LADO || visto[chave(x, y)]) continue; const p = { x: i * P, z: j * P }; for (let k = 1; k <= 5; k++) mover(p, (i + (a * k) / 5) * P, (j + (b * k) / 5) * P, 0.35); if (Math.hypot(p.x - x * P, p.z - y * P) < 0.6) { visto[chave(x, y)] = 1; fila.push([x, y]); } } }
  return (x, z, r) => { const n = Math.ceil(r / P); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const i = Math.round(x / P) + a, j = Math.round(z / P) + b; if (Math.hypot(i * P - x, j * P - z) <= r && Math.abs(i) <= LADO && Math.abs(j) <= LADO && visto[chave(i, j)]) return true; } return false; };
})();
test('da para chegar a pe em tudo que a historia pede', () => {
  const ruins = [], ve = (n, x, z, r) => { if (x > 1000) return; if (!alcance(x, z, r)) ruins.push(`${n} (${x}, ${z}) altura ${altura(x, z).toFixed(1)}`); else if (altura(x, z) < AGUA - 0.5) ruins.push(`${n} dentro d'agua`); };
  for (const q of Object.values(PESSOAS)) if (q.x !== undefined) ve(q.nome, q.x, q.z, 2.4);
  for (const m of LISTA) { if (m.acha) ve(`${m.id} acha`, m.acha.x, m.acha.z, 1.8); m.etapas.forEach((e, i) => { const n = `${m.id}.${i}`; if (e.t === 'ir' && altura(e.x, e.z) < AGUA - 1) return assert.ok(noMar(e.x, e.z) && Math.hypot(e.x - PORTO.x, e.z - PORTO.z) < 70, `${n}: longe demais para nadar`); if (e.t === 'mexer') e.pontos.forEach((p, k) => ve(`${n}.${k}`, p.x, p.z, p.r)); if (['cavar', 'ir', 'emote', 'pegar', 'rodeio'].includes(e.t)) ve(n, e.x, e.z, e.t === 'cavar' ? 1.6 : 2.5); if (e.t === 'corrida') e.pontos.forEach(([x, z], k) => ve(`${n} anel ${k}`, x, z, 1.6)); if (e.t === 'seguir') ve(n, e.ate.x, e.ate.z, 2); const l = lutaDe(m.id, i); if (l) for (let a = 0; a < 6; a++) ve(`${n} luta`, l.x + Math.cos(a) * 5, l.z + Math.sin(a) * 5, 3.5); }); }
  for (const m of MASCOTES) ve(m.nome, m.x, m.z, 2);
  for (const p of PAGINAS) ve(`pagina ${p.id}`, p.x, p.z, 1.6);
  assert.deepEqual(ruins, []);
});
test('marcos nao atrapalham estrada nem um ao outro', () => {
  for (const a of MARCOS) for (const b of MARCOS) if (a !== b && a.peca !== 'boneco_neve' && b.peca !== 'boneco_neve') assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 3, `${a.peca} e ${b.peca}`);
});

/** Joga a historia inteira pelas regras, contando so a experiencia que as proprias missoes dao. */
function campanha({ estranhos = false, extra = 0 } = {}) {
  const h = heroi(), linha = []; let abates = 0;
  const mata = (tipo, nivel, n = 1, forca = 1) => { for (let i = 0; i < n; i++) { ganharXp(h, xpInimigo(tipo, nivel, h.nivel) * forca); abates++; } };
  const faz = (m) => {
    linha.push([m.id, m.nivel, h.nivel]); comecar(h, m.id);
    for (let volta = 0; h.hist.ativas[m.id] && volta < 60; volta++) {
      const e = etapaDe(h.hist, m.id), i = h.hist.ativas[m.id].etapa; assert.ok(andamento(h, m.id).texto || e.t === 'cavar', m.id); alvosDe(h, m.id, { x: 0, z: 0 });
      if (e.t === 'falar') { for (const [k, n] of faltaLevar(h, e)) { h.materiais[k] = (h.materiais[k] || 0) + n; const b = Object.keys(INIMIGOS).find((x) => INIMIGOS[x].solta?.[k] >= 0.25 && !INIMIGOS[x].chefe); if (b) mata(b, Math.max(1, m.nivel - 2), n); } assert.ok(assuntos(h, e.com).some((a) => a.m === m && a.tipo === 'entrega') || e.fundo, m.id); const p = PESSOAS[e.com]; if (!e.fundo) assert.ok(visivel(h.hist, p), `${m.id}: ${e.com} nao esta la`); assert.ok(nomeDe(h.hist, e.com)); const c = new Conversa(e.d, h.hist.marcas); let n; while ((n = c.proximo())) if (n.op) c.escolher(n.op.find((o) => !o.errada && !o.cond && !o.sai)); avancar(h, m.id); }
      else if (e.t === 'domar') { const q = mascote(e.alvo), [k, n] = q.gosta; assert.ok(q.nivel <= h.nivel, `${m.id}: o bicho ainda foge`); h.materiais[k] = 0; assert.ok(alvosDe(h, m.id, { x: 0, z: 0 }).length, `${m.id}: sem comida`); h.materiais[k] = n; assert.deepEqual([alvosDe(h, m.id, { x: 0, z: 0 })[0].x, alvosDe(h, m.id, { x: 0, z: 0 })[0].z], [q.x, q.z]); adotar(h, e.alvo); assert.ok(acontecer(h, 'domar', e.alvo)[0].pronta); avancar(h, m.id); }
      else if (e.t === 'obra') { const v = h.vila, tudo = { ouro: 1e6, madeira: 999, pedra: 999, minerio: 999, cristal: 999, essencia: 999 }; assert.ok(OBRAS[e.alvo], m.id); for (let k = 0; k < 40 && nivelDa(v, e.alvo) < total(e); k++) { const pede = travaDa(v, e.alvo) ? (nivelDa(v, 'muralha') < 1 ? 'muralha' : 'centro') : e.alvo; const r = doar(v, pede, tudo); assert.ok(r.subiu, `${m.id}: a obra ${pede} nao sobe`); } if (h.hist.ativas[m.id].n < total(e)) assert.ok(acontecer(h, 'obra', e.alvo)[0].pronta, m.id); avancar(h, m.id); }
      else if (e.t === 'andar') { assert.ok(nivelDoAndar(e.andar) <= m.nivel + 3, `${m.id}: andar forte demais`); assert.ok(alvosDe(h, m.id, { x: 0, z: 0 }).length); h.porao.fundo = Math.max(h.porao.fundo, e.andar); avancar(h, m.id); }
      else if (e.t === 'casa') { h.casa.nivel = total(e); assert.ok(acontecer(h, 'casa', null)[0].pronta); avancar(h, m.id); }
      else if (e.t === 'gema') { assert.ok(alvosDe(h, m.id, { x: 0, z: 0 }).length); for (let k = 0; k < total(e); k++) { ganharGema(h, ['rubi', 1]); acontecer(h, 'gema', 'rubi'); } assert.ok(h.hist.ativas[m.id].n >= total(e)); avancar(h, m.id); }
      else if (e.t === 'encaixar') { const p = h.mochila.find((x) => x.furo) || (h.mochila.push({ ...criarPeca('tatu', 'peito', 4), conj: undefined }), h.mochila.at(-1)); assert.equal(encaixar(h, p, 'rubi', 1), null); assert.ok(acontecer(h, 'encaixar', 'rubi')[0].pronta); avancar(h, m.id); }
      else if (e.t === 'pescar') { const f = PEIXES[e.alvo || 'lambari']; assert.equal(faltaPara(h.pesca, f.agua), null, `${m.id}: a vara nao serve`); assert.ok(alvosDe(h, m.id, { x: 0, z: 0 }).length && lanceEm(BEIRAS[f.agua].x, BEIRAS[f.agua].z, 0, { largo: Math.PI })?.agua === f.agua, `${m.id}: sem agua`); for (let k = 0; k < total(e); k++) { guardar(h, e.alvo || 'lambari', f.ate); acontecer(h, 'pescar', e.alvo || 'lambari'); } assert.ok(h.hist.ativas[m.id].n >= total(e)); avancar(h, m.id); }
      else if (e.t === 'cartaz') { assert.ok(alvosDe(h, m.id, { x: 0, z: 0 }).length); assert.ok(acontecer(h, 'cartaz', 'sem_galo')[0].pronta); avancar(h, m.id); }
      else if (e.t === 'brincar') { assert.ok(acontecer(h, 'brincar', 'natal', 1)[0].pronta); avancar(h, m.id); }
      else if (['plantar', 'regar', 'colheita'].includes(e.t)) { if (e.alvo) assert.ok(CULTURAS[e.alvo].nivel <= m.nivel, m.id); assert.ok(h.deposito.leira > 0, `${m.id}: sem canteiro`); assert.ok(acontecer(h, e.t, e.alvo || 'rabanete', total(e))[0].pronta); avancar(h, m.id); }
      else if (e.t === 'correr' || e.t === 'vencer') { const q = PISTAS[e.alvo]; assert.ok(q && q.nivel <= m.nivel, `${m.id}: pista forte demais`); assert.ok(alvosDe(h, m.id, { x: 0, z: 0 }).length); assert.equal(acontecer(h, e.t, 'nada').length, 0); assert.ok(acontecer(h, e.t, e.alvo)[0].pronta); avancar(h, m.id); }
      else if (e.t === 'cozinhar') { h.pesca.cesto.lambari = 3; assert.ok(cozinhar(h, e.alvo), m.id); assert.ok(acontecer(h, 'cozinhar', e.alvo)[0].pronta); avancar(h, m.id); }
      else if (e.t === 'comer') { assert.ok(tirarPrato(h, e.alvo), m.id); assert.ok(acontecer(h, 'comer', e.alvo)[0].pronta); avancar(h, m.id); }
      else if (e.t === 'costurar') { for (const s of ['cabeca', 'peito']) h.mochila.push(criarPeca('alcateia', s, h.nivel)); assert.ok(acontecer(h, 'costurar', 'alcateia')[0].pronta); avancar(h, m.id); }
      else if (e.t === 'conjunto') { for (const s of ['cabeca', 'peito']) h.equip[s] = h.mochila.find((x) => x.slot === s && x.conj === 'alcateia'); assert.ok(acontecer(h, 'conjunto', null)[0].pronta); avancar(h, m.id); }
      else if (e.t === 'encantar') { h.equip.arma ||= {}; h.equip.arma.enc = ['fogo', 1]; assert.ok(acontecer(h, 'encantar', 'fogo')[0].pronta); avancar(h, m.id); }
      else if (e.t === 'mexer') { for (let q = 0; q < 30; q++) { const l = pontosDe(h.hist, m.id); if (!l.length || tocarPonto(h.hist, m.id, l[0].i)) break; } avancar(h, m.id); }
      else if (['matar', 'colher', 'pocao', 'beber', 'horda', 'chefe', 'aprender', 'magia', 'rodeio', 'arrancada', 'defender', 'decorar'].includes(e.t)) { for (let k = 0; k < total(e); k++) { if (e.t === 'aprender') { const q = e.alvo || Object.keys(MAGIAS).find((x) => !sabe(h, x)); assert.ok(q); assert.ok(alvosDe(h, m.id, { x: 0, z: 0 }).length); if (e.alvo) assert.ok(MAGIAS[q].nivel <= h.nivel, `${m.id}: a pedra ainda dorme`); (h.magias ||= {})[q] = 0; if (acontecer(h, 'aprender', q)[0].pronta) break; continue; } if (e.t === 'magia') assert.ok(sabe(h, e.alvo), m.id); if (e.t === 'matar') mata([].concat(e.alvo || 'lobo')[0], Math.max(1, m.nivel - 1)); if (e.t === 'chefe') mata(e.alvo, { rei_goblin: 8, lorde_ossos: 13, ent_anciao: 17, yeti_colossal: 25, colosso: 29, dragao: 33, navio_fantasma: 30, kraken: 34, urubu_rei: 27, zelador: 21, sindico: 29 }[e.alvo]); acontecer(h, e.t, e.t === 'beber' ? e.efeito : [].concat(e.alvo || [])[0] ?? null); } assert.equal(h.hist.ativas[m.id].n, total(e)); avancar(h, m.id); }
      else { const l = lutaDe(m.id, i); if (l) for (const o of l.ondas) for (const x of lerOnda(o)) mata(x.tipo, l.nivel, 1, x.elite ? 3 : 1); avancar(h, m.id); }
    }
    assert.ok(h.hist.feitas[m.id], m.id); ganharXp(h, xpDaMissao(m, h.nivel)); if (extra) for (let k = 0; k < extra; k++) mata('lobo', h.nivel);
    assert.ok(Number.isFinite(h.xp), `${m.id}: experiencia estragada`);
  };
  let trava = 0; const falta = [];
  while (trava++ < 200) {
    const l = disponiveis(h).filter((m) => m.tipo === 'principal' || m.tipo === 'ligada' || estranhos), pode = l.filter((m) => podeComecar(h, m)); if (!l.length) break;
    if (!pode.length) { const m = l.sort((a, b) => a.minimo - b.minimo)[0]; falta.push([m.id, m.minimo, h.nivel]); while (h.nivel < m.minimo) mata('lobo', h.nivel); continue; }
    faz(pode.sort((a, b) => a.nivel - b.nivel)[0]);
  }
  return { h, linha, falta, abates };
}
test('a historia vai do poco ao epilogo, com o nivel acompanhando', () => {
  const { h, linha, falta } = campanha(); for (const m of HISTORIA) assert.ok(h.hist.feitas[m.id], m.id);
  // Quem faz so a historia (principal + ligadas) nunca precisa parar para treinar mais do que um nivel.
  for (const [id, minimo, nivel] of falta) assert.ok(minimo - nivel <= 1, `${id} trava: pede ${minimo}, chega com ${nivel}`);
  for (const [id, nivel, tem] of linha) assert.ok(tem >= nivel - 3 && tem <= nivel + 4, `${id}: missao ${nivel}, heroi ${tem}`);
  assert.ok(h.nivel >= 36 && h.nivel <= 42, `termina no nivel ${h.nivel}`);
});
test('com estranhos e tesouros o heroi passa na frente, mas nao dispara', () => {
  const { h } = campanha({ estranhos: true }); for (const m of LISTA) assert.ok(h.hist.feitas[m.id], m.id); assert.ok(h.nivel >= 39 && h.nivel <= 47, `termina no nivel ${h.nivel}`);
});
test('velas, noite grande e nomes esquecidos seguem a historia', () => {
  const h = heroi(33).hist; assert.deepEqual(velasAcesas(h), [false, false, false, false, false, false]); h.ativas.c1_rei = { etapa: 3, n: 0, ok: [] }; assert.equal(velasAcesas(h)[0], true);
  h.feitas = { c1_rei: 1, c2_lorde: 1, c3_ent: 1, c4_yeti: 1, c5_colosso: 1, c6_dragao: 1 }; assert.ok(noiteGrande(h)); assert.ok(!visivel(h, PESSOAS.tuca)); h.ativas = { c7_tuca: { etapa: 1, n: 0, ok: [] } }; assert.equal(nomeDe(h, 'alquimista'), 'Seu Bento'); assert.equal(nomeDe(h, 'mercador'), '???');
  h.feitas.c7_fim = 1; assert.ok(!noiteGrande(h)); assert.ok(visivel(h, PESSOAS.tuca)); assert.equal(entendeu(h), false); h.paginas = [0, 1, 2, 3, 4, 5]; assert.ok(entendeu(h));
});
test('estado salvo estragado vira um estado bom', () => {
  for (const x of [null, 5, {}, { feitas: { nada: 1 }, ativas: { c0_poco: { etapa: 99 }, xx: {} }, paginas: [1, 1, 'a', 400], marcas: { a: '<b>'.repeat(50) } }]) { const h = consertarHist(x); assert.deepEqual(Object.keys(h.ativas), []); assert.ok(h.paginas.length <= 1); for (const v of Object.values(h.marcas)) assert.ok(v.length <= 20); }
  const bom = consertarHist({ ativas: { c0_poco: { etapa: 1, n: 2, ok: [] } }, segue: 'c0_poco' }); assert.equal(bom.ativas.c0_poco.n, 2); assert.equal(bom.segue, 'c0_poco');
});

const sala = (seed = 3) => { const ev = [], s = new Simulacao({ rng: semente(seed), emitir: (t, d, p) => ev.push({ t, d, p }) }); return { s, ev, corre: (seg, faz) => { for (let i = 0; i < seg * 20; i++) { faz?.(i / 20); s.passo(0.05); } } }; };
test('briga de missao: so nasce o que a historia manda, em ondas, e avisa quem venceu', () => {
  const { s, ev, corre } = sala(), e = MISSOES.get('c0_noite').etapas[1]; s.jogador('a', { x: 300, z: 0, vivo: true, nivel: 4 });
  assert.equal(s.convocar('a', 'c0_noite', 1), false, 'longe demais'); assert.equal(s.convocar('a', 'c0_noite', 0), false); assert.equal(s.convocar('a', '__proto__', 0), false); s.jogador('a', { x: e.x, z: e.z + 5 }); assert.ok(s.convocar('a', 'c0_noite', 1)); assert.equal(s.convocar('a', 'c0_noite', 1), false);
  const mata = () => { for (const x of [...s.inimigos.values()]) if (x.luta) s.golpe('a', { id: x.id, d: 1e9 }); }; corre(1.5); assert.equal([...s.inimigos.values()].filter((x) => x.luta).length, 2); mata(); corre(4); assert.equal([...s.inimigos.values()].filter((x) => x.luta).length, 3); mata(); corre(4);
  const v = ev.filter((x) => x.t === 'luta'); assert.deepEqual(v.map((x) => x.d.fase), ['onda', 'onda', 'venceu']); assert.deepEqual(v[2].d.quem, ['a']); assert.equal(s.lutas.size, 0);
});
test('fugir desfaz a briga; quem conversa nao apanha', () => {
  const { s, ev, corre } = sala(), e = MISSOES.get('c0_noite').etapas[1]; s.jogador('a', { x: e.x, z: e.z, vivo: true, nivel: 4 }); s.convocar('a', 'c0_noite', 1); corre(3); assert.ok(ev.some((x) => x.t === 'dano')); ev.length = 0;
  s.jogador('a', { cena: true }); corre(1); ev.length = 0; corre(5); assert.ok(!ev.some((x) => x.t === 'dano')); s.jogador('a', { cena: false, x: 0, z: -300 }); corre(8); assert.ok(ev.some((x) => x.t === 'luta' && x.d.fase === 'fugiu')); assert.ok(![...s.inimigos.values()].some((x) => x.luta));
});
test('chamar o chefe pelo nome funciona duas vezes, na hora certa', () => {
  const { s, ev } = sala(); s.jogador('a', { x: -128, z: 50, vivo: true, nivel: 8 }); const x = s.criar('z', 'rei_goblin', 8, -128, 42); assert.equal(s.chamar('a', 'z'), false); x.vida = x.vidaMax * 0.5; assert.ok(s.chamar('a', 'z')); assert.ok(x.preso > s.t); const v = x.vida; s.golpe('a', { id: 'z', d: 100 }); assert.equal(Math.round(v - x.vida), 135); assert.equal(s.chamar('a', 'z'), false); x.vida = x.vidaMax * 0.2; assert.ok(s.chamar('a', 'z')); assert.equal(s.chamar('a', 'z'), false); assert.equal(ev.filter((e) => e.t === 'chamado').length, 2);
});
test("a M'Boitata luta no fundo do poco, muda de fase duas vezes e nao sai da arena", () => {
  const { s, ev, corre } = sala(5), id = 'c7_fim', et = 1; s.jogador('a', { x: FUNDO.x, z: 14, vivo: true, nivel: 36 }); assert.ok(s.convocar('a', id, et)); corre(1.5); const m = [...s.inimigos.values()].find((x) => x.tipo === 'mboitata'); assert.ok(m); assert.ok(fichaInimigo('mboitata', 37).vida > fichaInimigo('dragao', 33).vida);
  corre(70, (t) => { if (s.inimigos.has(m.id)) { assert.ok(Math.hypot(m.x - FUNDO.x, m.z - FUNDO.z) < FUNDO.raio); if (Math.round(t * 20) % 20 === 0) s.golpe('a', { id: m.id, d: m.vidaMax * 0.013 }); s.jogador('a', { x: FUNDO.x + 9 * Math.cos(t * 0.5), z: FUNDO.z + 9 * Math.sin(t * 0.5) }); } });
  const f = new Set(ev.filter((e) => e.t === 'aviso').map((e) => e.d.f)); assert.ok(f.has('anel') && f.size >= 3, [...f].join()); assert.ok(ev.some((e) => e.t === 'furia')); assert.ok(ev.some((e) => e.t === 'ajuda')); s.golpe('a', { id: m.id, d: 1e9 }); corre(4); assert.ok(ev.some((e) => e.t === 'luta' && e.d.fase === 'venceu')); assert.equal(nomeDoLugar(FUNDO.x, 0), 'O Fundo do Poço');
});
export { campanha, xpPara, lugarDe };
