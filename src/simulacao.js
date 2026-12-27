// Inimigos, hordas e chefes. Roda so em quem e o anfitriao da sala (ou no jogo solo).
// Nao sabe nada de tela: recebe golpes, anda no tempo e avisa o que aconteceu.
import { Cerco, defesaNova, descansar } from './cerco.js';
import { ARENA, BANDOS, INIMIGOS, bandosDoNivel } from './dados.js';
import { DESCANSO, RODA, lutaDaSemana, naRoda, nivelDaSemana, semanaAgora } from './semanal.js';
import { lerOnda, lutaDe } from './missoes.js';
import { Subsolo } from './masmorra.js';
import { fichaInimigo, limitar, sortear } from './regras.js';
import { ACAMPAMENTOS, dentroDeCasa, mover, profundidade } from './terreno.js';
import { CONSERTO, niveisValidos } from './vila.js';

export const TIPOS = Object.keys(INIMIGOS);
const ACORDA = 72, DORME = 108;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** Bicho do mar so anda onde a agua cobre: quanto maior, mais fundo. */
const fundura = (d) => (!d.agua ? 0 : d.barco ? 2.2 : d.rig === 'kraken' ? 3 : 1.3);
const andar = (e, x, z, raio) => mover(e, x, z, raio, false, fundura(e.d));
export const raioDe = (tipo, elite) => { const d = INIMIGOS[tipo]; return ({ slime: 0.6, lobo: 0.5, javali: 0.55, urso: 0.85, aranha: 0.7, dragao: 1.15, serpente: 0.95, humano: 0.38, ariete: 1.1, caranguejo: 0.55, gaviao: 0.5, morsa: 0.8, aguaviva: 0.5, tubarao: 0.72, salamandra: 0.5, vento: 0.6, mimico: 0.62, mae: 0.72, kraken: 2.1, navio: d.barco === 'navio' ? 4 : 2.3 }[d.rig]) * (d.escala || 1) * (elite ? 1.3 : 1); };

export class Simulacao {
  /** emitir(evento, dados, paraQuem): paraQuem vazio = todos os jogadores. */
  constructor({ dificuldade = 'normal', emitir = () => {}, rng = Math.random } = {}) {
    Object.assign(this, { dificuldade, emitir, rng, t: 0, horda: null, cerco: null, vila: niveisValidos(null), defesa: defesaNova(), serie: 0, proximaRonda: 0 });
    this.jogadores = new Map();
    this.inimigos = new Map();
    this.lutas = new Map();   // brigas de missao: 'missao:etapa' -> estado
    this.porao = new Subsolo(this); // o andar sorteado do elevador, um so por sala
    this.camps = ACAMPAMENTOS.map((def) => ({ def, ativo: false, volta: {} }));
  }
  jogador(id, estado) { this.jogadores.set(id, { ...this.jogadores.get(id), ...estado, id }); }
  sair(id) { this.jogadores.delete(id); for (const e of this.inimigos.values()) e.odio.delete(id); }
  /** Quem os inimigos podem ver: de pe, na rua (ou no fundo do poco) e fora de uma conversa. */
  _vivos() { return [...this.jogadores.values()].filter((j) => j.vivo && !j.cena && !dentroDeCasa(j.x)); }

  criar(id, tipo, nivel, x, z, extra = {}) {
    const perto = Math.max(1, this._vivos().filter((j) => Math.hypot(j.x - x, j.z - z) < 70).length);
    const f = fichaInimigo(tipo, nivel, this.dificuldade, perto), elite = !!extra.elite;
    const vida = Math.round(f.vida * (elite ? 2.4 : 1));
    const e = { id, tipo, d: INIMIGOS[tipo], nivel, x, z, r: this.rng() * 6.28, vel: 0, vida, vidaMax: vida, dano: f.dano * (elite ? 1.35 : 1), elite, raio: raioDe(tipo, elite), casaX: x, casaZ: z, odio: new Map(), quem: new Set(), recarga: this.t + 0.6 + this.rng(), especial: this.t + 4, acao: null, preso: 0, lento: 0, dots: [], fase: 1, rumo: null, ...extra };
    this.inimigos.set(id, e);
    return e;
  }

