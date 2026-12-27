// Ajustes > Controles: teclas, botoes do mouse, macros e o lugar de cada botao na tela do celular.
import { som } from './audio.js';
import { COMANDOS, etiqueta, rotulo, teclasDe, teclasDeFabrica, trocarTecla, usosDe } from './controles.js';
import { icone } from './icones.js';
import { chaveDoNome } from './juntar.js';
import { MAGIAS } from './magias.js';
import { config, salvarConfig } from './save.js';
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), bt = (a, v, t, c = '', i = '') => `<button class="bt ${c}" data-a="${a}" data-v="${esc(v)}">${i ? icone(i) : ''}${t}</button>`;
const nomeAcao = (a) => (a.startsWith('macro') ? `macro "${config.macros[+a.slice(5)]?.nome}"` : COMANDOS[a][0]);

// ------------------------------------------------------------------ teclas
export function htmlTeclas() {
  const grupos = {}; for (const [a, [n, g]] of Object.entries(COMANDOS)) (grupos[g] ||= []).push([a, n]);
  return `<p class="nota">Clique em uma tecla e aperte a nova. Vale tecla, botão do mouse e a roda. Para deixar vazio, aperte Delete.</p>${Object.entries(grupos).map(([g, l]) => `<h4>${g}</h4><div class="tabela-teclas">${l.map(([a, n]) => { const t = teclasDe(a); return `<span>${n}</span>${[0, 1].map((i) => `<button data-a="tecla" data-v="${a}:${i}" class="${t[i] ? '' : 'livre-t'}" aria-label="${n}, tecla ${i + 1}: ${t[i] ? rotulo(t[i]) : 'vazia'}">${t[i] ? esc(rotulo(t[i])) : '+'}</button>`).join('')}`; }).join('')}</div>`).join('')}<div class="bts">${bt('teclasFabrica', 1, 'Voltar às teclas de fábrica', '', 'RefreshCw')}</div>`;
}
/** Espera uma tecla, um botao ou a roda do mouse. */
export function pedirTecla(ui, acao, i) {
  const ctl = ui.jogo.ctl, v = document.createElement('div'); v.id = 'captura'; v.innerHTML = `<div><b>${esc(nomeAcao(acao))}</b><p>Aperte a tecla ou o botão do mouse</p><small>Esc cancela · Delete deixa vazio</small></div>`; ui.raiz.append(v); document.activeElement?.blur?.();
  const fecha = () => { ctl.captura = null; v.remove(); ui.sujo = true; ui.teclas(); ui.redesenhar(); }, usa = (c) => {
    if (c === 'Escape' && acao !== 'fechar') return fecha(); if (c === 'Delete') { if (acao === 'fechar' && teclasDe('fechar').length < 2) { ui.aviso('Esta não pode ficar sem tecla', 'ruim'); return fecha(); } trocarTecla(acao, i, null); return fecha(); }
    if (/^Roda/.test(c) && ['frente', 'tras', 'esquerda', 'direita', 'camera', 'atacar', 'giraE', 'giraD'].includes(acao)) { ui.aviso('A roda não dá para segurar', 'ruim'); return; } if (acao === 'camera' && !/^Mouse/.test(c)) { ui.aviso('A câmera gira com um botão do mouse. Para teclas, use "Girar para a esquerda".', 'ruim'); return; }
    const p = trocarTecla(acao, i, c); som('item'); if (p.length) ui.aviso(`${rotulo(c)} saiu de: ${p.map(nomeAcao).join(', ')}`); fecha();
  };
  ctl.captura = (c) => { usa(c); return true; }; v.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.pointerType === 'mouse') usa(`Mouse${e.button}`); else fecha(); }); v.addEventListener('contextmenu', (e) => e.preventDefault()); v.addEventListener('wheel', (e) => { e.preventDefault(); usa(e.deltaY < 0 ? 'RodaCima' : 'RodaBaixo'); }, { passive: false });
}

