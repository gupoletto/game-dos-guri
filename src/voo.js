// As alturas do heroi: gancho, poleiro, queda, asas e escalada. Numeros e contas em alto.js; aqui fica o que se ve e o que cada botao faz.
import * as THREE from 'three';
import { APARELHOS, AR, CORRENTES, MODOS, PANOS, POLEIROS, RAIO_POLEIRO, TIRAS, TOTAL_PENAS, altoDaRede, caminho, danoDaQueda, duraPuxada, encostado, escalarBarranco, escalarTronco, folegoMax, forcaDoMergulho, gastoDaEscalada, ladeira, mirarGancho, passoNoAr, penasDe, poleiroSob } from './alto.js';
import { som } from './audio.js';
import { etiqueta, toque } from './controles.js';
import { TREINO } from './historia/lugares.js';
import { matFosco, criarObjeto } from './modelos.js';
import { limitar, xpPara } from './regras.js';
import { AGUA, altura, dentroDeCasa, neveEm } from './terreno.js';
import { noAlem, zonaEm } from './zonas.js';

const { sin, cos, atan2, hypot, min, max, abs, PI, random, exp } = Math, volta = (a) => atan2(sin(a), cos(a)), chaoDe = (x, z) => max(altura(x, z), AGUA);
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), CIMA = new THREE.Vector3(0, 1, 0);
const MAT_CORDA = new THREE.MeshStandardMaterial({ color: '#d8c08a', roughness: 1, flatShading: true }), GEO_CORDA = new THREE.CylinderGeometry(0.025, 0.025, 1, 5).translate(0, 0.5, 0);
const MAT_MIRA = new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, fog: false }), GEO_MIRA = new THREE.TorusGeometry(0.62, 0.075, 6, 20), GEO_PONTO = new THREE.CircleGeometry(0.17, 12);
const MAT_AR = new THREE.MeshBasicMaterial({ color: '#f4fcff', transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide }), MAT_AR2 = new THREE.MeshBasicMaterial({ color: '#ffe2b0', transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });

/** Asas de lona nas costas de um boneco: abrem, batem e fecham. */
class Asas {
  constructor(b, panos) { const cores = Object.fromEntries(TIRAS.map((t, i) => [t, PANOS[panos[i]][0]])); this.b = b; this.k = 0; this.t = random() * 9; this.g = new THREE.Group(); this.g.add(criarObjeto('asa_mochila', null, { material: matFosco })); this.d = criarObjeto('asa_d', cores, { material: matFosco }); this.e = criarObjeto('asa_e', cores, { material: matFosco }); this.d.position.set(-0.09, 0.1, -0.08); this.e.position.set(0.09, 0.1, -0.08); this.g.add(this.d, this.e); this.g.position.set(0, 0.24, -0.2); b.j.tronco.add(this.g); this.chave = panos.join(); }
  /** aberta: 0 dobrada, 1 aberta. giro: curva. forte: rajada. */
  quadro(dt, aberta, giro = 0, forte = false, sobe = 0) {
    this.k += (aberta - this.k) * (1 - exp(-dt * (aberta ? 9 : 14))); this.t += dt * (forte ? 15 : sobe > 0.5 ? 7 : 2.4); const k = this.k, bate = sin(this.t) * (forte ? 0.26 : sobe > 0.5 ? 0.13 : 0.05) * k; this.g.visible = k > 0.02; if (!this.g.visible) return;
    // aberta: de lado, com a ponta do pano para tras; dobrada: fechada nas costas
    for (const [o, l] of [[this.d, -1], [this.e, 1]]) { o.rotation.set(-1.45 * k * 0 , l * (1.25 * (1 - k)), l * (0.12 * k + bate + limitar(giro * l * 0.12, -0.3, 0.3) * k - 1.1 * (1 - k))); o.scale.setScalar(0.35 + 0.65 * k); }
  }
  sair() { this.g.removeFromParent(); }
}

export class Alturas {
  constructor(j) { this.j = j; this.n = null; this.ar = 100; this.prox = 0; this.disse = {}; this.empurra = 0; this.mira = null; this.postos = new Map(); this.sopros = new Map(); this.cordas = new Map(); this._qm = 0; }
  get h() { return this.j.heroi; }
  get e() { return this.j.eu; }
  get modo() { return this.n?.modo || ''; }
  get flag() { return this.n ? 1024 : 0; }
  /** Altura dos pes acima do chao. */
  get acima() { const n = this.n; return n ? n.y - chaoDe(n.x, n.z) : this.e.pulo || 0; }
  /** Alto o bastante para o que acontece no chao nao pegar. */
  get longe() { return !!this.n && this.n.modo !== 'escala' && this.acima > AR.alto; }
  _diz(k, t, cor = 'ruim', cada = 6) { if (this.disse[k] > this.j.t) return; this.disse[k] = this.j.t + cada; this.j.ui.aviso(t, cor); }
  pode() { const j = this.j, e = this.e; return e.vivo && j.ligado && !j.emCena && !j.social.duelo && !dentroDeCasa(e.x) && (e.x < 1000 || !!zonaEm(e.x)?.voa) && !j.mar.abordo && !j.coleta && !j.ficha.gigante && !j.mascotes.fase; }

