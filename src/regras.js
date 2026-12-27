// Contas do RPG. Funcoes puras, sem tela e sem rede: da para testar sozinhas.
import { DOM, jeitoDe } from './afinidade.js';
import { encValido } from './encantos.js';
import { bonusDoMascote } from './mascotes.js';
import { CONJUNTOS, bonusDosConj, conjDe } from './conjuntos.js';
import { bonusDaGema, gemasDe } from './gemas.js';
import { AFIXOS, ARMAS, CLASSES, DIFICULDADES, EFEITOS_POCAO, FESTAS, GUARDA, HABILIDADES, INIMIGOS, MATERIAIS, NIVEL_MAX, PECAS, PODERES, RACAS, RANK_MAX, RARIDADES, TALENTOS, FAUNA, racaDe } from './dados.js';

export const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const sortear = (lista, rng = Math.random) => lista[Math.floor(rng() * lista.length)];

/** Gerador com semente: todos os jogadores montam o mesmo mundo. */
export function semente(n) {
  let s = n >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ niveis
export const xpPara = (nivel) => Math.round(60 * nivel ** 1.48 + 40);
export function ganharXp(heroi, xp) {
  let subiu = 0;
  if (heroi.nivel >= NIVEL_MAX) return 0;
  heroi.xp += Math.round(xp);
  while (heroi.nivel < NIVEL_MAX && heroi.xp >= xpPara(heroi.nivel)) {
    heroi.xp -= xpPara(heroi.nivel);
    heroi.nivel++;
    heroi.pontosAtributo += 4;
    heroi.pontosHabilidade += 1;
    subiu++;
  }
  if (heroi.nivel >= NIVEL_MAX) heroi.xp = 0;
  return subiu;
}

export const classeDe = (heroi) => (heroi.classe === 'propria' ? heroi.classePropria : CLASSES[heroi.classe]);

// ------------------------------------------------------------------ ficha
/** Soma classe, raca, atributos, equipamento, talentos, guilda e efeitos ativos. */
export function calcularFicha(heroi, ativos = []) {
  const classe = classeDe(heroi);
  const b = {};
  const soma = (bonus, f = 1) => { for (const k in bonus) b[k] = (b[k] || 0) + bonus[k] * f; };
  let defesaBase = 0, dano = 5, tipoArma = null, vinculo = false;
  const poderes = new Set();
  for (const item of Object.values(heroi.equip)) {
    if (!item) continue;
    const reforco = 1 + 0.07 * (item.mais || 0);
    if (item.dano) { dano = item.dano * reforco; tipoArma = item.base; vinculo = !!item.vinculo; }
    defesaBase += (item.defesa || 0) * reforco;
    soma(item.bonus); for (const g of gemasDe(item)) soma(Object.fromEntries(bonusDaGema(g, item.slot)));
    if (item.poder) poderes.add(item.poder);
  }
  soma(bonusDosConj(heroi.equip));
  for (const [id, n] of Object.entries(heroi.talentos)) soma(TALENTOS[id].bonus, n);
  soma(RACAS[racaDe(heroi.aparencia)].bonus);
  const ng = nivelGuilda(heroi.guilda?.xp || 0);
  soma({ xp: 2 * (ng - 1), ouro: 2 * (ng - 1) });
  soma(jeitoDe(heroi).dom.bonus); soma(bonusDoMascote(heroi)); for (const e of ativos) soma(e.bonus);

  if (b.gigante) soma({ dano: b.gigante, vida: b.gigante });
  const a = {};
  for (const k in heroi.atributos) a[k] = heroi.atributos[k] + (b[k] || 0);
  const arma = ARMAS[tipoArma] || { attr: classe.attr, dano: 0.6, cad: 1.8, alcance: 2, arco: 100, ponta: 0.2, combo: ['diag', 'diagb', 'chute'], forte: { nome: 'Voadora', tipo: 'investida', dist: 5, raio: 2, mult: 2, anim: 'chute' } };
  const n = heroi.nivel, pct = (k) => 1 + (b[k] || 0) / 100;
  const principal = vinculo ? Math.max(a[arma.attr], a[classe.attr]) : a[arma.attr];  // arma da historia serve a qualquer classe
  return {
    atributos: a, arma, tipoArma, poderes,
    vidaMax: Math.round((70 + classe.vida * n + a.vitalidade * 7) * pct('vida')),
    manaMax: Math.round((40 + 3 * n + a.inteligencia * 2.5 + a.sabedoria * 3) * pct('mana')),
    dano: (dano + n * limitar(1.7 / arma.cad, 0.55, 1.7)) * (1 + principal * 0.02) * pct('dano'),   // o que vem do nivel rende igual por segundo em arma leve e pesada
    curaBase: (6 + 2.2 * n) * (1 + a.sabedoria * 0.025),
    defesa: Math.round((defesaBase + a.vitalidade * 0.8) * pct('defesa')),
    critico: limitar(5 + a.destreza * 0.22 + (arma.critico || 0) + (b.critico || 0), 0, 75),
    danoCritico: 150 + (b.danoCritico || 0),
    cadencia: arma.cad * (1 + a.destreza * 0.003) * pct('velAtaque'),
    velocidade: 6.2 * limitar(pct('velocidade'), 0.5, 1.7),
    regenVida: 0.4 + n * 0.06 + a.vitalidade * 0.03,
    regenPct: b.regen || 0,
    regenMana: (1.6 + a.sabedoria * 0.09 + a.inteligencia * 0.05) * pct('regenMana'),
    roubo: b.roubo || 0, ouro: pct('ouro'), xp: pct('xp'), sorte: b.sorte || 0, pocao: pct('pocao'),
    furtivo: !!b.furtivo, venenoArma: !!b.venenoArma, resFogo: b.fogo || 0, resFrio: b.frio || 0, gigante: !!b.gigante, sangra: arma.sangra || 0,
  };
}

/** Poder de combate, so para comparar rapido na tela. */
export const poderDe = (f) => Math.round(f.dano * f.cadencia * (1 + (f.critico / 100) * (f.danoCritico / 100 - 1)) * 2 + f.vidaMax / 6 + f.defesa);

// ------------------------------------------------------------------ combate
/** Diferenca de nivel: 6% por nivel, com limite dos dois lados. */
export const vantagem = (atacante, defensor) => limitar(1 + 0.06 * (atacante - defensor), 0.35, 1.9);
export const reducao = (defesa, nivelAtacante) => limitar(defesa / (defesa + 45 + 11 * nivelAtacante), 0, 0.75);

export function rolarGolpe(ficha, mult, nivel, nivelAlvo, { critExtra = 0, rng = Math.random } = {}) {
  const critico = rng() * 100 < ficha.critico + critExtra;
  const v = ficha.dano * mult * (0.9 + rng() * 0.2) * (critico ? ficha.danoCritico / 100 : 1) * vantagem(nivel, nivelAlvo);
  return { dano: Math.max(1, Math.round(v)), critico };
}
export function danoRecebido(bruto, nivelInimigo, ficha, nivel) {
  return Math.max(1, Math.round(bruto * (1 - reducao(ficha.defesa, nivelInimigo)) * vantagem(nivelInimigo, nivel)));
}
/** O que a guarda faz com um golpe. `mao2`: o que ha na outra mao; `lado`: angulo entre a frente e o golpe; `desde`: segundos com a guarda alta. */
export function bloquear({ dano, vidaMax, folego = 100, mao2 = null, lado = 0, desde = 9, duelo = false }) {
  if (Math.abs(lado) > GUARDA.lado) return { como: 'fora', dano, folego };
  if (desde <= GUARDA.perfeito) return { como: 'perfeito', dano: 0, folego: Math.min(100, folego + 20) };
  const s = (GUARDA.segura[mao2] ?? GUARDA.segura.arma) * (duelo ? GUARDA.duelo : 1), sobra = folego - Math.min(65, 10 + (dano / Math.max(1, vidaMax)) * 170 * (1.25 - s));
  return sobra > 0 ? { como: 'segurou', dano: Math.max(1, Math.round(dano * (1 - s))), folego: sobra } : { como: 'abriu', dano: Math.max(1, Math.round(dano * (1 - s / 2))), folego: 0 };
}
/** Fraqueza e resistencia: 1.4 contra o ponto fraco, 0.65 contra o forte. */
export const multElemento = (tipo, elem) => (!elem ? 1 : INIMIGOS[tipo]?.fraco?.includes(elem) ? 1.4 : INIMIGOS[tipo]?.forte?.includes(elem) ? 0.65 : 1);
export const multHabilidade = (id, rank) => 1 + 0.18 * (rank - 1);
/** Tudo que pode chegar de um aliado com bonus: nome -> o maximo de cada numero. */
const APOIOS = new Map([
  ...Object.values(HABILIDADES).filter((h) => h.tipo === 'apoio' && h.grupo && h.bonus).map((h) => [h, multHabilidade('', RANK_MAX)]),
  ...Object.values(DOM).filter((J) => J.embalo.grupo).map((J) => [J.embalo, 1]), ...Object.values(FESTAS).map((f) => [f, 1]),
].map(([a, m]) => [a.nome, { icone: a.icone, dura: a.dura, bonus: Object.fromEntries(Object.entries(a.bonus).map(([k, v]) => [k, Math.round(v * m * 10) / 10])) }]));
const ate = (v, max) => (Number.isFinite(v) && v > 0 ? Math.min(v, max) : 0);
/** Cura, escudo e bonus vindos de outro jogador: numero estranho some, nome desconhecido nao da bonus e nada passa do limite. */
export function apoioDaRede(d, vidaMax) {
  if (!d || typeof d !== 'object') return null;
  const A = typeof d.nome === 'string' ? APOIOS.get(d.nome) : null, b = {}; if (A && d.bonus && typeof d.bonus === 'object') for (const k in A.bonus) if (Object.hasOwn(d.bonus, k)) { const v = ate(d.bonus[k], A.bonus[k]); if (v) b[k] = v; }
  const r = { raio: ate(d.raio, 16) || 14, cura: ate(d.cura, vidaMax), escudo: ate(d.escudo, vidaMax), dura: ate(d.dura, A ? A.dura : 12) || 8, cor: /^#[0-9a-f]{6}$/i.test(d.cor) ? d.cor : '#ffd24a' };
  if (Object.keys(b).length) Object.assign(r, { bonus: b, nome: d.nome, icone: A.icone });
  return r.cura || r.escudo || r.bonus ? r : null;
}

export function fichaInimigo(tipo, nivel, dificuldade = 'normal', jogadores = 1) {
  const t = INIMIGOS[tipo], d = DIFICULDADES[dificuldade], c = t.chefe;
  return {
    vida: Math.round(t.vida * (c ? 1.7 : 1) * (26 + 13 * nivel + 1.5 * nivel ** 1.75) * d.vida * (1 + 0.65 * (jogadores - 1))),
    dano: t.dano * (c ? 1.3 : 1) * (5 + 2.3 * nivel + 0.05 * nivel ** 2) * d.dano,
  };
}
/** Inimigo bem mais fraco que voce rende cada vez menos. */
export function xpInimigo(tipo, nivel, nivelHeroi, dificuldade = 'normal') {
  const falta = limitar(1 - 0.12 * Math.max(0, nivelHeroi - nivel - 4), 0.1, 1);
  return Math.round((9 + 5.5 * nivel) * INIMIGOS[tipo].xp * DIFICULDADES[dificuldade].xp * falta);
}
export const ouroInimigo = (tipo, nivel, rng = Math.random) => Math.round((2 + nivel * 1.5) * Math.min(12, INIMIGOS[tipo].xp) * (0.7 + rng() * 0.6));

// ------------------------------------------------------------------ itens
export function sortearRaridade(sorte = 0, rng = Math.random, minimo = 0) {
  const pesos = RARIDADES.map((r, i) => (i < minimo ? 0 : r.peso * (1 + (sorte / 100) * i)));
  let x = rng() * pesos.reduce((a, c) => a + c, 0);
  for (let i = 0; i < pesos.length; i++) if ((x -= pesos[i]) < 0) return i;
  return minimo;
}
const valorAfixo = (id, nivel, poder, rng) => {
  const v = (AFIXOS[id].base + AFIXOS[id].porNivel * nivel) * poder * (0.8 + rng() * 0.4);
  return v < 10 ? Math.max(0.1, Math.round(v * 10) / 10) : Math.round(v);
};
let contador = 0;
export function criarItem({ nivel, raridade = 0, slot, base, rng = Math.random }) {
  slot ||= rng() < 0.3 ? 'arma' : sortear(Object.keys(PECAS), rng);
  base ||= sortear(Object.keys(slot === 'arma' ? ARMAS : PECAS[slot]).filter((k) => slot === 'arma' || !PECAS[slot][k].festa), rng);
  const r = RARIDADES[raridade], def = slot === 'arma' ? ARMAS[base] : PECAS[slot][base];
  const item = { id: `${Date.now().toString(36)}${(contador++).toString(36)}${Math.floor(rng() * 1e6).toString(36)}`, slot, base, nivel, raridade, mais: 0, bonus: {} };
  if (slot === 'arma') item.dano = Math.round((6 + nivel * 2.6) * def.dano * r.poder * (0.93 + rng() * 0.14) * 10) / 10;
  else if (def.def) item.defesa = Math.round((3 + nivel * 1.5) * def.def * r.poder);
  if (def.extra) item.bonus[def.extra] = valorAfixo(def.extra, nivel, r.poder * 0.6, rng);
  const opcoes = Object.keys(AFIXOS);
  let destaque = null;
  for (let i = 0; i < r.afixos; i++) {
    const id = opcoes.splice(Math.floor(rng() * opcoes.length), 1)[0];
    destaque ||= id;
    item.bonus[id] = Math.round(((item.bonus[id] || 0) + valorAfixo(id, nivel, r.poder, rng)) * 10) / 10;
  }
  if (raridade === 4) item.poder = sortear(Object.keys(PODERES), rng);
  item.nome = def.nome + (destaque ? ` ${AFIXOS[destaque].de}` : '');
  return item;
}
/** Item que veio de outro jogador: confere tudo antes de guardar. */
export function itemValido(x) {
  const def = x && (x.slot === 'arma' ? ARMAS[x.base] : PECAS[x.slot]?.[x.base]); if (!def) return null;
  const n = (v, a, b) => limitar(Number(v) || 0, a, b), nivel = Math.round(n(x.nivel, 1, 50)), raridade = Math.round(n(x.raridade, 0, 4)), novo = criarItem({ nivel, raridade, slot: x.slot, base: x.base });
  novo.bonus = {}; for (const [k, v] of Object.entries(x.bonus || {}).slice(0, 6)) if (AFIXOS[k]) novo.bonus[k] = n(v, 0, (AFIXOS[k].base + AFIXOS[k].porNivel * nivel) * 4);
  if (novo.dano) novo.dano = n(x.dano, 1, novo.dano * 1.3); if (novo.defesa) novo.defesa = n(x.defesa, 0, novo.defesa * 1.3);
  novo.mais = Math.round(n(x.mais, 0, 10)); novo.nome = String(x.nome || def.nome).slice(0, 40); novo.nomeProprio = !!x.nomeProprio; if (raridade === 4 && PODERES[x.poder]) novo.poder = x.poder; else delete novo.poder; if (raridade === 4 && x.slot === 'arma' && x.vinculo) novo.vinculo = true;
  delete novo.enc; const enc = x.slot === 'arma' ? encValido(x.enc) : null; if (enc) novo.enc = enc;
  if (conjDe(x)) novo.conj = x.conj; if (x.furo === 1) novo.furo = 1; const g = gemasDe({ ...novo, gemas: x.gemas }); if (g.length) novo.gemas = g;
  return novo;
}
/** Peca de um conjunto: o molde e o nome sao dele, o resto e sorteado como em qualquer item. */
export function criarPeca(conj, slot, nivel, raridade = 3, rng = Math.random) { const [base, nome] = CONJUNTOS[conj].pecas[slot], i = criarItem({ nivel, raridade, slot, base, rng }); i.conj = conj; i.nome = nome; i.nomeProprio = true; return i; }
/** Leva um item para outro nivel sem sortear nada: defesa, dano e bonus crescem na mesma conta com que nasceram. */
export function ajustarNivel(item, nivel) {
  const de = item.nivel, r = (a, b) => Math.round(a * b * 10) / 10; if (nivel === de) return item;
  if (item.dano) item.dano = r(item.dano, (6 + nivel * 2.6) / (6 + de * 2.6)); if (item.defesa) item.defesa = Math.round(item.defesa * ((3 + nivel * 1.5) / (3 + de * 1.5)));
  for (const k in item.bonus) if (AFIXOS[k]) item.bonus[k] = r(item.bonus[k], (AFIXOS[k].base + AFIXOS[k].porNivel * nivel) / (AFIXOS[k].base + AFIXOS[k].porNivel * de)); item.nivel = nivel; return item;
}
/** De epica para lendaria: fica mais forte, ganha um poder e abre mais um furo. */
export function lustrar(item, rng = Math.random) { const f = RARIDADES[4].poder / RARIDADES[item.raridade].poder; if (item.dano) item.dano = Math.round(item.dano * f * 10) / 10; if (item.defesa) item.defesa = Math.round(item.defesa * f); for (const k in item.bonus) item.bonus[k] = Math.round(item.bonus[k] * f * 10) / 10; item.raridade = 4; item.poder ||= sortear(Object.keys(PODERES), rng); return item; }
export const precoVenda = (item) => Math.round((4 + item.nivel * 3) * (1 + item.raridade * 1.4) * (1 + 0.2 * (item.mais || 0)));
export const precoCompra = (item) => precoVenda(item) * 5;
export const custoMelhoria = (item) => ({ ouro: Math.round((15 + item.nivel * 6) * (1 + (item.mais || 0)) * (1 + item.raridade * 0.4)), minerio: 1 + Math.floor((item.mais || 0) * 0.8), essencia: (item.mais || 0) >= 5 ? (item.mais || 0) - 4 : 0 });
export const MELHORIA_MAX = 10;
export const custoReforja = (item) => ({ ouro: 40 + item.nivel * 12, essencia: 1 + Math.floor(item.raridade / 2) });
export function reforjar(item, rng = Math.random) {
  const novo = criarItem({ nivel: item.nivel, raridade: item.raridade, slot: item.slot, base: item.base, rng });
  return { ...novo, id: item.id, mais: item.mais, nome: item.nomeProprio ? item.nome : novo.nome, nomeProprio: item.nomeProprio };
}
export const desmontar = (item) => ({ minerio: 1 + Math.floor(item.nivel / 8) + (item.mais ? Math.floor(item.mais / 2) : 0), essencia: item.raridade >= 2 ? item.raridade - 1 : 0 });
/** Itens iguais em tudo que importa para comparar com o equipado. */
export function valorItem(item) {
  if (!item) return 0;
  const reforco = 1 + 0.07 * (item.mais || 0);
  return ((item.dano || 0) * 2.2 + (item.defesa || 0)) * reforco + Object.keys(item.bonus).length * item.nivel * 0.5 + gemasDe(item).length * item.nivel * 0.3;
}

// ------------------------------------------------------------------ alquimia
/** Mistura livre de 2 a 4 ingredientes. Efeitos que se repetem ganham sinergia. */
export function prepararPocao(ingredientes, forca = 1) {
  if (ingredientes.length < 2 || ingredientes.length > 4) return null;
  const total = {}, vezes = {};
  let dura = 45;
  for (const id of ingredientes) {
    for (const [k, v] of Object.entries(MATERIAIS[id]?.props || {})) {
      if (k === 'duracao') { dura += v; continue; }
      total[k] = (total[k] || 0) + v;
      vezes[k] = (vezes[k] || 0) + 1;
    }
  }
  const efeitos = {};
  for (const k in total) {
    const v = total[k] * (1 + 0.25 * (vezes[k] - 1)) * forca;
    if (v > 0) efeitos[k] = v < 10 ? Math.round(v * 10) / 10 : Math.round(v);
  }
  const ordem = Object.keys(efeitos).sort((x, y) => efeitos[y] / (y === 'regen' ? 0.2 : 1) - efeitos[x] / (x === 'regen' ? 0.2 : 1));
  if (!ordem.length) return null;
  const principal = ordem[0];
  const temporaria = ordem.some((k) => !EFEITOS_POCAO[k].na_hora);
  return { nome: `Poção ${EFEITOS_POCAO[principal].sufixo}`, cor: EFEITOS_POCAO[principal].cor, efeitos, dura: temporaria ? dura : 0 };
}

// ------------------------------------------------------------------ guilda e missoes
export const xpGuilda = (nivel) => 100 * nivel * nivel;
export const nivelGuilda = (xp) => { let n = 1; while (n < 20 && xp >= xpGuilda(n)) n++; return n; };

export function nivelDoLugar(x, z, neve = 0) {
  return limitar(Math.floor(1 + Math.max(0, Math.hypot(x, z) - 55) / 11 + neve * 3), 1, 40);
}
export const faunaDe = (bioma, nivel) => FAUNA[bioma].filter(([min]) => nivel >= min).pop()[1];

export function criarMissao(nivel, rng = Math.random) {
  const tipo = sortear(['matar', 'matar', 'colher', 'chefe', 'horda', 'pocao'], rng);
  const m = { id: Math.floor(rng() * 1e9).toString(36), tipo, feito: 0 };
  if (tipo === 'matar') {
    const bioma = nivel >= 12 && rng() < 0.5 ? 'neve' : 'floresta';
    m.alvo = sortear(faunaDe(bioma, nivel), rng);
    m.n = 5 + Math.floor(rng() * 6);
    m.texto = `Derrotar ${m.n}x ${INIMIGOS[m.alvo].nome}`;
  } else if (tipo === 'colher') {
    m.alvo = sortear(nivel >= 12 ? ['erva_gelida', 'erva_vento', 'cogumelo'] : ['erva_vida', 'erva_mana', 'cogumelo', 'erva_vento'], rng);
    m.n = 4 + Math.floor(rng() * 5);
    m.texto = `Colher ${m.n}x ${MATERIAIS[m.alvo].nome}`;
  } else if (tipo === 'chefe') {
    m.alvo = nivel < 11 ? 'rei_goblin' : nivel < 16 ? 'lorde_ossos' : nivel < 21 ? 'ent_anciao' : nivel < 27 ? 'yeti_colossal' : nivel < 31 ? 'colosso' : 'dragao';
    m.n = 1;
    m.texto = `Derrotar ${INIMIGOS[m.alvo].nome}`;
  } else if (tipo === 'horda') {
    m.n = 3 + Math.floor(rng() * 5);
    m.texto = `Sobreviver a ${m.n} ondas da horda`;
  } else {
    m.n = 2 + Math.floor(rng() * 3);
    m.texto = `Preparar ${m.n} poções`;
  }
  const peso = { matar: 1.2, colher: 0.9, chefe: 2.6, horda: 1.9, pocao: 0.8 }[tipo];
  m.xp = Math.round(xpPara(nivel) * 0.22 * peso);
  m.ouro = Math.round((25 + nivel * 11) * peso);
  m.guilda = Math.round(22 * peso);
  return m;
}

// ------------------------------------------------------------------ heroi
export function novoHeroi({ nome, classe, classePropria = null, aparencia }) {
  const c = classe === 'propria' ? classePropria : CLASSES[classe];
  const h = {
    v: 1, id: Math.random().toString(36).slice(2, 10), nome, classe, classePropria, aparencia,
    nivel: 1, xp: 0, pontosAtributo: 4, pontosHabilidade: 1, atributos: { ...c.atributos },
    habilidades: { [c.habs[0]]: 1 }, barra: [...c.habs], talentos: {}, ouro: 50,
    equip: {}, mochila: [], materiais: { erva_vida: 3, erva_mana: 2, minerio: 2 },
    pocoes: [{ ...prepararPocao(['erva_vida', 'erva_vida']), qtd: 3 }, { ...prepararPocao(['erva_mana', 'erva_mana']), qtd: 2 }], cinto: [0, 1],
    casa: { parede: '#e6d9bd', telhado: '#a4483a', moveis: [{ t: 'cama', x: -3.5, z: -2.4, r: 0 }, { t: 'bau', x: 3.9, z: -3.2, r: 0 }, { t: 'tapete', x: 0, z: 0, r: 0 }], nivel: 1, fora: [], bau: [] }, casas: {}, deposito: {}, gemas: {}, vila: { n: {}, prog: {}, vitorias: 0, recorde: 0, colheu: 0, sossego: false }, duelos: { v: 0, d: 0 }, pvp: false, porao: { fundo: 0, fichas: 0, andares: 0 }, pesca: { vara: 0, nuvem: 0, livro: {}, cesto: {}, pratos: {}, feitas: {} }, montarias: { usa: null, tem: {} }, mascotes: { usa: null, tem: {} }, atlas: { m: '', p: 0 }, barco: { tem: 0, usa: 0, casco: 0, velas: 0, canhoes: 0, cores: [0, 0, 0], nome: '' }, alto: { gancho: 0, asas: 0, luvas: 0, panos: [0, 1, 2], penas: [], raiz: 0 }, mundao: { base: null, premio: 0, visto: 0, cap: 0 }, feitos: { tem: {}, usa: null, c: {}, semana: 0 }, arena: { s: 0, n: 0, v: {} }, corridas: { t: {}, m: {}, v: 0, a: 0, sela: 0 }, horta: { cel: {}, livro: {}, gig: 0, ajuda: 0, feitos: 0, ped: { d: 0, f: [0, 0, 0] } }, festa: { fitas: 0, fog: 0, foi: {}, rec: {}, tem: {}, dia: { d: 0, n: 0 } },
    guilda: { nome: '', cor: '#a83a44', xp: 0 }, missoes: [], hist: { feitas: {}, ativas: {}, marcas: {}, segue: null, paginas: [], achados: [], cobra: '' }, bestiario: {}, chefes: {}, portais: ['vila'], recordeHorda: 0, mortes: 0, abates: 0,
  };
  h.equip.arma = criarItem({ nivel: 1, slot: 'arma', base: c.arma });
  h.equip.peito = criarItem({ nivel: 1, slot: 'peito', base: c.peito });
  h.equip.pernas = criarItem({ nivel: 1, slot: 'pernas', base: 'calca' });
  h.equip.pes = criarItem({ nivel: 1, slot: 'pes', base: 'botas' });
  for (const s of ['mao2', 'cabeca', 'costas']) if (c[s]) h.equip[s] = criarItem({ nivel: 1, slot: s, base: c[s] });
  return h;
}
/** Monta uma classe criada pelo jogador. */
export function montarClasse({ nome, attr, atributos, arma, habs, desc = 'Uma classe só sua.' }) {
  const duas = ARMAS[arma].duas;
  return { nome, desc, attr, atributos, vida: Math.round(6 + atributos.vitalidade * 0.75), arma, mao2: duas ? null : 'escudo', peito: { forca: 'armadura', destreza: 'couro', inteligencia: 'manto', sabedoria: 'manto' }[attr] || 'tunica', habs: habs.filter((h) => HABILIDADES[h]), cores: ['#2f8f8a', '#6b4428', '#d8c49a'] };
}
export const PONTOS_CLASSE = 25;
export const abriuEspaco = (heroi, i) => heroi.nivel >= [1, 3, 6, 10][i];
