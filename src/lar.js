// As casas em jogo: pinta por fora o que cada dono fez, cuida do lado de dentro e do que da para fazer com cada movel e enfeite.
import { som } from './audio.js';
import { IMOVEIS, extrasDe, imovelDoLote, loteDoImovel, naCasa, noMapa, nivelDaCasa, portaDe, quintalDe, salaDe } from './casas.js';
import { desenharCasa, desenharSala, girarTopo } from './cenaCasas.js';
import { FESTAS, JARDIM, MATERIAIS, MOVEIS } from './dados.js';
import { interiorX, loteDe } from './mundo.js';
import { CASAS, altura, dentroDeCasa, solidos } from './terreno.js';

const { hypot, min, max, sin, cos, random, PI } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z), limitar = (v, a, b) => max(a, min(b, v));
export const ESPERA_CANTEIRO = 20 * 60e3, ESPERA_DESEJO = 5 * 60e3, PRECO_DESEJO = 25;
const RAIO_USO = { hortinha: 1.9, pular: 1.4, tocar: 1.7 };
/** Melodias curtinhas, uma por instrumento: [nota em semitons, quando]. */
export const MELODIAS = { violao: [[0, 0], [4, 0.18], [7, 0.36], [12, 0.54], [7, 0.72], [9, 0.9], [5, 1.08], [7, 1.35], [12, 1.7]], piano: [[7, 0], [12, 0.22], [16, 0.44], [14, 0.66], [12, 0.88], [19, 1.1], [16, 1.4], [12, 1.75], [0, 1.75]], peixe_cantor: [[0, 0], [0, 0.2], [7, 0.4], [7, 0.6], [9, 0.8], [7, 1.1], [5, 1.4], [4, 1.6], [2, 1.8], [0, 2.1]], fliperama: [[0, 0], [12, 0.08], [7, 0.16], [12, 0.24], [16, 0.32], [19, 0.4], [24, 0.55], [19, 0.7], [24, 0.8]] };

export class Lar {
  constructor(jogo) { this.j = jogo; this.k = {}; this.canhao = 0; this.desejo = 0; }
  parar() { this.k = {}; }
  /** Dono de um lote, com o que a estatua do quintal precisa. */
  dono(lote) { const d = this.j.donoDe(lote); if (!d) return null; const h = this.j.heroi; if (d.minha) return { ...d, ap: h.aparencia, classe: h.classe }; for (const o of this.j.outros.values()) if (o.info?.nome === d.nome) return { ...d, ap: o.info.ap, classe: o.info.classe }; return d; }
  lugar(lote) { return imovelDoLote(lote) || CASAS[lote]; }

  // ---------------------------------------------------------------- por fora
  /** Redesenha so as casas que mudaram. `solto` = lote que a pessoa esta decorando agora: as pecas dele ficam por conta do modo de decorar. */
  pintar(solto = this.solto ?? -1) {
    const j = this.j, mundo = j.mundo, lotes = [...CASAS.keys(), ...IMOVEIS.map((m) => loteDoImovel(m.id))]; let mudou = false; this.solto = solto;
    for (const l of lotes) {
      const m = imovelDoLote(l), d = this.dono(l), c = d?.casa || null, k = c ? JSON.stringify([c.nivel, c.parede, c.telhado, c.porta, c.madeira, c.topo, l === solto ? 0 : c.fora.map((q) => [q.t, q.x, q.z, q.r]), c.fora.some((q) => q.t === 'minha_estatua') ? d.ap : 0]) : 'vaga'; if (this.k[l] === k) continue; this.k[l] = k; mudou = true;
      const g = m ? mundo.porId.get(`casa_${m.id}`) : mundo.casas[l].g; if (!g) continue; if (!m) mundo.casas[l].dono = c; desenharCasa(g, this.lugar(l), m, c, d, l === solto); if (m && !c) mundo.placaDeVenda(g, m);
    }
    if (mudou) this._solidos();
  }
  /** O que barra a passagem em volta das casas: as partes novas da construcao e os enfeites do quintal. */
  _solidos() {
    const l = []; for (const lote of [...CASAS.keys(), ...IMOVEIS.map((m) => loteDoImovel(m.id))]) {
      const c = this.j.donoDe(lote)?.casa; if (!c) continue; const p = this.lugar(lote), m = imovelDoLote(lote), n = nivelDaCasa(c, m), q = quintalDe(m, n);
      if (!m && n >= 3) { const hd = (-2.4 - q.casa.z0) / 2 + 0.05; l.push({ ...noMapa(p, 0, q.casa.z0 + hd), r: p.r, hw: n >= 4 ? 2.75 : 2.35, hd }); } if (!m && n >= 4) for (const s of n >= 5 ? [-1, 1] : [-1]) l.push({ ...noMapa(p, s * 2.35, 1.75), raio: 1.12 });
      for (const e of extrasDe(m, n)) l.push({ ...noMapa(p, e.x, e.z), raio: e.raio });
      if (lote !== this.solto) for (const f of c.fora) if (JARDIM[f.t].raio) l.push({ ...noMapa(p, f.x, f.z), raio: JARDIM[f.t].raio });
    }
    solidos('casas', l);
  }

