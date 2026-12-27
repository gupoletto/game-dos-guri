// Painel das obras da vila: o que ja existe, o que vem depois, doar, tocar a corneta. E o placar do ataque no alto da tela.
import { som } from './audio.js';
import { MATERIAIS } from './dados.js';
import { icone } from './icones.js';
import { criarObjeto, matFosco } from './modelos.js';
import { fotoDe } from './retrato.js';
import { ESPERA_HORTA, LISTA_OBRAS, OBRAS, TITULOS_VILA, andamentoDa, custoDe, faltaPara, hortaPronta, nivelDa, possoDoar, trava } from './vila.js';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), num = (n) => Math.round(n).toLocaleString('pt-BR');
/** Peca que representa cada obra na foto. */
const PECA = { centro: 'centro', muralha: 'portao', torres: 'torre', quartel: 'quartel', armadilhas: 'estacas', oficina: 'oficina', horta: 'horta' }, GIRO = { centro: 0.5, muralha: 0.45, torres: 0.4, armadilhas: 0.4 };
export const fotoObra = (o, n) => fotoDe(`obra_${o}_${n}`, () => criarObjeto(n || !['quartel', 'oficina', 'horta'].includes(o) ? `${PECA[o]}_${Math.max(1, n)}` : 'cavalete_obra', null, { material: matFosco }), { giro: GIRO[o] ?? 0.45, alto: o === 'centro' ? 0.75 : 0.35, perto: o === 'centro' ? 0.62 : 1 });
const figuraMat = (k) => (k === 'ouro' ? `<i class="cor-ouro">${icone('Coins')}</i>` : `<i style="--cor:${MATERIAIS[k].cor}" class="mat-p"></i>`), nomeMat = (k) => (k === 'ouro' ? 'ouro' : MATERIAIS[k].nome.toLowerCase());

function cartaObra(j, o) {
  const h = j.heroi, v = h.vila, O = OBRAS[o], n = nivelDa(v, o), c = custoDe(v, o), t = trava(v, o), f = faltaPara(v, o), posso = Object.keys(possoDoar(h, o)).length > 0, visto = Math.max(n, j.forte.n[o] || 0);
  const linhas = c ? Object.entries(c).map(([k, q]) => { const deu = q - (f[k] || 0), tem = k === 'ouro' ? h.ouro : h.materiais[k] || 0; return `<span class="pede ${deu >= q ? 'ok' : tem >= f[k] ? 'da' : ''}" title="Você tem ${num(tem)}">${figuraMat(k)}<b>${num(deu)}/${num(q)}</b><small>${nomeMat(k)}</small></span>`; }).join('') : '';
  return `<div class="cart obra ${c ? '' : 'cheia'}" data-obra="${o}"><img src="${fotoObra(o, visto)}" alt=""><div><b>${esc(O.nome)}</b><span class="est" aria-label="Nível ${n} de ${O.niveis.length}">${O.niveis.map((_, i) => `<i class="${i < n ? 'cheio' : ''}"></i>`).join('')}</span><p>${esc(n ? O.faz[n - 1] : O.dito)}</p>${visto > n ? `<p class="nota">Nesta sala aparece no nível ${visto}, de quem está com você.</p>` : ''}${c ? `<p class="vem"><b>${n ? `Nível ${n + 1}` : 'Construir'}:</b> ${esc(O.faz[n])}</p><div class="pedidos">${linhas}</div>${andamentoDa(v, o) > 0 ? `<div class="uso"><i style="width:${Math.round(andamentoDa(v, o) * 100)}%"></i></div>` : ''}<button class="bt ${posso && !t ? 'forte' : ''}" data-a="doar" data-v="${o}" ${t || !posso ? 'disabled' : ''}>${icone('Hammer')}${t ? esc(t) : posso ? 'Doar o que tenho' : 'Falta material'}</button>` : '<p class="vem"><b>Obra completa!</b></p>'}</div></div>`;
}
export const PAINEL_OBRAS = {
  html: (ui, j, e) => {
    const h = j.heroi, v = h.vila, n = nivelDa(v, 'centro'), nv = (e.n ||= h.nivel), c = j.forte.c, ordem = e.obra ? [e.obra, ...LISTA_OBRAS.filter((o) => o !== e.obra)] : LISTA_OBRAS, mats = ['madeira', 'pedra', 'minerio', 'cristal', 'essencia'].map((k) => `<span class="tenho">${figuraMat(k)}${num(h.materiais[k] || 0)} ${nomeMat(k)}</span>`).join('');
    const horta = nivelDa(v, 'horta') ? `<p class="nota">${hortaPronta(v, Date.now()) ? 'A horta está pronta para colher!' : `Próxima colheita da horta em ${Math.ceil((ESPERA_HORTA - (Date.now() - v.colheu)) / 60e3)} min`}</p>` : '';
    return `<div class="redeas"><b>${TITULOS_VILA[n]}</b><span>${n < 5 ? `Próximo passo: ${TITULOS_VILA[n + 1]}` : 'A maior fortaleza da região'} · ${v.vitorias} ${v.vitorias === 1 ? 'defesa vencida' : 'defesas vencidas'}${v.recorde ? ` · recorde nível ${v.recorde}` : ''}</span></div><div class="tenhos"><span class="tenho">${figuraMat('ouro')}${num(h.ouro)}</span>${mats}</div>${horta}
      <div class="lista obras">${ordem.map((o) => cartaObra(j, o)).join('')}</div>
      <h4>Defender a vila</h4><p>Toque a corneta e invasores vêm pelos portões. Quem defende ganha ouro, experiência, item e material para as obras. Se a praça cair, nada é perdido: a vila se conserta sozinha.</p>
      ${c ? '<p class="espera">Tem ataque acontecendo agora!</p>' : `<label class="linha"><span>Nível dos invasores: <b data-n>${nv}</b></span><input type="range" min="1" max="${Math.min(50, h.nivel + 6)}" step="1" value="${nv}" data-a="nivel"></label>${nivelDa(j.forte, 'muralha') ? '' : '<p class="nota">Sem muralha eles entram andando. Levante a muralha antes!</p>'}<button class="bt forte" data-a="tocar" data-v="1">${icone('Megaphone')}Tocar a corneta</button>`}
      <label class="linha chave"><span>Ataques de surpresa <small>de vez em quando, com a muralha de pé</small></span><input type="checkbox" data-a="sossego" ${v.sossego ? '' : 'checked'}></label>`;
  },
  acoes: {
    doar: (ui, j, e, o) => { e.obra = null; const r = j.forte.doar(o); if (r) { som('erro'); ui.aviso(r, 'ruim'); } },
    nivel: (ui, j, e, v, el, x) => { e.n = +x; ui.corpo.querySelector('[data-n]').textContent = x; return false; },
    tocar: (ui, j, e) => { ui.fechar(); j.forte.tocar(e.n); return false; },
    sossego: (ui, j) => { j.heroi.vila.sossego = !j.heroi.vila.sossego; j.salvar(); return false; },
  },
};