  // ---------------------------------------------------------------- acampamentos
  _ronda() {
    const js = this._vivos();
    for (const c of this.camps) {
      const { def } = c, d = Math.min(Infinity, ...js.map((j) => dist(j, def)));
      if (d < ACORDA) {
        for (let i = 0; i < def.n + (def.chefe ? 1 : 0); i++) {
          const id = `${def.id}-${i}`, chefe = def.chefe && i === def.n;
          if (this.inimigos.has(id) || (c.volta[i] || 0) > this.t || (c.ativo && d < (chefe ? 30 : 13))) continue;
          const a = this.rng() * 6.28, r = chefe ? 0 : def.raio * (0.3 + 0.7 * this.rng()), p = { x: def.x, z: def.z }, tipo = chefe ? def.chefe : def.tipos[i % def.tipos.length];
          mover(p, def.x + Math.cos(a) * r, def.z + Math.sin(a) * r, 0.6, false, fundura(INIMIGOS[tipo]));
          this.criar(id, tipo, def.nivel + (!chefe && i % 3 === 2 ? 1 : 0), p.x, p.z, { camp: c, indice: i, elite: !chefe && def.nivel > 2 && this.rng() < 0.07 });
        }
        c.ativo = true;
      } else if (c.ativo && d > DORME) {
        c.ativo = false;
        for (let i = 0; i <= def.n; i++) this.inimigos.delete(`${def.id}-${i}`);
      }
    }
  }
  /** Assume a sala no lugar de outro anfitriao, com os inimigos que estavam na tela. */
  adotar(vistos, cerco = null, porao = null) {
    this.porao.retomar(porao);
    if (Array.isArray(cerco) && !this.cerco) this.cerco = new Cerco(this, { nivel: cerco[1], vila: this.vila, defesa: this.defesa, retoma: cerco });
    for (const v of vistos) {
      if (this.inimigos.has(v.id) || v.vida <= 0) continue;
      if (this.cerco && /^v\d+_\d+$/.test(v.id)) { const e = this.criar(v.id, v.tipo, v.nivel, v.x, v.z, { cerco: true, elite: v.elite, porta: this.cerco.portaPerto(v) }); e.vidaMax = v.vidaMax; e.vida = v.vida; this.cerco.serie = Math.max(this.cerco.serie, +v.id.split('_')[1]); continue; }
      const m = /^(\d+)-(\d+)$/.exec(v.id), c = m && this.camps[m[1]];
      if (!c) continue;
      c.ativo = true;
      const e = this.criar(v.id, v.tipo, v.nivel, v.x, v.z, { camp: c, indice: +m[2], elite: v.elite, casaX: c.def.x, casaZ: c.def.z });
      e.vidaMax = v.vidaMax; e.vida = v.vida;
      if (v.bravo) { const j = this._vivos().sort((a, b) => dist(a, v) - dist(b, v))[0]; if (j) e.odio.set(j.id, 1); }
    }
  }

  // ---------------------------------------------------------------- golpes recebidos
  golpe(quem, { id, d, e: efeito }) {
    const x = this.inimigos.get(id);
    if (!x || !(d >= 0) || !Number.isFinite(d)) return;
    x.odio.set(quem, (x.odio.get(quem) || 0) + d); x.quem.add(quem); x.desiste = 0;
    if (efeito) {
      const forca = x.d.chefe ? 0.3 : x.elite ? 0.6 : 1;
      if (efeito.atordoa) { x.preso = Math.max(x.preso, this.t + efeito.atordoa * forca); if (!x.d.chefe) x.acao = null; }
      if (efeito.lento) x.lento = Math.max(x.lento, this.t + efeito.lento * (0.4 + forca * 0.6));
      if (efeito.dps) { x.dots = x.dots.filter((y) => y.quem !== quem || y.cor !== efeito.cor); x.dots.push({ quem, dps: efeito.dps, ate: this.t + 4, cor: efeito.cor }); }
      if (efeito.empurra && !x.d.chefe) { const j = this.jogadores.get(quem); if (j) { const m = dist(x, j) || 1; if (efeito.empurra < 0) efeito.empurra = -Math.min(-efeito.empurra, Math.max(0, m - 1.4)); if (!x.d.barco) andar(x, x.x + ((x.x - j.x) / m) * efeito.empurra, x.z + ((x.z - j.z) / m) * efeito.empurra, x.raio * 0.7); } }
    }
    if (this.t < (x.fragil || 0)) d *= 1.35;
    // Quem esta no mesmo bando entra na briga.
    if (x.camp && !x.d.chefe) for (const o of this.inimigos.values()) if (o.camp === x.camp && !o.d.chefe && !o.odio.size && dist(o, x) < 9) o.odio.set(quem, 1);
    this._ferir(x, d);
  }
  _ferir(x, d) {
    if (x.vida <= 0) return;
    x.vida -= d;
    if (x.vida > 0) {
      if (x.d.rig === 'serpente' && x.fase === 2 && x.vida < x.vidaMax * 0.34) { x.fase = 3; this.emitir('ajuda', { id: x.id }); }
      if (x.d.chefe && x.fase === 1 && x.vida < x.vidaMax * 0.5) { x.fase = 2; x.especial = this.t + 1; this.emitir('furia', { id: x.id, x: x.x, z: x.z }); }
      return;
    }
    x.vida = 0; if (x.d.bomba && x.cerco && this.cerco) this.cerco.estourar(x);
    this.inimigos.delete(x.id);
    const quem = new Set(x.quem);
    for (const j of this._vivos()) if (dist(j, x) < 32) quem.add(j.id);
    this.emitir('morte', { id: x.id, tipo: x.tipo, nivel: x.nivel, x: x.x, z: x.z, r: x.r, elite: x.elite, horda: !!x.horda, ...(x.cerco ? { cerco: true } : {}), quem: [...quem] });
    const l = x.luta && this.lutas.get(x.luta); if (l) for (const q of quem) l.quem.add(q);
    if (x.camp) x.camp.volta[x.indice] = this.t + (x.d.chefe ? 240 : 50 + this.rng() * 25);
    if (x.d.chefe) for (const o of [...this.inimigos.values()]) if (o.cria === x.id) this._ferir(o, 1e9);
  }