  // ------------------------------------------------------------------ comeca e acaba
  _comeca(modo, extra = {}) {
    const j = this.j, e = this.e, y = e.y + (e.monta ? 0.6 : e.pulo || 0); if (j.coleta) j._paraColeta(); j.desmontar(); if (e.acao) { e.acao = null; j.rede.enviar('para', 1); } e.salta = e.molas = 0; e.guarda = false; e.emote = e.rola = e.dash = null; e.nada = false; e.mergulha = undefined; e.depois = null;
    this.n = { modo, x: e.x, y, z: e.z, r: e.r, vy: 0, vel: e.vel || 0, giro: 0, t: 0, y0: y, ...extra }; this.empurra = 0; j.ui.marcar(); return this.n;
  }
  /** Saiu andando da beirada de uma ilha do ceu. */
  escorregou() { const e = this.e, v = min(7, e.vel || 0), n = this._comeca('cai', { vel: v }); n.vx = undefined; }
  _fim() { this.n = null; this.e.pulo = 0; this.e.ex = this.e.ez = 0; this.j.ui.marcar(); }
  /** Muda de lugar, troca de sala, morre: larga tudo sem cerimonia. */
  largar() { if (this.n) this._fim(); }
  parar() { this.largar(); for (const p of this.postos.values()) p.g.removeFromParent(); this.postos.clear(); for (const s of this.sopros.values()) s.g.removeFromParent(); this.sopros.clear(); for (const c of this.cordas.values()) c.g.removeFromParent(); this.cordas.clear(); this.anel?.removeFromParent(); this.anel = null; this.asas?.sair(); this.asas = null; }
  /** Aparelho novo ou melhorado, ou pano de outra cor: as asas sao refeitas. */
  mudou() { this.asas?.sair(); this.asas = null; }

  // ------------------------------------------------------------------ cada quadro do movimento. Devolve true quando cuidou de tudo.
  passo(dt, vx, vz) {
    const j = this.j, e = this.e, n = this.n; if (!n) return this._chao(dt, vx, vz); n.t += dt; const m = hypot(vx, vz), A = this.h.alto; if (!e.vivo && n.modo !== 'cai') this._solta(0);
    if (n.modo === 'puxa') this._puxa(dt); else if (n.modo === 'poleiro') this._emPe(dt, vx, vz, m); else if (n.modo === 'escala') this._escala(dt, vx, vz, m); else if (n.modo === 'mergulho') this._cairEmCima(dt); else this._noAr(dt, vx, vz, m, n.modo === 'plana' ? max(1, A.asas) : 0);
    if (this.n) { e.x = n.x; e.z = n.z; e.r = n.r; } return true;
  }
  /** Depois que o jogo sabe a altura do chao: poe o corpo no lugar. */
  assentar() { const n = this.n, e = this.e; if (n) e.pulo = n.y - e.y; }
  /** De pe no chao: descansa, e comeca a escalar quem empurra uma parede. */
  _chao(dt, vx, vz) {
    const e = this.e, A = this.h.alto, m = hypot(vx, vz), teto = folegoMax(A), foi = m ? ((e.x - this.lx) * vx + (e.z - this.lz) * vz) / (m * dt) : 9; this.lx = e.x; this.lz = e.z; this.ar = min(teto, this.ar + AR.volta * dt * (e.nada ? 0.3 : 1)); if (m < 0.5 || foi > 1.8 || e.monta || e.dash || e.rola || e.acao || e.guarda || e.salta || !this.pode()) { this.empurra = 0; return false; }
    const dx = vx / m, dz = vz / m, p = encostado(e.x, e.z, dx, dz), alto = p || (ladeira(e.x, e.z, dx, dz) > 1.6 && ladeira(e.x, e.z, dx, dz, 1.6) > 1.1); if (!alto) { this.empurra = 0; return false; }
    this.empurra += dt; if (!A.luvas) { if (this.empurra > 0.9 && !this.disse.luvas) { this.disse.luvas = 1e9; this.j.ui.aviso('Escorregadio demais para subir com a mão limpa', '', 4); } return false; } if (this.empurra < 0.2 || this.ar < 10) return false;
    const n = this._comeca('escala'); if (p) { n.p = p; n.a = atan2(e.x - p.pe.x, e.z - p.pe.z); n.r0 = n.raio = hypot(e.x - p.pe.x, e.z - p.pe.z); } som('escala'); return true;
  }

