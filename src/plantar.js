// A horta na cena (`jogo.roca`): as plantas em cima de cada canteiro, plantar, regar, colher e regar a dos amigos. As contas ficam em horta.js; o painel, em telaHorta.js.
import * as THREE from 'three';
import { som } from './audio.js';
import { IMOVEIS, loteDoImovel, noMapa } from './casas.js';
import { noFundo } from './historia/lugares.js';
import { PESSOAS } from './historia/pessoas.js';
import { CULTURAS, colher, desmanchar, dizFalta, ehGigante, estagio, falta, madura, regar, seca } from './horta.js';
import { criarObjeto } from './modelos.js';
import { CASAS, altura, dentroDeCasa } from './terreno.js';

const { hypot, min, sin, cos, random, round } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z), LOTES = [...CASAS.map((c, i) => [i, c]), ...IMOVEIS.map((m) => [loteDoImovel(m.id), m])];
/** Meio de cada fileira do canteiro, para respingo e fagulha. */
const PES = [[-0.56, -0.24], [0, -0.24], [0.56, -0.24], [-0.56, 0.26], [0, 0.26], [0.56, 0.26]];
export class Plantar {
  constructor(jogo) { this.j = jogo; this.v = new Map(); this.l = []; this.grupo = new THREE.Group(); jogo.cena.add(this.grupo); }
  parar() { for (const q of this.v.values()) q.g.removeFromParent(); this.v.clear(); this.l = []; }
  agora() { return Date.now() / 1000; }
  noNono() { const p = PESSOAS.nono, e = this.j.eu; return hypot(p.x - e.x, p.z - e.z) < 7; }
  /** Canteiros em volta, os da pessoa e os dos amigos: { lote, i, leira, x, z, r, minha, nome, espanta }. */
  leiras(raio = 46) {
    const j = this.j, e = j.eu, l = []; if (dentroDeCasa(e.x) || noFundo(e.x)) return l;
    for (const [lote, c] of LOTES) { if (dist(c, e) > raio) continue; const d = j.donoDe(lote); if (!d?.casa) continue; const espanta = d.casa.fora.some((m) => m.t === 'espantalho'); d.casa.fora.forEach((m, i) => { if (m.t === 'leira') l.push({ lote, i, leira: m, ...noMapa(c, m.x, m.z), r: m.r + c.r, minha: !!d.minha, nome: d.nome, espanta }); }); }
    return l;
  }
  /** Estado de um canteiro para o aviso na tela. */
  estado(l) { const p = l.leira.p, t = this.agora(); return !p ? 'vazio' : madura(p, t) ? 'madura' : seca(p, t) ? 'seca' : 'cresce'; }
  presente(l) { for (const o of this.j.outros.values()) if (o.info?.nome === l.nome) return true; return false; }
  perto(por) {
    if (this.j.decorar.ativo) return; for (const l of this.l) {
      const e = this.estado(l), n = l.leira.p && CULTURAS[l.leira.p[0]].nome.toLowerCase(); if (!l.minha) { if (e === 'seca' && this.presente(l)) por(l, 1.9, `Regar a horta de ${l.nome}`, () => this.agir('seca', l)); continue; }
      por(l, 1.9, e === 'vazio' ? 'Plantar' : e === 'madura' ? `Colher ${n}` : e === 'seca' ? `Regar ${n}` : `Ver ${n}`, () => this.agir(e, l), e === 'madura' ? 0.9 : e === 'seca' ? 0.8 : e === 'vazio' ? 0.6 : -0.4);
    }
  }
  /** Regar e colher valem para todos os canteiros ao alcance do braco. */
  agir(e, l) {
    const j = this.j, eu = j.eu; if (j.social.duelo || eu.acao) return; const junto = this.l.filter((q) => q.lote === l.lote && this.estado(q) === e && dist(q, eu) < 2.7); if (!junto.includes(l)) junto.push(l);
    if (e === 'vazio') return j.ui.abrir('horta', { aba: 'plantar', lote: l.lote, i: l.i }); if (e === 'cresce') return j.ui.aviso(`${CULTURAS[l.leira.p[0]].nome}: ${dizFalta(falta(l.leira.p, this.agora()))} para colher. A terra está molhada`, 'bom');
    eu.r = Math.atan2(l.x - eu.x, l.z - eu.z) || eu.r;
    if (e === 'seca') { j._agir('regar', 1.15, () => { som('agua'); let n = 0; for (const q of junto) if (regar(q.leira, this.agora())) { n++; this._molha(q); if (!q.minha) j.rede.enviar('fx', { k: 'ho', d: [q.lote, q.i] }); } if (!n) return; if (l.minha) { j.progresso('regar', null, n); this.salvar(); } else { j.heroi.horta.ajuda += n; const o = round(n * (5 + j.heroi.nivel / 2)); j.dar({ ouro: o }); j.ui.aviso(`Você regou a horta de ${l.nome}`, 'bom'); j.salvar(); } }); return; }
    if (e === 'madura') j._agir('arrancar', 0.8, () => { for (const q of junto) this._colhe(q); this.salvar(); });
  }
  _colhe(q) {
    const j = this.j, c = colher(j.heroi, q.leira, this.agora(), q.espanta); if (!c) return; const C = CULTURAS[c.id], y = altura(q.x, q.z); som('colher'); som(c.gigante ? 'raro' : 'pegar'); j.ui.numero(q.x, y + 1.3, q.z, `+${c.n} ${c.n > 1 ? C.varios : C.nome}`, 'xp', C.cor); j.ef.jato({ x: q.x, y: y + 0.5, z: q.z, n: c.gigante ? 40 : 16, cor: C.cor, vel: 2.4, sobe: 2.2, vida: 0.8, tam: 0.2, grav: 6 }); j.ef.poeira(q.x, q.z, 6, 0.5);
    if (c.gigante) { j.ui.banner(`${C.nome} gigante!`, `${c.n} de uma vez só`); j.ef.pilar(q.x, q.z, 1.1, C.cor, 1.2); j.pontuar(25); } else if (c.nova) j.ui.banner(C.nome, C.dito); j.progresso('colheita', c.id, c.n); j.pontuar(2);
  }
  _molha(q) { const y = altura(q.x, q.z), s = sin(q.r), c = cos(q.r); for (const [a, b] of PES) this.j.ef.jato({ x: q.x + a * c + b * s, y: y + 0.75, z: q.z - a * s + b * c, n: 5, cor: '#8fd8ff', vel: 0.6, vida: 0.5, tam: 0.15, grav: 7 }); }
  /** Planta a mesma coisa nestes canteiros. O painel ja cobrou. */
  plantou(l) { const y = altura(l.x, l.z); som('raiz'); this.j.ef.poeira(l.x, l.z, 8, 0.6); this.j.ef.jato({ x: l.x, y: y + 0.4, z: l.z, n: 8, cor: '#9ad24a', vel: 1.2, vida: 0.7, tam: 0.14, grav: 3 }); }
  salvar() { const j = this.j; j.salvar(); j.rede.anunciar(); j.ui.marcar(); }
  /** Guardou ou vendeu a peca: nada do que crescia nela se perde. */
  tirar(leira) { const c = desmanchar(this.j.heroi, leira, this.agora()); if (c) this.j.ui.aviso(c.ouro ? 'A semente voltou em ouro' : `${c.n} ${CULTURAS[c.id].varios} foram para o celeiro`, 'bom'); }
  /** Um amigo regou: so vale se o canteiro e meu e a terra esta seca de verdade. */
  remoto(d, o) { if (!Array.isArray(d) || !Number.isInteger(d[0]) || !Number.isInteger(d[1])) return; const c = this.j.donoDe(d[0]), leira = c?.minha ? c.casa.fora[d[1]] : null; if (leira?.t !== 'leira' || !regar(leira, this.agora())) return; if ((this.avisou || 0) < this.j.t) { this.avisou = this.j.t + 6; this.j.ui.aviso(`${o.info?.nome || 'Alguém'} regou a sua horta!`, 'bom'); som('agua'); } this.salvar(); }

