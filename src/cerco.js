// O ataque a vila: quem vem, por qual portao, o que quebra e quem ajuda a defender.
// Roda dentro da Simulacao, so no aparelho do anfitriao, sem nada de tela. Os numeros das obras ficam em vila.js.
import { BANDOS, INIMIGOS, bandosDoNivel } from './dados.js';
import { fichaInimigo, limitar, sortear } from './regras.js';
import { MURO, PORTOES, TORRES, dentroDeCasa, mover, noPortao } from './terreno.js';
import { CONSERTO, ESTACAS, GUARDA_VILA, TORRE, VIDA_PORTAO, VIDA_PRACA, niveisValidos } from './vila.js';

const { hypot, min, max, atan2, cos, sin, abs, ceil } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z), R = MURO.raio;
/** O chefe do ataque vem sozinho longe de casa: menos vida que no covil dele. */
const CHEFE_MAGRO = 0.4;
export const AVISO = 32, ENTRE = 8, PERTO_DA_VILA = 135;
const CHEFES = [[9, 'rei_goblin'], [14, 'lorde_ossos'], [20, 'ent_anciao'], [27, 'yeti_colossal'], [34, 'colosso'], [99, 'dragao']];
export const chefeDoAtaque = (nivel) => CHEFES.find(([n]) => nivel < n)[1];
/** Quantas ondas: cresce com a praca. */
export const ondasDe = (centro) => 3 + (centro >= 2) + (centro >= 4);
/** Fica guardado entre um ataque e outro: o que foi quebrado se conserta aos poucos. */
export const defesaNova = () => ({ portoes: PORTOES.map(() => 1), praca: 1 });
/** Descanso: a vila arruma a casa. */
export function descansar(def, oficina, dt) { const v = CONSERTO.descanso[oficina] * dt; def.praca = min(1, def.praca + v * 2); for (let i = 0; i < def.portoes.length; i++) def.portoes[i] = min(1, def.portoes[i] + v); }

export class Cerco {
  /** `retoma` e o que veio na fotografia do anfitriao antigo. */
  constructor(sim, { nivel, vila, defesa, retoma = null }) {
    this.sim = sim; this.nivel = limitar(Math.round(nivel) || 1, 1, 50); this.v = niveisValidos(vila); this.defesa = defesa; this.ref = fichaInimigo('goblin', this.nivel, sim.dificuldade, 1);
    this.de = ondasDe(this.v.centro); this.onda = 0; this.fase = 'aviso'; this.prox = sim.t + AVISO; this.serie = 0; this.quem = new Set(); this.sozinha = 0; this.restam = 0; this.portas = [];
    const mp = this.ref.dano * VIDA_PORTAO[this.v.muralha], mc = this.ref.dano * VIDA_PRACA[this.v.centro];
    this.portoes = PORTOES.map((g, i) => ({ i, g, max: mp, vida: mp * defesa.portoes[i], bateu: -99 })); this.praca = { max: mc, vida: mc * max(0.35, defesa.praca), bateu: -99 };
    this.guardas = Array.from({ length: this.v.quartel }, (_, i) => { const g = PORTOES[i % PORTOES.length], p = noPortao(g, -4, 1.6); return { id: `g${i}`, guarda: true, ...p, r: g.r, vel: 0, max: this.ref.dano * GUARDA_VILA.vida, vida: this.ref.dano * GUARDA_VILA.vida, cai: 0, recarga: 0, bate: 0, raio: 0.35 }; });
    this.tiros = TORRES.map((_, i) => sim.t + (i % 5) * 0.45); if (retoma) this._retomar(retoma); else this._sortear();
  }
  get aberta() { return !this.v.muralha; }
  /** O portao deixa passar? */
  livre(i) { return this.aberta || this.portoes[i].vida <= 0; }
  _sortear() { const n = this.onda + 1, quantas = n >= 3 || this.v.centro >= 3 ? 2 : 1, l = PORTOES.map((_, i) => i); this.portas = []; while (this.portas.length < min(quantas, l.length)) this.portas.push(...l.splice(Math.floor(this.sim.rng() * l.length), 1)); }
  _retomar(c) {
    const [fase, , onda, de, , prox, praca, g, , portas] = c; this.fase = fase === 1 ? 'luta' : 'aviso'; this.onda = onda; this.de = de; this.prox = prox ? this.sim.t + prox : 0; this.praca.vida = (this.praca.max * praca) / 100; this.portoes.forEach((p, i) => { p.vida = (p.max * (g[i] ?? 100)) / 100; }); this.portas = Array.isArray(portas) ? portas.filter((i) => PORTOES[i]) : []; if (!this.portas.length) this._sortear();
  }
  /** Quem esta na vila, contando quem caiu e quem entrou em casa. */
  _gente() { return [...this.sim.jogadores.values()].filter((j) => dentroDeCasa(j.x) || hypot(j.x, j.z) < PERTO_DA_VILA); }