  // ------------------------------------------------------------------ gancho
  /** Tecla, botao ou o "interagir" sem nada por perto. */
  gancho() {
    const j = this.j, e = this.e, G = APARELHOS.gancho, nv = this.h.alto.gancho, n = this.n; if (!nv) { this._diz('sem', 'Você ainda não tem gancho. Procure o Altino, a oeste da vila.', '', 4); return; } if (n && (n.modo === 'puxa' || n.modo === 'mergulho')) return; if (!this.pode()) { if (j.social.duelo) this._diz('duelo', 'Duelo é no chão'); return; } if (this.prox > j.t) return;
    const p = this._mirar(); if (!p) { this._diz('longe', 'Nenhum poleiro no alcance. Procure as bandeirinhas vermelhas', '', 3); return; }
    const de = { x: e.x, y: n ? n.y : e.y + (e.pulo || 0), z: e.z }, d = hypot(p.x - de.x, p.y - de.y, p.z - de.z); this._comeca('puxa', { p, de, joga: 0.24, dur: duraPuxada(d) }); this.n.y = de.y; this.n.r = atan2(p.x - e.x, p.z - e.z); this.prox = j.t + G.recarga[nv]; e.invul = max(e.invul || 0, j.t + 0.5); som('gancho');
  }
  _mirar() { const e = this.e, n = this.n, nv = this.h.alto.gancho; if (!nv) return null; const y = (n ? n.y : e.y + (e.pulo || 0)) + 1; return mirarGancho(e.x, y, e.z, this.j.cam.yaw + PI, APARELHOS.gancho.alcance[nv], n?.modo === 'poleiro' ? n.p.id : null); }
  _puxa(dt) {
    const j = this.j, n = this.n, p = n.p; n.r = volta(n.r + limitar(volta(atan2(p.x - n.x, p.z - n.z) - n.r), -14 * dt, 14 * dt)); if (n.t < n.joga) return; if (!n.preso) { n.preso = true; som('prende'); j.ef.jato({ x: p.x, y: p.y + 1.2, z: p.z, n: 8, cor: '#ffe6a0', vel: 2.4, vida: 0.35, tam: 0.12 }); j.ef.poeira(n.x, n.z, 5, 0.4); navigator.vibrate?.(12); }
    const k = min(1, (n.t - n.joga) / n.dur), q = caminho(n.de, p, k); n.x = q.x; n.y = q.y; n.z = q.z; n.k = k; if (k >= 1) this._pousar(p, true);
  }
  /** Os pes tocam a plataforma. */
  _pousar(p, gancho = false) {
    const j = this.j, n = this.n; Object.assign(n, { modo: 'poleiro', p, y: p.y, vy: 0, vel: 0, giro: 0, t: 0, beira: 0, solto: false }); const d = hypot(n.x - p.x, n.z - p.z), R = RAIO_POLEIRO[p.tipo] * 0.8; if (d > R) { n.x = p.x + ((n.x - p.x) / d) * R; n.z = p.z + ((n.z - p.z) / d) * R; } this.ar = max(this.ar, 30); som('tabua'); j.ef.jato({ x: n.x, y: n.y + 0.1, z: n.z, n: 8, cor: '#e8d8b0', vel: 1.6, sobe: 0.5, vida: 0.5, tam: 0.2, brilho: false, grav: 1 }); navigator.vibrate?.(15);
    if (gancho) j.progresso('gancho', p.id); j.progresso('poleiro', p.id); this._pena(p); if (!this.disse.poleiro) { this.disse.poleiro = 1e9; j.apos(1.2, () => j.ui.aviso(toque ? 'Pule para descer. Atacar lá de cima vira mergulho!' : `${etiqueta('pular')} pula. ${etiqueta('atacar')} lá de cima vira mergulho!`, 'bom')); }
  }
  /** Pena dourada: uma em cada poleiro. Aumenta o folego e libera cor de pano. */
  _pena(p) {
    const j = this.j, A = this.h.alto; if (!p.pena || A.penas.includes(p.id)) return; A.penas.push(p.id); const n = penasDe(A), cor = PANOS.find(([, q]) => q === n), xp = Math.round(xpPara(this.h.nivel) * 0.035), ouro = 12 + this.h.nivel * 3; this.ar = folegoMax(A); som('pena'); j.ef.jato({ x: p.x, y: p.y + 1.3, z: p.z, n: 26, cor: '#ffd75a', vel: 2.6, sobe: 1.6, vida: 1, tam: 0.16, grav: 1.5 });
    this.h.ouro += ouro; j.dar({ xp }); j.ui.ganho(`Pena dourada ${n} de ${TOTAL_PENAS}`, '#ffcf4a'); j.ui.numero(p.x, p.y + 2.2, p.z, `+${ouro}`, 'ouro'); if (cor && n) j.apos(0.8, () => j.ui.banner('Pano novo para as asas', `${n} penas douradas. O Altino troca para você`)); if (n === TOTAL_PENAS) j.apos(1.4, () => { j.ui.banner('Todas as penas!', 'Nenhum passarinho conhece este mundo tão bem'); som('nivel'); j.pontuar(60); }); j.progresso('pena', p.id); j.pontuar(2); j.salvar();
  }
  _emPe(dt, vx, vz, m) {
    const n = this.n, p = n.p, R = RAIO_POLEIRO[p.tipo]; this.ar = min(folegoMax(this.h.alto), this.ar + AR.volta * 1.3 * dt); if (m < 0.1) { n.anda = 0; n.beira = 0; n.solto = true; return; }
    n.r = volta(n.r + limitar(volta(atan2(vx, vz) - n.r), -11 * dt, 11 * dt)); n.anda = m; const x = n.x + vx * 2.6 * dt, z = n.z + vz * 2.6 * dt, d = hypot(x - p.x, z - p.z); if (d < R) { n.x = x; n.z = z; n.beira = 0; return; }
    n.x = p.x + ((x - p.x) / d) * R; n.z = p.z + ((z - p.z) / d) * R; n.anda *= 0.3; if ((vx * (x - p.x) + vz * (z - p.z)) / d < 0.6 * m) { n.beira = 0; return; } n.beira += dt; if (n.beira > (n.solto ? 0.35 : 1.2)) { n.r = atan2(vx, vz); this._solta(1.5, 3.4); }
  }
  /** Fica solto no ar. */
  _solta(vy = 0, vel = 0) { const n = this.n; Object.assign(n, { modo: 'cai', vy, vel, vx: undefined, vz: undefined, p: null, t: 0, giro: 0, y0: n.y }); }