  // ---------------------------------------------------------------- por dentro
  sala(lote = loteDe(this.j.eu.x)) { const d = this.j.donoDe(lote); return d ? salaDe(d.casa, d.imovel) : { l: 10, f: 8 }; }
  entrar(lote) { const j = this.j, d = j.donoDe(lote); if (!d) return; som('porta'); this.desenhar(lote); j.irPara(interiorX(lote), this.sala(lote).f / 2 - 1.4); j.eu.r = PI; j.cam.yaw = 0; }
  desenhar(lote, semMoveis = false) { const d = this.j.donoDe(lote); if (d) this.j.mundo.abrirInterior(lote, (g) => desenharSala(g, lote, d.casa, semMoveis)); }
  sair() { const j = this.j, c = j.foraDaCasa(), p = portaDe(c, c.id ? 4.3 : 3.3); som('porta'); j.irPara(p.x, p.z); j.eu.r = j.cam.yaw = c.r; }
  /** Paredes e moveis seguram quem anda. */
  segurar(e) {
    const lote = loteDe(e.x), l = interiorX(lote), d = this.j.donoDe(lote), s = this.sala(lote), dz = -(s.f - 8) / 2; e.x = limitar(e.x, l - s.l / 2 + 0.45, l + s.l / 2 - 0.45); e.z = limitar(e.z, -s.f / 2 + 0.5, s.f / 2 - 0.1); if (!d) return;
    const l2 = d.imovel?.solido ? [...d.casa.moveis, { ...d.imovel.solido, z: d.imovel.solido.z + dz }] : d.casa.moveis;
    for (const m of l2) { const r = m.raio ?? MOVEIS[m.t].raio; if (!r) continue; const x = e.x - l - m.x, z = e.z - m.z, q = hypot(x, z); if (q < r + 0.25 && q > 0.01) { e.x += (x / q) * (r + 0.25 - q); e.z += (z / q) * (r + 0.25 - q); } }
  }
  /** Mudou alguma coisa na casa em que a pessoa esta (a dela ou a de um amigo). */
  refazer() { const j = this.j; this.pintar(); if (dentroDeCasa(j.eu.x) && !j.decorar.ativo) this.desenhar(loteDe(j.eu.x)); }

