// Mascotes em cena: os bichos encantados soltos no mapa, os tres passos para domar (chegar, carinho e rodeio) e o companheiro que anda, luta e cresce com a pessoa.
// Cada um ve os seus bichos soltos; so o companheiro aparece para os amigos. Os numeros ficam em mascotes.js.
import * as THREE from 'three';
import { som } from './audio.js';
import { Cavalgada, criarMontaria } from './cavalgar.js';
import { etiqueta, teclasDe, toque } from './controles.js';
import { Criatura } from './criaturas.js';
import { MATERIAIS } from './dados.js';
import { noFundo } from './historia/lugares.js';
import { noAlem } from './zonas.js';
import { icone } from './icones.js';
import { ACERTO, AMIZADE, ARRANCADA, CARINHO, CRESCE, COMIDA, Carinho, MASCOTES, REDEAS, Rodeio, VIGIA, Vigia, adotar, forcaDe, mascote, mascoteEmUso, nivelDoMascote, nomeDoMascote, redeasDe, somarAmizade, tamanhoDe, temMascote } from './mascotes.js';
import { ativas, etapaDe } from './missoes.js';
import { ganharMontaria, montaria, temMontaria } from './montarias.js';
import { config, salvarConfig } from './save.js';
import { AGUA, altura, dentroDeCasa, mover } from './terreno.js';

const { sin, cos, atan2, hypot, min, max, PI, random, abs } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
const gira = (de, para, k) => { const d = atan2(sin(para - de), cos(para - de)); return de + d * min(1, k); };
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const chaoEm = (x, z) => (dentroDeCasa(x) ? 0 : max(altura(x, z), AGUA - 0.3));
/** No ceu, fora das ilhas, nao ha chao nenhum. */
const noVazio = (x, z) => noAlem(x) && altura(x, z) < AGUA - 1;
const CORACAO = 'M100 141C66 117 56 99 63 82c6-14 25-17 37 0 12-17 31-14 37 0 7 17-3 35-37 59Z', ESTADO = { come: ['Comendo: pode chegar', '#8fe08a'], desconfia: ['Desconfiou…', '#ffd24a'], olha: ['OLHANDO: PARADO!', '#ff6a5a'] };

