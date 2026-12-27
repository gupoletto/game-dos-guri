// Personagem modular: junta corpo, rosto, cabelo, roupas e arma, e anima tudo por codigo.
import * as THREE from 'three';
import { APARENCIA, ARMAS, PALETA, RACAS, RARIDADES, VOZES, racaDe } from './dados.js';
import { vestir } from './brilhos.js';
import { CONJUNTOS, conjDe } from './conjuntos.js';
import { LENDAS, lendaDe } from './lendarias.js';
import { encDe, encValido } from './encantos.js';
import { GOLPES, aplicarGolpe } from './golpes.js';
import { geometrias, matFosco, matLuz, temPeca } from './modelos.js';

const escurecer = (hex, f) => `#${new THREE.Color(hex).multiplyScalar(f).getHexString()}`;
const LONGOS = new Set(['longo', 'rabo', 'trancas', 'medio', 'ondulado']);
const misturar = (a, b, t) => `#${new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()}`;

export function aparenciaPadrao(cores = ['#3d5fa8', '#7a4a2c', '#d8c49a']) {
  return { raca: 'humano', pele: PALETA.pele[2], cabelo: 'curto', corCabelo: PALETA.cabelo[1], olhos: 'redondos', corOlhos: PALETA.olhos[0], sobrancelha: 'normal', boca: 'sorriso', nariz: 'botao', barba: 'nenhum', corBarba: null, corSobrancelha: null, rosto: 'nenhum', extras: [], estampa: 'nenhuma', corEstampa: ['#1f2027', '#c8452f'], altura: 1, largura: 1, cabeca: 1, cores: { peito: [...cores], pernas: ['#4b4f5a', cores[1], cores[2]], pes: [cores[1], cores[1], cores[2]], cabeca: [...cores], costas: [cores[0], cores[1], cores[2]], mao2: [...cores] }, visual: {} };
}
export function aparenciaAleatoria(rng = Math.random) {
  const s = (l) => l[Math.floor(rng() * l.length)], r = PALETA.roupa;
  const a = aparenciaPadrao([s(r), s(r), s(r)]);
  Object.assign(a, { voz: s(Object.keys(VOZES)), pele: s(PALETA.pele), corCabelo: s(PALETA.cabelo.slice(0, 9)), corOlhos: s(PALETA.olhos), cabelo: s(Object.keys(APARENCIA.cabelo)), nariz: s(Object.keys(APARENCIA.nariz)), olhos: s(['redondos', 'grandes', 'puxados', 'serios']), sobrancelha: s(['normal', 'grossa', 'brava', 'fina']), boca: s(['sorriso', 'neutra', 'lado']), barba: rng() < 0.45 ? s(Object.keys(APARENCIA.barba).slice(1)) : 'nenhum', rosto: rng() < 0.25 ? s(['oculos_redondo', 'oculos_quadrado', 'cicatriz']) : 'nenhum', altura: 0.9 + rng() * 0.25, largura: 0.9 + rng() * 0.3 });
  a.cores.pernas = [s(r), s(r), s(r)]; a.raca = s(Object.keys(RACAS)); if (a.raca !== 'humano') a.pele = s(RACAS[a.raca].pele); if (a.raca === 'anao' && rng() < 0.6) a.barba = s(['trancada', 'longa', 'cheia']);
  return a;
}
const ROUPA = ['cabeca', 'peito', 'pernas', 'pes', 'costas'], SIMPLES = { peito: 'tunica', pernas: 'calca', pes: 'botas' };
/** 'armadura' mostra o que esta equipado; 'roupa', as pecas do guarda-roupa. Quem nunca escolheu fica com o que ja usava. */
export const modoVisual = (ap) => (['armadura', 'roupa'].includes(ap.modo) ? ap.modo : ROUPA.some((s) => ap.visual?.[s]) ? 'roupa' : 'armadura');
/** O que aparece em cada espaco: o equipamento, ou o visual escolhido no guarda-roupa. */
export function visualDe(heroi) {
  const v = {}, ap = heroi.aparencia, proprio = ROUPA.some((s) => ap.visual?.[s]), arm = modoVisual(ap) === 'armadura';
  for (const s of ['arma', 'mao2']) { const item = heroi.equip[s]; v[s] = item?.base || null; if (item) v[`${s}Raridade`] = item.raridade; } if (encDe(heroi.equip.arma)) v.armaEnc = encDe(heroi.equip.arma); if (lendaDe(heroi.equip.arma)) v.lenda = heroi.equip.arma.lenda;
  for (const s of ROUPA) {
    const base = heroi.equip[s]?.base || null, escolha = ap.visual?.[s], minha = escolha === 'nada' ? null : escolha || (proprio ? base : SIMPLES[s] || null);
    v[s] = arm ? base || minha : minha; const c = arm && conjDe(heroi.equip[s]); if (c) (v.conj ||= {})[s] = c;
  }
  if (v.arma && ARMAS[v.arma]?.duas) v.mao2 = null;
  return v;
}

