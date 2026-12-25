// Teclado, mouse e toque viram a mesma coisa: direcao, camera e acoes.
import { config } from './save.js';
export const toque = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window && innerWidth < 1100;
const TECLAS = { KeyF: 'interagir', KeyE: 'interagir', Space: 'esquivar', Digit1: 'hab0', Digit2: 'hab1', Digit3: 'hab2', Digit4: 'hab3', KeyQ: 'pocao0', KeyR: 'pocao1', KeyT: 'pocao2', KeyI: 'mochila', KeyB: 'mochila', KeyK: 'habilidades', KeyJ: 'missoes', KeyM: 'mapa', KeyG: 'grupo', KeyV: 'emotes', KeyC: 'forte', Tab: 'alvo', Escape: 'fechar', Enter: 'chat' };
export class Controles {
  constructor(tela, acao) {
    this.acao = acao; this.teclas = new Set(); this.mover = { x: 0, y: 0 }; this.giro = { x: 0, y: 0, zoom: 0 }; this.ataque = false; this.livre = () => true; this.manete = { x: 0, y: 0 }; this.mouse = { x: innerWidth / 2, y: innerHeight / 2, viu: 0 };
    addEventListener('keydown', (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const n = TECLAS[e.code];
      if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      if (n && !e.repeat) acao(n); this.teclas.add(e.code);
    });
    addEventListener('keyup', (e) => { this.teclas.delete(e.code); const n = TECLAS[e.code]; if (n) acao(n, true); }); addEventListener('blur', () => { this.teclas.clear(); this.ataque = false; this.arrasta = null; });
    tela.addEventListener('contextmenu', (e) => e.preventDefault());
    const dedos = new Map(); let pinca = 0;
    tela.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') { this.mouse.x = e.clientX; this.mouse.y = e.clientY; if (e.button === 0) { if (this.livre()) this.ataque = true; } else { this.arrasta = e.pointerId; this.puxou = 0; this.quando = performance.now(); } tela.setPointerCapture(e.pointerId); }
      else dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      acao('tela');
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') { this.mouse.x = e.clientX; this.mouse.y = e.clientY; this.mouse.viu = performance.now(); if (this.arrasta === e.pointerId) this.puxou += Math.abs(e.movementX) + Math.abs(e.movementY), this._girar(e.movementX, e.movementY, 0.0042); return; }
      const d = dedos.get(e.pointerId); if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY;
      if (dedos.size === 2) { const [a, b] = dedos.values(), q = Math.hypot(a.x - b.x, a.y - b.y); if (pinca) this.giro.zoom += (pinca - q) * 0.02; pinca = q; } else this._girar(dx, dy, 0.0062);
    });
    const solta = (e) => { if (e.pointerType === 'mouse') { if (e.button === 0) this.ataque = false; else { if (this.arrasta != null && this.puxou < 8 && performance.now() - this.quando < 260 && this.livre()) acao('forte'); this.arrasta = null; } } dedos.delete(e.pointerId); pinca = 0; }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
    tela.addEventListener('wheel', (e) => { e.preventDefault(); this.giro.zoom += Math.sign(e.deltaY) * 0.9; }, { passive: false });
  }
  _girar(x, y, f) { this.giro.x -= x * f * config.sensibilidade; this.giro.y += y * f * config.sensibilidade * (config.inverterY ? -1 : 1); }
  /** Alavanca na tela: `area` recebe o dedo, `pino` se mexe. */
  alavanca(area, pino) {
    let id = null, cx = 0, cy = 0; const R = 52;
    area.addEventListener('pointerdown', (e) => { if (id !== null) return; id = e.pointerId; area.setPointerCapture(id); const r = area.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; mexe(e); });
    const mexe = (e) => { if (e.pointerId !== id) return; let x = (e.clientX - cx) / R, y = (e.clientY - cy) / R; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } this.manete = { x, y }; pino.style.transform = `translate(${x * R}px, ${y * R}px)`; };
    const fim = (e) => { if (e.pointerId !== id) return; id = null; this.manete = { x: 0, y: 0 }; pino.style.transform = ''; }; area.addEventListener('pointermove', mexe); area.addEventListener('pointerup', fim); area.addEventListener('pointercancel', fim);
  }
  /** Botao da tela: `aperta` no toque e `solta` ao largar. */
  botao(el, aperta, solta) { el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); el.setPointerCapture(e.pointerId); el.classList.add('fundo'); aperta(); }); const f = () => { if (el.classList.contains('fundo')) { el.classList.remove('fundo'); solta?.(); } }; el.addEventListener('pointerup', f); el.addEventListener('pointercancel', f); }
  ler() {
    const t = this.teclas; let x = (t.has('KeyD') || t.has('ArrowRight') ? 1 : 0) - (t.has('KeyA') || t.has('ArrowLeft') ? 1 : 0), y = (t.has('KeyS') || t.has('ArrowDown') ? 1 : 0) - (t.has('KeyW') || t.has('ArrowUp') ? 1 : 0);
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } if (!x && !y) ({ x, y } = this.manete); this.mover = { x, y }; const g = this.giro; this.giro = { x: 0, y: 0, zoom: 0 }; return { x, y, giro: g };
  }
}