/** O bicho que anda atras do dono. Vale para o seu e para o dos amigos. */
class Companheiro {
  constructor(j, m, n, dono) { this.j = j; this.m = m; this.n = n; this.c = new Criatura(m.rig, m.cores); this.t = random() * 5; this.vel = 0; this.esc = 0.01; this.feliz = 0; j.cena.add(this.c.grupo); this._chega(dono); }
  get id() { return this.m.id; }
  get alto() { return (this.y || 0) + (this.m.flutua || 0) + 1.05 * this.esc; }
  /** Lugar dele: do lado e um pouco atras, mais longe quanto maior o bicho. Na conversa ele fica ao lado de quem fala, para nao tapar a camera. */
  _posto(o) { const l = 1 + tamanhoDe(this.m, this.n) * 0.55, q = this.cena; if (q) { const a = atan2(o.x - q.x, o.z - q.z), r = a - this.j.palco.giro * 1.75; return { x: q.x + sin(r) * (l + 0.1), z: q.z + cos(r) * (l + 0.1), r: a }; } const r = o.r + 1.8; return { x: o.x + sin(r) * l, z: o.z + cos(r) * l }; }
  _chega(o) { const p = this._posto(o); this.x = p.x; this.z = p.z; this.r = p.r ?? o.r; if (this.cena && !dentroDeCasa(p.x)) mover(this, p.x, p.z, 0.28); if (noVazio(this.x, this.z)) { this.x = o.x; this.z = o.z; } this.y = noVazio(this.x, this.z) ? this.y || 0 : chaoEm(this.x, this.z); this.bote = null; }
  /** No barco: sentado num banco, balancando junto. */
  _navega(dt, a) {
    const g = this.c.grupo, m = this.m, k = min(1, dt * 9), longe = hypot(a.x - this.x, a.z - this.z) > 9; this.t += dt; this.feliz = max(0, this.feliz - dt); g.visible = true; this.x = longe ? a.x : this.x + (a.x - this.x) * max(k, 0.35); this.z = longe ? a.z : this.z + (a.z - this.z) * max(k, 0.35); this.y += (a.y - this.y) * max(k, 0.35); this.r = gira(this.r, a.r, dt * 6); this.vel = 0; this.anda = 0; this.solta = null;
    let acao = null; if (this.bote) { const b = this.bote; b.t += dt / b.dur; acao = { t: min(1, b.t) * 0.52 }; if (b.t >= 1) { this.bote = null; b.fim?.(); } } this.esc += (min(tamanhoDe(m, this.n), a.aperto ? 0.62 : 0.9) - this.esc) * (1 - Math.exp(-dt * 5));
    g.position.set(this.x, this.y + (m.flutua ? m.flutua * 0.45 + sin(this.t * 2.1) * 0.06 : 0) + (this.feliz > 0 ? abs(sin(this.t * 9)) * 0.16 : 0), this.z); g.rotation.set(0, this.r, 0); g.scale.setScalar(this.esc); this.c.animar(dt, { vel: 0, voa: m.id === 'arara' && !!m.flutua, acao, feliz: this.feliz > 0 });
  }
  quadro(dt, o, visivel, voando = false) {
    const bordo = visivel ? this.j.mar.bicho(o) : null; if (bordo === false) visivel = false; else if (bordo) return this._navega(dt, bordo); if (visivel && noVazio(o.x, o.z)) visivel = false; // dono voando entre as ilhas do ceu: o bicho espera ele pousar
    const g = this.c.grupo, m = this.m, q = (o === this.j.eu && this.j.palco.ativa?.quem) || null; if (q !== (this.cena || null)) { this.cena = q && dist(q, o) < 7 ? q : null; if (this.cena) this._chega(o); } g.visible = visivel; if (!visivel) { if (dist(this, o) > 6) this._chega(o); return; } this.t += dt; this.feliz = max(0, this.feliz - dt);
    if (dist(this, o) > 24 || dentroDeCasa(this.x) !== dentroDeCasa(o.x)) { this._chega(o); this.esc = 0.01; } const x0 = this.x, z0 = this.z; let acao = null, bola = false, pula = 0;
    if (this.bote) { // sai do lugar, acerta e volta sozinho
      const b = this.bote; b.t += dt / b.dur; const k = min(1, b.t), a = b.alvo, tx = a ? a.x : this.x, tz = a ? a.z : this.z, d = hypot(tx - b.x, tz - b.z) || 1, para = max(0, d - (a?.raio || 0.4) - 0.35), q = k < 0.25 ? 0 : (k - 0.25) / 0.75;
      if (a) { this.x = b.x + ((tx - b.x) / d) * para * q; this.z = b.z + ((tz - b.z) / d) * para * q; this.r = gira(this.r, atan2(tx - this.x, tz - this.z), dt * 14); } acao = { t: k * 0.52 }; bola = m.id === 'tatu' && k > 0.2; pula = m.id === 'onca' || m.id === 'mula' ? sin(q * PI) * 1.1 : m.id === 'arara' ? sin(q * PI) * 0.9 - q * 1.1 : 0; if (k >= 1) { this.bote = null; this.solta = { t: 0, bola }; b.fim?.(); }
    } else {
      if (this.solta && (this.solta.t += dt) > 0.3) this.solta = null; if (this.solta) { acao = { t: 0.52 + this.solta.t * 1.6 }; bola = this.solta.bola; }
      const p = this._posto(o), d = dist(this, p), teto = max(m.vel, (o.vel || 0) * 1.2 + 1), quer = d < 0.45 ? 0 : min(teto, (d - 0.3) * 3.4); this.anda = (this.anda || 0) + (quer - (this.anda || 0)) * (1 - Math.exp(-dt * 7));
      if (this.anda > 0.15) { const a = atan2(p.x - this.x, p.z - this.z), px = this.x + sin(a) * this.anda * dt, pz = this.z + cos(a) * this.anda * dt; if (m.flutua || dentroDeCasa(this.x)) { this.x = px; this.z = pz; } else mover(this, px, pz, 0.28, !!o.nada || !!(o.flags & 256)); this.r = gira(this.r, a, dt * 9); } else this.r = gira(this.r, this.olha ? atan2(this.olha.x - this.x, this.olha.z - this.z) : p.r ?? o.r, dt * 4);
    }
    this.vel += (hypot(this.x - x0, this.z - z0) / max(dt, 0.004) - this.vel) * min(1, dt * 12); const y = noVazio(this.x, this.z) ? this.y : chaoEm(this.x, this.z); this.y += (y - this.y) * min(1, dt * 12); if (abs(y - this.y) > 3) this.y = y;
    const alvo = tamanhoDe(m, this.n) * (dentroDeCasa(this.x) ? 0.72 : 1); this.esc += (alvo - this.esc) * (1 - Math.exp(-dt * 5)); const fl = m.flutua ? m.flutua + sin(this.t * 2.1) * 0.1 + (voando ? 0.5 : 0) : 0, alegre = this.feliz > 0 && !this.bote ? abs(sin(this.t * 9)) * 0.22 : 0;
    g.position.set(this.x, this.y + fl + max(-fl * 0.8, pula) + alegre + (bola ? 0 : 0), this.z); g.rotation.y = this.r; g.scale.setScalar(this.esc); this.c.animar(dt, { vel: this.vel, voa: m.id === 'arara', acao, bola, feliz: this.feliz > 0 });
    if (m.id === 'mula' && this.vel > 3 && random() < dt * 14) this.j.ef.jato({ x: this.x, y: this.y + 0.1, z: this.z, n: 1, cor: '#ff8a3c', vel: 0.4, vida: 0.6, tam: 0.22, grav: -1.4 });
  }
  /** Avanca no alvo; `fim` roda na hora da pancada. */
  atacar(alvo, dur, fim) { this.bote = { t: 0, dur, alvo, x: this.x, z: this.z, fim }; }
  sair() { this.c.grupo.removeFromParent(); }
}

export class Mascotes {
  constructor(j) { this.j = j; this.bichos = new Map(); this.meu = null; this.fase = null; this.volta = {}; this.prox = 0; this.proxCarinho = 0; this.proxComida = {}; }
  get h() { return this.j.heroi; }
  /** Durante o carinho a camera olha para o meio dos dois. */
  get foco() { const w = this.fase?.carinho && this.fase.w, e = this.j.eu; return w ? { x: (w.x - e.x) * 0.5, z: (w.z - e.z) * 0.5 } : null; }
  /** Monta a tela do carinho e do rodeio. Chamado uma vez, quando a interface nasce. */
  ligar(raiz) {
    const t = (this.tela = el(`<div id="domar" hidden role="dialog" aria-label="Domar"><div class="pulso"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="meta" cx="100" cy="100" r="54"/><path d="${CORACAO}"/><circle class="anel" cx="100" cy="100" r="96"/></svg></div><div class="peso"><b>${icone('ChevronLeft')}</b><div class="regua"><i></i></div><b>${icone('ChevronRight')}</b></div><div class="passos"></div><p class="diz" role="status"></p><button class="fecha" aria-label="Desistir">${icone('X')}</button></div>`)); raiz.append(t);
    this.diz = t.querySelector('.diz'); this.anel = t.querySelector('.anel'); this.pulso = t.querySelector('.pulso'); this.passos = t.querySelector('.passos'); this.regua = t.querySelector('.regua i'); this.lados = [...t.querySelectorAll('.peso b')]; const dedos = new Map(), pesa = () => { const l = [...dedos.values()]; this.dedo = l.length ? l[l.length - 1] : 0; };
    t.querySelector('.fecha').addEventListener('click', () => this.desistir()); t.addEventListener('contextmenu', (e) => e.preventDefault());
    t.addEventListener('pointerdown', (e) => { if (e.target.closest('.fecha')) return; e.preventDefault(); if (this.fase?.carinho) this._encosta(); else { dedos.set(e.pointerId, e.clientX < innerWidth / 2 ? -1 : 1); pesa(); } });
    addEventListener('pointermove', (e) => { if (dedos.has(e.pointerId)) { dedos.set(e.pointerId, e.clientX < innerWidth / 2 ? -1 : 1); pesa(); } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (dedos.delete(e.pointerId)) pesa(); });
    this.j.ctl.domar = (c, repete) => this._tecla(c, repete);
  }
  _diga(t, tipo = '') { this.diz.textContent = t; this.diz.className = `diz ${tipo}`; }
  /** No carinho qualquer tecla de agir serve; no rodeio as de andar passam direto para os controles. */
  _tecla(c, repete) { const f = this.fase; if (!f) return false; if (c === 'Escape') { if (!repete) this.desistir(); return true; } if (f.rodeio) return !['esquerda', 'direita', 'frente', 'tras'].some((a) => teclasDe(a).includes(c)); if (!repete && !/^(Alt|Control|Meta|Shift|Tab|F\d)/.test(c)) this._encosta(); return true; }
  /** Botao da tela ou do controle. Devolve true quando a acao foi usada aqui. */
  botao(n) { const f = this.fase; if (!f) return false; if (f.carinho && /^(atacar|interagir|pular|forte|hab|esquivar)/.test(n)) this._encosta(); return true; }

