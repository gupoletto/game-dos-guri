// Telas cheias da historia: prologo, titulo de capitulo, premio de missao, cortina e creditos.
import { som } from './audio.js';
import { RARIDADES } from './dados.js';
import { icone } from './icones.js';
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), num = (n) => Math.round(n).toLocaleString('pt-BR');

export function ligarTelas(ui, raiz) {
  raiz.insertAdjacentHTML('beforeend', '<div id="capitulo" role="status" hidden><span></span><b></b></div><div id="premios" role="status"></div><div id="cortina" hidden></div><section id="creditos" hidden aria-label="Créditos"></section>');
  const $ = (s) => raiz.querySelector(s), cap = $('#capitulo'), pre = $('#premios'), cor = $('#cortina'), cre = $('#creditos'), fila = []; let ocupado = false;
  // Um aviso grande de cada vez, e nenhum por cima de uma conversa.
  const anda = () => { if (ui.jogo.emCena && fila.length) { ocupado = true; setTimeout(anda, 250); return; } const f = fila.shift(); if (!f) { ocupado = false; return; } ocupado = true; f(); };
  const enfileira = (f) => { fila.push(f); if (!ocupado) anda(); };
  /** O jogo comeca no escuro. */
  ui.prologo = (texto, fim) => { document.body.classList.add('no-escuro'); ui.jogo.palco.tocar(texto, { fim: () => { cor.style.transition = 'none'; cor.style.background = '#000'; cor.style.opacity = 1; cor.hidden = false; document.body.classList.remove('no-escuro'); void cor.offsetWidth; cor.style.transition = ''; cor.style.opacity = 0; setTimeout(() => { if (!ui.tela) cor.hidden = true; }, 1600); som('esquiva'); fim?.(); } }); };
  const faixa = ui.banner.bind(ui); ui.banner = (t, s) => { if (fila.length < 4) enfileira(() => { faixa(t, s); setTimeout(anda, fila.length ? 2300 : 3000); }); };
  const lugar = ui.lugar.bind(ui); ui.lugar = (...a) => { if (!ocupado) lugar(...a); };
  ui.capitulo = ({ nome, sub }) => enfileira(() => { $('#banner').hidden = $('#lugar').hidden = true; cap.children[0].textContent = sub || ''; cap.children[1].textContent = nome; cap.hidden = false; cap.style.animation = 'none'; void cap.offsetWidth; cap.style.animation = ''; setTimeout(() => { cap.hidden = true; anda(); }, 5000); });
  ui.premio = (p) => (ui.toque ? enfileira(() => { cartao(p, 4600); setTimeout(anda, 4800); }) : cartao(p, 6500));
  const cartao = ({ nome, tipo, cor: c, xp, ouro, item, fim }, dura) => {
    const d = document.createElement('div'); d.className = 'premio'; d.style.setProperty('--cor', c); d.innerHTML = `<small>${esc(tipo)}</small><b>${esc(nome)}</b><p><span class="xp">+${num(xp)} xp</span><span class="ouro">${icone('Coins')}${num(ouro)}</span></p>${item ? `<p class="item-novo" style="--cor:${RARIDADES[item.raridade].cor}">${icone('Gift')}${esc(item.nome)}</p>` : ''}${fim ? `<p class="fim">${esc(fim)}</p>` : ''}`;
    pre.append(d); while (pre.children.length > 2) pre.firstChild.remove(); setTimeout(() => { d.classList.add('sai'); setTimeout(() => d.remove(), 400); }, dura);
  };
  /** Fecha a cortina, roda `f` no escuro e abre de novo. Conta no tempo do jogo. */
  ui.cortina = (c, f, abre = 0.7) => { const j = ui.jogo; ui.tela = 'cortina'; cor.style.background = c; cor.style.opacity = 0; cor.hidden = false; void cor.offsetWidth; cor.style.opacity = 1; j.apos(0.55, () => { f?.(); j.apos(0.25, () => { cor.style.transitionDuration = `${abre}s`; cor.style.opacity = 0; ui.tela = null; setTimeout(() => { cor.hidden = !ui.tela; cor.style.transitionDuration = ''; }, abre * 1000 + 60); }); }); };
  ui.creditos = () => {
    const h = ui.jogo.heroi, P = (t, l) => `<h3>${t}</h3><p>${l.join('<br>')}</p>`; ui.tela = 'creditos'; cre.hidden = false; som('fim');
    cre.innerHTML = `<div class="rola"><h2>Game dos Guri</h2><p>uma história sobre não esquecer ninguém</p>${P('Os sete', ['Juca Fartura', 'Damião', 'Rosa do Mato', 'Nino', 'Brás', 'Aurora', `<b>${esc(h.nome)}</b>`])}${P('Ela', [esc(h.hist.cobra || 'Sem nome')])}${P('A vila', ['Mestra Iara', 'Seu Bento', 'Dona Brasa', 'Zé do Saco', 'Capitão Tonho', 'Tuca'])}${P('Pelo caminho', ['Pipoca', 'Nhô Quim', 'Cida e Tião', 'Dona Nevinha', 'Seu Tição', 'Anselmo'])}${P('Sem nenhuma relação com nada disso', ['Seu Nonô', 'Clotilde, a galinha', 'Dr. Pasqual', 'Duda Relâmpago', 'Tobias', 'o outro Tobias', 'Dona Zulmira', 'Conde Valdomiro', 'Prof. Aristides', 'Grubnaldo', 'Neide das Neves', 'Sir Deitado'])}${P('Quem jogou', [`${esc(h.nome)}, nível ${h.nivel}`, `${num(h.abates)} inimigos`, h.mortes === 1 ? '1 queda' : `${num(h.mortes)} quedas`, 'e nenhum amigo esquecido'])}<h2>A mesa continua posta.</h2></div><button class="bt forte">Continuar jogando</button>`;
    cre.querySelector('button').addEventListener('click', () => { cre.hidden = true; ui.tela = null; som('clique'); });
  };
  ui.soIsto = (f) => { fila.length = 0; f(); };
  ui.limparTelas = () => { cap.hidden = cor.hidden = cre.hidden = true; pre.textContent = ''; fila.length = 0; ui.tela = null; document.body.classList.remove('no-escuro'); };
}
