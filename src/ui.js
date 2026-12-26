// Tela do jogo: barras, botoes, minimapa, avisos e os numeros que saltam. Os paineis ficam em paineis.js.
import * as THREE from 'three';
import { aplicarBotoes } from './ajusteControles.js';
import { som } from './audio.js';
import { CORES } from './aventura.js';
import { Cena } from './cena.js';
import { etiqueta, toque } from './controles.js';
import { ARENA, CLASSES, EMOTES, HABILIDADES, LUGARES, NIVEL_ESPACO, NIVEL_MAX, RARIDADES } from './dados.js';
import { marcadores, proximoPasso } from './diario.js';
import { noFundo } from './historia/lugares.js';
import { desenho } from './desenhos.js';
import { icone } from './icones.js';
import { MISSOES, andamento, ativas, nomeProprio } from './missoes.js';
import { desenharMapa } from './mundo.js';
import { IMOVEIS, temCasa } from './casas.js';
import { PAINEIS, TITULOS } from './paineis.js';
import { visualDe } from './personagem.js';
import { LUGAR } from './pontos.js';
import { classeDe, xpPara } from './regras.js';
import { retrato } from './retrato.js';
import { config } from './save.js';
import { ligarTelas } from './telas.js';
import { CASAS, altura, dentroDeCasa, PODIO } from './terreno.js';

