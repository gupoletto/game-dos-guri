// Painel do Grupo dentro do Mundao: nivel do mundo, metas de todos, quem esta jogando e a historia do que ja aconteceu.
import { RACAS, racaDe } from './dados.js';
import { icone } from './icones.js';
import { METAS, VIVO, bonusDo, codigoDoCanal, frase, textoDaMeta, tituloDo } from './mundao.js';
import { retrato } from './retrato.js';
import { TITULOS_VILA } from './vila.js';
import { esc, num } from './ui.js';

const quando = (ms) => { const m = Math.max(0, Math.round(ms / 6e4)); return m < 2 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : m < 2880 ? 'ontem' : `há ${Math.round(m / 1440)} dias`; };
const ICONE = { chegou: 'UserPlus', nivel: 'Star', casa: 'House', obra: 'Hammer', cap: 'ScrollText', chefe: 'Skull', meta: 'Check', mundo: 'Star', defesa: 'Shield', ilha: 'Ship' };
const bt = (a, v, t, c = '', i = '') => `<button class="bt ${c}" data-a="${a}" data-v="${esc(v)}">${i ? icone(i) : ''}${t}</button>`;
const cara = (ap, visual) => (ap ? `<img class="mini" loading="lazy" src="${retrato(ap, { ...visual, arma: null, mao2: null })}" alt="">` : `<span class="mini vazia">${icone('UserRound')}</span>`);

const metas = (m, d) => `<div class="metas">${d.metas.filter((x) => METAS[x.id]).map((x) => { const M = METAS[x.id], meu = x.q[m.voce] || 0, k = Math.min(1, x.n / x.de); return `<div class="meta ${k >= 1 ? 'ok' : ''}"><span class="escudo">${icone(k >= 1 ? 'Check' : M.icone)}</span><div><b>${M.nome}</b><small>${esc(textoDaMeta(x))}</small><span class="barra"><i style="width:${(k * 100).toFixed(1)}%"></i></span><small>${num(x.n)} de ${num(x.de)}${meu ? ` · você: ${num(meu)}` : ''}</small></div></div>`; }).join('')}</div><p class="nota">Tudo que alguém faz aqui conta para todos. Fechou as três, o mundo sobe de nível, quem ajudou ganha prêmio e todo mundo fica com mais XP e ouro.</p><h4>A vila de todos</h4><div class="cart"><div><b>${TITULOS_VILA[d.vila.n.centro || 0]}</b><small>${d.vila.vitorias} ${d.vila.vitorias === 1 ? 'ataque vencido' : 'ataques vencidos'} · as obras são de todo mundo</small></div>${bt('obras', 1, 'Ver obras', 'forte', 'Hammer')}</div>`;
function gente(m, j, d, agora) {
  const aqui = [...j.outros.values()].filter((o) => o.info), nomes = new Set([j.heroi.nome, ...aqui.map((o) => o.info.nome)]), resto = Object.entries(d.gente).filter(([k, g]) => k !== m.voce && !nomes.has(g.nome)).map(([, g]) => g).sort((a, b) => b.em - a.em), on = (g) => agora - g.em < VIVO && !g.saiu;
  return `<div class="lista">${aqui.map((o) => `<div class="cart">${cara(o.info.ap, o.info.visual)}<div><b>${esc(o.info.nome)}</b><small class="vivo">jogando com você · ${esc(o.info.classe)} nível ${+o.info.nivel || 1}</small></div>${bt('ver', o.id, 'Trocar ou duelar', 'forte')}</div>`).join('')}${resto.slice(0, 40).map((g) => `<div class="cart">${cara(g.ap, g.visual)}<div><b>${esc(g.nome)}</b><small class="${on(g) ? 'vivo' : ''}">${g.ap ? `${RACAS[racaDe(g.ap)].nome} ` : ''}nível ${+g.nivel || 1} · ${on(g) ? (g.c === m.canal ? 'chegando aqui' : `jogando no canal ${+g.c}`) : quando(agora - g.em)}</small></div>${on(g) && g.c !== m.canal ? bt('canal', +g.c, 'Ir junto') : ''}</div>`).join('') || ''}</div>${aqui.length + resto.length ? '' : '<p class="vazio">Só você por aqui ainda. Chame os guris!</p>'}`;
}
const historia = (d, agora) => `<ol class="cronica">${[...d.cronica].reverse().map((c) => [c, frase(c)]).filter(([, f]) => f).map(([c, f]) => `<li class="${c[2]}">${icone(ICONE[c[2]] || 'Star')}<span>${esc(f)}</span><small>${quando(agora - c[0])}</small></li>`).join('')}</ol>`;

export function htmlMundao(ui, j, e, pvp) {
  const m = j.mundao, d = m.d, ab = (e.aba ||= 'metas'), agora = Date.now() + (m.fuso || 0); if (!d) return `<p class="vazio">Sem contato com o Mundão agora. Pode jogar: o que você fizer fica guardado e vai para lá assim que a ligação voltar.</p>${pvp}<div class="bts">${bt('sair', 1, 'Sair do Mundão', '', 'LogOut')}</div>`; const b = bonusDo(d.nivel);
  return `<div class="meu-rk mundao"><span class="escudo">${icone('Globe')}</span><div><b>${tituloDo(d.nivel)}</b><small>Mundão nível ${d.nivel}${b.xp ? ` · +${b.xp}% de XP e +${b.ouro}% de ouro para todos` : ' · um mundo só, de todo mundo'}</small>${m.estado === 'sem' ? '<small class="aviso-sem">Sem contato agora: o que você fizer vai assim que voltar.</small>' : ''}</div></div>
    <div class="abas">${Object.entries({ metas: 'Metas', gente: `Pessoas (${j.outros.size + 1})`, historia: 'História' }).map(([k, n]) => `<button data-a="aba" data-v="${k}" aria-pressed="${k === ab}">${n}</button>`).join('')}</div>
    ${ab === 'metas' ? metas(m, d) : ab === 'gente' ? gente(m, j, d, agora) : historia(d, agora)}${ab === 'gente' ? `${pvp}<input type="text" readonly data-convite value="${esc(`${location.origin}${location.pathname}?sala=${codigoDoCanal(m.canal)}`)}" aria-label="Link do convite">` : ''}
    <div class="bts">${bt('copiar', 1, 'Chamar amigos', 'forte', 'Copy')}${bt('sair', 1, 'Sair do Mundão', '', 'LogOut')}</div>`;
}
