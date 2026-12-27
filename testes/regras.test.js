import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/dados.js';
import * as R from '../src/regras.js';

const heroiNivel = (classe, nivel, rng = R.semente(1)) => {
  const h = R.novoHeroi({ nome: 'Teste', classe, aparencia: {} });
  h.nivel = nivel;
  const attr = R.classeDe(h).attr;
  h.atributos[attr] += Math.round((nivel - 1) * 4 * 0.6);
  h.atributos.vitalidade += Math.round((nivel - 1) * 4 * 0.4);
  for (const s of ['arma', 'peito', 'pernas', 'pes', 'cabeca', 'mao2'])
    if (h.equip[s] || s === 'cabeca') h.equip[s] = R.criarItem({ nivel, raridade: nivel > 5 ? 1 : 0, slot: s, base: h.equip[s]?.base || 'elmo', rng });
  return h;
};
const golpesParaMatar = (h, tipo, nivel) => {
  const f = R.calcularFicha(h);
  const medio = f.dano * (1 + (f.critico / 100) * (f.danoCritico / 100 - 1)) * R.vantagem(h.nivel, nivel);
  return R.fichaInimigo(tipo, nivel).vida / medio;
};
const golpesParaMorrer = (h, tipo, nivel) => {
  const f = R.calcularFicha(h);
  return f.vidaMax / R.danoRecebido(R.fichaInimigo(tipo, nivel).dano, nivel, f, h.nivel);
};

test('luta no mesmo nivel e equilibrada em todas as classes', () => {
  for (const classe of Object.keys(D.CLASSES)) for (const n of [1, 5, 10, 20, 30, 40]) {
    const h = heroiNivel(classe, n), mata = golpesParaMatar(h, 'lobo', n), morre = golpesParaMorrer(h, 'lobo', n);
    assert.ok(mata > 1.2 && mata < 9, `${classe} nv ${n}: ${mata.toFixed(1)} golpes para matar`);
    assert.ok(morre > 6 && morre < 45, `${classe} nv ${n}: aguenta ${morre.toFixed(1)} golpes`);
  }
});
test('quanto mais forte o heroi, mais facil o mesmo inimigo', () => {
  for (const classe of Object.keys(D.CLASSES)) {
    let antes = Infinity, aguenta = 0;
    for (const n of [5, 8, 12, 16, 20]) {
      const h = heroiNivel(classe, n), mata = golpesParaMatar(h, 'urso', 10), morre = golpesParaMorrer(h, 'urso', 10);
      assert.ok(mata < antes && morre > aguenta, `${classe} nv ${n}`);
      antes = mata; aguenta = morre;
    }
  }
});
test('chefe no nivel certo e dificil, mas vencivel', () => {
  for (const l of D.LUGARES.filter((x) => x.chefe)) {
    const h = heroiNivel('guerreiro', l.nivel), f = R.calcularFicha(h);
    const seg = golpesParaMatar(h, l.chefe, l.nivel) / f.cadencia;
    // So com o ataque basico, sem habilidade, fraqueza nem chamar pelo nome: com tudo isso cai para perto de um minuto.
    assert.ok(seg > 40 && seg < 200, `${l.chefe}: ${seg.toFixed(0)}s so com ataque basico`);
    assert.ok(golpesParaMorrer(h, l.chefe, l.nivel) > 4, l.chefe);
  }
});
test('subir de nivel usa a sobra de xp e da pontos', () => {
  const h = heroiNivel('mago', 1);
  const subiu = R.ganharXp(h, R.xpPara(1) + R.xpPara(2) + 7);
  assert.deepEqual([subiu, h.nivel, h.xp, h.pontosAtributo, h.pontosHabilidade], [2, 3, 7, 12, 3]);
  R.ganharXp(h, 1e12);
  assert.equal(h.nivel, D.NIVEL_MAX);
});
test('ritmo: de 6 a 70 inimigos por nivel, sem contar missoes', () => {
  for (let n = 1; n < 45; n++) {
    const q = R.xpPara(n) / R.xpInimigo('lobo', n, n);
    assert.ok(q > 6 && q < 70, `nv ${n}: ${q.toFixed(0)}`);
  }
});
test('itens: mais raro e mais forte, e sorte melhora a raridade', () => {
  const rng = R.semente(9);
  const media = (r) => { let s = 0; for (let i = 0; i < 200; i++) s += R.criarItem({ nivel: 10, raridade: r, slot: 'arma', base: 'espada', rng }).dano; return s / 200; };
  assert.ok(media(4) > media(2) && media(2) > media(0));
  const raros = (sorte) => { let s = 0; for (let i = 0; i < 20000; i++) if (R.sortearRaridade(sorte, rng) >= 2) s++; return s; };
  assert.ok(raros(100) > raros(0) * 1.3);
  for (let i = 0; i < 3000; i++) {
    const it = R.criarItem({ nivel: 1 + (i % 50), raridade: i % 5, rng });
    assert.ok(it.nome && Object.values(it.bonus).every((v) => v > 0 && Number.isFinite(v)), JSON.stringify(it));
  }
});
test('pocoes: qualquer mistura funciona ou e recusada, e repetir da sinergia', () => {
  const ids = Object.keys(D.MATERIAIS);
  for (const a of ids) for (const b of ids) {
    const p = R.prepararPocao([a, b]);
    if (p) assert.ok(p.nome && Object.values(p.efeitos).every((v) => v > 0));
  }
  assert.equal(R.prepararPocao(['erva_vida', 'erva_vida']).efeitos.vida, 35);
  assert.equal(R.prepararPocao(['minerio', 'minerio']), null);
  assert.equal(R.prepararPocao(['erva_vida']), null);
});
test('tabelas: toda referencia existe', () => {
  for (const c of Object.values(D.CLASSES)) { for (const h of c.habs) assert.ok(D.HABILIDADES[h], h); assert.ok(D.ARMAS[c.arma] && D.PECAS.peito[c.peito]); }
  for (const [id, i] of Object.entries(D.INIMIGOS)) { for (const m in i.solta) assert.ok(D.MATERIAIS[m], `${id}: ${m}`); if (i.invoca) assert.ok(D.INIMIGOS[i.invoca]); if (i.arma) assert.ok(D.ARMAS[i.arma] || i.arma === 'carimbo', i.arma); } // o carimbo e so do Sindico: tem modelo, mas ninguem ganha igual
  for (const f of Object.values(D.FAUNA)) for (const [, l] of f) for (const t of l) assert.ok(D.INIMIGOS[t], t);
  for (const l of D.LUGARES) for (const t of l.tipos || []) assert.ok(D.INIMIGOS[t], t);
  for (const g of Object.values(D.PECAS)) for (const p of Object.values(g)) if (p.extra) assert.ok(D.AFIXOS[p.extra], p.extra);
  for (const m of Object.values(D.MATERIAIS)) for (const k in m.props || {}) assert.ok(k === 'duracao' || D.EFEITOS_POCAO[k], k);
});
test('missoes: sempre completas e possiveis', () => {
  const rng = R.semente(3);
  for (let i = 0; i < 500; i++) { const m = R.criarMissao(1 + (i % 40), rng); assert.ok(m.texto && m.n > 0 && m.xp > 0 && !/undefined/.test(m.texto), JSON.stringify(m)); }
});
test('classe propria joga igual as prontas', () => {
  const c = R.montarClasse({ nome: 'Bardo', attr: 'destreza', atributos: { forca: 3, destreza: 9, inteligencia: 4, sabedoria: 4, vitalidade: 5 }, arma: 'adaga', habs: ['luz', 'facas', 'furia', 'danca'] });
  const h = R.novoHeroi({ nome: 'B', classe: 'propria', classePropria: c, aparencia: {} });
  assert.ok(R.calcularFicha(h).vidaMax > 80 && h.barra.length === 4);
  assert.deepEqual(R.calcularFicha(JSON.parse(JSON.stringify(h))).dano, R.calcularFicha(h).dano);
});