  // ---------------------------------------------------------------- brigas de missao
  /** Um jogador chegou no lugar de uma briga da historia. O que nasce vem sempre dos dados do jogo, nunca do pedido. */
  convocar(quem, id, etapa) {
    if (id === 'semana' && (etapa !== 0 || this.t < (this.descansa || 0))) return false;
    const def = id === 'porao' ? this.porao.luta(etapa) : id === 'semana' ? lutaDaSemana(semanaAgora(), nivelDaSemana(this._vivos().filter((j) => naRoda(j, 18)).map((j) => j.nivel))) : lutaDe(id, etapa), j = this.jogadores.get(quem), k = `${id}:${etapa}`; if (!def || !j || this.lutas.has(k) || this.lutas.size > 5) return false;
    if (dist(j, def) > def.raio + 22) return false;
    this.lutas.set(k, { k, def, onda: -1, prox: this.t + 0.8, sozinha: 0, quem: new Set([quem]) }); return true;
  }
  _lutas(dt) {
    for (const l of this.lutas.values()) {
      const { def } = l, gente = this._vivos().filter((j) => dist(j, def) < def.raio * 2 + 16);
      l.sozinha = gente.length ? 0 : l.sozinha + dt; for (const j of gente) if (dist(j, def) < def.raio + 14) l.quem.add(j.id);
      if (l.sozinha > 6) { for (const e of [...this.inimigos.values()]) if (e.luta === l.k) this.inimigos.delete(e.id); this.lutas.delete(l.k); this.porao.acabou(l.k, false); this.emitir('luta', { k: l.k, fase: 'fugiu' }); continue; }
      l.restam = 0; for (const e of this.inimigos.values()) if (e.luta === l.k) l.restam++;
      if (l.restam || this.t < l.prox) continue;
      if (l.onda >= 0 && !l.pausa) { l.pausa = true; l.prox = this.t + 2.2; if (l.onda + 1 >= def.ondas.length) { this.lutas.delete(l.k); if (def.semanal) this.descansa = this.t + DESCANSO; this.porao.acabou(l.k, true); this.emitir('luta', { k: l.k, fase: 'venceu', quem: [...l.quem] }); } continue; }
      l.pausa = false; l.onda++; const js = Math.max(1, gente.length), lista = lerOnda(def.ondas[l.onda]);
      // Com mais amigos perto aparecem mais inimigos comuns, nunca mais chefes.
      const extra = lista.filter((x) => !x.elite && !INIMIGOS[x.tipo].chefe).slice(0, (js - 1) * 2);
      [...lista, ...extra].forEach((x, i) => {
        const chefe = INIMIGOS[x.tipo].chefe || def.meio, a = this.rng() * 6.28, r = chefe ? 0 : def.raio * (0.45 + 0.4 * this.rng()), p = { x: def.x, z: def.z }; if (!chefe) mover(p, def.x + Math.cos(a) * r, def.z + Math.sin(a) * r, 0.6);
        const cerco = def.cerco && l.onda === 0; if (cerco) { const c = (i / (lista.length + extra.length)) * 6.28 + a * 0.08; p.x = def.x + Math.cos(c) * 4.4; p.z = def.z + Math.sin(c) * 4.4; mover(p, p.x, p.z, 0.6); } // ja estao em volta de quem precisa de ajuda
        const e = this.criar(`q:${l.k}:${l.onda}:${i}`, x.tipo, def.nivel, p.x, p.z, { luta: l.k, elite: x.elite, casaX: def.x, casaZ: def.z }); if (gente[0] && !cerco) e.odio.set(gente[i % gente.length].id, 0.5);
      });
      this.emitir('luta', { k: l.k, fase: 'onda', onda: l.onda + 1, de: def.ondas.length });
    }
  }
  /** Chamar um chefe pelo nome verdadeiro: ele para, escuta, e baixa a guarda por uns segundos. */
  chamar(quem, id) {
    const x = this.inimigos.get(id), j = this.jogadores.get(quem); if (!x?.d.chefe || !j || dist(x, j) > 30) return false;
    const k = x.vida / x.vidaMax, vez = x.chamado || 0; if (!(k < 0.6 && vez === 0) && !(k < 0.28 && vez === 1)) return false;
    x.chamado = vez + 1; x.preso = this.t + 4; x.fragil = this.t + 9; x.acao = null; x.especial = this.t + 6; this.emitir('chamado', { id, quem, vez }); return true;
  }

