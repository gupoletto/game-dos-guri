// Aba Mascotes da mochila: quem ja foi domado, a amizade de cada um, e onde procurar os que faltam. Tambem o progresso das redeas, no estabulo.
import { som } from './audio.js';
import { Criatura } from './criaturas.js';
import { MATERIAIS } from './dados.js';
import { desenho } from './desenhos.js';
import { AMIZADE, CRESCE, MASCOTES, REDEAS, amizadeDe, forcaDe, mascote, nomeDoMascote, nomeLimpo, redeasDe, temMascote } from './mascotes.js';
import { REGIOES, regiaoEm } from './regioes.js';
import { fotoDe } from './retrato.js';
import { neveEm } from './terreno.js';
import { esc } from './ui.js';

export const fotoMascote = (m) => fotoDe(`mascote|${m.id}`, () => { const c = new Criatura(m.rig, m.cores); for (let i = 0; i < 6; i++) c.animar(0.03, { vel: 0, voa: m.id === 'arara' }); return c.grupo; }, { giro: 0.6, alto: 0.14 });
const onde = (m) => REGIOES[regiaoEm(m.x, m.z, neveEm(m.x, m.z)).a].nome, num = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const bt = (a, v, t, c = '', d = false) => `<button class="bt ${c}" data-a="${a}" data-v="${v}" ${d ? 'disabled' : ''}>${t}</button>`;
/** Vezes o dano de quem e dono, ja com a forca da amizade. */
const ajuda = (m, n) => (m.golpe.cura ? `cura ${num(m.golpe.cura * forcaDe(n) * 100)}% da vida` : `${Math.round(m.golpe.mult * forcaDe(n) * 100)}% do dano`);
export function htmlMascotes(j) {
  const h = j.heroi, n = MASCOTES.filter((m) => temMascote(h, m.id)).length;
  return `<p class="pontos">${n} de ${MASCOTES.length} domados</p><p class="nota">${n ? 'Lutar junto, fazer carinho e dar a comida preferida aumentam a amizade. Com ela o bicho cresce e bate mais forte.' : 'São seis bichos encantados pelo mundo. A Dona Cota, no estábulo da vila, ensina a domar o primeiro.'}</p><div class="lista" data-rola>${MASCOTES.map((m) => {
    const [k, q] = m.gosta, tem = h.materiais[k] || 0; if (!temMascote(h, m.id)) return `<div class="cart pet falta" style="--cor:${m.cor}"><img src="${fotoMascote(m)}" alt=""><div><b>${m.nome}</b><p>${m.dito}</p><p class="sub">${h.nivel < m.nivel ? `Nível ${m.nivel}` : 'Já deixa você chegar'} · ${onde(m)} · gosta de ${MATERIAIS[k].nome}</p>${m.montaria ? '<p class="sub">Quando cresce, dá para montar</p>' : ''}</div></div>`;
    const b = h.mascotes.tem[m.id], g = amizadeDe(b.p), usa = h.mascotes.usa === m.id, a = AMIZADE[g - 1], p = AMIZADE[g], espera = Math.ceil((j.mascotes.proxComida[m.id] || 0) - j.t);
    return `<div class="cart pet ${usa ? 'usa' : ''}" style="--cor:${m.cor}"><img src="${fotoMascote(m)}" alt=""><div><input type="text" maxlength="16" value="${esc(nomeDoMascote(h, m.id))}" data-a="nomePet" data-v="${m.id}" aria-label="Nome do mascote" title="Toque para mudar o nome"><span class="rank" aria-label="Amizade ${g} de ${AMIZADE.length}">${'♥'.repeat(g)}<s>${'♥'.repeat(AMIZADE.length - g)}</s></span><p><b>${m.golpe.nome}</b>: ${m.golpe.desc} (${ajuda(m, g)})</p><p class="sub">Companhia: ${m.bom}${m.montaria ? (g >= CRESCE ? ' · já dá para montar' : ` · com ${CRESCE} corações dá para montar`) : ''}</p>${p ? `<div class="uso"><i style="width:${((b.p - a) / (p - a)) * 100}%"></i><span>${b.p - a}/${p - a} de amizade</span></div>` : '<p class="sub">Amizade completa</p>'}<div class="bts">${bt('levaPet', m.id, usa ? 'Deixar descansar' : 'Levar junto', usa ? '' : 'forte')}<button class="bt" data-a="comidaPet" data-v="${m.id}" ${tem && !(espera > 0) && p ? '' : 'disabled'}>${desenho(k)}${espera > 0 ? `Satisfeito (${espera} s)` : `Dar ${MATERIAIS[k].nome} (${tem})`}</button></div></div></div>`;
  }).join('')}</div>`;
}
export const ACOES_MASCOTES = {
  levaPet: (ui, j, e, v) => { const s = j.heroi.mascotes; if (!temMascote(j.heroi, v)) return; s.usa = s.usa === v ? null : v; som('pegar'); if (s.usa) som(mascote(v).som); j.mudou(); j.salvar(); j.rede.anunciar(); },
  comidaPet: (ui, j, e, v) => { const r = j.mascotes.alimentar(v); if (r) { som('erro'); ui.aviso(r, 'ruim'); } else ui.aviso(`${nomeDoMascote(j.heroi, v)} adorou!`, 'bom'); },
  nomePet: (ui, j, e, v, el, x) => { if (!temMascote(j.heroi, v)) return false; const n = nomeLimpo(x); j.heroi.mascotes.tem[v].nome = n === mascote(v).nome ? '' : n; if (j.mascotes.meu?.id === v) j.mascotes.meu.nome = nomeDoMascote(j.heroi, v); clearTimeout(ACOES_MASCOTES._t); ACOES_MASCOTES._t = setTimeout(() => { j.salvar(); j.rede.anunciar(); }, 700); return false; },
};
/** Barra de mestre das redeas, no topo do estabulo. */
export function htmlRedeas(h) { const n = redeasDe(h), R = REDEAS[n - 1], p = REDEAS[n], m = Math.floor(h.montarias.andou || 0); return `<div class="redeas"><b>${R.nome}</b><span>${n > 1 ? REDEAS.slice(1, n).map((x) => x.bom).join(' · ') : R.bom}</span>${p ? `<div class="uso"><i style="width:${((m - R.m) / (p.m - R.m)) * 100}%"></i><span>${m.toLocaleString('pt-BR')} de ${p.m.toLocaleString('pt-BR')} m: ${p.nome} (${p.bom.charAt(0).toLowerCase()}${p.bom.slice(1)})</span></div>` : '<small>Ninguém cavalga melhor que você</small>'}</div>`; }