  // ------------------------------------------------------------------ cair e planar
  _noAr(dt, vx, vz, m, asas) {
    const j = this.j, n = this.n, x0 = n.x, y0 = n.y, z0 = n.z, r = passoNoAr(n, asas, vx, vz, dt, j.t); n.y0 = max(n.y0, n.y);
    if (n.vy < 0) { const p = poleiroSob(n.x, y0, n.y, n.z); if (p) return this._pousar(p); } if (r === 'chao' || r === 'agua') return this._chegou(r === 'agua', m);
    if (r === 'parede' && this.h.alto.luvas && m > 0.5 && this.ar > 12 && ladeira(n.x, n.z, vx / m, vz / m) > 1.5 && this.acima < 1.2) { Object.assign(n, { modo: 'escala', vel: 0, vy: 0, p: null, t: 0 }); som('escala'); return; }
    if (asas) {
      const d = hypot(n.x - x0, n.z - z0); n.metros = (n.metros || 0) + d; if (n.metros >= 5) { const q = Math.floor(n.metros); n.metros -= q; j.progresso('planar', null, q); } if (n.vento > 0.5 && !n.sobe) { n.sobe = true; som('sopro'); if (!this.disse.vento) { this.disse.vento = 1e9; j.ui.aviso('Corrente de ar! Fique no meio dela para subir', 'bom'); } } else if (n.vento < 0.1) n.sobe = false;
      n.risco = (n.risco || 0) - dt * (0.4 + n.vel * 0.12); if (n.risco < 0) { n.risco = 0.12; const l = random() < 0.5 ? -1 : 1, c = cos(n.r), s = sin(n.r); j.ef.jato({ x: n.x + c * l * 1.5, y: n.y + 1, z: n.z - s * l * 1.5, n: 1, cor: '#ffffff', vel: 0.1, vida: 0.45, tam: 0.07, grav: 0, dx: -s * n.vel * 0.3, dz: -c * n.vel * 0.3, alfa: 0.7, espalha: 0.15 }); } n.brisa = (n.brisa || 0) - dt; if (n.brisa < 0) { n.brisa = 1.1; som('brisa'); }
    } else if (n.vy < AR.abre && this.h.alto.asas && !n.fechou && this.e.vivo) this._abre();
  }
  _abre() { const j = this.j, n = this.n; n.modo = 'plana'; n.t = 0; n.vel = max(n.vel, 4); n.vy = max(n.vy, -6) * 0.5; n.giro = 0; som('asas'); j.ef.jato({ x: n.x, y: n.y + 1, z: n.z, n: 8, cor: '#ffffff', vel: 1.6, vida: 0.4, tam: 0.12, grav: 0, alfa: 0.7 }); if (!this.disse.asas) { this.disse.asas = 1e9; j.ui.aviso(toque ? 'Pular fecha as asas. Rolar dá uma arrancada' : `${etiqueta('pular')} fecha as asas. ${etiqueta('esquivar')} dá uma arrancada`, 'bom'); } }
  _chegou(agua, m) {
    if (agua && noAlem(this.n.x)) return this.j.alem.cair(); const j = this.j, e = this.e, n = this.n, vy = -n.vy, x = n.x, z = n.z, planava = n.modo === 'plana', dor = danoDaQueda(vy, agua); e.x = x; e.z = z; e.r = n.r; e.y = n.y; this._fim(); if (!e.vivo) return;
    if (agua) { j.mar.respingo(x, z, 12 + vy, 0.8 + vy * 0.05); som('mergulho'); return; } const forte = min(1, vy / 22); j.ef.poeira(x, z, 4 + forte * 12, 0.4 + forte * 0.4, neveEm(x, z) > 0.5 ? '#f2f7fb' : '#a08a68'); som(forte > 0.55 ? 'impacto' : 'passo'); if (forte > 0.4) j.ef.tremer(forte * 0.3);
    if (dor) { const d = min(e.vida - 1, j.ficha.vidaMax * dor); if (d >= 1) j._perder(d, 'queda'); this._diz('queda', this.h.alto.asas ? 'Ai! Abra as asas antes de chegar no chão' : 'Ai! De tão alto assim, dói', 'ruim', 20); } if ((vy > 9 || (planava && m > 0.6)) && e.vivo && !dor) { e.rola = 0.001; e.rolaR = e.r; e.rolaT0 = -99; }
  }

