// Conversas na tela: caixa de fala, rosto, opcoes, voz murmurada e a camera de cinema.
import * as THREE from 'three';
import { murmurio, som } from './audio.js';
import { config } from './save.js';
import { adiantar, dizer, noIdioma } from './voz.js';
import { Conversa, preencher } from './conversa.js';
import { Serpente, criarAnimal } from './criaturas.js';
import { PESSOAS } from './historia/pessoas.js';
import { icone } from './icones.js';
import { entendeu, nomeDe } from './missoes.js';
import { visualDe } from './personagem.js';
import { fotoDe, retrato } from './retrato.js';
import { altura } from './terreno.js';

const { sin, cos, atan2, hypot, min, exp } = Math, _a = new THREE.Vector3(), _b = new THREE.Vector3();
const LETRAS = 52;   // letras por segundo
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const limparNome = (t) => String(t || '').replace(/[^\p{L}\p{N} '-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);

export class Cena {
  constructor(raiz, jogo) {
    this.j = jogo; this.ativa = null; this.fila = [];
    raiz.insertAdjacentHTML('beforeend', `<section id="cena" hidden aria-label="Conversa"><div class="tarja"></div><ol></ol><div class="caixa"><span class="rosto"></span><div class="dizer"><b></b><p aria-live="polite"></p><form hidden><input maxlength="14" aria-label="Nome" autocomplete="off"><button class="bt forte">Dizer</button></form></div><i class="segue">${icone('ChevronDown')}</i></div><button class="pula">Pular ${icone('ChevronsRight')}</button></section>`);
    const s = (this.el = raiz.querySelector('#cena')); this.q = (x) => s.querySelector(x);
    s.addEventListener('click', (e) => { e.stopPropagation(); const agora = performance.now(), repique = agora - (this.tocou || 0) < 220; if (repique) return; this.tocou = agora; const b = e.target.closest('button'); if (b?.classList.contains('pula')) return this.pular(); if (b?.dataset.op) return this.escolher(+b.dataset.op); if (e.target.closest('form')) return; this.tocarTela(); });
    this.q('form').addEventListener('submit', (e) => { e.preventDefault(); const n = limparNome(this.q('input').value); if (!n) { som('erro'); return this.q('input').focus(); } this.j.heroi.hist.cobra = n; this.q('input').blur(); this.q('form').hidden = true; this.pede = false; this._proximo(); });
    this.q('input').addEventListener('keydown', (e) => e.stopPropagation());
  }
  /** Toca uma conversa. `quem` e a pessoa que esta na frente; `fim(saiu)` roda no final. */
  tocar(texto, { quem = null, fim = null } = {}) {
    if (!texto || !texto.trim()) return fim?.(false); if (this.ativa) { this.fila.push([texto, { quem, fim }]); return; }
    const j = this.j, e = j.eu; this.ativa = { c: new Conversa(texto, j.heroi.hist.marcas), quem, fim, t0: j.t, fala: null }; this.giro = Math.random() < 0.5 ? 1 : -1; j.ui.fechar(); this.tocou = performance.now(); j.ctl.soltarTudo(); e.acao = e.dash = null; e.vel = 0;
    if (quem) { const d = hypot(quem.x - e.x, quem.z - e.z) || 1; e.r = atan2(quem.x - e.x, quem.z - e.z); if (d < 1.35) { e.x = quem.x - ((quem.x - e.x) / d) * 1.35; e.z = quem.z - ((quem.z - e.z) / d) * 1.35; } }
    document.body.classList.add('em-cena'); this.el.hidden = false; this.q('ol').innerHTML = ''; this._proximo();
  }
  _valores() { const h = this.j.heroi; return { nome: h.nome, cobra: h.hist.cobra || 'Ninguém', abates: h.abates, mortes: h.mortes }; }
  _proximo() {
    const a = this.ativa; if (!a) return; const n = a.c.proximo(); this.q('ol').innerHTML = ''; this.opcoes = null; this.voz?.parar(); this.voz = null; this.espera = 0; if (!n) return this._acabar();
    if (n.op) return this._opcoes(n.op); if (n.pede) { this.pede = true; const f = this.q('form'); f.hidden = false; this.q('input').value = ''; setTimeout(() => this.q('input').focus(), 60); return; }
    a.fala = n; const p = PESSOAS[n.q], nome = n.q === 'eu' ? this.j.heroi.nome : n.q ? nomeDe(this.j.heroi.hist, n.q) || p?.nome : ''; this.texto = preencher(noIdioma(n.q, n.t), this._valores()); this.voz = dizer(n.q, n.t, this.timbre); this.ritmo = this._ritmo(); { const p2 = a.c.espiar?.(); if (p2?.t) adiantar(p2.q, p2.t, this.timbre); } this.k = 0; this.som = 0; this.el.classList.toggle('narra', !n.q); this.q('.dizer b').textContent = nome; this.q('.dizer p').innerHTML = ''; this.el.classList.remove('pronta'); this._rosto(n.q);
  }
  get timbre() { return this.j.heroi.aparencia.voz || 'h1'; }
  /** Letras no passo da gravacao: o texto acaba de aparecer um pouco antes da voz. */
  _ritmo() { if (!this.voz) return 1; let s = 0; for (const c of this.texto) s += 1 / (/[.!?…]/.test(c) ? 0.16 : c === ',' ? 0.35 : 1); return Math.min(2.4, Math.max(0.35, s / LETRAS / Math.max(0.4, this.voz.dur * 0.86))); }
  _rosto(q) {
    const r = this.q('.rosto'), p = PESSOAS[q]; r.hidden = !q; if (!q || r.dataset.q === q) return; r.dataset.q = q; r.style.setProperty('--f', p?.fantasma || p?.cor || 'transparent'); r.classList.toggle('fantasma', !!p?.fantasma);
    if (p?.icone) { r.innerHTML = icone(p.icone); return; } const h = this.j.heroi, u = p?.serpente ? fotoDe('serpente', () => { const s = new Serpente('mboitata'); s.animar(0.01, {}); return s.cabeca; }, { giro: 0.5, alto: 0.05 }) : q === 'eu' ? retrato(h.aparencia, { ...visualDe(h), arma: null, mao2: null }) : p.animal ? fotoDe(p.animal, () => { const c = criarAnimal(p.animal); c.animar(0.1, { vel: 0 }); return c.grupo; }) : retrato(p.ap || null, { ...p.v, arma: null }, { especie: p.especie || null }); r.innerHTML = u ? `<img src="${u}" alt="">` : icone('User');
  }
  _opcoes(l) {
    this.surgiu = performance.now(); // o resto de um duplo clique nao escolhe resposta
    if (this.texto) { this.k = this.texto.length; this._escreve(); } this.opcoes = l.map((o) => ({ o, pode: o.cond !== 'escuta' || entendeu(this.j.heroi.hist) })); this.el.classList.remove('pronta');
    this.q('ol').innerHTML = this.opcoes.map(({ o, pode }, i) => `<li><button data-op="${i}" ${pode ? '' : 'disabled'}><kbd>${i + 1}</kbd><span>${esc(preencher(noIdioma('eu', o.t), this._valores()))}${pode ? '' : `<small>Você ainda não entende quem ela é. Páginas do caderno: ${this.j.heroi.hist.paginas.length} de 6</small>`}</span></button></li>`).join('');
  }
  escolher(i) { const x = this.opcoes?.[i]; if (!x?.pode || performance.now() - this.surgiu < 260) return; som('clique'); this.opcoes = null; this.ativa.c.escolher(x.o); this._proximo(); }
  /** Toque, clique ou tecla: completa o texto; se ja esta completo, segue. */
  tocarTela() { if (!this.ativa || this.opcoes || this.pede) return; if (this.k < this.texto.length) { this.k = this.texto.length; this._escreve(); return; } this._proximo(); }
  pular() { let n = 0; while (this.ativa && !this.opcoes && !this.pede && n++ < 200) this._proximo(); }
  tecla(cod) { if (this.pede) return; const m = /^(?:Digit|Numpad)([1-9])$/.exec(cod); if (m && this.opcoes) return this.escolher(+m[1] - 1); if (cod === 'Escape') return this.pular(); if (this.opcoes) { if (cod === 'ArrowDown' || cod === 'ArrowUp' || cod === 'KeyS' || cod === 'KeyW') { const b = [...this.el.querySelectorAll('ol button:not(:disabled)')], k = b.indexOf(document.activeElement); b[(k + (cod === 'ArrowDown' || cod === 'KeyS' ? 1 : -1) + b.length) % b.length]?.focus(); } else if (cod === 'KeyF' && this.opcoes.length === 1) this.escolher(0); return; } if (['Space', 'Enter', 'KeyF', 'KeyE'].includes(cod)) this.tocarTela(); }
  _escreve() { const t = this.texto, k = Math.floor(this.k); this.q('.dizer p').innerHTML = `${esc(t.slice(0, k))}<span>${esc(t.slice(k))}</span>`; if (k >= t.length) this.el.classList.add('pronta'); }
  _acabar() {
    const a = this.ativa; this.ativa = null; this.el.hidden = true; this.pede = false; this.j.eu.b.grupo.visible = true; document.body.classList.remove('em-cena'); this.j.eu.invul = Math.max(this.j.eu.invul, this.j.t + 1.5); this.j.cam.y = this.j.eu.y; a.fim?.(a.c.saiu);
    if (!this.ativa && this.fila.length) { const [t, o] = this.fila.shift(); this.tocar(t, o); }
  }
  /** Fecha sem terminar (saiu do jogo, caiu). */
  cancelar() { this.voz?.parar(); this.voz = null; this.ativa = null; this.fila = []; this.el.hidden = true; this.pede = false; this.opcoes = null; if (this.j.eu?.b) this.j.eu.b.grupo.visible = true; document.body.classList.remove('em-cena'); }
  quadro(real) {
    const a = this.ativa; if (!a || this.opcoes || this.pede || !this.texto) return; if (config.sozinho && this.k >= this.texto.length && (!this.voz || this.voz.fim)) { this.espera += real; if (this.espera > (this.voz ? 0.55 : 1 + this.texto.length * 0.028)) return this._proximo(); }
    if (this.k < this.texto.length) { const antes = Math.floor(this.k), c = this.texto[antes]; this.k += real * LETRAS * this.ritmo * (/[.!?…]/.test(c) ? 0.16 : c === ',' ? 0.35 : 1); if (Math.floor(this.k) !== antes) { this._escreve(); if (!this.voz && ++this.som % 3 === 0 && a.fala.q && /\S/.test(c)) murmurio(a.fala.q === 'eu' ? 1.05 / Math.sqrt(this.j.heroi.aparencia.altura || 1) : PESSOAS[a.fala.q]?.voz || 1); } }
  }
  /** Esta falando agora? Serve para os gestos e para a boca. */
  falaDe(id) { return !!this.ativa && !this.opcoes && this.ativa.fala?.q === id && (this.voz ? !this.voz.fim : this.k < (this.texto?.length || 0)); }
  volume(id) { if (!this.falaDe(id)) return 0; if (this.voz) return this.voz.nivel(); const t = this.j.t; return Math.max(0, Math.sin(t * 17) * 0.5 + Math.sin(t * 27.3) * 0.35 + 0.35); }
  /** Camera por cima do ombro, trocando de lado conforme quem fala. */
  camera(cam, dt) {
    const a = this.ativa, j = this.j, e = j.eu, q = a.quem, f = a.fala?.q; let alvo = e, outro = q, h = 1;
    if (q) { const n = f && f !== 'eu' && j.aventura.achar(f); if (f !== 'eu') { alvo = n && hypot(n.x - e.x, n.z - e.z) < 14 ? n : q; outro = e; h = alvo.alto || 1; } }
    const chao = (o) => (o === e ? e.y : o.y ?? altura(o.x, o.z)), y = chao(alvo); let d, ang;
    if (outro) { ang = atan2(outro.x - alvo.x, outro.z - alvo.z) + 0.46 * this.giro * (alvo === e ? -1 : 1); d = f ? 2.75 : 3.7; } else { ang = e.r + 0.5 + (j.t - a.t0) * 0.05; d = 3.6; }
    const retratoTela = innerHeight > innerWidth ? 1.25 : 1; d *= retratoTela; _a.set(alvo.x + sin(ang) * d, Math.max(y + 1.28 * h, altura(alvo.x + sin(ang) * d, alvo.z + cos(ang) * d) + 0.5), alvo.z + cos(ang) * d); _b.set(alvo.x, y + (alvo.alto === undefined && !outro ? 0.72 : 0.84 * h), alvo.z);
    const k = this.olho && !a.novo ? 1 : 1 - exp(-dt * 5); if (!a.novo) { a.novo = true; this.olho = _b.clone(); cam.position.copy(_a); } cam.position.lerp(_a, min(1, k)); this.olho.lerp(_b, min(1, k * 1.4)); cam.lookAt(this.olho); cam.updateMatrixWorld();
    // o heroi colado na camera taparia a tela com o braco: some enquanto o outro fala
    e.b.grupo.visible = alvo === e || hypot(cam.position.x - e.x, cam.position.z - e.z) > 1.8;
  }
}
