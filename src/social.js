// O que acontece entre dois jogadores da sala: convites, troca de itens, duelo e PvP livre.
import * as THREE from 'three';
import { som } from './audio.js';
import { CONTAGEM, Conferente, FORA_MAX, NIVEL_DUELO, RODA, barraDuelo, forcaDuelo, nivelDoDuelo, passaDuelo, podeDuelar, vantagemDuelo } from './duelo.js';
import { config } from './save.js';
import { noFundo } from './historia/lugares.js';
import { noAlem } from './zonas.js';
import { AGUA, altura, colidir, dentroDeCasa } from './terreno.js';
import { Troca, aplicarTroca } from './troca.js';

const { sin, cos, atan2, hypot, min, max, random, PI } = Math, ESPERA = 25;
export const TEXTO_CONVITE = { troca: 'quer trocar itens com você', duelo: 'chamou você para um duelo', corrida: 'chamou para uma corrida' };
export class Social {
  constructor(jogo) { this.j = jogo; this.limpar(); }
  limpar() { this.convite = null; this.nega = null; this.pedido = null; this.troca = null; this.fecharDuelo(); this.conf = new Conferente(); this.ultimoGolpe = null; this.j.ui?.convite(null); }
  nome(id) { return this.j.outros.get(id)?.info?.nome || 'Alguém'; }
  /** Saindo do mundo: avisa o outro lado antes de a conexao cair. */
  encerrar() { this.recusar(); this.largarTroca(); if (this.duelo) { this.j.rede.enviar('du', ['desiste'], this.duelo.id); } this.limpar(); }
  ocupado() { return !!(this.troca || this.duelo || this.j.corre?.ativa); }

  // ================================================================ convites
  convidar(tipo, id) {
    const j = this.j, o = j.outros.get(id); if (!o) return; if (this.ocupado()) return j.ui.aviso('Termine o que está fazendo primeiro', 'ruim'); if (this.pedido && j.t - this.pedido.t < 3) return;
    if (tipo === 'duelo') { const nao = this.naoDa(o); if (nao) return j.ui.aviso(nao, 'ruim'); }
    this.pedido = { tipo, id, t: j.t }; j.rede.enviar('conv', ['pede', tipo], id); j.ui.aviso(`Convite enviado para ${this.nome(id)}`, 'bom'); som('missao');
  }
  aceitar() { const c = this.convite; if (!c) return; this.convite = null; this.j.ui.convite(null); if (this.ocupado()) return; if (c.tipo === 'corrida') return this.j.corre.aceitar(c); this.j.rede.enviar('conv', ['sim', c.tipo], c.id); if (c.tipo === 'troca') this._abrirTroca(c.id); else this.esperaDuelo = { id: c.id, t: this.j.t }; }
  recusar(quieto = false) { const c = this.convite; if (!c) return; this.convite = null; this.nega = { id: c.id, t: this.j.t }; this.j.ui.convite(null); if (!quieto && c.tipo !== 'corrida') this.j.rede.enviar('conv', ['nao', c.tipo], c.id); }
  _conv([a, tipo], o) {
    const j = this.j; if (!Object.hasOwn(TEXTO_CONVITE, tipo) || tipo === 'corrida') return;
    if (a === 'pede') { if (tipo === 'duelo' && !podeDuelar(j.heroi.nivel)) return j.rede.enviar('conv', ['nao', tipo], o.id); if (this.nega?.id === o.id && j.t - this.nega.t < 10) return j.rede.enviar('conv', ['nao', tipo], o.id); if (this.ocupado() || this.convite || !j.eu.vivo || j.emCena || j.palco.ativa) return j.rede.enviar('conv', ['ocupado', tipo], o.id); this.convite = { tipo, id: o.id, t: j.t }; j.ui.convite({ nome: this.nome(o.id), texto: TEXTO_CONVITE[tipo], tipo }); som('sino'); return; }
    const p = this.pedido; if (!p || p.id !== o.id || p.tipo !== tipo || j.t - p.t > ESPERA + 6) return; this.pedido = null;
    if (a === 'nao') return j.ui.aviso(`${this.nome(o.id)} não quis agora`, ''); if (a === 'ocupado') return j.ui.aviso(`${this.nome(o.id)} está ocupado(a) agora`, ''); if (a !== 'sim' || this.ocupado()) return;
    if (tipo === 'troca') return this._abrirTroca(o.id);
    const nao = this.naoDa(o); if (nao) { j.rede.enviar('du', ['desiste'], o.id); return j.ui.aviso(nao, 'ruim'); } const x = +((j.eu.x + o.x) / 2).toFixed(1), z = +((j.eu.z + o.z) / 2).toFixed(1); j.rede.enviar('du', ['comeca', x, z], o.id); this._comecar(o, x, z, 1);
  }