  // ---------------------------------------------------------------- horda
  tocarSino(nivel) {
    if (this.horda) return false;
    this.horda = { nivel: limitar(Math.round(nivel) || 1, 1, 50), onda: 0, prox: this.t + 9, sozinha: 0 };
    this.emitir('horda', { fase: 'inicio', nivel: this.horda.nivel });
    return true;
  }
  _nascerOnda() {
    const h = this.horda; h.onda++; h.prox = 0;
    const js = Math.max(1, this._vivos().filter((j) => dist(j, ARENA) < 55).length), nivel = h.nivel + Math.floor((h.onda - 1) * 0.6);
    const lista = BANDOS[sortear(bandosDoNivel(nivel), this.rng)], n = Math.min(16, 3 + Math.ceil(h.onda * 0.9) + (js - 1) * 2);
    const por = (tipo, nv, extra) => { const a = this.rng() * 6.28, p = { x: ARENA.x, z: ARENA.z }; mover(p, ARENA.x + Math.cos(a) * 17, ARENA.z + Math.sin(a) * 17, 0.6); this.criar(`h${++this.serie}`, tipo, nv, p.x, p.z, { horda: true, ...extra }); };
    for (let i = 0; i < n; i++) por(nivel < 3 ? sortear(['slime', 'lobo'], this.rng) : sortear(lista, this.rng), nivel, { elite: h.onda % 3 === 0 && i === 0 });
    if (h.onda % 5 === 0) por(['rei_goblin', 'lorde_ossos', 'ent_anciao', 'yeti_colossal', 'colosso', 'dragao'][Math.min(5, Math.floor(h.onda / 5) - 1)], nivel + 1, {});
    this.emitir('horda', { fase: 'onda', onda: h.onda, chefe: h.onda % 5 === 0, nivel });
  }
  _horda(dt) {
    const h = this.horda; if (!h) return;
    const gente = this._vivos().filter((j) => dist(j, ARENA) < 60).length;
    h.sozinha = gente ? 0 : h.sozinha + dt;
    if (h.sozinha > (h.onda ? 7 : 25)) {
      for (const e of [...this.inimigos.values()]) if (e.horda) this.inimigos.delete(e.id);
      this.emitir('horda', { fase: 'fim', onda: h.onda, nivel: h.nivel }); this.horda = null; return;
    }
    h.restam = 0; for (const e of this.inimigos.values()) if (e.horda) h.restam++;
    if (h.prox) { if (this.t >= h.prox && gente) this._nascerOnda(); }
    else if (!h.restam) { this.emitir('horda', { fase: 'limpa', onda: h.onda, nivel: h.nivel + Math.floor((h.onda - 1) * 0.6) }); h.prox = this.t + (h.onda % 5 === 0 ? 14 : 7); }
  }

  // ---------------------------------------------------------------- a vila
  /** Niveis das obras de quem esta na sala. No meio de um ataque o que ja comecou nao muda. */
  definirVila(n) { this.vila = niveisValidos(n); }
  atacarVila(nivel) { if (this.cerco) return false; this.cerco = new Cerco(this, { nivel, vila: this.vila, defesa: this.defesa }); this.emitir('cerco', { fase: 'inicio', nivel: this.cerco.nivel, portas: this.cerco.portas, de: this.cerco.de }); return true; }
  /** Conserto a mao, durante o ataque ou depois dele. */
  consertar(quem, i) { i |= 0; if (this.cerco) return this.cerco.consertar(quem, i); if (i < 0) this.defesa.praca = Math.min(1, this.defesa.praca + CONSERTO.mao); else if (this.defesa.portoes[i] !== undefined) this.defesa.portoes[i] = Math.min(1, this.defesa.portoes[i] + CONSERTO.mao); return true; }

