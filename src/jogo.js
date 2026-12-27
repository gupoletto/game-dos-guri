// O jogo rodando: heroi, combate, inimigos na tela, saque, interacoes, missoes e os outros jogadores.
import * as THREE from 'three';
import { som, clima } from './audio.js';
import { Coleta } from './coletar.js';
import { Aventura } from './aventura.js';
import { etiqueta, toque } from './controles.js';
import { atras, giroSozinho } from './seguir.js';
import { criarInimigo } from './criaturas.js';
import { ARENA, COLETA, CORES_TIRO, ELEMENTOS, GUARDA, HABILIDADES, PULO, INIMIGOS, LUGARES, MATERIAIS, MOVEIS, RARIDADES, TIPO_ARMA, porte } from './dados.js';
import { GOLPES, parteDoGolpe } from './golpes.js';
import { noFundo, TREINO } from './historia/lugares.js';
import { Alem } from './cenaZonas.js';
import { dono as donoDoChao, noPorao } from './masmorra.js';
import { Porao } from './porao.js';
import { noAlem, zonaEm } from './zonas.js';
import { ativas, capitulo, etapaDe, noiteGrande } from './missoes.js';
import { criarObjeto, figura, recorte } from './modelos.js';
import { IMOVEIS, casaValida, casasValidas, imovelDoLote, loteDoImovel, portaDe, temCasa } from './casas.js';
import { Cavalgada, Estabulo } from './cavalgar.js';
import { montariaDaRede, montariaEmUso, montariaParaRede } from './montarias.js';
import { Magia } from './magia.js';
import { altoParaRede, asasDaRede } from './alto.js';
import { barcoDaRede, barcoParaRede } from './barcos.js';
import { PORTO, noMar } from './ilhas.js';
import { Navegacao } from './mar.js';
import { Alturas } from './voo.js';
import { Mascotes } from './domar.js';
import { mascoteDaRede, mascoteParaRede } from './mascotes.js';
import { Social } from './social.js';
import { Fortaleza } from './fortaleza.js';
import { niveisValidos } from './vila.js';
import { NIVEL_DUELO, duelosValidos, fichaDuelo } from './duelo.js';
import { Decorar } from './decorar.js';
import { Mundao } from './mundaoVivo.js';
import { Lar } from './lar.js';
import { interiorX, loteDe } from './mundo.js';
import { Dotes } from './dotes.js';
import { Pescar } from './pescar.js';
import { Roda } from './roda.js';
import { Correr, EMPRESTADA } from './correr.js';
import { selaDeOuro } from './corrida.js';
import { Plantar } from './plantar.js';
import { Festa } from './festa.js';
import { CenaDotes } from './cenaDotes.js';
import { conjDoInimigo } from './conjuntos.js';
import { GEMAS, NA_PEDRA, NO_BICHO, acharGema, ganharGema, nomeDaGema } from './gemas.js';
import { crescer } from './lendarias.js';
import { Boneco, aparenciaAleatoria, modoVisual, visualDe } from './personagem.js';
import { Podio, coroar } from './podio.js';
import { marcarSemana, novosFeitos, somar, tituloDaRede, tituloParaRede } from './conquistas.js';
import { PONTOS, divisaoDe, ordenar, pontuar, premioDaSemana, temporada, vantagens, virarSemana } from './pontos.js';
import { Ranking, fichaDoRanking } from './ranking.js';
import { gritar } from './voz.js';
import { Rede } from './rede.js';
import { Briga, fantasma } from './briga.js';
import { JANELA, escolherGolpe } from './combate.js';
import { ENCANTOS, acordada } from './encantos.js';
import { abriuEspaco, apoioDaRede, bloquear, calcularFicha, criarItem, criarPeca, danoRecebido, ganharXp, itemValido, limitar, multElemento, multHabilidade, ouroInimigo, rolarGolpe, semente, sortear, sortearRaridade, vantagem, xpInimigo } from './regras.js';
import { config, salvar, salvarConfig } from './save.js';
import { Simulacao, lerLinha, raioDe } from './simulacao.js';
import { AGUA, CASAS, PODIO, PORTAIS, altura as fundo, cinzaEm, colidir, dentroDeCasa, lavaEm, mover as andar, neveEm, DITOS, nomeDoLugar, piso as altura, rampaDe } from './terreno.js'; // altura: onde as coisas aparecem (a tona da agua conta como chao); fundo: o chao de verdade

const { sin, cos, atan2, hypot, min, max, abs, PI, random } = Math;
const dist = (a, b) => hypot(a.x - b.x, a.z - b.z), difAng = (a, b) => abs(((a - b + PI * 3) % (PI * 2)) - PI), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
const giraPara = (de, para, k) => { const d = ((para - de + PI * 3) % (PI * 2)) - PI; return de + d * min(1, k); };
const FRENTE_CASA = (c) => portaDe(c);
/** Gente sabe nadar: nao para na beira do fundo. */
const mover = (p, x, z, raio) => andar(p, x, z, raio, true);
export const MOCHILA_MAX = 48;
const ehBaixo = (t) => t.startsWith('erva') || t === 'cogumelo' || t === 'concha';
const CONTATO = { fogo: '#ff8a3c', veneno: '#8ad14f', gelo: '#9be0ff' };