const ESPECIES = {
  goblin: { ap: { pele: '#86a852', olhos: 'puxados', corOlhos: '#c9362c', cabelo: 'nenhum', sobrancelha: 'brava', corCabelo: '#2c3a1c', boca: 'neutra', cores: { peito: ['#7a5a36', '#5a3b22', '#a08a5a'], pernas: ['#5a4632', '#5a4632', '#5a4632'] } }, v: { peito: 'barbaro', pernas: 'bermuda' }, extra: ['cabeca_goblin'] },
  rei_goblin: { ap: { pele: '#6f9440', olhos: 'puxados', corOlhos: '#ffb02e', cabelo: 'nenhum', sobrancelha: 'brava', corCabelo: '#2c3a1c', boca: 'aberta', largura: 1.3, cores: { peito: ['#7d2430', '#5a3b22', '#c9a24a'], costas: ['#7d2430', '#c9a24a', '#c9a24a'], pernas: ['#3f3428', '#3f3428', '#3f3428'], pes: ['#3f3428', '#c9a24a', '#c9a24a'] } }, v: { peito: 'armadura', pernas: 'placas', pes: 'metal', cabeca: 'coroa', costas: 'capa' }, extra: ['cabeca_goblin'] },
  goblin_fogo: { ap: { pele: '#b5542c', olhos: 'puxados', corOlhos: '#ffd24a', cabelo: 'espetado', sobrancelha: 'brava', corCabelo: '#2a1a16', boca: 'aberta', brilho: '#ff7a24', cores: { peito: ['#3a2420', '#c8431c', '#e8a03a'], pernas: ['#2a2020', '#2a2020', '#2a2020'] } }, v: { peito: 'barbaro', pernas: 'bermuda' }, extra: ['cabeca_goblin'] },
  lorde_ossos: { ap: { pele: '#e0d6b8', cabelo: 'nenhum', olhos: null, sobrancelha: 'nenhum', boca: null, brilho: '#b06bff', cores: { peito: ['#2b2238', '#5a3f9a', '#c9a24a'], costas: ['#3a2358', '#c9a24a', '#c9a24a'], pernas: ['#2b2238', '#2b2238', '#2b2238'], pes: ['#2b2238', '#c9a24a', '#c9a24a'] } }, v: { peito: 'armadura', pernas: 'placas', pes: 'metal', cabeca: 'coroa', costas: 'capa' }, extra: ['cabeca_caveira'] },
  bandido: { ap: { pele: '#c98a60', olhos: 'serios', cabelo: 'curto', barba: 'rala', rosto: 'cicatriz', sobrancelha: 'brava', boca: 'neutra', cores: { peito: ['#2f2a3a', '#7d2430', '#8a7a5a'], cabeca: ['#2f2a3a', '#2f2a3a', '#2f2a3a'], pernas: ['#3a3440', '#3a3440', '#3a3440'] } }, v: { peito: 'couro', pernas: 'calca', pes: 'botas', cabeca: 'capuz' } },
  esqueleto: { ap: { pele: '#e8e0c8', cabelo: 'nenhum', olhos: null, sobrancelha: 'nenhum', boca: null, brilho: '#ff5a4a' }, v: {}, extra: ['cabeca_caveira'], tronco: 'tronco_ossos', fino: 0.62 },
  necromante: { ap: { pele: '#d8d2bd', cabelo: 'nenhum', olhos: null, sobrancelha: 'nenhum', boca: null, brilho: '#a06bff', cores: { peito: ['#2b2238', '#6b3fa0', '#6b3fa0'], cabeca: ['#2b2238', '#2b2238', '#2b2238'] } }, v: { peito: 'manto', cabeca: 'capuz' }, extra: ['cabeca_caveira'] },
  // a turma da Capita Dente-de-Ouro
  pirata: { ap: { pele: '#c98a60', olhos: 'serios', cabelo: 'nenhum', corCabelo: '#2b1d16', barba: 'rala', sobrancelha: 'brava', boca: 'aberta', cores: { peito: ['#e9e2cf', '#c8352c', '#2f3f66'], cabeca: ['#c8352c', '#f1e6cc', '#f1e6cc'], pernas: ['#3d4a6b', '#3d4a6b', '#c8352c'], pes: ['#4a2f20', '#d9a63a', '#d9a63a'] } }, v: { peito: 'camiseta', pernas: 'bermuda', pes: 'botas', cabeca: 'bandana' } },
  pirata_tiro: { ap: { pele: '#a5714e', olhos: 'puxados', cabelo: 'nenhum', corCabelo: '#6b3a1c', barba: 'cheia', sobrancelha: 'brava', boca: 'neutra', largura: 1.1, cores: { peito: ['#2f6b62', '#e9e2cf', '#d9a63a'], cabeca: ['#2b2f3f', '#e2b13c', '#e2b13c'], pernas: ['#5a4632', '#5a4632', '#d9a63a'], pes: ['#2b2320', '#d9a63a', '#d9a63a'] } }, v: { peito: 'couro', pernas: 'calca', pes: 'botas', cabeca: 'bandana' } },
  capita: { ap: { pele: '#b97a52', olhos: 'serios', corOlhos: '#2f9a8a', cabelo: 'cacheado', corCabelo: '#b5482a', sobrancelha: 'brava', boca: 'aberta', cores: { peito: ['#8e2436', '#f1e6cc', '#e8b53c'], cabeca: ['#23283c', '#c8352c', '#e8b53c'], costas: ['#23283c', '#e8b53c', '#e8b53c'], pernas: ['#2f2a3a', '#2f2a3a', '#e8b53c'], pes: ['#3a241a', '#e8b53c', '#e8b53c'] } }, v: { peito: 'couro', pernas: 'calca', pes: 'botas', cabeca: 'chapeu_pirata', costas: 'capa' } },
  // tripulacao do navio que chegou atrasado
  marujo_fantasma: { ap: { pele: '#a9e8d4', cabelo: 'nenhum', olhos: null, sobrancelha: 'nenhum', boca: null, brilho: '#5affd0', cores: { peito: ['#5fae9f', '#d9fff2', '#3b6f73'], cabeca: ['#3b6f73', '#d9fff2', '#d9fff2'], pernas: ['#3b6f73', '#3b6f73', '#3b6f73'] } }, v: { peito: 'camiseta', pernas: 'bermuda', cabeca: 'bandana' }, extra: ['cabeca_caveira'], fino: 0.8 },
  espectro: { ap: { pele: '#a9e8d4', cabelo: 'nenhum', olhos: null, sobrancelha: 'nenhum', boca: null, brilho: '#5affd0', cores: { peito: ['#23484f', '#5fae9f', '#8affdc'], cabeca: ['#23484f', '#5fae9f', '#5fae9f'] } }, v: { peito: 'manto', cabeca: 'capuz' }, extra: ['cabeca_caveira'] },
  // o sindico do Subsolo: colete, bigode, prancheta e um carimbo do tamanho da ata
  sindico: { ap: { pele: '#d9a07a', olhos: 'serios', cabelo: 'nenhum', corCabelo: '#8a8f9c', barba: 'bigode_cheio', rosto: 'oculos_quadrado', sobrancelha: 'brava', boca: 'neutra', largura: 1.25, cores: { peito: ['#5c6b3a', '#f1e6cc', '#e8b53c'], cabeca: ['#5c6b3a', '#e8b53c', '#2b2f3f'], pernas: ['#4a4638', '#4a4638', '#e8b53c'], pes: ['#2b2320', '#e8b53c', '#e8b53c'] } }, v: { peito: 'couro', pernas: 'calca', pes: 'botas', cabeca: 'bone' } },
  // Gente que a cobra esvaziou: roupa de alguem, e no lugar do rosto, nada.
  sem_nome: { ap: { pele: '#3a3148', cabelo: 'nenhum', olhos: null, sobrancelha: 'nenhum', boca: null, nariz: 'nenhum', cores: { peito: ['#2a2536', '#4a3f63', '#1c1826'], cabeca: ['#2a2536', '#4a3f63', '#1c1826'], pernas: ['#1f1b29', '#1f1b29', '#1f1b29'], pes: ['#1c1826', '#1c1826', '#1c1826'] } }, v: { peito: 'manto', cabeca: 'capuz', pernas: 'calca', pes: 'botas' } },
};
const ESTAMPA_EM = new Set(['camiseta', 'moletom', 'polo', 'regata']);
const PROPRIO = new Set(['ent', 'yeti', 'golem']);   // corpo feito de pecas so deles

