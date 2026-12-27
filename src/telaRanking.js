// Painel do ranking: seu lugar, a divisao, as vantagens e a lista de todo mundo.
import { AFIXOS, RACAS, racaDe } from './dados.js';
import { som } from './audio.js';
import { icone } from './icones.js';
import { DIVISOES, LUGAR, fimDaTemporada, temporada } from './pontos.js';
import { retrato } from './retrato.js';
import { esc, num } from './ui.js';
import { ACOES_FEITOS, htmlFeitos } from './telaFeitos.js';

const ORDEM = ['dano', 'vida', 'velocidade', 'xp', 'ouro', 'sorte'], CURTO = { dano: 'dano', vida: 'vida', velocidade: 'velocidade', xp: 'XP', ouro: 'ouro', sorte: 'sorte' };
export const listaBonus = (b) => ORDEM.filter((k) => b[k]).map((k) => `<li>+${b[k]}${k === 'sorte' ? '' : '%'} ${CURTO[k] || AFIXOS[k]?.nome}</li>`).join('');
const falta = (ms) => { const h = Math.max(0, Math.ceil(ms / 36e5)); return h > 48 ? `${Math.floor(h / 24)} dias` : h > 1 ? `${h} horas` : 'menos de uma hora'; };
const bt = (a, t, c = '', i = '') => `<button class="bt ${c}" data-a="${a}">${i ? icone(i) : ''}${t}</button>`;
const linha = ({ g, p }, i, eu) => `<li class="rk ${g.pk === eu ? 'eu' : ''}" ${i < 3 ? `style="--cor:${LUGAR[i].cor}"` : ''}><b class="pos">${i < 3 ? icone('Crown') : ''}${i + 1}</b>${i < 40 ? `<img class="mini" loading="lazy" alt="" src="${retrato(g.ap, { ...g.visual, arma: null, mao2: null }, { lado: 88 })}">` : ''}<div><b>${esc(g.nome)}</b><small>${RACAS[racaDe(g.ap)].nome} ${esc(g.classe)} nível ${g.nivel}${g.horda ? ` · onda ${g.horda}` : ''}</small></div><strong>${num(p)}</strong></li>`;