  portaPerto(p) { let m = 0; PORTOES.forEach((g, i) => { if (dist(g, p) < dist(PORTOES[m], p)) m = i; }); return m; }

  // ---------------------------------------------------------------- ondas
  _nascer() {
    const s = this.sim, n = ++this.onda, js = max(1, this._gente().length), ultima = n === this.de, bando = [...BANDOS[sortear(bandosDoNivel(this.nivel), s.rng)], 'goblin', 'goblin'], quantos = min(24, Math.round(3 + n * 1.4 + (js - 1) * 2.4 + this.v.centro * 0.9 + this.v.torres * 1.1 + this.v.quartel * 0.7)); this.prox = 0;
    const por = (tipo, porta, extra = {}) => { const g = PORTOES[porta], p = noPortao(g, 27 + s.rng() * 9, (s.rng() - 0.5) * 15), q = noPortao(g, 26, 0); mover(q, p.x, p.z, 0.6); return s.criar(`v${n}_${++this.serie}`, tipo, extra.nivel || this.nivel, q.x, q.z, { cerco: true, porta, ...extra }); };
    for (let i = 0; i < quantos; i++) por(sortear(bando, s.rng), this.portas[i % this.portas.length], { elite: i === 0 && n > 1 && !ultima });
    const bombas = n < 2 ? 0 : min(4, n - 1 + (js > 2 ? 1 : 0)); for (let i = 0; i < bombas; i++) por('goblin_bomba', this.portas[i % this.portas.length]);
    if (this.v.muralha > 0 && n >= 3 - (this.v.muralha > 2 ? 1 : 0)) for (const p of this.portas) por('ariete', p);
    if (ultima) { if (this.v.centro >= 1 || this.nivel >= 8) { const c = por(chefeDoAtaque(this.nivel), this.portas[0]); c.vida = c.vidaMax = Math.round(c.vidaMax * CHEFE_MAGRO); } else por('goblin', this.portas[0], { elite: true, nivel: this.nivel + 1 }); }
    s.emitir('cerco', { fase: 'onda', onda: n, de: this.de, portas: this.portas, chefe: ultima });
  }
  passo(dt) {
    const s = this.sim, gente = this._gente(); this.sozinha = gente.length ? 0 : this.sozinha + dt; if (this.sozinha > 25) return this._fim('sumiu');
    for (const j of gente) if (hypot(j.x, j.z) < 90) this.quem.add(j.id); this.restam = 0; for (const e of s.inimigos.values()) if (e.cerco) this.restam++;
    if (this.fase === 'aviso' && s.t >= this.prox) this.fase = 'luta';
    if (this.fase === 'luta') {
      if (this.prox) { if (s.t >= this.prox) this._nascer(); }
      else if (!this.restam) { if (this.onda >= this.de) return this._fim('venceu'); this._sortear(); this.prox = s.t + ENTRE; s.emitir('cerco', { fase: 'limpa', onda: this.onda, de: this.de, portas: this.portas }); }
    }
    this._torres(); this._estacas(dt); this._guardas(dt); const of = CONSERTO.briga[this.v.oficina]; if (of) for (const p of [...this.portoes, this.praca]) if (p.vida > 0 && s.t - p.bateu > 6) p.vida = min(p.max, p.vida + p.max * of * dt);
  }
  /** fase: 'venceu', 'perdeu' ou 'sumiu' (ninguem apareceu: os invasores vao embora sem levar nada). */
  _fim(fase) {
    const s = this.sim; this.portoes.forEach((p, i) => { this.defesa.portoes[i] = p.max ? max(0, p.vida / p.max) : 1; }); this.defesa.praca = max(0, this.praca.vida / this.praca.max);
    for (const e of [...s.inimigos.values()]) if (e.cerco) s.inimigos.delete(e.id); s.cerco = null;
    s.emitir('cerco', { fase, onda: this.onda, de: this.de, nivel: this.nivel, inteiros: this.aberta ? 0 : this.portoes.filter((p) => p.vida > 0).length, praca: this.defesa.praca, quem: [...this.quem] });
  }