  // ------------------------------------------------------------------ escalar
  _escala(dt, vx, vz, m) {
    const j = this.j, n = this.n, nv = this.h.alto.luvas, gelo = neveEm(n.x, n.z) > 0.55 && j.ficha.resFrio < 60, impulso = n.impulso > j.t ? 3.1 : 1; this.ar -= gastoDaEscalada(nv, m, gelo) * dt; let acabou;
    if (n.p) { const q = n.p.pe, d = hypot(q.x - n.x, q.z - n.z) || 1, a = (q.x - n.x) / d, b = (q.z - n.z) / d, frente = vx * a + vz * b, lado = vx * b - vz * a; acabou = escalarTronco(n, nv, frente * impulso, -lado, dt); if (n.y <= chaoDe(n.x, n.z) + 0.05 && frente < -0.4) return this._desce(); }
    else { acabou = escalarBarranco(n, nv, vx * impulso, vz * impulso, dt); if (m < 0.1) n.manso = 0; }
    if (n.subiu > 0) { n.sobra = (n.sobra || 0) + n.subiu; if (n.sobra >= 1) { const q = Math.floor(n.sobra); n.sobra -= q; j.progresso('escalar', null, q); } } n.unha = (n.unha || 0) + (n.anda || 0) * dt * 3; if (n.unha > 1) { n.unha = 0; som('escala'); j.ef.jato({ x: n.x + sin(n.r) * 0.3, y: n.y + 0.9, z: n.z + cos(n.r) * 0.3, n: 2, cor: n.p?.tipo === 'madeira' ? '#8a5a38' : neveEm(n.x, n.z) > 0.5 ? '#ffffff' : '#a08a68', vel: 0.8, vida: 0.5, tam: 0.1, grav: 8, brilho: false }); }
    if (acabou && n.p) { const p = n.p; Object.assign(n, { modo: 'puxa', de: { x: n.x, y: n.y, z: n.z }, joga: 0, dur: 0.42, t: 0, preso: true, sem: true, p }); return; } if (acabou) return this._desce();
    if (this.ar <= 0) { this.ar = 0; this._diz('ar', 'As mãos cansaram! Descanse no chão antes de tentar de novo', 'ruim', 8); som('dor'); n.r = volta(n.r + PI); if (!n.p) { const q = 0.5; n.x += sin(n.r) * q; n.z += cos(n.r) * q; n.y = max(n.y, chaoDe(n.x, n.z) + 0.3); } this._solta(1.5, 2.5); n.fechou = false; } else if (this.ar < 26) this._diz('quase', 'O fôlego das mãos está acabando', 'ruim', 7);
  }
  _desce() { const e = this.e, n = this.n; e.x = n.x; e.z = n.z; e.r = n.r; e.y = n.y; this._fim(); }

  // ------------------------------------------------------------------ golpe do ceu
  _mergulha() {
    const j = this.j, e = this.e, n = this.n, h = this.acima; if (h < 2.4) return; const dir = j._dirMouse() ?? n.r, al = j._melhorAlvo(5 + min(13, h * 0.9), dir); if (al) j.alvo = al; const d = al ? 0 : min(6, 2 + h * 0.3), t = al || { x: n.x + sin(dir) * d, z: n.z + cos(dir) * d }; Object.assign(n, { modo: 'mergulho', alvo: al, tx: t.x, tz: t.z, h, t: 0, r: atan2(t.x - n.x, t.z - n.z) || n.r, p: null, vy: 0 }); e.invul = max(e.invul || 0, j.t + 0.35); som('investida'); j.grita?.('forte');
  }
  _cairEmCima(dt) {
    const j = this.j, e = this.e, n = this.n; if (n.alvo && !n.alvo.morto && n.t < 0.6) { n.tx = n.alvo.x; n.tz = n.alvo.z; } if (n.t < 0.2) { n.y += dt * 2.2; return; } e.invul = max(e.invul || 0, j.t + 0.1); const y1 = chaoDe(n.tx, n.tz), dx = n.tx - n.x, dy = y1 - n.y, dz = n.tz - n.z, d = hypot(dx, dy, dz) || 1, p = min(d, AR.mergulho * dt * (0.6 + n.t)); n.x += (dx / d) * p; n.y += (dy / d) * p; n.z += (dz / d) * p; n.y = max(n.y, chaoDe(n.x, n.z)); if (hypot(dx, dz) > 0.3) n.r = atan2(dx, dz); n.vy = -AR.mergulho;
    j.ef.jato({ x: n.x, y: n.y + 1, z: n.z, n: 2, cor: j.corArma() || '#ffffff', vel: 0.4, vida: 0.35, tam: 0.24, grav: 0 }); if (d > p + 0.05 && n.t < 3) return;
    const x = n.x, z = n.z, h = n.h, mult = forcaDoMergulho(h), R = 2.3 + min(1.5, h * 0.07), cor = j.corArma() || '#fff2c0'; e.x = x; e.z = z; e.r = n.r; e.y = n.y; this._fim(); if (altura(x, z) < AGUA - 0.6) { j.mar.respingo(x, z, 40, 1.8); som('mergulho'); } else j.ef.poeira(x, z, 16, 0.9); j.ef.anel(x, z, R * 1.15, cor, 0.45); j.ef.anel(x, z, R * 0.6, '#ffffff', 0.3); j.ef.tremer(0.35 + mult * 0.1); som('impacto'); navigator.vibrate?.(35); let n2 = 0; for (const i of j._alvos()) if (hypot(i.x - x, i.z - z) < R + i.raio) { j.ferir(i, mult, { empurra: 2.4, x, z }); n2++; }
    j._agir('mergulho', 0.55, () => {}, { cor }); if (e.acao) e.acao.t = 0.5; if (n2) j.progresso('ceu', null, n2);
  }

