// Personagem modular: junta corpo, rosto, cabelo, roupas e arma, e anima tudo por codigo.
import * as THREE from 'three';
import { APARENCIA, ARMAS, PALETA, RARIDADES } from './dados.js';
import { geometrias, matFosco, matLuz, temPeca } from './modelos.js';

const escurecer = (hex, f) => `#${new THREE.Color(hex).multiplyScalar(f).getHexString()}`;
const LONGOS = new Set(['longo', 'rabo', 'trancas', 'medio', 'ondulado']);
const misturar = (a, b, t) => `#${new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()}`;

export function aparenciaPadrao(cores = ['#3d5fa8', '#7a4a2c', '#d8c49a']) {
  return { pele: PALETA.pele[2], cabelo: 'curto', corCabelo: PALETA.cabelo[1], olhos: 'redondos', corOlhos: PALETA.olhos[0], sobrancelha: 'normal', boca: 'sorriso', nariz: 'botao', barba: 'nenhum', corBarba: null, corSobrancelha: null, rosto: 'nenhum', extras: [], estampa: 'nenhuma', corEstampa: ['#1f2027', '#c8452f'], altura: 1, largura: 1, cabeca: 1, cores: { peito: [...cores], pernas: ['#4b4f5a', cores[1], cores[2]], pes: [cores[1], cores[1], cores[2]], cabeca: [...cores], costas: [cores[0], cores[1], cores[2]], mao2: [...cores] }, visual: {} };
}
export function aparenciaAleatoria(rng = Math.random) {
  const s = (l) => l[Math.floor(rng() * l.length)], r = PALETA.roupa;
  const a = aparenciaPadrao([s(r), s(r), s(r)]);
  Object.assign(a, { pele: s(PALETA.pele), corCabelo: s(PALETA.cabelo.slice(0, 9)), corOlhos: s(PALETA.olhos), cabelo: s(Object.keys(APARENCIA.cabelo)), nariz: s(Object.keys(APARENCIA.nariz)), olhos: s(['redondos', 'grandes', 'puxados', 'serios']), sobrancelha: s(['normal', 'grossa', 'brava', 'fina']), boca: s(['sorriso', 'neutra', 'lado']), barba: rng() < 0.45 ? s(Object.keys(APARENCIA.barba).slice(1)) : 'nenhum', rosto: rng() < 0.25 ? s(['oculos_redondo', 'oculos_quadrado', 'cicatriz']) : 'nenhum', altura: 0.9 + rng() * 0.25, largura: 0.9 + rng() * 0.3 });
  a.cores.pernas = [s(r), s(r), s(r)];
  return a;
}
/** O que aparece em cada espaco: o equipamento, ou o visual escolhido no guarda-roupa. */
export function visualDe(heroi) {
  const v = {};
  for (const s of ['arma', 'mao2', 'cabeca', 'peito', 'pernas', 'pes', 'costas']) {
    const item = heroi.equip[s], escolha = heroi.aparencia.visual?.[s];
    v[s] = s === 'arma' || s === 'mao2' || !escolha ? item?.base || null : escolha === 'nada' ? null : escolha;
    if (item && (s === 'arma' || s === 'mao2')) v[`${s}Raridade`] = item.raridade;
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
};
const ESTAMPA_EM = new Set(['camiseta', 'moletom', 'polo', 'regata']);
const PROPRIO = new Set(['ent', 'yeti', 'golem']);   // corpo feito de pecas so deles

const JUNTAS = { tronco: ['quadril', 0, 0, 0], cabeca: ['tronco', 0, 0.45, 0], costas: ['tronco', 0, 0, 0], bracoD: ['tronco', -0.23, 0.37, 0], bracoE: ['tronco', 0.23, 0.37, 0], antebracoD: ['bracoD', 0, -0.19, 0], antebracoE: ['bracoE', 0, -0.19, 0], maoD: ['antebracoD', 0, -0.2, 0.01], maoE: ['antebracoE', 0, -0.2, 0.01], coxaD: ['quadril', -0.11, 0, 0], coxaE: ['quadril', 0.11, 0, 0], canelaD: ['coxaD', 0, -0.26, 0], canelaE: ['coxaE', 0, -0.26, 0] };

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
    this.vel = 0; this.escalaBase = 1;
  }
  _por(junta, lista, espelho = false) {
    const { fosco, luz } = geometrias(lista);
    for (const [geo, mat] of [[fosco, matFosco], [luz, matLuz]]) if (geo) {
      const m = new THREE.Mesh(geo, mat);
      if (espelho) m.scale.x = -1;
      m.castShadow = mat === matFosco;
      this.j[junta].add(m); this.malhas.push(m);
    }
  }
  limpar() { for (const m of this.malhas) { m.removeFromParent(); m.geometry.dispose(); } this.malhas = []; }

  montar(ap, visual = {}, especie = null, coresEspecie = null) {
    this.limpar();
    const E = ESPECIES[especie], proprio = PROPRIO.has(especie);
    if (E) { ap = { ...aparenciaPadrao(), ...E.ap, cores: { ...aparenciaPadrao().cores, ...E.ap.cores } }; visual = { ...E.v, ...visual }; }
    this.arma = visual.arma;
    if (proprio) {
      ap = {};
      for (const parte of ['tronco', 'cabeca']) this._por(parte, [{ peca: `${especie}_${parte}`, cores: coresEspecie }]);
      for (const parte of ['braco', 'antebraco', 'coxa', 'canela']) for (const l of ['D', 'E']) this._por(parte + l, [{ peca: `${especie}_${parte}`, cores: coresEspecie }], l === 'D');
      this.corpo.scale.setScalar(1);
      return this;
    }
    const pele = { pele: ap.pele, pele2: escurecer(ap.pele, 0.78), cabelo: ap.corCabelo, olho: ap.corOlhos, boca: misturar(escurecer(ap.pele, 0.62), '#8c2f2b', 0.35), brilho: ap.brilho || '#7fe0ff', osso: ap.pele, sombra: misturar(ap.pele, ap.corBarba || ap.corCabelo, 0.42), estampa: ap.corEstampa?.[0], estampa2: ap.corEstampa?.[1] };
    const cor = (slot) => { const [roupa1, roupa2, roupa3] = ap.cores?.[slot] || ap.cores?.peito || []; return { ...pele, roupa1, roupa2, roupa3 }; };
    const cp = cor('peito'), P = (peca, cores = cp) => (temPeca(peca) ? [{ peca, cores }] : []);
    const v = visual, cab = v.cabeca && `cabeca_${v.cabeca}`;
    // Chapeu cobre o topo: cabelo volumoso daria para ver atravessando.
    let cabelo = ap.cabelo;
    if (['elmo', 'capuz'].includes(v.cabeca)) cabelo = LONGOS.has(cabelo) && v.cabeca === 'elmo' ? cabelo : 'nenhum';
    else if (['chapeu_mago', 'bone', 'gorro', 'chifres'].includes(v.cabeca) && !LONGOS.has(cabelo) && cabelo !== 'nenhum') cabelo = 'raspado';
    if (cabelo === 'raspado' && ap.cabelo === 'maquina') cabelo = 'maquina';
    const barba = { ...pele, cabelo: ap.corBarba || ap.corCabelo };

    const semRosto = E?.extra?.includes('cabeca_caveira'), extras = (...n) => (ap.extras || []).filter((x) => n.includes(x)).flatMap((x) => P(`extra_${x}`, pele));
    this._por('tronco', [...P(E?.tronco || 'base_tronco', pele), ...P(`peito_${v.peito}_tronco`), ...(ESTAMPA_EM.has(v.peito) ? P(`estampa_${ap.estampa}`, pele) : []), ...extras('corrente')]);
    this._por('cabeca', [...P('base_cabeca', pele), ...P(`olhos_${ap.olhos}`, pele), ...(semRosto || especie?.includes('goblin') ? [] : P(`nariz_${ap.nariz || 'botao'}`, pele)), ...P(`sobrancelha_${ap.sobrancelha}`, { ...pele, cabelo: ap.corSobrancelha || ap.corCabelo }), ...P(`boca_${ap.boca}`, pele), ...P(`cabelo_${cabelo}`, { ...pele, roupa2: ap.cores?.cabeca?.[1] || cp.roupa2 }), ...P(`barba_${ap.barba}`, barba), ...P(`rosto_${ap.rosto}`, { ...pele, roupa1: ap.cores?.peito?.[0] }), ...(cab ? P(cab, cor('cabeca')) : []), ...extras('argolas', 'brinco', 'pinta', 'sardas', ...(cab ? [] : ['oculos_testa'])), ...(E?.extra || []).flatMap((x) => P(x, pele))]);
    if (v.costas) this._por('costas', P(`costas_${v.costas}`, cor('costas')));
    for (const l of ['D', 'E']) {
      const e = l === 'E';
      this._por(`braco${l}`, [...P('base_braco', pele), ...P(`peito_${v.peito}_braco`)], !e);
      this._por(`antebraco${l}`, [...P('base_antebraco', pele), ...P(`peito_${v.peito}_antebraco`)], !e);
      if (!e && !temPeca(`peito_${v.peito}_antebraco`)) this._por('antebracoD', extras('tatuagem'));
      this._por(`coxa${l}`, [...P('base_coxa', pele), ...P(`pernas_${v.pernas}_coxa`, cor('pernas'))], !e);
      this._por(`canela${l}`, [...P('base_canela', pele), ...P(`pernas_${v.pernas}_canela`, cor('pernas')), ...P(`pes_${v.pes}`, cor('pes'))], !e);
    }
    if (E?.fino) for (const m of this.malhas) if (/braco|coxa|canela/.test(Object.keys(this.j).find((k) => this.j[k] === m.parent))) { m.scale.x *= E.fino; m.scale.z *= E.fino; }
    if (v.arma) {
      const mao = v.arma === 'arco' ? 'maoE' : 'maoD', r = RARIDADES[v.armaRaridade || 0];
      const cores = v.armaRaridade ? { ouro: r.cor, brilho: r.cor, ...(v.armaRaridade === 4 ? { metal: '#ffe6b0' } : {}) } : {};
      const antes = this.malhas.length;
      this._por(mao, P(`arma_${v.arma}`, cores));
      for (const m of this.malhas.slice(antes)) m.rotation.x = ['cajado', 'foice'].includes(v.arma) ? 0.28 : v.arma === 'arco' ? Math.PI / 2 : 1.35;
    }
    if (v.mao2) {
      const antes = this.malhas.length;
      this._por('maoE', P(`mao2_${v.mao2}`, { ...cor('mao2'), ...(v.mao2Raridade ? { ouro: RARIDADES[v.mao2Raridade].cor } : {}) }));
      for (const m of this.malhas.slice(antes)) m.position.set(0.05, 0.06, 0.1);
    }
    const alt = ap.altura || 1, larg = ap.largura || 1;
    this.corpo.scale.set(alt * larg, alt, alt * larg);
    this.j.cabeca.scale.setScalar(((ap.cabeca || 1) * 1) / Math.sqrt(larg));
    return this;
  }

  /** s: { vel (m/s), acao: {anim, t 0..1}, noAr, morto, emote, rola } */
  animar(dt, s) {
    const j = this.j, { sin, cos, PI, min, max } = Math;
    this.t += dt;
    this.vel += ((s.vel || 0) - this.vel) * min(1, dt * 12);
    const m = min(1.25, this.vel / 6), respira = sin(this.t * 1.9);
    this.fase += dt * (2 + this.vel * 1.75);
    const f = this.fase, sw = sin(f) * m;
    for (const k in j) if (k !== 'quadril') j[k].rotation.set(0, 0, 0);
    const pulo = Math.abs(cos(f)) * 0.055 * m;
    j.quadril.position.y = 0.55 + pulo + respira * 0.004;
    j.quadril.rotation.set(0, sw * 0.14, 0);
    j.tronco.rotation.set(0.13 * m + respira * 0.012, -sw * 0.24, 0);
    j.cabeca.rotation.set(-0.08 * m - respira * 0.012, sw * 0.1 + sin(this.t * 0.55) * 0.1 * (1 - min(1, m)), 0);
    j.costas.rotation.x = 0.06 + m * 0.42 + sin(this.t * 3.1) * 0.03 * (1 + m);
    j.coxaD.rotation.x = -sw * 0.95; j.coxaE.rotation.x = sw * 0.95;
    j.canelaD.rotation.x = max(0, cos(f)) * 1.1 * m; j.canelaE.rotation.x = max(0, -cos(f)) * 1.1 * m;
    j.bracoD.rotation.set(sw * 0.75 - 0.06, 0, -0.14 - respira * 0.015); j.bracoE.rotation.set(-sw * 0.75 - 0.06, 0, 0.14 + respira * 0.015);
    j.antebracoD.rotation.x = -0.35 - 0.55 * m; j.antebracoE.rotation.x = -0.35 - 0.55 * m;
    this.corpo.rotation.set(0, 0, 0); this.corpo.position.y = 0;

    if (s.noAr) { j.coxaD.rotation.x = -0.75; j.canelaD.rotation.x = 1.0; j.coxaE.rotation.x = 0.25; j.canelaE.rotation.x = 0.6; j.bracoD.rotation.z = -0.9; j.bracoE.rotation.z = 0.9; }
    if (s.emote && m < 0.1) this._emote(s.emote);
    if (s.acao) this._atacar(s.acao.anim, min(1, s.acao.t));
    if (s.rola) { this.corpo.position.y = 0.5 * sin(s.rola * PI); this.corpo.rotation.x = s.rola * PI * 2; j.coxaD.rotation.x = j.coxaE.rotation.x = -1.7; j.canelaD.rotation.x = j.canelaE.rotation.x = 1.9; j.tronco.rotation.x = 0.7; }
    if (s.morto) { this.queda = min(1, (this.queda || 0) + dt * 2.6); this.corpo.rotation.x = -PI / 2 * this.queda ** 2; this.corpo.position.y = 0.14 * this.queda; } else this.queda = 0;
  }
  _emote(e) {
    const j = this.j, t = this.t, { sin, abs } = Math;
    if (e === 'acenar') { j.bracoD.rotation.set(0, 0, -2.6); j.antebracoD.rotation.set(0, 0, sin(t * 9) * 0.5); }
    if (e === 'dancar') { j.quadril.position.y += abs(sin(t * 6)) * 0.07; j.quadril.rotation.y = sin(t * 3) * 0.6; j.tronco.rotation.z = sin(t * 6) * 0.18; j.bracoD.rotation.set(-1.4 + sin(t * 6), 0, -0.6); j.bracoE.rotation.set(-1.4 - sin(t * 6), 0, 0.6); j.coxaD.rotation.x = -abs(sin(t * 6)) * 0.6; j.canelaD.rotation.x = abs(sin(t * 6)) * 0.9; }
    if (e === 'sentar') { this.corpo.position.y = -0.4; j.coxaD.rotation.set(-1.5, 0.25, 0); j.coxaE.rotation.set(-1.5, -0.25, 0); j.canelaD.rotation.x = j.canelaE.rotation.x = 0.5; }
    if (e === 'comemorar') { const s = abs(sin(t * 7)); this.corpo.position.y = s * 0.28; j.bracoD.rotation.set(-2.9, 0, -0.35); j.bracoE.rotation.set(-2.9, 0, 0.35); }
  }
  _atacar(anim, t) {
    const j = this.j, { sin, PI } = Math;
    const armar = Math.min(1, t / 0.32), soltar = Math.max(0, Math.min(1, (t - 0.32) / 0.26)), volta = Math.max(0, (t - 0.62) / 0.38);
    const mix = (a, b, c) => (a * armar * (1 - soltar) + b * soltar) * (1 - volta) + c * volta;
    if (anim === 'corte') { j.bracoD.rotation.set(mix(-2.7, -0.35, 0), 0, mix(-0.5, 0.35, -0.14)); j.antebracoD.rotation.x = mix(-1.1, -0.15, -0.35); j.tronco.rotation.y = mix(-0.6, 0.65, 0); }
    else if (anim === 'corte2') { const x = mix(-2.9, -0.45, 0); j.bracoD.rotation.set(x, 0, 0.3); j.bracoE.rotation.set(x, 0, -0.45); j.antebracoD.rotation.x = j.antebracoE.rotation.x = mix(-0.9, -0.2, -0.35); j.tronco.rotation.x = mix(-0.25, 0.5, 0); j.tronco.rotation.y = mix(-0.35, 0.35, 0); }
    else if (anim === 'estoque') { j.bracoD.rotation.x = mix(0.7, -1.5, 0); j.antebracoD.rotation.x = mix(-1.7, 0, -0.35); j.tronco.rotation.y = mix(-0.45, 0.5, 0); }
    else if (anim === 'arco') { j.bracoE.rotation.set(-1.5 * (1 - volta), 0, 0); j.antebracoE.rotation.x = 0; j.bracoD.rotation.set(-1.35 * (1 - volta), 0, -0.25); j.antebracoD.rotation.x = -1.9 * armar * (1 - soltar) - 0.35; j.tronco.rotation.y = 0.35 * (1 - volta); }
    else if (anim === 'magia') { j.bracoD.rotation.x = mix(-2.3, -1.45, 0); j.antebracoD.rotation.x = mix(-0.5, 0, -0.35); j.bracoE.rotation.x = mix(-0.6, -1.2, 0); j.tronco.rotation.x = mix(-0.15, 0.2, 0); }
    else if (anim === 'giro') { this.corpo.rotation.y = t * PI * 2; j.bracoD.rotation.set(-0.3, 0, -1.45); j.bracoE.rotation.set(-0.3, 0, 1.45); j.antebracoD.rotation.x = j.antebracoE.rotation.x = 0; }
    else if (anim === 'grito') { const a = sin(t * PI); j.bracoD.rotation.set(-0.4 * a, 0, -2.3 * a); j.bracoE.rotation.set(-0.4 * a, 0, 2.3 * a); j.cabeca.rotation.x = -0.4 * a; j.tronco.rotation.x = -0.2 * a; }
    else if (anim === 'pisao') { const a = sin(Math.min(1, t * 1.2) * PI); j.bracoD.rotation.x = j.bracoE.rotation.x = mix(-2.9, -0.4, 0); j.tronco.rotation.x = mix(-0.3, 0.6, 0); this.corpo.position.y = a * 0.25; }
  }
}
