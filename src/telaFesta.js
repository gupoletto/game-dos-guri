// Painel da festa: o que esta acontecendo hoje, a lojinha de fitinhas e o calendario do ano. Regras em estacoes.js; a cena, em festa.js.
import { som } from './audio.js';
import { ESTACOES, LOJA, ORDEM_FESTAS, diasQueFaltam, jogadasHoje, diaDaFesta, pagar, proxima, temNaLoja, ultimoDia } from './estacoes.js';
import { JARDIM, PECAS } from './dados.js';
import { ORDEM_GEMAS, ganharGema, nomeDaGema } from './gemas.js';
import { PAPO } from './historia/papo.js';
import { icone } from './icones.js';
import { criarObjeto, matFosco } from './modelos.js';
import { criarItem, sortear } from './regras.js';
import { fotoDe } from './retrato.js';
import { num } from './ui.js';

const foto = (peca, op = {}) => fotoDe(peca, () => criarObjeto(peca, null, { material: matFosco }), { lado: 160, giro: 0.4, alto: 0.25, perto: 0.95, ...op }), fita = (n) => `${icone('Ribbon')}${num(n)}`, dias = (n) => (n === 1 ? 'acaba hoje' : `mais ${n} dias`);
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], quando = ([m, d]) => `${d} ${MES[m - 1]}`;
export const painelFesta = ({ bt }) => ({
  html: (ui, j) => {
    const h = j.heroi, f = h.festa, id = j.festa.id, E = ESTACOES[id], n = jogadasHoje(h, diaDaFesta()), nao = j.festa.impede(), la = j.festa.perto25, cart = (img, nome, diz, o, extra = '') => { const l = LOJA[o], tem = temNaLoja(h, id, o); return `<div class="cart prato"><img src="${img}" alt=""><div><b>${nome}</b><p>${diz}</p>${extra}</div>${tem ? '<span class="marca">Já é seu</span>' : bt('comprarFesta', o, `${fita(l.preco)}`, { c: 'forte', d: !la || f.fitas < l.preco })}</div>`; };
    return `<div class="tenhos"><span class="tenho">${fita(f.fitas)} fitinhas</span>${f.fog ? `<span class="tenho">${icone('Rocket')}${f.fog}</span>` : ''}</div>
      <div class="imovel festa" style="--c:${E.cores[0]}"><img src="${foto(`festa_${id}_grande`, { perto: 1.02 })}" alt=""><div><b>${E.nome}</b><p>"${PAPO.quiteria[id][0]}"</p><p class="sub">${icone('CalendarDays')}${dias(diasQueFaltam(id))}, depois vem: ${ESTACOES[proxima(id)].nome}</p></div></div>
      <h4>${E.chuva}</h4><p class="nota">${E.dica} Quem pega seis seguidas dobra os pontos. ${n < 5 ? `Hoje: ${n} de 5 rodadas cheias.` : 'Hoje a chuva já rende menos fitinhas.'}${f.rec[id] ? ` Seu recorde: <b>${f.rec[id]}</b>.` : ''}</p><p>${bt('brincar', '', 'Começar a chuva', { c: 'forte', i: 'CloudRain', d: !!nao })} ${f.fog ? bt('fogueteFesta', '', 'Soltar foguete', { i: 'Rocket' }) : ''}</p>${la ? '' : '<p class="sub">O Largo da Festa fica ao norte da vila, no começo do Pinheiral.</p>'}
      <h4>Barraca</h4><div class="lista">${cart(foto(`cabeca_${E.chapeu}`), PECAS.cabeca[E.chapeu].nome, 'Peça de cabeça épica, do seu nível. Só nesta festa.', 'chapeu')}${cart(foto(`jardim_${E.enfeite}`), JARDIM[E.enfeite].nome, 'Para o quintal da sua casa.', 'enfeite', f.tem[`e_${id}`] ? `<small>você já levou ${f.tem[`e_${id}`]} de ${LOJA.enfeite.max}</small>` : '')}${cart(foto('largo_foguete'), `${LOJA.foguetes.n} foguetes`, 'Solte em qualquer lugar aberto. Todo mundo vê.', 'foguetes')}${cart(foto('cai_presente'), 'Caixa surpresa', 'Uma pedra de encaixe, ouro ou os dois.', 'caixa')}</div>
      <h4>O ano inteiro</h4><div class="lista festas">${ORDEM_FESTAS.map((k) => { const q = ESTACOES[k]; return `<div class="cart prato ${k === id ? 'hoje' : ''}"><img src="${foto(`cabeca_${q.chapeu}`)}" alt="" class="${f.tem[k] ? '' : 'sombra'}"><div><b>${q.nome}</b><p class="sub">de ${quando(q.de)} até ${quando(ultimoDia(k))}${f.rec[k] ? ` · recorde ${f.rec[k]}` : ''}</p></div>${f.tem[k] ? icone('Check') : ''}</div>`; }).join('')}</div>`;
  },
  acoes: {
    brincar: (ui, j) => { j.festa.comecar(); return false; }, fogueteFesta: (ui, j) => { ui.fechar(); j.festa.soltar(); return false; },
    comprarFesta: (ui, j, e, o) => {
      const h = j.heroi, id = j.festa.id, E = ESTACOES[id]; if (!j.festa.perto25 || !pagar(h, id, o)) { som('erro'); return; } som('moeda');
      if (o === 'chapeu') { const item = criarItem({ nivel: h.nivel, raridade: 3, slot: 'cabeca', base: E.chapeu }); item.nome = PECAS.cabeca[E.chapeu].nome; j.dar({ item }); } if (o === 'enfeite') { h.deposito[E.enfeite] = (h.deposito[E.enfeite] || 0) + 1; ui.aviso(`${JARDIM[E.enfeite].nome} foi para os guardados da sua casa`, 'bom'); } if (o === 'foguetes') ui.ganho(`+${LOJA.foguetes.n} foguetes`, '#ffb14a');
      if (o === 'caixa') { const r = Math.random(); if (r < 0.72) { const g = ganharGema(h, [sortear(ORDEM_GEMAS), h.nivel >= 26 ? 3 : h.nivel >= 12 ? 2 : 1]); ui.ganho(nomeDaGema(g), '#ffe08a'); som('raro'); } if (r > 0.5) j.dar({ ouro: Math.round((60 + h.nivel * 14) * (0.8 + Math.random() * 0.5)) }); } j.salvar(); ui.marcar();
    },
  },
});