  // ------------------------------------------------------------------ botoes. Devolvem true quando e assunto daqui.
  pular() {
    const j = this.j, e = this.e, n = this.n, A = this.h.alto; if (!n) { if (!e.salta || e.monta || !A.asas || !this.pode() || e.pulo < 0.45) return false; this._comeca('plana'); this.n.vy = 1.5; this._abre(); this.n.vy = 1.2; return true; } if (!e.vivo || n.modo === 'puxa' || n.modo === 'mergulho') return true; const d = j._dir;
    if (n.modo === 'poleiro') { if (n.t < 0.12) return true; if (d) n.r = atan2(d.x, d.z); this._solta(AR.salto, d ? 6 : 3.2); som('pulo'); return true; } if (n.modo === 'plana') { const s = sin(n.r) * n.vel, c = cos(n.r) * n.vel; Object.assign(n, { modo: 'cai', vx: s, vz: c, fechou: true, y0: n.y, t: 0 }); som('asas'); return true; } if (n.modo === 'cai') { if (A.asas && n.t > 0.08) this._abre(); return true; }
    const dentro = d && d.x * sin(n.r) + d.z * cos(n.r) > 0.2; if (dentro) { if (this.ar > 15 && !(n.impulso > j.t)) { this.ar -= 13; n.impulso = j.t + 0.3; som('pulo'); } return true; } if (n.p) { n.r = volta(n.a); } else n.r = volta(n.r + PI); n.x += sin(n.r) * 0.45; n.z += cos(n.r) * 0.45; n.y = max(n.y + 0.2, chaoDe(n.x, n.z) + 0.2); this._solta(6.4, 5); som('pulo'); return true;
  }
  esquivar() { const j = this.j, n = this.n; if (!n) return false; if (n.modo === 'plana') { if (n.rajada > j.t) return true; if (this.ar < AR.folegoRajada) { this._diz('raj', 'Sem fôlego para arrancar', '', 2); return true; } this.ar -= AR.folegoRajada; n.rajada = j.t + AR.dura; som('rajada'); for (let k = 0; k < 10; k++) j.ef.jato({ x: n.x - sin(n.r) * random() * 2, y: n.y + 0.5 + random(), z: n.z - cos(n.r) * random() * 2, n: 1, cor: '#ffffff', vel: 0.5, vida: 0.5, tam: 0.14, grav: 0, dx: -sin(n.r) * 5, dz: -cos(n.r) * 5, alfa: 0.8 }); } else if (n.modo === 'escala') { n.r = volta((n.p ? n.a : n.r + PI)); n.x += sin(n.r) * 0.4; n.z += cos(n.r) * 0.4; n.y = max(n.y, chaoDe(n.x, n.z)); this._solta(0, 1.5); } return true; }
  /** Ataque comum no alto vira mergulho. null = nao estou no alto. */
  atacar() { const n = this.n; if (!n) return null; if (n.modo === 'escala') this._diz('maos', 'As duas mãos estão na parede!', '', 4); else if (n.modo !== 'puxa' && n.modo !== 'mergulho') this._mergulha(); return true; }
  botao(n) { if (n === 'gancho') { this.gancho(); return true; } if (!this.n) return false; if (/^(pocao|centrar|alvo|interagir|atacar|esquivar|pular)/.test(n)) return false; if (n === 'forte' && this.n.modo !== 'escala' && this.n.modo !== 'puxa') { this.atacar(); return true; } this._diz('ceu', 'Daqui de cima só dá para mergulhar em alguém', '', 4); return true; }
  /** O que da para fazer aqui. Devolve true quando so vale o que e do alto. */
  perto(por) { const n = this.n, e = this.e, q = { x: e.x, z: e.z }; if (n) { if (this.mira && n.modo !== 'puxa' && n.modo !== 'mergulho' && this.prox <= this.j.t) por(q, 1, 'Lançar o gancho', () => this.gancho()); else if (n.modo === 'poleiro') por(q, 1, 'Pular daqui', () => this.pular()); return true; } if (this.mira && !e.monta && !e.nada) por(q, 1, 'Lançar o gancho', () => this.gancho(), -30); return false; }