// ------------------------------------------------------------------ macros
const PASSOS = { hab0: 'Habilidade 1', hab1: 'Habilidade 2', hab2: 'Habilidade 3', hab3: 'Habilidade 4', forte: 'Golpe especial', repetir: 'Última magia', atacar: 'Ataque', esquivar: 'Rolar', pular: 'Pular', pocao0: 'Poção 1', pocao1: 'Poção 2', pocao2: 'Poção 3', alvo: 'Trocar alvo', interagir: 'Interagir' };
const PRONTAS = [{ nome: 'Combo total', passos: ['hab0', 'hab1', 'hab2', 'hab3', 'forte'] }, { nome: 'Socorro', passos: ['esquivar', 'pocao0'] }, { nome: 'Bate e sai', passos: ['atacar', 'atacar', 'forte', 'esquivar'] }];
export const htmlMacros = (ui) => `<p class="nota">Uma macro faz várias ações em sequência com um toque só. Cada passo espera o golpe anterior terminar; apertar de novo cancela. Até 6 macros, com até 8 passos.</p>${config.macros.map((m, k) => `<div class="macro"><div class="linha"><input type="text" maxlength="16" value="${esc(m.nome)}" data-a="macroNome" data-v="${k}" aria-label="Nome da macro">${ui.toque ? '' : `<button class="bt" data-a="tecla" data-v="macro${k}:0">${m.tecla ? esc(rotulo(m.tecla)) : 'Escolher tecla'}</button>`}<button class="bt" data-a="macroTira" data-v="${k}" aria-label="Apagar ${esc(m.nome)}">${icone('Trash')}</button></div><ol>${m.passos.map((p, i) => `<li><select data-a="macroPasso" data-v="${k}:${i}" aria-label="Passo ${i + 1}">${Object.entries(PASSOS).map(([a, n]) => `<option value="${a}" ${a === p.a ? 'selected' : ''}>${n}</option>`).join('')}</select><label><span>esperar</span> <input type="number" min="0" max="5" step="0.1" value="${p.espera || 0}" data-a="macroEspera" data-v="${k}:${i}"> s</label><button data-a="macroMenos" data-v="${k}:${i}" aria-label="Tirar passo ${i + 1}">${icone('X')}</button></li>`).join('')}</ol><div class="bts">${m.passos.length < 8 ? bt('macroMais', k, 'Passo', '', 'Plus') : ''}<label class="linha"><input type="checkbox" data-a="macroTela" data-v="${k}" ${m.tela !== false ? 'checked' : ''}><span>Botão na tela</span></label>${bt('macroTesta', k, 'Testar', '', 'Play')}</div></div>`).join('') || '<p class="vazio">Nenhuma macro ainda.</p>'}${config.macros.length < 6 ? `<div class="bts">${bt('macroNova', -1, 'Nova macro', 'forte', 'Plus')}${PRONTAS.map((p, i) => bt('macroNova', i, p.nome)).join('')}</div>` : ''}`;
const muda = (ui) => { salvarConfig(); ui.teclas(); };
export const ACOES_CONTROLES = {
  tecla: (ui, j, e, v) => { const [a, i] = v.split(':'); pedirTecla(ui, a, +i); return false; }, teclasFabrica: (ui) => { teclasDeFabrica(); ui.teclas(); ui.aviso('Teclas de fábrica de volta', 'bom'); },
  macroNova: (ui, j, e, v) => { const p = PRONTAS[+v]; config.macros.push({ nome: p?.nome || `Macro ${config.macros.length + 1}`, tecla: ['Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'KeyP'].find((c) => !usosDe(c).length) || null, tela: true, passos: (p?.passos || ['hab0']).map((a) => ({ a, espera: 0 })) }); som('item'); muda(ui); }, macroTira: (ui, j, e, v) => { config.macros.splice(+v, 1); muda(ui); }, macroNome: (ui, j, e, v, el, x) => { config.macros[+v].nome = String(x).slice(0, 16); muda(ui); return false; },
  macroMais: (ui, j, e, v) => { config.macros[+v].passos.push({ a: 'atacar', espera: 0 }); muda(ui); }, macroMenos: (ui, j, e, v) => { const [k, i] = v.split(':'); config.macros[+k].passos.splice(+i, 1); muda(ui); }, macroPasso: (ui, j, e, v, el, x) => { const [k, i] = v.split(':'); if (PASSOS[x]) config.macros[+k].passos[+i].a = x; muda(ui); return false; }, macroEspera: (ui, j, e, v, el, x) => { const [k, i] = v.split(':'); config.macros[+k].passos[+i].espera = Math.max(0, Math.min(5, +x || 0)); muda(ui); return false; },
  macroTela: (ui, j, e, v, el, x) => { config.macros[+v].tela = x; muda(ui); return false; }, macroTesta: (ui, j, e, v) => { if (!j.ligado) return ui.aviso('Entre no jogo para testar'); ui.fechar(); j.macro(config.macros[+v]); return false; }, arrumar: (ui) => { ui.fechar(); arrumar(ui); return false; },
};

// ------------------------------------------------------------------ botoes do celular
const ITENS = { alavanca: ['#alavanca', 'Alavanca'], atacar: ['#atacar', 'Atacar'], esquivar: ['#esquivar', 'Rolar'], pular: ['#pular', 'Pular'], bloquear: ['#bloquear', 'Bloquear'], forte: ['.slot.forte', 'Golpe especial'], magia: ['.slot.magia', 'Magia'], hab0: ['[data-hab="0"]', 'Habilidade 1'], hab1: ['[data-hab="1"]', 'Habilidade 2'], hab2: ['[data-hab="2"]', 'Habilidade 3'], hab3: ['[data-hab="3"]', 'Habilidade 4'], pocao0: ['[data-pocao="0"]', 'Poção 1'], pocao1: ['[data-pocao="1"]', 'Poção 2'], pocao2: ['[data-pocao="2"]', 'Poção 3'], macro0: ['[data-macro="0"]', 'Macro 1'], macro1: ['[data-macro="1"]', 'Macro 2'], macro2: ['[data-macro="2"]', 'Macro 3'], macro3: ['[data-macro="3"]', 'Macro 4'], macro4: ['[data-macro="4"]', 'Macro 5'], macro5: ['[data-macro="5"]', 'Macro 6'], dica: ['#dica', 'Interagir'], falar: ['#falar', 'Conversar'], gestos: ['#gestos', 'Gestos'], ...Object.fromEntries(Object.keys(MAGIAS).map((id) => [`runa_${id}`, [`[data-runa="${id}"]`, MAGIAS[id].nome]])) };
const modo = () => (innerWidth > innerHeight ? 'deitado' : 'pe');
const ONDE = ['position', 'inset', 'left', 'top', 'right', 'bottom', 'transform', 'scale'], copia = (x) => JSON.parse(JSON.stringify(x));
/** Os golpes, na ordem em que ganham os lugares mais perto do ataque. */
const ORDEM = ['esquivar', 'pular', 'bloquear', 'forte', 'hab0', 'hab1', 'hab2', 'hab3', 'magia', 'pocao0', 'pocao1', 'pocao2', 'macro0', 'macro1', 'macro2', 'macro3', 'macro4', 'macro5', ...Object.keys(MAGIAS).map((id) => `runa_${id}`)];
/** Lugares do jeito "tudo pequeno": aneis em volta do ataque, que fica maior. Conta pura: `n` botoes numa tela, sem um tocar no outro. */
export function lugaresPequenos({ L, A, R, B, topo = 112 }, n) {
  const G = 104, cx = R - G / 2 - 14, cy = B - G / 2 - 4, meia = Math.min(0.165 * L, 160); let l = [], t = 42;
  for (; t >= 26; t -= 2) {
    const passo = t + 5; l = [];
    for (let k = 0; k < 11 && l.length < n; k++) {
      const r = G / 2 + 6 + t / 2 + k * passo, da = 2 * Math.asin(passo / 2 / r);
      for (let a = 3.2; a > 0.3 && l.length < n; a -= da) { const x = cx + Math.cos(a) * r, y = cy - Math.sin(a) * r, h = t / 2; if (x + h > R || x - h < L * 0.43 || y - h < topo || y + h > B || (x - h < L / 2 - 58 + meia + 4 && y + h > A - 60)) continue; l.push([x, y]); }
    }
    if (l.length >= n) break;
  }
  return { ataque: [cx, cy, G], tam: Math.max(26, t), lugares: l };
}
const emPequeno = () => config.modelo === 'pequenos' && modo() === 'deitado';
function pequenos(ui) {
  if (!emPequeno()) return {}; const el = (k) => ui.hud.querySelector(ITENS[k][0]), r = ui.hud.querySelector('#acoes').getBoundingClientRect(), quais = ORDEM.filter((k) => el(k)); if (!r.width) return {};
  const P = lugaresPequenos({ L: innerWidth, A: innerHeight, R: r.right, B: r.bottom, topo: 108 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sf-t')) || 0) }, quais.length), o = { atacar: { x: P.ataque[0] / innerWidth, y: P.ataque[1] / innerHeight, s: P.ataque[2] / (el('atacar').offsetWidth || 92) } };
  P.lugares.forEach(([x, y], i) => { const k = quais[i], e = el(k); o[k] = { x: x / innerWidth, y: y / innerHeight, s: P.tam / (e.offsetWidth || (/^(pocao|macro|runa)/.test(k) ? 44 : /^(esq|pul|blo)/.test(k) ? 56 : 54)) }; }); return o;
}
/** Poe cada botao onde a pessoa deixou. Quem nunca foi mexido segue o jeito escolhido: o de fabrica ou o pequeno. */
export function aplicarBotoes(ui) {
  if (!ui.toque) return; const l = config.botoes[modo()], auto = pequenos(ui); ui.hud.style.setProperty('--op', config.opacidade); document.body.classList.toggle('flutua', !!config.flutua); document.body.classList.toggle('pequenos', emPequeno());
  for (const [k, [s]] of Object.entries(ITENS)) { const el = ui.hud.querySelector(s), p = l[k] || auto[k]; if (!el) continue; el.classList.toggle('escondido', !!p?.o); if (!p) { for (const x of ONDE) el.style.removeProperty(x); continue; } const w = el.offsetWidth || p.w || 54, h = el.offsetHeight || p.h || 54; Object.assign(el.style, { position: 'fixed', inset: `${Math.round(p.y * innerHeight - h / 2)}px auto auto ${Math.round(p.x * innerWidth - w / 2)}px`, transform: 'none', scale: p.s || 1 }); }
}
/** Troca o jeito de todos os botoes e guarda o anterior, para dar para desfazer. */
export function usarModelo(modelo) { const m = modo(); config.botoesAntes = { m, l: copia(config.botoes[m]), modelo: config.modelo }; config.botoes[m] = {}; config.modelo = modelo; salvarConfig(); }
/** O Gusta pediu: depois de tocar sem querer em "De fabrica", tudo de volta, pequeno e a direita, com as macros e as runas na tela. Uma vez por aparelho. */
export function pedidoDoGusta(ui, conta) {
  if (!ui.toque || config.pedidos?.includes('gusta1') || (conta ? conta !== 'gusta' : chaveDoNome(ui.jogo.heroi?.nome) !== 'gusta')) return false;
  config.pedidos = [...(config.pedidos || []), 'gusta1']; config.botoesAntes = { m: 'deitado', l: copia(config.botoes.deitado), modelo: config.modelo }; config.botoes.deitado = {}; config.modelo = 'pequenos'; for (const m of config.macros) m.tela = true; salvarConfig(); return true;
}
export function arrumar(ui) {
  const m = modo(), b = document.createElement('div'); b.id = 'arrumar'; let l = config.botoes[m], sel = null, pega = null; document.body.classList.add('arrumando'); ui.jogo.ctl.ataque = false; const dica = ui.hud.querySelector('#dica'), escondida = dica.hidden; dica.hidden = false; const lido = dica.querySelector('span').textContent; if (!lido) dica.querySelector('span').textContent = 'Interagir';
  b.innerHTML = `<b>Arraste os botões</b><p data-n>Toque em um para mudar o tamanho</p><label>Tamanho <input type="range" min="0.6" max="1.8" step="0.05" value="1" data-t disabled></label><label>Opacidade <input type="range" min="0.25" max="1" step="0.05" value="${config.opacidade}" data-o></label><div class="bts"><button class="bt" data-esc disabled>Esconder</button><button class="bt" data-esp>Espelhar</button><button class="bt" data-peq>Pequenos</button><button class="bt" data-fab>De fábrica</button><button class="bt" data-des hidden>Desfazer</button><button class="bt forte" data-ok>Pronto</button></div>`; ui.raiz.append(b);
  const q = (s) => b.querySelector(s), el = (k) => ui.hud.querySelector(ITENS[k][0]), centro = (k) => { const r = el(k).getBoundingClientRect(); return { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight }; }, garante = (k) => (l[k] ||= { ...centro(k), s: +el(k).style.scale || 1, w: el(k).offsetWidth, h: el(k).offsetHeight }), aplica = () => aplicarBotoes(ui);
  const escolhe = (k) => { if (sel) el(sel)?.classList.remove('escolhido'); sel = k; if (!k) return; el(k).classList.add('escolhido'); q('[data-n]').textContent = ITENS[k][1]; q('[data-t]').disabled = q('[data-esc]').disabled = false; q('[data-t]').value = l[k]?.s || +el(k).style.scale || 1; q('[data-esc]').textContent = l[k]?.o ? 'Mostrar' : 'Esconder'; };
  const desce = (e) => { if (b.contains(e.target)) return; const k = Object.keys(ITENS).find((x) => el(x)?.contains(e.target)); e.preventDefault(); e.stopPropagation(); if (!k) return; garante(k); escolhe(k); aplica(); pega = { k, id: e.pointerId, x: e.clientX, y: e.clientY, px: l[k].x, py: l[k].y }; }, mexe = (e) => { if (pega?.id !== e.pointerId) return; const p = l[pega.k]; p.x = Math.max(0.04, Math.min(0.96, pega.px + (e.clientX - pega.x) / innerWidth)); p.y = Math.max(0.04, Math.min(0.96, pega.py + (e.clientY - pega.y) / innerHeight)); aplica(); }, solta = (e) => { if (pega?.id === e.pointerId) { pega = null; salvarConfig(); } };
  addEventListener('pointerdown', desce, true); addEventListener('pointermove', mexe, true); addEventListener('pointerup', solta, true); addEventListener('pointercancel', solta, true);
  const fim = () => { removeEventListener('pointerdown', desce, true); removeEventListener('pointermove', mexe, true); removeEventListener('pointerup', solta, true); removeEventListener('pointercancel', solta, true); removeEventListener('resize', fim); escolhe(null); document.body.classList.remove('arrumando'); dica.hidden = escondida; dica.querySelector('span').textContent = lido; b.remove(); salvarConfig(); aplica(); }; addEventListener('resize', fim);
  q('[data-t]').addEventListener('input', (e) => { garante(sel).s = +e.target.value; aplica(); }); q('[data-o]').addEventListener('input', (e) => { config.opacidade = +e.target.value; aplica(); }); q('[data-esc]').addEventListener('click', () => { const p = garante(sel); p.o = p.o ? 0 : 1; escolhe(sel); aplica(); }); q('[data-ok]').addEventListener('click', () => { som('clique'); fim(); });
  q('[data-esp]').addEventListener('click', () => { const ks = Object.keys(ITENS).filter((k) => el(k) && k !== 'falar' && k !== 'gestos'), c = Object.fromEntries(ks.map((k) => [k, garante(k)])); for (const k of ks) c[k].x = 1 - c[k].x; aplica(); salvarConfig(); }); const outro = (t) => { l = config.botoes[m]; escolhe(null); q('[data-t]').disabled = q('[data-esc]').disabled = true; q('[data-n]').textContent = t; ui.teclas(); ui._runas(); aplica(); q('[data-des]').hidden = config.botoesAntes?.m !== m; q('[data-peq]').hidden = m !== 'deitado' || config.modelo === 'pequenos'; som('clique'); };
  q('[data-fab]').addEventListener('click', () => { usarModelo(null); outro('De fábrica. Se foi sem querer, toque em Desfazer'); }); q('[data-peq]').addEventListener('click', () => { usarModelo('pequenos'); outro('Tudo pequeno à direita, com um botão para cada runa'); });
  q('[data-des]').addEventListener('click', () => { const a = config.botoesAntes; config.botoes[m] = a.l; config.modelo = a.modelo; config.botoesAntes = null; salvarConfig(); outro('Voltou como estava'); }); q('[data-des]').hidden = config.botoesAntes?.m !== m; q('[data-peq]').hidden = m !== 'deitado' || config.modelo === 'pequenos';
}
export { etiqueta };
