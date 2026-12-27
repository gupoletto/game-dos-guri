// O mar do heroi: nadar, chamar o barco, velejar, atirar, levar amigo de carona e catar o que boia. Numeros em barcos.js, agua e ilhas em cenaMar.js.
import * as THREE from 'three';
import { som } from './audio.js';
import { BARCOS, CARGA_VOLTA, NADO, barcoDaRede, bordoDe, cargaBoiando, fichaBarco, folegoNoMar, navegar, noBarco, nomeDoBarco, vagaPara } from './barcos.js';
import { Barco } from './cascos.js';
import { etiqueta, toque } from './controles.js';
import { HABILIDADES } from './dados.js';
import { VISUAIS } from './efeitos.js';
import { BOIANDO, GARRAFAS, noMar, noPier } from './ilhas.js';
import { criarItem, danoRecebido, limitar, sortearRaridade } from './regras.js';
import { AGUA, RASO_DE_PE, altura, colidir, dentroDeCasa, neveEm, piso, profundidade } from './terreno.js';

const { sin, cos, atan2, hypot, min, max, abs, PI, random } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z), curta = (a) => atan2(sin(a), cos(a));
const v1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), EIXO = new THREE.Vector3(0, 1, 0), PRONTO = new Set(['projetil', 'apoio']);
const gelada = (x, z) => z < -430 || neveEm(x, z) > 0.55, PORTO_VAZIO = 'Você ainda não tem barco. Fale com a Dona Marola, no porto do oeste.';

/** Bala de canhao, pedrada de bodoque e lufada: projeteis que so existem no mar. */
const MAT_BALA = new THREE.MeshStandardMaterial({ color: '#23232c', roughness: 0.55, metalness: 0.3, flatShading: true }), MAT_PEDRA = new THREE.MeshStandardMaterial({ color: '#9aa0a8', roughness: 1, flatShading: true }), GEO_BALA = new THREE.IcosahedronGeometry(1, 1), GEO_PEDRA = new THREE.IcosahedronGeometry(1, 0);
VISUAIS.bala = { cria(g, c, tam = 1) { const m = new THREE.Mesh(GEO_BALA, MAT_BALA); m.scale.setScalar(0.23 * tam); m.castShadow = true; g.add(m); }, anima(o, dt, ef) { o.children[0].rotation.x += dt * 9; const p = o.position; ef.jato({ x: p.x, y: p.y, z: p.z, n: 1, cor: '#c9ccd4', vel: 0.25, vida: 0.55, tam: 0.26, grav: -0.5, brilho: false, alfa: 0.5, espalha: 0.05 }); } };
VISUAIS.pedra = { cria(g, c, tam = 1) { const m = new THREE.Mesh(GEO_PEDRA, MAT_PEDRA); m.scale.setScalar(0.19 * tam); m.castShadow = true; g.add(m); }, anima(o, dt) { o.children[0].rotation.x += dt * 14; o.children[0].rotation.y += dt * 9; } };
VISUAIS.vento = { cria(g) { for (const [r, y] of [[0.42, 0], [0.3, 0.16], [0.2, 0.3]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 4, 12, 4.6), MAT_VENTO); m.rotation.x = PI / 2; m.position.y = y - 0.1; g.add(m); } }, anima(o, dt, ef) { o.children.forEach((m, i) => { m.rotation.z += dt * (13 + i * 5); }); const p = o.position; if (random() < 0.5) ef.jato({ x: p.x, y: p.y, z: p.z, n: 1, cor: '#eaf6ff', vel: 0.6, vida: 0.4, tam: 0.12, grav: 0, espalha: 0.3, alfa: 0.6 }); } };
const MAT_VENTO = new THREE.MeshBasicMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.75, depthWrite: false });

export class Navegacao {
  constructor(j) { this.j = j; this.ar = 100; this.indo = []; this.terra = null; this.disse = {}; this.pula = null; this.parado = null; this.livreEm = 0; }
  get h() { return this.j.heroi; }
  get e() { return this.j.eu; }
  get cena() { return this.j.mundo.mar; }
  /** Quem esta em barco (no leme ou de carona) nao anda com as proprias pernas. */
  get abordo() { const e = this.e; return !!(e.barco || e.carona || this.pula); }
  /** Meio tamanho do alvo que o barco faz: as pancadas contam a partir do casco. */
  get raio() { const d = this.e.barco?.def; return d ? (d.comp + d.larg) * 0.5 : 0; }
  /** Aviso que nao se repete a cada toque. */
  _diz(k, t, cor = 'ruim', cada = 5) { if (this.disse[k] > this.j.t) return; this.disse[k] = this.j.t + cada; this.j.ui.aviso(t, cor); }
  tona(x, z) { return this.cena ? this.cena.alturaDa(x, z) : AGUA; }