export class Jogo {
  constructor({ cena, camera, renderer, mundo, ef, imagem, ctl }) {
    Object.assign(this, { cena, camera, renderer, mundo, ef, imagem, ctl, ui: null, rede: new Rede(), ligado: false, t: 0, vistos: {}, chegou: 0, ritmo: 1, congela: 0, ranking: new Ranking(), vantagem: vantagens() }); this.podio = new Podio(cena);
    this.cam = { yaw: 0, alt: 0.36, dist: 8, x: 0, y: 0, z: 0 }; this.inimigos = new Map(); this.outros = new Map(); this.tiros = []; this.zonas = []; this.saques = []; this.agenda = []; this.soltos = []; this.estabulo = new Estabulo(cena); this.social = new Social(this); this.magia = new Magia(this); this.mascotes = new Mascotes(this); this.forte = new Fortaleza(this); this.lar = new Lar(this); this.mar = new Navegacao(this); this.voo = new Alturas(this); this.alem = new Alem(this); this.porao = new Porao(this); this.mundao = new Mundao(this); this.briga = new Briga(this); this.som = som; this.dotes = new Dotes(this); this.pesca = new Pescar(this); this.roda = new Roda(this); this.corre = new Correr(this); this.roca = new Plantar(this); this.festa = new Festa(this); this.dotes.cena = new CenaDotes(this); this.decorar = new Decorar(this);
    this.mira = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.8, depthWrite: false })); this.mira.visible = false; cena.add(this.mira);
    this.rede.ouvir = (t, d, de) => this._rede(t, d, de);
    this.ranking.mudou = () => { this._topo = null; if (this.ligado) this.ui?.marcar(); };
    this.aventura = new Aventura(this);   // this.palco (conversas) nasce junto com a tela, em ui.js
  }

  // ================================================================ comecar e parar
  async iniciar(heroi, { codigo = null } = {}) {
    this.heroi = heroi; this.t = 0; this.agenda = []; const fechou = virarSemana(heroi); codigo = await this.mundao.preparar(codigo); const lote = this.mundao.ativo ? this.mundao.lote() : 0;
    const c = CASAS[lote], p = FRENTE_CASA(c), novo = heroi.nivel === 1 && !heroi.hist.feitas.c0_poco && !heroi.hist.ativas.c0_poco;
    this.eu = { x: novo ? (random() - 0.5) * 7 : p.x, z: novo ? 13 + random() * 2.5 : p.z, y: 0, r: PI, vel: 0, vida: 1, mana: 1, escudo: 0, vivo: true, ativos: [], recargas: {}, combo: 0, status: {}, esquivas: 2, folego: 100, guarda: false, pulo: 0, salta: 0, pediu: 0, lote, invul: 0, b: new Boneco(), ultimoCombate: -99 };
    this.cena.add(this.eu.b.grupo); this.mudou(true); this.eu.vida = this.ficha.vidaMax; this.eu.mana = this.ficha.manaMax; this.cam.yaw = novo ? 0 : c.r; this.cam.dist = this.cam.zoom = config.distancia || this.distPadrao(); this.cam.x = this.eu.x; this.cam.z = this.eu.z; this.cam.y = altura(this.eu.x, this.eu.z);
    if (codigo) await this.rede.conectar(codigo, () => this._ficha()); this.mundo.irParaHora(codigo ? null : 0.37);
    this.eu.id = this.rede.eu; this._novaSim(); this.forte.iniciar(); this._casas(); this.ligado = true; this.ui.entrar();
    this.mundao.comecou(); this.aventura.iniciar(novo); this.magia.iniciar(); this.mascotes.iniciar(); this.mar.lembrar(); if (!config.viuGuarda) this.apos(novo ? 14 : 5, () => this._novidade()); if (!config.viuMar && heroi.nivel >= 4) this.apos(config.viuGuarda ? 6 : 13, () => this._mareNova()); else if (!config.viuAlto && heroi.nivel >= 4) this.apos(config.viuGuarda ? 6 : 13, () => this._altoNovo());
    clearInterval(this._salva); this._salva = setInterval(() => { this.salvar(); this._placar(); }, 12000); const pr = premioDaSemana(fechou, heroi.nivel); if (pr) this.apos(4, () => { this.dar({ ouro: pr.ouro, item: acordada(criarItem({ nivel: heroi.nivel, raridade: pr.raridade })) }); som('raro'); this.ui.banner(`Divisão ${divisaoDe(fechou).nome}`, `A semana fechou com ${fechou} pontos · +${pr.ouro} de ouro e um item`); });
    if (this.ranking.dentro) this.ranking.buscar().then((ok) => { if (ok && this.ligado) this.mudou(); this._placar(); });
  }
  async parar() {
    if (!this.ligado) return; this.mundao.sair(); this.social.encerrar(); this.magia.parar(); this.briga.parar(); this.mascotes.parar(); this.forte.parar(); this.mar.parar(); this.corre.parar(); this.roca.parar(); this.festa.parar(); this.roda.parar(); this.voo.parar(); this.alem.parar(); this.porao.parar(); this.desmontar(true); this.salvar(); this.ligado = false; this.aventura.parar(); this.podio.limpar(); clearInterval(this._salva); await this.rede.sair();
    for (const i of this.inimigos.values()) this._tirar(i); for (const o of this.outros.values()) this._tirarOutro(o); this.inimigos.clear(); this.outros.clear();
    for (const t of this.tiros) this.ef.soltar(t.o); for (const s of this.saques) s.o.removeFromParent(); this.tiros = []; this.saques = []; this.zonas = []; this.eu.b.limpar(); this.eu.b.grupo.removeFromParent(); this.ef.esquecer(this.eu.b); this.mundo.fecharInterior(); this.sim = null; this.horda = null;
  }
  /** Entra em outra sala (ou fica sozinho, sem codigo) sem parar o jogo. */
  async trocarSala(codigo) {
    if (this.rede.online) await this.rede.sair(); for (const o of this.outros.values()) this._tirarOutro(o); this.outros.clear(); codigo = await this.mundao.preparar(codigo); if (this.mundao.ativo) this.eu.lote = this.mundao.lote(); this._limparInimigos(); this.horda = null; this.aventura.viva = null;
    try { if (codigo) { await this.rede.conectar(codigo, () => this._ficha()); this.mundo.irParaHora(null); } } finally { this.eu.id = this.rede.eu; this._novaSim(); this.forte.c = null; this.forte.recalcular(); this._casas(); if (this.mundao.ativo) this.mundao.comecou(); else this.mudou(); this.ui.marcar(); }
  }
  _limparInimigos() { for (const i of this.inimigos.values()) this._tirar(i); this.inimigos.clear(); }
  salvar() { if (this.ligado) salvar(this.heroi); }
  _novaSim() { this.sim = new Simulacao({ dificuldade: config.dificuldade, emitir: (t, d, para) => { if (!para || para === this.eu.id) this._evento(t, d); if (this.rede.online && para !== this.eu.id) this.rede.enviar('ev', [t, d], para); } }); this.dificuldade = config.dificuldade; if (this.forte.feita) this.sim.definirVila(this.forte.n); }
  get mando() { return !this.rede.online || this.rede.mando; }
  apos(s, f) { this.agenda.push({ t: this.t + s, f }); }
  /** Recalcula a ficha e refaz o boneco depois de trocar algo. */
  mudou(visual = false) {
    for (const i of [this.heroi.equip.arma, ...this.heroi.mochila]) if (i?.lenda) crescer(i, this.heroi.nivel); this.dotes.recalcular();
    const antes = this.ficha, v = this.vantagem; this.vantagem = this.ranking.vantagensDe(this.heroi); const d = this.social?.duelo; this.ficha = d ? fichaDuelo(calcularFicha(this.heroi), d.nivel, this.eu.ativos) : calcularFicha(this.heroi, [...this.eu.ativos, { bonus: this.vantagem.bonus }, ...(this.mundao.bonus ? [{ bonus: this.mundao.bonus }] : [])]); if (v.lugar !== this.vantagem.lugar && this.ligado) this.rede.anunciar();
    if (antes) { this.eu.vida = min(this.eu.vida, this.ficha.vidaMax); this.eu.mana = min(this.eu.mana, this.ficha.manaMax); }
    if (visual) { const b = this.eu.b; b.montar(this.heroi.aparencia, this.dotes.cena.meu = visualDe(this.heroi)); this.eu.gigante = null; this._casas(); if (this.ligado) this.aventura.evento('conjunto'); clearTimeout(this._anun); this._anun = setTimeout(() => this.rede.anunciar(), 400); }
    this.ui?.marcar();
  }
  /** Alterna entre mostrar a armadura equipada e a roupa do guarda-roupa. */
  trocarVisual(modo) { const ap = this.heroi.aparencia; ap.modo = modo || (modoVisual(ap) === 'armadura' ? 'roupa' : 'armadura'); this.mudou(true); som('pegar'); const e = this.eu; this.ef.jato({ x: e.x, y: e.y + 0.8, z: e.z, n: 14, cor: '#ffe9b0', vel: 1.6, vida: 0.5, tam: 0.14, grav: -1 }); if (!modo) this.ui.aviso(ap.modo === 'armadura' ? 'Mostrando a armadura equipada' : 'Mostrando a sua roupa', 'bom'); }

  // ================================================================ ranking
  /** Soma pontos da semana. Subir de divisao aparece na tela e ja muda a ficha. */
  pontuar(n) { const h = this.heroi, d = divisaoDe(h.rk?.p || 0); pontuar(h, n); const e = divisaoDe(h.rk.p); if (e !== d && e.de > d.de) { this.mudou(); som('nivel'); this.ui.banner(`Divisão ${e.nome}!`, Object.entries(e.bonus).map(([k, v]) => `+${v}${k === 'sorte' ? '' : '%'} ${k === 'xp' ? 'XP' : k}`).join(' · ')); } this.ui.marcar(); }
  fichaRanking() { virarSemana(this.heroi); return fichaDoRanking(this.heroi, visualDe(this.heroi)); }
  async entrarNoRanking() { const ok = await this.ranking.entrar(this.fichaRanking()); if (ok) { await this.ranking.buscar(true); this.mudou(); this.rede.anunciar(); } return ok; }
  _placar() { if (!this.ligado || !this.ranking.dentro) return; this.ranking.publicar(this.fichaRanking()); if (Date.now() - this.ranking.quando > 6e5) this.ranking.buscar().then((ok) => { if (ok && this.ligado) this.mudou(); }); }
  get topo() { const s = temporada(); if (!this._topo || this._topo.s !== s) { let l = this.ranking.lista(); if (l.length < 2) { const a = ordenar([...this.ranking.gente.values()], s - 1); if (a.length > l.length) l = a; } this._topo = { s, l: l.slice(0, 3) }; } return this._topo.l; }
  _ficha() { const h = this.heroi; return { vila: h.vila.n, pk: this.ranking.pk, lugar: this.vantagem.lugar?.ate || 0, nome: h.nome.slice(0, 18), nivel: h.nivel, classe: h.classe === 'propria' ? h.classePropria.nome : h.classe, ap: h.aparencia, visual: visualDe(h), casa: { ...h.casa, bau: undefined }, casas: h.casas, montaria: montariaParaRede(h), barco: barcoParaRede(h), asas: altoParaRede(h), mascote: mascoteParaRede(h), duelos: h.duelos, titulo: tituloParaRede(h), lote: this.eu.lote, guilda: { nome: h.guilda.nome, cor: h.guilda.cor } }; }

  // ================================================================ rede
  _rede(t, d, de) {
    if (!this.ligado && t !== 'anfitriao') return;
    const o = this.outros.get(de);
    if (t === 'entrou' || t === 'mudou') {
      let n = o; if (!n) { n = { id: de, x: 0, z: 12, r: 0, vel: 0, y: 0, tx: 0, tz: 12, tr: 0, vida: 1, vidaMax: 1, vivo: true, b: new Boneco() }; this.outros.set(de, n); this.cena.add(n.b.grupo); this.ui.mensagem(null, `${d.nome} entrou ${this.mundao.ativo ? 'no Mundão' : 'na sala'}`); som('missao'); }
      n.info = d; d.vila = niveisValidos(d.vila); d.casa = casaValida(d.casa); d.casas = casasValidas(d.casas); d.montaria = montariaDaRede(d.montaria); d.barco = barcoDaRede(d.barco); d.asas = asasDaRede(d.asas); d.mascote = mascoteDaRede(d.mascote); d.duelos = duelosValidos(d.duelos); n.titulo = tituloDaRede(d.titulo); n.lugar = [1, 2, 3].includes(d.lugar) ? d.lugar : 0; if (d.pk) this.ranking.amigo(d.pk, d.nome); try { n.b.montar(d.ap, d.visual); } catch { n.b.montar(aparenciaAleatoria(semente(1)), { peito: 'tunica', pernas: 'calca', pes: 'botas' }); } n.gigante = null;
      if (d.lote === this.eu.lote && d.entrei < this.rede.entrei && !(this.mundao.ativo && this.mundao.eu?.lote >= 0)) { const uso = new Set([...this.outros.values()].map((x) => x.info?.lote)); this.eu.lote = [0, 1, 2, 3, 4, 5, 6, 7].find((i) => !uso.has(i)) ?? 0; this.rede.anunciar(); }
      this.forte.recalcular(); this._casas(); this.ui.marcar(); return;
    }
    if (t === 'saiu') { this.social.saiu(de); if (o) { this.ui.mensagem(null, `${o.info?.nome || 'Alguém'} saiu`); this._tirarOutro(o); this.outros.delete(de); } this.forte.recalcular(); this.sim?.sair(de); this._casas(); this.ui.marcar(); return; }
    if (t === 'anfitriao') { if (this.ligado && this.rede.mando && this.sim) { this.sim.jogador(this.eu.id, this._estadoSim()); this.sim.adotar([...this.inimigos.values()].filter((i) => !i.morto).map((i) => ({ id: i.id, tipo: i.tipo, nivel: i.nivel, x: i.x, z: i.z, vida: i.vida, vidaMax: i.vidaMax, elite: i.elite, bravo: i.bravo })), this.forte.bruto, this.porao.bruto); if (!this.forte.bruto && this.forte.v) this.sim.defesa = { praca: this.forte.v[0] / 100, portoes: this.forte.v[1].map((p) => p / 100) }; } else if (this.ligado) { this._limparInimigos(); this._novaSim(); } this.ui?.marcar(); return; }
    if (!o) return; if (t === 'conv' || t === 'tr' || t === 'du') return this.social.receber(t, d, o);
    if (t === 'st') { [o.tx, o.tz, o.tr, o.vel, o.vida, o.vidaMax, o.flags, o.nivel] = d; o.vivo = !!(o.flags & 1); this.mar.receber(o, d[8]); this.voo.receber(o, d[9]); if (dist({ x: o.x, z: o.z }, { x: o.tx, z: o.tz }) > 14) { o.x = o.tx; o.z = o.tz; } if (this.mando) this.sim.jogador(de, { x: o.tx, z: o.tz, vivo: o.vivo, nivel: o.nivel, furtivo: !!(o.flags & 2), cena: !!(o.flags & 16), ...this.mar.alvoDe(o), alto: !!(o.flags & 2048) || (!!o.no && o.no.y - altura(o.tx, o.tz) > 2.6) }); }
    else if (t === 'vl') this.forte.receber(d, o);
    else if (t === 'mu') this.mundao.chamado();
    else if (t === 'cs') { if (this.mando && Number.isInteger(d)) this.sim.consertar(de, d); }
    else if (t === 'at') { if (this.mando) this.forte.tocar(limitar(d | 0, 1, 50)); }
    else if (t === 'golpe') { if (this.mando) this.sim.golpe(de, d); }
    else if (t === 'foto') { if (de === this.rede.anfitriao) this._foto(d); }
    else if (t === 'ev') { if (de === this.rede.anfitriao) this._evento(d[0], d[1]); }
    else if (t === 'sino') { if (this.mando) this.sim.tocarSino(d); }
    else if (t === 'cv') { if (this.mando && Array.isArray(d)) this.sim.convocar(de, String(d[0]), d[1] | 0); }
    else if (t === 'pi') { if (this.mando) this.sim.porao.pedir(de, d); }
    else if (t === 'ch') { if (this.mando) this.sim.chamar(de, String(d)); }
    else if (t === 'atq') { if (!Array.isArray(d) || !Object.hasOwn(GOLPES, d[0])) return; o.acao = { anim: d[0], t: 0, dur: limitar(+d[1] || 0.6, 0.1, 9), cor: /^#[0-9a-f]{6}$/i.test(d[2]) ? d[2] : '#dfe9ff' }; o.emote = null; }
    else if (t === 'salto') { if (o.monta) o.monta.saltar(); else if (!o.salta) { o.salta = 0.001; som('pulo', dist(o, this.eu)); } }
    else if (t === 'mk') this.briga.marcaDaRede(d);
    else if (t === 'para') o.acao = null;
    else if (t === 'fx') this._visualRemoto(d, o);
    else if (t === 'sg') { const i = this.inimigos.get(d[0]); if (i) this._sangrar(i, o.x, o.z, d[1], d[2]); }
    else if (t === 'emo') o.emote = d;
    else if (t === 'chat') { this.ui.mensagem(o.info?.nome, String(d).slice(0, 160)); o.fala = { t: String(d).slice(0, 80), ate: this.t + 5 }; som('chat'); }
    else if (t === 'apoio') { const a = this.social.duelo ? null : apoioDaRede(d, this.ficha.vidaMax); if (a && dist(o, this.eu) < a.raio + 2) this._receberApoio(a); }
    else if (t === 'reviver') { if (!this.eu.vivo) this.reviver(0.4); }
    else if (t === 'presente') { const it = d?.item && itemValido(d.item); if (it) { this.heroi.mochila.push(it); this.ui.aviso(`${o.info?.nome} te deu ${it.nome}`, 'bom'); som('item'); this.ui.marcar(); } else if (d?.ouro > 0) { const q = min(1e6, Math.floor(+d.ouro) || 0); this.heroi.ouro += q; this.ui.aviso(`${o.info?.nome} te deu ${q} de ouro`, 'bom'); som('moeda'); this.ui.marcar(); } }
  }
  _tirarOutro(o) { this.pesca.saiu(o); this.corre.saiu(o.id); this.mar.tirar(o); this.voo.tirar(o); o.monta?.sair(); o.pet?.sair(); o.pet = null; o.b.limpar(); o.b.grupo.removeFromParent(); this.ef.esquecer(o.b); }
  _casas() { this.lar.pintar(); }
  donoDe(lote) {
    const m = imovelDoLote(lote); if (m) { if (temCasa(this.heroi, m.id)) return { nome: this.heroi.nome, casa: this.heroi.casas[m.id], minha: true, imovel: m }; for (const o of this.outros.values()) if (o.info?.casas?.[m.id]) return { nome: o.info.nome, casa: o.info.casas[m.id], imovel: m }; return null; }
    if (lote === this.eu.lote) return { nome: this.heroi.nome, casa: this.heroi.casa, minha: true }; for (const o of this.outros.values()) if (o.info?.lote === lote) return { nome: o.info.nome, casa: o.info.casa }; return this.mundao.donoDe(lote);
  }
  /** Lugar do mapa onde fica a casa em que a pessoa entrou. */
  foraDaCasa(x = this.eu.x) { const l = loteDe(x); return imovelDoLote(l) || CASAS[l] || CASAS[this.eu.lote]; }
  entrarEm(lote) { this.lar.entrar(lote); }
  _estadoSim() { const e = this.eu; return { x: e.x, z: e.z, vivo: e.vivo, nivel: this.heroi.nivel, furtivo: this.ficha.furtivo, cena: this.emCena || !!this.social.duelo, ...this.mar.alvo(), alto: this.voo.longe || this.corre.ativa }; }
  _golpear(g) { if (this.mando) this.sim.golpe(this.eu.id, g); else this.rede.enviar('golpe', g, this.rede.anfitriao); }

  // ================================================================ inimigos na tela
  _foto(f) {
    const vistos = new Set(); this.horda = f.h || null; this.forte.foto(f); this.porao.receber(f.p); this.dificuldade = f.d;
    for (const l of f.e) {
      const d = lerLinha(l); vistos.add(d.id); let i = this.inimigos.get(d.id); if (i?.morto) continue;
      if (!i) {
        const c = criarInimigo(d.tipo); i = { id: d.id, tipo: d.tipo, d: INIMIGOS[d.tipo], c, x: d.x, z: d.z, r: d.r, y: altura(d.x, d.z), malhas: [], raio: raioDe(d.tipo, d.elite), nasce: 0, flash: 0, alturaTopo: 0 };
        if (d.elite) { c.grupo.scale.multiplyScalar(1.3); } for (const g of [c.grupo, c.longo]) g?.traverse((m) => { if (m.isMesh) i.malhas.push([m, m.material]); }); i.esc = c.grupo.scale.x; i.topo = ({ slime: 1.0, lobo: 1.25, javali: 1.2, urso: 1.75, aranha: 1.1, dragao: 3.3, serpente: 2.7, humano: 1.65, ariete: 2.1, caranguejo: 0.95, gaviao: 0.8, morsa: 1.3, aguaviva: 1, tubarao: 1, salamandra: 0.8, vento: 1.9, mae: 1.2, kraken: 3.6, navio: 4 }[i.d.rig]) * i.esc; this.cena.add(c.grupo); this.inimigos.set(d.id, i);
      }
      const vidaAntes = i.vida; Object.assign(i, { nivel: d.nivel, tx: d.x, tz: d.z, tr: d.r, vel: d.vel, vida: d.vida, vidaMax: d.vidaMax, elite: d.elite, preso: d.preso, lento: d.lento, dot: d.dot, furia: d.furia, bravo: d.bravo, sumiu: 0 }); if (vidaAntes > d.vida + 0.5) i.barraAte = this.t + 6;
    }
    for (const [id, i] of this.inimigos) if (!vistos.has(id) && !i.morto && (i.sumiu = (i.sumiu || 0) + 1) > 6) { this._tirar(i); this.inimigos.delete(id); }
  }
  _tirar(i) { i.c.limpar?.(); i.c.grupo.removeFromParent(); this.ef.esquecer(i.c); if (i.id === this.alvo?.id) this.alvo = null; }
  /** Bicho da agua fica na onda, o que voa passa por cima, o resto pisa no chao. */
  _yDe(i) { return i.d.agua ? this.mar.tona(i.x, i.z) : i.d.voa ? altura(i.x, i.z) : fundo(i.x, i.z); }
  _moverInimigos(dt) {
    for (const [id, i] of this.inimigos) {
      const g = i.c.grupo; if (i.flash > 0) { i.flash -= dt; if (i.flash <= 0) for (const [m, mat] of i.malhas) m.material = mat; }
      if (i.morto) {
        i.morto += dt; if (i.empurra) { const k = max(0, 1 - i.morto * 2.2); i.x += i.empurra[0] * dt * k; i.z += i.empurra[1] * dt * k; } i.c.animar(dt, { morto: true, vel: 0 }); g.position.set(i.x, this._yDe(i) - max(0, i.morto - 1.7) * 1.1 * i.esc, i.z); if (i.morto > 2.8) { this._tirar(i); this.inimigos.delete(id); } continue;
      }
      const k = 1 - Math.exp(-dt * 11); i.x += (i.tx - i.x) * k; i.z += (i.tz - i.z) * k; i.y = this._yDe(i); i.r = giraPara(i.r, i.tr, dt * 10); i.nasce = min(1, i.nasce + dt * 3);
      if (i.acao) { i.acao.t += dt / i.acao.dur; if (i.acao.t >= 1) { i.acao = null; this.ef.rastro(i.c, false); } else if (i.d.arma && !i.d.tiro) this.ef.rastro(i.c, i.acao.t > 0.3 && i.acao.t < 0.6, '#ff7a5a'); }
      const longe = dist(i, this.eu) > 60; if (!longe || (this._q & 3) === 0) i.c.animar(longe ? dt * 4 : dt, { vel: i.preso ? 0 : i.vel, acao: i.acao, guarda: i.bravo, rampa: longe || i.d.agua ? null : rampaDe(i.x, i.z, i.r), preso: i.preso, onda: i.d.barco ? this.mundo.mar?.balanco(i.x, i.z, i.r, 4) : undefined });
      const treme = i.preso ? sin(this.t * 60) * 0.03 : 0, bate = i.flash > 0 ? 1 + i.flash * 0.9 : 1; g.position.set(i.x + treme, i.y, i.z); g.rotation.y = i.r; this.briga.entortar(i, g, dt); g.scale.set(i.esc * i.nasce * bate, i.esc * i.nasce * (2 - bate), i.esc * i.nasce * bate);
      if (this._q % 4 === 0) { if (i.dot) this.ef.jato({ x: i.x, y: i.y + i.topo * 0.5, z: i.z, n: 1, cor: i.corDot || '#ff8a3c', vel: 0.8, vida: 0.6, tam: 0.18, grav: -1.5, espalha: i.raio }); if (i.lento) this.ef.jato({ x: i.x, y: i.y + 0.3, z: i.z, n: 1, cor: '#9be0ff', vel: 0.4, vida: 0.5, tam: 0.14, grav: 0, espalha: i.raio }); if (i.elite) this.ef.jato({ x: i.x, y: i.y + 0.2, z: i.z, n: 1, cor: '#c07bff', vel: 0.6, vida: 0.7, tam: 0.16, grav: -1.4, espalha: i.raio }); if (i.d.fogo && !longe) this.ef.jato({ x: i.x, y: i.y + i.topo * 0.4, z: i.z, n: 1, cor: '#ff7a24', vel: 0.5, vida: 0.8, tam: 0.12, grav: -1.6, espalha: i.raio }); }
    }
  }

  // ================================================================ o que o anfitriao avisa
  _evento(t, d) {
    const e = this.eu, i = d?.id && this.inimigos.get(d.id);
    if (t === 'dano') { if (hypot(d.x - e.x, d.z - e.z) < d.k + this.mar.raio && this.receber(d.d, d.n, d.e, d.x, d.z) && d.m) this.aventura.mordida(); }
    else if (t === 'acao') { if (i && !i.morto) i.acao = { anim: d.a || i.c.animAtaque, t: 0, dur: d.t }; if (i?.d.chefe) som('rugido', dist(i, e)); }
    else if (t === 'tiro') { const o = this.ef.projetil(d.k); o.position.set(d.x, altura(d.x, d.z) + d.h, d.z); this.tiros.push({ o, a: d.a, vx: sin(d.a) * d.v, vz: cos(d.a) * d.v, vida: 26 / d.v, de: 'inimigo', d }); som(d.k === 'flecha' ? 'flecha' : d.k === 'bala' ? 'canhao' : 'magia', hypot(d.x - e.x, d.z - e.z)); if (d.k === 'bala') this.ef.jato({ x: d.x, y: o.position.y, z: d.z, n: 7, cor: '#dcdce2', vel: 1.2, vida: 0.8, tam: 0.35, grav: -0.8, brilho: false, dx: sin(d.a) * 3, dz: cos(d.a) * 3, cresce: 1, alfa: 0.5 }); }
    else if (t === 'aviso') this._aviso(d);
    else if (t === 'morte') this._morreu(d, i);
    else if (t === 'furia') { this.ef.explosao(d.x, altura(d.x, d.z) + 1.5, d.z, 4, '#ff3a2a'); som('rugido', 0); this.ui.aviso(i?.d.rig === 'serpente' ? 'Ela está com fome de novo.' : `${i?.d.nome || 'O chefe'} ficou furioso!`, 'ruim'); }
    else if (t === 'invoca') { this.ef.anel(d.x, d.z, 6, '#a06bff', 0.8); som('grito', dist(d, e)); }
    else if (t === 'horda') this._horda(d);
    else if (t === 'cerco') this.forte.evento(d);
    else if (t === 'luta') { if (!this.roda.luta(d) && !this.porao.luta(d)) this.aventura.luta(d); }
    else if (t === 'chamado') this.aventura.chamado(d);
    else if (t === 'ajuda') this.aventura.ajuda();
  }
  _aviso(d) {
    const cor = d.e === 'fogo' ? '#ff6a1c' : d.e === 'gelo' ? '#6fc8ff' : '#ff4a3c'; this.ef.aviso({ ...d, cor });
    this.apos(d.t, () => {
      const e = this.eu, dx = e.x - d.x, dz = e.z - d.z, m = max(0, hypot(dx, dz) - this.mar.raio * 0.6), lg = hypot(d.x - e.x, d.z - e.z); let pega = false;
      if (d.f === 'circulo') { pega = m < d.r + 0.2; this.ef.anel(d.x, d.z, d.r * 1.1, cor, 0.45); this.ef.poeira(d.x, d.z, 8, 0.9); if (d.raiz) this.ef.pilar(d.x, d.z, d.r * 0.55, d.e ? cor : '#7cc45a', 0.6); if (lg < 24) { this.ef.tremer(d.raiz ? 0.14 : 0.4); som('impacto', lg); } }
      if (d.f === 'anel') { pega = m < d.r && m > d.r0 && !(e.pulo > 0.35); this.ef.anel(d.x, d.z, d.r, cor, 0.6); for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.283, r = d.r0 + random() * (d.r - d.r0); this.ef.jato({ x: d.x + sin(a) * r, y: altura(d.x, d.z) + 0.2, z: d.z + cos(a) * r, n: 2, cor, vel: 1, sobe: 3, vida: 0.7, tam: 0.45, grav: 3, espalha: 0.5 }); } if (lg < 30) { this.ef.tremer(0.5); som('fogo', lg); } }
      if (d.f === 'cone') { pega = m < d.r && difAng(atan2(dx, dz), d.a) < d.ab / 2; for (let k = 0; k < 40; k++) { const a = d.a + (random() - 0.5) * d.ab, v = 8 + random() * 16; this.ef.jato({ x: d.x + sin(a) * 2, y: altura(d.x, d.z) + 1.4, z: d.z + cos(a) * 2, n: 1, cor, vel: 0.6, vida: 0.7, tam: 0.7, grav: 2, dx: sin(a) * v, dz: cos(a) * v, cresce: 0.8 }); } som(d.e === 'fogo' ? 'fogo' : 'gelo', lg); }
      if (d.f === 'linha') { const f = dx * sin(d.a) + dz * cos(d.a), l = abs(dx * cos(d.a) - dz * sin(d.a)); pega = f > -1 && f < d.r && l < d.w / 2 + 0.3; this.ef.poeira(d.x, d.z, 6, 1); som('pesado', lg); }
      if (pega) this.receber(d.d, d.n, d.e, d.x, d.z, 3);
    });
  }
  _horda(d) {
    const e = this.eu, perto = dist(e, ARENA) < 60;
    if (d.fase === 'inicio') { this.ui.banner('A horda desperta!', `Nível ${d.nivel} · vá para a arena a leste da vila`); som('sino'); }
    if (!perto) return;
    if (d.fase === 'onda') { this.ui.banner(`Onda ${d.onda}`, d.chefe ? 'Um chefe se aproxima!' : `Inimigos de nível ${d.nivel}`); som(d.chefe ? 'rugido' : 'grito'); }
    if (d.fase === 'limpa' && e.vivo) { const h = this.heroi, ouro = Math.round((10 + d.nivel * 5) * (1 + d.onda * 0.25) * this.ficha.ouro); h.recordeHorda = max(h.recordeHorda, d.onda); this.dar({ ouro, xp: Math.round((14 + d.nivel * 7) * (1 + d.onda * 0.15)), item: d.onda % 2 === 0 ? criarItem({ nivel: limitar(d.nivel, 1, 50), raridade: sortearRaridade(this.ficha.sorte + d.onda * 12, random, d.onda % 5 === 0 ? 2 : 1) }) : null }); this.pontuar(PONTOS.onda(d)); this.progresso('horda'); this.ui.aviso(`Onda ${d.onda} vencida!`, 'bom'); this.curar(this.ficha.vidaMax * 0.25); }
    if (d.fase === 'fim') this.ui.banner('A horda recuou', d.onda ? `Vocês chegaram à onda ${d.onda}` : 'Ninguém apareceu na arena');
  }
  _morreu(d, i) {
    const h = this.heroi, e = this.eu, def = INIMIGOS[d.tipo];
    if (i && !i.morto) { this.briga.caiu(i); i.morto = 0.001; i.vida = 0; const a = atan2(i.x - e.x, i.z - e.z), f = def.chefe ? 0 : 4; i.empurra = [sin(a) * f, cos(a) * f]; this.ef.rastro(i.c, false); this.ef.morte(i.x, i.y + i.topo * 0.45, i.z, def.sangue || '#a3121c', i.esc * (def.chefe ? 1 : 0.9)); if (i.id === this.alvo?.id) this.alvo = null; }
    som(def.chefe ? 'rugido' : 'acerto', hypot(d.x - e.x, d.z - e.z));
    if (!d.quem.includes(e.id)) return; this.dotes.caiu(i);
    const grupo = 1 + 0.12 * (d.quem.length - 1), nv = min(50, d.nivel), forca = d.elite ? 3 : 1;
    this.dar({ xp: xpInimigo(d.tipo, nv, h.nivel, this.dificuldade) * this.ficha.xp * grupo * forca * (d.cerco ? 0.55 : 1), x: d.x, z: d.z }); h.abates++; this.pontuar(PONTOS.inimigo({ nivel: nv, heroi: h.nivel, elite: d.elite, chefe: def.chefe, dificuldade: this.dificuldade }));
    this._soltar({ tipo: 'ouro', n: Math.round(ouroInimigo(d.tipo, nv) * this.ficha.ouro * forca * (noPorao(d.x) && this.porao.p?.cisma === 'ouro' ? 2 : 1)) }, d.x, d.z);
    for (const [m, ch] of Object.entries(def.solta || {})) if (random() < ch * (1 + this.ficha.sorte / 250)) this._soltar({ tipo: 'mat', id: m, n: def.chefe ? 3 : d.elite ? 2 : 1 }, d.x, d.z);
    const sorte = this.ficha.sorte + ({ dificil: 25, pesadelo: 60 }[this.dificuldade] || 0), n = def.chefe ? 3 : d.elite ? 1 : random() < 0.17 ? 1 : 0;
    for (let k = 0; k < n; k++) this._soltar({ tipo: 'item', item: acordada(criarItem({ nivel: nv, raridade: sortearRaridade(sorte + (def.chefe ? 60 : 0), random, def.chefe ? (k === 0 ? 3 : 2) : d.elite ? 1 : 0) })) }, d.x, d.z);
    { const c = nv >= 6 && conjDoInimigo(d.tipo, { elite: d.elite, chefe: def.chefe, sorte }); if (c) this._soltar({ tipo: 'item', item: criarPeca(c.conj, c.slot, nv, c.raridade) }, d.x, d.z); if (random() < (def.chefe ? NO_BICHO.chefe : d.elite ? NO_BICHO.elite : NO_BICHO.comum) * (1 + this.ficha.sorte / 250)) this._soltar({ tipo: 'gema', g: acharGema(nv, random, this.ficha.sorte) }, d.x, d.z); }
    const b = (h.bestiario[d.tipo] ||= { n: 0, d: {} }); b.n++; this.mascotes.lutou(def.chefe ? 8 : d.elite ? 3 : 1); this.alem.venceu(); this.festa.venceu(d.elite || def.chefe ? { elite: d.elite, chefe: def.chefe } : d); this.aventura.morreu(d); this.progresso('matar', d.tipo);
    if (def.chefe) { h.chefes[d.tipo] = (h.chefes[d.tipo] || 0) + 1; this.progresso('chefe', d.tipo); d.tipo === 'mboitata' ? this.ui.banner('Ela parou', 'Não chegou a cair. Só parou.') : this.ui.banner(`${def.nome} caiu!`, 'Pegue o saque'); this.camaraLenta(0.7); if (d.tipo !== 'mboitata') this.apos(1.6, () => this.grita('vitoria', { espera: 2 })); this.salvar(); }
    else if (d.elite) this.camaraLenta(0.3);
  }
  camaraLenta(s) { if (!this.rede.online) this.lentaAte = performance.now() + s * 1000; }

  // ================================================================ recompensas
  dar({ xp = 0, ouro = 0, item = null, guilda = 0, x, z }) {
    const h = this.heroi; if (ouro) { h.ouro += ouro; } if (item) this.guardar(item); if (guilda) h.guilda.xp += guilda;
    if (xp) {
      const e = this.eu; if (x !== undefined) this.ui.numero(x, altura(x, z) + 1.9, z, `+${Math.round(xp)} xp`, 'xp');
      const subiu = ganharXp(h, xp); if (subiu) { this.mudou(); if (!this.social.duelo) { e.vida = this.ficha.vidaMax; e.mana = this.ficha.manaMax; } if (h.nivel >= NIVEL_DUELO && h.nivel - subiu < NIVEL_DUELO) this.apos(3, () => this.ui.aviso('Duelos liberados! Numa sala, chegue perto de um amigo e chame', 'bom')); this.ef.pilar(e.x, e.z, 1.3, '#ffd24a', 1.1); this.ef.anel(e.x, e.z, 5, '#ffd24a', 0.8); som('nivel'); this.ui.banner(`Nível ${h.nivel}!`, `+${4 * subiu} atributos e +${subiu} de habilidade`); this.progresso('nivel', null, 0); this.mundao.conta('nivel', null, subiu); this.apos(0.8, () => this.grita('nivel', { espera: 3 })); this.pontuar(PONTOS.nivel() * subiu); this.rede.anunciar(); }
    }
    this.ui.marcar();
  }
  guardar(item) { const h = this.heroi; if (h.mochila.length >= MOCHILA_MAX) { this.ui.aviso('Mochila cheia! Venda ou desmonte algo.', 'ruim'); return false; } h.mochila.push(item); this.ui.itemNovo(item); if (item.raridade >= 3) this.grita('raro', { espera: 20 }); return true; }
  _soltar(s, x, z) {
    if (noAlem(x) && (fundo(x, z) < -10 || (noPorao(x) && donoDoChao(x, z) < 0))) { x = this.eu.x; z = this.eu.z; } // nas nuvens o premio cairia no vazio
    const a = random() * 6.28, r = 0.5 + random() * 1.1, o = new THREE.Group(), cor = s.tipo === 'ouro' ? '#ffcf4a' : s.tipo === 'mat' ? MATERIAIS[s.id].cor : s.tipo === 'gema' ? GEMAS[s.g[0]].cor : RARIDADES[s.item.raridade].cor;
    if (s.tipo === 'item') { o.add(criarObjeto('saque', { tecido2: cor })); if (s.item.raridade >= 2) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.16, 4.5, 8, 1, true).translate(0, 2.2, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(1.6), transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); o.add(m); som('raro', dist({ x, z }, this.eu)); } }
    else if (s.tipo === 'gema') { const m = criarObjeto('gema', { brilho: cor }); m.scale.setScalar(0.62 + s.g[1] * 0.1); m.position.y = 0.12; o.add(m); }
    else { const m = figura(s.tipo === 'ouro' ? 'ouro' : s.id, s.tipo === 'ouro' ? 0.36 : 0.5); m.position.y = 0.26; o.add(m); }
    o.position.set(x, altura(x, z) + 0.8, z); this.cena.add(o); this.saques.push({ ...s, o, x, z, vx: cos(a) * r * 2, vz: sin(a) * r * 2, vy: 4, t: 0, y: altura(x, z) + 0.8, cor });
  }
  _saques(dt) {
    const e = this.eu;
    this.saques = this.saques.filter((s) => {
      s.t += dt; const d = dist(s, e);
      if (s.t > 0.55 && e.vivo && d < (s.tipo === 'item' ? 3 : 7) + max(0, s.t - 4) && !(s.tipo === 'item' && this.heroi.mochila.length >= MOCHILA_MAX)) { const k = min(1, dt * (4 + s.t * 3)); s.x += (e.x - s.x) * k; s.z += (e.z - s.z) * k; s.y += (e.y + 0.8 - s.y) * k; if (d < 0.8) { this._pegar(s); s.o.removeFromParent(); return false; } }
      else { const c = altura(s.x, s.z); s.vy -= 14 * dt; s.y += s.vy * dt; if (s.y < c) { s.y = c; s.vy *= -0.35; s.vx *= 0.4; s.vz *= 0.4; } s.x += s.vx * dt; s.z += s.vz * dt; }
      s.o.position.set(s.x, s.y, s.z); s.o.rotation.y += dt * 1.6; if (s.t > 90 || d > 90) { s.o.removeFromParent(); return false; } return true;
    });
  }
  _pegar(s) {
    const h = this.heroi, e = this.eu;
    if (s.tipo === 'ouro') { h.ouro += s.n; this.ui.numero(e.x, e.y + 2, e.z, `+${s.n}`, 'ouro'); som('moeda'); } else if (s.tipo === 'mat') { h.materiais[s.id] = (h.materiais[s.id] || 0) + s.n; this.ui.ganho(`${MATERIAIS[s.id].nome} ×${s.n}`, s.cor, s.id); som('pegar'); } else if (s.tipo === 'gema') this.pegouGema(s.g); else { this.guardar(s.item); som(s.item.raridade >= 2 ? 'raro' : 'item'); }
    this.ui.marcar();
  }
  pegouGema(g) { ganharGema(this.heroi, g); this.ui.ganho(nomeDaGema(g), GEMAS[g[0]].cor, `gema_${g[0]}_${g[1]}`); som('cristal'); this.progresso('gema', g[0]); this.ui.marcar(); }
  /** Um acontecimento conta para a guilda e para a historia. */
  progresso(tipo, alvo = null, n = 1) {
    for (const m of this.heroi.missoes) if (m.tipo === tipo && (!m.alvo || m.alvo === alvo) && m.feito < m.n) { m.feito = min(m.n, m.feito + n); if (m.feito >= m.n) { this.ui.aviso(`Missão pronta: ${m.texto}. Volte à guilda!`, 'bom'); som('missao'); } }
    this.aventura.evento(tipo, alvo, n); this.ui.marcar();
  }
  /** Conversa ou cena na tela: ninguem anda, bate ou apanha. */
  get emCena() { return !!this.palco?.ativa || !!this.decorar?.ativo || !!this.ui?.tela || this.aventura.fimT != null; }

  // ================================================================ mirar e bater
  _alvos() { const p = this.rede.online ? this.social.alvos() : []; return this.social.duelo ? p : [...this.inimigos.values()].filter((i) => !i.morto).concat(p); }
  /** Escolhe quem esta mais na frente e mais perto, dentro do alcance. */
  _melhorAlvo(alcance, ang) {
    const e = this.eu; if (this.alvo && !this.alvo.morto && this.alvo.fixo && dist(this.alvo, e) < alcance + this.alvo.raio + 2) return this.alvo; let m = null, nota = 1e9;
    for (const i of this._alvos()) { const d = dist(i, e) - i.raio; if (d > alcance) continue; const n = d * (0.45 + difAng(atan2(i.x - e.x, i.z - e.z), ang) * (alcance > 6 ? 1.25 : 0.5)) - (i.bravo ? 0.6 : 0); if (n < nota) { nota = n; m = i; } } return m;
  }
  trocarAlvo() { const e = this.eu, l = this._alvos().filter((i) => dist(i, e) < 30).sort((a, b) => dist(a, e) - dist(b, e)); if (!l.length) return; const k = l.indexOf(this.alvo); if (this.alvo) this.alvo.fixo = false; this.alvo = l[(k + 1) % l.length]; this.alvo.fixo = true; }
  _dirMouse() { if (this.ctl.travado) return this.cam.yaw + PI; if (performance.now() - this.ctl.mouse.viu > 1500) return null; const p = v1.set((this.ctl.mouse.x / innerWidth) * 2 - 1, 1 - (this.ctl.mouse.y / innerHeight) * 2, 0.5).unproject(this.camera).sub(this.camera.position); if (p.y > -0.02) return atan2(p.x, p.z); const k = (this.eu.y + 0.5 - this.camera.position.y) / p.y; return atan2(this.camera.position.x + p.x * k - this.eu.x, this.camera.position.z + p.z * k - this.eu.z); }
  atacar() {
    if (this.corre.ativa) { this.pular(); return true; }
    if (this.coleta) return this._apertaColeta(); { const r = this.mar.atacar() ?? this.voo.atacar(); if (r !== null) return r; } const e = this.eu, a = this.ficha.arma; this.desmontar(); if (!e.vivo || e.dash || e.rola || (e.acao && e.acao.t < (e.acao.basico ? 0.8 : 0.72))) return false; e.guarda = false;
    if (this.t - (e.fimAtaque || 0) > 0.75) e.combo = 0;
    const dir = this._dirMouse() ?? e.r, al = this._melhorAlvo(a.projetil ? a.alcance : a.alcance + 2.2, dir), B = this.briga, tonto = !!al && B.tonto(al) && dist(al, e) - al.raio < (a.projetil ? 10 : a.alcance + 2), q = escolherGolpe(this.ficha.tipoArma, a, { t: this.t, combo: e.combo, noAr: e.salta > 0 && e.pulo > 0.3, rolouEm: e.rolouEm, contraAte: e.contraAte }, tonto), g = q.g;
    if (q.quando) { e.combo = 0; e.rolouEm = -9; e.contraAte = 0; } else e.combo++;
    if (al) { if (this.alvo && this.alvo !== al) this.alvo.fixo = false; this.alvo = al; } e.r = al ? atan2(al.x - e.x, al.z - e.z) : dir; const golpe = { fim: q.fim, quando: q.quando, ultima: false };
    this._agir(q.nome, g.tempo / this.ficha.cadencia, (n) => { golpe.ultima = n === g.bate.length; if (a.projetil) this._atirar(g, al, q, golpe); else this._cortar(g, n, q, golpe); }, { basico: true, avanca: al ? min(g.avanca, max(0, dist(al, e) - al.raio - 1.2)) : g.avanca * 0.6 });
    if (q.nome === 'mergulho') { e.mergulha = e.pulo; e.salta = 0; } B.comecou(q); som(a.projetil ? 'esquiva' : g.impacto || ['montante', 'martelo', 'machado', 'clava', 'alabarda'].includes(this.ficha.tipoArma) ? 'pesado' : 'corte'); return true;
  }
  _agir(anim, dur, bater, extra = {}) { const e = this.eu, g = GOLPES[anim]; this.desmontar(); e.emote = null; e.acao = { anim, t: 0, dur, g, n: 0, bater, avanca: 0, ...extra }; const cor = extra.cor || this.corArma(); e.acao.cor = cor; this.rede.enviar('atq', [anim, +dur.toFixed(2), cor]); }
  corArma() { return this.briga.cor(); }
  _cortar(g, n, q, golpe) {
    const e = this.eu, a = this.ficha.arma, giga = this.ficha.gigante ? 1.3 : 1, alc = a.alcance * (g.curto ? 0.85 : 1) * giga, arco = min(360, a.arco + g.arco) * (PI / 360), cor = this.corArma(), mult = g.mult * q.mult * parteDoGolpe(g, n), v = this.briga.visual; let bateu = 0;
    for (const i of this._alvos()) { const d = dist(i, e) - i.raio; if (d > alc) continue; if (arco < 3.1 && d > 0.35 && difAng(atan2(i.x - e.x, i.z - e.z), e.r) > arco + 0.2) continue; bateu++; this.ferir(i, mult, { arma: golpe, critExtra: golpe.ultima ? q.critico : 0, efeito: { empurra: golpe.ultima || g.bate.length < 2 ? (g.empurra || 0.5) - (g.puxa ? g.puxa + 0.5 : 0) : 0.08, ...(g.atordoa ? { atordoa: g.atordoa } : {}) }, pesado: g.impacto || a.cad < 1.2 }); }
    if (g.impacto && golpe.ultima) { const x = e.x + sin(e.r) * 1.7, z = e.z + cos(e.r) * 1.7; this.ef.anel(x, z, g.impacto * giga, cor, 0.4); this.ef.poeira(x, z, 12, 0.7); this.ef.jato({ x, y: altura(x, z) + 0.15, z, n: 12, cor: '#9a8a70', vel: 4.5, sobe: 1.5, vida: 0.7, tam: 0.14, grav: 14, brilho: false, espalha: 0.5 }); this.ef.tremer(0.28); som('impacto'); }
    if (g.arco >= 200) this.ef.corte(e.x, e.y + (q.nome === 'rasteira' ? 0.3 : 0.75), e.z, e.r, alc, min(330, a.arco + g.arco), cor); if (bateu > 1) this.ef.tremer(0.06); if (q.fim && !bateu && golpe.ultima && v?.[0] === 'vento' && v[1] > 2 && !this.social.duelo) this.briga.laminas(3, v[1]);
    this._quebraFurtivo();
  }
  _quebraFurtivo() { const e = this.eu, n = e.ativos.length; if (!this.ficha.furtivo) return; e.ativos = e.ativos.filter((a) => !a.bonus.furtivo); if (e.ativos.length !== n) this.mudou(); }
  _boca() { const b = this.mar.boca(); if (b) return b; const e = this.eu, h = this.ficha.gigante ? 1.6 : 1.05; return { x: e.x + sin(e.r) * 0.6, y: e.y + h, z: e.z + cos(e.r) * 0.6 }; }
  _atirar(g, al, q, golpe) {
    const a = this.ficha.arma, p = this._boca(), ang = al && !al.morto ? atan2(al.x - p.x, al.z - p.z) : this.eu.r, magia = a.projetil === 'magia'; this.eu.r = ang;
    this._lancar({ visual: a.projetil, n: g.flechas || 1, abre: g.abre || 0, vel: magia ? 24 : 38, alcance: a.alcance, tam: g.grande ? 1.9 : 1, explode: g.grande ? 2.4 : 0, persegue: magia, enc: this.briga.visual, critico: q.critico, cor: magia ? (this.heroi.equip.arma?.raridade || this.briga.visual ? this.corArma() : CORES_TIRO.magia) : null }, g.mult * q.mult, ang, al, 'eu', p, { arma: golpe }); som(magia ? 'magia' : 'flecha'); this._quebraFurtivo();
  }
  _lancar(h, mult, ang, alvo, de = 'eu', p = this._boca(), op = {}) {
    const n = h.n || 1, abre = ((h.abre || 0) * PI) / 180;
    for (let k = 0; k < n; k++) { const a = ang + (n > 1 ? (k / (n - 1) - 0.5) * abre : 0), o = this.ef.projetil(h.visual, h.cor, h.tam, h.enc); o.position.set(p.x, p.y, p.z); o.rotation.y = a; const ty = alvo && !alvo.morto ? (alvo.y + alvo.topo * 0.5 - p.y) / max(1, dist(alvo, p) / h.vel) : 0; this.tiros.push({ o, a, vx: sin(a) * h.vel, vz: cos(a) * h.vel, vy: limitar(ty, -6, 6), vida: h.alcance / h.vel, total: h.alcance / h.vel, de, h, mult, alvo, pegos: new Map(), op, vel: h.vel }); }
    if (de === 'eu') this.rede.enviar('fx', { k: 'tiro', h: { visual: h.visual, cor: h.cor, n: h.n, abre: h.abre, vel: h.vel, alcance: h.alcance, tam: h.tam, volta: h.volta, explode: h.explode, fura: h.fura, enc: h.enc }, a: +ang.toFixed(3), p: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)] });
  }
  _tiros(dt) {
    const e = this.eu;
    this.tiros = this.tiros.filter((t) => {
      const p = t.o.position; t.vida -= dt; this.ef.rastroProjetil(t.o, dt);
      if (t.de === 'inimigo') {
        p.x += t.vx * dt; p.z += t.vz * dt; p.y += (altura(p.x, p.z) + min(1, t.d.h) - p.y) * min(1, dt * 5); t.o.rotation.y = t.a; if (noPorao(p.x) && donoDoChao(p.x, p.z) < 0) t.vida = 0;
        if (e.vivo && (e.barco ? this.mar.acerta(p.x, p.z) : hypot(p.x - e.x, p.z - e.z) < 0.55 && abs(p.y - e.y) < 2.2) && this.receber(t.d.d, t.d.n, t.d.e, p.x - t.vx, p.z - t.vz)) { this.ef.jato({ x: p.x, y: p.y, z: p.z, n: 10, cor: t.o.userData.cor, vel: 3, vida: 0.4, tam: 0.18 }); this.ef.soltar(t.o); return false; }
        if (t.vida <= 0) { this.ef.soltar(t.o); return false; } return true;
      }
      const h = t.h; if (h.persegue && t.alvo && !t.alvo.morto) { t.a = giraPara(t.a, atan2(t.alvo.x - p.x, t.alvo.z - p.z), dt * 7); t.vx = sin(t.a) * t.vel; t.vz = cos(t.a) * t.vel; t.vy = (t.alvo.y + t.alvo.topo * 0.5 - p.y) * 5; }
      if (h.volta && t.vida < t.total / 2) { if (!t.voltando) { t.voltando = true; t.pegos.clear(); t.vida = 9; t.total = 99; } const de = t.de === 'eu' ? e : t.dono || e, m = dist(p, de); if (m < 1) { if (t.de === 'eu') som('pegar'); this.ef.soltar(t.o); return false; } t.vx = ((de.x - p.x) / m) * t.vel * 1.2; t.vz = ((de.z - p.z) / m) * t.vel * 1.2; }
      p.x += t.vx * dt; p.z += t.vz * dt; const chao = altura(p.x, p.z); p.y = max(chao + 0.35, p.y + (t.vy || 0) * dt); t.o.rotation.y = atan2(t.vx, t.vz); let fim = t.vida <= 0;
      if (t.de === 'eu') for (const i of this._alvos()) {
        if (hypot(i.x - p.x, i.z - p.z) > i.raio + (h.larga || (h.visual === 'orbe' ? 1.6 : 0.45)) || p.y > i.y + i.topo + 0.7) continue; const visto = t.pegos.get(i); if (visto !== undefined && !(h.repete && this.t - visto > h.repete)) continue;
        t.pegos.set(i, this.t); this.ferir(i, t.mult * (h.mult && t.op.hab ? h.mult : 1), { ...t.op, efeito: h.efeito, critExtra: h.critico, rouba: h.rouba, dx: t.vx / t.vel, dz: t.vz / t.vel, cor: h.cor });
        if (h.salta) this._saltar(i, h, t.mult * h.mult, [i]); if (!h.fura || (!h.repete && !h.volta && t.pegos.size > h.fura)) { fim = true; break; }
      }
      if (!fim && p.y <= chao + 0.36 && t.vy < -2) fim = true;
      if (fim) { if (h.explode) { this.ef.explosao(p.x, p.y, p.z, h.explode, h.cor || t.o.userData.cor); som(h.visual === 'fogo' ? 'fogo' : 'impacto', dist(p, e)); if (t.de === 'eu') for (const i of this._alvos()) if (!(t.pegos.has(i) && !h.repete) && hypot(i.x - p.x, i.z - p.z) < h.explode + i.raio) this.ferir(i, t.mult * (t.op.hab ? h.mult : 1) * 0.8, { ...t.op, efeito: h.efeito, cor: h.cor }); } else this.ef.jato({ x: p.x, y: p.y, z: p.z, n: 6, cor: t.o.userData.cor, vel: 2, vida: 0.3, tam: 0.15 }); this.ef.soltar(t.o); return false; }
      return true;
    });
  }
  _saltar(de, h, mult, vistos) { if (vistos.length >= h.salta) return; const i = this._alvos().filter((x) => !vistos.includes(x) && dist(x, de) < 9).sort((a, b) => dist(a, de) - dist(b, de))[0]; if (!i) return; this.apos(0.09, () => { if (i.morto) return; this.ef.raio(v1.set(de.x, de.y + de.topo * 0.5, de.z).clone(), v2.set(i.x, i.y + i.topo * 0.5, i.z).clone(), h.cor); som('raio', dist(i, this.eu)); this.ferir(i, mult * 0.85, { cor: h.cor, elem: 'raio' }); this._saltar(i, h, mult * 0.85, [...vistos, i]); }); }

  /** Aplica um golpe meu: conta o dano, manda ao anfitriao e mostra tudo. */
  ferir(i, mult, { critExtra = 0, efeito = null, rouba = 0, pesado = false, dx, dz, cor = null, silencio = false, elem = null, arma = null, marca = null } = {}) {
    const B = this.briga, e = this.eu; if (dx === undefined) { const m = dist(i, e) || 1; dx = (i.x - e.x) / m; dz = (i.z - e.z) / m; }
    if (i.morto) return 0; if (i.jogador) { const v = this.social.acertar(i, mult, { critExtra, efeito, pesado, cor, silencio, rouba }); if (v) B.acertou(i, { dano: v, mult, critico: false, pesado, arma, dx, dz, cor: cor || (arma && B.visual ? B.cor() : null), silencio }); return v; }
    const f = this.ficha, h = this.heroi, surpresa = f.furtivo ? 1.8 : 1, el = elem || TIPO_ARMA[f.tipoArma] || null, vs = multElemento(i.tipo, el), { dano, critico } = rolarGolpe(f, mult * surpresa * vs * B.bonus() * this.dotes.mult(i) * (e.perfeita > this.t ? 1.4 : 1), h.nivel, i.nivel, { critExtra: critExtra + (surpresa > 1 ? 40 : 0) + (silencio ? 0 : this.dotes.critico(arma)) }), ef = {};
    if (vs !== 1) this.descobriu(i, el, vs);
    if (efeito) { for (const k of ['atordoa', 'lento', 'empurra']) if (efeito[k]) ef[k] = efeito[k]; for (const [k, c, q] of [['sangra', '#c8202c', 'corte'], ['queima', '#ff8a3c', 'fogo'], ['veneno', '#8ad14f', 'veneno']]) if (efeito[k]) { ef.dps = Math.round(f.dano * efeito[k] * 0.42 * multElemento(i.tipo, q) * vantagem(h.nivel, i.nivel)); ef.cor = c; } }
    if (!ef.dps && f.sangra && random() < f.sangra) { ef.dps = Math.round(f.dano * 0.16 * vantagem(h.nivel, i.nivel)); ef.cor = '#c8202c'; } if (f.venenoArma && !ef.dps) { ef.dps = Math.round(f.dano * 0.22); ef.cor = '#8ad14f'; } if (f.poderes.has('gelo') && random() < 0.25) ef.lento = 2.5; if (ef.cor) i.corDot = ef.cor;
    const x = arma ? B.encantar(i, dano, mult, ef) : null, fim = silencio ? 0 : this.dotes.executa(i, dano + (x?.extra || 0), arma), tudo = fim || dano + (x?.extra || 0); if (fim) this.ui.numero(i.x, i.y + i.topo * 1.1, i.z, 'Acabou!', 'critico', '#a78bff');
    this._golpear({ id: i.id, d: tudo, e: Object.keys(ef).length ? ef : undefined }); i.vida = max(0, i.vida - tudo); i.barraAte = this.t + 6; e.ultimoCombate = this.t;
    i.flash = 0.09; for (const [m] of i.malhas) if (m.material !== MAT_FLASH) m.material = MAT_FLASH; this._sangrar(i, e.x, e.z, critico ? 1.8 : pesado ? 1.4 : 1, critico); if (this.rede.online) this.rede.enviar('sg', [i.id, critico ? 1.8 : 1, critico ? 1 : 0]);
    if (config.numeros) { this.ui.numero(i.x + (random() - 0.5) * 0.6, i.y + i.topo * 0.9, i.z, dano, critico ? 'critico' : vs > 1 ? 'fraco' : vs < 1 ? 'resiste' : 'dano', cor); if (x) this.ui.numero(i.x + (random() - 0.5) * 0.9, i.y + i.topo * 0.62, i.z, x.extra, 'elemento', ENCANTOS[x.el].cor); } if (!silencio) som(critico ? 'critico' : 'acerto', dist(i, e)); if (critico || pesado) { this.congela = max(this.congela, critico ? 0.055 : 0.07); this.ef.tremer(critico ? 0.12 : 0.18); }
    const r = f.roubo + rouba; if (r) this.curar((dano * r) / 100, false); B.acertou(i, { dano: tudo, mult, critico, pesado, arma, dx, dz, elem, marca, x, cor, silencio });
    if (!silencio && f.poderes.has('cadeia') && random() < 0.2) this._saltar(i, { salta: 4, cor: '#d9ccff' }, 0.5, [i]); if (critico && !silencio && f.poderes.has('explosao')) { this.ef.explosao(i.x, i.y + 0.8, i.z, 3, '#ffae3b'); for (const o of this._alvos()) if (o !== i && dist(o, i) < 3 + o.raio) this.ferir(o, 0.5, { silencio: true }); }
    this.dotes.acertou(i, { critico, pesado, arma, silencio, dx, dz }); return dano;
  }
  /** De tempos em tempos olha o que o heroi ja guarda: conquista nova vira aviso, ouro e, as vezes, titulo. */
  _feitos(dt) {
    if ((this.olhaF = (this.olhaF ?? 5) - dt) > 0) return; this.olhaF = 2.5; if (this.emCena || this.palco.ativa || this.social.duelo) return; const h = this.heroi; marcarSemana(h, temporada());
    const { l, ouro } = novosFeitos(h); if (!l.length) return; som('raro'); this.ui.marcar(); this.salvar(); if (l.length > 2) { this.ui.aviso(`${l.length} conquistas! +${ouro} de ouro. Veja no troféu`, 'feito', 'Trophy'); return; }
    for (const f of l) this.ui.aviso(`${f.nome}${f.titulo ? ` · título novo: ${f.titulo}` : ''}`, 'feito', 'Trophy');
  }
  /** Anota no bestiario o que doi mais e o que doi menos em cada bicho. */
  descobriu(i, el, vs) { const b = (this.heroi.bestiario[i.tipo] ||= { n: 0, d: {} }); if (b.d[el]) return; b.d[el] = vs; this.ui.aviso(vs > 1 ? `${i.d.nome}: ponto fraco descoberto (${ELEMENTOS[el].nome})` : `${i.d.nome} resiste a ${ELEMENTOS[el].nome}`, vs > 1 ? 'bom' : ''); }
  _sangrar(i, x, z, forca, critico) { const m = hypot(i.x - x, i.z - z) || 1; this.ef.sangue(i.x, i.y + i.topo * 0.55, i.z, i.d.sangue || '#a3121c', (i.x - x) / m, (i.z - z) / m, forca * min(1.7, 0.7 + i.esc * 0.3)); if (critico) this.ef.jato({ x: i.x, y: i.y + i.topo * 0.55, z: i.z, n: 8, cor: '#fff0c0', vel: 5, vida: 0.2, tam: 0.16, grav: 0 }); }

  // ================================================================ habilidades
  /** As habilidades da barra e o grau de cada uma. No duelo sao as quatro da classe, todas abertas e no primeiro grau. */
  barra() { return this.social.duelo?.barra || this.heroi.barra; }
  grau(id) { return this.social.duelo ? 1 : this.heroi.habilidades[id] || 0; }
  abriu(k) { return !!this.social.duelo || abriuEspaco(this.heroi, k); }
  usarHab(k) {
    const e = this.eu, id = this.barra()[k], def = HABILIDADES[id]; if (!def || !e.vivo || e.dash || e.rola) return; if (!this.abriu(k)) return this.ui.aviso(`Libera no nível ${[1, 3, 6, 10][k]}`, 'ruim'); const rank = this.grau(id); if (!rank) return this.ui.aviso(`Aprenda esta habilidade primeiro${etiqueta('habilidades') && !this.ui.toque ? ` (tecla ${etiqueta('habilidades')})` : ''}`, 'ruim');
    if ((e.recargas[id] || 0) > this.t || (e.acao && !e.acao.basico && e.acao.t < 0.7)) return; if (e.mana < def.mana) { som('erro'); return this.ui.aviso('Mana insuficiente', 'ruim'); }
    if (!(this.ficha.poderes.has('eco') && random() < 0.2)) e.mana -= def.mana; e.recargas[id] = this.t + def.recarga * (1 - 0.04 * (rank - 1)); this._executar(def, multHabilidade(id, rank), id); this.dotes.habilidade();
  }
  usarForte() { const e = this.eu, f = this.ficha.arma.forte; if (!f || !e.vivo || e.dash || e.rola || (e.recargas.forte || 0) > this.t || (e.acao && !e.acao.basico && e.acao.t < 0.7)) return; this.grita(`ataque${1 + Math.floor(random() * 3)}`, { chance: 0.3, espera: 14 }); e.recargas.forte = this.t + 5; this._executar({ cor: this.corArma(), ...f, arma: {}, ...(this.briga.visual ? { cor: this.corArma(), enc: this.briga.visual } : {}) }, 1, 'forte'); this.ui.falaHab(f.nome); }
  _executar(h, m, id) {
    const e = this.eu, dir = this._dirMouse() ?? e.r, al = this._melhorAlvo(h.alcance || h.dist || 9, dir); if (al) this.alvo = al; e.r = al ? atan2(al.x - e.x, al.z - e.z) : dir;
    const g = GOLPES[h.anim] || GOLPES.magia, dur = limitar(0.62 * g.tempo, 0.5, 1.15); if (h.costas && al) { this.ef.jato({ x: e.x, y: e.y + 0.8, z: e.z, n: 18, cor: h.cor, vel: 2, vida: 0.5, tam: 0.4, grav: -1 }); e.x = al.x - sin(al.r) * (al.raio + 1.1); e.z = al.z - cos(al.r) * (al.raio + 1.1); colidir(e, 0.35); e.r = atan2(al.x - e.x, al.z - e.z); som('perfeita'); }
    if (h.tipo === 'investida') { this._agir(h.anim, 0.55, () => {}, { cor: h.cor }); return this._investir(h, m, al); }
    let vezes = 0; const uma = !(h.golpes && h.tipo === 'corpo'); this._agir(h.anim, dur, () => { if (uma && vezes++) return; this._efeito(h, m, al, id); }, { cor: h.cor }); som({ projetil: h.visual === 'flecha' ? 'flecha' : 'magia', apoio: 'grito' }[h.tipo] || 'pesado');
  }
  _efeito(h, m, al, id) {
    const e = this.eu, mult = (h.mult || 0) * m, longe = al && !al.morto ? { x: al.x, z: al.z } : { x: e.x + sin(e.r) * min(9, h.alcance || 9), z: e.z + cos(e.r) * min(9, h.alcance || 9) }, op = { efeito: h.efeito, critExtra: h.critico, rouba: h.rouba, cor: h.cor, elem: h.elem, arma: h.arma };
    if (h.tipo === 'corpo') { const arco = (h.arco * PI) / 360; let n = 0; for (const i of this._alvos()) if (dist(i, e) < h.alcance + i.raio && (dist(i, e) < 1 || difAng(atan2(i.x - e.x, i.z - e.z), e.r) < arco + 0.15)) { this.ferir(i, mult, { ...op, pesado: !h.golpes }); n++; } if (h.curaPorAlvo && n) this.curar(this.ficha.curaBase * h.curaPorAlvo * min(4, n) * m); this._ver('corte', { x: e.x, z: e.z, r: h.alcance, a: e.r, arco: h.arco, cor: h.cor, y: 0.4 + random() * 0.7, inc: (random() - 0.5) * 0.8 }); }
    if (h.tipo === 'area') {
      const c = h.alcance ? longe : { x: e.x + sin(e.r) * (h.frente || 0), z: e.z + cos(e.r) * (h.frente || 0) }, cai = () => { let n = 0; for (const i of this._alvos()) if (dist(i, c) < h.raio + i.raio) { this.ferir(i, mult, { ...op, pesado: true, efeito: h.puxa ? { ...h.efeito, empurra: -h.puxa } : h.efeito }); n++; } if (h.curaPorAlvo && n) this.curar(this.ficha.curaBase * h.curaPorAlvo * n * m); };
      if (h.atraso) { this._ver('meteoro', { x: c.x, z: c.z, r: h.raio, t: h.atraso, cor: h.cor }); this.apos(h.atraso, cai); som('fogo'); } else { cai(); this._ver('area', { x: c.x, z: c.z, r: h.raio, cor: h.cor || '#ffd9a0', id }); }
    }
    if (h.tipo === 'projetil') { const p = this._boca(); this._lancar(h, m, al && !al.morto ? atan2(al.x - p.x, al.z - p.z) : e.r, al, 'eu', p, { hab: true, elem: h.elem || 'neutro', arma: h.arma }); }
    if (h.tipo === 'chuva') { const z = { h, m, x: h.segue || h.aqui ? e.x : longe.x, z: h.segue || h.aqui ? e.z : longe.z, n: h.golpes, prox: 0, passo: h.dura / h.golpes }; this.zonas.push(z); if (!h.segue) this._ver('zona', { x: z.x, z: z.z, r: h.raio, t: h.dura, cor: h.cor || '#ffd24a' }); }
    if (h.tipo === 'apoio') { const d = { cor: h.cor || '#ffd24a', raio: h.raio, cura: h.cura ? this.ficha.curaBase * h.cura * m : 0, escudo: h.escudo ? this.ficha.curaBase * h.escudo * m : 0, bonus: h.bonus && Object.fromEntries(Object.entries(h.bonus).map(([k, v]) => [k, ['furtivo', 'venenoArma'].includes(k) ? v : Math.round(v * m * 10) / 10])), dura: h.dura, nome: h.nome, icone: h.icone }; this._receberApoio(d); if (h.grupo && !this.social.duelo) this.rede.enviar('apoio', d); this._ver('apoio', { x: e.x, z: e.z, r: h.grupo ? 6 : 2.4, cor: d.cor }); }
    if (h.tipo === 'teleporte') { this.ef.jato({ x: e.x, y: e.y + 0.8, z: e.z, n: 24, cor: h.cor, vel: 2.5, vida: 0.5, tam: 0.3 }); for (let k = 0; k < 12; k++) mover(e, e.x + sin(e.r) * (h.dist / 12), e.z + cos(e.r) * (h.dist / 12), 0.35); this.ef.jato({ x: e.x, y: altura(e.x, e.z) + 0.8, z: e.z, n: 24, cor: h.cor, vel: 2.5, vida: 0.5, tam: 0.3 }); e.invul = this.t + 0.3; som('perfeita'); }
  }
  _receberApoio(d) { const e = this.eu; if (!e.vivo) return; if (d.cura) this.curar(d.cura); if (d.escudo) { e.escudo = max(e.escudo, Math.round(d.escudo)); e.escudoAte = this.t + (d.dura || 8); } if (d.bonus) this.ativar({ nome: d.nome, bonus: d.bonus, dura: d.dura, cor: d.cor, icone: d.icone }); this.ef.curar(e.x, e.y, e.z, d.cor); }
  ativar(a) { const e = this.eu; e.ativos = e.ativos.filter((x) => x.nome !== a.nome); e.ativos.push({ ...a, ate: this.t + a.dura }); const v = this.ficha.vidaMax; this.mudou(); if (this.ficha.vidaMax > v) e.vida += this.ficha.vidaMax - v; }
  _investir(h, m, al) {
    const e = this.eu, d = al ? min(h.dist, dist(al, e) + (h.salto ? 0 : 2)) : h.dist * 0.8, x0 = e.x, z0 = e.z, pegos = new Set(); e.invul = this.t + 0.4; som('esquiva');
    e.dash = { t: 0, dur: h.salto ? 0.5 : 0.24, passo: d, salto: h.salto, r: e.r, durante: () => { if (h.salto) return; this.ef.jato({ x: e.x, y: e.y + 0.7, z: e.z, n: 3, cor: h.cor || '#ffd9a0', vel: 0.8, vida: 0.35, tam: 0.35, grav: 0 }); for (const i of this._alvos()) if (!pegos.has(i) && dist(i, e) < h.raio + i.raio) { pegos.add(i); this.ferir(i, h.mult * m, { efeito: h.efeito, critExtra: h.critico, pesado: true, elem: h.elem, arma: h.arma }); this.ef.corte(i.x, i.y + i.topo * 0.5, i.z, e.r + PI / 2, 1.6, 160, h.cor || '#ffffff', random() * 2); } }, fim: () => { if (h.salto) { for (const i of this._alvos()) if (dist(i, e) < h.raio + i.raio) this.ferir(i, h.mult * m, { efeito: h.efeito, pesado: true, elem: h.elem }); this._ver('area', { x: e.x, z: e.z, r: h.raio, cor: h.cor || '#ffb45a' }); } else this._ver('linha', { x: x0, z: z0, x1: e.x, z1: e.z, cor: h.cor || '#ffffff' }); } };
  }
  _zonas(dt) {
    const e = this.eu;
    this.zonas = this.zonas.filter((z) => {
      if (z.h.segue) { z.x = e.x; z.z = e.z; if (!e.vivo) return false; if (!e.acao) { e.acao = { anim: z.h.anim || 'ciclone', t: 0, dur: z.h.dura, g: GOLPES.ciclone, n: 99, bater: () => {}, avanca: 0, cor: z.h.cor }; this.rede.enviar('atq', [z.h.anim, z.h.dura, z.h.cor]); } }
      z.prox -= dt; if (z.prox > 0) return z.n > 0; z.prox += z.passo; z.n--; for (const i of this._alvos()) if (dist(i, z) < z.h.raio + i.raio) this.ferir(i, z.h.mult * z.m, { efeito: z.h.efeito, cor: z.h.cor, elem: z.h.elem, arma: z.h.arma }); if (z.h.cura && e.vivo && dist(e, z) < z.h.raio + 0.4) this.curar(this.ficha.curaBase * z.h.cura * z.m);
      if (z.h.segue) this._ver('corte', { x: e.x, z: e.z, r: z.h.raio, a: this.t * 9, arco: 280, cor: z.h.cor || '#ffd9a0', y: 0.5 + random() * 0.6, inc: 0 }); return z.n > 0;
    });
  }
  /** Efeito so de imagem: aparece aqui e nos outros jogadores. */
  _ver(k, d) { this._mostrar(k, d); if (this.rede.online) this.rede.enviar('fx', { k, d: Object.fromEntries(Object.entries(d).map(([a, b]) => [a, typeof b === 'number' ? +b.toFixed(2) : b])) }); }
  _visualRemoto(m, o) { if (m.k === 'cr') return this.corre.remoto(m.d, o); if (m.k === 'ho') return this.roca.remoto(m.d, o); if (m.k === 'fe' || m.k === 'fs') return this.festa.remoto(m, o); if (dist(o, this.eu) > 90) return; if (m.k === 'mg') return this.magia.remoto(m.d, o); if (m.k === 'pt') return this.mascotes.remoto(m.d, o); if (m.k === 'dt') return this.dotes.remoto(m.d); if (m.k === 'pq') return this.pesca.remoto(m.d, o); if (m.k === 'gg') return this.roda.remoto(); if (m.k === 'tiro') { const p = { x: m.p[0], y: m.p[1], z: m.p[2] }; this._lancar({ ...m.h, persegue: false }, 0, m.a, null, 'outro', p); this.tiros[this.tiros.length - 1].dono = o; } else this._mostrar(m.k, m.d); }
  _mostrar(k, d) {
    const ef = this.ef, y = altura(d.x, d.z), lg = dist(d, this.eu);
    if (k === 'corte') ef.corte(d.x, y + (d.y || 0.7), d.z, d.a, d.r, d.arco, d.cor, d.inc || 0);
    if (k === 'area') { ef.anel(d.x, d.z, d.r, d.cor, 0.5); ef.jato({ x: d.x, y: y + 0.3, z: d.z, n: 26, cor: d.cor, vel: d.r * 1.3, vida: 0.6, tam: 0.3, grav: 4, espalha: 0.5 }); ef.poeira(d.x, d.z, 10, 0.8); ef.piscar(d.x, y, d.z, d.cor, 40); if (d.id === 'julgamento' || d.id === 'forte') ef.pilar(d.x, d.z, d.r * 0.5, d.cor); if (d.id === 'nova_gelo' || d.id === 'armadilha') som('gelo', lg); else som('impacto', lg); if (lg < 20) ef.tremer(0.25); }
    if (k === 'enc') return this.briga.verEstouro(d);
    if (k === 'meteoro') { ef.aviso({ f: 'circulo', x: d.x, z: d.z, t: d.t, r: d.r, cor: '#ffb04a' }); ef.meteoro(d.x, d.z, d.r, d.t, d.cor); this.apos(d.t, () => som('impacto', lg)); }
    if (k === 'zona') { ef.aviso({ f: 'circulo', x: d.x, z: d.z, t: d.t, r: d.r, cor: d.cor }); for (let i = 0; i < 24; i++) this.apos((i / 24) * d.t, () => { const a = random() * 6.28, r = Math.sqrt(random()) * d.r, x = d.x + cos(a) * r, z = d.z + sin(a) * r; ef.jato({ x, y: altura(x, z) + (d.cor === '#7cc45a' ? 0.2 : 2.5), z, n: 4, cor: d.cor, vel: 1, vida: 0.4, tam: 0.24, grav: d.cor === '#7cc45a' ? -4 : 30 }); }); }
    if (k === 'apoio') { ef.anel(d.x, d.z, d.r, d.cor, 0.7); ef.pilar(d.x, d.z, 1, d.cor, 0.6); som('cura', lg); }
    if (k === 'linha') { const n = 14; for (let i = 0; i <= n; i++) { const x = d.x + ((d.x1 - d.x) * i) / n, z = d.z + ((d.z1 - d.z) * i) / n; ef.jato({ x, y: altura(x, z) + 0.7, z, n: 2, cor: d.cor, vel: 0.6, vida: 0.5, tam: 0.26, grav: 0 }); } som('critico', lg); }
  }

  // ================================================================ levar dano, curar, morrer
  receber(bruto, nivel, efeito, x, z, empurra = 0) {
    if (this.corre.ativa || this.festa.ativa) return false;
    const e = this.eu, f = this.ficha; if (!e.vivo || !this.ligado || this.emCena || this.social.duelo || this.voo.longe) return false; { const r = this.mar.apanhar(bruto, nivel, efeito, x, z); if (r !== null) return r; } if (this.desviou()) return false;
    let d = danoRecebido(bruto, nivel, f, this.heroi.nivel); if (efeito === 'fogo') d = Math.round(d * max(0, 1 - f.resFogo / 100)); if (efeito === 'gelo') d = Math.round(d * max(0.25, 1 - f.resFrio / 140));
    const segurou = d > 0 ? this.defender(d, x, z) : null; if (segurou !== null) { if (segurou) this._perder(segurou, efeito); return true; }
    if (efeito === 'fogo' && f.resFogo < 100) e.status.fogo = { ate: this.t + 3.5, dps: (bruto * 0.14 * (1 - f.resFogo / 100)) }; if (efeito === 'veneno') e.status.veneno = { ate: this.t + 4, dps: bruto * 0.12 }; if (efeito === 'gelo' && f.resFrio < 100) e.status.gelo = { ate: this.t + 2.2, dps: 0 };
    if (d <= 0) { this.ui.numero(e.x, e.y + 1.8, e.z, 'imune', 'cura'); return true; }
    d = this.dotes.apanhar(d, x, z); this.apanhou(d, efeito, x, z, empurra); return true;
  }
  /** Golpe que chega enquanto a pessoa rola: se foi na hora certa, vira esquiva perfeita. */
  desviou() { const e = this.eu; if (!(e.invul > this.t)) return false; if (e.rola && this.t - e.rolaT0 < 0.28 && !(e.perfeita > this.t)) { e.perfeita = this.t + 3; som('perfeita'); this.ui.aviso('Esquiva perfeita! +40% de dano', 'bom'); e.contraAte = this.t + JANELA.contra; fantasma(this.ef, e.b, '#9fe8ff', 0.55); this.ef.anel(e.x, e.z, 2.6, '#9fe8ff', 0.4); this.camaraLenta(0.45); } return true; }
  /** Golpe que chega com a guarda alta. Devolve o dano que passou, ou null se a guarda nao pegou (baixa, ou golpe pelas costas). */
  defender(d, x, z, duelo = false) {
    const e = this.eu; if (!e.guarda) return null; const m = hypot(x - e.x, z - e.z), r = bloquear({ dano: d, vidaMax: this.ficha.vidaMax, folego: e.folego, mao2: this.social.duelo ? 'escudo' : this.heroi.equip.mao2?.base, lado: m < 0.6 ? 0 : difAng(atan2(x - e.x, z - e.z), e.r), desde: e.guardaBoa ? this.t - e.guardaT0 : 9, duelo });
    if (r.como === 'fora') return null; const px = e.x + sin(e.r) * 0.55, pz = e.z + cos(e.r) * 0.55; e.folego = r.folego; e.ultimoCombate = this.t; e.baque = 1; this.ef.jato({ x: px, y: e.y + 1, z: pz, n: r.como === 'perfeito' ? 26 : 12, cor: r.como === 'perfeito' ? '#ffe9a0' : '#ffd28a', vel: 3.4, vida: 0.35, tam: 0.12, grav: 5 });
    if (r.como === 'perfeito') { e.perfeita = this.t + 3; e.contraAte = this.t + JANELA.contra; som('bloqueio'); som('perfeita'); this.ui.aviso('Bloqueio perfeito! Ataque agora para contra-atacar', 'bom'); this.briga.coice(sin(e.r), cos(e.r), -0.1, 3); this.ef.anel(e.x, e.z, 2.4, '#ffe9a0', 0.4); this.camaraLenta(0.35); }
    else if (r.como === 'abriu') { e.guarda = false; e.guardaSolta = this.t + GUARDA.aberta; som('abriu'); this.ef.tremer(0.3); this.ui.aviso('Sua guarda abriu!', 'ruim'); }
    else { som('bloqueio'); this.ef.tremer(0.08); navigator.vibrate?.(15); }
    if (!config.sabeBloquear) { config.sabeBloquear = true; salvarConfig(); } return r.dano;
  }
  /** Uma vez so: conta que o rolamento mudou de tecla e que agora da para pular e bloquear. */
  _novidade() {
    if (config.viuGuarda || !this.ligado) return; if (this.emCena || this.ui.aberto || this.mascotes.fase) return this.apos(4, () => this._novidade()); config.viuGuarda = true; salvarConfig(); const [r, p, b] = ['esquivar', 'pular', 'bloquear'].map((a) => etiqueta(a).replace(/^ESP$/, 'Espaço'));
    this.ui.banner('Rolar, pular e bloquear', toque ? 'Botões novos ao lado do ataque. Segure o escudo para bloquear.' : [r && `${r} rola`, p && `${p} pula`, b && `segure ${b} para bloquear`].filter(Boolean).join(' · '));
  }
  /** O mesmo para o gancho, as asas e as luvas do Altino: um aviso por vez que abre o jogo. */
  _altoNovo() {
    if (config.viuAlto || !this.ligado) return; if (this.emCena || this.ui.aberto || this.mascotes.fase || dentroDeCasa(this.eu.x) || this.t - this.eu.ultimoCombate < 8) return this.apos(5, () => this._altoNovo()); config.viuAlto = true; salvarConfig(); const h = this.heroi; if (h.alto.gancho || h.hist.ativas.m_alto1) return;
    this.ui.banner('Dá para subir em tudo!', 'Siga a bandeira até o Altino, a oeste da vila: ele inventou um gancho'); som('missao'); this.marca ||= { x: TREINO.altino.x, z: TREINO.altino.z }; this.ui.marcar();
  }
  /** Quem ja jogava fica sabendo que o mar abriu, com a bandeira no porto. Uma vez so. */
  _mareNova() {
    if (config.viuMar || !this.ligado) return; if (this.emCena || this.ui.aberto || this.mascotes.fase || dentroDeCasa(this.eu.x) || this.t - this.eu.ultimoCombate < 8) return this.apos(5, () => this._mareNova()); config.viuMar = true; salvarConfig(); if (this.heroi.hist.achados.includes('l_porto')) return;
    this.ui.banner('O mar abriu!', 'Siga a bandeira até o Porto dos Guris, no oeste, e procure a Dona Marola'); som('missao'); this.marca ||= { x: PORTO.x, z: PORTO.z }; this.ui.marcar();
  }
  /** Quem apanha muito sem se defender ganha um lembrete, no maximo tres vezes. */
  _lembraGuarda() { if (config.sabeBloquear || (config.lembrou || 0) >= 3 || (this._tapas = (this._tapas || 0) + 1) % 4) return; const k = etiqueta('bloquear'); if (!toque && !k) return; config.lembrou = (config.lembrou || 0) + 1; salvarConfig(); this.ui.aviso(toque ? 'Segure o botão do escudo para bloquear' : `Segure ${k} para bloquear`); }
  apanhou(d, efeito, x, z, empurra = 0) {
    const e = this.eu, f = this.ficha; this._perder(d, efeito); this.briga.apanhei(x, z, limitar((d / f.vidaMax) * 6, 0.35, 1)); if (e.monta && !e.monta.m.firme && !this.mascotes.firme && d > f.vidaMax * 0.04) this.desmontar(); if (empurra) { const m = hypot(e.x - x, e.z - z) || 1; mover(e, e.x + ((e.x - x) / m) * empurra * 0.5, e.z + ((e.z - z) / m) * empurra * 0.5, 0.35); }
    const m = hypot(e.x - x, e.z - z) || 1; this.ef.sangue(e.x, e.y + 0.9, e.z, '#a3121c', (e.x - x) / m, (e.z - z) / m, 0.7); this.ef.tremer(limitar((d / f.vidaMax) * 2.2, 0.1, 0.6)); som('dor'); e.dor = 1; navigator.vibrate?.(30); this._lembraGuarda();
  }
  _perder(d, efeito) {
    const e = this.eu; if (this.coleta && !this.coleta.brasa) this._paraColeta(); this.pesca.parar(); e.ultimoCombate = this.t; if (e.escudo > 0) { const a = min(e.escudo, d); e.escudo -= a; d -= a; } if (d <= 0) return; e.vida -= d; if (e.vida > 0) { if (e.vida < this.ficha.vidaMax * 0.25) this.grita('fraco', { espera: 28, chance: 0.6 }); else if (d > this.ficha.vidaMax * 0.12) this.grita(random() < 0.5 ? 'dor1' : 'dor2', { espera: 16, chance: 0.5 }); } this.ui.numero(e.x, e.y + 1.8, e.z, Math.round(d), 'sofrido', CONTATO[efeito]); this.dotes.perdeu();
    if (e.vida <= 0 && this.social.duelo) { e.vida = 1; this.apos(0, () => this.social.perdi()); return; }
    if (e.vida <= 0) { e.vida = 0; e.vivo = false; e.semPerda = this.social.caiu(); this.social.recusar(); e.acao = e.dash = e.rola = null; e.guarda = false; e.ativos = []; e.status = {}; e.escudo = 0; this.heroi.mortes++; this.zonas = this.zonas.filter((z) => !z.h.segue); this.mudou(); som('morte'); this.ui.fechar(); this.ui.caiu(true); }
  }
  curar(v, mostra = true) { const e = this.eu; if (!e.vivo || v <= 0) return; const a = min(v, this.ficha.vidaMax - e.vida); e.vida += a; if (mostra && a >= 1) this.ui.numero(e.x, e.y + 1.9, e.z, `+${Math.round(a)}`, 'cura'); }
  reviver(parte = 0.5) { const e = this.eu; e.vivo = true; e.vida = this.ficha.vidaMax * parte; e.mana = max(e.mana, this.ficha.manaMax * 0.4); e.invul = this.t + 2.5; this.ef.pilar(e.x, e.z, 1.2, '#8fe08a', 1); som('cura'); this.ui.caiu(false); }
  voltarParaVila() { const h = this.heroi, perde = this.eu.semPerda ? 0 : Math.floor(h.ouro * 0.08); h.ouro -= perde; const p = FRENTE_CASA(CASAS[this.eu.lote]); this.irPara(p.x, p.z); this.reviver(1); if (perde) this.ui.aviso(`Você perdeu ${perde} de ouro na queda`, 'ruim'); }
  irPara(x, z) { const e = this.eu; this.mar.largar(); this.voo.largar(); this.mundo.mar?.garantir(x, z); this.alem.garantir(x); if (dentroDeCasa(x) || noFundo(x)) this.desmontar(true); e.x = x; e.z = z; e.dash = e.acao = null; this.alvo = null; this.cam.x = x; this.cam.z = z; this.cam.y = altura(x, z); this.mundo.colheitaMudou = true; if (!dentroDeCasa(x)) this.mundo.fecharInterior(); if (!noFundo(x)) this.aventura.sairFundo(); }
  // ================================================================ montaria
  selaMinha() { return selaDeOuro(this.heroi) ? 'ouro' : true; }
  montar() {
    if (this.corre.ativa) return this.corre.sair();
    if (this.voo.n || this.mar.montar()) return;
    const e = this.eu, m = montariaEmUso(this.heroi); if (e.monta) return this.desmontar(); if (this.social.duelo) return this.ui.aviso('Duelo é no chão', 'ruim'); if (!m) return this.ui.aviso('Você ainda não tem montaria. Fale com a Dona Cota, no estábulo da vila.', 'ruim'); if (!e.vivo || !this.ligado || this.emCena || this.palco.ativa || e.dash || e.rola || e.acao || this.coleta) return;
    if (dentroDeCasa(e.x) || noFundo(e.x)) return this.ui.aviso(`${m.nome} não cabe aqui dentro`, 'ruim'); if (noPorao(e.x)) return this.ui.aviso(`${m.nome} não coube no elevador`, 'ruim'); if (noAlem(e.x)) return this.ui.aviso(zonaEm(e.x)?.voa ? `${m.nome} tem medo de altura` : `${m.nome} não respira debaixo d'água`, 'ruim'); if (this.ficha.gigante) return this.ui.aviso(`Gigante desse jeito, ${m.nome} não aguenta`, 'ruim'); if (this.ficha.furtivo) return this.ui.aviso('Ninguém fica invisível em cima de um bicho', 'ruim'); if (this.t - e.ultimoCombate < 3) return this.ui.aviso('No meio da briga não dá para montar', 'ruim');
    e.emote = null; e.monta = new Cavalgada(this.cena, m, this.heroi.montarias.tem[m.id], this.selaMinha()); som('montar'); som(m.som); this.ef.poeira(e.x, e.z, 6, 0.5); this.ui.marcar();
  }
  desmontar(seco = false) { const e = this.eu, c = e.monta; if (!c) return; e.monta = null; c.soltar(e.b); if (seco) c.sair(); else { this.soltos.push(c); this.ef.poeira(e.x, e.z, 4, 0.4); } e.pulo = 0; this.ui.marcar(); }
  /** Pulo, passos e chao de quem esta montado. */
  _cavalga(c, dt, agua) {
    const e = this.eu, noAr = c.noAr; if (!e.vivo || this.palco.ativa || this.emCena || this.coleta || e.rola || e.dash || this.ficha.gigante || this.ficha.furtivo) return this.desmontar();
    if (this._pulava && !noAr) { this.ef.poeira(e.x, e.z, 6, 0.5); this.ef.tremer(0.05); som('casco'); } this._pulava = noAr; this.mascotes.cavalgou(c, dt); if (noAr || c.m.voa || e.vel < 2) return; e.passo = (e.passo || 0) + e.vel * dt; if (e.passo < (e.vel > 6 ? 1.75 : 1.3)) return; e.passo = 0; som('casco');
    if (agua) this.ef.jato({ x: e.x, y: AGUA + 0.05, z: e.z, n: 7, cor: '#dff4ff', vel: 1.8, sobe: 1.9, vida: 0.5, tam: 0.12, brilho: false }); else this.ef.poeira(e.x - sin(e.r) * 0.6, e.z - cos(e.r) * 0.6, e.vel > 7 ? 2 : 1, 0.35, neveEm(e.x, e.z) > 0.5 ? '#f2f7fb' : '#a08a68');
  }
  /** Pulo a pe; montado, quem pula e o bicho. */
  pular() {
    if (this.mar.pular() || this.voo.pular()) return;
    const e = this.eu; if (e.monta) { if (e.monta.saltar()) { som('esquiva'); this.rede.enviar('salto', 1); } return; } if (!e.vivo || e.salta || e.dash || (e.acao && !e.acao.basico && e.acao.t < 0.45)) return; if (e.rola) { e.depois = 'pular'; return; }
    if (this.coleta) this._paraColeta(); if (e.acao) { e.acao = null; this.rede.enviar('para', 1); } e.emote = null; e.guarda = false; e.salta = 0.001; som('pulo'); this.ef.poeira(e.x, e.z, 4, 0.35); this.rede.enviar('salto', 1);
  }
  /** Sobe e desce o pulo de um corpo (o meu ou o dos outros). Devolve true no quadro em que os pes tocam o chao. */
  _salto(e, dt) { if (!e.salta) return false; const m = e.molas || 1, P = this.alem.pulo(e.x) || PULO; e.salta += dt / (P.dura * Math.sqrt(m)); const k = min(1, e.salta); e.pulo = 4 * k * (1 - k) * P.alto * m; if (k < 1) return false; e.salta = e.molas = 0; e.pulo = 0; return true; }
  /** Levanta ou baixa a guarda conforme a tecla, e recupera o folego. */
  _erguer(dt, livre) {
    const e = this.eu, quer = livre && this.ctl.bloqueando, agora = quer && !this._quis; this._quis = quer; if (agora) { e.guardaPed = this.t; if (this.coleta) this._paraColeta(); if (e.acao?.basico) { e.acao = null; this.rede.enviar('para', 1); } e.pediu = 0; }
    const pode = quer && !this.voo.n && !e.acao && !e.monta && !e.dash && !e.rola && !e.salta && !this.coleta && !(e.guardaSolta > this.t); if (pode && !e.guarda) { e.guardaT0 = this.t; e.guardaBoa = this.t - e.guardaPed < 0.12 && this.t - (e.guardaFim ?? -9) > GUARDA.descanso; e.emote = null; } if (!pode && e.guarda) e.guardaFim = this.t;
    e.guarda = pode; e.baque = max(0, (e.baque || 0) - dt * 5); if (!(e.guardaSolta > this.t)) e.folego = min(100, e.folego + (pode ? GUARDA.voltaAlta : GUARDA.volta) * dt);
    if (pode) { if (!this.alvo || this.alvo.morto || (!this.alvo.fixo && this._q % 10 === 0)) this.alvo = this._melhorAlvo(9, this._dirMouse() ?? e.r) || this.alvo; const al = this.alvo && !this.alvo.morto && dist(this.alvo, e) < 12 ? this.alvo : null, r = al ? atan2(al.x - e.x, al.z - e.z) : this._dirMouse(); if (r != null) e.r = giraPara(e.r, r, dt * 14); }
  }
  esquivar() {
    if (this.mar.esquivar() || this.voo.esquivar()) return;
    if (this.eu.salta) { this.eu.depois = 'esquivar'; return; } if (this.eu.monta) { if (this.mascotes.arrancar()) return; if (this.eu.monta.saltar()) { som('esquiva'); this.rede.enviar('salto', 1); } return; }
    const e = this.eu; if (!e.vivo || e.dash || e.rola || e.esquivas < 1 || (e.acao && !e.acao.basico && e.acao.t < 0.45)) return; e.esquivas--; e.acao = null; e.emote = null; const m = this._dir; e.rolaR = m ? atan2(m.x, m.z) : e.r; e.r = e.rolaR; e.rola = 0.001; e.rolaT0 = this.t; this.dotes.esquivou(); e.invul = this.t + 0.42; som('esquiva'); this.ef.poeira(e.x, e.z, 5, 0.4); e.combo = max(0, e.combo);
  }
  beber(k) {
    const h = this.heroi, e = this.eu, i = h.cinto[k], p = h.pocoes[i]; if (!e.vivo) return; if (this.social.duelo) return this.ui.aviso('Sem poção no duelo!', 'ruim'); if (!p || p.qtd < 1) { som('erro'); return this.ui.aviso('Nenhuma poção neste espaço', 'ruim'); } if ((e.recargas.pocao || 0) > this.t) return; e.recargas.pocao = this.t + 1.2; p.qtd--; const f = this.ficha.pocao;
    if (!e.acao && !e.nada && !e.barco && !this.voo.n) this._agir('beber', 0.7, () => {}, { cor: p.cor }); som('pocao'); const { vida, mana, ...resto } = p.efeitos; this.aventura.beberam(p.efeitos); if (vida) this.curar(this.ficha.vidaMax * min(1, (vida / 100) * 1.35) * f + 25); if (mana) e.mana = min(this.ficha.manaMax, e.mana + this.ficha.manaMax * (mana / 100) * 1.35 * f + 20);
    if (Object.keys(resto).length) { const b = Object.fromEntries(Object.entries(resto).map(([a, v]) => [a, a === 'furtivo' ? 1 : Math.round(v * f * 10) / 10])); this.ativar({ nome: p.nome, bonus: b, dura: p.dura, cor: p.cor, icone: 'FlaskConical', pocao: true }); if (b.fogo && this.ficha.resFogo >= 100) { e.status.fogo = null; this.ui.aviso('Você está à prova de fogo! Dá para pisar na lava.', 'bom'); } if (b.gigante) this.ef.explosao(e.x, e.y + 1, e.z, 2, '#ffb45a'); }
    this.ef.jato({ x: e.x, y: e.y + 1.1, z: e.z, n: 22, cor: p.cor, vel: 1.6, vida: 0.9, tam: 0.22, grav: -1.4 }); this.ef.anel(e.x, e.z, 1.8, p.cor, 0.5); if (p.qtd < 1) { h.pocoes.splice(i, 1); h.cinto = h.cinto.map((x) => (x === i ? null : x > i ? x - 1 : x)); } this.ui.marcar();
  }

  // ================================================================ interagir
  _perto() {
    if (this.social.duelo || this.festa.ativa) return null; const e = this.eu, l = [], escolhe = () => l.sort((a, b) => a.d - b.d)[0] || null, por = (o, r, dica, faz, extra) => { const d = dist(o, e); if (d < r) l.push({ d: d - (extra || 0), dica, faz, x: o.x, z: o.z }); };
    if (this.mar.perto(por) || this.voo.perto(por)) return escolhe();
    for (const o of this.outros.values()) if (!o.vivo) por(o, 2.4, `Levantar ${o.info?.nome}`, () => { this._agir('colher', 0.9, () => {}); this.apos(0.7, () => { this.rede.enviar('reviver', 1, o.id); }); }, 2);
    for (const o of this.outros.values()) if (o.vivo) por(o, 2.1, `Falar com ${o.info?.nome}`, () => this.ui.abrir('amigo', { id: o.id }), -0.9);
    this.lar.perto(por); if (!dentroDeCasa(e.x)) {
      this.aventura.perto(por); this.magia.perto(por); this.mascotes.perto(por); this.forte.perto(por); this.alem.perto(por); this.porao.perto(por); this.pesca.perto(por); this.roda.perto(por); this.corre.perto(por); this.roca.perto(por); this.festa.perto(por);
      for (const p of PORTAIS) por(p, 2.3, this.heroi.portais.includes(p.id) ? 'Viajar pelo portal' : 'Ativar portal', () => { if (!this.heroi.portais.includes(p.id)) { this.heroi.portais.push(p.id); som('portal'); this.ef.pilar(p.x, p.z, 1.2, '#6fd8ff', 1.2); this.ui.banner(p.nome, 'Portal ativado'); this.salvar(); } else this.ui.abrir('viagem'); });
      for (const c of this.mundo.colheitaPerto || []) por(c, 2, `${COLETA[c.tipo].verbo} ${MATERIAIS[c.tipo].nome}`, () => this._colher(c));
      this.mundo.objBaus.forEach((o, i) => { if (!o || (this.mundo.bausAbertos.get(i) || 0) > Date.now()) return; por({ x: o.position.x, z: o.position.z }, 2, 'Abrir baú do tesouro', () => this._bau(i, o)); });
      por({ x: -7.5, z: -22 }, 2.6, this.horda ? 'A horda já começou' : 'Tocar o sino da horda', () => { if (this.horda) return; som('sino'); this.ui.abrir('horda'); }); por(PODIO, 3, 'Ver o ranking', () => this.ui.abrir('ranking')); por({ x: 6.8, z: -22.2 }, 2.4, 'Ver o mural de missões', () => this.ui.abrir('guilda'));
    }
    return escolhe();
  }
  _descansar() { const e = this.eu; this.curar(this.ficha.vidaMax); e.mana = this.ficha.manaMax; e.status = {}; som('cura'); this.ui.aviso('Você descansou e recuperou tudo', 'bom'); if (this.heroi.nivel > 1) this.ativar({ nome: 'Bem descansado', bonus: { xp: 10, regen: 0.5 }, dura: 300, cor: '#ffd98a', icone: 'BedDouble' }); this.salvar(); }
  _bau(i, o) { this.mundo.bausAbertos.set(i, Date.now() + 900e3); som('porta'); som('raro'); o.scale.set(1, 0.75, 1); setTimeout(() => o.scale.set(1, 1, 1), 900e3); const nv = limitar(Math.round((this.mundo.nivelBau?.(i) || this.heroi.nivel)), 1, 50), x = o.position.x, z = o.position.z; this.ef.explosao(x, altura(x, z) + 0.6, z, 1.5, '#ffd24a'); this._soltar({ tipo: 'ouro', n: Math.round((20 + nv * 9) * this.ficha.ouro) }, x, z); for (let k = 0; k < 2; k++) this._soltar({ tipo: 'item', item: acordada(criarItem({ nivel: nv, raridade: sortearRaridade(this.ficha.sorte + 40, random, 1) })) }, x, z); this._soltar({ tipo: 'mat', id: sortear(['essencia', 'minerio', 'trevo', 'mel', 'raiz_tita', 'po_sombra']), n: 2 }, x, z); this.dar({ xp: 20 + nv * 12 }); }
  interagir() { if (this.pesca.ativa) return this.pesca.aperta(); if (this.coleta) return this._apertaColeta(); const cv = this.social.convite; if (cv && this.t - cv.t > 1) return this.social.aceitar(); if (this.eu.vivo && this.perto) this.perto.faz(); }

  // ---------------------------------------------------------------- colher: cada recurso com a sua ferramenta e a sua brincadeira
  _colher(c) {
    const e = this.eu; if (this.coleta || e.acao || e.dash || e.rola || !e.vivo || (this.mundo.colhidos.get(c.id) || 0) > Date.now()) return;
    const k = this.coleta = new Coleta(c.tipo); k.no = c; k.treme = 0; k.pisca = 0; e.emote = null; e.ex = e.ez = 0; e.r = atan2(c.x - e.x, c.z - e.z); if (k.jogo === 'calma') this._agir(k.d.anim, 4, () => {}); else if (k.jogo === 'puxar') this._agir(k.d.anim, 4.5, () => {}); this.ui.dica(this._dicaColeta());
  }
  _dicaColeta() { const k = this.coleta; return k && (this.ui.toque ? { golpes: 'Bater!', puxar: 'Puxar!', calma: 'Parar!' }[k.jogo] : k.d.dica); }
  _paraColeta() { const k = this.coleta; if (!k) return; this.coleta = null; this.mundo.mexerNo(k.no); if (this.eu.acao?.g.ferr) { this.eu.acao = null; this.rede.enviar('para', 1); } this.ui.dica(null); }
  _apertaColeta() {
    const k = this.coleta, r = k.aperta(), c = k.no, y = c.y + 1.15; if (!r) return;
    if (r === 'puxa') { k.treme = 1; som('raiz'); this.ef.poeira(c.x, c.z, 2, 0.3, '#6b4c33'); return; }
    k.pisca = r === 'certo' ? 1 : -1; if (r === 'certo') { som('certeiro'); this.ui.numero(c.x, y, c.z, 'Certeiro!', 'xp', '#ffe07a'); navigator.vibrate?.(15); } else if (k.jogo === 'golpes') this.ui.numero(c.x, y, c.z, 'Quase', 'xp', '#cfc6b8');
    if (k.jogo !== 'calma') return; this._agir(k.d.anim, k.d.dur, () => {});
    if (r === 'erro' && k.d.queima && this.ficha.resFogo < 100) { k.brasa = true; this._perder(min(this.eu.vida - 1, this.ficha.vidaMax * k.d.queima), 'fogo'); som('dor'); this.ui.aviso('Ai! A brasa queimou sua mão', 'ruim'); }
  }
  _coletando(dt, andou) {
    const k = this.coleta, e = this.eu, c = k.no; if (andou && k.total > 0.2 || !e.vivo || e.dash || e.rola || this.ui.aberto || this.emCena || (e.acao && !e.acao.g.ferr)) return this._paraColeta();
    // chega na distancia certa da ferramenta e olha para o pe
    const d = dist(e, c) || 1, quer = k.jogo === 'golpes' ? (ehBaixo(c.tipo) ? 0.95 : 1.3) : k.jogo === 'puxar' ? 0.75 : 0.85, m = (quer - d) * min(1, dt * 8); mover(e, e.x + ((e.x - c.x) / d) * m, e.z + ((e.z - c.z) / d) * m, 0.35); e.r = giraPara(e.r, atan2(c.x - e.x, c.z - e.z), dt * 14);
    const ev = k.passo(dt), a = e.acao; k.pisca *= Math.exp(-dt * 5); k.treme *= Math.exp(-dt * 7);
    if (ev === 'golpe') this._agir(k.d.anim, k.d.dur, () => {});
    else if (ev === 'bate') { const forte = k.pisca > 0.3, alto = c.y + (ehBaixo(c.tipo) ? 0.25 : 0.45); k.treme = forte ? 1.4 : 0.9; som(k.d.som); this.ef.jato({ x: c.x, y: alto, z: c.z, n: forte ? 16 : 9, cor: k.d.lasca, vel: forte ? 3 : 2.1, sobe: 2, vida: 0.6, tam: 0.13, brilho: c.tipo === 'cristal' || c.tipo === 'minerio' }); if (!ehBaixo(c.tipo)) { this.ef.poeira(c.x, c.z, 3, 0.35, k.d.lasca); this.ef.tremer(forte ? 0.16 : 0.08); } }
    if (a && k.jogo === 'puxar') a.t = min(0.88, 0.04 + k.feito * 0.82 + k.treme * 0.05); else if (a && k.jogo === 'calma' && k.fase === 'joga') a.t = 0.04 + k.agulha * 0.12;
    if (ev !== 'fim') return this.mundo.mexerNo(c, k.treme + (k.jogo === 'puxar' ? 0.35 : 0), k.jogo === 'puxar' ? k.feito * 0.28 : 0, k.jogo === 'golpes' ? 1 - k.k * 0.22 : 1);
    this.coleta = null; const h = this.heroi, da = (id, n) => { h.materiais[id] = (h.materiais[id] || 0) + n; this.ui.ganho(`${MATERIAIS[id].nome} ×${n}`, MATERIAIS[id].cor, id); }; this.mundo.colher(c.id); som(k.jogo === 'calma' ? 'pegar' : k.d.som); som('pegar');
    this.ef.jato({ x: c.x, y: c.y + 0.4, z: c.z, n: 16, cor: k.d.lasca, vel: 2, vida: 0.7, tam: 0.16 }); da(c.tipo, k.rende(this.ficha.sorte)); if (random() < (NA_PEDRA[c.tipo] ? (ativas(h.hist).some((m) => etapaDe(h.hist, m.id)?.t === 'gema') ? 0.5 : NA_PEDRA[c.tipo] * (1 + k.bonus * 0.5)) : 0)) this.pegouGema(acharGema(h.nivel, random, this.ficha.sorte)); if (random() < 0.05 + k.bonus * 0.03) da({ madeira: 'seiva', minerio: 'cristal', pedra: 'minerio', cristal: 'essencia' }[c.tipo] || 'trevo', 1); if (k.jogo === 'puxar' && a) { a.dur = 0.5; a.t = 0.88; }
    this.dar({ xp: (2 + h.nivel * 0.6) * (1 + k.bonus * 0.4) }); this.progresso('colher', c.tipo);
  }
  /** Frase curta do heroi. Quieto durante as conversas. */
  grita(n, op) { if (this.emCena || this.palco.ativa) return; const v = gritar(n, this.heroi.aparencia.voz || 'h1', op); if (v) this.eu.grito = v; }
  emote(n) { this.eu.emote = n; this.rede.enviar('emo', n); }
  chat(t) { t = t.trim().slice(0, 160); if (!t) return; this.ui.mensagem(this.heroi.nome, t); this.eu.fala = { t: t.slice(0, 80), ate: this.t + 5 }; this.rede.enviar('chat', t); }
  tocarSino(nivel) { if (this.mando) this.sim.tocarSino(nivel); else this.rede.enviar('sino', nivel, this.rede.anfitriao); }

  // ================================================================ cada quadro
  quadro(real) {
    if (!this.ligado) return; this._q = (this._q || 0) + 1; let dt = min(0.05, real); if (this.lentaAte > performance.now()) dt *= 0.28; this.t += dt; const parado = this.congela > 0; this.congela -= real; const da = parado ? dt * 0.06 : dt;
    for (const a of this.agenda) if (this.t >= a.t) { a.feito = true; a.f(); } this.agenda = this.agenda.filter((a) => !a.feito);
    this._heroi(dt, da);
    if (this.mando) {
      this.sim.jogador(this.eu.id, this._estadoSim()); this._ac = (this._ac || 0) + dt; let n = 0; while (this._ac >= 0.05 && n++ < 4) { this.sim.passo(0.05); this._ac -= 0.05; } if (n) this._foto(this.sim.foto(this.eu.id));
    }
    if (this.rede.online) {
      const agora = performance.now(), e = this.eu; if (agora - (this._ts || 0) > 80) { this._ts = agora; this.rede.enviar('st', [+e.x.toFixed(2), +e.z.toFixed(2), +e.r.toFixed(2), +e.vel.toFixed(1), Math.ceil(e.vida), this.ficha.vidaMax, (e.vivo ? 1 : 0) | (this.ficha.furtivo ? 2 : 0) | (this.ficha.gigante ? 4 : 0) | (e.rola ? 8 : 0) | (this.emCena || this.social.duelo || this.corre.ativa ? 16 : 0) | (this.eu.monta ? 32 : 0) | (this.social.livre() ? 64 : 0) | (e.guarda ? 128 : 0) | this.mar.flags | this.voo.flag | this.corre.flag, this.heroi.nivel, this.mar.paraRede(), this.voo.paraRede()]); }
      if (this.rede.mando && agora - (this._tf || 0) > 100) { this._tf = agora; for (const id of this.outros.keys()) this.rede.enviar('foto', this.sim.foto(id), id); }
    }
    this.social.quadro(dt); this._outros(da); this.mar.assentar(); this.mar.quadro(dt); this.voo.quadro(dt); this.alem.quadro(dt); this.porao.quadro(dt); this.pesca.quadro(dt); this.roda.quadro(dt); this.corre.quadro(dt); this.roca.quadro(dt); this.festa.quadro(dt); this._feitos(dt); this._moverInimigos(da); this._tiros(dt); this._zonas(dt); this._saques(dt); this.briga.quadro(dt); this.dotes.passo(dt); this.dotes.cena.quadro(dt); this.magia.quadro(dt, real); this.mascotes.quadro(dt); this.forte.quadro(dt); this.lar.quadro(); this.decorar.quadro(dt);
    this.aventura.quadro(da);
    if (this._q % 6 === 0) { this.perto = this.eu.vivo && !this.ui.aberto && !this.emCena ? this._perto() : null; this.ui.dica(this._dicaColeta() || this.pesca.dica() || this.perto?.dica || null); this._clima(); }
    this.palco.quadro(real); this._macro(dt); this._camera(dt); this.ef.atualizar(dt); this.ui.quadro(real);
  }
  /** Distancia da camera de fabrica: em tela pequena ela chega mais perto, senao o boneco some. */
  distPadrao() { return innerHeight < 520 && innerWidth > innerHeight ? 6.4 : 8; }
  _guardaDist() { clearTimeout(this._gd); this._gd = setTimeout(() => { config.distancia = +this.cam.dist.toFixed(1); salvarConfig(); }, 600); }
  /** Volta a camera para tras do heroi, na distancia de fabrica. */
  centrar() { if (this.emCena || dentroDeCasa(this.eu.x)) return; const c = this.cam; c.volta = 0.5; c.alt = 0.36; c.dist = this.distPadrao(); config.distancia = null; salvarConfig(); }
  /** Celular: a camera acompanha quem anda e procura o inimigo da vez. */
  _segue(dt, ent, livre) {
    const c = this.cam, e = this.eu; if (!livre || dentroDeCasa(e.x)) return; const a = this.alvo, luta = a && !a.morto && this.t - e.ultimoCombate < 4 && dist(a, e) < 13 && dist(a, e) > 0.8;
    c.yaw += giroSozinho({ yaw: c.yaw, x: ent.x, y: ent.y, livre: (performance.now() - this.ctl.mexeu) / 1000, alvo: luta ? atan2(a.x - e.x, a.z - e.z) : null, dt });
  }
  /** Macro: cada passo espera o heroi poder agir, faz a acao e aguarda o tempo pedido. */
  macro(m) { if (this._mac?.m === m) { this._mac = null; return; } if (m?.passos?.length && this.eu.vivo) this._mac = { m, i: 0, espera: 0, limite: 0 }; }
  _macro(dt) {
    const k = this._mac, e = this.eu; if (!k) return; if (!e.vivo || this.ui.aberto || this.emCena) { this._mac = null; return; } k.espera -= dt; k.limite += dt; if (k.espera > 0) return;
    const p = k.m.passos[k.i]; if (!p) { this._mac = null; return; } const ocupado = e.dash || e.rola || (e.acao && e.acao.t < (e.acao.basico ? 0.8 : 0.72)); if (ocupado && p.a !== 'esquivar' && k.limite < 1.6) return; this.fazer(p.a); k.i++; k.limite = 0; k.espera = limitar(+p.espera || 0, 0, 5);
  }
  /** Acoes de luta por nome: teclas, botoes da tela e macros passam por aqui. */
  fazer(n) { if (this.corre.ativa && !/^(pular|esquivar|montar)$/.test(n)) return; if (this.festa.ativa) return n === 'montar' ? this.festa.sair('Você saiu da brincadeira') : n === 'esquivar' ? this.esquivar() : undefined; if (this.mascotes.botao(n) || this.mar.botao(n) || this.voo.botao(n)) return; if (this.coleta && /^(hab|forte|pocao|magia|repetir)/.test(n)) this._paraColeta(); if (this.pesca.ativa && /^(hab|forte|pocao|magia|repetir|esquivar|pular|montar)/.test(n)) this.pesca.parar(); if (n === 'atacar') this.atacar(); else if (n === 'interagir') this.interagir(); else if (n === 'esquivar') this.esquivar(); else if (n === 'pular') this.pular(); else if (n === 'montar') this.montar(); else if (n === 'magia') this.magia.alternar(); else if (n === 'repetir') this.magia.repetir(); else if (n === 'forte') this.usarForte(); else if (n === 'alvo') this.trocarAlvo(); else if (n === 'centrar') this.centrar(); else if (/^hab[0-3]$/.test(n)) this.usarHab(+n[3]); else if (/^pocao[0-2]$/.test(n)) this.beber(+n[5]); }
  _clima() {
    const e = this.eu, luta = this.t - e.ultimoCombate < 6, chefe = this._alvos().find((i) => i.d.chefe && i.bravo && dist(i, e) < 40); if (chefe && chefe !== this.chefe && chefe.d.chefe && chefe.tipo !== 'mboitata' && this._jaVi !== chefe.id) { this._jaVi = chefe.id; this.grita('chefe', { espera: 4 }); } this.chefe = chefe || null; const ng = noiteGrande(this.heroi.hist); clima(noFundo(e.x) ? (chefe ? 'fundo' : 'misterio') : chefe ? 'chefe' : this.palco.ativa ? 'conversa' : luta ? 'luta' : noAlem(e.x) ? (noPorao(e.x) ? 'misterio' : zonaEm(e.x)?.voa ? 'ceu' : 'lago') : this.festa.perto25 ? 'festa' : ng ? 'noite' : noMar(e.x, e.z) ? 'mar' : dentroDeCasa(e.x) || hypot(e.x, e.z) < 55 ? (capitulo(this.heroi.hist) === 8 ? 'manha' : 'vila') : cinzaEm(e.x, e.z) > 0.4 ? 'brasa' : neveEm(e.x, e.z) > 0.5 ? 'neve' : 'floresta');
    const l = nomeDoLugar(e.x, e.z), perto = l !== 'Casa' && this.lugar && this.lugar !== 'Casa'; if (l !== this.quase) { this.quase = l; this.chegou = this.t; }
    if (l !== this.lugar && (!perto || this.t - this.chegou > 0.9)) { if (perto && !noPorao(e.x) && this.t - (this.vistos[l] ?? -99) > 45) this.ui.lugar(l, PORTAIS.find((x) => x.nome === l)?.nivel, DITOS[l]); this.vistos[l] = this.t; this.lugar = l; } // na divisa o nome nao fica piscando
  }
  _heroi(dt, da) {
    const e = this.eu, f = this.ficha, b = e.b, ent = this.ctl.ler(), livre = !this.ui.aberto && !this.emCena && e.vivo && !this.mascotes.fase; this.cam.yaw += ent.giro.x; this.cam.alt = limitar(this.cam.alt + ent.giro.y, 0.08, 1.25); if (ent.giro.zoom) { this.cam.dist = limitar(this.cam.dist + ent.giro.zoom, 3.2, 15); this._guardaDist(); } if (toque && config.segue) this._segue(dt, ent, livre);
    const n = e.ativos.length; e.ativos = e.ativos.filter((a) => a.ate > this.t); if (e.ativos.length !== n) this.mudou(); if (e.escudo && e.escudoAte < this.t) e.escudo = 0; e.esquivas = min(2, e.esquivas + dt / 1.6);
    const calmo = this.t - e.ultimoCombate > 5; if (e.vivo) { e.vida = min(f.vidaMax, e.vida + (f.regenVida * (calmo ? 5 : 1) + (f.vidaMax * f.regenPct) / 100) * dt); e.mana = min(f.manaMax, e.mana + f.regenMana * (calmo ? 2 : 1) * dt); }
    // direcao relativa a camera
    let vx = 0, vz = 0; this._dir = null; if (livre && (ent.x || ent.y)) { const s = sin(this.cam.yaw), c = cos(this.cam.yaw); vx = ent.x * c + ent.y * s; vz = -ent.x * s + ent.y * c; this._dir = { x: vx, z: vz }; e.emote = null; }
    { const r = this.mascotes.rumo(ent); if (r) { vx = r.x; vz = r.z; } }
    if (this.coleta) { this._coletando(dt, hypot(vx, vz) > 0.4); if (this.coleta) vx = vz = 0; }
    if (this.pesca.passo(dt, hypot(vx, vz) > 0.4)) vx = vz = 0;
    this._erguer(dt, livre);
    // o clique fica na fila: um toque rapido, ou no meio de outro golpe, vira golpe assim que der
    const at = livre && this.ctl.ataque, clicou = livre && this.ctl.clicou; this.ctl.clicou = false; if (clicou) e.pediu = this.t + 0.5; else if (!livre) e.pediu = 0;
    if (this.coleta) { if (clicou || (at && !this._at)) this._apertaColeta(); this._solta = at; e.pediu = 0; }
    else if (this.pesca.ativa || this.pesca.festa > this.t) { if (clicou || (at && !this._at)) this.pesca.aperta(); this._solta = at; e.pediu = 0; }
    else { if (!at || clicou) this._solta = false; const pede = e.pediu > this.t; if (pede && e.acao?.basico) e.pediu = max(e.pediu, this.t + 0.15); if (pede || (at && !this._solta && !e.guarda)) if (this.atacar()) e.pediu = 0; } this._at = at;
    let vel = f.velocidade * hypot(vx, vz), agua = !dentroDeCasa(e.x) && !this.mar.abordo && !this.voo.n && fundo(e.x, e.z) < AGUA - 0.35; const mt = e.monta?.m, naPista = this.corre.velocidade() ?? this.festa.velocidade(); if (naPista !== null) { vel = naPista * min(1, hypot(vx, vz)); agua = false; } else if (mt) vel *= (1 + mt.vel / 100) * this.mascotes.pressa; if (e.status.gelo?.ate > this.t && !mt?.quente) vel *= 0.55; if (e.nada) vel = f.velocidade * hypot(vx, vz) * this.mar.passada; else if (agua && !mt?.nada) vel *= 0.6; if (this.mar.abordo) vel = 0; if (this.alem.zona?.fundo && !e.salta) vel *= 0.86; if (e.guarda) vel *= GUARDA.anda; if (e.acao) vel *= e.acao.basico ? (f.arma.projetil ? 0.55 : 0.32) : 0.25; if (this.zonas.some((z) => z.h.segue)) vel = f.velocidade * hypot(vx, vz) * 0.85;
    // arranca e para com um pouquinho de embalo
    const emb = 1 - Math.exp(-dt * (hypot(vx, vz) > 0.05 ? 15 : 20) * (mt ? 0.34 : 1)), mv = hypot(vx, vz) || 1; e.ex = (e.ex || 0) + ((vx / mv) * vel - (e.ex || 0)) * emb; e.ez = (e.ez || 0) + ((vz / mv) * vel - (e.ez || 0)) * emb; if (!e.vivo || e.dash || e.rola || this.emCena) e.ex = e.ez = 0;
    const x0 = e.x, z0 = e.z, p0 = e.pulo || 0;
    if (this.mar.passo(dt, vx, vz) || this.voo.passo(dt, vx, vz)) { e.ex = e.ez = 0; } else if (e.dash) { const d = e.dash, k0 = d.t / d.dur; d.t += dt; const k = min(1, d.t / d.dur), p = (k - k0) * d.passo; mover(e, e.x + sin(d.r) * p, e.z + cos(d.r) * p, 0.35); d.durante(); e.pulo = d.salto ? sin(k * PI) * 2.4 : 0; if (k >= 1) { e.dash = null; e.pulo = 0; d.fim(); } }
    else if (e.rola) { e.rola += dt / 0.46; const v = 11.5 * (1 - e.rola * 0.55); mover(e, e.x + sin(e.rolaR) * v * dt, e.z + cos(e.rolaR) * v * dt, 0.35); if (e.rola >= 1) { e.rola = null; e.rolouEm = this.t; if (e.depois === 'pular') { e.depois = null; this.pular(); } } }
    else if (hypot(e.ex, e.ez) > 0.05 && e.vivo) { mover(e, e.x + e.ex * dt, e.z + e.ez * dt, mt ? 0.5 : 0.35); if (!e.acao && !e.guarda && vel > 0.05) e.r = giraPara(e.r, atan2(vx, vz), dt * (mt ? 7 : 12)); }
    if (e.salta && (e.dash || e.monta || !e.vivo)) { e.salta = 0; if (!e.dash) e.pulo = 0; } if (this._salto(e, dt)) { if (e.nada) { this.mar.respingo(e.x, e.z, 18, 1.1); som('mergulho'); } else { this.ef.poeira(e.x, e.z, 5, 0.4); som('passo'); } if (e.depois) { const d = e.depois; e.depois = null; if (livre) this.fazer(d); } }
    if (dentroDeCasa(e.x)) this.lar.segurar(e);
    if (!this.mar.abordo && !this.voo.n && !this.corre.ativa) for (const i of this.inimigos.values()) if (!i.morto && !e.rola && !e.dash) { const dx = e.x - i.x, dz = e.z - i.z, d = hypot(dx, dz), m = i.raio + 0.3; if (d < m && d > 0.01) mover(e, e.x + (dx / d) * (m - d) * 0.5, e.z + (dz / d) * (m - d) * 0.5, 0.35); }
    if (e.mergulha !== undefined) { const a = e.acao?.anim === 'mergulho' ? e.acao : null; if (a && a.t < 0.5) e.pulo = quedaDoMergulho(e.mergulha, a.t); else { e.mergulha = undefined; e.pulo = 0; if (a) this.ef.poeira(e.x, e.z, 10, 0.6); } }
    if (e.acao) { const a = e.acao, t0 = a.t; a.t += da / a.dur; if (a.avanca) { const p = embalo(a.t, a.g.bate[0]) - embalo(t0, a.g.bate[0]); if (p > 0) mover(e, e.x + sin(e.r) * a.avanca * p, e.z + cos(e.r) * a.avanca * p, 0.35); } while (e.acao === a && a.n < a.g.bate.length && a.t >= a.g.bate[a.n]) { a.n++; a.bater(a.n); } if (e.acao === a) { this.ef.rastro(b, !a.g.ferr && a.t > a.g.bate[0] - 0.16 && a.t < a.g.bate[a.g.bate.length - 1] + 0.18, a.cor); if (a.t >= 1) { e.acao = null; e.fimAtaque = this.t; this.ef.rastro(b, false); } } } else this.ef.rastro(b, false);
    if (!this.mar.abordo) e.vel = hypot(e.x - x0, e.z - z0) / dt; if (e.vel > 34) e.vel = 0; if (!this.voo.n) this.mar.agua(dt); const chao = dentroDeCasa(e.x) ? 0 : max(fundo(e.x, e.z), AGUA - (mt?.voa ? 0.1 : mt ? 0.6 : 0.75)); if (e.monta) this._cavalga(e.monta, dt, agua); if (e.y - chao > 1.6 && !this.voo.n && zonaEm(e.x)?.voa && !this.alem.indo) this.voo.escorregou(); e.y += (chao - e.y) * min(1, dt * 16); if (abs(chao - e.y) > 3 || this.voo.n) e.y = chao; this.voo.assentar(); this.alem.assentar(dt);
    if (e.vel > 3 && !e.rola && !e.pulo && !e.monta && !e.nada && !this.mar.abordo) { e.passo = (e.passo || 0) + e.vel * dt; if (e.passo > 2.4) { e.passo = 0; som('passo'); if (agua) this.ef.jato({ x: e.x, y: AGUA + 0.05, z: e.z, n: 5, cor: '#dff4ff', vel: 1.4, sobe: 1.4, vida: 0.5, tam: 0.1, brilho: false }); else if (!dentroDeCasa(e.x)) this.ef.poeira(e.x, e.z, 1, 0.25, neveEm(e.x, e.z) > 0.5 ? '#f2f7fb' : '#a08a68'); } }
    // estados ruins, lava e fogueira
    for (const k of ['fogo', 'veneno', 'gelo']) { const s = e.status[k]; if (!s) continue; if (s.ate < this.t || (k === 'fogo' && agua)) { e.status[k] = null; continue; } if (s.dps && e.vivo) { s.ac = (s.ac || 0) + dt; if (s.ac > 0.6) { s.ac -= 0.6; this._perder(max(1, s.dps * 0.6 * (1 - 0.3 * min(1, f.defesa / 400))), k); } } if (this._q % 3 === 0) this.ef.jato({ x: e.x, y: e.y + 0.8, z: e.z, n: 1, cor: CONTATO[k], vel: 0.7, vida: 0.5, tam: 0.24, grav: k === 'gelo' ? 0 : -2, espalha: 0.3 }); }
    const lava = dentroDeCasa(e.x) ? 0 : lavaEm(e.x, e.z), fogueira = this.mundo.fontes.some((q) => q.c === '#ffb65c' && !q.apagada && dist(q, e) < 1.15 && q.y - e.y < 1.3); e.naLava = lava > 0.55 && !this.mar.abordo && !e.pulo && !e.rola && !e.monta?.m.voa && !e.monta?.pulo;
    if ((e.naLava || (fogueira && !this.voo.n)) && e.vivo) { e.lavaT = (e.lavaT || 0) + dt; if (e.lavaT > 0.45) { e.lavaT = 0; if (f.resFogo < 100) { this._perder(f.vidaMax * (e.naLava ? 0.085 : 0.03) * (1 - f.resFogo / 100), 'fogo'); som('fogo'); if (!(e.avisouLava > this.t)) { e.avisouLava = this.t + 12; this.ui.aviso(e.naLava ? 'Lava! Beba uma poção à prova de fogo.' : 'Isso queima!', 'ruim'); } } this.ef.jato({ x: e.x, y: e.y + 0.1, z: e.z, n: 6, cor: '#ff8a2c', vel: 2, sobe: 1.6, vida: 0.7, tam: 0.18 }); } }
    // corpo
    const giga = f.gigante ? 1.45 : 1; e.esc = (e.esc || 1) + (giga - (e.esc || 1)) * min(1, dt * 5); b.grupo.scale.setScalar(e.esc); b.grupo.position.set(e.x, e.y + (e.pulo || 0) - (agua ? 0.25 : 0), e.z); e.rv = e.acao && !e.monta ? giraPara(e.rv ?? e.r, e.r, dt * 26) : e.r; b.grupo.rotation.y = e.rv; const sentado = e.monta?.atualizar(da, e, b, e.esc, e.monta.noAr ? null : rampaDe(e.x, e.z, e.r)); if (this.soltos.length) this.soltos = this.soltos.filter((c) => c.irEmbora(da));
    const nm = this.mar.corpo(da) || this.voo.corpo(); b.animar(da, { vel: sentado ? 0 : e.vel, monta: sentado, acao: e.acao, rola: e.rola, noAr: e.pulo > 0.3, sobe: ((e.pulo || 0) - p0) / dt, morto: !e.vivo, emote: e.emote, guarda: e.guarda || (e.vivo && this.t - e.ultimoCombate < 4), bloqueia: e.guarda, baque: e.baque, rampa: rampaDe(e.x, e.z, e.r), olha: this._olhar(e), falando: this.palco.falaDe('eu'), fala: this.palco.volume('eu') || (e.grito && !e.grito.fim ? e.grito.nivel() : 0), ...nm });
    if (f.furtivo !== e.sumido || (f.furtivo && this._q % 10 === 0)) { e.sumido = f.furtivo; sombrear(b, f.furtivo); } if (f.furtivo) { if (this._q % 5 === 0) this.ef.jato({ x: e.x, y: e.y + 0.6, z: e.z, n: 1, cor: '#7a5fd0', vel: 0.5, vida: 0.7, tam: 0.3, grav: -0.6, espalha: 0.3 }); }
    if (f.resFogo >= 100 && this._q % 7 === 0) this.ef.jato({ x: e.x, y: e.y + 0.4, z: e.z, n: 1, cor: '#ff9a3c', vel: 0.4, vida: 0.8, tam: 0.14, grav: -1.4, espalha: 0.35 }); if (this.alvo && (this.alvo.morto || dist(this.alvo, e) > 34)) this.alvo = null; const al = this.alvo; this.mira.visible = !!al; if (al) { this.mira.position.set(al.x, al.y + 0.1, al.z); this.mira.scale.setScalar(al.raio + 0.35 + sin(this.t * 5) * 0.04); this.mira.material.color.set(al.fixo ? '#ff5a3c' : '#ffd24a'); }
    e.dor = max(0, (e.dor || 0) - dt * 2.2); const ef = this.imagem.efeito, baixa = e.vivo ? max(0, 0.32 - e.vida / f.vidaMax) * 2.4 : 0.75; ef.dor.value = max(e.dor * 0.6, baixa * (0.8 + 0.2 * sin(this.t * 6))); ef.fogo.value = e.status.fogo || e.naLava ? 0.3 : f.resFogo >= 100 ? 0.12 : 0; ef.gelo.value = e.status.gelo ? 0.35 : 0; ef.foco.value = this.lentaAte > performance.now() ? 1 : 0;
  }
  /** Para onde a cabeca vira: quem conversa, o alvo da luta ou alguem que esta por perto. */
  _olhar(e) {
    const q = this.palco.ativa?.quem || (this.alvo && !this.alvo.morto ? this.alvo : this.t - e.ultimoCombate > 4 ? this.aventura.maisPerto?.(e, 5) : null); if (!q || e.acao) return null; const d = hypot(q.x - e.x, q.z - e.z);
    let a = atan2(q.x - e.x, q.z - e.z) - e.r; a = atan2(sin(a), cos(a)); return abs(a) > 1.9 || d < 0.3 ? null : [a, limitar(-((q.y ?? e.y) + 0.75 * (q.alto || q.esc || 1) - e.y - 0.8) / max(1, d), -0.4, 0.4)];
  }
  _outros(dt) {
    if (!dentroDeCasa(this.eu.x)) this.podio.atualizar(dt, this.eu, this.topo); coroar(this.eu.b, this.eu.sumido ? 0 : this.vantagem.lugar?.ate, this.t, porte(this.heroi.aparencia)); this.estabulo.atualizar(dt, this.eu);
    for (const o of this.mar.ordem()) {
      const k = 1 - Math.exp(-dt * 12), b = o.b; o.x += (o.tx - o.x) * k; o.z += (o.tz - o.z) * k; o.r = giraPara(o.r, o.tr, dt * 12); o.y = dentroDeCasa(o.x) ? 0 : max(fundo(o.x, o.z), AGUA - 0.75); const mesma = dentroDeCasa(o.x) === dentroDeCasa(this.eu.x) && dist(o, this.eu) < 120; b.grupo.visible = mesma; if (o.monta) o.monta.grupo.visible = mesma; if (!mesma) { this.mascotes.outro(o, dt, false); if (o.casco) o.casco.grupo.visible = false; continue; } const some = !!(o.flags & 2); if (some !== !!o.sumido || (some && this._q % 10 === 0)) { o.sumido = some; sombrear(b, some); }
      if (o.acao) { o.acao.t += dt / o.acao.dur; const g = GOLPES[o.acao.anim]; if (g) this.ef.rastro(b, !g.ferr && o.acao.t > g.bate[0] - 0.16 && o.acao.t < g.bate[g.bate.length - 1] + 0.18, o.acao.cor || '#dfe9ff'); if (o.acao.t >= 1) { o.acao = null; this.ef.rastro(b, false); } } if (o.flags & 8) o.rola = (o.rola || 0) + dt / 0.46; else o.rola = 0;
      const p0 = o.pulo || 0; if (o.acao?.anim === 'mergulho' && !o.monta) { if (o.salta) { o.mergulha = max(0.4, o.pulo || 0); o.salta = 0; } o.pulo = o.acao.t < 0.5 ? quedaDoMergulho(o.mergulha || 0.6, o.acao.t) : 0; } else if (o.monta || !o.vivo) { o.salta = 0; o.pulo = 0; } else if (!o.no && this._salto(o, dt)) this.ef.poeira(o.x, o.z, 4, 0.35); b.grupo.position.set(o.x, o.y + (o.pulo || 0), o.z); b.grupo.rotation.y = o.r; b.grupo.scale.setScalar(o.flags & 4 ? 1.45 : 1); if (o.vel > 0.5) o.emote = null; if (o.acao) o.luta = this.t;
      const mq = o.flags & 32 && o.vivo ? o.info?.montaria || (o.flags & 2048 ? EMPRESTADA : null) : null; if (o.monta && (!mq || o.monta.m !== mq.m || o.monta.pelo !== mq.pelo)) { this.soltos.push(o.monta.soltar(b)); o.monta = null; } if (mq && !o.monta) { o.monta = new Cavalgada(this.cena, mq.m, mq.pelo, mq.sela); som(mq.m.som, dist(o, this.eu)); } const sentado = o.monta?.atualizar(dt, o, b, 1, rampaDe(o.x, o.z, o.r));
      const nm = this.mar.outro(o, dt, mesma) || this.voo.outro(o, dt, mesma); b.animar(dt, { monta: sentado, vel: sentado ? 0 : o.vel, acao: o.acao, morto: !o.vivo, emote: o.emote, rola: o.rola ? min(1, o.rola) : null, noAr: o.pulo > 0.3, sobe: ((o.pulo || 0) - p0) / dt, bloqueia: !!(o.flags & 128), guarda: !!(o.flags & 128) || this.t - (o.luta ?? -9) < 4, rampa: rampaDe(o.x, o.z, o.r), ...nm }); this.mascotes.outro(o, dt, mesma && !some); coroar(b, some ? 0 : o.lugar, this.t, porte(o.info?.ap));
    }
  }
  _camera(dt) {
    if (this.decorar.ativo) return this.decorar.camera(this.camera, dt);
    if (this.palco.ativa) { this.palco.camera(this.camera, dt); recorte.dist.value = dentroDeCasa(this.eu.x) || noFundo(this.eu.x) ? 0 : this.camera.position.distanceTo(this.palco.olho); recorte.dir.value.set(0, 0, -1); this.mundo.atualizar(dt, this.eu, this.camera, this.renderer.domElement.height); this.ef.escala = this.renderer.domElement.height * 0.9; return; }
    if (this.vitrine) { const e = this.eu, h = this.vitrine === 'rosto' ? 1.15 : 0.8, d = this.vitrine === 'rosto' ? 2.1 : 4.1, a = e.r + 0.25 + (this.giroVitrine || 0), t = v2.set(e.x + sin(a) * d, e.y + h + 0.25, e.z + cos(a) * d); this.camera.position.lerp(t, 1 - Math.exp(-dt * 7)); this.camera.lookAt(e.x, e.y + h, e.z); this.camera.updateMatrixWorld(); recorte.dist.value = 0; this.mundo.atualizar(dt, e, this.camera, this.renderer.domElement.height); this.ef.escala = this.renderer.domElement.height * 0.9; return; }
    const c = this.cam, e = this.eu, dentro = dentroDeCasa(e.x); if (c.volta > 0) { c.volta -= dt; c.yaw += atras(c.yaw, e.r) * (1 - Math.exp(-dt * 11)); } const k = 1 - Math.exp(-dt * 11), longeDemais = hypot(e.x - c.x, e.z - c.z) > 12; c.sela = (c.sela || 0) + ((e.monta ? e.monta.m.sela[0] * e.monta.m.escala + (e.monta.m.voa || 0) - 0.3 : 0) - (c.sela || 0)) * (1 - Math.exp(-dt * 5)); const vo = this.voo.camera, nv = this.mar.camera() || vo || this.alem.camera, kn = 1 - Math.exp(-dt * 2.4); c.longe = (c.longe || 0) + ((nv?.longe || 0) - (c.longe || 0)) * kn; c.navio = (c.navio || 0) + ((nv?.alto || 0) - (c.navio || 0)) * kn; const alt = (dentro ? 1.1 : 1.45) * (e.esc || 1) + c.sela * 0.75 + c.navio; if (longeDemais) { c.x = e.x; c.z = e.z; c.y = e.y; c.fx = c.fz = 0; }
    // a camera olha um pouco adiante de quem corre, respira com a velocidade e nunca da tranco
    const corre = min(1, e.vel / 7), adiante = 1 - Math.exp(-dt * 2.2); const fc = this.mascotes.foco; c.fx = (c.fx || 0) + ((fc ? fc.x : sin(e.r) * corre * 0.75) - (c.fx || 0)) * adiante; c.fz = (c.fz || 0) + ((fc ? fc.z : cos(e.r) * corre * 0.75) - (c.fz || 0)) * adiante; c.x += (e.x + c.fx * (dentro ? 0 : 1) - c.x) * k; c.z += (e.z + c.fz * (dentro ? 0 : 1) - c.z) * k; c.y += (e.y + (fc ? 0.55 : 0) + (e.pulo || e.monta?.pulo || 0) * (vo ? 1 : 0.45) - c.y) * (1 - Math.exp(-dt * (vo ? 11 : 7))); c.zoom = (c.zoom ?? c.dist) + (c.dist - (c.zoom ?? c.dist)) * (1 - Math.exp(-dt * 9));
    const kc = this.briga.camera(dt), campo = 50 + (config.tremor ? corre * 3.5 + (e.rola || e.dash ? 5 : 0) : 0); if (abs(campo - (c.fecha || 0) - this.camera.fov) > 0.05) { this.camera.fov += (campo - (c.fecha || 0) - this.camera.fov) * (1 - Math.exp(-dt * 4.5)); this.camera.updateProjectionMatrix(); }
    const d = dentro ? min(c.zoom, 7) + 1.2 : c.zoom * (1 + ((e.esc || 1) - 1) * 0.3) + c.sela * 0.9 + c.longe, a = dentro ? max(0.55, c.alt) : c.alt; if (dentro) c.yaw = limitar(((c.yaw + PI * 3) % (PI * 2)) - PI, -0.75, 0.75);
    const h = cos(a) * d; let x = c.x + sin(c.yaw) * h, z = c.z + cos(c.yaw) * h, y = c.y + alt + sin(a) * d; if (!dentro && !noPorao(e.x)) { const falta = max(0, max(altura(x, z) + 0.7, AGUA + 0.5) - y); c.ergue = longeDemais ? falta : max(falta * 0.6, (c.ergue || 0) + (falta - (c.ergue || 0)) * (1 - Math.exp(-dt * (falta > (c.ergue || 0) ? 18 : 4)))); y += c.ergue; }
    const t = config.tremor ? this.ef.tremor ** 1.5 * 0.55 : 0; this.camera.position.set(x + kc.x + (random() - 0.5) * t, y + kc.y + (random() - 0.5) * t, z + kc.z + (random() - 0.5) * t); if (abs(kc.f - (c.fecha || 0)) > 0.02) { this.camera.fov += (c.fecha || 0) - kc.f; c.fecha = kc.f; this.camera.updateProjectionMatrix(); } this.camera.lookAt(c.x, c.y + alt, c.z); this.camera.updateMatrixWorld();
    const alvo = v1.set(c.x, c.y + alt * 0.75, c.z).applyMatrix4(this.camera.matrixWorldInverse); recorte.dist.value = dentro ? 0 : alvo.length(); recorte.dir.value.copy(alvo).normalize(); this.mundo.atualizar(dt, e, this.camera, this.renderer.domElement.height); this.ef.escala = this.renderer.domElement.height * 0.9;
  }
}
/** Quanto do avanco do golpe ja foi: segura, dispara e chega junto com a pancada. */
const embalo = (t, bate) => { const k = limitar((t - bate * 0.25) / (bate * 0.8), 0, 1); return k * k * (3 - 2 * k); };
/** Altura de quem mergulha: sobe um tico, para e cai. */
const quedaDoMergulho = (h, t) => { const k = t / 0.5; return max(0, h * (1 - k ** 3) + 0.55 * sin(min(1, k * 1.25) * PI) * (1 - k)); };
/** Invisivel: quem usa a pocao vira uma sombra translucida (os amigos ainda precisam achar voce). */
const MAT_SOMBRA = new THREE.MeshBasicMaterial({ color: '#a493f0', transparent: true, opacity: 0.2, depthWrite: false });
function sombrear(b, liga) { b.grupo.traverse((m) => { if (!m.isMesh) return; if (liga && m.material !== MAT_SOMBRA) { m.userData.real = m.material; m.userData.fazSombra = m.castShadow; m.material = MAT_SOMBRA; m.castShadow = false; } else if (!liga && m.material === MAT_SOMBRA) { m.material = m.userData.real; m.castShadow = m.userData.fazSombra; } }); }
const MAT_FLASH = new THREE.MeshBasicMaterial({ color: '#ffffff' });