  // ---------------------------------------------------------------- pensar e agir
  passo(dt) {
    this.t += dt;
    if (this.t > this.proximaRonda) { this.proximaRonda = this.t + 0.5; this._ronda(); }
    this._horda(dt); if (this.lutas.size) this._lutas(dt); this.porao.passo(dt); if (this.cerco) this.cerco.passo(dt); else descansar(this.defesa, this.vila.oficina, dt);
    const js = this._vivos();
    for (const e of [...this.inimigos.values()]) if (this.inimigos.has(e.id)) this._pensar(e, js, dt);
  }
  _alvo(e, js) {
    const limite = e.horda ? 999 : e.d.barco ? 80 : e.d.chefe || e.luta ? 46 : e.d.agua ? 44 : 36;
    let melhor = null, nota = -1;
    for (const j of js) {
      const d = dist(j, e), odio = e.odio.get(j.id) || 0;
      if (!e.horda && Math.hypot(j.x - e.casaX, j.z - e.casaZ) > limite) continue;
      let ve = e.horda || e.cria || e.luta ? 80 : e.d.chefe ? 17 : e.d.barco ? 30 : e.d.agua ? 16 : 11;
      if (j.alto && !e.d.voa && !e.d.barco) continue; // quem esta no alto some da vista de quem anda
      if (e.d.agua && d > e.d.alcance + 4 && profundidade(j.x, j.z) < 0.5) continue; // quem esta em terra firme nao interessa ao mar
      if (j.furtivo) ve = e.horda ? 6 : 2.5;
      else if (!e.d.chefe && !e.horda && !e.luta && j.nivel > e.nivel + 8) ve = 0;  // bicho fraco nao procura briga
      if (!odio && d > ve) continue;
      const n = (odio + 1) / (1 + (j.furtivo ? d * 4 : d) * 0.12);
      if (n > nota) { nota = n; melhor = j; }
    }
    return melhor;
  }
  _pensar(e, js, dt) {
    for (const x of e.dots) { if (this.t < x.ate) { this._ferir(e, x.dps * dt); if (!this.inimigos.has(e.id)) return; } }
    if (e.dots.length) e.dots = e.dots.filter((x) => this.t < x.ate);
    e.vel = 0;
    if (this.t < e.preso) return;
    if (e.salto) {
      const k = Math.min(1, (this.t - e.salto.t0) / e.salto.dur); andar(e, e.salto.x0 + (e.salto.x1 - e.salto.x0) * k, e.salto.z0 + (e.salto.z1 - e.salto.z0) * k, e.raio * 0.6); e.vel = 12; if (k >= 1) e.salto = null; return;
    }
    if (e.acao) {
      const a = e.acao;
      if (!a.feito && this.t >= a.golpe) { a.feito = true; a.fazer(); }
      if (this.t >= a.fim) e.acao = null;
      return;
    }
    const alvo = e.cerco ? this.cerco?.alvo(e, js.some((j) => j.alto) ? js.filter((j) => !j.alto) : js) : this._alvo(e, js);
    if (!alvo) {
      e.odio.clear();
      const longe = Math.hypot(e.x - e.casaX, e.z - e.casaZ);
      if (e.vida < e.vidaMax) { e.vida = Math.min(e.vidaMax, e.vida + e.vidaMax * 0.12 * dt); if (e.vida === e.vidaMax) { e.quem.clear(); e.fase = 1; } }
      if (longe > (e.camp?.def.raio || 6) + 3) return this._andar(e, e.casaX, e.casaZ, e.d.vel, dt);
      if (!e.rumo || this.t > e.rumo.ate) { const a = this.rng() * 6.28, r = this.rng() * (e.camp?.def.raio || 5); e.rumo = { x: e.casaX + Math.cos(a) * r, z: e.casaZ + Math.sin(a) * r, ate: this.t + 3 + this.rng() * 5, para: this.rng() < 0.45 }; }
      if (!e.rumo.para && dist(e, e.rumo) > 0.8) this._andar(e, e.rumo.x, e.rumo.z, e.d.vel * 0.3, dt);
      return;
    }
    if (e.d.barco) return this._velejar(e, alvo, js, dt);
    if (alvo.passagem) return this._andar(e, alvo.x, alvo.z, e.d.vel * (e.preguica || 1), dt);
    const d = dist(e, alvo) - (alvo.raio || 0), alcance = (e.d.tiro && !e.d.chefe ? e.d.alcance : e.d.alcance * (e.elite ? 1.15 : 1));
    e.r = Math.atan2(alvo.x - e.x, alvo.z - e.z);
    if (e.d.chefe && this.t > e.especial && d < 26 && !(alvo.estrutura && !js.some((j) => dist(j, e) < 16))) { if (this._golpeEspecial(e, alvo, js)) return; }
    if (d <= alcance) { if (this.t > e.recarga) this._atacar(e, alvo); else if (e.d.tiro && !e.d.chefe && d < 5 && !alvo.estrutura) this._andar(e, e.x * 2 - alvo.x, e.z * 2 - alvo.z, e.d.vel * 0.6, dt, true); }
    else this._andar(e, alvo.x, alvo.z, e.d.vel * (e.fase >= 2 ? 1.2 : 1) * (e.preguica || 1), dt);
  }
  _andar(e, x, z, vel, dt, olhando = false) {
    if (this.t < e.lento) vel *= 0.45;
    let dx = x - e.x, dz = z - e.z; const m = Math.hypot(dx, dz) || 1; dx /= m; dz /= m;
    for (const o of this.inimigos.values()) if (o !== e) { const ax = e.x - o.x, az = e.z - o.z, d = Math.hypot(ax, az), min = (e.raio + o.raio) * 1.15; if (d < min && d > 0.001) { dx += (ax / d) * (1 - d / min) * 1.6; dz += (az / d) * (1 - d / min) * 1.6; } }
    if (e.desvio && this.t < e.desvio.ate) { const s = e.desvio.lado; [dx, dz] = [dx * 0.3 - dz * s, dz * 0.3 + dx * s]; }
    const n = Math.max(1, Math.hypot(dx, dz)), ax = e.x, az = e.z, passo = Math.min(vel * dt, m);
    andar(e, e.x + (dx / n) * passo, e.z + (dz / n) * passo, Math.min(1.1, e.raio * 0.8));
    const andou = Math.hypot(e.x - ax, e.z - az);
    if (andou < passo * 0.35 && passo > 0.01 && !(e.desvio && this.t < e.desvio.ate)) e.desvio = { lado: this.rng() < 0.5 ? 1 : -1, ate: this.t + 0.7 };
    e.vel = andou / dt; if (!olhando && andou > 0.001) e.r = Math.atan2(dx, dz);
  }
  /** Barco inimigo: nao vira de frente como bicho. Chega, da a volta mantendo distancia e atira de lado. */
  _velejar(e, alvo, js, dt) {
    const d = dist(e, alvo), rumo = Math.atan2(alvo.x - e.x, alvo.z - e.z), longe = d > e.d.alcance * 0.75; if (!e.volta || (e.trocaVolta || 0) < this.t) { e.volta = this.rng() < 0.5 ? 1 : -1; e.trocaVolta = this.t + 9 + this.rng() * 8; }
    const quer = longe ? rumo : rumo + e.volta * (Math.PI / 2 + (d < 9 ? 0.55 : d > 14 ? -0.4 : 0)); let g = Math.atan2(Math.sin(quer - e.r), Math.cos(quer - e.r)); const vira = Math.sign(g) * Math.min(Math.abs(g), (e.d.barco === 'navio' ? 0.75 : 1.15) * dt); e.r += vira;
    const v = e.d.vel * (this.t < e.lento ? 0.45 : 1) * (e.fase >= 2 ? 1.2 : 1) * (0.55 + 0.45 * Math.max(0, Math.cos(g))), x0 = e.x, z0 = e.z; andar(e, e.x + Math.sin(e.r) * v * dt, e.z + Math.cos(e.r) * v * dt, 1.1); const andou = Math.hypot(e.x - x0, e.z - z0); e.vel = andou / dt; if (andou < v * dt * 0.3) { e.volta = -e.volta; e.trocaVolta = this.t + 5; e.r += e.volta * 1.4 * dt; }
    if (e.d.chefe && this.t > e.especial && d < 34 && this._golpeEspecial(e, alvo, js)) return; if (d > e.d.alcance || this.t < e.recarga || this.t < e.preso) return; e.recarga = this.t + e.d.cad * (e.fase >= 2 ? 0.75 : 1) * (0.85 + this.rng() * 0.3);
    // bordoada: um tiro por canhao, um pouco espalhados e mirando onde o alvo vai estar
    const n = e.d.barco === 'navio' ? 4 : 2, vb = 14, tv = d / vb, ax = alvo.x + (alvo.vx || 0) * tv * 0.6, az = alvo.z + (alvo.vz || 0) * tv * 0.6, a = Math.atan2(ax - e.x, az - e.z); this.emitir('acao', { id: e.id, a: 'golpe', t: 0.7 });
    for (let i = 0; i < n; i++) this._tiro(e, a + (i - (n - 1) / 2) * 0.13, e.d.tiro, { d: Math.round(e.dano * (0.88 + this.rng() * 0.24) * (n > 2 ? 0.62 : 0.8)), n: e.nivel }, vb);
  }
  _agir(e, anim, dur, quando, fazer) {
    e.acao = { golpe: this.t + dur * quando, fim: this.t + dur, fazer, feito: false };
    this.emitir('acao', { id: e.id, a: anim, t: dur });
  }
  _atacar(e, alvo) {
    const ritmo = e.fase >= 2 ? 0.75 : 1; e.recarga = this.t + e.d.cad * ritmo * (0.85 + this.rng() * 0.3);
    const golpe = { d: Math.round(e.dano * (0.88 + this.rng() * 0.24)), n: e.nivel, ...(e.d.rig === 'serpente' ? { m: 1 } : {}), e: e.d.fogo ? 'fogo' : e.d.veneno ? 'veneno' : e.d.lento ? 'gelo' : '' };
    const obra = alvo.estrutura || alvo.guarda; // portao, praca e guarda apanham aqui mesmo; gente confere o golpe no proprio aparelho
    if (e.d.bomba && alvo.estrutura) { this._aviso(e, 'circulo', 0.9, 2.2, { r: 3.6 }); this._agir(e, 'pisao', 0.95, 0.95, () => this.cerco?.estourar(e, alvo)); return; }
    if (obra && !(e.d.tiro && !e.d.chefe)) return this._agir(e, null, 0.7, 0.45, () => this.cerco?.bater(e, alvo, golpe.d));
    if (e.d.tiro && !e.d.chefe) this._agir(e, null, 0.75, 0.5, () => { if (obra) this.cerco?.bater(e, alvo, golpe.d * 0.8); const a = Math.atan2(alvo.x - e.x, alvo.z - e.z); this._tiro(e, a, e.d.tiro, golpe, e.d.tiro === 'flecha' ? 17 : 12); });
    else this._agir(e, null, 0.7, 0.45, () => { if (dist(e, alvo) - (alvo.raio || 0) < e.d.alcance * 1.35 + 0.3) this.emitir('dano', { id: e.id, x: e.x, z: e.z, k: e.d.alcance * 1.5 + 0.8, ...golpe }, alvo.id); });
  }
  _tiro(e, a, tipo, golpe, vel) { this.emitir('tiro', { x: +(e.x + Math.sin(a) * e.raio).toFixed(2), z: +(e.z + Math.cos(a) * e.raio).toFixed(2), a: +a.toFixed(3), v: vel, k: tipo, h: +(0.9 * (e.d.escala || 1)).toFixed(2), ...golpe, e: { veneno: 'veneno', gelo: 'gelo', fogo: 'fogo' }[tipo] || '' }); }