const JUNTAS = { tronco: ['quadril', 0, 0, 0], cabeca: ['tronco', 0, 0.45, 0], costas: ['tronco', 0, 0.36, -0.06], bracoD: ['tronco', -0.285, 0.37, 0], bracoE: ['tronco', 0.285, 0.37, 0], antebracoD: ['bracoD', 0, -0.19, 0], antebracoE: ['bracoE', 0, -0.19, 0], maoD: ['antebracoD', 0, -0.2, 0.01], maoE: ['antebracoE', 0, -0.2, 0.01], coxaD: ['quadril', -0.135, 0, 0], coxaE: ['quadril', 0.135, 0, 0], canelaD: ['coxaD', 0, -0.26, 0], canelaE: ['coxaE', 0, -0.26, 0], peD: ['canelaD', 0, -0.22, 0], peE: ['canelaE', 0, -0.22, 0], olhos: ['cabeca', 0, 0.258, 0], boca: ['cabeca', 0, 0.13, 0.28] };
const DOBRAS = ['quadril', 'tronco', 'cabeca', 'costas', 'bracoD', 'bracoE', 'antebracoD', 'antebracoE', 'maoD', 'maoE', 'coxaD', 'coxaE', 'canelaD', 'canelaE', 'peD', 'peE'];
const COXA = 0.26, CANELA = 0.22, SOLA = 0.07, QUADRIL = COXA + CANELA + SOLA;
const limite = (v, a, b) => (v < a ? a : v > b ? b : v), macio = (a, b, v) => { const t = limite((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Mola amortecida: chega no alvo com um balanco natural. */
const mola = (m, alvo, forca, freio, dt) => { m[1] += ((alvo - m[0]) * forca - m[1] * freio) * dt; m[0] += m[1] * dt; return m[0]; };
const GESTOS = ['cocar', 'olhar', 'espreguicar', 'olhar', 'bracos'];
const TORNOZELO = new THREE.Matrix4().makeTranslation(0, CANELA, 0), PARADO = new THREE.Matrix4();

export class Boneco {
  constructor() {
    this.grupo = new THREE.Group();
    this.corpo = new THREE.Group();            // gira e deita sem mexer na posicao
    this.grupo.add(this.corpo);
    const j = (this.j = { quadril: new THREE.Group() });
    j.quadril.position.y = 0.55;
    this.corpo.add(j.quadril);
    for (const [nome, [pai, x, y, z]] of Object.entries(JUNTAS)) { j[nome] = new THREE.Group(); j[nome].position.set(x, y, z); j[pai].add(j[nome]); }
    this.malhas = [];
    this.fase = Math.random() * 6; this.t = Math.random() * 10;
    this.vel = 0; this.escalaBase = 1; this.base = new THREE.Vector3(1, 1, 1);
    this.pose = new Float32Array(DOBRAS.length * 3 + 5); this.de = new Float32Array(this.pose.length); this.mistura = 1; this.modo = null;
    this.m = { trancoX: [0, 0], trancoZ: [0, 0], vira: [0, 0], freia: [0, 0], capa: [0.06, 0], lado: [0, 0], amassa: [0, 0], olhaY: [0, 0], olhaX: [0, 0] };
    this.pisca = 1 + Math.random() * 4; this.ocio = null; this.espera = 5 + Math.random() * 9; this.abre = 0;
  }
  /** Canela e pe numa peca so, que dobra no tornozelo. */
  _perna(l, lista, espelho) {
    const { fosco, luz } = geometrias(lista), ossos = (this.ossos ||= {})[l] ||= [new THREE.Bone(), new THREE.Bone()];
    this.j[`canela${l}`].add(ossos[0]); this.j[`pe${l}`].add(ossos[1]);
    for (const [geo, mat] of [[fosco, matFosco], [luz, matLuz]]) if (geo) {
      const p = geo.attributes.position, n = p.count, q = new Uint8Array(n * 4), w = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { const k = 1 - macio(-0.235, -0.17, p.getY(i)); q[i * 4 + 1] = 1; w[i * 4] = 1 - k; w[i * 4 + 1] = k; }
      geo.setAttribute('skinIndex', new THREE.BufferAttribute(q, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
      const m = new THREE.SkinnedMesh(geo, mat); if (espelho) m.scale.x = -1; m.castShadow = mat === matFosco; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -0.14, 0.03), 0.4);
      this.j[`canela${l}`].add(m); this.malhas.push(m); (this.peles ||= []).push([m, ossos]);
    }
  }
  /** Rosto que mexe: olhos piscam e a boca abre, entao ficam soltos da cabeca. */
  _solto(junta, lista) { const antes = this.malhas.length, [, x, y, z] = JUNTAS[junta]; this._por(junta, lista); const l = this.malhas.slice(antes); for (const m of l) m.position.set(-x, -y, -z); return l; }
  _por(junta, lista, espelho = false) {
    const { fosco, luz } = geometrias(lista);
    for (const [geo, mat] of [[fosco, matFosco], [luz, matLuz]]) if (geo) {
      const m = new THREE.Mesh(geo, mat);
      if (espelho) m.scale.x = -1;
      m.castShadow = mat === matFosco;
      this.j[junta].add(m); this.malhas.push(m);
    }
  }
  limpar() { this._ferramenta(null); for (const m of this.malhas) { m.removeFromParent(); m.geometry.dispose(); m.skeleton?.dispose(); } this.malhas = []; this.peles = []; this.naMao = []; }
  /** Guarda a arma e poe a ferramenta de colher na mao: [direita, esquerda]. Nada devolve a arma. */
  _ferramenta(f) {
    const k = f ? f.join() : null; if (k === (this.ferr ?? null)) return; this.ferr = k; for (const m of this.malhasF || []) { m.removeFromParent(); m.geometry.dispose(); } this.malhasF = []; for (const m of this.naMao || []) m.visible = !f; if (!f) return;
    f.forEach((nome, i) => { if (nome === 'vara') nome += this.vara || 1; if (!nome || !temPeca(`ferr_${nome}`)) return; const n = this.malhas.length; this._por(i ? 'maoE' : 'maoD', [{ peca: `ferr_${nome}` }]); for (const m of this.malhas.splice(n)) { if (nome === 'cesta') m.position.set(0, -0.12, 0.05); else if (nome === 'regador') m.position.set(0, -0.06, 0.04); else m.rotation.x = 1.35; this.malhasF.push(m); } });
  }

  montar(ap, visual = {}, especie = null, coresEspecie = null) {
    this.limpar();
    const E = ESPECIES[especie], proprio = PROPRIO.has(especie);
    if (E) { ap = { ...aparenciaPadrao(), ...E.ap, cores: { ...aparenciaPadrao().cores, ...E.ap.cores } }; visual = { ...E.v, ...visual }; }
    this.arma = visual.arma; this.mao2 = visual.mao2; this.duas = !!ARMAS[visual.arma]?.duas && !ARMAS[visual.arma].projetil; this.ponta = ARMAS[visual.arma]?.ponta || 0; this.malhaArma = null; this.cabo = null; this.enc = null;
    if (proprio) {
      ap = {};
      for (const parte of ['tronco', 'cabeca']) this._por(parte, [{ peca: `${especie}_${parte}`, cores: coresEspecie }]);
      for (const parte of ['braco', 'antebraco', 'coxa', 'canela']) for (const l of ['D', 'E']) this._por(parte + l, [{ peca: `${especie}_${parte}`, cores: coresEspecie }], l === 'D');
      this.corpo.scale.setScalar(1); this.base.setScalar(1); this.bocas = null; this.especie = especie;
      return this;
    }
    const pele = { pele: ap.pele, pele2: escurecer(ap.pele, 0.78), cabelo: ap.corCabelo, olho: ap.corOlhos, boca: misturar(escurecer(ap.pele, 0.62), '#8c2f2b', 0.35), brilho: ap.brilho || '#7fe0ff', osso: ap.pele, sombra: misturar(ap.pele, ap.corBarba || ap.corCabelo, 0.42), estampa: ap.corEstampa?.[0], estampa2: ap.corEstampa?.[1] };
    const cj = (slot) => { const c = visual.conj?.[slot]; return typeof c === 'string' && Object.hasOwn(CONJUNTOS, c) ? c : null; };   // peca de conjunto: as cores sao dele, nao da pessoa
    const cor = (slot) => { const c = cj(slot), [roupa1, roupa2, roupa3] = c ? CONJUNTOS[c].cores : ap.cores?.[slot] || ap.cores?.peito || []; return { ...pele, roupa1, roupa2, roupa3, ...(c ? { brilho: CONJUNTOS[c].luz } : {}) }; };
    const cp = cor('peito'), P = (peca, cores = cp) => (temPeca(peca) ? [{ peca, cores }] : []);
    const v = visual, cab = v.cabeca && (cj('cabeca') ? `cabeca_cj_${cj('cabeca')}` : `cabeca_${v.cabeca}`);
    // Chapeu cobre o topo: cabelo volumoso daria para ver atravessando.
    let cabelo = ap.cabelo;
    if (['elmo', 'capuz'].includes(v.cabeca)) cabelo = LONGOS.has(cabelo) && v.cabeca === 'elmo' ? cabelo : 'nenhum';
    else if (['chapeu_mago', 'bone', 'gorro', 'chifres', 'gorro_natal', 'chapeu_folhas', 'chapeu_palha', 'chapeu_abobora'].includes(v.cabeca) && !LONGOS.has(cabelo) && cabelo !== 'nenhum') cabelo = 'raspado';
    if (cabelo === 'raspado' && ap.cabelo === 'maquina') cabelo = 'maquina';
    const barba = { ...pele, cabelo: ap.corBarba || ap.corCabelo };

    const raca = E ? 'humano' : racaDe(ap), [rAlt, rLarg, rCab] = RACAS[raca].corpo, tracos = raca === 'humano' || (raca === 'elfo' && v.cabeca === 'capuz') ? [] : P(`raca_${raca}`, { ...pele, osso: '#f3ead2' });
    const semRosto = E?.extra?.includes('cabeca_caveira'), extras = (...n) => (ap.extras || []).filter((x) => n.includes(x)).flatMap((x) => P(`extra_${x}`, pele));
    this._por('tronco', [...P(E?.tronco || 'base_tronco', pele), ...P(`peito_${v.peito}_tronco`), ...(ESTAMPA_EM.has(v.peito) && !cj('peito') ? P(`estampa_${ap.estampa}`, pele) : []), ...extras('corrente')]);
    this._por('cabeca', [...P('base_cabeca', pele), ...(semRosto || especie?.includes('goblin') ? [] : raca === 'anao' ? [] : P(`nariz_${ap.nariz || 'botao'}`, pele)), ...tracos, ...P(`sobrancelha_${ap.sobrancelha}`, { ...pele, cabelo: ap.corSobrancelha || ap.corCabelo }), ...P(`cabelo_${cabelo}`, { ...pele, roupa2: ap.cores?.cabeca?.[1] || cp.roupa2 }), ...P(`barba_${ap.barba}`, barba), ...P(`rosto_${ap.rosto}`, { ...pele, roupa1: ap.cores?.peito?.[0] }), ...(cab ? P(cab, cor('cabeca')) : []), ...extras('argolas', 'brinco', 'pinta', 'sardas', ...(cab ? [] : ['oculos_testa'])), ...(E?.extra || []).flatMap((x) => P(x, pele))]);
    this._solto('olhos', P(`olhos_${ap.olhos}`, pele)); this.bocas = temPeca(`boca_${ap.boca}`) && !semRosto ? [this._solto('boca', P(`boca_${ap.boca}`, pele)), this._solto('boca', P('boca_fala', pele))] : null; this.bocas?.[1].forEach((m) => { m.visible = false; });
    if (v.costas) this._solto('costas', P(cj('costas') ? `costas_cj_${cj('costas')}` : `costas_${v.costas}`, cor('costas'))); this.pano = !cj('costas') && ['capa', 'manto', 'cachecol'].includes(v.costas);
    for (const l of ['D', 'E']) {
      const e = l === 'E';
      this._por(`braco${l}`, [...P('base_braco', pele), ...P(`peito_${v.peito}_braco`)], !e);
      this._por(`antebraco${l}`, [...P('base_antebraco', pele), ...P(`peito_${v.peito}_antebraco`)], !e);
      if (!e && !temPeca(`peito_${v.peito}_antebraco`)) this._por('antebracoD', extras('tatuagem'));
      this._por(`coxa${l}`, [...P('base_coxa', pele), ...P(`pernas_${v.pernas}_coxa`, cor('pernas'))], !e);
      this._perna(l, [...P('base_canela', pele), ...P(`pernas_${v.pernas}_canela`, cor('pernas')), ...P(`pes_${v.pes}`, cor('pes'))], !e);
    }
    if (E?.fino) for (const m of this.malhas) if (/braco|coxa|canela/.test(Object.keys(this.j).find((k) => this.j[k] === m.parent))) { m.scale.x *= E.fino; m.scale.z *= E.fino; }
    if (v.arma) {
      const mao = v.arma === 'arco' ? 'maoE' : 'maoD', r = RARIDADES[v.armaRaridade || 0];
      const cores = v.armaRaridade ? { ouro: r.cor, brilho: r.cor, ...(v.armaRaridade === 4 ? { metal: '#ffe6b0' } : {}) } : {};
      const antes = this.malhas.length;
      const lenda = typeof v.lenda === 'string' && Object.hasOwn(LENDAS, v.lenda) && LENDAS[v.lenda].base === v.arma ? v.lenda : null; this._por(mao, lenda ? P(`arma_l_${lenda}`, { brilho: LENDAS[lenda].cor }) : P(`arma_${v.arma}`, cores));
      if (v.arma === 'garras') this._por('maoE', P('arma_garras', cores), true);
      for (const m of this.malhas.slice(antes)) { m.rotation.x = v.arma === 'cajado' ? 0.28 : v.arma === 'arco' ? Math.PI / 2 : v.arma === 'garras' ? Math.PI : 1.35; if (v.arma === 'garras') m.scale.multiplyScalar(1.3); if (ARMAS[v.arma]?.alcance > 3 && v.arma !== 'montante') m.position.set(0, 0.02, 0.06); }
      this.malhaArma = this.ponta ? this.malhas[antes] : null; this.cabo = this.malhas[antes] || null; this.enc = encValido(v.armaEnc); if (this.enc) vestir(this.malhas.slice(antes), this.enc); this.naMao.push(...this.malhas.slice(antes));
    }
    if (v.mao2) {
      const antes = this.malhas.length;
      this._por('maoE', P(`mao2_${v.mao2}`, { ...cor('mao2'), ...(v.mao2Raridade ? { ouro: RARIDADES[v.mao2Raridade].cor } : {}) }));
      for (const m of this.malhas.slice(antes)) m.position.set(0.05, 0.06, 0.1); this.naMao.push(...this.malhas.slice(antes));
    }
    for (const [m, ossos] of this.peles) { m.updateMatrix(); m.bind(new THREE.Skeleton(ossos, [PARADO.clone(), TORNOZELO.clone()]), m.matrix.clone()); }
    const alt = (ap.altura || 1) * rAlt, larg = (ap.largura || 1) * rLarg, tam = (ap.cabeca || 1) * rCab; this.especie = especie;
    this.base.set(alt * larg, alt, alt * larg); this.corpo.scale.copy(this.base);
    this.j.cabeca.scale.set(tam / larg, tam, tam / larg); // corpo largo nao pode esticar o rosto
    return this;
  }

  /** Uma perna: onde o pe esta no ciclo do passo. Devolve [frente, altura do tornozelo, inclinacao do pe]. */
  _passo(c, S, A, corre, rampa) {
    if (c < S) { // no chao: o pe fica parado no lugar enquanto o corpo passa por cima
      const u = c / S, z = A * (1 - 2 * u), sobe = macio(0.55, 1, u) * (0.62 + corre * 0.3), bate = (1 - macio(0, 0.2, u)) * (0.32 - corre * 0.22);
      return [z, SOLA + 0.1 * Math.sin(sobe) + 0.03 * bate + rampa * z, sobe - bate, true];
    }
    const u = (c - S) / (1 - S), m = -2 * A * ((1 - S) / S), u2 = u * u, u3 = u2 * u, z = (2 * u3 - 3 * u2 + 1) * -A + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * A + (u3 - u2) * m;
    const arco = Math.sin(Math.PI * u ** 0.8), p0 = 0.62 + corre * 0.3, p1 = -0.32 + corre * 0.22;
    return [z, SOLA + 0.1 * Math.sin(p0) * (1 - macio(0, 0.4, u)) + arco * (0.085 + corre * 0.13) + rampa * z, p0 + (p1 - p0) * macio(0.05, 0.85, u), false];
  }
  /** Dobra coxa e joelho para o tornozelo chegar em (z, y). */
  _dobrar(l, z, y, quadril, pe) {
    const j = this.j, h = quadril - y, d = Math.min(Math.hypot(z, h), COXA + CANELA - 0.002), a = Math.atan2(-z, h) - Math.acos(limite((COXA * COXA + d * d - CANELA * CANELA) / (2 * COXA * d), -1, 1)), b = Math.PI - Math.acos(limite((COXA * COXA + CANELA * CANELA - d * d) / (2 * COXA * CANELA), -1, 1));
    j[`coxa${l}`].rotation.x = a; j[`canela${l}`].rotation.x = b; j[`pe${l}`].rotation.x = limite(pe - a - b, -0.95, 0.8);
  }
  /** s: { vel (m/s), acao: {anim, t 0..1}, noAr, morto, emote, rola, fala (0..1), falando, olha: [lado, alto], guarda, rampa: [frente, lado] } */
  animar(dt, s) {
    const j = this.j, M = this.m, { sin, cos, abs, PI, min, max } = Math, d = min(dt, 0.05), novo = this.modo === null;
    this.t += dt; const antes = this.vel, alvo = s.vel || 0; this.vel += (alvo - this.vel) * (1 - Math.exp(-dt * 11));
    const v = this.vel, corre = macio(2.6, 5, v), anda = macio(0.05, 1.3, v), t = this.t, respira = sin(t * 1.9), mexe = 1 - anda;
    // ---- peso: o corpo deita na curva, vai para a frente ao arrancar e segura ao parar
    const giro = this.grupo.rotation.y; let dg = giro - (this.giroAntes ?? giro); this.giroAntes = giro; dg = Math.atan2(sin(dg), cos(dg));
    const vira = mola(M.vira, limite((dg / max(dt, 0.004)) * min(1, v / 5) * 0.05, -0.32, 0.32), 90, 15, d), freia = mola(M.freia, limite((v - antes) / max(dt, 0.004) * 0.012, -0.2, 0.2), 80, 13, d);
    // ---- passos
    const S = 0.62 - corre * 0.2, A = (0.1 + 0.13 * anda + 0.1 * corre) * min(1, 0.35 + v / 2), rampa = s.rampa?.[0] || 0, lado = s.rampa?.[1] || 0;
    this.ciclo = ((this.ciclo ?? this.fase / 6) + dt * (v > 0.05 ? limite((v * S) / (2 * A) * 0.9, 0.6, 3.1) : 0)) % 1; this.fase = this.ciclo * PI * 2; const c = this.ciclo, onda = cos(this.fase), onda2 = cos(this.fase * 2 - S * PI * 2);
    const pD = this._passo(c, S, A, corre, rampa), pE = this._passo((c + 0.5) % 1, S, A, corre, rampa), balanco = sin(t * 0.62) * mexe * (s.guarda ? 0.3 : 1);
    const parado = [[0.035, SOLA + rampa * 0.035 - lado * 0.11, 0], [-0.03, SOLA - rampa * 0.03 + lado * 0.11, 0]], g = s.guarda ? mexe : 0; parado[0][0] -= 0.13 * g; parado[1][0] += 0.15 * g;
    const mix = (a, b, k) => a[k] * mexe + b[k] * anda, D = [mix(parado[0], pD, 0), mix(parado[0], pD, 1), mix(parado[0], pD, 2)], E = [mix(parado[1], pE, 0), mix(parado[1], pE, 1), mix(parado[1], pE, 2)];
    const L = COXA + CANELA - 0.004, cabe = (q, chao) => (chao ? q[1] + Math.sqrt(max(0.01, L * L - q[0] * q[0])) : 9), andando = min(cabe(D, pD[3] || !anda), cabe(E, pE[3] || !anda), QUADRIL - 0.004), pulando = QUADRIL - 0.045 - onda2 * 0.035;
    let alto = andando + (pulando - andando) * corre * anda - g * 0.05 + respira * 0.0025 * mexe; this.alto = novo ? alto : (this.alto += (alto - this.alto) * (1 - Math.exp(-dt * 26))); alto = this.alto;
    for (const k of DOBRAS) j[k].rotation.set(0, 0, 0);
    this._dobrar('D', D[0], D[1], alto, D[2]); this._dobrar('E', E[0], E[1], alto, E[2]);
    const abre = 0.05 + g * 0.1 - corre * 0.05, joga = balanco * 0.028; j.coxaD.rotation.z = -abre - joga * 2; j.coxaE.rotation.z = abre - joga * 2; j.peD.rotation.z = abre + joga * 2; j.peE.rotation.z = -abre + joga * 2; j.peD.rotation.y = -0.16 * mexe; j.peE.rotation.y = 0.16 * mexe;
    j.quadril.position.set(joga - onda * 0.012 * anda * (1 - corre), alto, 0); j.quadril.rotation.set(0, -onda * (0.13 + corre * 0.1) * anda, joga * 1.6 + sin(this.fase) * 0.035 * anda);
    // ---- tronco, bracos e cabeca
    const braco = (0.42 + corre * 0.42) * anda, atrasado = cos(this.fase - 0.55), pende = 0.05 * anda + 0.17 * corre + freia + rampa * 0.16 * anda;
    j.tronco.rotation.set(pende + respira * 0.014 * mexe + onda2 * 0.022 * anda, onda * (0.2 + corre * 0.12) * anda, -joga * 2.4 - sin(this.fase) * 0.04 * anda);
    j.bracoD.rotation.set(onda * braco - 0.05, 0, -0.13 - respira * 0.02 * mexe - corre * 0.1); j.bracoE.rotation.set(-onda * braco - 0.05, 0, 0.13 + respira * 0.02 * mexe + corre * 0.1);
    j.antebracoD.rotation.set(-0.3 - corre * 1.05 + (atrasado * 0.28 - 0.12) * anda, 0, corre * 0.22); j.antebracoE.rotation.set(-0.3 - corre * 1.05 + (-atrasado * 0.28 - 0.12) * anda, 0, -corre * 0.22);
    j.maoD.rotation.x = atrasado * 0.12 * anda; j.maoE.rotation.x = -atrasado * 0.12 * anda;
    const vago = s.olha || this.ocio ? 0 : sin(t * 0.55) * 0.16 + sin(t * 0.23 + 2) * 0.12, olhaY = mola(M.olhaY, limite(s.olha ? s.olha[0] : vago * mexe, -1.05, 1.05), 60, 13, d), olhaX = mola(M.olhaX, limite(s.olha ? s.olha[1] || 0 : 0, -0.4, 0.4), 60, 13, d);
    j.cabeca.rotation.set(-pende * 0.72 - respira * 0.012 + olhaX - onda2 * 0.03 * anda, -(j.quadril.rotation.y + j.tronco.rotation.y) * 0.85 + olhaY * 0.72 + vira * 0.6, joga * 1.6 + sin(t * 0.41) * 0.03 * mexe - vira * 0.35); j.tronco.rotation.y += olhaY * 0.22 * mexe;
    const capa = mola(M.capa, 0.03 + min(0.72, v * 0.095) + (s.noAr ? 0.35 : 0) + abs(onda2) * 0.09 * anda + sin(t * 2.3) * 0.02, 55, 8, d) * (this.pano ? 1 : 0.08); j.costas.rotation.set(max(-0.02, capa), 0, (mola(M.lado, limite(-vira * 1.5, -0.45, 0.45), 45, 7, d) + sin(this.fase) * 0.07 * anda) * (this.pano ? 1 : 0.15));
    this.corpo.rotation.set(0, 0, -vira); this.corpo.position.set(0, 0, 0);

    if (s.bloqueia && !s.acao) this._bloqueia(t, s.baque || 0); else if (g > 0.01 && !s.acao) this._guarda(g, t); else if (this.duas && !s.acao) { j.maoD.rotation.x = -0.75; j.antebracoD.rotation.x = -0.55 - corre * 0.5; j.bracoD.rotation.z = -0.24; }
    if (s.noAr) { const cai = limite((s.sobe ?? 0) * 0.14, -1, 1); this._dobrar('D', 0.13, alto - 0.36 - cai * 0.04, alto, 0.35); this._dobrar('E', -0.12, alto - 0.42 - cai * 0.05, alto, 0.6); j.bracoD.rotation.set(-0.3 - max(0, cai) * 0.7, 0, -1.05 + cai * 0.35); j.bracoE.rotation.set(-0.3 - max(0, cai) * 0.7, 0, 1.05 - cai * 0.35); j.antebracoD.rotation.x = j.antebracoE.rotation.x = -0.6; j.tronco.rotation.x += 0.12 - cai * 0.12; j.cabeca.rotation.x -= 0.1 - cai * 0.1; }
    // ---- gestos de quem espera, de quem conversa e dancinhas
    const livre = anda < 0.05 && !s.acao && !s.noAr && !s.rola && !s.morto && !s.monta && !s.nada && !(s.barco && s.barco.modo !== 'pe') && !(s.alto && s.alto.modo !== 'poleiro');
    if (!livre || s.emote || s.falando || g > 0.5) { this.ocio = null; this.espera = max(this.espera, 4); }
    else if (this.ocio) { this.ocio.t += dt / (GOLPES[this.ocio.nome].dura || 3); if (this.ocio.t >= 1) { this.ocio = null; this.espera = 7 + Math.random() * 10; } else aplicarGolpe(this, this.ocio.nome, this.ocio.t, false, 0.12); }
    else if ((this.espera -= dt) < 0) this.ocio = { nome: GESTOS[Math.floor(Math.random() * GESTOS.length)], t: 0 };
    if (s.falando && livre) this._gesticular(t);
    if (s.monta) this._montado(s.monta, t); else if (s.barco) this._embarcado(s.barco, t); else if (s.alto && !s.acao) this._noAlto(s.alto, t); else if (s.emote && anda < 0.1) this._emote(s.emote);
    let golpe = null; this._ferramenta(s.acao && GOLPES[s.acao.anim]?.ferr || null);
    if (s.acao) {
      golpe = aplicarGolpe(this, s.acao.anim, min(1, s.acao.t), GOLPES[s.acao.anim]?.ferr ? GOLPES[s.acao.anim].duas : this.duas);
      if (golpe?.pernas) { // pe no chao durante o golpe, a nao ser quando ele salta
        const ch = (l) => { const a = j[`coxa${l}`].rotation.x, b = j[`canela${l}`].rotation.x, livreDoChao = abs(a) > 1.2; j[`pe${l}`].rotation.x += (limite(-a - b, -0.85, 0.75) * (livreDoChao ? 0.3 : 1) - j[`pe${l}`].rotation.x) * golpe.w; return COXA * cos(a) + CANELA * cos(a + b) + SOLA; };
        const apoio = max(ch('D'), ch('E')); j.quadril.position.y += (apoio - j.quadril.position.y) * golpe.w;
      }
      if (golpe) this.corpo.position.y += golpe.pernas ? max(0, golpe.salto) : golpe.salto;
    }
    { const tx = limite(mola(M.trancoX, 0, 150, 13, d), -0.5, 0.5), tz = limite(mola(M.trancoZ, 0, 150, 13, d), -0.4, 0.4); if (abs(tx) + abs(tz) > 0.002) { j.tronco.rotation.x += tx; j.tronco.rotation.z += tz; j.cabeca.rotation.x += tx * 0.7; j.cabeca.rotation.z += tz * 0.8; j.quadril.rotation.x += tx * 0.25; this.corpo.position.z += tx * 0.1; } }
    if (s.rola) { const r = s.rola, a = r * r * (3 - 2 * r) * PI * 2, enrola = min(1, r * 5, (1 - r) * 4), eixo = 0.56 * this.base.y; this.corpo.rotation.x = a; this.corpo.position.set(0, eixo * (1 - cos(a)) - 0.13 * enrola + 0.2 * sin(r * PI), -eixo * sin(a)); for (const l of ['D', 'E']) { j[`coxa${l}`].rotation.x += (-1.95 - j[`coxa${l}`].rotation.x) * enrola; j[`canela${l}`].rotation.x += (2.1 - j[`canela${l}`].rotation.x) * enrola; j[`braco${l}`].rotation.x += (-1.1 - j[`braco${l}`].rotation.x) * enrola; j[`antebraco${l}`].rotation.x += (-1.5 - j[`antebraco${l}`].rotation.x) * enrola; } j.tronco.rotation.x += 0.75 * enrola; j.cabeca.rotation.x += 0.5 * enrola; }
    this._nadando(s.nada && !s.morto ? s.nada : null, dt);
    // ---- amassa ao cair no chao, estica ao pular
    if (this.noArAntes && !s.noAr) M.amassa[1] -= 2.6; else if (!this.noArAntes && s.noAr) M.amassa[1] += 1.6; this.noArAntes = !!s.noAr;
    { const G = s.acao && GOLPES[s.acao.anim], n = G ? G.bate.filter((b) => s.acao.t >= b).length : 0; if (G && !G.ferr && G.avanca && n > (this.bateu || 0)) M.amassa[1] -= G.impacto ? 2.6 : 1.1; this.bateu = n; }
    const am = limite(mola(M.amassa, 0, 260, 17, d), -0.2, 0.16); this.corpo.scale.set(this.base.x * (1 - am * 0.55), this.base.y * (1 + am), this.base.z * (1 - am * 0.55));
    // ---- troca de pose sem tranco
    const modo = s.morto ? 'm' : s.rola ? 'r' : s.acao ? `a${s.acao.anim}` : s.noAr ? 'p' : s.bloqueia ? 'b' : s.monta ? 'mt' : s.nada ? 'nd' : s.barco ? `bc${s.barco.modo}` : s.alto ? `al${s.alto.modo}` : s.emote && anda < 0.1 ? `e${s.emote}` : s.falando ? 'f' : 'n', volta = s.acao && s.acao.t < (this.tAntes || 0) - 0.2; this.tAntes = s.acao?.t || 0;
    if (novo) this.modo = modo; else if (modo !== this.modo || volta) { this.modo = modo; this.de.set(this.pose); this.mistura = 0; this.dura = s.acao ? 0.09 : s.rola ? 0.06 : s.bloqueia ? 0.08 : s.noAr ? 0.12 : 0.2; }
    if (s.morto) this._cair(dt); else if (this.queda) { this.queda = 0; this.mistura = 1; }
    this._misturar(dt); this._rosto(dt, s);
  }
  _misturar(dt) {
    const P = this.pose, D = this.de, j = this.j, q = j.quadril.position, c = this.corpo.position; let w = 1; if (this.mistura < 1) { this.mistura = Math.min(1, this.mistura + dt / this.dura); w = this.mistura; w = w * w * (3 - 2 * w); }
    let n = 0; for (const k of DOBRAS) { const r = j[k].rotation; if (w < 1) r.set(D[n] + (r.x - D[n]) * w, D[n + 1] + (r.y - D[n + 1]) * w, D[n + 2] + (r.z - D[n + 2]) * w); P[n] = r.x; P[n + 1] = r.y; P[n + 2] = r.z; n += 3; }
    if (w < 1) { q.x = D[n] + (q.x - D[n]) * w; q.y = D[n + 1] + (q.y - D[n + 1]) * w; q.z = D[n + 2] + (q.z - D[n + 2]) * w; c.y = D[n + 3] + (c.y - D[n + 3]) * w; c.z = D[n + 4] + (c.z - D[n + 4]) * w; }
    P[n] = q.x; P[n + 1] = q.y; P[n + 2] = q.z; P[n + 3] = c.y; P[n + 4] = c.z;
  }
  /** Olhos piscam sozinhos; a boca abre com o volume da voz. */
  _rosto(dt, s) {
    this.pisca -= dt; if (this.pisca < -0.15) this.pisca = Math.random() < 0.18 ? 0.12 : 1.6 + Math.random() * 4.2; const f = s.morto ? 1 : this.pisca < 0 ? 1 - Math.abs(this.pisca + 0.075) / 0.075 : 0; this.j.olhos.scale.y = 1 - 0.9 * f;
    if (!this.bocas) return; this.abre += (Math.min(1, s.fala || 0) - this.abre) * Math.min(1, dt * 24); const aberta = this.abre > 0.1; for (const m of this.bocas[0]) m.visible = !aberta; for (const m of this.bocas[1]) m.visible = aberta; this.j.boca.scale.set(1 - this.abre * 0.18, aberta ? 0.45 + this.abre * 0.85 : 1, 1);
  }
  /** Pose de quem espera o proximo golpe, diferente para cada tipo de arma. */
  _guarda(g, t) {
    const j = this.j, r = Math.sin(t * 2.6) * 0.03, P = (k, x, y, z) => { const q = j[k].rotation; q.set(q.x + (x - q.x) * g, q.y + (y - q.y) * g, q.z + (z - q.z) * g); }, a = ARMAS[this.arma] || {};
    P('tronco', 0.13 + r, -0.32, 0); P('cabeca', -0.08 - r, 0.3 + this.m.olhaY[0] * 0.7, 0);
    if (this.arma === 'arco') { P('bracoE', -0.95 + r, 0, 0.3); P('antebracoE', -0.35, 0, 0); P('bracoD', -0.55, 0, -0.15); P('antebracoD', -1.3, 0, 0.3); }
    else if (this.duas) { P('bracoD', -0.75 + r, 0, 0.1); P('antebracoD', -0.95, 0, 0); P('maoD', -0.1, 0, 0); P('bracoE', -0.95 + r, 0, -0.35); P('antebracoE', -0.85, 0, 0); }
    else if (a.projetil) { P('bracoD', -0.7 + r, 0, -0.2); P('antebracoD', -0.8, 0, 0); P('bracoE', -0.9 - r, 0, 0.35); P('antebracoE', -0.9, 0, 0); }
    else { P('bracoD', -0.45 + r, 0, -0.35); P('antebracoD', -1.25, 0, 0); P('maoD', 0.35, 0, 0); P('bracoE', -0.75 - r, 0, 0.2); P('antebracoE', -1.45, 0, -0.35); }
  }
  /** Guarda alta: o escudo na frente do peito ou, sem ele, a arma atravessada. `baque` afunda o corpo quando o golpe bate. */
  _bloqueia(t, baque) {
    const j = this.j, r = Math.sin(t * 3) * 0.02 + baque * 0.16, P = (k, x, y, z) => j[k].rotation.set(x, y, z), esc = this.mao2 === 'escudo' || this.mao2 === 'escudo_torre';
    P('tronco', 0.2 + r, esc ? -0.5 : -0.12, 0); P('cabeca', -0.02 - r, esc ? 0.46 : 0.1, 0); j.quadril.position.y -= 0.03 + baque * 0.03;
    if (esc) { P('bracoE', -1.25 + r, 0, -0.35); P('antebracoE', -0.95, 0, -0.5); P('maoE', 1.58, 1.33, 0.54); P('bracoD', -0.35, 0, -0.4); P('antebracoD', -1.3, 0, 0); P('maoD', 0.3, 0, 0); }
    else { P('bracoD', -1.15 + r, 0, 0.45); P('antebracoD', -1.05, 0, 0.35); P('maoD', 0, 0, 1.1); P('bracoE', -1.1 + r, 0, -0.3); P('antebracoE', -1.25, 0, -0.45); }
  }
  /** Maos que conversam: um gesto se dissolve no outro. */
  _gesticular(t) {
    const j = this.j, { sin } = Math, a = macio(-0.1, 0.8, sin(t * 0.9 + this.pisca * 0)), b = macio(0.1, 0.9, sin(t * 0.67 + 2.1)), n = sin(t * 3.1) * 0.12;
    const m = (k, x, y, z, w) => { const r = j[k].rotation; r.set(r.x + (x - r.x) * w, r.y + (y - r.y) * w, r.z + (z - r.z) * w); };
    m('bracoD', -0.62 + n, 0, -0.32, a); m('antebracoD', -1.35 + n * 2, 0, -0.25 + n, a); m('maoD', -0.3 - n, 0, 0, a); m('bracoE', -0.55 - n, 0, 0.36, b); m('antebracoE', -1.25 - n * 2, 0, 0.3, b); m('maoE', -0.3 + n, 0, 0, b);
    j.cabeca.rotation.x += sin(t * 2.7) * 0.05 + sin(t * 1.3) * 0.03; j.cabeca.rotation.z += sin(t * 1.1) * 0.05; j.tronco.rotation.y += (b - a) * 0.09; j.tronco.rotation.x += 0.03;
  }
  _cair(dt) {
    const j = this.j; this.queda = Math.min(1, (this.queda || 0) + dt * 1.75); const q = this.queda, joelho = macio(0, 0.42, q), tomba = macio(0.26, 0.8, q), quica = q > 0.8 ? Math.sin(((q - 0.8) / 0.2) * Math.PI) * 0.05 : 0;
    for (const l of ['D', 'E']) { const e = l === 'D' ? -1 : 1; j[`coxa${l}`].rotation.set(-0.95 * joelho * (1 - tomba * 0.75), 0, e * 0.16 * tomba); j[`canela${l}`].rotation.x = 1.75 * joelho * (1 - tomba * 0.7); j[`pe${l}`].rotation.x = 0.35 * tomba; j[`braco${l}`].rotation.set(-0.5 * joelho * (1 - tomba), 0, e * (0.2 + 1.0 * tomba)); j[`antebraco${l}`].rotation.x = -0.6 + 0.35 * tomba; }
    j.quadril.position.y = QUADRIL - 0.17 * joelho * (1 - tomba); j.tronco.rotation.set(0.35 * joelho * (1 - tomba), 0.1 * tomba, 0); j.cabeca.rotation.set(0.3 * joelho * (1 - tomba) - 0.12 * tomba, 0.35 * tomba, 0); this.corpo.rotation.x = (-Math.PI / 2) * tomba * tomba; this.corpo.rotation.z = 0; this.corpo.position.y = 0.15 * tomba + quica;
  }
  /** Sentado na montaria: pernas abertas, mao esquerda na redea e o corpo que acompanha o galope. */
  /** Na agua: parado, boia em pe mexendo os bracos; andando, deita e da bracada. n: { k: 0 a 1, forte } */
  _nadando(n, dt) {
    const j = this.j, { sin, cos, max } = Math, w = (this.molhado = (this.molhado || 0) + ((n ? 1 : 0) - (this.molhado || 0)) * (1 - Math.exp(-dt * 7))); if (!n && w < 0.02) { this.molhado = 0; return; }
    const k = (this.deitado = (this.deitado || 0) + ((n ? n.k : 0) - (this.deitado || 0)) * (1 - Math.exp(-dt * 5))); this.braca = ((this.braca || 0) + dt * (2.2 + k * (n?.forte ? 9.5 : 5.2))) % 6.2832; const f = this.braca, P = (q, x, y, z) => { const r = j[q].rotation; r.x += (x - r.x) * w; r.y += (y - r.y) * w; r.z += (z - r.z) * w; }, m = (a, b) => a + (b - a) * k;
    this.corpo.rotation.x = m(0.18 + sin(f) * 0.05, 1.36) * w; this.corpo.position.y += m(-0.86 + sin(f * 2) * 0.035, -0.02 + sin(f * 2) * 0.03) * w; this.corpo.position.z += m(0, -0.62) * w; this.corpo.rotation.z += sin(f) * 0.16 * k * w; j.quadril.position.set(j.quadril.position.x * (1 - w), j.quadril.position.y + (QUADRIL - j.quadril.position.y) * w, 0); j.quadril.rotation.set(0, 0, 0);
    for (const [l, d] of [['D', 0], ['E', Math.PI]]) { // o braco sai da agua pelas costas, entra na frente e puxa por baixo
      const a = f + d, g = l === 'D' ? -1 : 1, volta = Math.atan2(sin(a), cos(a)), pe = f * 2.6 + d;
      P(`braco${l}`, m(-0.7 + sin(f * 2 + d) * 0.12, volta), 0, g * m(0.75 + sin(f * 2) * 0.28, 0.12 + max(0, sin(a)) * 0.4)); P(`antebraco${l}`, m(-0.55, -0.12 - max(0, sin(a)) * 1.05), 0, g * m(-0.35, 0));
      P(`coxa${l}`, m(-0.35 + sin(f * 1.4 + d) * 0.4, sin(pe) * 0.3), 0, g * m(0.16, 0.05)); P(`canela${l}`, m(0.6 + cos(f * 1.4 + d) * 0.35, 0.22 + max(0, -sin(pe)) * 0.35), 0, 0); P(`pe${l}`, m(0.35, 0.95), 0, 0);
    }
    P('tronco', m(0.05, 0.06), sin(f) * 0.34 * k, 0); P('cabeca', m(-0.12, -0.95), sin(f) * -0.3 * k + this.m.olhaY[0] * 0.5 * (1 - k), sin(f) * 0.22 * k); if (this.pano) j.costas.rotation.set(m(0.5, 0.12) * w, 0, 0);
  }
  /** No gancho, no poleiro, caindo, de asas abertas, na parede ou no mergulho. a: { modo, giro, vy, anda, k, forte, t } */
  _noAlto(a, t) {
    const j = this.j, { sin, cos, max, min } = Math; if (a.modo === 'poleiro') return; const B = (x, y, z, ax = 0, az = 0) => { for (const [l, d] of [['D', -1], ['E', 1]]) { j[`braco${l}`].rotation.set(x, y * d, z * d); j[`antebraco${l}`].rotation.set(ax, 0, az * d); } }, P = (l, x, k, z = 0) => { j[`coxa${l}`].rotation.set(x, 0, l === 'D' ? -z : z); j[`canela${l}`].rotation.x = k; j[`pe${l}`].rotation.x = 0.5; };
    j.quadril.rotation.set(0, 0, 0); j.quadril.position.set(0, QUADRIL, 0); j.tronco.rotation.set(0, 0, 0); if (this.pano) j.costas.rotation.x = 0.5 + sin(t * 9) * 0.12;
    if (a.modo === 'plana') { // deitado no vento, bracos abertos segurando as asas, pernas para tras
      const g = limite(a.giro, -2.6, 2.6), sobe = limite(a.vy * 0.045, -0.3, 0.3), on = sin(t * 2.1) * 0.04; this.corpo.rotation.set(1.12 - sobe * 1.4 + (a.forte ? 0.28 : 0), 0, -g * 0.24); this.corpo.position.y = 0.42; B(-0.12 + on, 0, 1.42 + on - Math.abs(g) * 0.05, -0.12, 0.1); P('D', 0.1 + sin(t * 2.6) * 0.09, 0.3 + sin(t * 2.6) * 0.12, 0.08); P('E', 0.14 - sin(t * 2.6) * 0.09, 0.42 - sin(t * 2.6) * 0.12, 0.08); j.cabeca.rotation.set(-0.72 + sobe, -g * 0.12, g * 0.1); return;
    }
    if (a.modo === 'puxa') { // um braco no cabo, o corpo vai atras dele
      const v = a.sem ? 0 : 1; this.corpo.rotation.x = 0.35 * v; j.bracoD.rotation.set(-2.75, 0, -0.1); j.antebracoD.rotation.x = -0.12; j.bracoE.rotation.set(-1.9 + a.k * 1.1, 0, 0.5); j.antebracoE.rotation.x = -0.7; P('D', -0.5 + a.k * 0.4, 1.15 - a.k * 0.5); P('E', 0.2, 0.85, 0.05); j.cabeca.rotation.set(-0.5, 0, 0); return;
    }
    if (a.modo === 'escala') { // mao e pe trocados, sempre tres apoios
      const f = t * (a.forte ? 13 : 6.5) * (a.anda > 0.1 ? 1 : 0), s = a.anda > 0.1 ? sin(f) : 0.35; this.corpo.position.z = 0.02; this.corpo.rotation.x = 0.1; for (const [l, q] of [['D', s], ['E', -s]]) { j[`braco${l}`].rotation.set(-2.35 + q * 0.5, 0, l === 'D' ? -0.28 : 0.28); j[`antebraco${l}`].rotation.set(-0.55 - q * 0.45, 0, 0); P(l, -0.75 + q * 0.5, 1.15 - q * 0.45, 0.34); } j.tronco.rotation.set(0.08, 0, s * 0.07); j.cabeca.rotation.set(-0.35, 0, 0); return;
    }
    if (a.modo === 'mergulho') { const k = min(1, a.t / 0.2); if (k < 1) { this.corpo.rotation.x = -k * 6.283; this.corpo.position.y = 0.55 * sin(k * Math.PI); B(-1.2, 0, 0.3, -1.4); P('D', -1.6, 1.9); P('E', -1.6, 1.9); return; } this.corpo.rotation.x = 0.55; B(-2.9, 0, 0.22, -0.25); P('D', 0.35, 0.25, 0.05); P('E', -0.7, 1.35, 0.05); j.cabeca.rotation.x = 0.1; return; }
    const c = limite(-a.vy / 16, -0.5, 1), z = sin(t * 11) * 0.12 * max(0, c); this.corpo.rotation.x = 0.1 + c * 0.12; B(-0.35 - c * 0.5, 0, 1.15 + c * 0.6 + z, -0.35); P('D', -0.55 + c * 0.35 + z, 0.95 - c * 0.3, 0.1); P('E', 0.12 - z, 0.75, 0.1); j.cabeca.rotation.set(0.12 + c * 0.2, 0, 0);
  }
  /** Dentro do barco. b: { modo: 'rema' | 'senta' | 'leme' | 'pe', p: passada do remo, lado, giro } */
  _embarcado(b, t) {
    const j = this.j, { sin, cos, max } = Math; if (b.modo === 'pe') return; const on = sin(t * 1.4) * 0.025;
    if (b.modo === 'leme') { const g = Math.max(-1, Math.min(1, b.giro || 0)); j.tronco.rotation.set(0.12 + on, g * 0.12, g * 0.08); for (const [l, d] of [['D', -1], ['E', 1]]) { j[`braco${l}`].rotation.set(-1.12 - d * g * 0.34, 0, d * 0.16); j[`antebraco${l}`].rotation.set(-0.42 + d * g * 0.2, 0, -d * 0.3); } j.maoD.rotation.x = j.maoE.rotation.x = 0; j.cabeca.rotation.x = -0.08; return; }
    j.quadril.position.set(0, 0.27, -0.05); j.quadril.rotation.set(0, 0, 0); for (const [l, d] of [['D', -1], ['E', 1]]) { j[`coxa${l}`].rotation.set(-1.32, 0, d * 0.2); j[`canela${l}`].rotation.set(0.72, 0, 0); j[`pe${l}`].rotation.set(0.35, 0, 0); }
    if (b.modo === 'rema') { const p = b.p || 0, L = b.lado || 1, vai = sin(p); j.tronco.rotation.set(0.12 + vai * 0.16, L * cos(p) * 0.2, -L * 0.1); j.cabeca.rotation.x = -0.12 - vai * 0.12; j.bracoD.rotation.set(-1.0 + vai * 0.42 - max(0, L) * 0.35, 0, L * 0.34 - 0.05); j.bracoE.rotation.set(-1.0 + vai * 0.42 - max(0, -L) * 0.35, 0, L * 0.34 + 0.05); j.antebracoD.rotation.set(-0.75, 0, 0.25); j.antebracoE.rotation.set(-0.75, 0, -0.25); return; }
    j.tronco.rotation.set(0.05 + on, 0, 0); j.bracoE.rotation.set(-0.7, 0, 0.12); j.antebracoE.rotation.set(-0.5, 0, -0.3); j.bracoD.rotation.set(0.35, 0, -0.42); j.antebracoD.rotation.set(-0.35, 0, 0);
  }
  _montado(m, t) {
    const j = this.j, c = m.corre, on = Math.sin(t * (4 + c * 9)) * 0.04 * c; j.quadril.position.set(0, QUADRIL, 0); j.quadril.rotation.set(0, 0, 0);
    for (const [l, q] of [['D', -1], ['E', 1]]) { j[`coxa${l}`].rotation.set(-0.98 - c * 0.12, 0, q * m.abre); j[`canela${l}`].rotation.set(0.95 + c * 0.25 + on, 0, -q * m.abre * 0.45); j[`pe${l}`].rotation.set(0.05 - c * 0.1, 0, 0); }
    j.tronco.rotation.set(0.06 + c * 0.26 + on + (m.ar ? 0.14 : 0), 0, 0); j.cabeca.rotation.x = -0.05 - c * 0.2 - on; j.cabeca.rotation.y = this.m.olhaY[0] * 0.8;
    j.bracoE.rotation.set(-0.62 - c * 0.15 + on * 2, 0, -0.06); j.antebracoE.rotation.set(-0.72 + on * 2, 0, -0.32); if (this.arma) { j.bracoD.rotation.set(0.16 + c * 0.16 + on, 0, -0.34); j.antebracoD.rotation.set(-0.45, 0, 0); } else { j.bracoD.rotation.set(-0.62 - c * 0.15 + on * 2, 0, 0.06); j.antebracoD.rotation.set(-0.72 + on * 2, 0, 0.32); }
  }
  _emote(e) {
    const max0 = (x) => Math.max(0, x);
    const j = this.j, t = this.t, { sin, cos, abs } = Math;
    if (e === 'acenar') { const n = sin(t * 8.5), L = this.arma && this.arma !== 'arco' ? 'E' : 'D', q = L === 'D' ? 1 : -1; j[`braco${L}`].rotation.set(-0.15, 0, q * (-2.45 + n * 0.08)); j[`antebraco${L}`].rotation.set(0, 0, q * (n * 0.5 - 0.1)); if (j[`mao${L}`]) j[`mao${L}`].rotation.z = q * sin(t * 8.5 - 0.6) * 0.3; j.tronco.rotation.z += q * 0.07; j.cabeca.rotation.z -= q * 0.12; j.quadril.position.y -= 0.008 * (1 + n); }
    if (e === 'dancar') {
      const k = t * 6, b = abs(sin(k / 2)); this._dobrar('D', 0.02 + sin(k / 2) * 0.05, SOLA + Math.max(0, sin(k / 2)) * 0.09, QUADRIL - 0.03 - b * 0.05, 0.1); this._dobrar('E', 0.02 - sin(k / 2) * 0.05, SOLA + Math.max(0, -sin(k / 2)) * 0.09, QUADRIL - 0.03 - b * 0.05, 0.1);
      j.quadril.position.set(sin(k / 2) * 0.05, QUADRIL - 0.03 - b * 0.05, 0); j.quadril.rotation.set(0, sin(k / 4) * 0.45, sin(k / 2) * 0.13); j.tronco.rotation.set(0.05, -sin(k / 4) * 0.3, -sin(k / 2) * 0.2); j.cabeca.rotation.set(sin(k) * 0.07, 0, sin(k / 2) * 0.16);
      j.bracoD.rotation.set(-1.5 + sin(k / 2) * 0.75, 0, -0.55); j.bracoE.rotation.set(-1.5 - sin(k / 2) * 0.75, 0, 0.55); j.antebracoD.rotation.x = -1.2 + cos(k / 2) * 0.4; j.antebracoE.rotation.x = -1.2 - cos(k / 2) * 0.4;
    }
    if (e === 'sentar') { this.corpo.position.y = -0.4; j.quadril.position.y = QUADRIL; j.coxaD.rotation.set(-1.5, 0.28, 0); j.coxaE.rotation.set(-1.5, -0.28, 0); j.canelaD.rotation.x = 0.5; j.canelaE.rotation.x = 0.62; j.peD.rotation.x = 0.35; j.peE.rotation.x = 0.3; j.tronco.rotation.x = -0.12 + sin(t * 1.9) * 0.015; j.bracoD.rotation.set(0.42, 0, -0.3); j.bracoE.rotation.set(0.42, 0, 0.3); j.antebracoD.rotation.x = j.antebracoE.rotation.x = -0.12; }
    // quem precisa de ajuda: sentado segurando a perna, encolhido de medo ou embrulhado sem mexer os bracos
    if (e === 'ferido') { const n = sin(t * 2.2); this._emote('sentar'); j.coxaD.rotation.set(-1.75, 0.2, 0); j.canelaD.rotation.x = 1.35; j.tronco.rotation.set(0.24 + n * 0.02, 0.1, 0); j.bracoD.rotation.set(-1.0, 0, -0.1); j.antebracoD.rotation.x = -0.5; const pede = max0(sin(t * 0.9) - 0.2); j.bracoE.rotation.set(0.35 - pede * 2.7, 0, 0.3 + pede * 0.3); j.antebracoE.rotation.x = -0.3 - pede * 0.4 * (1 + sin(t * 9)); j.cabeca.rotation.x += -0.16; j.cabeca.rotation.z = n * 0.06; }
    if (e === 'medo') { const n = sin(t * 26) * 0.018; j.quadril.position.y = QUADRIL - 0.13; this._dobrar('D', 0.07, SOLA, QUADRIL - 0.13, 0); this._dobrar('E', -0.07, SOLA, QUADRIL - 0.13, 0); j.tronco.rotation.set(0.38, n, n * 2); j.bracoD.rotation.set(-2.35 + n, 0, 0.35); j.bracoE.rotation.set(-2.35 - n, 0, -0.35); j.antebracoD.rotation.x = j.antebracoE.rotation.x = -1.6; j.cabeca.rotation.set(0.1, sin(t * 1.7) * 0.5, n * 2); }
    if (e === 'embrulhado') { const n = sin(t * 3.4), s = sin(t * 7) * max0(n) * 0.1; j.bracoD.rotation.set(0.1, 0, 0.12); j.bracoE.rotation.set(0.1, 0, -0.12); this.corpo.rotation.z += s; j.cabeca.rotation.set(-0.1, sin(t * 1.3) * 0.45, s * 1.4); }
    if (e === 'comemorar') { const s = abs(sin(t * 6)), a = 1 - s; this.corpo.position.y = s * 0.3; const h = QUADRIL - 0.09 * a * a; j.quadril.position.y = h; for (const l of ['D', 'E']) this._dobrar(l, l === 'D' ? 0.03 : -0.03, s > 0.25 ? h - 0.41 : SOLA, h, s > 0.25 ? 0.5 : 0); j.bracoD.rotation.set(-2.6 + s * 0.2, 0, -0.85); j.bracoE.rotation.set(-2.6 + s * 0.2, 0, 0.85); j.antebracoD.rotation.x = j.antebracoE.rotation.x = -0.5 * a; j.cabeca.rotation.x = -0.18; }
  }
  /** Base e ponta da lamina em coordenadas do mundo, para o rastro. */
  /** As duas pontas da arma, qualquer que seja ela: de onde saem as faiscas do elemento. */
  pontos(a, b) { const m = this.cabo; if (!m || !m.visible) return false; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const q = g.boundingBox; m.updateWorldMatrix(true, false); a.set(0, q.min.y * 0.6, 0).applyMatrix4(m.matrixWorld); b.set(0, q.max.y, 0).applyMatrix4(m.matrixWorld); return true; }
  /** Empurrao de quem apanhou: o tronco cede e volta. `frente` e `lado` sao em relacao ao corpo. */
  levar(frente, lado) { this.m.trancoX[1] += limite(frente, -1, 1) * 5.5; this.m.trancoZ[1] += limite(lado, -1, 1) * 4.5; this.m.amassa[1] -= 1.4; }
  lamina(a, b) {
    if (!this.malhaArma) return false;
    this.malhaArma.updateWorldMatrix(true, false);
    a.set(0, this.ponta * 0.3, 0).applyMatrix4(this.malhaArma.matrixWorld); b.set(0, this.ponta, 0).applyMatrix4(this.malhaArma.matrixWorld);
    return true;
  }
}