  // ================================================================ troca
  _abrirTroca(id) {
    const j = this.j; j.desmontar(); this.troca = { id, t: new Troca({ enviar: (a, d) => j.rede.enviar('tr', [a, d], id), aplicar: (dou, recebo) => { aplicarTroca(j.heroi, dou, recebo); som('raro'); j.ui.banner('Troca feita!', `com ${this.nome(id)}`); j.salvar(); j.ui.marcar(); } }) }; j.ui.abrir('troca');
  }
  _tr([a, d], o) { const s = this.troca; if (!s || s.id !== o.id) { if (a !== 'cancela') this.j.rede.enviar('tr', ['cancela', 0], o.id); return; } const antes = s.t.ok; s.t.receber(a, d); if (s.t.ok && !antes) som('missao'); else if (a === 'oferta') som('pegar'); this._viuTroca(); }
  /** Fecha a janela quando a troca acaba, de um jeito ou de outro. */
  _viuTroca() { const s = this.troca, j = this.j; if (!s) return; if (s.t.acabou) { this.troca = null; if (s.t.estado === 'cancelada') j.ui.aviso('Troca cancelada', ''); if (j.ui.aberto === 'troca') j.ui.fechar(); } else j.ui.marcar(); }
  largarTroca() { if (!this.troca) return; this.troca.t.cancelar(); this._viuTroca(); }