  // ---------------------------------------------------------------- na tela
  quadro(dt) {
    const j = this.j, arruma = !!j.decorar.ativo; if (arruma || j._q % 12 === 0) this._ve(); for (const q of this.v.values()) {
      if (q.surge < 1) { q.surge = min(1, q.surge + dt * 2.6); const k = q.surge - 1; q.o.scale.copy(q.tam).multiplyScalar(1 + 2.7 * k ** 3 + 1.7 * k ** 2); } else if (q.pronta && q.o) q.o.rotation.z = sin(j.t * 2.2 + q.x) * 0.025; if (q.pronta && random() < dt * 0.7) { const [a, b] = PES[(random() * 6) | 0]; j.ef.jato({ x: q.x + a, y: q.g.position.y + 0.8, z: q.z + b, n: 1, cor: '#fff0a0', vel: 0.2, sobe: 0.4, vida: 1, tam: 0.2, grav: -0.3 }); }
    }
  }
  _ve() {
    this.l = this.leiras(); const t = this.agora(), vivos = new Set(); for (const l of this.l) {
      const p = l.leira.p, k = `${l.lote}.${l.i}`; if (!p) continue; vivos.add(k); const e = estagio(p, t), giga = e === 3 && ehGigante(p), nome = e === 0 ? 'planta_broto' : giga ? `fruto_${p[0]}` : e === 3 ? `planta_${p[0]}` : `planta_${p[0]}_v`, chave = `${nome}${e}`; let q = this.v.get(k); if (!q) { q = { g: new THREE.Group() }; this.grupo.add(q.g); this.v.set(k, q); }
      if (q.chave !== chave) { q.o?.removeFromParent(); q.chave = chave; q.o = criarObjeto(nome); q.tam = giga ? new THREE.Vector3(3.3, 3.3, 3.3) : e === 1 ? new THREE.Vector3(0.78, 0.55, 0.78) : new THREE.Vector3(1, 1, 1); q.o.position.y = giga ? -0.15 : e === 1 ? 0.13 : 0; q.surge = 0; q.o.scale.setScalar(0.01); q.pronta = e === 3; q.g.add(q.o); }
      const umida = !seca(p, t) && e < 3; if (umida && !q.agua) { q.agua = criarObjeto('leira_molhada'); q.g.add(q.agua); } if (q.agua) q.agua.visible = umida; q.x = l.x; q.z = l.z; q.g.position.set(l.x, altura(l.x, l.z), l.z); q.g.rotation.y = l.r;
    }
    for (const [k, q] of this.v) if (!vivos.has(k)) { q.g.removeFromParent(); this.v.delete(k); }
  }
  /** Gota em cima da terra seca e brilho no que ja da para colher. */
  desenha(ui, T, P) {
    const j = this.j, e = j.eu, g = ui.g; if (j.decorar.ativo) return; for (const l of this.l) {
      const s = this.estado(l), d = dist(l, e); if (d > 16 || s === 'cresce' || s === 'vazio' || (!l.minha && s === 'madura')) continue; const p = P(l.x, altura(l.x, l.z) + 1.55 + sin(j.t * 3 + l.x) * 0.06, l.z); if (!p) continue; const [x, y] = p, k = d < 8 ? 1 : 0.8;
      if (s === 'seca') { g.beginPath(); g.moveTo(x, y - 13 * k); g.bezierCurveTo(x + 11 * k, y, x + 8 * k, y + 10 * k, x, y + 10 * k); g.bezierCurveTo(x - 8 * k, y + 10 * k, x - 11 * k, y, x, y - 13 * k); g.fillStyle = '#5cc0ff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#16324a'; g.stroke(); } else T('!', x, y + 8, 28 * k, '#ffd23a', 800, 6);
    }
  }
}
