// A vila vista de dentro do jogo: junta o que cada pessoa construiu, recebe doacoes, liga os ataques, paga o premio e conta tudo para a tela.
// As regras das obras ficam em vila.js, o ataque em cerco.js e o desenho em cenaVila.js.
import { som } from './audio.js';
import { CenaVila, ALTO_TORRE } from './cenaVila.js';
import { MATERIAIS } from './dados.js';
import { criarItem, limitar, sortearRaridade } from './regras.js';
import { salvar } from './save.js';
import { MURO, OBRA_EM, PORTOES, PRANCHETA, TORRES, altura, colidir, dentroDeCasa, muro, noPortao, solidos } from './terreno.js';
import { OBRAS, TITULOS_VILA, aguaDa, colherHorta, doacaoDaRede, doarDoHeroi, hortaPronta, nivelDa, niveisValidos, pagaConserto, trava, vilaDaSala } from './vila.js';

const { sin, cos, hypot, min, max, random, round, PI } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
/** Perto da vila o relogio do proximo ataque anda; ele toca de surpresa a cada 18 a 26 minutos. */
const PERTO = 85, ESPERA = [18 * 60, 26 * 60], NIVEL_SURPRESA = 4;
const COR_FESTA = ['#ffd24a', '#ff7a5a', '#8fe08a', '#6fc8ff', '#e88bb0', '#c07bff'];
const lista = (o) => Object.entries(o).map(([k, n]) => (k === 'ouro' ? `${n} de ouro` : `${n} ${MATERIAIS[k].nome.toLowerCase()}`)).join(', ');

export class Fortaleza {
  constructor(jogo) { this.j = jogo; this.n = niveisValidos(null); this.c = null; this.v = null; this.falta = this._sorteio(); this.visto = PORTOES.map(() => 100); }
  _sorteio() { return ESPERA[0] + random() * (ESPERA[1] - ESPERA[0]); }
  iniciar() { this.cena ||= new CenaVila(this.j.cena, this.j.mundo, this.j.ef); this.c = this.v = null; this.falta = this._sorteio(); this.recalcular(true); }
  parar() { this.c = this.v = null; this.cena?.limpar(); }