  // ================================================================ duelo
  naoDa(o) {
    if (!podeDuelar(this.j.heroi.nivel)) return `Duelo libera no nível ${NIVEL_DUELO}`; if (!podeDuelar(o.info?.nivel)) return `${this.nome(o.id)} ainda não chegou ao nível ${NIVEL_DUELO}`;
    const j = this.j, e = j.eu, x = (e.x + o.x) / 2, z = (e.z + o.z) / 2; if (dentroDeCasa(e.x) || dentroDeCasa(o.x) || noFundo(e.x) || noFundo(o.x)) return 'Duelo só do lado de fora'; if (noAlem(e.x) || noAlem(o.x)) return 'Duelo é no chão firme: aqui não dá'; if (!e.vivo || !o.vivo) return 'Os dois precisam estar de pé'; if (hypot(o.x - e.x, o.z - e.z) > 30) return `Chegue mais perto de ${this.nome(o.id)}`;
    let agua = 0; for (let i = 0; i < 12; i++) if (altura(x + cos(i) * RODA * 0.7, z + sin(i) * RODA * 0.7) < AGUA - 0.2) agua++; return agua > 2 || altura(x, z) < AGUA ? 'Tem água demais aqui. Procurem um lugar aberto' : '';
  }
  _comecar(o, x, z, lado) {
    const j = this.j, e = j.eu; this.recusar(true); this.esperaDuelo = null; j.ui.fechar(); j._paraColeta(); j.desmontar(true); const p = colidir({ x: x + 5 * lado, z }, 0.4); j.irPara(p.x, p.z); e.r = lado > 0 ? -PI / 2 : PI / 2; j.cam.yaw = e.r + PI;
    this.duelo = { id: o.id, x, z, t: 0, fase: 'conta', fora: 0, n: 9, nivel: nivelDoDuelo(j.heroi.nivel, o.info?.nivel), barra: barraDuelo(j.heroi), antes: e.ativos, desde: j.t }; this.conf = new Conferente(); this._igualar(); this._roda(x, z); j.alvo = null; som('sino');
  }
  /** Comeca do zero dos dois lados: sem pocao, sem bencao, sem habilidade ja usada. O que estava ativo volta depois. */
  _igualar() { const j = this.j, e = j.eu; e.ativos = []; e.escudo = 0; e.folego = 100; e.esquivas = 2; j.zonas = j.zonas.filter((q) => !q.h.segue); j.mudou(); this._cheio(); }
  _cheio() { const j = this.j, e = j.eu; e.vida = j.ficha.vidaMax; e.mana = j.ficha.manaMax; e.status = {}; e.escudo = 0; e.recargas = {}; }
  _roda(x, z) {
    const n = 72, v = [], ix = []; for (let i = 0; i <= n; i++) { const a = (i / n) * PI * 2; for (const r of [RODA, RODA + 0.32]) { const px = x + cos(a) * r, pz = z + sin(a) * r; v.push(px, max(AGUA, altura(px, pz)) + 0.09, pz); } if (i < n) { const k = i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); this.anel = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide })); this.j.cena.add(this.anel);
  }
  fecharDuelo() {
    const d = this.duelo, j = this.j; this.duelo = null; this.esperaDuelo = null; if (d && j.heroi) { j.eu.ativos = d.antes.map((a) => ({ ...a, ate: a.ate + j.t - d.desde })); j.eu.escudo = 0; j.mudou(); }  // a pocao fica parada enquanto o duelo dura
    if (this.anel) { this.anel.removeFromParent(); this.anel.geometry.dispose(); this.anel = null; } }
  lutando() { return this.duelo?.fase === 'luta'; }
  _fim(venci, porque) {
    const j = this.j, d = this.duelo, h = j.heroi; if (!d) return; const nome = this.nome(d.id); this.fecharDuelo(); j.eu.invul = j.t + 1.5; this._cheio(); j.zonas = j.zonas.filter((q) => !q.h.segue);
    if (venci === null) return j.ui.aviso(porque || 'O duelo acabou', ''); (h.duelos ||= { v: 0, d: 0 })[venci ? 'v' : 'd']++; j.ui.banner(venci ? 'Você venceu o duelo!' : `${nome} venceu o duelo`, porque || (venci ? `contra ${nome}` : 'Bora revanche?')); som(venci ? 'nivel' : 'morte'); if (venci) { j.grita?.('vitoria', { espera: 1 }); j.ef.pilar(j.eu.x, j.eu.z, 1.6, '#ffd24a', 1.4); } j.eu.emote = venci ? 'dancar' : null; if (venci) j.rede.enviar('emo', 'dancar'); j.salvar(); j.rede.anunciar();
  }
  /** Chamado quando a minha vida acaba no meio do duelo: ninguem cai de verdade. */
  perdi(porque) { const d = this.duelo; if (!d) return; this.j.rede.enviar('du', ['perdi', porque ? 1 : 0], d.id); this._fim(false, porque); }
  desistir() { if (this.duelo) this.perdi('Você saiu do duelo'); }
  _du(d, o) {
    const j = this.j, [a] = d; if (a === 'golpe') return this._apanhar(d[1], o);
    if (a === 'comeca') { const e = this.esperaDuelo; if (!e || e.id !== o.id || this.duelo) return; const x = +d[1], z = +d[2]; if (!(hypot(x - j.eu.x, z - j.eu.z) < 40)) { this.esperaDuelo = null; return j.rede.enviar('du', ['desiste'], o.id); } return this._comecar(o, x, z, -1); }
    if (a === 'derrubei') return; if (a === 'cai') { j.ui.mensagem(null, `Você derrubou ${this.nome(o.id)}`); som('raro'); return; }
    if (this.duelo?.id !== o.id) { if (a === 'desiste') { this.esperaDuelo = null; } return; } if (a === 'perdi') this._fim(true, d[1] ? `${this.nome(o.id)} saiu da roda` : ''); else if (a === 'desiste') this._fim(null, 'O duelo foi cancelado');
  }

  // ================================================================ golpes entre jogadores
  /** Posso bater nesta pessoa agora? Duelo em andamento, ou os dois com PvP livre ligado e fora da vila. */
  pode(o) {
    if (!o?.vivo || !this.j.eu.vivo) return false; if (this.duelo) return this.duelo.id === o.id && this.duelo.fase === 'luta'; if (o.flags & 16) return false; return !!(this.livre() && o.flags & 64) && hypot(o.x, o.z) > 62;
  }
  livre() { const j = this.j; return !!j.heroi?.pvp && !this.duelo && !dentroDeCasa(j.eu.x) && !noFundo(j.eu.x) && !noAlem(j.eu.x) && hypot(j.eu.x, j.eu.z) > 62; }
  /** O outro jogador visto como alvo, com os mesmos campos dos inimigos. */
  alvoDe(o) { return (o.alvo ||= { id: `j:${o.id}`, jogador: o, tipo: 'jogador', d: { nome: '', sangue: '#a3121c' }, raio: 0.42, topo: 1.35, esc: 1, malhas: [], bravo: true, get x() { return o.x; }, get z() { return o.z; }, get y() { return o.y || 0; }, get r() { return o.r; }, get nivel() { return o.nivel || 1; }, get vida() { return o.vida; }, get vidaMax() { return o.vidaMax; }, morto: false }); }
  alvos() { const l = []; for (const o of this.j.outros.values()) { const p = this.pode(o); if (o.alvo) o.alvo.morto = !p; if (p) { const a = this.alvoDe(o); a.morto = false; l.push(a); } } return l; }
  acertar(i, mult, { critExtra = 0, efeito = null, pesado = false, cor = null, silencio = false, rouba = 0 } = {}) {
    const j = this.j, o = i.jogador, f = j.ficha, e = j.eu, igual = !!f.igual; if (!this.pode(o)) return 0; const c = random() * 100 < min(60, f.critico + critExtra), q = forcaDuelo(mult * (igual ? f.dano : 1) * (e.perfeita > j.t ? 1.4 : 1) * (f.furtivo ? 1.4 : 1), igual ? f.cadBase : f.cadencia, c), m = hypot(o.x - e.x, o.z - e.z) || 1; e.ultimoCombate = j.t;
    j.rede.enviar('du', ['golpe', { f: +q.toFixed(4), c: c ? 1 : 0, p: +(efeito?.empurra || 0).toFixed(1), l: efeito?.lento || efeito?.atordoa ? 1 : 0 }], o.id); j._sangrar(i, e.x, e.z, c ? 1.6 : 1, c); const v = max(1, Math.round(q * (o.vidaMax || 100) * (igual ? 1 : vantagemDuelo(i.nivel, j.heroi.nivel)))); if (igual && f.roubo + rouba) j.curar((v * (f.roubo + rouba)) / 100, false);
    if (config.numeros) j.ui.numero(o.x + (random() - 0.5) * 0.6, i.y + 1.3, o.z, v, c ? 'critico' : 'dano', cor); if (!silencio) som(c ? 'critico' : 'acerto', m); if (c || pesado) { j.congela = max(j.congela, 0.05); j.ef.tremer(0.12); } return v;
  }
  _apanhar(d, o) {
    const j = this.j, e = j.eu; if (!d || typeof d !== 'object' || !this.pode(o) || hypot(o.x - e.x, o.z - e.z) > 42) return; const q = this.conf.aceitar(d.f, j.t); if (!q || j.desviou()) return; this.ultimoGolpe = { id: o.id, t: j.t };
    const dano = max(1, q * j.ficha.vidaMax * (j.ficha.igual ? passaDuelo(j.ficha.defesa) : vantagemDuelo(j.heroi.nivel, o.nivel || 1))), passou = j.defender(dano, o.x, o.z, true); if (passou !== null) { if (passou) j._perder(passou); return; }
    if (d.l && !(e.status.gelo?.ate > j.t)) e.status.gelo = { ate: j.t + 0.9, dps: 0 }; j.apanhou(dano, null, o.x, o.z, max(-3, min(3, Number(d.p) || 0)));
  }
  /** Cai em PvP livre: avisa quem derrubou e nao custa ouro. */
  caiu() { const g = this.ultimoGolpe; if (!g || this.j.t - g.t > 6) return false; this.j.rede.enviar('du', ['cai'], g.id); this.j.ui.mensagem(null, `${this.nome(g.id)} derrubou você`); return true; }

  // ================================================================ rede e quadro
  receber(t, d, o) { if (!Array.isArray(d)) return; if (t === 'conv') this._conv(d, o); else if (t === 'tr') this._tr(d, o); else this._du(d, o); }
  saiu(id) { if (this.convite?.id === id) this.recusar(true); if (this.pedido?.id === id) this.pedido = null; if (this.troca?.id === id) { this.troca.t.caiu(); this._viuTroca(); } if (this.duelo?.id === id) this._fim(null, 'O outro lado saiu da sala'); }
  quadro(dt) {
    const j = this.j, e = j.eu; if (this.convite && j.t - this.convite.t > ESPERA) this.recusar(); if (this.esperaDuelo && j.t - this.esperaDuelo.t > 8) this.esperaDuelo = null; const d = this.duelo; if (!d) return; d.t += dt; const o = j.outros.get(d.id); if (!o) return this._fim(null, 'O duelo acabou');
    if (d.fase === 'conta') { const n = Math.ceil(CONTAGEM - 0.4 - d.t); if (n !== d.n && n > 0 && n < 4) { d.n = n; j.ui.banner(String(n), `Duelo com ${this.nome(d.id)}: força igual`); som('pegar'); } if (d.t >= CONTAGEM) { d.fase = 'luta'; this._igualar(); j.ui.banner('Valendo!', 'Os dois com a mesma força. Só vale a habilidade'); som('sino'); j.alvo = this.alvoDe(o); } }
    else { const r = hypot(e.x - d.x, e.z - d.z); if (r > RODA + 0.5) { if (!d.fora) j.ui.aviso('Volte para a roda!', 'ruim'); d.fora += dt; if (d.fora > FORA_MAX) return this.perdi('Você saiu da roda'); } else d.fora = 0; if (d.t > 150) return this._fim(null, 'Empate! O duelo demorou demais'); }
    if (this.anel) this.anel.material.opacity = 0.55 + sin(j.t * 4) * 0.2;
  }
}