  _aviso(e, forma, tempo, mult, extra) { this.emitir('aviso', { f: forma, x: e.x, z: e.z, t: tempo, d: Math.round(e.dano * mult), n: e.nivel, e: e.d.tiro === 'gelo' || e.d.tiro === 'fogo' ? e.d.tiro : '', ...(e.d.rig === 'serpente' ? { m: 1 } : {}), ...extra }); }
  _golpeEspecial(e, alvo, js) {
    const crias = [...this.inimigos.values()].filter((o) => o.cria === e.id).length;
    const opcoes = e.d.golpes.filter((g) => g !== e.ultimo && (g !== 'invocar' || (e.vida < e.vidaMax * 0.75 && crias < 3)) && (g !== 'pisao' || dist(e, alvo) < 9 + e.raio) && (g !== 'investida' || dist(e, alvo) > 5));
    if (!opcoes.length) return false;
    const g = sortear(opcoes, this.rng), esc = e.d.escala || 1; e.ultimo = g;
    e.especial = this.t + (e.fase >= 2 ? 3.4 : 5.2) + this.rng() * 1.5;
    const perto = js.filter((j) => dist(j, e) < 28);
    if (g === 'pisao') { const r = 3 + esc * 1.3; this._aviso(e, 'circulo', 1.1, 1.5, { r }); this._agir(e, 'pisao', 1.5, 0.72, () => {}); }
    if (g === 'raizes') { for (const j of perto) for (let i = 0; i < (e.fase >= 2 ? 3 : 1); i++) this._aviso(e, 'circulo', 1.15 + i * 0.35, 1.15, { x: j.x + (i ? (this.rng() - 0.5) * 7 : 0), z: j.z + (i ? (this.rng() - 0.5) * 7 : 0), r: 2.7, raiz: 1 }); this._agir(e, 'pisao', 1.4, 0.6, () => {}); }
    if (g === 'sopro') { this._aviso(e, 'cone', 1.05, 1.6, { a: e.r, r: 14, ab: 1.1, sopro: 1 }); this._agir(e, null, 1.8, 0.58, () => {}); }
    // Anel de fogo: o miolo, colado nela, e o unico lugar seguro.
    if (g === 'anel') { this._aviso(e, 'anel', 1.7, 1.7, { r: 16, r0: 6.5 }); this._agir(e, 'pisao', 2.1, 0.8, () => {}); }
    if (g === 'radial') { const n = e.fase >= 2 ? 18 : 12, a0 = this.rng(); this._agir(e, 'pisao', 1.1, 0.6, () => { for (let i = 0; i < n; i++) this._tiro(e, a0 + (i / n) * 6.283, e.d.tiro || 'veneno', { d: Math.round(e.dano * 0.8), n: e.nivel }, 9.5); }); }
    if (g === 'investida') {
      const a = e.r, c = Math.min(17, dist(e, alvo) + 4); this._aviso(e, 'linha', 0.95, 1.5, { a, r: c, w: e.raio * 2 + 1 });
      this._agir(e, null, 1.0, 0.95, () => { e.salto = { x0: e.x, z0: e.z, x1: e.x + Math.sin(a) * c, z1: e.z + Math.cos(a) * c, t0: this.t, dur: 0.38 }; });
    }
    // Pulo: vai em quem esta mais longe, e a sombra no chao avisa onde ele cai.
    if (g === 'pulo') { const q = perto.reduce((a, j) => (dist(j, e) > dist(a, e) ? j : a), alvo), m = dist(q, e) || 1, c = Math.min(m, 18), p = { x: e.x + ((q.x - e.x) / m) * c, z: e.z + ((q.z - e.z) / m) * c }; this._aviso(e, 'circulo', 1.35, 1.5, { x: p.x, z: p.z, r: 2.4 + e.raio }); this._agir(e, 'pulo', 1.35, 0.55, () => { e.salto = { x0: e.x, z0: e.z, x1: p.x, z1: p.z, t0: this.t, dur: 0.6 }; }); }
    // Chuva: pedra caindo em volta de todo mundo, uma atras da outra.
    if (g === 'chuva') { const n = 7 + perto.length * 3 + (e.fase >= 2 ? 5 : 0); for (let i = 0; i < n; i++) { const j = perto[i % Math.max(1, perto.length)] || alvo, a = this.rng() * 6.28, r = i < perto.length ? 0 : 2 + this.rng() * 7; this._aviso(e, 'circulo', 1.1 + i * 0.17, 1.1, { x: j.x + Math.cos(a) * r, z: j.z + Math.sin(a) * r, r: 2.1 }); } this._agir(e, 'pisao', 1.6, 0.5, () => {}); }
    // Cruz: quatro linhas saindo dele; furioso, depois vem o xis.
    if (g === 'cruz') { const a0 = e.r; for (let v = 0; v < (e.fase >= 2 ? 2 : 1); v++) for (let i = 0; i < 4; i++) this._aviso(e, 'linha', 1.15 + v * 0.85, 1.35, { a: a0 + i * Math.PI / 2 + v * Math.PI / 4, r: 18, w: 3 }); this._agir(e, 'pisao', e.fase >= 2 ? 2 : 1.4, 0.7, () => {}); }
    // Ondas: tres aneis do meio para fora. Furioso, as vezes vem de fora para dentro.
    if (g === 'ondas') { const l = [[0, 5.2], [5.2, 10], [10, 15.5]]; if (e.fase >= 2 && this.rng() < 0.5) l.reverse(); l.forEach(([r0, r], i) => (r0 ? this._aviso(e, 'anel', 1.1 + i * 0.75, 1.3, { r, r0 }) : this._aviso(e, 'circulo', 1.1 + i * 0.75, 1.3, { r }))); this._agir(e, 'pisao', 2.6, 0.4, () => {}); }
    if (g === 'invocar') this._agir(e, 'pisao', 1.3, 0.6, () => { for (let i = 0; i < 2 + js.length; i++) { const a = (i / (2 + js.length)) * 6.28, p = { x: e.x, z: e.z }; mover(p, e.x + Math.sin(a) * (4.5 + e.raio * 0.5), e.z + Math.cos(a) * (4.5 + e.raio * 0.5), 0.6, false, fundura(INIMIGOS[e.d.invoca])); this.criar(e.cerco ? `v${this.cerco?.onda || 0}_${1000 + ++this.serie}` : `c${++this.serie}`, e.d.invoca, Math.max(1, e.nivel - 2), p.x, p.z, { cria: e.id, horda: e.horda, ...(e.cerco ? { cerco: true, porta: e.porta } : {}), ...(e.luta ? { luta: e.luta } : {}), casaX: e.casaX, casaZ: e.casaZ }); } this.emitir('invoca', { x: e.x, z: e.z }); });
    return true;
  }