  // ---------------------------------------------------------------- niveis
  /** O que a sala inteira enxerga: o melhor nivel de cada obra entre quem esta junto. */
  recalcular(comeco = false) {
    if (!this.cena || !this.j.heroi) return; const j = this.j, n = vilaDaSala([j.heroi.vila.n, ...[...j.outros.values()].map((o) => o.info?.vila)]), igual = this.feita && Object.keys(n).every((k) => n[k] === this.n[k]); j.sim?.definirVila(n); if (igual) return;
    this.n = n; this.feita = true; muro.nivel = n.muralha; muro.torres = n.torres; this.cena.definir(n); const caixas = [];
    for (const k in OBRA_EM) if (k !== 'horta') { const o = OBRA_EM[k]; caixas.push(n[k] ? { x: o.x, z: o.z, r: Math.atan2(-o.x, -o.z), hw: o.caixa[0], hd: o.caixa[1] } : { x: o.x, z: o.z, raio: 0.9 }); }
    caixas.push({ x: PRANCHETA.x, z: PRANCHETA.z, raio: 0.75 }); if (n.horta === 3) { const o = OBRA_EM.horta, r = Math.atan2(-o.x, -o.z); caixas.push({ x: o.x + 3 * cos(r) - 1.5 * sin(r), z: o.z - 3 * sin(r) - 1.5 * cos(r), raio: 1.35 }); }
    if (n.centro >= 3) caixas.push({ x: 0, z: 0, raio: 1.62 }); if (n.centro >= 2) for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; caixas.push({ x: cos(a) * 5.6, z: sin(a) * 5.6, raio: 0.2 }); } if (n.centro >= 4) for (let i = 0; i < 6; i++) { const a = (i * PI) / 3 + PI / 6; caixas.push({ x: sin(a) * 3.45, z: cos(a) * 3.45, raio: 0.6 }); }
    solidos('obras', caixas); if (!comeco && j.eu && !dentroDeCasa(j.eu.x)) colidir(j.eu, 0.35);
  }
  get titulo() { return TITULOS_VILA[this.n.centro]; }

  // ---------------------------------------------------------------- doar e construir
  doar(obra) {
    const j = this.j, h = j.heroi, t = trava(h.vila, obra); if (t) return t; const r = doarDoHeroi(h, obra); if (!Object.keys(r.usou).length) return 'Você não tem nada do que falta';
    som('moeda'); j.rede.enviar('vl', { o: obra, u: r.usou }); j.mundao.doou(obra, r.usou); this._doou(obra, r, null); return '';
  }
  receber(d, o) { const h = this.j.heroi, r = doacaoDaRede(h.vila, d); if (h.mundao?.base) doacaoDaRede(h.mundao.base, d); if (r) this._doou(r.obra, r, o); } // o que outra pessoa doou, ela mesma leva para o Mundao
  _doou(obra, r, quem) {
    const j = this.j, nome = OBRAS[obra].nome; if (quem) j.ui.mensagem(null, `${quem.info?.nome || 'Alguém'} doou ${lista(r.usou)} para ${nome}`);
    if (r.subiu) { j.aventura.evento('obra', obra); this.recalcular(); this._festa(obra, r.subiu); j.rede.anunciar(); } salvar(j.heroi); j.ui.marcar();
  }
  lugarDa(obra) { return OBRA_EM[obra] || (obra === 'centro' ? { x: 0, z: 0 } : PORTOES[1]); }
  _festa(obra, n) {
    const j = this.j, p = this.lugarDa(obra), O = OBRAS[obra]; som('nivel'); som('missao'); j.ui.banner(n > 1 ? `${O.nome}: nível ${n}` : `${O.nome}: pronta!`, obra === 'centro' ? `Agora aqui é ${TITULOS_VILA[n]} · ${O.faz[n - 1]}` : O.faz[n - 1]);
    const pontos = obra === 'muralha' || obra === 'torres' || obra === 'armadilhas' ? PORTOES : [p, p, p]; pontos.forEach((q, i) => { for (let k = 0; k < 4; k++) j.apos(0.25 * i + k * 0.38, () => { const x = q.x + (random() - 0.5) * 7, z = q.z + (random() - 0.5) * 7, y = altura(q.x, q.z) + 5 + random() * 4, c = COR_FESTA[(i * 2 + k) % 6]; j.ef.jato({ x, y, z, n: 34, cor: c, vel: 5.5, vida: 1, tam: 0.24, grav: 4, freio: 1.4 }); som('estalo', dist(j.eu, q)); }); j.ef.poeira(q.x, q.z, 26, 1.6); });
  }
  colher() {
    const j = this.j, h = j.heroi, r = colherHorta(h.vila, Date.now()); if (!r) return; som('colher'); j._agir('colher', 0.9, () => {}); for (const [k, n] of Object.entries(r)) j._soltar({ tipo: 'mat', id: k, n }, j.eu.x + (random() - 0.5) * 2, j.eu.z + (random() - 0.5) * 2); j.ef.curar(j.eu.x, j.eu.y, j.eu.z, '#9be07a'); salvar(h);
  }
  beber() { const j = this.j, e = j.eu, a = aguaDa(this.n.centro); som('pocao'); j.curar(j.ficha.vidaMax); e.mana = j.ficha.manaMax; j.ef.curar(e.x, e.y, e.z, '#8fd0ff'); if (a && !j.social.duelo) { j.ativar(a); j.ui.aviso(`A água da ${this.n.centro >= 3 ? 'fonte' : 'vila'} deu +${a.bonus.xp}% de XP`, 'bom'); } }
  consertar(i) {
    const j = this.j, k = pagaConserto(j.heroi, this.n.muralha); if (!k) { som('erro'); return j.ui.aviso('Precisa de 1 madeira ou 1 pedra', 'ruim'); }
    if (j.eu.acao) return; j._agir('minerar', 0.62, () => { som('martelo'); const p = i < 0 ? { x: 0, z: 0 } : PORTOES[i]; j.ef.jato({ x: j.eu.x + sin(j.eu.r) * 0.9, y: j.eu.y + 0.9, z: j.eu.z + cos(j.eu.r) * 0.9, n: 14, cor: '#ffd27a', vel: 3, vida: 0.4, tam: 0.12 }); if (dist(p, j.eu) < 9) { j.heroi.materiais[k]--; j.ui.marcar(); if (j.mando) j.sim.consertar(j.eu.id, i); else j.rede.enviar('cs', i, j.rede.anfitriao); } });
  }
  _estado() { const c = this.c; return c ? { luta: true, portoes: c.portoes, guardas: c.guardas, praca: c.praca } : this.v ? { luta: false, portoes: this.v[1], guardas: null, praca: this.v[0] } : null; }

  // ---------------------------------------------------------------- o que da para fazer perto
  perto(por) {
    const j = this.j, h = j.heroi, e = j.eu, v = this._estado(), k = pagaConserto(h, this.n.muralha), custo = k ? ` (1 ${MATERIAIS[k].nome.toLowerCase()})` : '';
    if (this.n.muralha && v) PORTOES.forEach((g, i) => { if (v.portoes[i] < 100) por(hypot(e.x, e.z) < MURO.raio ? noPortao(g, -1.4, limitar(-e.x * sin(g.a) + e.z * cos(g.a), -2.4, 2.4)) : noPortao(g, 1.4, 0), 2.6, `Consertar o ${g.nome} · ${v.portoes[i]}%${custo}`, () => this.consertar(i), 0.5); });
    if (v && v.praca < 100) por({ x: 0, z: 0 }, 5, `Consertar a praça · ${v.praca}%${custo}`, () => this.consertar(-1), v.luta ? 1 : 0);
    const f = this.n.centro >= 3 ? 'da fonte' : 'do poço'; por({ x: 0, z: 0 }, 2.6, `Beber água ${f}`, () => this.beber());
    for (const o in OBRA_EM) { const p = OBRA_EM[o], r = Math.atan2(-p.x, -p.z), fr = this.n[o] ? p.caixa[1] + 1.1 : 1.3, q = { x: p.x + sin(r) * fr, z: p.z + cos(r) * fr }; if (o === 'horta' && hortaPronta(h.vila, Date.now())) por(p, 4.6, 'Colher a horta', () => this.colher(), 3); else por(q, 2.4, this.n[o] ? `${OBRAS[o].nome} · nível ${this.n[o]}` : `Construir: ${OBRAS[o].nome}`, () => { som('clique'); j.ui.abrir('obras', { obra: o }); }); }
    por(PRANCHETA, 2, 'Ver as obras da vila', () => { som('clique'); j.ui.abrir('obras'); });
  }

  // ---------------------------------------------------------------- ataque
  /** Alguem tocou a corneta. */
  tocar(nivel) { const j = this.j; if (this.c) return; som('sino'); if (j.mando) j.sim.atacarVila(limitar(nivel | 0, 1, 50)); else j.rede.enviar('at', nivel, j.rede.anfitriao); }
  /** Da fotografia do anfitriao: `c` durante o ataque, `v` com o que ficou quebrado. */
  foto(f) {
    const c = f.c; if (Array.isArray(c)) { this.bruto = c; const [fase, nivel, onda, de, restam, seg, praca, portoes, guardas, portas] = c; this.c = { luta: fase === 1, nivel, onda, de, restam, seg, praca, portoes, guardas, portas }; this.v = null; portoes.forEach((p, i) => { if (p < this.visto[i]) { this.cena.bateu(i); const g = PORTOES[i]; if (dist(g, this.j.eu) < 40 && random() < 0.5) this.j.ef.poeira(g.x, g.z, 3, 0.7); } this.visto[i] = p; }); if (praca < (this.vp ?? 100)) { this.vpT = this.j.t; } this.vp = praca; }
    else { this.c = null; this.bruto = null; this.v = Array.isArray(f.v) ? f.v : null; this.vp = 100; }
  }
  evento(d) {
    const j = this.j, e = j.eu, ui = j.ui, onde = (l) => l.map((i) => PORTOES[i]?.nome.replace('Portão ', '')).filter(Boolean).join(' e '), longe = hypot(e.x, e.z);
    if (d.fase === 'inicio') { som('sino'); j.apos(0.6, () => som('sino')); ui.banner('A vila vai ser atacada!', `Nível ${d.nivel} · vêm pelo ${this.n.muralha ? 'portão' : 'lado'} ${onde(d.portas)} · prepare-se!`); j.ef.tremer(0.25); }
    else if (d.fase === 'onda') { ui.banner(d.chefe ? 'Última onda!' : `Onda ${d.onda} de ${d.de}`, `Pelo lado ${onde(d.portas)}`); som(d.chefe ? 'rugido' : 'grito', max(0, longe - 40)); }
    else if (d.fase === 'limpa') { ui.aviso(`Onda ${d.onda} vencida! A próxima vem pelo lado ${onde(d.portas)}`, 'bom'); som('missao'); }
    else if (d.fase === 'quebrou') { const g = PORTOES[d.i]; if (!g) return; som('impacto', dist(g, e)); ui.aviso(`O ${g.nome} caiu! Conserte com ${this.n.muralha >= 3 ? 'pedra' : 'madeira'}`, 'ruim'); j.ef.poeira(g.x, g.z, 40, 1.8); j.ef.jato({ x: g.x, y: 1.6, z: g.z, n: 40, cor: '#8a5c38', vel: 7, vida: 1.1, tam: 0.3, brilho: false, chao: true }); if (dist(g, e) < 30) j.ef.tremer(0.6); }
    else if (d.fase === 'guarda') { j.ef.poeira(d.x, d.z, 8, 0.8); }
    else if (d.fase === 'seta') this._seta(d);
    else if (d.fase === 'lanca') { const g = this.cena.guardas[d.i], a = j.inimigos.get(d.a); if (g) { g.acao = { anim: d.longe ? 'arremesso' : 'est', t: 0, dur: 0.5 }; g.tr = d.a && a ? Math.atan2(a.x - g.x, a.z - g.z) : g.tr; if (d.longe && a) this._voa('lanca', { x: g.x, y: g.y + 1.2, z: g.z }, a, 24); else if (a) { j.apos(0.2, () => j.ef.jato({ x: a.x, y: a.y + a.topo * 0.5, z: a.z, n: 6, cor: '#ffe9b0', vel: 2.6, vida: 0.3, tam: 0.12 })); } if (dist(g, e) < 26) som('corte', dist(g, e)); } }
    else if (d.fase === 'estouro') this._estouro(d);
    else if (['venceu', 'perdeu', 'sumiu'].includes(d.fase)) this._fim(d);
  }
  _voa(tipo, de, alvo, vel) { const j = this.j, o = j.ef.projetil(tipo), y1 = alvo.y + alvo.topo * 0.5, dx = alvo.x - de.x, dz = alvo.z - de.z, m = hypot(dx, dz), T = max(0.08, m / vel); o.position.set(de.x, de.y, de.z); this.voando ||= []; this.voando.push({ o, de, alvo, T, t: 0, y1 }); }
  _seta(d) {
    const j = this.j, T = TORRES[d.t], n = this.n.torres; if (!T || !Array.isArray(d.a)) return; const l = d.a.map((id) => j.inimigos.get(id)).filter(Boolean); if (!l.length) return; const p = this.cena.disparo(d.t, l[0]); if (!p || dist(T, j.eu) > 90) return;
    if (n >= 5) { let a = p; for (const i of l) { const b = { x: i.x, y: i.y + i.topo * 0.5, z: i.z }; j.ef.raio(a, b, '#a9e4ff'); j.ef.jato({ ...b, n: 12, cor: '#bfeaff', vel: 3, vida: 0.4, tam: 0.18 }); a = b; } som('raio', dist(T, j.eu)); return; }
    this._voa(n === 3 ? 'fogo' : n === 4 ? 'lanca' : 'flecha', p, l[0], n === 4 ? 40 : 30); som('flecha', dist(T, j.eu));
  }
  _estouro(d) {
    const j = this.j, e = j.eu, x = +d.x, z = +d.z, m = hypot(e.x - x, e.z - z), i = j.inimigos.get(d.id); j.ef.explosao(x, altura(x, z) + 0.8, z, d.r, '#ff8a2c'); j.ef.jato({ x, y: altura(x, z) + 0.8, z, n: 50, cor: '#ffb04a', vel: 9, vida: 0.8, tam: 0.4, grav: 6 }); j.ef.poeira(x, z, 26, 2); som('impacto', m); som('fogo', m); if (m < 30) j.ef.tremer(0.7 * (1 - m / 34));
    if (i) { j._tirar(i); j.inimigos.delete(d.id); } if (m < d.r && !d.amigo) j.receber(min(+d.d || 0, 1e6), limitar(d.n | 0, 1, 60), 'fogo', x, z, 4);
  }
  _fim(d) {
    const j = this.j, h = j.heroi, v = h.vila, estava = Array.isArray(d.quem) && d.quem.includes(j.eu.id), nv = limitar(d.nivel | 0, 1, 50); this.falta = this._sorteio();
    if (d.fase === 'sumiu') { if (estava) j.ui.banner('Os invasores foram embora', 'Ninguém ficou para defender, mas nada foi perdido'); return; }
    if (d.fase === 'perdeu') { j.ui.banner('Tomaram a praça!', 'A vila se conserta sozinha. Reforce as obras e tente de novo'); som('morte'); if (estava) j.dar({ xp: round((10 + nv * 6) * (d.onda || 1)), ouro: round((8 + nv * 3) * (d.onda || 1)) }); return; }
    som('nivel'); som('missao'); for (let k = 0; k < 10; k++) j.apos(k * 0.22, () => { const a = random() * 6.28, r = 4 + random() * 16; j.ef.jato({ x: sin(a) * r, y: 7 + random() * 4, z: cos(a) * r, n: 36, cor: COR_FESTA[k % 6], vel: 6, vida: 1.1, tam: 0.26, grav: 4, freio: 1.4 }); som('estalo', hypot(j.eu.x, j.eu.z)); });
    if (!estava) return j.ui.banner('A vila resistiu!', 'Os invasores fugiram'); v.vitorias++; const novo = nv > v.recorde; v.recorde = max(v.recorde, nv); const inteira = d.praca >= 0.995, bom = 1 + (d.inteiros || 0) * 0.08 + (inteira ? 0.25 : 0), f = j.ficha;
    j.dar({ xp: round((60 + nv * 26) * d.de * 0.5 * bom), ouro: round((40 + nv * 16) * d.de * 0.5 * bom * f.ouro), item: criarItem({ nivel: nv, raridade: sortearRaridade(f.sorte + 60 + d.de * 10, random, inteira ? 2 : 1) }) });
    for (const [k, n] of Object.entries({ madeira: 4 + d.de * 2, pedra: 3 + d.de * 2, minerio: nv >= 8 ? 2 + (d.de >> 1) : 0, cristal: nv >= 18 ? d.de - 2 : 0 })) if (n) j._soltar({ tipo: 'mat', id: k, n }, j.eu.x + (random() - 0.5) * 3, j.eu.z + (random() - 0.5) * 3);
    j.ui.banner(inteira ? 'Defesa perfeita!' : 'A vila resistiu!', novo ? `Novo recorde: ataque de nível ${nv}` : `${v.vitorias} ${v.vitorias === 1 ? 'vitória' : 'vitórias'} defendendo a vila`); j.aventura.evento('defender', nv); j.pontuar?.(20 + nv * 2); salvar(h);
  }

  // ---------------------------------------------------------------- cada quadro
  quadro(dt) {
    const j = this.j, e = j.eu, gente = [e, ...j.outros.values()].filter((p) => !dentroDeCasa(p.x)); this.cena.quadro(dt, { eu: e, perto: this.v || this.c || this.n.muralha ? gente : [], v: this._estado() });
    for (const f of this.voando || []) { f.t += dt / f.T; const k = min(1, f.t), a = f.alvo, x = f.de.x + (a.x - f.de.x) * k, y = f.de.y + (f.y1 - f.de.y) * k, z = f.de.z + (a.z - f.de.z) * k; f.o.lookAt(x + (a.x - f.de.x), y + (f.y1 - f.de.y), z + (a.z - f.de.z)); f.o.position.set(x, y, z); j.ef.rastroProjetil(f.o, dt); if (f.t >= 1) { j.ef.soltar(f.o); j.ef.jato({ x, y, z, n: 6, cor: '#ffe0a0', vel: 2.4, vida: 0.3, tam: 0.14 }); f.fim = true; } } if (this.voando) this.voando = this.voando.filter((f) => !f.fim);
    if (!j.mando || this.c || this.n.muralha < 1 || j.heroi.vila.sossego || j.horda || j.emCena || j.social.duelo) return; const alguem = gente.some((p) => hypot(p.x, p.z) < PERTO); if (!alguem || j.heroi.nivel < NIVEL_SURPRESA) return;
    this.falta -= dt; if (this.falta <= 0) { this.falta = this._sorteio(); const ns = [j.heroi.nivel, ...[...j.outros.values()].map((o) => o.nivel || o.info?.nivel || j.heroi.nivel)]; j.sim.atacarVila(round(ns.reduce((a, b) => a + b, 0) / ns.length)); }
  }
  /** Setas para os portoes da vez. */
  alvos() { const c = this.c; return c ? c.portas.map((i) => ({ x: PORTOES[i].x, z: PORTOES[i].z, r: 8, cor: '#ff6a4a' })) : []; }
  /** Quem esta longe corre para defender. */
  voltar() { const j = this.j; if (!this.c || j.coleta || !j.eu.vivo) return; som('portal'); j.irPara(0, 8.5); j.ef.pilar(j.eu.x, j.eu.z, 1.2, '#6fd8ff', 1); }
}
export { ALTO_TORRE };
