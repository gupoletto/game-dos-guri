// Os dons: o que um conjunto inteiro e uma arma lendaria fazem na luta. `jogo.dotes` ouve os golpes, as quedas, as habilidades e os sustos.
// Os textos e numeros de vitrine ficam em conjuntos.js e lendarias.js. Nada daqui vale no duelo (`vale`).
import { conjInteiro } from './conjuntos.js';
import { LENDAS, lendaDe } from './lendarias.js';

const { sin, cos, atan2, hypot, min, max, random, PI } = Math;
/** Numeros dos dons, num lugar so: o teste de equilibrio le daqui. */
export const DOM_N = {
  alcateia: { dano: 4, velAtaque: 3, vezes: 4, dura: 9 }, tatu: { espera: 9, segura: 0.8 }, vagalume: { acertos: 6, n: 3, mult: 0.4, mana: 0.04 }, geada: { mais: 1.2, lento: 2.2 },
  brasa: { chance: 0.4, raio: 3, mult: 0.7, queima: 0.3 }, mare: { espera: 4, raio: 4.6, mult: 0.55, cura: 0.03 }, arraial: { chance: 0.125, raio: 3.4, mult: 0.55 }, alvorada: { abaixo: 0.3, cura: 0.35, escudo: 0.18, espera: 60 },
  quebratoco: { acertos: 5, longe: 7.5, largo: 1.5, mult: 0.6, atordoa: 0.8 }, coruja: { cada: 1.5, longe: 13, mult: 0.75 }, saudade: { pulos: 2, mult: 0.17, longe: 9 }, ferrao: { prazo: 2.5, raio: 3.8, mult: 0.8 },
  badalo: { espera: 6, raio: 5.5, mult: 0.7, atordoa: 1, cura: 0.05 }, lingua: { n: 4, mult: 0.42, queima: 0.25, longe: 10 }, segunda: { abaixo: 0.15, adianta: 1 }, concha: { acertos: 8, espera: 6, raio: 5.5, mult: 0.5, lento: 2.4, cura: 0.04 },
};
const COR = { alcateia: '#c9d6ea', tatu: '#d9a86a', vagalume: '#ffe27a', geada: '#bfe6ff', brasa: '#ff7a2c', mare: '#5ad0d8', arraial: '#ffd24a', alvorada: '#ffc24a' };
const CORES_ROJAO = ['#ff5a5a', '#ffd24a', '#5ad0ff', '#8fe05a', '#ff8ad8'];
const dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
/** O que pode chegar pela rede: nome do dom e limite de cada numero. */
const REDE = { uivo: 0, casca: 0, onda: 1, rojao: 1, sol: 0, arvore: 1, sino: 1, cobra: 1, vento: 1, nota: 1 };

export class Dotes {
  constructor(jogo) { this.j = jogo; this.zerar(); }
  zerar() { this.n = 0; this.nl = 0; this.uivos = 0; this.pronto = {}; this.rolou = -9; this.corujaT = 0; this.notas = 0; this.recalcular(); }
  /** Trocou de roupa ou de arma. */
  recalcular() { const q = this.j.heroi?.equip; this.conj = q ? conjInteiro(q) : null; this.lenda = q ? lendaDe(q.arma) : null; }
  get vale() { return !this.j.social?.duelo; }
  com(k) { return this.vale && (this.conj === k || this.lenda === k) ? DOM_N[k] : null; }
  _espera(k, s) { const t = this.j.t; if ((this.pronto[k] ?? -99) > t) return false; this.pronto[k] = t + s; return true; }

  // ---------------------------------------------------------------- contas que entram no golpe
  /** Multiplica o golpe em `i`. */
  mult(i) { const g = this.com('geada'); return g && (i.lento || i.preso || i.gelado > this.j.t) ? g.mais : 1; }
  /** Critico garantido no primeiro golpe depois de rolar. */
  critico(arma) { const f = arma && this.com('ferrao'); return f && this.j.t - this.rolou < f.prazo ? 100 : 0; }
  /** Quanto tirar de quem ja esta no fim: a vida toda, ou 0. */
  executa(i, dano, arma) { const s = arma && this.com('segunda'); return s && !i.d?.chefe && i.vida - dano > 0 && i.vida - dano < i.vidaMax * s.abaixo * (i.elite ? 0.6 : 1) ? i.vida : 0; }