// ------------------------------------------------------------------ placar do ataque
const LETRA = { norte: 'N', leste: 'L', sul: 'S', oeste: 'O' };
export const HTML_CERCO = `<div id="cerco" role="status" hidden><b></b><div class="vidas"><span class="praca" title="Praça">${icone('Landmark')}<i></i></span></div><button class="bt forte" data-voltar>${icone('Shield')}Voltar para a vila</button></div>`;
/** Refaz so o que mudou, umas dez vezes por segundo. */
export function placarDoCerco(ui, raiz, portoes) {
  const j = ui.jogo, c = j.forte?.c, x = raiz.querySelector('#cerco'); if (x.hidden !== !c) { x.hidden = !c; document.body.classList.toggle('com-cerco', !!c); } if (!c) return;
  const n = j.forte.n.muralha, v = x.querySelector('.vidas'); if (v._n !== n) { v._n = n; v.querySelectorAll('.porta').forEach((q) => q.remove()); if (n) portoes.forEach((p) => v.insertAdjacentHTML('beforeend', `<span class="porta" title="${p.nome}"><u>${LETRA[p.id]}</u><i></i></span>`)); }
  const t = !c.luta ? `Ataque em ${c.seg} s` : c.seg && !c.restam ? `Onda ${c.onda + 1} de ${c.de} em ${c.seg} s` : `Onda ${c.onda} de ${c.de} · ${c.restam} ${c.restam === 1 ? 'invasor' : 'invasores'}`, b = x.querySelector('b'); if (b.textContent !== t) b.textContent = t;
  const p = v.querySelector('.praca'); p.style.setProperty('--k', c.praca / 100); p.classList.toggle('perigo', c.praca < 35); v.querySelectorAll('.porta').forEach((q, i) => { q.style.setProperty('--k', c.portoes[i] / 100); q.classList.toggle('caiu', c.portoes[i] <= 0); q.classList.toggle('vez', c.portas.includes(i)); });
  x.querySelector('button').hidden = Math.hypot(j.eu.x, j.eu.z) < 62 || !j.eu.vivo;
}