  // ================================================================ soltos no mapa
  _solta(m) { const c = new Criatura(m.rig, m.cores), w = { m, c, x: m.x, z: m.z, r: random() * 6, y: altura(m.x, m.z), vel: 0, modo: 'livre', v: new Vigia(m.arisco), raio: 0.5, esc: 0.01 }; w.anel = new THREE.Mesh(new THREE.RingGeometry(0.87, 1, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 })); this.j.cena.add(c.grupo, w.anel); this.bichos.set(m.id, w); return w; }
  _tira(w) { if (w.pago && !temMascote(this.h, w.m.id)) this.pago = w.m.id; w.c.grupo.removeFromParent(); w.anel.removeFromParent(); w.anel.geometry.dispose(); w.anel.material.dispose(); this.bichos.delete(w.m.id); }
  _livres(dt) {
    const j = this.j, e = j.eu, fora = dentroDeCasa(e.x) || noFundo(e.x) || !!j.social.duelo; for (const m of MASCOTES) { let w = this.bichos.get(m.id); const d = hypot(m.x - e.x, m.z - e.z); if (w && (fora || d > 95 || temMascote(this.h, m.id)) && this.fase?.w !== w) { this._tira(w); w = null; } if (!w && !fora && d < 78 && !temMascote(this.h, m.id) && !(this.volta[m.id] > j.t)) w = this._solta(m); if (w) this._livre(w, dt); }
  }
  _foge(w, porque) { const j = this.j; if (w.modo === 'foge') return; w.modo = 'foge'; w.t = 0; w.r = atan2(w.x - j.eu.x, w.z - j.eu.z); som('esquiva', dist(w, j.eu)); som(w.m.som, dist(w, j.eu)); if (porque && !j.corre.ativa) j.ui.aviso(porque, 'ruim'); }
  _livre(w, dt) {
    const j = this.j, e = j.eu, m = w.m, d = dist(w, e), g = w.c.grupo, para = atan2(e.x - w.x, e.z - w.z); let vel = 0, come = false, feliz = false, bola = false, cor = null; w.t = (w.t || 0) + dt;
    if (w.modo === 'livre') {
      const mexe = e.acao || e.rola || e.dash || e.salta ? 9 : e.vel;
      if (d < 9 && this.h.nivel < m.nivel) this._foge(w, `${m.nome} só deixa chegar perto quem tem nível ${m.nivel}`); else if (d < 14 && e.monta) this._foge(w, 'Montado você assusta. Desça e chegue a pé'); else if (j.palco.ativa || j.emCena || !e.vivo) come = true;
      else {
        const antes = w.v.fase, r = w.v.passo(dt, d, mexe), f = w.v.fase; come = f === 'come' && w.vel < 0.4; if (d < VIGIA.ve) cor = ESTADO[f][1]; if (f !== 'come') w.r = gira(w.r, para, dt * (f === 'olha' ? 12 : 3)); if (f === 'olha' && antes !== 'olha') { som('erro', d); g.scale.y *= 1.12; } if (f === 'come' && antes === 'olha' && !r && d < VIGIA.ve) som('pegar', d);
        if (r === 'foge') this._foge(w, `${m.nome} se assustou e foi embora. Daqui a pouco volta`); else if (r === 'susto') { w.pulo = 0.6; som(m.som, d); j.ui.aviso(w.v.sustos === 1 ? `${m.nome} viu você andando! Ande só enquanto ele come` : 'Mais um susto e ele vai embora', 'ruim'); }
        else if (d < 2.6) { w.modo = 'manso'; w.t = 0; som('certeiro'); som(m.som); j.ui.aviso(`${m.nome} deixou você chegar!`, 'bom'); j.ef.jato({ x: w.x, y: g.position.y + 0.8, z: w.z, n: 14, cor: m.cor, vel: 1.2, sobe: 1.6, vida: 0.9, tam: 0.18, grav: -0.6 }); }
      }
      if (w.pulo > 0) { w.pulo -= dt; vel = VIGIA.salto / 0.6; const a = para + PI; mover(w, w.x + sin(a) * vel * dt, w.z + cos(a) * vel * dt, 0.35); }
      else if (come && d > VIGIA.ve) { if (!(w.passeio > 0)) { w.passeio = 5 + random() * 5; const a = random() * 6.28, q = random() * 4; w.vai = { x: m.x + sin(a) * q, z: m.z + cos(a) * q }; } w.passeio -= dt; const q = dist(w, w.vai); if (q > 0.5) { vel = 1.2; come = false; const a = atan2(w.vai.x - w.x, w.vai.z - w.z); w.r = gira(w.r, a, dt * 4); mover(w, w.x + sin(a) * vel * dt, w.z + cos(a) * vel * dt, 0.35); } }
    } else if (w.modo === 'manso') { cor = m.cor; feliz = true; w.r = gira(w.r, para, dt * 6); if (this.fase?.w !== w && d > 7) { w.modo = 'livre'; w.v.fase = 'come'; w.v.t = 1.4; } if (e.monta && this.fase?.w !== w) this._foge(w, 'Montado você assusta. Desça e chegue a pé'); }
    else if (w.modo === 'foge') { vel = 10; bola = m.id === 'tatu'; mover(w, w.x + sin(w.r) * vel * dt, w.z + cos(w.r) * vel * dt, 0.35); if (w.t > 1.5) { j.ef.poeira(w.x, w.z, 9, 0.5); this.volta[m.id] = j.t + 12; this._tira(w); return; } }
    const casa = this.fase?.w === w && this.fase.rodeio, esc = m.tam[1]; w.esc += (esc - w.esc) * min(1, dt * 5); w.vel += (vel - w.vel) * min(1, dt * 10); w.y = chaoEm(w.x, w.z); g.visible = !casa; g.position.set(w.x, w.y + (m.flutua ? m.flutua * (w.modo === 'manso' ? 0.7 : 1) + sin(j.t * 2) * 0.1 : 0) + (w.pulo > 0 ? sin((w.pulo / 0.6) * PI) * 0.5 : 0), w.z); g.rotation.y = w.r; g.scale.setScalar(w.esc); w.c.animar(dt, { vel: w.vel, come, feliz, bola, voa: m.id === 'arara', acao: this.fase?.w === w && this.fase.afago ? { t: 0.2 } : null });
    const an = w.anel, mt = an.material; mt.opacity += ((cor && !casa ? 0.85 : 0) - mt.opacity) * min(1, dt * 8); an.visible = mt.opacity > 0.02; if (cor) mt.color.set(cor); an.position.set(w.x, w.y + 0.07, w.z); an.scale.setScalar(1.25 + (w.v.fase === 'olha' && w.modo === 'livre' ? 0.12 * sin(j.t * 20) : 0));
    if (d > 9 && w.modo === 'livre' && random() < dt * 7) j.ef.jato({ x: w.x + (random() - 0.5) * 1.6, y: w.y + 0.3, z: w.z + (random() - 0.5) * 1.6, n: 1, cor: m.cor, vel: 0.2, sobe: 4, vida: 2.2, tam: 0.2, grav: -1.1, freio: 0.2 });
  }
  /** Nome e recado em cima do bicho, na camada de texto da tela. */
  desenha(P, T) {
    const j = this.j; if (this.fase) return; for (const w of this.bichos.values()) { const d = dist(w, j.eu); if (d > 26 || w.modo === 'foge') continue; const p = P(w.x, w.c.grupo.position.y + (w.m.montaria ? 1.9 : 1.05) * w.esc, w.z); if (!p) continue; T(w.m.nome, p[0], p[1] - 6, 15, w.m.cor); if (w.modo === 'livre' && d < VIGIA.ve && this.h.nivel >= w.m.nivel) { const [t, c] = ESTADO[w.v.fase]; T(t, p[0], p[1] - 28, w.v.fase === 'olha' ? 21 : 16, c, 800, 5); if (w.v.sustos) T('Sustos: ' + w.v.sustos + ' de ' + VIGIA.sustos, p[0], p[1] - 50, 13, '#ffb0a4'); } else if (d >= VIGIA.ve && this.h.nivel < w.m.nivel) T(`nível ${w.m.nivel}`, p[0], p[1] + 11, 13, '#ffb0a4'); }
    const s = this.serra; if (s && dist(s, j.eu) < 20) { const p = P(s.x, s.c.grupo.position.y + 2.5, s.z); if (p) T(s.e.nome, p[0], p[1], 15, '#ffd98a'); }
    for (const [o, c] of this._todos()) if (c.n && c.c.grupo.visible && c.esc > 0.3 && dist(c, j.eu) < 9 && (o !== j.eu || (o.vel < 0.3 && j.t - o.ultimoCombate > 5))) { const p = P(c.x, c.alto + (c.m.montaria ? 0.7 * c.esc : 0), c.z); if (p) T(c.nome, p[0], p[1], 12.5, c.m.cor, 700, 3); }
  }
  *_todos() { if (this.meu) yield [this.j.eu, this.meu]; for (const o of this.j.outros.values()) if (o.pet) yield [o, o.pet]; }

  // ================================================================ o que da para fazer perto
  perto(por) {
    if (this.fase) return; const j = this.j, e = j.eu; for (const w of this.bichos.values()) if (w.modo === 'manso') { const [k, n] = w.m.gosta, tem = this.h.materiais[k] || 0, ja = w.pago || this.pago === w.m.id; por(w, 3.6, ja ? `Fazer carinho: ${w.m.nome}` : tem >= n ? `Oferecer ${MATERIAIS[k].nome} ×${n}` : `Ele quer ${MATERIAIS[k].nome} ×${n} (você tem ${tem})`, () => this.oferecer(w), 1.5); }
    const s = this.serra; if (s && !e.monta) por(s, 3.2, `Montar no ${s.e.nome}`, () => this._rodeioDaMissao(s), 1);
    const p = this.meu; if (p && !dentroDeCasa(e.x) && j.t > this.proxCarinho && e.vel < 0.3 && !e.monta && j.t - e.ultimoCombate > 5) por(p, 2.9, `Fazer carinho: ${nomeDoMascote(this.h, p.id)}`, () => this.afagar(), -1.6);
  }
  oferecer(w) {
    const j = this.j, h = this.h, [k, n] = w.m.gosta, ja = w.pago || this.pago === w.m.id; if (this.fase || w.modo !== 'manso') return; if (!ja && (h.materiais[k] || 0) < n) { som('erro'); return j.ui.aviso(`${w.m.nome} adora ${MATERIAIS[k].nome}. Traga ${n} e volte`, 'ruim'); }
    if (!ja) { h.materiais[k] -= n; w.pago = true; j.ui.marcar(); som('colher'); } j._agir('colher', 0.8, () => {}); this._abre({ w, m: w.m, carinho: new Carinho(w.m.ritmo) }); this._diga(toque ? 'Toque na tela quando o anel encostar no coração' : 'Aperte qualquer tecla ou clique quando o anel encostar no coração');
  }

  // ================================================================ carinho
  _abre(f) { const j = this.j; j._paraColeta(); if (!this.fase) this.dist = j.cam.dist; this.fase = f; j.ctl.soltarTudo(); j.ctl.destravar(); this.dedo = 0; this.tela.hidden = false; this.tela.classList.toggle('rodeio', !!f.rodeio); this.tela.style.setProperty('--cor', f.m?.cor || '#ffd24a'); document.body.classList.add('domando'); this._pontos(); }
  _fecha() { if (!this.fase) return; const j = this.j; this.fase = null; this.tela.hidden = true; document.body.classList.remove('domando'); j.cam.dist = this.dist || 8; j.ctl.soltarTudo(); }
  desistir() { const f = this.fase; if (!f) return; if (f.rodeio) return this._caiu(); this._fecha(); }
  _pontos() { const c = this.fase?.carinho; this.passos.innerHTML = c ? `${c.ritmo.map((_, i) => `<i class="${i < c.boas ? 'sim' : ''}"></i>`).join('')}<span>${Array.from({ length: ACERTO.erros }, (_, i) => `<u class="${i < c.erros ? 'nao' : ''}"></u>`).join('')}</span>` : ''; }
  _encosta() { const f = this.fase, c = f?.carinho; if (!c || f.fim) return; this._nota(c.toque()); }
  _nota(r) {
    const f = this.fase, c = f?.carinho; if (!r || !c) return; const w = f.w, j = this.j, bom = r === 'otimo' || r === 'bom'; this._pontos(); this.pulso.classList.remove('bate', 'erra'); void this.pulso.offsetWidth; this.pulso.classList.add(bom ? 'bate' : 'erra');
    if (bom) { som(r === 'otimo' ? 'certeiro' : 'pegar'); if (c.boas % 2) som(w.m.som); f.afago = 0.35; this._coracoes(w, r === 'otimo' ? 7 : 4); this._diga(r === 'otimo' ? ['Isso! Respiraram juntos', 'Perfeito! Ele fechou os olhos', 'Que mão boa!'][c.boas % 3] : ['Bom! Ele deixou', 'Quase junto, mas valeu'][c.boas % 2], 'bom'); } else { som('erro'); this._diga({ cedo: 'Cedo demais: espere o anel chegar no coração', tarde: 'Passou! Encoste assim que o anel tocar' }[r], 'ruim'); }
    if (c.acabou === 'domou') { f.fim = true; j.apos(0.7, () => this._depoisDoCarinho(f)); } else if (c.acabou === 'foi') { f.fim = true; j.apos(0.8, () => { if (this.fase !== f) return; this._fecha(); this._foge(w, `${w.m.nome} ficou sem jeito e saiu. A comida já valeu: na volta é só o carinho`); }); }
  }
  _coracoes(p, n) { const j = this.j; for (let i = 0; i < n; i++) j.ui.numero(p.x + (random() - 0.5) * 1.2, (p.c?.grupo.position.y ?? p.y) + 0.9 + random() * 0.5, p.z + (random() - 0.5) * 0.6, '\u2665\uFE0E', 'cura', '#ff7aa0'); }
  _depoisDoCarinho(f) {
    if (this.fase !== f) return; const m = f.m, w = f.w; if (!m.rodeio) { this._fecha(); return this._domou(w); }
    this.rodeio({ w, m, nome: m.nome, x: w.x, z: w.z, sela: montaria(m.montaria), pelo: 0, forca: m.rodeio, dur: 8, fim: (ok) => { if (ok) return this._domou(w); w.modo = 'manso'; w.t = 0; this.j.ui.aviso(`${m.nome} derrubou você, mas não foi embora. Quer tentar de novo?`, 'ruim'); } });
  }

  // ================================================================ rodeio
  /** Oito segundos em cima do bicho. `fim(ok)` conta como terminou. */
  rodeio(r) {
    const j = this.j, e = j.eu; if (e.acao) e.acao = null; e.x = r.x; e.z = r.z; e.monta?.sair(); e.monta = new Cavalgada(j.cena, r.sela, r.pelo, false); som('montar'); som(r.sela.som); j.ef.poeira(e.x, e.z, 10, 0.6); j.ui.marcar(); this._abre({ ...r, rodeio: new Rodeio(r.forca, r.dur), a: e.r, casa: { x: r.x, z: r.z } });
    this._diga(toque ? 'Ele puxa para um lado, você segura o outro lado da tela' : `Ele puxa para um lado, você pesa para o outro: ${etiqueta('esquerda') || '←'} e ${etiqueta('direita') || '→'}`);
  }
  /** Para onde o bicho bravo corre. A cena chama antes de mover a pessoa; `ent` e o que ela aperta. */
  rumo(ent) { const f = this.fase; if (!f) return null; if (!f.rodeio) return { x: 0, z: 0 }; f.peso = this.dedo || (ent.x < -0.25 ? -1 : ent.x > 0.25 ? 1 : 0); return f.rodeio.t < 0 ? { x: 0, z: 0 } : { x: sin(f.a) * 0.62, z: cos(f.a) * 0.62 }; }
  _corre(f, dt) {
    const j = this.j, e = j.eu, r = f.rodeio; if (!e.monta || !e.vivo) return this._caiu(); r.passo(dt, f.peso || 0); const d = hypot(e.x - f.casa.x, e.z - f.casa.z), volta = atan2(f.casa.x - e.x, f.casa.z - e.z); f.a = d > 6.5 ? gira(f.a, volta, dt * 3.2) : f.a + r.lado * dt * 1.7; if (r.t > 0) e.r = gira(e.r, f.a, dt * 6);
    if (r.tranco) { r.tranco = false; e.monta.saltar(); som('casco'); if (random() < 0.4) som(f.sela.som); j.ef.poeira(e.x, e.z, 7, 0.55); j.ef.tremer(0.12); } e.monta.tomba = r.x * 0.62; this.regua.style.left = `${50 + r.x * 50}%`; this.regua.className = abs(r.x) > 0.62 ? 'perigo' : ''; this.lados.forEach((b, i) => { b.classList.toggle('vai', r.t > 0 && (i ? 1 : -1) === -r.lado); b.classList.toggle('aperta', f.peso === (i ? 1 : -1)); });
    this.passos.innerHTML = `<em>${r.t < 0 ? 'Segure firme!' : `${Math.ceil(max(0, r.dur - r.t))}`}</em>`; if (r.acabou === 'caiu') return this._caiu(); if (r.acabou === 'ficou') { const p = f.fim; this._apeia(); som('missao'); j.ui.banner('Oito segundos!', `${f.nome} sossegou`); j.eu.invul = j.t + 1; if ((this.h.montarias.andou || 0) < REDEAS[1].m) this._andou(REDEAS[1].m - (this.h.montarias.andou || 0)); p?.(true); }
  }
  _apeia() { const e = this.j.eu, f = this.fase; this._fecha(); if (e.monta) { if (f?.w) { f.w.x = e.x; f.w.z = e.z; } this.j.desmontar(true); const a = e.r + PI / 2; mover(e, e.x + sin(a) * 1.3, e.z + cos(a) * 1.3, 0.35); } }
  _caiu() { const f = this.fase, j = this.j, e = j.eu; if (!f?.rodeio) return; this._apeia(); e.baque = 1; som('pesado'); j.ef.poeira(e.x, e.z, 14, 0.7); j.ef.tremer(0.3); j.camaraLenta(0.35); f.fim?.(false); }

  // ================================================================ domou
  _domou(w) {
    const j = this.j, m = w.m; if (!adotar(this.h, m.id)) return; this.pago = null; const p = { x: w.x, z: w.z, y: w.y }; j.mudou(); som('raro'); som(m.som); j.ef.pilar(p.x, p.z, 1.4, m.cor, 1.4); j.ef.anel(p.x, p.z, 3.4, m.cor, 0.9); j.ef.jato({ x: p.x, y: p.y + 0.8, z: p.z, n: 40, cor: m.cor, vel: 3, sobe: 2.2, vida: 1.3, tam: 0.22, grav: -0.3 }); this._coracoes(w, 9); this._tira(w); this.meu?.sair(); this.meu = this._novo(m); Object.assign(this.meu, { x: p.x, z: p.z, y: p.y, feliz: 4 });
    j.eu.emote = null; j.apos(0.5, () => { som('nivel'); j.ui.banner(m.nome, 'Agora anda com você'); }); j.apos(4, () => j.ui.aviso(m.montaria ? 'Encolheu para caber do seu lado. Com 5 corações de amizade, aguenta você na garupa' : 'Dê um nome a ele na mochila, na aba Mascotes', 'bom')); j.pontuar(5); j.ui.marcar(); j.salvar(); j.rede.anunciar(); j.apos(0.3, () => j.aventura.evento('domar', m.id));
  }
  _novo(m) { const c = new Companheiro(this.j, m, nivelDoMascote(this.h, m.id), this.j.eu); c.nome = nomeDoMascote(this.h, m.id); return c; }
  /** Amizade do bicho que esta junto. */
  _ganha(id, p) {
    const j = this.j, m = mascote(id), n = somarAmizade(this.h, id, p); if (!n) return; if (this.meu?.id === id) { this.meu.n = n; this.meu.feliz = 3; } som('nivel'); const nome = nomeDoMascote(this.h, id); j.ui.marcar(); j.rede.anunciar();
    if (n === CRESCE) { if (m.montaria && ganharMontaria(this.h, m.montaria)) { j.ui.banner(`${nome} cresceu!`, 'Agora dá para montar nele'); j.salvar(); return; } j.ui.banner(`${nome} cresceu!`, `Amizade ${n}: maior e mais forte`); } else j.ui.banner(nome, `Amizade ${n} de ${AMIZADE.length}: mais forte`); j.salvar();
  }
  /** Um inimigo caiu com o mascote por perto. */
  lutou(p) { if (this.meu && !this.j.social.duelo) this._ganha(this.meu.id, p); }
  afagar() { const j = this.j, p = this.meu; if (!p || this.fase || j.t < this.proxCarinho) return; this.proxCarinho = j.t + CARINHO.espera; j.eu.r = atan2(p.x - j.eu.x, p.z - j.eu.z); j._agir('colher', 0.9, () => {}); p.feliz = 3.2; p.olha = j.eu; j.apos(3, () => { p.olha = null; }); som(p.m.som); som('pegar'); this._coracoes({ x: p.x, y: p.alto - 0.6, z: p.z }, 6); this._ganha(p.id, CARINHO.pontos); }
  /** Comida dada pela mochila. Devolve o motivo quando nao da. */
  alimentar(id) { const j = this.j, m = mascote(id), h = this.h, [k] = m.gosta; if (!temMascote(h, id)) return 'Você ainda não domou'; if ((this.proxComida[id] || 0) > j.t) return `De barriga cheia. Espere ${Math.ceil(this.proxComida[id] - j.t)} s`; if (!(h.materiais[k] > 0)) return `Falta ${MATERIAIS[k].nome}`; h.materiais[k]--; this.proxComida[id] = j.t + COMIDA.espera; som('colher'); som(m.som); if (this.meu?.id === id) this.meu.feliz = 3; this._ganha(id, COMIDA.pontos); return ''; }
  _sincroniza() {
    const h = this.h, m = mascoteEmUso(h); if (this.meu && this.meu.m !== m) { this.j.ef.poeira(this.meu.x, this.meu.z, 6, 0.4); this.meu.sair(); this.meu = null; } if (m && !this.meu) { this.meu = this._novo(m); this.prox = this.j.t + 2; } if (this.meu) { this.meu.n = nivelDoMascote(h, m.id); this.meu.nome = nomeDoMascote(h, m.id); }
    for (const x of MASCOTES) if (x.montaria && nivelDoMascote(h, x.id) >= CRESCE && !temMontaria(h, x.montaria)) ganharMontaria(h, x.montaria); this._serra();
  }

  // ================================================================ lutar junto
  _luta() {
    const j = this.j, e = j.eu, p = this.meu, G = p.m.golpe; if (p.bote || j.t < this.prox || !e.vivo || j.social.duelo || dentroDeCasa(e.x) || j.emCena || this.fase) return; const f = forcaDe(p.n);
    if (G.cura) { const caido = e.vida < j.ficha.vidaMax * 0.72 || [...j.outros.values()].some((o) => o.vivo && dist(o, e) < G.alcance && o.vida < o.vidaMax * 0.72); if (!caido) return; this.prox = j.t + G.cada; const d = { cor: p.m.cor, cura: j.ficha.vidaMax * G.cura * f }; p.atacar(null, 0.5, () => { som('cura'); som(p.m.som); j._receberApoio(d); j.ef.anel(p.x, p.z, 4, p.m.cor, 0.8); if (j.rede.online) j.rede.enviar('apoio', { ...d, raio: G.alcance }); }); if (j.rede.online) j.rede.enviar('fx', { k: 'pt', d: { c: 1 } }); return; }
    if (j.t - e.ultimoCombate > 5 || j.mar.abordo) return; const al = j.magia.perseguido(e, G.alcance, (i) => !i.jogador && (i.bravo || i === j.alvo || i.vida < i.vidaMax)); if (!al) return; this.prox = j.t + G.cada; const mult = G.mult * f; som(p.m.som, 4); if (j.rede.online) j.rede.enviar('fx', { k: 'pt', d: { x: +al.x.toFixed(1), z: +al.z.toFixed(1) } });
    p.atacar(al, 0.55, () => { const op = { efeito: G.efeito, elem: G.elem, cor: p.m.cor, silencio: true }; som(G.elem === 'fogo' ? 'fogo' : G.elem === 'gelo' ? 'gelo' : 'acerto'); this._estrago(p, G); if (G.raio) { for (const i of j._alvos()) if (!i.jogador && dist(i, p) < G.raio + i.raio) j.ferir(i, mult, op); } else if (!al.morto) j.ferir(al, mult, op); });
  }
  _estrago(p, G) { const j = this.j, y = (p.y || 0) + 0.6; if (G.raio) { j.ef.anel(p.x, p.z, G.raio, p.m.cor, 0.5); j.ef.jato({ x: p.x, y, z: p.z, n: 26, cor: p.m.cor, vel: 4.5, sobe: 0.7, vida: 0.7, tam: 0.24, grav: G.elem === 'fogo' ? -1.5 : 1 }); } else j.ef.jato({ x: p.x, y, z: p.z, n: 14, cor: p.m.cor, vel: 2.8, sobe: 1.2, vida: 0.5, tam: 0.2, grav: G.elem === 'fogo' ? -1.6 : 5 }); }
  /** Mascote de um amigo: segue o dono e repete a investida. So imagem, com numeros conferidos. */
  outro(o, dt, visivel) { const q = o.vivo ? o.info?.mascote : null; if (o.pet && (!q || o.pet.m !== q.m)) { o.pet.sair(); o.pet = null; } if (!q) return; if (!o.pet) o.pet = new Companheiro(this.j, q.m, q.n, o); o.pet.n = q.n; o.pet.nome = q.nome; o.pet.quadro(dt, o, visivel && !(o.flags & 16) && !(q.m.montaria && o.monta?.m.id === q.m.montaria), !!o.monta?.m.voa); }
  remoto(d, o) { const p = o.pet; if (!p || p.bote || !d || typeof d !== 'object') return; if (d.c) return p.atacar(null, 0.5, () => { som('cura', dist(p, this.j.eu)); this.j.ef.anel(p.x, p.z, 4, p.m.cor, 0.8); }); const x = +d.x, z = +d.z; if (!Number.isFinite(x) || !Number.isFinite(z) || hypot(x - o.x, z - o.z) > 20) return; p.atacar({ x, z, raio: 0.6 }, 0.55, () => this._estrago(p, p.m.golpe)); }

  // ================================================================ redeas
  _andou(m) { const h = this.h, antes = redeasDe(h); h.montarias.andou = (h.montarias.andou || 0) + m; const n = redeasDe(h); if (n > antes) { const R = REDEAS[n - 1]; this.j.apos(this.fase ? 2 : 0.4, () => { som('nivel'); this.j.ui.banner(R.nome, R.bom); this.j.salvar(); }); this.j.ui.marcar(); } }
  /** Metros andados em cima de um bicho. */
  cavalgou(c, dt) {
    if (this.fase) return; const j = this.j, e = j.eu; if (e.vel > 1 && e.vel < 34) this._andou(e.vel * dt); if (c.m.rastro && e.vel > 5 && random() < dt * 26) j.ef.jato({ x: e.x - sin(e.r) * 0.7 + (random() - 0.5) * 0.5, y: e.y + 0.12, z: e.z - cos(e.r) * 0.7, n: 1, cor: random() < 0.5 ? c.m.rastro : '#ffd45a', vel: 0.5, vida: 0.75, tam: 0.3, grav: -1.8 });
    if (!(e.arranca > j.t)) return; if (random() < dt * 30) j.ef.poeira(e.x - sin(e.r) * 0.8, e.z - cos(e.r) * 0.8, 1, 0.45); if (redeasDe(this.h) >= REDEAS.length) for (const i of j._alvos()) if (!i.jogador && !e.pisou.has(i) && dist(i, e) < 1.5 + i.raio) { e.pisou.add(i); j.ferir(i, 1.1, { pesado: true, elem: 'pancada', cor: '#ffd24a', efeito: { atordoa: 0.6, empurra: 3 } }); som('pesado'); }
  }
  /** Rolar montado: o bicho dispara. Devolve false quando a pessoa ainda nao aprendeu (ai ele so pula). */
  arrancar() { const j = this.j, e = j.eu; if (!e.monta || redeasDe(this.h) < 2) return false; if (e.proxArranca > j.t) { som('erro'); return true; } e.arranca = j.t + ARRANCADA.dura; e.proxArranca = j.t + ARRANCADA.recarga; e.pisou = new Set(); som(e.monta.m.som); som('investida'); j.ef.poeira(e.x, e.z, 12, 0.6); j.ef.anel(e.x, e.z, 2, '#ffe7a8', 0.35); j.aventura.evento('arrancada', e.monta.m.id); return true; }
  /** Quanto a montaria corre a mais agora. */
  get pressa() { const j = this.j; return (redeasDe(this.h) >= 3 ? 1.06 : 1) * (j.eu.arranca > j.t ? ARRANCADA.vel : 1); }
  get firme() { return redeasDe(this.h) >= 4; }

  // ================================================================ o cavalo da missao
  /** O bicho de rodeio fica esperando enquanto a etapa estiver aberta. */
  _serra() { const j = this.j, hi = this.h.hist, m = ativas(hi).find((q) => etapaDe(hi, q.id)?.t === 'rodeio'), e = m && etapaDe(hi, m.id); if (this.serra && this.serra.e !== e) { this.serra.c.grupo.removeFromParent(); this.serra = null; } if (e && !this.serra) { const c = criarMontaria(montaria(e.bicho), e.pelo, false); c.grupo.position.set(e.x, altura(e.x, e.z), e.z); c.grupo.rotation.y = 0.9; j.cena.add(c.grupo); this.serra = { e, m, c, x: e.x, z: e.z }; } }
  _rodeioDaMissao(s) { const e = s.e; this.rodeio({ nome: e.nome, x: e.x, z: e.z, sela: montaria(e.bicho), pelo: e.pelo, forca: e.forca, dur: e.dur, m: { cor: '#ffd98a' }, serra: true, fim: (ok) => { if (ok) { if (e.ganha) this.presente(e.bicho, e.pelo); this.j.aventura.evento('rodeio', e.bicho); } else this.j.ui.aviso(`${e.nome} derrubou você. Respire e tente de novo`, 'ruim'); } }); }
  /** Premio de missao: o bicho vem de presente, ou ouro para quem ja tinha. */
  presente(id, pelo = 0) { const j = this.j, m = montaria(id); if (ganharMontaria(this.h, id, pelo)) { j.apos(3.4, () => { som('raro'); som(m.som); j.ui.banner(m.nome, 'É seu! Já pode montar'); }); j.rede.anunciar(); } else { const n = Math.round((m.ouro || 1000) / 2); this.h.ouro += n; j.ui.aviso(`Você já tinha ${m.nome}: a Dona Cota deu ${n} de ouro`, 'bom'); } j.ui.marcar(); }

  // ================================================================ cada quadro
  iniciar() { this.parar(); this.volta = {}; this.pago = null; this.prox = 0; this.proxCarinho = 0; this.proxComida = {}; this._sincroniza();
    const conta = () => { const h = this.h; if (!this.j.ligado || config.viuMascote || h.nivel < 4 || h.hist.ativas.m_doma1 || h.hist.feitas.m_doma1 || Object.keys(h.mascotes.tem).length) return; if (this.j.emCena || this.j.ui.aberto || this.fase) return this.j.apos(6, conta); config.viuMascote = true; salvarConfig(); this.j.ui.banner('Mascotes!', 'Dona Cota, no estábulo da vila, ensina a domar bichos encantados'); }; this.j.apos(22, conta);
  }
  parar() { this._fecha(); for (const w of [...this.bichos.values()]) this._tira(w); this.meu?.sair(); this.meu = null; this.serra?.c.grupo.removeFromParent(); this.serra = null; }
  quadro(dt) {
    const j = this.j, e = j.eu; if ((this._q = (this._q || 0) + 1) % 20 === 0) this._sincroniza(); this._livres(dt); const f = this.fase;
    if (this.serra) { const s = this.serra; s.c.grupo.visible = !f?.serra && e.x < 1000; if (dist(s, e) < 60) s.c.animar(dt, { vel: 0, olha: null }); }
    if (f) {
      if (j.palco.ativa || j.ui.aberto || !e.vivo || j.social.duelo) { if (f.rodeio) this._caiu(); else this._fecha(); } else { e.invul = max(e.invul || 0, j.t + 0.4); j.cam.dist += ((f.rodeio ? 8 : 5.4) - j.cam.dist) * min(1, dt * 3);
        if (f.rodeio) this._corre(f, dt); else { const w = f.w, a = atan2(w.x - e.x, w.z - e.z); e.r = gira(e.r, a, dt * 8); j.cam.yaw = gira(j.cam.yaw, a + 1.25, dt * 2.2); f.afago = max(0, (f.afago || 0) - dt); if (!f.fim) { const r = f.carinho.passo(dt); if (r) this._nota(r); } const c = f.carinho, k = c.k, ve = c.t >= 0 && !f.fim; this.anel.style.opacity = ve ? 1 : 0; if (ve) { this.anel.setAttribute('r', (54 + (1 - k) * 42).toFixed(1)); this.anel.classList.toggle('ja', abs(c.t - c.dur) <= ACERTO.bom); } } }
    }
    const p = this.meu; if (p) { const some = noFundo(e.x) || !!j.social.duelo || (p.m.montaria && e.monta?.m.id === p.m.montaria) || !!f?.rodeio || j.ficha.furtivo; p.quadro(dt, e, !some, !!e.monta?.m.voa); if (!some) this._luta(); }
  }
}