  // ---------------------------------------------------------------- o que cada inimigo quer
  /** Ponto da porta mais perto de quem esta batendo nela. */
  _naPorta(i, e) { const g = PORTOES[i], c = cos(g.a), k = sin(g.a), l = limitar(-e.x * k + e.z * c, -MURO.vao + 0.5, MURO.vao - 0.5), lado = hypot(e.x, e.z) < R ? -1 : 1; return { ...noPortao(g, lado * 0.5, l), estrutura: 'portao', i, raio: 0.35 }; }
  _porOnde(e, alvo) { // atravessa pelo portao aberto, primeiro na frente dele e depois do outro lado
    const g = PORTOES[e.porta], lado = hypot(e.x, e.z) < R ? -1 : 1, l = abs(-e.x * sin(g.a) + e.z * cos(g.a)), longe = abs(hypot(e.x, e.z) - R), perto = l < MURO.vao - 0.7 && longe < 7 && e.x * cos(g.a) + e.z * sin(g.a) > 0; return { ...noPortao(g, perto ? -lado * 4 : lado * 4.5, 0), passagem: true, raio: 0, alvo };
  }
  alvo(e, js) {
    const s = this.sim, dentro = hypot(e.x, e.z) < R; if (!this.livre(e.porta)) { const q = this.portas.find((i) => this.livre(i)); if (q !== undefined && !dentro && !e.d.soObra && dist(e, PORTOES[q]) < 40) e.porta = q; } const aberto = this.livre(e.porta); let melhor = null, nota = 0;
    if (!e.d.soObra) for (const j of this.guardas.length ? [...js, ...this.guardas.filter((g) => g.vida > 0)] : js) {
      const d = dist(j, e), odio = e.odio.get(j.id) || 0, ve = (e.d.chefe ? 14 : e.d.tiro ? 13 : 7.5) + (odio ? 6 : 0); if (d > (j.furtivo ? 2.5 : ve)) continue;
      const mesmo = this.aberta || hypot(j.x, j.z) < R === dentro; if (!mesmo && !aberto && !(e.d.tiro && !e.d.chefe)) continue; const n = (1 + min(3, odio / (e.vidaMax * 0.1 + 1))) / (2 + d); if (n > nota) { nota = n; melhor = j; }
    }
    if (melhor && !e.d.bomba) { const mesmo = this.aberta || hypot(melhor.x, melhor.z) < R === dentro; return mesmo || (e.d.tiro && !e.d.chefe) ? melhor : this._porOnde(e, melhor); }
    if (!dentro && !this.aberta) return aberto ? this._porOnde(e) : this._naPorta(e.porta, e);
    return { x: 0, z: 0, estrutura: 'praca', raio: 1.5 };
  }
  /** Golpe numa obra ou num guarda. */
  bater(e, alvo, dano) {
    if (alvo.guarda) { const g = this.guardas.find((q) => q.id === alvo.id); if (!g || g.vida <= 0) return; g.vida -= dano; if (g.vida <= 0) { g.vida = 0; g.cai = this.sim.t + GUARDA_VILA.volta; this.sim.emitir('cerco', { fase: 'guarda', x: g.x, z: g.z }); } return; }
    const p = alvo.estrutura === 'praca' ? this.praca : this.portoes[alvo.i]; if (!p || p.vida <= 0) return; p.vida -= dano * (alvo.estrutura === 'praca' ? min(2.5, e?.d.quebra || 1) : e?.d.quebra || 1); p.bateu = this.sim.t; if (p.vida > 0) return;
    p.vida = 0; if (p === this.praca) return this._fim('perdeu'); this.sim.emitir('cerco', { fase: 'quebrou', i: p.i });
  }
  /** O goblin do barril chegou, ou morreu antes: explode do mesmo jeito. */
  estourar(e, alvo = null) {
    const s = this.sim, r = 3.6; if (alvo) this.bater(null, alvo, this.ref.dano * e.d.bomba); s.inimigos.delete(e.id); s.emitir('cerco', { fase: 'estouro', x: e.x, z: e.z, r, d: Math.round(this.ref.dano * 2.2), n: this.nivel, id: e.id, amigo: !alvo });
    if (!alvo) for (const o of [...s.inimigos.values()]) if (o.cerco && o !== e && dist(o, e) < r + o.raio) { for (const q of e.quem) o.quem.add(q); s._ferir(o, this.ref.vida * (o.d.chefe ? 0.5 : 0.85)); }
  }