  // ------------------------------------------------------------------ nadar
  /** Depois de andar: entrou no fundo ou saiu dele? Cuida do folego e da mare. */
  agua(dt) {
    const j = this.j, e = this.e, era = e.nada; if (dentroDeCasa(e.x) || e.x > 1000 || this.abordo || !e.vivo) { e.nada = false; if (!this.abordo) this.ar = 100; else this.ar = folegoNoMar(this.ar, dt, { nada: false }); return; }
    const f = profundidade(e.x, e.z), m = e.monta?.m;
    if (e.monta) { if (f > RASO_DE_PE + 0.05 && !m.nada && (!m.voa || noMar(e.x, e.z))) { j.desmontar(); this._diz('monta', m.voa ? `O vento do mar aberto é demais para ${m.nome}` : `${m.nome} não sabe nadar`, 'ruim', 8); } else { e.nada = false; this.ar = folegoNoMar(this.ar, dt, { nada: false }); return; } }
    e.nada = f > (era ? RASO_DE_PE - 0.15 : RASO_DE_PE) && !(e.dash?.salto);
    if (!e.nada) { this.ar = folegoNoMar(this.ar, dt, { nada: false }); if (f < 0.3 && j._q % 20 === 0 && !e.pulo) this.terra = { x: e.x, z: e.z }; if (era) this.respingo(e.x, e.z, 8, 0.7); return; }
    if (!era) { e.acao = null; e.guarda = false; e.emote = null; e.rola = null; som('mergulho'); this.respingo(e.x, e.z, 22, 1.2); if (j.coleta) j._paraColeta(); if (!this.disse.nado) { this.disse.nado = 1e9; j.ui.aviso(toque ? 'Nadando! O botão de rolar dá uma braçada forte' : `Nadando! ${etiqueta('esquivar') || 'Rolar'} dá uma braçada forte`, 'bom'); } }
    const anda = min(1, e.vel / 3), fria = gelada(e.x, e.z); this.ar = folegoNoMar(this.ar, dt, { anda, gelada: fria, resFrio: j.ficha.resFrio }); if (fria && j.ficha.resFrio < NADO.resFrio) this._diz('frio', 'Água gelada! O fôlego acaba depressa', 'ruim', 30);
    if (this.ar < 25) this._diz('ar', 'O fôlego está acabando: volte para o raso ou suba num barco', 'ruim', 14); if (this.ar <= 0) return this._mare();
    e.braca = (e.braca || 0) + dt * (1.1 + anda * 1.4); if (e.braca > 1.15) { e.braca = 0; if (anda > 0.2) som('braca'); this.respingo(e.x + sin(e.r) * 0.5, e.z + cos(e.r) * 0.5, anda > 0.2 ? 5 : 2, 0.45); if (anda > 0.2) this.cena?.rastro(e.x, e.z, 0.5, 0.5); }
  }
  /** O ar acabou: ninguem morre afogado, mas a mare cobra. */
  _mare() {
    const j = this.j, e = this.e, t = this.terra || { x: -366, z: 8 }; this.ar = 45; e.vida = max(1, e.vida - j.ficha.vidaMax * NADO.mare); e.nada = false; j.irPara(t.x, t.z); e.invul = j.t + 2.5; j.lentaAte = 0; som('onda'); som('dor'); this.respingo(t.x, t.z, 26, 1.2); j.ui.banner('Sem fôlego', 'A maré trouxe você de volta'); navigator.vibrate?.(60);
  }
  respingo(x, z, n = 10, forca = 1) { this.j.ef.jato({ x, y: this.tona(x, z) + 0.08, z, n, cor: '#e9f8ff', vel: 1.5 * forca, sobe: 2, vida: 0.65, tam: 0.13, grav: 8, brilho: false, espalha: 0.25 * forca }); }
  /** Velocidade de quem nada, ja contando a bracada forte. */
  get passada() { return NADO.vel * (this.e.forte > this.j.t ? 1.9 : 1); }
  _arranca() { const j = this.j, e = this.e; if (this.forteEm > j.t || this.ar < NADO.arranque) return true; this.forteEm = j.t + NADO.descansa; this.ar -= NADO.arranque; e.forte = j.t + NADO.forte; e.invul = j.t + 0.4; if (j._dir) e.r = atan2(j._dir.x, j._dir.z); som('mergulho'); this.respingo(e.x, e.z, 14, 0.9); return true; }