  // ---------------------------------------------------------------- acontecimentos
  /** Um golpe meu acertou. `arma`: veio da arma; `silencio`: ja e consequencia de outro dom. */
  acertou(i, { critico, pesado, arma, silencio, dx = 0, dz = 1 }) {
    if (silencio || !this.vale) return; const j = this.j, e = j.eu; let q;
    if ((q = this.com('vagalume')) && ++this.n % q.acertos === 0) { const l = this._perto(e, 13).slice(0, q.n); while (l.length && l.length < q.n) l.push(l[0]); l.forEach((o, k) => this._voa('estrela', COR.vagalume, q.mult, o, k - 1, 0.55)); e.mana = min(j.ficha.manaMax, e.mana + j.ficha.manaMax * q.mana); }
    if ((q = this.com('brasa')) && critico && random() < q.chance) this._area(i.x, i.z, q.raio, q.mult, { queima: q.queima }, 'fogo', COR.brasa, () => { j.ef.explosao(i.x, i.y + 0.7, i.z, q.raio, COR.brasa); this.som('fogo', i); });
    if ((q = this.com('arraial')) && random() < q.chance) this._rojao(i, q);
    if (!arma || !this.lenda) return; const c = LENDAS[this.lenda].cor;
    if ((q = this.com('quebratoco')) && ++this.nl % q.acertos === 0) this._arvore(e.x, e.z, atan2(i.x - e.x, i.z - e.z), q);
    if ((q = this.com('saudade'))) this._nota(i, q, q.pulos, [i], c);
    if ((q = this.com('ferrao')) && j.t - this.rolou < q.prazo) { this.rolou = -9; const p = { x: i.x, z: i.z }; this.mostra('vento', { ...p, r: q.raio }); this._area(p.x, p.z, q.raio, q.mult, { empurra: -3 }, 'pancada', c); }
    if ((q = this.com('badalo')) && (critico || pesado || (arma.fim && arma.ultima)) && this._espera('badalo', q.espera)) { this.mostra('sino', { x: e.x, z: e.z, r: q.raio }); this._area(e.x, e.z, q.raio, q.mult, { atordoa: q.atordoa }, 'luz', c); this._turma(q.cura, q.raio + 6, c); }
    if ((q = this.com('lingua')) && arma.fim && arma.ultima && this._espera('lingua', 0.3)) this._cobra(i, q, c);
    if ((q = this.com('concha')) && ++this.nl >= q.acertos && this._espera('concha', q.espera)) { this.nl = 0; this.mostra('onda', { x: e.x, z: e.z, r: q.raio }); this._area(e.x, e.z, q.raio, q.mult, { lento: q.lento }, 'gelo', c); this._turma(q.cura, q.raio + 6, c); }
  }
  /** Um inimigo que era meu caiu. */
  caiu(i) {
    if (!this.vale) return; const j = this.j, e = j.eu; let q;
    if ((q = this.com('alcateia'))) { const a = e.ativos.find((x) => x.nome === 'Uivo'); this.uivos = min(q.vezes, a ? this.uivos + 1 : 1); j.ativar({ nome: 'Uivo', icone: 'PawPrint', cor: COR.alcateia, dura: q.dura, bonus: { dano: q.dano * this.uivos, velAtaque: q.velAtaque * this.uivos } }); this.mostra('uivo', { x: e.x, z: e.z }); }
    if ((q = this.com('segunda')) && i) { for (const k in e.recargas) if (k !== 'pocao') e.recargas[k] -= q.adianta; j.ef.jato({ x: i.x, y: i.y + 0.8, z: i.z, n: 10, cor: LENDAS.segunda.cor, vel: 2, vida: 0.6, tam: 0.22, grav: -2 }); }
  }
  /** Golpe chegando: devolve o dano que sobra. `de`: quem bateu de perto, se der para saber. */
  apanhar(d, x, z) {
    if (!this.vale || d <= 0) return d; const j = this.j, e = j.eu; let q;
    if ((q = this.com('geada'))) for (const i of this._perto({ x, z }, 1.6).slice(0, 1)) { i.gelado = j.t + q.lento; j._golpear({ id: i.id, d: 0, e: { lento: q.lento } }); j.ef.jato({ x: i.x, y: i.y + 0.6, z: i.z, n: 8, cor: COR.geada, vel: 1.4, vida: 0.6, tam: 0.18, grav: 3 }); }
    if ((q = this.com('tatu')) && this._espera('tatu', q.espera)) { this.mostra('casca', { x: e.x, z: e.z }); d = max(1, Math.round(d * (1 - q.segura))); }
    return d;
  }
  /** Depois de perder vida. */
  perdeu() { const j = this.j, e = j.eu, q = this.com('alvorada'); if (!q || !e.vivo || e.vida <= 0 || e.vida > j.ficha.vidaMax * q.abaixo || !this._espera('alvorada', q.espera)) return; j.curar(j.ficha.vidaMax * q.cura); e.escudo = max(e.escudo, Math.round(j.ficha.vidaMax * q.escudo)); e.escudoAte = j.t + 8; this.mostra('sol', { x: e.x, z: e.z }); j.ui.falaHab('Segundo Fôlego'); }
  habilidade() { const q = this.com('mare'), e = this.j.eu; if (!q || !this._espera('mare', q.espera)) return; this.j.apos(0.25, () => { this.mostra('onda', { x: e.x, z: e.z, r: q.raio }); this._area(e.x, e.z, q.raio, q.mult, { empurra: 3 }, 'gelo', COR.mare); this.j.curar(this.j.ficha.vidaMax * q.cura); }); }
  esquivou() { this.rolou = this.j.t; }
  passo(dt) {
    const j = this.j, e = j.eu, q = this.com('coruja'); if (!q || !e.vivo) { this.corujaT = 0; return; }
    if (j.t - e.ultimoCombate > 4 || j.emCena || j.voo?.longe) return; this.corujaT += dt; if (this.corujaT < q.cada) return; const a = this._perto(e, q.longe)[0]; if (!a) return; this.corujaT = 0;
    this._voa('estrela', LENDAS.coruja.cor, q.mult, a, 0, 1.9);
  }