export const RANKING = {
  html(ui, j, e) {
    const topo = `<div class="abas">${[['ranking', 'Ranking'], ['feitos', 'Conquistas']].map(([k, n]) => `<button data-a="ver" data-v="${k}" aria-pressed="${k === (e.ver || 'ranking')}">${n}</button>`).join('')}</div>`; if (e.ver === 'feitos') return topo + htmlFeitos(j, e);
    const r = j.ranking, h = j.heroi, v = j.vantagem, ab = e.aba || 'semana', P = h.rk?.p || 0, prox = DIVISOES[DIVISOES.indexOf(v.div) + 1], k = prox ? (P - v.div.de) / (prox.de - v.div.de) : 1, l = r.lista(ab), eu = l.findIndex((x) => x.g.pk === r.pk), bonus = listaBonus(v.bonus);
    const lugar = r.dentro ? (eu >= 0 ? `${eu + 1}º de ${l.length}` : 'sem pontos nesta lista') : 'fora do ranking online';
    const corpo = l.length ? `<ol class="placar" data-rola>${l.slice(0, 100).map((x, i) => linha(x, i, r.pk)).join('')}${eu >= 100 ? linha(l[eu], eu, r.pk) : ''}</ol>` : `<p class="vazio">${{ buscando: 'Buscando o placar…', sem: 'Não deu para falar com o ranking agora. Seus pontos continuam contando.', vazio: 'Ainda não buscamos o placar.' }[r.estado] || (ab === 'amigos' ? 'Quem jogar na sua sala e estiver no ranking aparece aqui.' : 'Ninguém pontuou ainda. Comece você!')}</p>`;
    return `${topo}<div class="meu-rk" style="--cor:${v.div.cor}"><span class="escudo">${icone(v.lugar ? 'Crown' : 'Shield')}</span><div><b>Divisão ${v.div.nome}</b><small>${num(P)} pontos na semana · ${lugar}</small><span class="barra"><i style="width:${Math.min(100, k * 100)}%"></i></span><small>${prox ? `Faltam ${num(prox.de - P)} para ${prox.nome}` : 'Divisão máxima'} · a semana fecha em ${falta(fimDaTemporada(temporada()) - Date.now())}</small></div></div>
      <div class="ganhos-rk"><h4>Suas vantagens${v.lugar ? ` <small style="color:${v.lugar.cor}">${v.lugar.nome}${v.passada ? ' da semana passada' : ''}</small>` : ''}</h4>${bonus ? `<ul>${bonus}${v.desconto ? `<li>${v.desconto}% de desconto na loja</li>` : ''}</ul>` : '<p class="sub">Junte pontos: derrote inimigos, faça missões e vença ondas da horda.</p>'}</div>
      ${r.dentro ? '' : `<div class="convite-rk"><p><b>Entre no ranking online</b> e ganhe coroa, desconto e bônus por ficar entre os dez melhores.</p><p class="sub">Vão para a internet, visíveis para qualquer pessoa: apelido, classe, nível, pontos e a aparência do seu personagem. Você pode sair quando quiser.</p>${bt('entrar', e.espera ? 'Entrando…' : 'Entrar no ranking', 'forte', 'Trophy')}</div>`}
      <div class="abas">${Object.entries({ semana: 'Semana', amigos: 'Amigos', geral: 'Geral' }).map(([q, n]) => `<button data-a="aba" data-v="${q}" aria-pressed="${q === ab}">${n}</button>`).join('')}</div>${corpo}
      <div class="bts">${bt('atualizar', r.estado === 'buscando' ? 'Buscando…' : 'Atualizar', '', 'RefreshCw')}${r.dentro ? bt('sair', e.certeza ? 'Toque de novo para sair' : 'Sair do ranking') : ''}</div>
      <details><summary>Como funciona</summary><p class="sub">Toda segunda-feira a semana recomeça. Quem termina em uma divisão ganha ouro e um item na volta. As vantagens do lugar valem para os dez primeiros e seguram por mais uma semana.</p><table>${LUGAR.map((x, i) => `<tr style="--cor:${x.cor}"><th>${i < 3 ? `${x.ate}º` : '4º ao 10º'}</th><td><ul>${listaBonus(x.bonus)}<li>${x.desconto}% na loja</li></ul></td></tr>`).join('')}${DIVISOES.slice(1).map((d) => `<tr style="--cor:${d.cor}"><th>${d.nome}<small>${num(d.de)}</small></th><td><ul>${listaBonus(d.bonus)}</ul></td></tr>`).join('')}</table></details>`;
  },
  depois(ui, j, e) { if (!e.pediu) { e.pediu = true; j.ranking.buscar().then((ok) => { if (ok) j.mudou(); }); } },
  acoes: {
    ver: (ui, j, e, v) => { e.ver = v; }, ...ACOES_FEITOS,
    aba: (ui, j, e, v) => { e.aba = v; }, atualizar: (ui, j) => { j.ranking.buscar(true).then((ok) => { if (ok) j.mudou(); else ui.aviso('Não deu para falar com o ranking agora', 'ruim'); }); },
    entrar: (ui, j, e) => { if (e.espera) return false; e.espera = true; j.entrarNoRanking().then((ok) => { e.espera = false; if (ok) { som('nivel'); ui.aviso('Você está no ranking!', 'bom'); } else ui.aviso('Não consegui entrar agora. Tente de novo daqui a pouco.', 'ruim'); ui.redesenhar(); }); },
    sair: (ui, j, e) => { if (!e.certeza) { e.certeza = true; return; } e.certeza = false; j.ranking.sair().then((ok) => { j.mudou(); ui.aviso(ok ? 'Seu placar foi apagado do ranking' : 'Sem ligação agora. Tente sair de novo daqui a pouco.', ok ? 'bom' : 'ruim'); ui.redesenhar(); }); },
  },
};