  // ---------------------------------------------------------------- o que da para fazer
  perto(por) {
    const j = this.j, e = j.eu;
    if (dentroDeCasa(e.x)) {
      const lote = loteDe(e.x), d = j.donoDe(lote), cx = interiorX(lote), f = this.sala(lote).f / 2; por({ x: cx, z: f - 0.3 }, 1.8, 'Sair', () => this.sair()); if (!d) return;
      for (const m of d.casa.moveis) { const def = MOVEIS[m.t]; if (def.uso && (d.minha || !['bau', 'visual'].includes(def.uso))) por({ x: cx + m.x, z: m.z }, max(1.7, def.raio + 0.9), this._dica(def.uso, m.t), () => this.usar(def.uso, m.t, { x: cx + m.x, z: m.z })); }
      if (d.minha) por({ x: cx, z: f - 2.6 }, 1.5, 'Arrumar a casa', () => j.ui.abrir('casa'), -1); return;
    }
    CASAS.forEach((c, i) => { const d = j.donoDe(i); if (d) por(portaDe(c, 2.9), 1.9, d.minha ? 'Entrar em casa' : `Visitar a casa de ${d.nome}`, () => this.entrar(i)); });
    for (const m of IMOVEIS) { const l = loteDoImovel(m.id), d = j.donoDe(l); por(portaDe(m, 3.9), 2.3, d?.minha ? `Entrar: ${m.nome}` : d ? `Visitar a casa de ${d.nome}` : `Ver ${m.nome}`, () => (d ? this.entrar(l) : j.ui.abrir('imovel', { id: m.id }))); if (d && !d.minha) por(portaDe(m, 5.2), 1.5, `Comprar ${m.nome}`, () => j.ui.abrir('imovel', { id: m.id }), -1); }
    const l = this.quintalAqui(), d = l === null ? null : j.donoDe(l); if (!d) return; const c = this.lugar(l);
    for (const m of d.casa.fora) { const def = JARDIM[m.t]; if (def.uso && (d.minha || def.uso !== 'hortinha')) por(noMapa(c, m.x, m.z), RAIO_USO[def.uso] || max(1.7, def.raio + 1), this._dica(def.uso, m.t), () => this.usar(def.uso, m.t, noMapa(c, m.x, m.z), m.r + c.r), def.uso === 'hortinha' && Date.now() - j.heroi.vila.regou < ESPERA_CANTEIRO ? -0.8 : 0); }
    if (d.minha) por(noMapa(c, d.imovel ? 3 : 2.5, d.imovel ? 5 : 3.7), 2, 'Arrumar a casa', () => j.ui.abrir('casa'), -0.9);
  }
  /** Ha um fogao ou uma churrasqueira ao alcance? */
  temFogao() { const e = this.j.eu; if (!dentroDeCasa(e.x)) return false; const l = loteDe(e.x), d = this.j.donoDe(l); return !!d?.casa.moveis.some((m) => MOVEIS[m.t]?.uso === 'cozinhar' && Math.hypot(interiorX(l) + m.x - e.x, m.z - e.z) < 3); }
  /** Lote do quintal em que a pessoa esta pisando, ou null. */
  quintalAqui(e = this.j.eu) { for (const l of [...CASAS.keys(), ...IMOVEIS.map((m) => loteDoImovel(m.id))]) { const c = this.lugar(l); if (dist(c, e) > 13) continue; const d = this.j.donoDe(l); if (!d) continue; const q = quintalDe(d.imovel, nivelDaCasa(d.casa, d.imovel)), p = naCasa(c, e.x, e.z); if (Math.abs(p.x) < q.x + 1 && p.z > q.z0 - 1 && p.z < q.z1 + 1) return l; } return null; }
  _dica(uso, t) { const v = this.j.heroi.vila, falta = max(0, ESPERA_CANTEIRO - (Date.now() - v.regou)); return { descansar: 'Descansar', bau: 'Abrir o baú', alquimia: 'Preparar poções', visual: 'Trocar de visual', cozinhar: 'Cozinhar', churrasco: 'Fazer churrasco', banho: 'Tomar banho', pular: 'Pular', canhao: 'Soltar fogos', tocar: t === 'fliperama' ? 'Jogar' : `Tocar ${MOVEIS[t]?.nome.toLowerCase()}`, desejo: `Fazer um desejo (${PRECO_DESEJO} de ouro)`, hortinha: falta ? `Hortinha: ${Math.ceil(falta / 60e3)} min` : 'Colher a hortinha' }[uso]; }
  /** Bonus que vale para a turma em volta tambem. Duelo nao recebe nada disso. */
  _junto(a) { const j = this.j; if (j.social.duelo) return; j.ativar(a); j.rede.enviar('apoio', { nome: a.nome, bonus: a.bonus, dura: a.dura, cor: a.cor, icone: a.icone, raio: 7 }); }
  usar(uso, t, p, r = 0) {
    const j = this.j, e = j.eu, h = j.heroi; if (j.social.duelo || e.acao) return; e.r = Math.atan2(p.x - e.x, p.z - e.z) || e.r; const y = altura(p.x, p.z);
    if (uso === 'descansar') return j._descansar(); if (uso === 'bau' || uso === 'alquimia' || uso === 'visual') return j.ui.abrir(uso);
    if (uso === 'cozinhar' || uso === 'churrasco') { const c = uso === 'churrasco'; j._agir('colher', 0.9, () => { som('fogo'); j.ef.jato({ x: p.x, y: y + 1.2, z: p.z, n: 20, cor: '#cfc7ba', vel: 1.2, vida: 1.2, tam: 0.35, grav: -1.5 }); this._junto(c ? FESTAS.churrasco : FESTAS.comida); if (Object.keys({ ...j.heroi.pesca.cesto, ...j.heroi.horta.cel }).length) j.apos(0.9, () => j.ui.abrir('pesca', { aba: 'cozinha', fogo: true })); j.ui.aviso(c ? 'Churrasco pronto! +5% de dano e de vida para quem está perto' : 'Que cheiro bom! +6% de vida para quem está perto', 'bom'); }); return; }
    if (uso === 'banho') { e.status = {}; som('agua'); j.ef.jato({ x: p.x, y: y + 0.8, z: p.z, n: 34, cor: '#dff3ff', vel: 2.2, vida: 0.9, tam: 0.26, grav: 3 }); j.ativar({ nome: 'Cheirosinho', bonus: { velocidade: 4, defesa: 4 }, dura: 300, cor: '#8fd0ff', icone: 'Droplets' }); return j.ui.aviso('Banho tomado! +4% de velocidade e de defesa', 'bom'); }
    if (uso === 'tocar') { if (this.toca > j.t) return; this.toca = j.t + 2.4; e.emote = { n: 'dancar', t: 0 }; for (const [n, q] of MELODIAS[t]) j.apos(q, () => { som('nota', 0, { n, t }); j.ef.jato({ x: p.x + (random() - 0.5) * 0.6, y: y + 1.4, z: p.z, n: 3, cor: ['#ffd24a', '#8fd0ff', '#e88bb0'][n % 3 | 0] || '#ffd24a', vel: 1, vida: 0.8, tam: 0.22, grav: -1 }); }); j.apos(2, () => this._junto(FESTAS.musica)); return; }
    if (uso === 'pular') { if (e.salta || e.monta) return; e.x = p.x; e.z = p.z; e.salta = 0.001; e.molas = 3.2; som('pulo'); return j.ef.anel(p.x, p.z, 1.3, '#8fd0ff', 0.4); }
    if (uso === 'canhao') { if (this.canhao > j.t) return j.ui.aviso('O cano ainda está quente', 'ruim'); this.canhao = j.t + 8; som('explosao'); const a = r, bx = p.x + sin(a) * 1.2, bz = p.z + cos(a) * 1.2; j.ef.explosao(bx, y + 1, bz, 0.9, '#ffb04a'); j.ef.tremer(0.35); for (let i = 0; i < 5; i++) j.apos(0.7 + i * 0.28, () => { const c = ['#ff6a5c', '#ffd24a', '#6fd8ff', '#9be07a', '#e88bb0'][i]; j.ef.jato({ x: p.x + sin(a) * (6 + i * 1.6) + (random() - 0.5) * 3, y: y + 7 + random() * 3, z: p.z + cos(a) * (6 + i * 1.6) + (random() - 0.5) * 3, n: 40, cor: c, vel: 6, vida: 1.1, tam: 0.26, grav: 4, freio: 1.4 }); som('estalo'); }); return; }
    if (uso === 'desejo') {
      if (this.desejo > Date.now()) return j.ui.aviso('O poço está pensando no seu último desejo', 'ruim'); if (h.ouro < PRECO_DESEJO) { som('erro'); return j.ui.aviso('Falta ouro', 'ruim'); } h.ouro -= PRECO_DESEJO; this.desejo = Date.now() + ESPERA_DESEJO; som('moeda'); j.ef.pilar(p.x, p.z, 0.9, '#c9a7ff', 1.2);
      j.apos(1, () => { const s = random(); if (s < 0.35) j._soltar({ tipo: 'ouro', n: Math.round(20 + random() * 60) }, e.x + 1, e.z); else if (s < 0.75) { const k = ['cristal', 'essencia', 'minerio', 'raiz_tita', 'po_sombra', 'erva_fogo', 'erva_gelida'][(random() * 7) | 0]; if (MATERIAIS[k]) j._soltar({ tipo: 'mat', id: k, n: 1 + (random() < 0.3) }, e.x + 1, e.z); } else j.ativar({ nome: 'Dia de sorte', bonus: { sorte: 12, ouro: 8 }, dura: 600, cor: '#c9a7ff', icone: 'Sparkles' }); som('raro'); }); return j.salvar();
    }
    if (uso === 'hortinha') {
      const v = h.vila; if (Date.now() - v.regou < ESPERA_CANTEIRO) return j.ui.aviso('Ainda está crescendo', 'ruim'); v.regou = Date.now(); j._agir('colher', 0.9, () => {}); som('colher'); j.ef.curar(e.x, e.y, e.z, '#9be07a');
      for (const k of ['erva_vida', 'erva_mana', ['cogumelo', 'erva_fogo', 'erva_gelida', 'raiz_tita'][(random() * 4) | 0]]) if (MATERIAIS[k]) j._soltar({ tipo: 'mat', id: k, n: 2 }, e.x + (random() - 0.5) * 2, e.z + (random() - 0.5) * 2); j.salvar();
    }
  }
  quadro() { const j = this.j; if (j._q % 2 === 0) return; for (const c of j.mundo.casas) if (c.g.visible && c.g.userData.topo) girarTopo(c.g, j.t); for (const m of IMOVEIS) { const g = j.mundo.porId.get(`casa_${m.id}`); if (g?.visible && g.userData.topo) girarTopo(g, j.t); } }
}