  // ---------------------------------------------------------------- pecas
  som(n, p) { this.j.som?.(n, dist(p, this.j.eu)); }
  _perto(p, r) { return [...this.j.inimigos.values()].filter((i) => !i.morto && dist(i, p) < r + (i.raio || 0)).sort((a, b) => dist(a, p) - dist(b, p)); }
  _area(x, z, r, mult, efeito, elem, cor, antes) { antes?.(); for (const i of this._perto({ x, z }, r)) this.j.ferir(i, mult, { efeito, elem, cor, silencio: true, dx: (i.x - x) / (dist(i, { x, z }) || 1), dz: (i.z - z) / (dist(i, { x, z }) || 1) }); }
  _turma(parte, raio, cor) { const j = this.j, v = j.ficha.vidaMax * parte; j.curar(v); if (j.rede.online) j.rede.enviar('apoio', { cura: Math.round(v), raio: min(16, raio), cor }); }
  /** Coisa pequena que voa sozinha ate o inimigo. */
  _voa(visual, cor, mult, alvo, lado = 0, alto = 1.2) { const j = this.j, e = j.eu, a = e.r + lado * 1.1 + PI * (lado ? 0 : 1) * 0.12; j._lancar({ visual, cor, vel: 15, alcance: 22, tam: 0.75, persegue: true, mult }, mult, a, alvo, 'eu', { x: e.x + sin(a) * 0.7, y: e.y + alto, z: e.z + cos(a) * 0.7 }, { silencio: true }); }
  _rojao(i, q) { const j = this.j, a = random() * 6.28, x = i.x + sin(a) * 0.8, z = i.z + cos(a) * 0.8; this.mostra('rojao', { x, z, r: q.raio, c: Math.floor(random() * CORES_ROJAO.length) }); j.apos(0.45, () => this._area(x, z, q.raio, q.mult, {}, 'fogo', CORES_ROJAO[1])); }
  _arvore(x, z, a, q) { const j = this.j; this.mostra('arvore', { x, z, a, r: q.longe }); j.apos(0.55, () => { const l = this._perto({ x, z }, q.longe + 1).filter((i) => { const u = (i.x - x) * sin(a) + (i.z - z) * cos(a), v = Math.abs((i.x - x) * cos(a) - (i.z - z) * sin(a)); return u > -0.5 && v < q.largo + i.raio; }); for (const i of l) j.ferir(i, q.mult, { efeito: { atordoa: q.atordoa }, elem: 'pancada', pesado: true, silencio: true, cor: LENDAS.quebratoco.cor }); }); }
  _nota(de, q, falta, vistos, cor) { if (!falta) return; const j = this.j, i = this._perto(de, q.longe).find((o) => !vistos.includes(o)); if (!i) return; j.apos(0.1, () => { if (i.morto) return; this.mostra('nota', { x: de.x, z: de.z, x1: i.x, z1: i.z, n: this.notas++ % 5 }); j.ferir(i, q.mult, { silencio: true, cor }); this._nota(i, q, falta - 1, [...vistos, i], cor); }); }
  _cobra(de, q, cor) { const j = this.j, e = j.eu; let p = { x: e.x, z: e.z }, k = 0; const vistos = [], passo = () => { const i = this._perto(p, q.longe).find((o) => !vistos.includes(o)); if (!i || k++ >= q.n) return; vistos.push(i); this.mostra('cobra', { x: p.x, z: p.z, x1: i.x, z1: i.z }); p = { x: i.x, z: i.z }; j.apos(0.2, () => { if (!i.morto) j.ferir(i, q.mult, { efeito: { queima: q.queima }, elem: 'fogo', silencio: true, cor }); passo(); }); }; passo(); }

  // ---------------------------------------------------------------- o que se ve, aqui e nas outras telas
  mostra(k, d) { this.ver(k, d); const j = this.j; if (j.rede.online) j.rede.enviar('fx', { k: 'dt', d: [k, ...['x', 'z', 'r', 'a', 'x1', 'z1', 'n', 'c'].map((c) => (d[c] === undefined ? null : +d[c].toFixed(2)))] }); }
  remoto(l) {
    if (!Array.isArray(l) || typeof l[0] !== 'string' || !Object.hasOwn(REDE, l[0])) return; const n = (v, a, b, c = 0) => (Number.isFinite(v) ? max(a, min(b, v)) : c);
    this.ver(l[0], { x: n(l[1], -1e4, 1e4), z: n(l[2], -1e4, 1e4), r: n(l[3], 1, 9, 5), a: n(l[4], -7, 7), x1: n(l[5], -1e4, 1e4), z1: n(l[6], -1e4, 1e4), n: Math.floor(n(l[7], 0, 9)), c: Math.floor(n(l[8], 0, CORES_ROJAO.length - 1)) });
  }
  ver(k, d) { this.cena?.ver(k, d, CORES_ROJAO); }
}