  // ------------------------------------------------------------------ o corpo e a camera
  corpo() { const n = this.n, j = this.j; if (!n) return null; return { vel: n.modo === 'poleiro' ? (n.anda || 0) * 2.4 : 0, noAr: false, rampa: null, guarda: false, nada: null, alto: { modo: n.modo, giro: n.giro || 0, vy: n.vy || 0, anda: n.anda || 0, k: n.k || 0, forte: n.rajada > j.t || n.impulso > j.t, t: n.t, sem: !!n.sem } }; }
  /** Barra de folego das maos: [icone, %, acabando]. */
  barra() { const n = this.n, A = this.h.alto, T = folegoMax(A); return (A.luvas || A.asas) && !this.e.nada && (n?.modo === 'escala' || this.ar < T - 0.5) ? ['Hand', (this.ar / T) * 100, this.ar < 26] : null; }
  get camera() { const n = this.n; return !n ? null : { longe: { plana: 3.4, poleiro: 1.6, cai: 2, puxa: 2.2, mergulho: 2.4, escala: 1.2 }[n.modo] }; }
  /** Mensagem de posicao: [modo, altura, poleiro, giro]. */
  paraRede() { const n = this.n; return n ? [MODOS.indexOf(n.modo), +n.y.toFixed(1), n.p && !n.sem ? n.p.id : 0, +(n.giro || 0).toFixed(1)] : 0; }
  receber(o, v) { o.no = o.flags & 1024 ? altoDaRede(v, o.tx, o.tz) : null; }
  /** Outro jogador no alto: devolve o que o boneco dele precisa saber, ou null. */
  outro(o, dt, mesma) {
    const a = mesma && o.vivo ? o.no : null, w = o.info?.asas; if (w && !o.asas && a?.modo === 'plana') o.asas = new Asas(o.b, w.panos); o.asas?.quadro(dt, a?.modo === 'plana' ? 1 : 0, a?.giro || 0, false, 0); this._corda(o.id, a && a.modo === 'puxa' && a.p ? o.b : null, a?.p, 1); if (!a) { if (o.ay !== undefined) { o.ay = undefined; o.pulo = 0; } return null; }
    o.ay = o.ay === undefined || abs(o.ay - a.y) > 14 ? a.y : o.ay + (a.y - o.ay) * (1 - exp(-dt * 11)); o.vy = (o.vy || 0) + ((a.y - o.ay) * 6 - (o.vy || 0)) * min(1, dt * 6); o.pulo = o.ay - o.y; o.b.grupo.position.y = o.ay; o.fase = (o.fase || 0) + dt; return { vel: a.modo === 'poleiro' ? min(2.4, o.vel) : 0, noAr: false, rampa: null, guarda: false, bloqueia: false, alto: { modo: a.modo, giro: a.giro, vy: o.vy, anda: min(1, o.vel / 2 + abs(o.vy) / 2), k: 0.5, forte: false, t: o.fase, sem: false } };
  }
  tirar(o) { o.asas?.sair(); o.asas = null; const c = this.cordas.get(o.id); if (c) { c.g.removeFromParent(); this.cordas.delete(o.id); } }