  // ------------------------------------------------------------------ subir e descer
  /** O barco que cabe aqui: o escolhido, ou o maior dos outros que couber. */
  _escolher(x, z, ate) { const b = this.h.barco, ordem = [b.usa, ...BARCOS.map((_, i) => BARCOS.length - i)].filter((n, i, l) => n <= b.tem && l.indexOf(n) === i); for (const n of ordem) { const vaga = vagaPara(x, z, BARCOS[n - 1], ate); if (vaga) return { def: BARCOS[n - 1], vaga }; } return null; }
  /** Agua navegavel a poucos passos de quem esta em terra. */
  _beira(e) { if (e.nada || noPier(e.x, e.z)) return true; for (const d of [1.5, 3, 5]) for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; if (profundidade(e.x + sin(a) * d, e.z + cos(a) * d) > 0.35) return true; } return false; }
  /** Botao de montaria perto da agua. Devolve true quando resolveu aqui. */
  montar() {
    const j = this.j, e = this.e; if (this.pula) return true; if (e.barco || e.carona) { this.descer(); return true; } if (e.monta || dentroDeCasa(e.x) || e.x > 1000 || j.social.duelo || !this._beira(e)) return false;
    if (!this.h.barco?.tem) { if (!e.nada && !noPier(e.x, e.z)) return false; this._diz('semBarco', PORTO_VAZIO); return true; } if (!e.vivo || j.emCena || j.palco.ativa || e.dash || e.rola || j.coleta) return true;
    if (j.ficha.gigante) { this._diz('giga', 'Gigante desse jeito, o barco afunda'); return true; } if (this.livreEm > j.t) { this._diz('conserto', `Seu barco está sendo consertado: ${Math.ceil(this.livreEm - j.t)} s`, 'ruim', 2); return true; } if (!e.nada && !noPier(e.x, e.z) && j.t - e.ultimoCombate < 3) { this._diz('briga', 'No meio da briga não dá para embarcar'); return true; }
    const p = this.parado; if (p && dist(p.n, e) < p.def.comp + 16) { this.parado = null; this._embarca(p.def, p.n, p.casco, p.vida); return true; } if (p) this._larga(p);
    const q = this._escolher(e.x, e.z, e.nada || noPier(e.x, e.z) ? 26 : 20); if (!q) { if (!e.nada && !noPier(e.x, e.z)) return false; this._diz('raso', 'Aqui não cabe nenhum barco seu'); return true; }
    const pedido = BARCOS[this.h.barco.usa - 1]; if (q.def !== pedido) this._diz('menor', `${pedido.nome} não cabe aqui. Veio ${q.def.nome.toLowerCase()} no lugar`, '', 20); this._embarca(q.def, { ...q.vaga, vel: 0, giro: 0 }); return true;
  }
  _embarca(def, n, casco = null, vida = 1) {
    const j = this.j, e = this.e, novo = !casco; casco ||= new Barco(def.id, this.h.barco.cores); if (novo) this.cena ? j.mundo.fora.add(casco.grupo) : j.cena.add(casco.grupo); delete n.livre; n.vel = 0; n.giro = 0; const f = fichaBarco(def, this.h.barco), vidaMax = Math.round(j.ficha.vidaMax * f.vida);
    e.acao = null; e.emote = null; e.guarda = false; e.salta = 0; e.pulo = 0; e.nada = false; const y0 = e.b.grupo.position.y; e.barco = { def, f, n, casco, vida: vidaMax * vida, vidaMax, prox: 0, sopro: 0, vento: 0, chega: novo ? 0 : 1, golpe: -99 }; som('embarca'); if (novo) this.respingo(n.x, n.z, 20, 1.6); this._assenta(e.barco, 0.016);
    const x0 = e.x, z0 = e.z; this.pula = { t: 0, dur: limitar(0.42 + hypot(n.x - x0, n.z - z0) * 0.03, 0.42, 1), x0, y0, z0, alto: 1.4, para: () => this._lugar(e.barco.casco, -1), fim: () => { som('tabua'); this.respingo(n.x, n.z, 8, 1); if (!this.disse.leme) { this.disse.leme = 1e9; j.ui.aviso(toque ? 'A alavanca vira o leme · atacar atira · rolar chama o vento' : `Ande para virar o leme · ataque para atirar · ${etiqueta('esquivar') || 'rolar'} chama o vento`, 'bom'); } } };
    j.ui.marcar(); j.mascotes.meu && (j.mascotes.meu.esc = 0.01);
  }
  /** Ponto em terra firme (ou pier) mais facil de alcancar a partir do barco. */
  _terra(n, ate, rumo = null) {
    let melhor = null; for (let d = 1; d <= ate; d += 1) { for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283, x = n.x + sin(a) * d, z = n.z + cos(a) * d, h = altura(x, z); if (h < AGUA - 0.5 || h > AGUA + 4 || abs(altura(x + 0.7, z) - h) > 1 || abs(altura(x, z + 0.7) - h) > 1) continue; const p = colidir({ x, z }, 0.35); if (hypot(p.x - x, p.z - z) > 0.25) continue; const k = d + (rumo === null ? 0 : abs(curta(a - rumo)) * 2.4); if (!melhor || k < melhor.k) melhor = { x, z, k, d }; } if (melhor && d > melhor.d + 3) break; } return melhor;
  }
  descer(sai = true) {
    const j = this.j, e = this.e; if (this.pula) return; const b = e.barco, o = e.carona && j.outros.get(e.carona.id), n = b?.n || { x: e.x, z: e.z, r: e.r }, comp = (b?.def || o?.casco?.d || BARCOS[0]).comp, y0 = e.b.grupo.position.y, x0 = e.b.grupo.position.x, z0 = e.b.grupo.position.z, t = sai && this._terra(n, 11 + comp * 1.4, j._dir ? atan2(j._dir.x, j._dir.z) : n.r);
    e.barco = null; e.carona = null; if (b) { b.n.vel = 0; this.parado = { ...b, vida: b.vida / b.vidaMax }; } this._solta(e.b); let p = t; if (!p) { const a = n.r + PI / 2, l = (b?.def || BARCOS[0]).larg + 1.3; p = { x: n.x + sin(a) * l, z: n.z + cos(a) * l }; if (sai) this._diz('longe', 'Longe demais da terra: você caiu na água', '', 12); }
    e.x = x0; e.z = z0; e.r = atan2(p.x - x0, p.z - z0); som('pulo'); this.pula = { t: 0, dur: limitar(0.4 + hypot(p.x - x0, p.z - z0) * 0.028, 0.4, 1.1), x0, y0, z0, alto: 1.5, anda: true, para: () => [p.x, max(altura(p.x, p.z), AGUA - (profundidade(p.x, p.z) > RASO_DE_PE ? 0 : 0.75)), p.z], fim: () => { e.x = p.x; e.z = p.z; e.vel = 0; if (profundidade(p.x, p.z) > 0.2) this.respingo(p.x, p.z, 14, 1); else j.ef.poeira(p.x, p.z, 5, 0.4); som('passo'); } }; j.ui.marcar();
  }
  /** Some com o barco sem pulo nem cena: portal, casa, duelo, morte, sair do jogo. */
  largar() { const e = this.e; this.pula = null; if (e.barco) { this._larga(e.barco); e.barco = null; } e.carona = null; e.nada = false; if (this.parado) { this._larga(this.parado); this.parado = null; } this._solta(e.b); this.j.ui?.marcar(); }
  parar() { const e = this.e; if (e) { e.barco?.casco.grupo.removeFromParent(); e.barco = e.carona = null; } this.parado?.casco.grupo.removeFromParent(); this.parado = null; this.pula = null; for (const q of this.indo) q.casco.grupo.removeFromParent(); this.indo = []; }
  _larga(b) { this.indo.push({ casco: b.casco, n: b.n, t: 0, morto: false, v: 2 }); }
  _solta(b) { b.grupo.rotation.set(0, b.grupo.rotation.y, 0); }
  _afunda() {
    const j = this.j, e = this.e, b = e.barco; this.livreEm = j.t + 25; this.indo.push({ casco: b.casco, n: b.n, t: 0, morto: true, v: 0 }); som('quebra'); som('mergulho'); j.ef.explosao(b.n.x, AGUA + 1, b.n.z, 3, '#ffb45a'); j.ef.jato({ x: b.n.x, y: AGUA + 1, z: b.n.z, n: 34, cor: '#a06a3a', vel: 5, sobe: 1.8, vida: 1.2, tam: 0.22, grav: 9, brilho: false, espalha: b.def.larg }); j.ef.tremer(0.7);
    this.descer(false); this.parado = null; e.invul = j.t + 2.6; j.ui.banner(`${nomeDoBarco(this.h)} afundou`, 'Nade para longe! Em 25 segundos ele volta consertado');
  }

  // ------------------------------------------------------------------ no barco
  /** Roda no lugar do passo normal. Devolve true quando o mar manda na posicao do heroi. */
  passo(dt, vx, vz) {
    const j = this.j, e = this.e; if (!e.vivo && this.abordo) { this.largar(); return false; }
    if (this.pula) { const p = this.pula, k = min(1, (p.t += dt / p.dur)); if (e.barco) this._veleja(dt, 0, 0); if (!e.barco && !e.carona) { const [x, , z] = p.para(); e.x = p.x0 + (x - p.x0) * k; e.z = p.z0 + (z - p.z0) * k; } if (k >= 1) { this.pula = null; p.fim(); } return true; }
    if (e.barco) { this._veleja(dt, vx, vz); return true; } if (!e.carona) return false;
    const o = j.outros.get(e.carona.id); if (!o?.vivo || !o.casco || !o.vivo || dist(o, e) > 60) { this.descer(); return true; } e.x = o.x; e.z = o.z; e.vel = o.vel; if (!e.acao) { if (hypot(vx, vz) > 0.15) e.carona.a = curta(atan2(vx, vz) - o.r); e.r = o.r + e.carona.a; } else e.carona.a = curta(e.r - o.r); return true;
  }
  _veleja(dt, vx, vz) {
    const j = this.j, e = this.e, b = e.barco, n = b.n, d = b.def; b.vento += ((b.sopro > j.t ? 1 : 0) - b.vento) * min(1, dt * 3); const f = b.vento > 0.02 ? { ...b.f, vel: b.f.vel * (1 + b.vento * 0.5) } : b.f; b.chega = min(1, b.chega + dt / 0.7);
    if (navegar(n, d, f, vx, vz, dt) && !(b.bateu > j.t)) { b.bateu = j.t + 1.1; som('tabua'); j.ef.tremer(0.18); b.casco.recuo[1] += 1.4; this.respingo(n.x + sin(n.r) * d.comp, n.z + cos(n.r) * d.comp, 12, 1.2); }
    for (const i of j.inimigos.values()) { if (i.morto || !i.d.agua) continue; const m = dist(i, n), r = i.raio + d.larg + (d.comp - d.larg) * abs(cos(curta(atan2(i.x - n.x, i.z - n.z) - n.r))); if (m >= r || m < 0.01) continue; const forte = n.vel; // abalroar: proa pesada machuca e trava os dois
      const k = (r - m) * 0.5, x = n.x + ((n.x - i.x) / m) * k, z = n.z + ((n.z - i.z) / m) * k; if (profundidade(x, z) > d.calado) { n.x = x; n.z = z; } n.vel *= Math.exp(-dt * 5); if (forte > d.vel * 0.55 && !(b.abalroa > j.t) && abs(curta(atan2(i.x - n.x, i.z - n.z) - n.r)) < 0.9) { b.abalroa = j.t + 1.6; n.vel *= 0.35; som('impacto'); som('tabua'); j.ef.tremer(0.4); this.respingo(i.x, i.z, 20, 1.6); j.ferir(i, b.f.dano * 1.6, { pesado: true, efeito: { empurra: 2.5 } }); } }
    e.x = n.x; e.z = n.z; e.r = n.r; e.vel = abs(n.vel); if (j.t - b.golpe > 7 && b.vida < b.vidaMax) b.vida = min(b.vidaMax, b.vida + b.vidaMax * 0.045 * dt);
    const k = min(1, e.vel / d.vel); b.esteira = (b.esteira || 0) + e.vel * dt; b.andou = (b.andou || 0) + e.vel * dt; if (b.andou >= 10) { const m = Math.floor(b.andou); b.andou -= m; j.aventura.evento('velejar', d.id, m); } if (b.esteira > 1.5 && k > 0.1) { b.esteira = 0; this.cena?.rastro(n.x - sin(n.r) * d.comp * 0.7, n.z - cos(n.r) * d.comp * 0.7, 0.6 + d.larg, 0.35 + k * 0.65); if (k > 0.35) for (const l of [-1, 1]) { const [x, , z] = noBarco(n, [l * d.larg * 0.55, 0, d.comp * 0.86]); j.ef.jato({ x, y: this.tona(x, z) + 0.12, z, n: d.comp > 4 ? 4 : 2, cor: '#f2fbff', vel: 0.8, sobe: 1.6, vida: 0.6, tam: 0.12 + d.larg * 0.05, grav: 6, brilho: false, dx: cos(n.r) * l * (1.2 + k), dz: -sin(n.r) * l * (1.2 + k), espalha: 0.15 }); } }
    if (d.id === 'canoa' && k > 0.15 && b.casco.lado && b.casco.lado !== b.remou) { b.remou = b.casco.lado; som('braca'); }
  }
  /** Poe um casco na agua, com a onda de agora. */
  _assenta(b, dt, tiro = 0) {
    const n = b.n, c = b.casco, g = c.grupo, k = 1 - (b.chega ?? 1), q = k * k * 7; g.position.set(n.x - sin(n.r) * q, AGUA, n.z - cos(n.r) * q); g.rotation.y = n.r; g.scale.setScalar(1 - k * k * 0.6); c.animar(dt, { vel: abs(n.vel) + k * 5, giro: n.giro, tiro, onda: this.cena?.balanco(n.x, n.z, n.r, b.def.comp) }); g.updateMatrixWorld();
  }
  /** Lugar i do casco (-1 = piloto) no mundo. */
  _lugar(casco, i) { casco.lugar(i, v1); casco.grupo.updateMatrix(); v1.applyMatrix4(casco.grupo.matrix); return [v1.x, v1.y, v1.z]; }
  _senta(b, casco, i, giro) { const [x, y, z] = this._lugar(casco, i); b.grupo.position.set(x, y, z); casco.corpo.getWorldQuaternion(q1); b.grupo.quaternion.copy(q1).multiply(q2.setFromAxisAngle(EIXO, giro)); }
  _pose(casco, i, n, acao) { const d = casco.d; return i < 0 ? { modo: d.id === 'canoa' ? 'rema' : d.senta ? 'senta' : 'leme', p: casco.passada, lado: casco.lado, giro: n.giro } : { modo: d.senta && !acao ? 'senta' : 'pe' }; }
  /** Depois de por o heroi no lugar: ajusta para a agua ou para o convés. Devolve o que o boneco precisa saber, ou null. */
  corpo(dt) {
    const j = this.j, e = this.e, b = e.b, g = b.grupo; if (e.barco) { this._assenta(e.barco, dt, e.barco.tiro || 0); e.barco.tiro = 0; }
    if (this.pula) { const p = this.pula, k = min(1, p.t), s = k * k * (3 - 2 * k), [x, y, z] = p.para(); g.position.set(p.x0 + (x - p.x0) * s, p.y0 + (y - p.y0) * s + sin(k * PI) * p.alto, p.z0 + (z - p.z0) * s); g.rotation.set(0, atan2(x - p.x0, z - p.z0), 0); e.y = g.position.y; return { vel: 0, noAr: true, sobe: k < 0.5 ? 3 : -3 }; }
    if (e.barco) { const c = e.barco; this._senta(b, c.casco, -1, 0); e.y = AGUA; return { vel: 0, noAr: false, rampa: null, barco: this._pose(c.casco, -1, c.n) }; }
    if (e.carona) { const o = j.outros.get(e.carona.id); if (!o?.casco) return null; this._senta(b, o.casco, e.carona.i, e.carona.a); e.y = AGUA; return { vel: 0, noAr: false, rampa: null, barco: this._pose(o.casco, e.carona.i, null, e.acao) }; }
    if (!e.nada) return null; const y = this.tona(e.x, e.z); e.y = y; g.position.y = y + (e.pulo || 0); return { vel: 0, rampa: null, noAr: false, bloqueia: false, guarda: false, nada: { k: min(1, e.vel / 2.6), forte: e.forte > j.t } };
  }
  /** O carona e desenhado antes do barco do amigo andar: acerta de novo no fim do quadro. */
  assentar() { const e = this.e; if (!e.carona || this.pula) return; const o = this.j.outros.get(e.carona.id); if (o?.casco) this._senta(e.b, o.casco, e.carona.i, e.carona.a); }

  // ------------------------------------------------------------------ botoes
  /** Acao pedida por tecla, botao ou macro. Devolve true quando nao e para seguir adiante. */
  botao(n) {
    const j = this.j, e = this.e; if (!this.abordo && !e.nada) return false; if (this.pula) return true; if (/^(pocao|alvo|centrar|interagir|montar|atacar|esquivar|pular)/.test(n)) return false;
    if (e.nada) { this._diz('nadaluta', 'Nadando não dá para lutar. Volte para o raso ou suba num barco'); return true; }
    if (/^(magia|repetir)/.test(n)) return false; const id = /^hab/.test(n) && j.barra()[+n[3]], h = n === 'forte' ? j.ficha.arma.forte : HABILIDADES[id]; if (!h) return false;
    if (!(PRONTO.has(h.tipo) || (h.tipo === 'area' && h.alcance) || (h.tipo === 'chuva' && !h.segue)) || h.costas) { this._diz('convés', `${h.nome} precisa de chão firme. Do barco, use o que alcança longe`); return true; } return false;
  }
  /** Ataque comum. null = segue o golpe normal da arma. */
  atacar() {
    const j = this.j, e = this.e; if (this.pula) return true; if (e.nada) { this._diz('nadaluta', 'Nadando não dá para lutar. Volte para o raso ou suba num barco'); return true; }
    if (e.carona) { if (j.ficha.arma.projetil) return null; if (e.acao && e.acao.t < 0.8) return false; const dir = j._dirMouse() ?? e.r, al = j._melhorAlvo(17, dir); if (al) j.alvo = al; e.r = al ? atan2(al.x - e.x, al.z - e.z) : dir; j._agir('arremesso', 0.75, () => { const p = this.boca(), a = al && !al.morto ? atan2(al.x - p.x, al.z - p.z) : e.r; j._lancar({ visual: 'lanca', vel: 26, alcance: 18, tam: 1 }, 0.95, a, al, 'eu', p, {}); som('flecha'); }, { basico: true }); return true; }
    const b = e.barco; if (!b) return null; if (b.prox > j.t) return false; const n = b.n, d = b.def, dir = j._dirMouse(), al = j._melhorAlvo(b.f.alcance + 2, dir ?? n.r); if (al) { if (j.alvo && j.alvo !== al) j.alvo.fixo = false; j.alvo = al; } b.prox = j.t + b.f.cad; b.cad = b.f.cad; const canoa = d.tiro === 'lanca';
    const lado = canoa ? 0 : al ? bordoDe(n, al) : dir === null || dir === undefined ? (b.ultimo = -(b.ultimo || -1)) : sin(dir - n.r) >= 0 ? 1 : -1;
    d.bocas.forEach((q, k) => j.apos(k * 0.09, () => {
      if (e.barco !== b) return; const [x, , z] = noBarco(n, [q[0] * (lado || 1), 0, q[2]]), p = { x, y: AGUA + q[1], z }; let a = canoa ? dir ?? n.r : n.r + (lado * PI) / 2; if (al && !al.morto) { const t = dist(al, p) / 24, ax = al.x + sin(al.r) * (al.vel || 0) * t * 0.8, az = al.z + cos(al.r) * (al.vel || 0) * t * 0.8, m = atan2(ax - x, az - z); a = canoa ? m : a + limitar(curta(m - a), -1.2, 1.2); if (!canoa && abs(curta(m - (n.r + (lado * PI) / 2))) > 1.35) this._diz('bordo', 'Os canhões ficam dos lados: vire o barco para acertar', '', 12); }
      j._lancar({ visual: d.tiro, vel: 25, alcance: b.f.alcance + 2, tam: d.tiro === 'bala' ? 1 + d.larg * 0.12 : 1, larga: d.tiro === 'bala' ? 0.8 : 0.6, explode: d.tiro === 'bala' ? 1.9 : 0 }, b.f.dano, a + (k - (d.bocas.length - 1) / 2) * 0.02, al, 'eu', p); if (canoa) { b.casco.recuo[1] -= 1; som('flecha'); return; }
      b.tiro = lado; som(d.tiro === 'bala' ? 'canhao' : 'flecha'); if (d.tiro !== 'bala') return; j.ef.jato({ x, y: p.y, z, n: 9, cor: '#e6e6ea', vel: 1.4, vida: 1, tam: 0.42, grav: -0.8, brilho: false, dx: sin(a) * 4, dz: cos(a) * 4, cresce: 1, alfa: 0.55 }); j.ef.jato({ x, y: p.y, z, n: 6, cor: '#ffc46a', vel: 1, vida: 0.16, tam: 0.5, grav: 0, dx: sin(a) * 6, dz: cos(a) * 6 }); if (k === 0) j.ef.tremer(0.12);
    })); e.ultimoCombate = max(e.ultimoCombate, al ? j.t : -99); return true;
  }
  /** Rolar: no barco chama o vento, nadando da uma bracada forte. Devolve true se cuidou disso. */
  esquivar() {
    const j = this.j, e = this.e; if (this.pula) return true; if (e.nada) return this._arranca(); if (e.carona) return true; const b = e.barco; if (!b) return false; if (b.ventoEm > j.t) { this._diz('vento', `O vento volta em ${Math.ceil(b.ventoEm - j.t)} s`, '', 1.5); return true; }
    b.ventoEm = j.t + 9; b.sopro = j.t + 2.4; som('vela'); const n = b.n; for (let k = 0; k < 14; k++) { const [x, , z] = noBarco(n, [(random() - 0.5) * b.def.larg * 4, 0, -b.def.comp * (0.6 + random())]); j.ef.jato({ x, y: AGUA + 0.6 + random() * b.def.comp, z, n: 1, cor: '#f4fbff', vel: 0.3, vida: 0.7, tam: 0.16, grav: 0, dx: sin(n.r) * 13, dz: cos(n.r) * 13, alfa: 0.7 }); } return true;
  }
  /** Pular: nadando, sai da agua feito golfinho. No barco ninguem pula. */
  pular() { const e = this.e, j = this.j; if (this.abordo) return true; if (!e.nada) return false; if (e.salta || this.ar < 5) return true; this.ar -= 4; e.salta = 0.001; e.molas = 0.62; som('mergulho'); this.respingo(e.x, e.z, 12, 0.8); j.rede.enviar('salto', 1); return true; }
  boca() { const e = this.e, g = e.b.grupo.position; return e.barco || e.carona ? { x: g.x + sin(e.r) * 0.6, y: g.y + 1.05, z: g.z + cos(e.r) * 0.6 } : null; }
  /** Golpe em quem esta no barco: o casco segura. Devolve null para quem esta fora dele. */
  apanhar(bruto, nivel, efeito, x, z) {
    const j = this.j, e = this.e; if (this.pula) return false; if (e.carona) return false; const b = e.barco; if (!b) return null; const d = danoRecebido(bruto, nivel, j.ficha, this.h.nivel); b.golpe = e.ultimoCombate = j.t; if (d <= 0) return true; b.vida -= d; const lado = sin(atan2(x - b.n.x, z - b.n.z) - b.n.r) >= 0 ? 1 : -1; b.casco.recuo[1] -= lado * 2.4; j.ui.numero(b.n.x, AGUA + 2.2, b.n.z, Math.round(d), 'sofrido'); som('tabua'); som('impacto', 12);
    const [px, , pz] = noBarco(b.n, [lado * b.def.larg, 0, (random() - 0.5) * b.def.comp]); j.ef.jato({ x: px, y: AGUA + 0.9, z: pz, n: 12, cor: '#b98048', vel: 3, sobe: 1.6, vida: 0.8, tam: 0.14, grav: 10, brilho: false }); j.ef.tremer(limitar((d / b.vidaMax) * 2.5, 0.12, 0.6)); navigator.vibrate?.(30); if (b.vida < b.vidaMax * 0.3) this._diz('casco', 'O casco está quase cedendo! Fuja ou chegue à terra', 'ruim', 12); if (b.vida <= 0) this._afunda(); return true;
  }
  /** Um tiro em (x, z) pega no casco? */
  acerta(x, z) { const b = this.e.barco, n = b?.n; if (!n) return false; const dx = x - n.x, dz = z - n.z, s = sin(n.r), c = cos(n.r), f = dx * s + dz * c, l = dx * c - dz * s; return (f / (b.def.comp + 0.4)) ** 2 + (l / (b.def.larg + 0.5)) ** 2 < 1; }
  /** O que o anfitriao precisa saber para mirar em mim. */
  alvo() { const e = this.e, b = e.barco; return b ? { raio: +this.raio.toFixed(1), vx: sin(b.n.r) * b.n.vel, vz: cos(b.n.r) * b.n.vel, naAgua: true } : { raio: 0, vx: 0, vz: 0, naAgua: !!e.nada, ...(e.carona ? { cena: true } : {}) }; }
  get flags() { const e = this.e; return (e.nada ? 256 : 0) | (e.barco || e.carona ? 512 : 0) | (e.carona ? 16 : 0); }
  /** Vai junto na mensagem de posicao: [qual casco, giro, casco em %] de quem pilota, ou [id do piloto, lugar] de quem vai de carona. */
  paraRede() { const e = this.e; return e.barco ? [BARCOS.indexOf(e.barco.def) + 1, +e.barco.n.giro.toFixed(2), Math.round((e.barco.vida / e.barco.vidaMax) * 100)] : e.carona ? [e.carona.id, e.carona.i, +e.carona.a.toFixed(2)] : 0; }

  // ------------------------------------------------------------------ os outros
  /** Mensagem de posicao de outro jogador: tudo conferido. */
  receber(o, v) {
    o.nav = null; if (!Array.isArray(v) || !(o.flags & 512)) return; if (typeof v[0] === 'string') { const i = v[1] | 0; if (i >= 0 && i < 6) o.nav = { id: v[0], i, a: Number.isFinite(+v[2]) ? +v[2] : 0 }; return; }
    const d = BARCOS[(v[0] | 0) - 1]; if (d) o.nav = { d, giro: limitar(+v[1] || 0, -4, 4), casco: limitar(+v[2] || 0, 0, 100) };
  }
  alvoDe(o) { const d = o.nav?.d; return d ? { raio: +((d.comp + d.larg) * 0.5).toFixed(1), vx: sin(o.tr) * o.vel, vz: cos(o.tr) * o.vel, naAgua: true } : { raio: 0, vx: 0, vz: 0, naAgua: !!(o.flags & 256) }; }
  /** Pilotos primeiro: o carona senta em barco que ja andou. */
  ordem() { return [...this.j.outros.values()].sort((a, b) => (b.nav?.d ? 1 : 0) - (a.nav?.d ? 1 : 0)); }
  /** Barco, carona e nado de outro jogador. Devolve o que o boneco precisa saber, ou null. */
  outro(o, dt, mesma) {
    const j = this.j, d = o.nav?.d, b = o.b; if (o.casco && (!d || o.casco.d !== d)) { this._larga({ casco: o.casco, n: o.cn }); o.casco = null; this._solta(b); }
    if (d && !o.casco) { o.casco = new Barco(d.id, o.info?.barco?.cores || [0, 0, 0]); j.mundo.fora.add(o.casco.grupo); o.cn = { x: o.x, z: o.z, r: o.r, vel: 0, giro: 0 }; this.respingo(o.x, o.z, 16, 1.4); som('embarca', dist(o, j.eu)); }
    if (o.casco) { o.casco.grupo.visible = mesma; Object.assign(o.cn, { x: o.x, z: o.z, r: o.r, vel: o.vel, giro: o.nav.giro }); if (!mesma) return null; this._assenta({ casco: o.casco, n: o.cn, def: d }, dt, o.bordo || 0); o.bordo = 0; o.est = (o.est || 0) + o.vel * dt; if (o.est > 1.6 && o.vel > 1) { o.est = 0; this.cena?.rastro(o.x - sin(o.r) * d.comp * 0.7, o.z - cos(o.r) * d.comp * 0.7, 0.6 + d.larg, 0.7); } this._senta(b, o.casco, -1, 0); return { vel: 0, noAr: false, rampa: null, barco: this._pose(o.casco, -1, o.cn) }; }
    if (o.nav?.id) { const dono = o.nav.id === j.eu.id ? j.eu.barco : j.outros.get(o.nav.id), casco = dono?.casco; if (!casco) return null; this._senta(b, casco, o.nav.i, o.nav.a); return { vel: 0, noAr: false, rampa: null, barco: this._pose(casco, o.nav.i, null, o.acao) }; }
    if (!(o.flags & 256)) { if (o.nadou) { o.nadou = false; this._solta(b); } return null; } if (!o.nadou) { o.nadou = true; this.respingo(o.x, o.z, 16, 1.1); } const y = this.tona(o.x, o.z); o.y = y; b.grupo.position.y = y + (o.pulo || 0); return { vel: 0, noAr: false, rampa: null, bloqueia: false, guarda: false, nada: { k: min(1, o.vel / 2.6), forte: o.vel > 5 } };
  }
  tirar(o) { o.casco?.grupo.removeFromParent(); o.casco = null; }
  /** Lugar do mascote de `o` a bordo: os ultimos bancos vagos, a comecar pelo bicho de quem esta no leme. null = ninguem embarcado; false = barco cheio. */
  bicho(o) {
    const j = this.j, e = this.e, leme = o === e ? (e.barco ? e : e.carona && j.outros.get(e.carona.id)) : o.nav?.d ? o : o.nav?.id ? (o.nav.id === e.id ? e : j.outros.get(o.nav.id)) : null, casco = leme && (leme === e ? e.barco?.casco : leme.casco); if (!casco) return null;
    const gente = [e, ...j.outros.values()].map((q) => [q, q === e ? e.carona : q.nav?.id ? q.nav : null]).filter(([, c]) => c?.id === leme.id).sort((a, b) => a[1].i - b[1].i), vagos = []; for (let i = casco.d.lugares.length - 1; i >= 0; i--) if (!gente.some(([, c]) => c.i === i)) vagos.push(i);
    const k = [leme, ...gente.map(([q]) => q)].filter((q) => (q === e ? j.mascotes.meu : q.pet)).indexOf(o); if (k < 0 || k >= vagos.length) return false; const [x, y, z] = this._lugar(casco, vagos[k]); return { x, y, z, r: casco.grupo.rotation.y, casco, aperto: casco.d.id === 'canoa' };
  }
  /** Primeiro lugar vago no barco de `o`. */
  _vago(o) { const n = o.casco?.d.lugares.length || 0; for (let i = 0; i < n; i++) if (![...this.j.outros.values()].some((q) => q.nav?.id === o.id && q.nav.i === i)) return i; return -1; }
  subir(o) {
    const j = this.j, e = this.e, i = this._vago(o); if (i < 0 || this.pula || e.barco) return; j.desmontar(true); const g = e.b.grupo.position, x0 = g.x, y0 = g.y, z0 = g.z; e.nada = false; e.acao = e.rola = null; e.guarda = false; e.emote = null; e.salta = e.pulo = 0; e.carona = { id: o.id, i, a: 0 }; som('pulo'); this.pula = { t: 0, dur: 0.55, x0, y0, z0, alto: 1.4, para: () => (o.casco ? this._lugar(o.casco, e.carona?.i || 0) : [x0, y0, z0]), fim: () => som('tabua') }; j.ui.marcar();
  }
  /** Dois subiram no mesmo lugar: quem tem o numero maior muda de banco. */
  _bancos() { const e = this.e, c = e.carona; if (!c) return; for (const q of this.j.outros.values()) if (q.nav?.id === c.id && q.nav.i === c.i && String(q.id) < String(e.id)) { const o = this.j.outros.get(c.id), i = o ? this._vago(o) : -1; if (i >= 0) c.i = i; else this.descer(); return; } }

  // ------------------------------------------------------------------ em volta
  /** O que da para fazer aqui perto (mesma lista do resto do jogo). Devolve true se estou a bordo: dali nao se mexe em mais nada. */
  perto(por) {
    const j = this.j, e = this.e; if (this.pula) return true; if (this.abordo) { const b = e.barco, d = b?.def || j.outros.get(e.carona?.id)?.casco?.d; if (d && abs(b ? b.n.vel : e.vel) < d.vel * 0.55) { const t = this._terra(e, d.comp + 9); if (t) por({ x: e.x, z: e.z }, 1, 'Desembarcar', () => this.descer(), 3); } j.aventura.chefePerto(por); return true; }
    let amigo = false; for (const o of j.outros.values()) if (o.casco && this._vago(o) >= 0 && dist(o, e) < o.casco.d.comp + 4) { amigo = true; por(o, o.casco.d.comp + 4, `Subir no barco de ${o.info?.nome || 'um amigo'}`, () => this.subir(o), o.casco.d.comp); }
    if ((e.nada || noPier(e.x, e.z)) && this.h.barco?.tem && !(this.livreEm > j.t)) por({ x: e.x, z: e.z }, 1, `Chamar ${nomeDoBarco(this.h)}`, () => this.montar(), amigo ? -20 : noPier(e.x, e.z) ? -2 : 0); return false;
  }
  /** Texto do botao de montaria (null: vale o de sempre). */
  rotulo() { const e = this.e; if (this.abordo) return 'Descer'; return this.h.barco?.tem && !e.monta && !dentroDeCasa(e.x) && this.perto5 ? 'Barco' : null; }
  /** Barra embaixo da tela: folego de quem nada, casco de quem pilota. [icone, 0 a 100, apertado] */
  barra() { const e = this.e, b = e.barco; if (b) return ['Ship', (b.vida / b.vidaMax) * 100, b.vida < b.vidaMax * 0.3]; if (e.nada || this.ar < 99) return ['Waves', this.ar, this.ar < 25]; return null; }
  /** Quanto falta para o proximo tiro: [segundos, total]. */
  recarga() { const b = this.e.barco; return b ? [max(0, b.prox - this.j.t), b.cad || 1] : null; }
  /** Meio do barco em que estou, para a camera e para quanto ela se afasta. */
  camera() { const e = this.e, d = e.barco?.def || this.j.outros.get(e.carona?.id)?.casco?.d; return d ? { longe: d.comp * 1.25, alto: d.camera * 0.62 } : null; }
  quadro(dt) {
    const j = this.j, e = this.e; this.indo = this.indo.filter((q) => { q.t += dt; q.v = min(9, q.v + dt * 3); if (!q.morto) { q.n.x += sin(q.n.r) * q.v * dt; q.n.z += cos(q.n.r) * q.v * dt; } const g = q.casco.grupo, c = q.casco.d.comp; g.position.set(q.n.x, AGUA, q.n.z); q.casco.animar(dt, { vel: q.morto ? 0 : q.v, giro: 0, morto: q.morto, onda: this.cena?.balanco(q.n.x, q.n.z, q.n.r, c) }); const some = q.morto ? 0 : max(0, q.t - 2.2) / 0.9; g.scale.setScalar(max(0.001, 1 - some)); if (q.t < (q.morto ? 3.4 : 3.1)) return true; g.removeFromParent(); return false; });
    const p = this.parado; if (p) { this._assenta({ ...p, chega: 1 }, dt); if (dist(p.n, e) > 110) { this._larga(p); this.parado = null; } }
    if (j._q % 15 === 0) { const era = this.perto5; this.perto5 = this.abordo || (!!this.h.barco?.tem && !dentroDeCasa(e.x) && e.x < 1000 && this._beira(e)); if (era !== this.perto5) j.ui.marcar(); this._bancos(); } if (j._q % 8 === 0) this._catar(); this._ambiente(dt);
  }
  /** Carga e garrafas boiando: passou por cima, e seu. */
  _catar() {
    const j = this.j, e = this.e; if (!e.vivo || (!e.barco && !e.nada && !noMar(e.x, e.z))) return; const cena = this.cena; if (!cena) return; cena.pegos ||= new Map(); const alc = e.barco ? e.barco.def.larg + e.barco.def.comp * 0.55 + 1 : 1.9, agora = Date.now();
    for (const c of BOIANDO) { if (abs(c.x - e.x) > alc || abs(c.z - e.z) > alc || dist(c, e) > alc) continue; const id = `c${c.id}`; if ((cena.pegos.get(id) || 0) > agora) continue; cena.pegos.set(id, agora + CARGA_VOLTA); const r = cargaBoiando(this.h.nivel), s = { x: e.x + (c.x - e.x) * 0.4, z: e.z + (c.z - e.z) * 0.4 }; j._soltar({ tipo: 'ouro', n: r.ouro }, s.x, s.z); for (const [m, n] of r.mats) j._soltar({ tipo: 'mat', id: m, n }, s.x, s.z); if (r.item) j._soltar({ tipo: 'item', item: criarItem({ nivel: this.h.nivel, raridade: sortearRaridade(this.h.nivel, j.ficha.sorte || 0) }) }, s.x, s.z); som('tabua'); this.respingo(c.x, c.z, 12, 0.9); }
    const ach = this.h.hist.achados; for (const g of GARRAFAS) { if (dist(g, e) > alc + 0.4 || ach.includes(`g_${g.id}`)) continue; cena.pegos.set(`g${g.id}`, Infinity); ach.push(`g_${g.id}`); som('missao'); this.respingo(g.x, g.z, 10, 0.8); j.aventura.garrafa(g); }
  }
  /** Garrafas que ja foram lidas nao voltam a boiar. */
  lembrar() { const c = this.cena; if (!c) return; c.pegos ||= new Map(); for (const g of GARRAFAS) if (this.h.hist.achados.includes(`g_${g.id}`)) c.pegos.set(`g${g.id}`, Infinity); else c.pegos.delete(`g${g.id}`); }
  _ambiente(dt) { const j = this.j, e = this.e; if (dentroDeCasa(e.x) || !noMar(e.x, e.z)) return; if ((this.marulho = (this.marulho ?? 2) - dt) < 0) { this.marulho = 3.4 + random() * 4; som('onda'); } if ((this.ave = (this.ave ?? 9) - dt) < 0) { this.ave = 14 + random() * 22; if (piso(e.x, e.z) <= AGUA + 6 && !j.chefe) som('gaivota'); } }
}
export { barcoDaRede };