  // ---------------------------------------------------------------- fotografia para a rede
  /** Fora do ataque so viaja o que ainda esta quebrado. */
  _quebrada() { const f = this.defesa; return f.praca < 0.995 || f.portoes.some((p) => p < 0.995) ? { v: [Math.ceil(f.praca * 100), f.portoes.map((p) => Math.ceil(p * 100))] } : {}; }
  foto(jogadorId) {
    const j = this.jogadores.get(jogadorId), linhas = [];
    if (j) for (const e of this.inimigos.values()) if (dist(e, j) < 95) {
      const sinal = (e.elite ? 1 : 0) | (this.t < e.preso ? 2 : 0) | (this.t < e.lento ? 4 : 0) | (e.dots.length ? 8 : 0) | (e.fase >= 2 ? 16 : 0) | (this.t < (e.fragil || 0) ? 64 : 0) | (e.odio.size ? 32 : 0);
      linhas.push([e.id, TIPOS.indexOf(e.tipo), e.nivel, +e.x.toFixed(2), +e.z.toFixed(2), +e.r.toFixed(2), +e.vel.toFixed(1), Math.ceil(e.vida), e.vidaMax, sinal]);
    }
    const h = this.horda, p = this.porao.foto();
    return { e: linhas, ...(p ? { p } : {}), h: h ? [h.onda, h.restam || 0, h.prox ? Math.max(0, Math.ceil(h.prox - this.t)) : 0, h.nivel] : 0, ...(this.cerco ? { c: this.cerco.foto() } : this._quebrada()), d: this.dificuldade };
  }
}
export function lerLinha(l) { return { id: l[0], tipo: TIPOS[l[1]], nivel: l[2], x: l[3], z: l[4], r: l[5], vel: l[6], vida: l[7], vidaMax: l[8], elite: !!(l[9] & 1), preso: !!(l[9] & 2), lento: !!(l[9] & 4), dot: !!(l[9] & 8), furia: !!(l[9] & 16), bravo: !!(l[9] & 32), fragil: !!(l[9] & 64) }; }