  // ------------------------------------------------------------------ o que aparece no mundo
  _corda(id, b, p, k) {
    let c = this.cordas.get(id); if (!b || !p) { if (c) c.g.visible = false; return; } if (!c) { const g = new THREE.Group(), fio = new THREE.Mesh(GEO_CORDA, MAT_CORDA), ponta = criarObjeto('gancho_ponta', null, { material: matFosco }); g.add(fio, ponta); this.j.cena.add(g); c = { g, fio, ponta }; this.cordas.set(id, c); }
    c.g.visible = true; b.j.maoD.updateWorldMatrix(true, false); v1.setFromMatrixPosition(b.j.maoD.matrixWorld); v2.set(p.x, p.y + 1.15, p.z); v2.lerpVectors(v1, v2, k); const d = v1.distanceTo(v2) || 0.01; c.fio.position.copy(v1); c.fio.scale.set(1, d, 1); c.fio.quaternion.setFromUnitVectors(CIMA, v2.clone().sub(v1).normalize()); c.ponta.position.copy(v2); c.ponta.lookAt(v2.x * 2 - v1.x, v2.y * 2 - v1.y, v2.z * 2 - v1.z);
  }
  quadro(dt) {
    const j = this.j, e = this.e, n = this.n, A = this.h.alto, casa = dentroDeCasa(e.x) || (e.x > 1000 && !zonaEm(e.x)?.voa); if (A.asas && !this.asas && n) this.asas = new Asas(e.b, A.panos); this.asas?.quadro(dt, n?.modo === 'plana' ? 1 : 0, n?.giro || 0, n?.rajada > j.t, n?.vento || 0);
    this._corda('eu', n?.modo === 'puxa' && !n.sem ? e.b : null, n?.p, n ? min(1, n.t / (n.joga || 1)) : 0);
    if (this._qm-- <= 0) { this._qm = 6; const p = !casa && A.gancho && this.pode() && n?.modo !== 'puxa' && n?.modo !== 'mergulho' ? this._mirar() : null; if (!!p !== !!this.mira) j.perto = j._perto?.() ?? j.perto; this.mira = p; this._povoar(casa); }
    const p = this.mira; if (p && !this.anel) { this.anel = new THREE.Group(); const m = new THREE.Mesh(GEO_MIRA, MAT_MIRA), q = new THREE.Mesh(GEO_PONTO, MAT_MIRA); m.renderOrder = q.renderOrder = 30; this.anel.add(m, q); j.cena.add(this.anel); } if (this.anel) { const on = !!p && !j.emCena; this.anel.visible = on; if (on) { this.anel.position.set(p.x, p.y + 1.15, p.z); this.anel.quaternion.copy(j.camera.quaternion); const d = j.camera.position.distanceTo(this.anel.position); this.anel.scale.setScalar(max(0.7, d * 0.036) * (1 + sin(j.t * 5) * 0.08) * (this.prox > j.t ? 0.6 : 1)); } }
    for (const q of this.postos.values()) if (q.pena) { q.pena.rotation.y += dt * 2.2; q.pena.position.y = q.p.y + 1.45 + sin(j.t * 2 + q.p.x) * 0.12; if (A.penas.includes(q.p.id)) { q.pena.removeFromParent(); q.pena = null; } }
    for (const s of this.sopros.values()) { const c = s.c, perto = hypot(c.x - e.x, c.z - e.z) < 60; s.fitas.forEach((f, i) => { f.rotation.y += dt * (1.1 + (i % 3) * 0.35); f.position.y = c.base + (((j.t * (2.2 + c.forca * 0.25) + i * s.passo) % s.alto) + s.alto) % s.alto; const k = (f.position.y - c.base) / s.alto; f.scale.set(c.raio * (0.8 + 0.2 * sin(i * 2.1)) * min(1, k * 7, (1 - k) * 6 + 0.02), 1, c.raio * (0.8 + 0.2 * sin(i * 2.1)) * min(1, k * 7, (1 - k) * 6 + 0.02)); }); if (s.pas) s.pas.rotation.y += dt * 13; if (perto && random() < dt * 9) { const a = random() * 6.283, r = c.raio * Math.sqrt(random()); j.ef.jato({ x: c.x + sin(a) * r, y: c.base + 0.4 + random() * 4, z: c.z + cos(a) * r, n: 1, cor: c.quente ? '#ffcf8a' : '#ffffff', vel: 0.1, sobe: 0, vida: 1.5, tam: 0.1, grav: -c.forca * 0.9, alfa: 0.7, espalha: 0.1 }); } }
  }
  /** Poleiros e correntes so existem na cena perto de quem joga. */
  _povoar(casa) {
    const e = this.e, fora = this.j.mundo.pai(e.x), A = this.h.alto; if (casa) return;
    for (const p of POLEIROS) { const d = hypot(p.x - e.x, p.z - e.z), q = this.postos.get(p.id); if (!q && d < 165) { const g = new THREE.Group(), o = criarObjeto(`poleiro_${p.tipo}`); o.position.set(p.x, p.y, p.z); o.rotation.y = p.r; g.add(o); const novo = { p, g, pena: null }; if (p.pena && !A.penas.includes(p.id)) { novo.pena = criarObjeto('pena_ouro', null, { sombra: false, material: matFosco }); novo.pena.position.set(p.x, p.y + 1.45, p.z); novo.pena.scale.setScalar(0.95); g.add(novo.pena); } fora.add(g); this.postos.set(p.id, novo); } else if (q && d > 190) { q.g.removeFromParent(); this.postos.delete(p.id); } }
    for (const c of CORRENTES) { const d = hypot(c.x - e.x, c.z - e.z), s = this.sopros.get(c.id); if (!s && d < 170) { const g = new THREE.Group(), alto = c.topo - c.base, nf = Math.ceil(alto / 5), fitas = []; for (let i = 0; i < nf; i++) { const f = criarObjeto('vento_fita', null, { sombra: false }); f.traverse((m) => { if (m.isMesh) m.material = c.quente ? MAT_AR2 : MAT_AR; }); f.position.set(c.x, c.base, c.z); f.rotation.y = i * 2.4; g.add(f); fitas.push(f); } const novo = { c, g, fitas, alto, passo: alto / nf }; if (c.maquina) { novo.pas = criarObjeto('ventilador_pas'); novo.pas.position.set(TREINO.sopro.x, c.base + 0.55, TREINO.sopro.z); g.add(novo.pas); } fora.add(g); this.sopros.set(c.id, novo); } else if (s && d > 195) { s.g.removeFromParent(); this.sopros.delete(c.id); } }
  }
}