export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const num = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} mi` : n >= 1e4 ? `${(n / 1e3).toFixed(1)} mil` : Math.round(n).toLocaleString('pt-BR'));
const $ = (s, r = document) => r.querySelector(s), _v = new THREE.Vector3();
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
/** Botao de macro: iniciais das palavras, ou o comeco do nome. */
const sigla = (n) => { const p = n.trim().split(/\s+/); return (p.length > 1 ? p.map((x) => x[0]).join('').toUpperCase() : p[0]).slice(0, 3); };
const ACOES = [['mochila', 'Backpack', 'Mochila'], ['habilidades', 'BookOpen', 'Habilidades'], ['missoes', 'ScrollText', 'Diário'], ['mapa', 'Mapa', 'Mapa'], ['grupo', 'Users', 'Grupo'], ['ranking', 'Trophy', 'Ranking'], ['config', 'Settings', 'Ajustes']];
const MAIS = ['habilidades', 'grupo', 'ranking', 'config'];
const FONTE = '"Baloo 2 Variable", system-ui, sans-serif', ESTILO = { dano: ['#ffffff', 19], critico: ['#ffd24a', 29], sofrido: ['#ff6a5a', 22], cura: ['#8fe08a', 20], xp: ['#c9b3ff', 16], ouro: ['#ffd76a', 16], fraco: ['#ffa03c', 25], resiste: ['#a9b0b8', 15] };

/** Quanto o nome precisa subir quando a pessoa esta montada. */
const altoSela = (c) => (c ? c.m.sela[0] * c.m.escala + (c.m.voa || 0) - 0.4 + c.pulo : 0);
export class UI {
  constructor(raiz, jogo) {
    this.raiz = raiz; this.jogo = jogo; jogo.ui = this; this.aberto = null; this.nums = []; this.sujo = true; this.toque = toque; document.body.classList.toggle('toque', toque);
    raiz.append(el(`<div id="hud" hidden>
      <canvas id="sobre"></canvas><div id="chefe" hidden><b></b><div class="barra"><i></i></div></div>
      <button id="ficha" data-abrir="mochila" aria-label="Abrir ficha do personagem"><span class="foto"><img alt=""><em></em></span><span class="dados"><b class="nome"></b>
        <span class="barra vida"><s></s><i></i><u></u></span><span class="barra mana"><i></i><u></u></span><span class="barra xp"><i></i></span></span></button><div id="ativos"></div>
      <div id="canto"><div id="minimapa"><canvas width="264" height="264"></canvas><b></b></div><div id="menu">${ACOES.map(([p, i, n]) => `<button data-abrir="${p}" data-nome="${n}" aria-label="${n}" ${MAIS.includes(p) ? 'class="extra"' : ''}>${icone(i)}<i class="ponto" hidden></i></button>`).join('')}<button id="mais" aria-label="Mais botões" aria-expanded="false">${icone('Menu')}<i class="ponto" hidden></i></button></div>${jogo.ctl.prende ? `<button id="travar" aria-pressed="false" aria-label="Travar o mouse na câmera">${icone('Mouse')}<span>Travar mouse</span><kbd data-k="travar"></kbd></button>` : ''}<button id="montar" hidden aria-pressed="false">${icone('PawPrint')}<span>Montar</span><kbd data-k="montar"></kbd></button><div id="tarefas"></div></div>
      <div id="chat"><div class="linhas" role="log" aria-live="polite"></div><form hidden><input maxlength="160" placeholder="Falar com o grupo" aria-label="Mensagem para o grupo"><button aria-label="Enviar">${icone('Send')}</button></form></div>
      <button id="falar" aria-label="Conversar">${icone('MessageCircle')}</button><button id="gestos" aria-label="Gestos">${icone('Laugh')}</button><div id="emotes" hidden>${Object.entries(EMOTES).map(([k, n]) => `<button data-emote="${k}">${n}</button>`).join('')}</div>
      <div id="acoes"><div class="pocoes">${[0, 1, 2].map((i) => `<button class="slot pocao" data-pocao="${i}" aria-label="Poção ${i + 1}"><span></span><u></u><kbd data-k="pocao${i}"></kbd></button>`).join('')}</div><div class="habs">${[0, 1, 2, 3].map((i) => `<button class="slot hab" data-hab="${i}" aria-label="Habilidade ${i + 1}"><span></span><u></u><kbd data-k="hab${i}"></kbd></button>`).join('')}<button class="slot forte" data-forte aria-label="Golpe especial da arma"><span></span><u></u><kbd data-k="forte"></kbd></button></div><div id="macros"></div></div><div id="meia" aria-hidden="true"></div>
      <button id="atacar" aria-label="Atacar">${icone('Swords')}</button><button id="esquivar" aria-label="Esquivar">${icone('Wind')}<i></i></button><div id="alavanca" aria-hidden="true"><i></i></div>
      <i id="mirinha" aria-hidden="true"></i><button id="dica" hidden><kbd data-k="interagir"></kbd><span></span></button><div id="ganhos"></div><div id="lugar"><b></b><span></span></div></div>`), el('<div id="avisos" role="status"></div>'), el('<div id="banner" role="status" hidden><b></b><span></span></div>'), el('<div id="queda" hidden><h2>Você caiu</h2><p></p><button class="bt forte" data-voltar>Voltar para casa</button></div>'), el(`<section id="painel" hidden aria-modal="true" role="dialog"><nav class="trilho" aria-label="Telas">${ACOES.map(([p, i, n]) => `<button data-abrir="${p}" aria-label="${n}">${icone(i)}</button>`).join('')}</nav><header><h2></h2><button class="fecha" aria-label="Fechar">${icone('X')}</button></header><div class="corpo"></div></section>`));
    this.hud = $('#hud'); this.painel = $('#painel'); this.corpo = $('.corpo', this.painel); this.sobre = $('#sobre'); this.g = this.sobre.getContext('2d'); this.mini = $('#minimapa canvas').getContext('2d');
    raiz.addEventListener('click', (e) => this._clique(e)); this.painel.addEventListener('input', (e) => this._entrada(e)); this.painel.addEventListener('change', (e) => this._entrada(e, true)); $('.fecha', this.painel).addEventListener('click', () => this.fechar());
    $('#chat form').addEventListener('submit', (e) => { e.preventDefault(); const i = e.target[0]; jogo.chat(i.value); i.value = ''; i.blur(); e.target.hidden = true; }); $('#chat input').addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.target.blur(); $('#chat form').hidden = true; } e.stopPropagation(); });
    const c = jogo.ctl; c.botao($('#atacar'), () => { c.ataque = true; }, () => { c.ataque = false; }, true); c.botao($('#esquivar'), () => jogo.esquivar()); c.alavanca($('#alavanca'), $('#alavanca i'), $('#meia')); jogo.palco = new Cena(raiz, jogo); ligarTelas(this, raiz); this.teclas();
    for (const b of raiz.querySelectorAll('.slot')) c.botao(b, () => (b.dataset.hab ? jogo.usarHab(+b.dataset.hab) : b.dataset.pocao ? jogo.beber(+b.dataset.pocao) : jogo.usarForte()));
    addEventListener('resize', () => this._tamanho()); this._tamanho(); c.aoTravar = (v) => { document.body.classList.toggle('mouse-preso', v); const b = $('#travar'); if (b) { b.setAttribute('aria-pressed', v); $('span', b).textContent = v ? 'Mouse travado' : 'Travar mouse'; } if (v && !this._avisouMouse) { this._avisouMouse = true; this.aviso(`Câmera presa no mouse. Para soltar: ${[etiqueta('travar'), 'Esc'].filter(Boolean).join(' ou ')}`); } };
  }
  /** Liga ou desliga a camera presa no mouse, pelo botao ou pela tecla. */
  travarMouse() { const c = this.jogo.ctl; if (!c.prende) return this.aviso('Só funciona no computador, com mouse', 'ruim'); som('clique'); if (!c.travar()) this.aviso('Mouse solto'); document.activeElement?.blur?.(); }
  /** Etiquetas das teclas e botoes de macro: refeito quando a pessoa troca os controles. */
  teclas() {
    for (const k of this.hud.querySelectorAll('kbd[data-k]')) { const t = etiqueta(k.dataset.k); k.textContent = t; k.hidden = !t; } for (const b of this.hud.querySelectorAll('#menu [data-abrir]')) { const t = etiqueta(b.dataset.abrir === 'config' ? 'fechar' : b.dataset.abrir); b.title = `${b.dataset.nome}${t ? ` (${t})` : ''}`; }
    const m = $('#macros'); m.innerHTML = config.macros.map((x, i) => (x.tela === false ? '' : `<button class="slot macro" data-macro="${i}" aria-label="Macro ${esc(x.nome)}"><span>${esc(sigla(x.nome))}</span><u></u>${x.tecla ? `<kbd>${esc(etiqueta(`macro${i}`))}</kbd>` : ''}</button>`)).join(''); for (const b of m.children) this.jogo.ctl.botao(b, () => this.jogo.macro(config.macros[+b.dataset.macro])); aplicarBotoes(this);
  }
  _tamanho() { const r = Math.min(2, devicePixelRatio || 1); this.esc = r; this.sobre.width = innerWidth * r; this.sobre.height = innerHeight * r; document.body.classList.toggle('deitado', innerWidth > innerHeight && innerHeight < 520); if (this.hud) aplicarBotoes(this); }
  entrar() { this.hud.hidden = false; this.mapa ||= desenharMapa(); this.marcar(); $('#queda').hidden = true; }
  sair() { this.fechar(); this.limparTelas(); this.hud.hidden = true; $('#queda').hidden = true; $('#chat .linhas').textContent = ''; this.nums = []; }
  marcar() { this.sujo = true; if (this.aberto) this.refaz = true; }

  // ---------------------------------------------------------------- paineis
  abrir(nome, extra = {}) {
    if (!PAINEIS[nome] || this.jogo.emCena) return; this.jogo.ctl.destravar(); if (this.aberto === nome && !extra.fica) return this.fechar(); if (this.aberto) PAINEIS[this.aberto].fim?.(this, this.jogo, this.est); this.est = { ...extra }; this.aberto = nome; this.painel.hidden = false; document.body.classList.add('com-painel'); this.painel.className = `p-${nome}`; this.maisBotoes(false); { const meu = ACOES.some(([p]) => p === nome); $('.trilho', this.painel).hidden = !meu; if (meu) for (const b of $('.trilho', this.painel).children) b.setAttribute('aria-current', b.dataset.abrir === nome); } $('h2', this.painel).textContent = TITULOS[nome] || ''; this.jogo.ctl.ataque = false; this.corpo.scrollTop = 0; som('clique'); this.jogo.vitrine = nome === 'visual' ? 'corpo' : null; this._recuo(nome === 'visual'); this.redesenhar(); $('.fecha', this.painel).focus({ preventScroll: true });
  }
  redesenhar() { if (!this.aberto) return; this.refaz = false; const p = PAINEIS[this.aberto], y = this.corpo.scrollTop, rol = [...this.corpo.querySelectorAll('[data-rola]')].map((x) => x.scrollTop); this.corpo.innerHTML = p.html(this, this.jogo, this.est); this.corpo.scrollTop = y; this.corpo.querySelectorAll('[data-rola]').forEach((x, i) => { x.scrollTop = rol[i] || 0; }); p.depois?.(this, this.jogo, this.est, this.corpo); }
  fechar() { if (!this.aberto) return; PAINEIS[this.aberto].fim?.(this, this.jogo, this.est); this.aberto = null; this.painel.hidden = true; document.body.classList.remove('com-painel'); this.jogo.vitrine = null; this._recuo(false); this.jogo.salvar(); document.activeElement?.blur?.(); if (config.travarMouse && this.jogo.ctl.livre()) this.jogo.ctl.prender(); }
  /** Celular deitado: os botoes menos usados ficam guardados atras de um so. */
  maisBotoes(v = !document.body.classList.contains('menu-aberto')) { document.body.classList.toggle('menu-aberto', v); $('#mais').setAttribute('aria-expanded', v); if (!v) $('#emotes').hidden = true; }
  _recuo(v) { const c = this.jogo.camera, w = innerWidth, h = innerHeight; if (!v) c.clearViewOffset(); else if (w > h) c.setViewOffset(w, h, w * 0.19, 0, w, h); else c.setViewOffset(w, h, 0, h * 0.24, w, h); }
  _clique(e) {
    if (document.body.classList.contains('arrumando')) return; const b = e.target.closest('button, [data-a]'); if (!b) return; const d = b.dataset;
    if (d.abrir) return this.abrir(d.abrir); if (d.emote) { this.jogo.emote(d.emote); $('#emotes').hidden = true; return; } if (b.id === 'gestos') { $('#emotes').hidden = !$('#emotes').hidden; return; } if (b.id === 'mais') return this.maisBotoes(); if (b.id === 'falar') return this.escrever(); if (b.id === 'travar') return this.travarMouse(); if (b.id === 'montar') { document.activeElement?.blur?.(); return this.jogo.montar(); } if (b.id === 'dica') return this.jogo.interagir(); if (d.voltar !== undefined) return this.jogo.voltarParaVila();
    if (d.a && this.aberto && this.painel.contains(b)) { const f = PAINEIS[this.aberto].acoes?.[d.a]; if (f && !b.disabled && b.tagName !== 'INPUT' && b.tagName !== 'SELECT') { const r = f(this, this.jogo, this.est, d.v, b); if (r !== false) this.redesenhar(); } }
  }
  _entrada(e, fim) { const d = e.target.dataset; if (!d.a || !this.aberto) return; const f = PAINEIS[this.aberto].acoes?.[d.a]; if (!f) return; const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value, r = f(this, this.jogo, this.est, d.v, e.target, v); if (r !== false && fim && e.type === 'change') this.redesenhar(); }
  escrever() { if (!this.jogo.ligado) return; const f = $('#chat form'); f.hidden = false; f[0].focus(); }

  // ---------------------------------------------------------------- avisos
  aviso(t, tipo = '') { const l = $('#avisos'); if ([...l.children].some((x) => x.textContent === t && !x.classList.contains('sai'))) return; const a = el(`<div class="aviso ${tipo}">${esc(t)}</div>`); l.append(a); while (l.children.length > 3) l.firstChild.remove(); setTimeout(() => { a.classList.add('sai'); setTimeout(() => a.remove(), 300); }, 3200); }
  /** Convite de outro jogador, com sim e nao. Sem argumento, some. */
  convite(c) {
    this.cartaConvite?.remove(); this.cartaConvite = null; if (!c) return; const s = this.jogo.social, k = etiqueta('interagir'); const a = this.cartaConvite = el(`<div id="convite" role="alertdialog" aria-label="Convite"><span class="quad">${icone(c.tipo === 'duelo' ? 'Swords' : 'Handshake')}</span><div><b>${esc(c.nome)}</b><p>${esc(c.texto)}</p></div><button class="bt forte" data-c="sim">Aceitar${k && !toque ? ` <kbd>${k}</kbd>` : ''}</button><button class="bt" data-c="nao">Agora não</button></div>`);
    a.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; som('clique'); b.dataset.c === 'sim' ? s.aceitar() : s.recusar(); }); document.body.append(a);
  }
  banner(t, s = '') { const b = $('#banner'); $('b', b).textContent = t; $('span', b).textContent = s; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(this._ban); this._ban = setTimeout(() => { b.hidden = true; }, 3600); }
  lugar(n, nivel, sub) { const l = $('#lugar'); $('b', l).textContent = n; $('span', l).textContent = sub || (nivel ? `Nível ${nivel}` : ''); l.classList.remove('vai'); void l.offsetWidth; l.classList.add('vai'); }
  mensagem(nome, t) { const l = $('#chat .linhas'), m = el(`<p>${nome ? `<b>${esc(nome)}</b> ` : ''}${esc(t)}</p>`); if (!nome) m.className = 'sis'; l.append(m); while (l.children.length > 40) l.firstChild.remove(); l.scrollTop = 1e6; l.classList.add('viva'); clearTimeout(this._cht); this._cht = setTimeout(() => l.classList.remove('viva'), 9000); }
  ganho(t, cor, id) { const g = $('#ganhos'), a = el(`<div>${id ? desenho(id) : `<i style="background:${esc(cor)}"></i>`}${esc(t)}</div>`); g.append(a); while (g.children.length > 5) g.firstChild.remove(); setTimeout(() => a.remove(), 2600); }
  itemNovo(i) { const r = RARIDADES[i.raridade]; this.ganho(i.nome, r.cor); if (i.raridade >= 3) this.banner(i.nome, `Item ${r.nome.toLowerCase()}!`); this.novidade = true; this.marcar(); }
  falaHab(n) { if (!n) return; const e = this.jogo.eu; this.numero(e.x, e.y + 2.1, e.z, n, 'xp', '#ffe7b0'); }
  dica(t) { const d = $('#dica'); if (d.dataset.t === (t || '')) return; d.dataset.t = t || ''; d.hidden = !t; $('span', d).textContent = t || ''; }
  caiu(v) { const q = $('#queda'); q.hidden = !v; if (v) $('p', q).textContent = this.jogo.outros.size ? 'Um amigo pode te levantar chegando perto de você.' : 'Descanse um pouco e tente de novo. Subir de nível e trocar de equipamento ajuda.'; }
  numero(x, y, z, t, tipo, cor) { if (this.nums.length > 60) this.nums.shift(); this.nums.push({ x, y, z, t: String(t), tipo, cor, k: 0, dx: (Math.random() - 0.5) * 34 }); }

  // ---------------------------------------------------------------- cada quadro
  quadro(dt) {
    const j = this.jogo, e = j.eu, f = j.ficha, h = j.heroi; this.q = (this.q || 0) + 1; if (this.sujo) { this.sujo = false; this._hud(); } if (this.refaz && this.q % 12 === 0 && !this.corpo.contains(document.activeElement?.closest('input, select, textarea'))) this.redesenhar();
    if (this.q % 2 === 0) {
      const S = (s, p) => { const x = $(s); if (x.style.width !== p) x.style.width = p; }; S('#ficha .vida i', `${(e.vida / f.vidaMax) * 100}%`); S('#ficha .vida s', `${Math.min(100, (e.escudo / f.vidaMax) * 100)}%`); S('#ficha .mana i', `${(e.mana / f.manaMax) * 100}%`); $('#ficha .vida u').textContent = `${Math.ceil(e.vida)} / ${f.vidaMax}`; $('#ficha .mana u').textContent = `${Math.floor(e.mana)} / ${f.manaMax}`;
      this.hud.querySelectorAll('.slot.hab').forEach((b, i) => { const id = h.barra[i], d = HABILIDADES[id], r = d ? (e.recargas[id] || 0) - j.t : 0, tot = d ? d.recarga * (1 - 0.04 * ((h.habilidades[id] || 1) - 1)) : 1; this._rel(b, r, tot); b.classList.toggle('semmana', !!d && e.mana < d.mana); }); this._rel($('#acoes .forte'), (e.recargas.forte || 0) - j.t, 5); $('#esquivar i').style.setProperty('--k', e.esquivas / 2);
    }
    if (this.q % 5 === 0) { this._mapinha(); this._ativos(); const du = j.social.duelo && j.outros.get(j.social.duelo.id), c = du ? j.social.alvoDe(du) : j.chefe, x = $('#chefe'); x.classList.toggle('rival', !!du); x.hidden = !c; if (c) { $('b', x).textContent = du ? `${du.info?.nome} · nível ${du.nivel || 1}` : c.d.rig === 'serpente' ? c.d.nome : `${j.aventura.nomeInimigo(c)} · nível ${c.nivel}`; x.classList.toggle('calmo', !!c.preso); $('i', x).style.width = `${(c.vida / c.vidaMax) * 100}%`; x.classList.toggle('furia', !!c.furia); } }
    this._sobre(dt);
  }
  _rel(b, r, tot) { const k = r > 0 ? r / tot : 0; if (b._k === k) return; b._k = k; b.style.setProperty('--cd', k); $('u', b).textContent = r > 0 ? (r > 1 ? Math.ceil(r) : r.toFixed(1)) : ''; }
  _hud() { { const b = $('#montar'), on = !!this.jogo.eu.monta; b.hidden = !this.jogo.heroi.montarias?.usa; b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'Descer' : 'Montar'; }
    const h = this.jogo.heroi, f = this.jogo.ficha; if (!h) return; { const n = [...h.nome], k = noFundo(this.jogo.eu.x) ? this.jogo.aventura.letras : 0; $('#ficha .nome').textContent = n.map((c, i) => (i >= n.length - k ? '·' : c)).join(''); } $('#ficha em').textContent = h.nivel; $('#ficha .xp i').style.width = h.nivel >= NIVEL_MAX ? '100%' : `${(h.xp / xpPara(h.nivel)) * 100}%`;
    const v = visualDe(h), k = JSON.stringify([h.aparencia, v]); if (k !== this._kf) { this._kf = k; setTimeout(() => { $('#ficha img').src = retrato(h.aparencia, { ...v, arma: null, mao2: null }); }, 30); }
    this.hud.querySelectorAll('.slot.hab').forEach((b, i) => { const d = HABILIDADES[h.barra[i]], livre = h.nivel >= NIVEL_ESPACO[i], sabe = h.habilidades[h.barra[i]]; $('span', b).innerHTML = icone(!livre ? 'Lock' : d?.icone || 'Plus'); b.classList.toggle('trancado', !livre || !sabe); b.title = d ? `${d.nome}${livre ? '' : ` (nível ${NIVEL_ESPACO[i]})`}` : 'Vazio'; b.style.setProperty('--cor', d?.cor || '#ffd9a0'); });
    const fo = $('#acoes .forte'), ar = f.arma.forte; $('span', fo).innerHTML = icone('Star'); fo.title = ar?.nome || ''; this.hud.querySelectorAll('.slot.pocao').forEach((b, i) => { const p = h.pocoes[h.cinto[i]]; $('span', b).innerHTML = p ? icone('FlaskConical') : ''; $('u', b).textContent = p ? p.qtd : ''; b.style.setProperty('--cor', p?.cor || '#6b6258'); b.classList.toggle('vazio', !p); b.title = p?.nome || 'Vazio: escolha na mochila'; });
    const hi = h.hist, at = ativas(hi), seg = hi.segue && MISSOES.get(hi.segue), t = []; if (seg && hi.ativas[seg.id]) { const a = andamento(h, seg.id); t.push(`<div class="segue" style="--cor:${CORES[seg.tipo]}"><b>${esc(seg.nome)}</b>${esc(a.texto)}${a.conta ? `<span>${a.conta}</span>` : ''}</div>`); } else if (seg) t.push(`<div class="segue" style="--cor:${CORES[seg.tipo]}"><b>${esc(seg.nome)}</b>Alguém quer falar com você</div>`);
    const p = proximoPasso(h); if (p && p.m !== seg && !(seg && ['principal', 'ligada'].includes(seg.tipo))) t.push(`<div class="segue" style="--cor:${CORES[p.m.tipo]}"><b>${esc(p.m.nome)}</b>${esc(p.texto)}</div>`); const resto = at.filter((m) => m !== seg).length; if (resto) t.push(`<div class="resto">+${resto} no diário</div>`);
    for (const m of h.missoes) t.push(`<div class="${m.feito >= m.n ? 'pronta' : ''}">${esc(m.texto)}<span>${m.feito >= m.n ? 'volte à guilda' : `${m.feito}/${m.n}`}</span></div>`); $('#tarefas').innerHTML = t.join('');
    const P = (n, v2) => { $(`#menu [data-abrir=${n}] .ponto`).hidden = !v2; }; P('habilidades', h.pontosAtributo > 0 || h.pontosHabilidade > 0); P('mochila', this.novidade); P('grupo', this.jogo.rede.online); $('#mais .ponto').hidden = !(h.pontosAtributo > 0 || h.pontosHabilidade > 0); document.body.classList.toggle('na-sala', !!this.jogo.rede.online);
  }
  _ativos() { const j = this.jogo, l = j.eu.ativos.map((a) => `<span style="--cor:${esc(a.cor || '#ffd24a')}" title="${esc(a.nome)}">${icone(a.icone || 'Sparkles')}<u>${Math.ceil(a.ate - j.t)}</u></span>`), s = j.eu.status; for (const [k, i, c] of [['fogo', 'Flame', '#ff8a3c'], ['veneno', 'Droplets', '#8ad14f'], ['gelo', 'Snowflake', '#9be0ff']]) if (s[k]) l.push(`<span class="ruim" style="--cor:${c}">${icone(i)}</span>`); const t = l.join(''); if (t !== this._at) { this._at = t; $('#ativos').innerHTML = t; } }
  _mapinha() {
    const j = this.jogo, e = j.eu, g = this.mini, T = 264, Z = 2.6, casa = dentroDeCasa(e.x), o = casa ? j.foraDaCasa() : e; g.save(); g.clearRect(0, 0, T, T); g.beginPath(); g.arc(T / 2, T / 2, T / 2 - 3, 0, 7); g.clip(); g.fillStyle = '#26364a'; g.fillRect(0, 0, T, T); if (noFundo(e.x)) { g.fillStyle = '#120a18'; g.fillRect(0, 0, T, T); } else if (this.mapa) { g.imageSmoothingEnabled = true; const w = T / Z; g.drawImage(this.mapa, o.x / 2 + 210 - w / 2, o.z / 2 + 210 - w / 2, w, w, 0, 0, T, T); }
    const P = (x, z) => [T / 2 + ((x - o.x) / 2) * Z, T / 2 + ((z - o.z) / 2) * Z], bola = (x, z, r, c, b, borda) => { let [a, d] = P(x, z); if (borda) { const m = Math.hypot(a - T / 2, d - T / 2), L = T / 2 - 14; if (m > L) { a = T / 2 + ((a - T / 2) / m) * L; d = T / 2 + ((d - T / 2) / m) * L; } } g.beginPath(); g.arc(a, d, r, 0, 7); g.fillStyle = c; g.fill(); if (b) { g.lineWidth = 2.5; g.strokeStyle = b; g.stroke(); } };
    for (const l of LUGARES) { bola(l.portal.x, l.portal.z, 6, j.heroi.portais.includes(l.id) ? '#6fd8ff' : '#7a8794', '#10202c'); if (l.chefe) bola(l.x, l.z, 7, '#e0485c', '#2a0d12'); } bola(ARENA.x, ARENA.z, 7, '#c98a3a', '#2a1a0d'); const c = CASAS[e.lote]; bola(c.x, c.z, 6, '#8fe08a', '#12300f'); for (const m of IMOVEIS) if (temCasa(j.heroi, m.id)) bola(m.x, m.z, 6, '#8fe08a', '#12300f'); if (!casa) for (const i of j.inimigos.values()) if (!i.morto) bola(i.x, i.z, i.d.chefe ? 8 : 4, i.bravo ? '#ff5a4a' : '#d9a08a'); for (const p of j.outros.values()) bola(p.x, p.z, 7, '#ffe08a', '#5a3b12', true); for (const m of marcadores(j, 130)) { if (m.r) { const [a, d] = P(m.x, m.z); g.beginPath(); g.arc(a, d, (m.r / 2) * Z, 0, 7); g.fillStyle = `${m.cor}38`; g.fill(); } if (m.s) { const [a, d] = P(m.x, m.z); g.font = `800 27px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#1b1613'; g.strokeText(m.s, a, d); g.fillStyle = m.cor; g.fillText(m.s, a, d); } else bola(m.x, m.z, m.fraco ? 5 : 8, m.cor, m.fraco ? '#1b1613' : '#ffffff', m.borda); }
    g.translate(T / 2, T / 2); g.rotate(Math.PI - (casa ? 0 : e.r)); g.beginPath(); g.moveTo(0, -12); g.lineTo(8, 9); g.lineTo(0, 4); g.lineTo(-8, 9); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#1b1613'; g.stroke(); g.restore(); const hr = j.mundo.hora() * 24, t = `${String(Math.floor(hr)).padStart(2, '0')}:${String(Math.floor((hr % 1) * 6) * 10).padStart(2, '0')}`; if ($('#minimapa b').textContent !== t) $('#minimapa b').textContent = t;
  }
  _sobre(dt) {
    const j = this.jogo, g = this.g, W = innerWidth, H = innerHeight, cam = j.camera, e = j.eu, nivel = j.heroi.nivel; g.setTransform(this.esc, 0, 0, this.esc, 0, 0); g.clearRect(0, 0, W, H); if (this.aberto === 'visual' || j.palco.ativa || this.tela) return; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const P = (x, y, z) => { _v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); const d = -_v.z; if (d < 0.5) return null; _v.applyMatrix4(cam.projectionMatrix); return [(_v.x * 0.5 + 0.5) * W, (0.5 - _v.y * 0.5) * H, d]; }, T = (t, x, y, tam, cor, peso = 700, borda = 3.5) => { g.font = `${peso} ${tam}px ${FONTE}`; g.lineWidth = borda; g.strokeStyle = 'rgba(20,14,10,.85)'; g.strokeText(t, x, y); g.fillStyle = cor; g.fillText(t, x, y); };
    const barra = (x, y, w, h, k, c, fundo = 'rgba(20,14,10,.75)') => { g.fillStyle = fundo; g.beginPath(); g.roundRect(x - w / 2 - 1.5, y - 1.5, w + 3, h + 3, h); g.fill(); if (k > 0) { g.fillStyle = c; g.beginPath(); g.roundRect(x - w / 2, y, Math.max(h, w * Math.min(1, k)), h, h / 2); g.fill(); } };
    for (const i of j.inimigos.values()) {
      if (i.morto || i.nasce < 0.6 || !(i === j.alvo || i.barraAte > j.t || i.elite || i.bravo) || i.d.chefe) continue; const p = P(i.x, i.y + i.topo + 0.35, i.z); if (!p || p[2] > 34) continue; const w = i.elite ? 74 : 56, df = i.nivel - nivel; barra(p[0], p[1], w, 6, i.vida / i.vidaMax, i.elite ? '#b06bff' : '#e2503f'); T(`${i.elite ? '★ ' : ''}${i === j.alvo || i.elite ? `${nomeProprio(i.id) || i.d.nome} ` : ''}Nv ${i.nivel}`, p[0], p[1] - 9, 13, df >= 4 ? '#ff7a6a' : df >= 2 ? '#ffc06a' : df <= -5 ? '#b8b2a6' : '#fff', 700, 3);
    }
    if (!dentroDeCasa(e.x) && Math.hypot(e.x - PODIO.x, e.z - PODIO.z) < 24) for (let i = 2; i >= 0; i--) { const v = j.podio.v[i], p = v && P(v.x, v.y + 2.32, v.z); if (p) { T(v.g.nome, p[0], p[1] - 14, i ? 15 : 17, LUGAR[i].cor); T(`${num(v.p)} pontos`, p[0], p[1] + 2, 12.5, '#fff', 600, 3); } }
    for (const o of j.outros.values()) { if (dentroDeCasa(o.x) !== dentroDeCasa(e.x) || noFundo(o.x) !== noFundo(e.x)) continue; const p = P(o.x, o.y + 1.95 + altoSela(o.monta), o.z); if (!p || p[2] > 70) continue; T(o.info?.nome || '', p[0], p[1] - 10, 15, LUGAR[o.lugar - 1]?.cor || '#ffe7a8'); barra(p[0], p[1], 56, 5, o.vida / o.vidaMax, o.vivo ? '#7fcf6a' : '#777'); if (!o.vivo) T('Precisa de ajuda!', p[0], p[1] - 28, 14, '#ff8a7a'); if (o.fala?.ate > j.t) this._balao(o.fala.t, p[0], p[1] - 34); }
    if (!dentroDeCasa(e.x)) for (const n of j.aventura.gente) {
      if (!n.b || !n.aqui) continue; const d = Math.hypot(n.x - e.x, n.z - e.z); if (d > 62) continue; const alt = (n.deitado ? 1.1 : n.p.animal ? 1 : 1.95 * n.alto) * (n.escala || 1), p = P(n.x, (n.y || 0) + alt, n.z); if (!p) continue; const sn = j.aventura.sinal(n), fala = n.fala?.ate > j.t; if (d < 15) T(n.nome, p[0], p[1], 15, '#ffd98a');
      if (fala && d < 22) this._balao(n.fala.t, p[0], p[1] - (d < 15 ? 14 : 0)); else if (sn) T(sn.s, p[0], p[1] - (d < 15 ? 25 : 6) + Math.sin(j.t * 4) * 3, d < 25 ? 34 : 26, sn.cor, 800, 6);
    }
    if (j.coleta) this._anel(j.coleta, P, T, barra);
    for (const f of j.aventura.falas) { const p = P(f.x, f.y, f.z); if (p && p[2] < 60) this._balao(f.t, p[0], p[1]); } this._bussola(P, T);
    if (e.fala?.ate > j.t) { const p = P(e.x, e.y + 2, e.z); if (p) this._balao(e.fala.t, p[0], p[1]); }
    this.nums = this.nums.filter((n) => { n.k += dt; if (n.k > 0.95) return false; const p = P(n.x, n.y, n.z); if (!p) return true; const [c, t] = ESTILO[n.tipo] || ESTILO.dano, s = n.k < 0.12 ? 0.6 + (n.k / 0.12) * 0.7 : n.k < 0.22 ? 1.3 - ((n.k - 0.12) / 0.1) * 0.3 : 1; g.globalAlpha = Math.min(1, (0.95 - n.k) * 3.4); T(n.t, p[0] + n.dx * n.k, p[1] - 60 * n.k + 38 * n.k * n.k, t * s, n.cor && n.tipo !== 'critico' ? n.cor : c, 800, 4.5); g.globalAlpha = 1; return true; });
  }
  /** A brincadeira de colher, desenhada em cima do pe: anel que fecha, forca que enche ou agulha na faixa. */
  _anel(k, P, T, barra) {
    const g = this.g, c = k.no, p = P(c.x, c.y + 0.55, c.z); if (!p) return; if (this.toque && k.total < 2.2) T(k.d.dica, innerWidth / 2, document.body.classList.contains('deitado') ? 118 : 245, 15, '#ffe7b0', 700, 4); const x = Math.max(110, Math.min(innerWidth - 110, p[0])), deit = document.body.classList.contains('deitado'), R = this.toque ? 34 : 30, y = Math.max(130, Math.min(innerHeight - (this.toque ? (deit ? 125 : 292) : 130), p[1])), TAU = Math.PI * 2, circulo = (r, cor, l, de = 0, ate = TAU) => { g.beginPath(); g.arc(x, y, Math.max(1, r), de, ate); g.lineWidth = l; g.strokeStyle = cor; g.stroke(); };
    if (k.jogo === 'golpes') {
      const f = k.falta, janela = Math.abs(k.t - k.d.dur / 2) <= 0.15, ok = k.usou && k.pisca > 0.05, ruim = k.usou && k.pisca < -0.05; circulo(R, 'rgba(20,14,10,.6)', 11); circulo(R, ok ? '#ffe07a' : ruim ? '#b9a99a' : janela ? '#fff3b8' : 'rgba(255,250,235,.85)', ok ? 9 : 5);
      if (!k.usou && f > -0.35) { circulo(R + Math.max(-8, f * 46), 'rgba(20,14,10,.55)', 7); circulo(R + Math.max(-8, f * 46), janela ? '#ffcf4a' : '#8fd8ff', 4); } for (let i = 0; i < k.d.n; i++) { g.beginPath(); g.arc(x + (i - (k.d.n - 1) / 2) * 17, y + R + 21, 5.5, 0, TAU); g.fillStyle = i < k.feito ? '#ffcf4a' : 'rgba(20,14,10,.65)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,250,235,.8)'; g.stroke(); }
    } else if (k.jogo === 'puxar') { circulo(R + 4, 'rgba(20,14,10,.7)', 15); circulo(R + 4, k.treme > 0.5 ? '#ffe9a0' : '#ffb84a', 9, -Math.PI / 2, -Math.PI / 2 + TAU * k.feito); T('Puxe!', x, y - R - 25 - k.treme * 5, 19, '#ffe7b0', 800, 5); }
    else { const w = 190, y2 = y - 46, z = k.centro, q = k.d.faixa, certo = k.fase === 'pega' && k.certos, h = 14; barra(x, y2, w, h, 0, ''); g.fillStyle = certo ? '#ffe07a' : '#7fcf6a'; g.beginPath(); g.roundRect(x - w / 2 + (z - q / 2) * w, y2, q * w, h, 5); g.fill(); const a = k.fase === 'joga' ? (k.parou = k.agulha) : k.parou ?? 0; g.beginPath(); g.roundRect(x - w / 2 + a * w - 3.5, y2 - 7, 7, h + 14, 3.5); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#2a1c14'; g.stroke(); }
  }
  /** Losango no objetivo seguido; se ele esta fora da tela, vai para a borda com a distancia. */
  _bussola(P, T) {
    const j = this.jogo, e = j.eu, g = this.g, W = innerWidth, H = innerHeight, c = j.aventura.corrida; if (c) T(c.t.toFixed(1), W / 2, H * 0.2, 44, c.t < 5 ? '#ff7a6a' : '#ffe0a0', 800, 7); if (dentroDeCasa(e.x) || this.aberto) return; const l = j.aventura.alvos().map((a) => ({ ...a, d: Math.hypot(a.x - e.x, a.z - e.z) })).sort((a, b) => a.d - b.d).slice(0, 3), cor = CORES[MISSOES.get(j.heroi.hist.segue)?.tipo] || CORES.principal;
    const deit = document.body.classList.contains('deitado'), L = this.toque ? 34 : 46, R = W - (this.toque && deit ? 268 : L), A = this.toque ? (deit ? 132 : 205) : 60, B = H - (this.toque ? (deit ? 40 : 292) : 150);
    for (const a of l) {
      if (a.d < Math.max(5, (a.r || 0) * 0.8)) continue; const y = altura(a.x, a.z) + 2.6, p = P(a.x, y, a.z); let x, z;
      if (p && p[0] > L && p[0] < R && p[1] > A && p[1] < B) { x = p[0]; z = p[1]; }
      else { const an = Math.atan2(a.x - e.x, a.z - e.z) - j.cam.yaw - Math.PI, sx = -Math.sin(an), sy = -Math.cos(an), k = Math.min((sx > 0 ? R - W / 2 : W / 2 - L) / Math.max(0.01, Math.abs(sx)), (sy > 0 ? B - H / 2 : H / 2 - A) / Math.max(0.01, Math.abs(sy))); x = W / 2 + sx * k; z = H / 2 + sy * k; g.save(); g.translate(x, z); g.rotate(Math.atan2(sy, sx)); g.beginPath(); g.moveTo(23, 0); g.lineTo(13, -8); g.lineTo(13, 8); g.closePath(); g.fillStyle = cor; g.fill(); g.restore(); }
      g.save(); g.translate(x, z); g.rotate(Math.PI / 4); g.fillStyle = cor; g.strokeStyle = '#1b1613'; g.lineWidth = 3; g.beginPath(); g.roundRect(-6.5, -6.5, 13, 13, 3); g.fill(); g.stroke(); g.restore(); T(a.d > 999 ? `${(a.d / 1000).toFixed(1)} km` : `${Math.round(a.d)} m`, x, z + 20, 13, '#fff', 700, 3);
    }
  }
  _balao(t, x, y) { const g = this.g; g.font = `600 14px "Nunito Variable", sans-serif`; const ls = []; let l = ''; for (const p of t.split(' ')) { if (g.measureText(`${l} ${p}`).width > 190 && l) { ls.push(l); l = p; } else l = l ? `${l} ${p}` : p; } ls.push(l); const w = Math.max(...ls.map((q) => g.measureText(q).width)) + 20, h = ls.length * 18 + 10; g.fillStyle = 'rgba(255,250,238,.95)'; g.beginPath(); g.roundRect(x - w / 2, y - h, w, h, 10); g.moveTo(x - 6, y); g.lineTo(x, y + 7); g.lineTo(x + 6, y); g.fill(); g.fillStyle = '#2a1f18'; ls.forEach((q, i) => g.fillText(q, x, y - h + 14 + i * 18)); }
}
export const nomeClasse = (h) => classeDe(h)?.nome || CLASSES[h.classe]?.nome || '';