  // ---------------------------------------------------------------- quem defende
  _torres() {
    const n = this.v.torres, s = this.sim; if (!n || !this.restam) return;
    TORRES.forEach((t, i) => {
      if (s.t < this.tiros[i]) return; let a = null, m = TORRE.alcance; for (const e of s.inimigos.values()) if (e.cerco) { const d = dist(e, t); if (d < m) { m = d; a = e; } } if (!a) { this.tiros[i] = s.t + 0.5; return; }
      this.tiros[i] = s.t + TORRE.cada * (0.9 + s.rng() * 0.2); const l = [a]; if (TORRE.pula[n]) for (const e of s.inimigos.values()) if (e.cerco && e !== a && l.length <= TORRE.pula[n] && dist(e, a) < 6) l.push(e);
      s.emitir('cerco', { fase: 'seta', t: i, a: l.map((e) => e.id) }); l.forEach((e, k) => s._ferir(e, this.ref.vida * TORRE.dano[n] * (k ? 0.55 : 1)));
    });
  }
  _estacas(dt) {
    const n = this.v.armadilhas, s = this.sim; if (!n) return; for (const e of [...s.inimigos.values()]) if (e.cerco) { const f = hypot(e.x, e.z) - R; e.preguica = 1; if (f < MURO.meio || f > ESTACAS.fundo) continue; const g = PORTOES[e.porta]; if (abs(-e.x * sin(g.a) + e.z * cos(g.a)) > ESTACAS.lado) continue; e.preguica = ESTACAS.lento[n]; s._ferir(e, this.ref.vida * ESTACAS.dps[n] * dt * (e.d.chefe ? 0.6 : 1)); }
  }
  _guardas(dt) {
    const s = this.sim, G = GUARDA_VILA; this.guardas.forEach((g, i) => {
      g.vel = 0; if (g.vida <= 0) { if (s.t < g.cai) return; g.vida = g.max; Object.assign(g, noPortao(PORTOES[i % PORTOES.length], -9, 0)); }
      if (g.vida < g.max && s.t - (g.levou || 0) > 4) g.vida = min(g.max, g.vida + g.max * 0.02 * dt);
      let a = null, m = 26; for (const e of s.inimigos.values()) if (e.cerco) { const d = dist(e, g) - (hypot(e.x, e.z) < R ? 8 : 0); if (d < m) { m = d; a = e; } }
      const porta = this.portas[i % max(1, this.portas.length)] ?? i % PORTOES.length, posto = noPortao(PORTOES[porta], -3.2, (i % 2 ? 1 : -1) * (0.9 + (i >> 1) * 0.6)), fora = a && hypot(a.x, a.z) > R, d = a ? dist(a, g) : 99;
      if (a && d < G.alcance) { g.r = atan2(a.x - g.x, a.z - g.z); if (s.t > g.recarga) { g.recarga = s.t + G.cada * (0.9 + s.rng() * 0.2); g.bate = s.t; const longe = d > 2.8; s.emitir('cerco', { fase: 'lanca', x: +g.x.toFixed(1), z: +g.z.toFixed(1), i, a: a.id, longe }); s._ferir(a, this.ref.vida * G.dano); if (s.inimigos.has(a.id) && !a.odio.has(g.id)) a.odio.set(g.id, 0.5); } if (d > 2.2 && !fora) this._andar(g, a, G.vel * 0.8, dt); return; }
      const vai = a && !fora ? a : posto; if (dist(vai, g) > 0.5) this._andar(g, vai, G.vel, dt); else g.r = PORTOES[porta].r;
    });
  }
  _andar(g, p, vel, dt) { const a = atan2(p.x - g.x, p.z - g.z), x = g.x, z = g.z, q = min(vel * dt, dist(p, g)); const v = g.torto > this.sim.t ? a + g.lado : a; mover(g, g.x + sin(v) * q, g.z + cos(v) * q, 0.35); const f = hypot(g.x - x, g.z - z); if (f < q * 0.35) { g.torto = this.sim.t + 0.6; g.lado = this.sim.rng() < 0.5 ? 1.3 : -1.3; } g.vel = f / dt; g.r = v; }
  /** Uma pessoa martelou o portao (i) ou a praca (-1). */
  consertar(quem, i) { const j = this.sim.jogadores.get(quem), p = i < 0 ? this.praca : this.portoes[i]; if (!j || !p || !p.max || dist(j, i < 0 ? { x: 0, z: 0 } : PORTOES[i]) > 9 || this.sim.t < (j.martelo || 0)) return false; this.sim.jogador(quem, { martelo: this.sim.t + 0.7 }); p.vida = min(p.max, p.vida + p.max * CONSERTO.mao); return true; }

  /** Resumo para a rede: [fase, nivel, onda, de, restam, segundos ate a proxima, praca %, [portoes %], [guardas], portas da vez]. */
  foto() { const s = this.sim, pct = (p) => (p.max ? ceil((100 * p.vida) / p.max) : 0); return [this.fase === 'luta' ? 1 : 0, this.nivel, this.onda, this.de, this.restam, this.prox ? max(0, ceil(this.prox - s.t)) : 0, pct(this.praca), this.portoes.map(pct), this.guardas.map((g) => [+g.x.toFixed(2), +g.z.toFixed(2), +g.r.toFixed(2), +g.vel.toFixed(1), pct(g)]), this.portas]; }
}
