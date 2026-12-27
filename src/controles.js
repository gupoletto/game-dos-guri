// Teclado, mouse e toque viram a mesma coisa: direcao, camera e acoes. Tudo pode ser trocado em Ajustes > Controles.
import { config, salvarConfig } from './save.js';
export const toque = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window && innerWidth < 1100;

/** Tudo que aceita tecla: [nome, grupo, teclas de fabrica]. Botoes do mouse tambem sao teclas: Mouse0, Mouse1, Mouse2... */
export const COMANDOS = {
  frente: ['Andar para a frente', 'Andar', ['KeyW', 'ArrowUp']], tras: ['Andar para trás', 'Andar', ['KeyS', 'ArrowDown']], esquerda: ['Andar para a esquerda', 'Andar', ['KeyA', 'ArrowLeft']], direita: ['Andar para a direita', 'Andar', ['KeyD', 'ArrowRight']], pular: ['Pular', 'Andar', ['Space']], esquivar: ['Rolar (esquivar)', 'Andar', ['ShiftLeft']], interagir: ['Interagir e falar', 'Andar', ['KeyF', 'KeyE']], montar: ['Montar e desmontar', 'Andar', ['KeyH']], gancho: ['Lançar o gancho', 'Andar', ['KeyO', 'Mouse3']],
  atacar: ['Atacar (segure)', 'Lutar', ['Mouse0']], bloquear: ['Bloquear (segure)', 'Lutar', ['KeyZ', 'Mouse1']], forte: ['Golpe especial da arma', 'Lutar', ['KeyC', 'Mouse2']], alvo: ['Trocar de alvo', 'Lutar', ['Tab']], hab0: ['Habilidade 1', 'Lutar', ['Digit1']], hab1: ['Habilidade 2', 'Lutar', ['Digit2']], hab2: ['Habilidade 3', 'Lutar', ['Digit3']], hab3: ['Habilidade 4', 'Lutar', ['Digit4']], magia: ['Desenhar magia', 'Lutar', ['Digit5', 'KeyY']], repetir: ['Repetir a última magia', 'Lutar', ['Digit6', 'KeyU']], pocao0: ['Poção 1', 'Lutar', ['KeyQ']], pocao1: ['Poção 2', 'Lutar', ['KeyR']], pocao2: ['Poção 3', 'Lutar', ['KeyT']],
  camera: ['Girar a câmera (segure)', 'Câmera', ['Mouse2']], travar: ['Travar o mouse na câmera', 'Câmera', ['KeyX']], giraE: ['Girar para a esquerda', 'Câmera', []], giraD: ['Girar para a direita', 'Câmera', []], perto: ['Aproximar', 'Câmera', ['RodaCima']], longe: ['Afastar', 'Câmera', ['RodaBaixo']], centrar: ['Câmera atrás de você', 'Câmera', []],
  mochila: ['Mochila', 'Telas', ['KeyI', 'KeyB']], habilidades: ['Habilidades', 'Telas', ['KeyK']], missoes: ['Diário de missões', 'Telas', ['KeyJ']], mapa: ['Mapa', 'Telas', ['KeyM']], grupo: ['Grupo', 'Telas', ['KeyG']], ranking: ['Ranking', 'Telas', ['KeyL']], roupa: ['Mostrar armadura ou roupa', 'Telas', ['KeyN']], emotes: ['Gestos', 'Telas', ['KeyV']], chat: ['Conversar', 'Telas', ['Enter']], fechar: ['Fechar ou abrir ajustes', 'Telas', ['Escape']],
};
export const teclasDe = (a) => config.teclas[a] || COMANDOS[a]?.[2] || [];
const NOMES = { Space: 'Espaço', Escape: 'Esc', Enter: 'Enter', NumpadEnter: 'Enter num.', Tab: 'Tab', Backspace: 'Apagar', ShiftLeft: 'Shift', ShiftRight: 'Shift dir.', ControlLeft: 'Ctrl', ControlRight: 'Ctrl dir.', AltLeft: 'Alt', AltRight: 'Alt Gr', CapsLock: 'Caps', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Mouse0: 'Clique esq.', Mouse1: 'Clique do meio', Mouse2: 'Clique dir.', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', RodaCima: 'Roda ↑', RodaBaixo: 'Roda ↓', Minus: '-', Equal: '=', Comma: ',', Period: '.', Slash: ';', Semicolon: 'Ç', Quote: '~', Backquote: "'", BracketLeft: '´', BracketRight: '[', Backslash: ']', IntlBackslash: '\\', IntlRo: '/', Delete: 'Del', Insert: 'Ins', PageUp: 'PgUp', PageDown: 'PgDn' };
export const rotulo = (c) => (!c ? '' : NOMES[c] || (/^Key[A-Z]$/.test(c) ? c[3] : /^Digit\d$/.test(c) ? c[5] : /^Numpad/.test(c) ? `Num ${c.slice(6).replace('Add', '+').replace('Subtract', '-').replace('Multiply', '*').replace('Divide', '/').replace('Decimal', ',')}` : c));
/** Etiqueta curta para os botoes da tela. */
export const etiqueta = (a) => { const c = a.startsWith('macro') ? config.macros[+a.slice(5)]?.tecla : teclasDe(a)[0]; return { Mouse0: 'ESQ', Mouse1: 'MEIO', Mouse2: 'DIR', Mouse3: 'M4', Mouse4: 'M5', Space: 'ESP' }[c] || rotulo(c); };
/** Quem mais usa essa tecla: comandos e macros. `camera` pode dividir com outra acao, porque um segura e o outro clica. */
export function usosDe(codigo, fora) { const l = []; for (const a in COMANDOS) if (a !== fora && a !== 'camera' && fora !== 'camera' && teclasDe(a).includes(codigo)) l.push(a); config.macros.forEach((m, i) => { if (`macro${i}` !== fora && m.tecla === codigo) l.push(`macro${i}`); }); return l; }
/** Poe uma tecla numa acao e tira de quem a usava. Devolve quem perdeu. */
export function trocarTecla(a, i, codigo) {
  const perdeu = codigo ? usosDe(codigo, a) : []; for (const b of perdeu) { if (b.startsWith('macro')) config.macros[+b.slice(5)].tecla = null; else config.teclas[b] = teclasDe(b).filter((c) => c !== codigo); }
  if (a.startsWith('macro')) config.macros[+a.slice(5)].tecla = codigo; else { const l = [...teclasDe(a)].filter((c) => c !== codigo); if (codigo) l.splice(i, l[i] ? 1 : 0, codigo); else l.splice(i, 1); config.teclas[a] = l.slice(0, 2); } salvarConfig(); return perdeu;
}
/** Quando o jogo muda uma tecla de fabrica, quem ja tinha arrumado os controles do seu jeito nao pode ficar com uma tecla fazendo duas coisas. */
export function acertarTeclas(c) {
  if (c.teclasV >= 4) return false; const usa = (k, fora) => Object.entries(c.teclas).some(([a, l]) => a !== fora && a !== 'camera' && l.includes(k)) || c.macros.some((m) => m.tecla === k);
  const nova = (l) => { for (const a of l) { if (c.teclas[a]) continue; const f = COMANDOS[a][2], q = f.filter((k) => !usa(k, a)); if (q.length < f.length) c.teclas[a] = q; } }; nova(['magia', 'repetir', 'gancho']); if (c.teclasV >= 2) { c.teclasV = 4; return true; }
  const e = c.teclas.esquivar; if (e?.includes('Space')) c.teclas.esquivar = [...new Set(e.map((k) => (k === 'Space' ? 'ShiftLeft' : k)))].filter((k) => !usa(k, 'esquivar')); // o Espaco agora pula
  for (const a of ['esquivar', 'pular', 'bloquear']) { if (c.teclas[a]) continue; const f = COMANDOS[a][2], l = f.filter((k) => !usa(k, a)); if (l.length < f.length) c.teclas[a] = l; }
  c.teclasV = 4; return true;
}
if (acertarTeclas(config)) salvarConfig();
export function teclasDeFabrica() { config.teclas = {}; for (const m of config.macros) if (m.tecla && usosDe(m.tecla, `macro${config.macros.indexOf(m)}`).length) m.tecla = null; salvarConfig(); }

export class Controles {
  constructor(tela, acao) {
    this.acao = acao; this.teclas = new Set(); this.mover = { x: 0, y: 0 }; this.giro = { x: 0, y: 0, zoom: 0 }; this.ataque = false; this.clicou = false; this.guarda = false; this.livre = () => true; this.captura = null; this.manete = { x: 0, y: 0 }; this.mouse = { x: innerWidth / 2, y: innerHeight / 2, viu: 0 }; this.tela = tela; this.travado = false;
    const digita = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox' && e.target.type !== 'range';
    addEventListener('keydown', (e) => {
      if (digita(e)) return; if (this.captura?.(e.code, e) || this.cena?.(e.code, e.repeat) || this.decorar?.(e.code, e.repeat) || this.magia?.(e.code) || this.domar?.(e.code, e.repeat)) { e.preventDefault(); return; } if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow') || (/^F\d/.test(e.code) && e.code !== 'F5' && e.code !== 'F11' && e.code !== 'F12') || e.code.startsWith('Alt')) { if (this._usada(e.code)) e.preventDefault(); }
      if (!e.repeat) this._desce(e.code);
    });
    addEventListener('keyup', (e) => this._sobe(e.code)); addEventListener('blur', () => { this.teclas.clear(); this.ataque = this.guarda = false; this.arrasta = null; });
    tela.addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('pointerlockchange', () => { this.travado = document.pointerLockElement === tela; this.aoTravar?.(this.travado); });
    // toque: um dedo gira a camera; dois dedos so mudam a distancia se os dois comecarem no lado da camera, longe da alavanca
    const dedos = new Map(); let pinca = null; this.mexeu = -9e9;
    const larga = () => { dedos.clear(); pinca = null; this.soltarTudo(); };
    for (const t of ['touchend', 'touchcancel']) addEventListener(t, (e) => { if (!e.touches.length) larga(); }, { passive: true }); addEventListener('blur', larga); document.addEventListener('visibilitychange', () => { if (document.hidden) larga(); });
    tela.addEventListener('pointerdown', (e) => {
      acao('tela'); if (e.pointerType !== 'mouse') {
        if (e.isPrimary) { dedos.clear(); pinca = null; } dedos.set(e.pointerId, { x: e.clientX, y: e.clientY, camera: e.clientX > innerWidth * (innerWidth > innerHeight ? 0.42 : 0), andou: 0 }); return;
      }
      const c = `Mouse${e.button}`; this.mouse.x = e.clientX; this.mouse.y = e.clientY; if (this.captura?.(c, e)) return; if (e.button === 1) e.preventDefault(); if (!document.pointerLockElement) try { tela.setPointerCapture(e.pointerId); } catch { /* com o mouse travado o navegador nao deixa, e nem precisa */ }
      if (config.travarMouse && this.livre() && !this.travado) this.prender(); // o mesmo clique ja vale como golpe
      if (!this.travado && teclasDe('camera').includes(c)) { this.arrasta = { id: e.pointerId, c, puxou: 0, quando: performance.now() }; return; } this._desce(c);
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') { this.mouse.x = e.clientX; this.mouse.y = e.clientY; this.mouse.viu = performance.now(); if (this.travado) return this._girar(e.movementX, e.movementY, 0.0032); if (this.arrasta?.id === e.pointerId) { this.arrasta.puxou += Math.abs(e.movementX) + Math.abs(e.movementY); this._girar(e.movementX, e.movementY, 0.0042); } return; }
      const d = dedos.get(e.pointerId); if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.andou += Math.abs(dx) + Math.abs(dy); const l = [...dedos.values()].filter((x) => x.camera);
      if (l.length === 2 && d.camera) { const q = Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y); pinca ||= { q0: q, q, vale: false }; if (!pinca.vale && Math.abs(q - pinca.q0) > 28) { pinca.vale = true; pinca.q = q; } if (pinca.vale) { this.giro.zoom += (pinca.q - q) * 0.02; pinca.q = q; } } else if (d.camera && d.andou > 5) this._girar(dx, dy, 0.0062);
    });
    const solta = (e) => {
      if (e.pointerType === 'mouse') { const c = `Mouse${e.button}`, a = this.arrasta; if (a && a.c === c) { this.arrasta = null; if (a.puxou < 8 && performance.now() - a.quando < 260) { this._desce(c); this._sobe(c); } } else this._sobe(c); return; }
      dedos.delete(e.pointerId); pinca = null;
    };
    addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
    tela.addEventListener('wheel', (e) => { e.preventDefault(); if (!e.deltaY) return; const c = e.deltaY < 0 ? 'RodaCima' : 'RodaBaixo'; if (this.captura?.(c, e)) return; for (const a of ['perto', 'longe']) if (teclasDe(a).includes(c)) { this.giro.zoom += a === 'perto' ? -0.9 : 0.9; return; } this._desce(c); this._sobe(c); }, { passive: false });
  }
  _usada(c) { return usosDe(c).length > 0; }
  _desce(c) { this.teclas.add(c); if (teclasDe('atacar').includes(c) && this.livre()) this.bater(); for (const a in COMANDOS) if (a !== 'atacar' && a !== 'camera' && a !== 'bloquear' && teclasDe(a).includes(c)) this.acao(a); config.macros.forEach((m, i) => { if (m.tecla === c) this.acao(`macro${i}`); }); }
  _sobe(c) { this.teclas.delete(c); if (teclasDe('atacar').includes(c)) this.ataque = false; }
  /** Aperta o ataque. `clicou` guarda o toque ate o proximo quadro: um clique muito rapido termina antes dele e sumia. */
  bater() { this.ataque = this.clicou = true; }
  /** Uma tecla desta acao esta segurada? */
  segura(a) { return teclasDe(a).some((c) => this.teclas.has(c)); }
  /** Guarda levantada: tecla segurada ou botao da tela. */
  get bloqueando() { return this.guarda || teclasDe('bloquear').some((c) => this.teclas.has(c)); }
  /** Da para prender o mouse neste aparelho? */
  get prende() { return !toque && !!this.tela.requestPointerLock; }
  prender() { if (this.prende && !this.travado) this.tela.requestPointerLock()?.catch?.(() => {}); }
  destravar() { if (this.travado) document.exitPointerLock?.(); }
  /** Liga ou desliga a camera presa no mouse. Ligada, ela volta sozinha ao fechar um painel ou clicar no jogo. */
  travar(liga = !(config.travarMouse && this.travado)) { config.travarMouse = liga; salvarConfig(); if (liga) this.prender(); else this.destravar(); return liga; }
  /** Solta alavanca e ataque. Quando o aparelho some com um dedo (aviso, ligacao, gesto do sistema), nada fica preso. */
  soltarTudo() { this.ataque = this.guarda = false; this.manete = { x: 0, y: 0 }; this._soltaAlavanca?.(); }
  _girar(x, y, f) { this.mexeu = performance.now(); this.giro.x -= x * f * config.sensibilidade * (config.inverterX ? -1 : 1); this.giro.y += y * f * config.sensibilidade * (config.inverterY ? -1 : 1); }
  /** Alavanca na tela: `area` recebe o dedo, `pino` se mexe. Na opcao flutuante, `chao` (metade da tela) tambem serve e a alavanca vai ate o dedo. */
  alavanca(area, pino, chao) {
    let id = null, cx = 0, cy = 0, R = 52;
    this._soltaAlavanca = () => { id = null; pino.style.transform = ''; area.style.translate = ''; area.classList.remove('viva'); };
    const pega = (e, x, y) => { if (id !== null) return; area.classList.add('viva'); id = e.pointerId; e.currentTarget.setPointerCapture(id); cx = x; cy = y; R = Math.max(30, area.getBoundingClientRect().width * 0.4); mexe(e); };
    area.addEventListener('pointerdown', (e) => { const r = area.getBoundingClientRect(); pega(e, r.left + r.width / 2, r.top + r.height / 2); }); chao.addEventListener('pointerdown', (e) => { area.style.translate = ''; const r = area.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; area.style.translate = `${x}px ${y}px`; pega(e, e.clientX, e.clientY); });
    const mexe = (e) => { if (e.pointerId !== id) return; let x = (e.clientX - cx) / R, y = (e.clientY - cy) / R; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } this.manete = m < 0.12 ? { x: 0, y: 0 } : { x, y }; pino.style.transform = `translate(${x * 52}px, ${y * 52}px)`; };
    const fim = (e) => { if (e.pointerId !== id) return; this.manete = { x: 0, y: 0 }; this._soltaAlavanca(); }; for (const o of [area, chao]) { o.addEventListener('pointermove', mexe); o.addEventListener('pointerup', fim); o.addEventListener('pointercancel', fim); }
  }
  /** Botao da tela: `aperta` no toque e `solta` ao largar. Com `gira`, arrastar o dedo sem soltar vira a camera. */
  botao(el, aperta, solta, gira = false) {
    if (gira) { let u = null; el.addEventListener('pointerdown', (e) => { u = { id: e.pointerId, x: e.clientX, y: e.clientY, andou: 0 }; }); el.addEventListener('pointermove', (e) => { if (u?.id !== e.pointerId || !el.classList.contains('fundo')) return; const dx = e.clientX - u.x, dy = e.clientY - u.y; u.x = e.clientX; u.y = e.clientY; u.andou += Math.hypot(dx, dy); if (u.andou > 16) this._girar(dx, dy, 0.0062); }); }
    el.addEventListener('pointerdown', (e) => { if (document.body.classList.contains('arrumando')) return; e.preventDefault(); e.stopPropagation(); el.setPointerCapture(e.pointerId); el.classList.add('fundo'); aperta(); }); const f = () => { if (el.classList.contains('fundo')) { el.classList.remove('fundo'); solta?.(); } }; el.addEventListener('pointerup', f); el.addEventListener('pointercancel', f); el.addEventListener('lostpointercapture', f);
  }
  ler() {
    const t = (a) => (teclasDe(a).some((c) => this.teclas.has(c)) ? 1 : 0); let x = t('direita') - t('esquerda'), y = t('tras') - t('frente'); const gk = t('giraE') - t('giraD'); if (gk) this.giro.x += gk * 0.045 * config.sensibilidade;
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } if (!x && !y) ({ x, y } = this.manete); this.mover = { x, y }; const g = this.giro; this.giro = { x: 0, y: 0, zoom: 0 }; return { x, y, giro: g };
  }
}