test('item recebido de outro jogador e conferido antes de entrar na mochila', () => {
  const bom = R.criarItem({ nivel: 12, raridade: 3, slot: 'arma', base: 'katana', rng: R.semente(5) }), copia = R.itemValido(JSON.parse(JSON.stringify(bom)));
  assert.equal(copia.base, 'katana'); assert.equal(copia.nivel, 12); assert.equal(copia.dano, bom.dano);
  const roubo = R.itemValido({ slot: 'arma', base: 'katana', nivel: 9999, raridade: 99, dano: 1e9, mais: 500, bonus: { invencivel: 1, dano: 1e9 }, nome: 'x'.repeat(500) });
  assert.ok(roubo.nivel <= 50 && roubo.raridade <= 4 && roubo.dano < 5000 && roubo.mais <= 10 && roubo.nome.length <= 40); assert.equal(roubo.bonus.invencivel, undefined);
  for (const ruim of [null, {}, { slot: 'arma', base: 'nada' }, { slot: 'xyz', base: 'elmo' }]) assert.equal(R.itemValido(ruim), null);
});

test('da para preparar pocoes de forca e a prova de fogo', () => {
  const fogo = R.prepararPocao(['erva_fogo', 'nucleo_fogo', 'erva_fogo']), forca = R.prepararPocao(['cogumelo', 'escama']);
  assert.ok(fogo.efeitos.fogo >= 100, 'tres ingredientes de fogo dao imunidade'); assert.ok(forca.efeitos.dano > 0);
});

test('chefe aguenta bem mais que um inimigo comum e bate mais forte', () => {
  const chefe = R.fichaInimigo('rei_goblin', 8), comum = R.fichaInimigo('goblin', 8);
  assert.ok(chefe.vida > comum.vida * 12); assert.ok(chefe.dano > comum.dano * 1.5);
});
