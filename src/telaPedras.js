// Abas "Pedras" e "Conjuntos" da ferraria: encaixar, tirar e juntar pedras; costurar, ajustar e lustrar as roupas de conjunto; buscar arma de historia perdida.
// As contas estao em gemas.js, conjuntos.js e lendarias.js. As pecas do painel (precos, botoes, cartoes) vem de paineis.js por `K`.
import { som } from './audio.js';
import { CONJUNTOS, ESPACOS_CONJ, ORDEM_CONJ, conjDe, contarConj, custoAjuste, custoLustre, custoPeca, dizBonus } from './conjuntos.js';
import { CLASSES, INIMIGOS, SLOTS } from './dados.js';
import { desenho } from './desenhos.js';
import { GEMAS, GRAU_GEMA, JUNTA, ORDEM_GEMAS, custoFuro, custoJuntar, dizGema, encaixar, furosDe, gemasDe, grauDaGema, juntar, nomeDaGema, podeFurar, podeJuntar, temGema, tirarGema, totalDeGemas } from './gemas.js';
import { icone } from './icones.js';
import { LENDAS, ORDEM_LENDAS, criarLenda, lendaDe, lendasGuardadas, temLenda } from './lendarias.js';
import { MISSOES, etapaDe } from './missoes.js';
import { modoVisual, visualDe } from './personagem.js';
import { ajustarNivel, criarPeca, lustrar } from './regras.js';
import { miniatura, retrato } from './retrato.js';
import { esc } from './ui.js';

/** O primeiro furo da missao e por conta da Dona Brasa, para quem ainda nao tem peca com furo. */
const deGraca = (h) => !todos(h).some(furosDe) && Object.keys(h.hist.ativas).some((id) => etapaDe(h.hist, id)?.t === 'encaixar'), abrir = (h, i) => (deGraca(h) ? {} : custoFuro(i));
const todos = (h) => [...Object.values(h.equip), ...h.mochila].filter(Boolean), MOCHILA = 48;
/** As bolinhas dos furos, para o cartao e a descricao. */
export const furos = (i) => { const n = furosDe(i), g = gemasDe(i); return n ? `<span class="furos">${Array.from({ length: n }, (_, k) => (g[k] ? `<i style="--cor:${GEMAS[g[k][0]].cor}"></i>` : '<i class="oco"></i>')).join('')}</span>` : ''; };
/** O que a descricao do item conta sobre pedra, conjunto e arma de historia. `equip` marca o que ja esta ligado. */
export function linhasDeFora(i, equip = null) {
  let t = ''; const n = furosDe(i), g = gemasDe(i); if (n) t += `<li class="pedras">${furos(i)}${g.length ? g.map((x) => `<span style="color:${GEMAS[x[0]].claro}">${dizGema(x, i.slot)}</span>`).join('') : `<span>${n} ${n > 1 ? 'furos livres' : 'furo livre'} para pedra</span>`}</li>`;
  const L = lendaDe(i); if (L) t += `<li class="poder">${LENDAS[L].dom.nome}: ${LENDAS[L].dom.faz}</li><li class="b">Cresce junto com você</li>`;
  const c = conjDe(i); if (c) { const C = CONJUNTOS[c], q = equip ? contarConj(equip)[c] || 0 : 0; t += `<li class="cj" style="--cor:${C.luz}"><b>Conjunto ${C.nome}</b>${equip ? ` ${q} de 5` : ''}<br>${[2, 3].map((p) => `<span class="${q >= p ? 'on' : ''}">${p} peças: ${dizBonus(C.bonus[p])}</span>`).join('<br>')}<br><span class="${q >= 5 ? 'on' : ''}">5 peças: ${C.dom.nome}</span></li>`; }
  return t;
}

// ================================================================ pedras
export function htmlPedras(ui, j, e, K) {
  const h = j.heroi, l = todos(h).filter((x) => furosDe(x) || podeFurar(x)), i = l.find((x) => x.id === e.peca) || l.find((x) => furosDe(x) > gemasDe(x).length) || l[0], [gk, gn] = (e.gema || '').split(':'), g = Object.hasOwn(GEMAS, gk || '') && +gn >= 1 && +gn <= GRAU_GEMA ? [gk, +gn] : null, tem = totalDeGemas(h);
  const lista = l.length ? `<div class="grade armas" data-rola>${l.map((x) => K.cartao(x, 'peca', x.id, x === i, h.equip[x.slot] === x ? '<b class="uso">em uso</b>' : '')).join('')}</div>` : '<p class="vazio">Nenhuma peça sua aguenta pedra. Só as raras, épicas e lendárias têm furo.</p>';
  const n = i ? furosDe(i) : 0, m = gemasDe(i), engaste = i ? `<div class="alma engaste" style="--cor:${GEMAS[m[0]?.[0]]?.cor || '#8a7a6a'}">${K.cartao(i, 'nada', i.id, false)}<b>${esc(i.nome)}</b><div class="encaixes">${Array.from({ length: n }, (_, k) => (m[k] ? `<button data-a="tirag" data-v="${i.id}:${k}" title="Tirar ${nomeDaGema(m[k])}" style="--cor:${GEMAS[m[k][0]].cor}">${desenho(`gema_${m[k][0]}_${m[k][1]}`)}<small>${dizGema(m[k], i.slot)}</small><em>tirar</em></button>` : `<span class="oco">${icone('Gem')}<small>furo livre</small></span>`)).join('') || '<span class="oco"><small>sem furo</small></span>'}</div>${podeFurar(i) ? `<div class="abre">${K.bt('furar', i.id, 'Abrir mais um furo', { i: 'Hammer' })} ${deGraca(h) ? '<b class="b">por conta da casa</b>' : K.custo(custoFuro(i))}</div>` : ''}</div>` : '';
  const caixa = tem ? `<div class="gemas">${ORDEM_GEMAS.flatMap((k) => Array.from({ length: GRAU_GEMA }, (_, q) => [k, q + 1]).filter(([, q]) => temGema(h, k, q))).map(([k, q]) => `<button data-a="gema" data-v="${k}:${q}" aria-pressed="${g?.[0] === k && g[1] === q}" style="--cor:${GEMAS[k].cor};--claro:${GEMAS[k].claro}" title="${nomeDaGema([k, q])}">${desenho(`gema_${k}_${q}`)}<span>${GEMAS[k].nome}</span><u>${temGema(h, k, q)}</u></button>`).join('')}</div>` : '<p class="vazio">Seu saquinho de pedras está vazio. Elas aparecem quando você quebra pedra, minério e cristal, e caem de inimigos fortes.</p>';
  const da = g && `<div class="detalhe" style="--cor:${GEMAS[g[0]].cor}"><h3>${nomeDaGema(g)}</h3><ul><li class="b">Em arma, anel ou amuleto: ${dizGema(g, 'arma')}</li><li class="b">Em roupa ou escudo: ${dizGema(g, 'peito')}</li></ul><div class="bts col">${i ? `<div>${K.bt('encaixa', i.id, 'Encaixar', { c: 'forte', i: 'Gem', d: !temGema(h, ...g) || m.length >= n })}<small>${m.length >= n ? (n ? 'não sobrou furo livre nesta peça' : 'esta peça não tem furo') : `em ${esc(i.nome)}. Pode tirar quando quiser.`}</small></div>` : ''}${g[1] < GRAU_GEMA ? `<div>${K.bt('junta', g.join(':'), `Juntar ${JUNTA} e fazer ${GEMAS[g[0]].g ? 'um' : 'uma'} ${grauDaGema(g[0], g[1] + 1)}`, { i: 'Sparkles', d: !podeJuntar(h, ...g) })} ${K.custo(custoJuntar(g[1]))}${podeJuntar(h, ...g) ? '' : `<small>você tem ${temGema(h, ...g)} de ${JUNTA}</small>`}</div>` : ''}</div></div>`;
  return `<p class="nota">Cada pedra dá um bônus. Encaixar e tirar é de graça: troque à vontade.</p>${lista}<div class="forja pedraria">${engaste}<div>${caixa}${da || (tem ? '<p class="vazio">Escolha uma pedra do saquinho.</p>' : '')}</div></div>`;
}

// ================================================================ conjuntos
const minhas = (h, c) => Object.fromEntries(ESPACOS_CONJ.map((s) => [s, conjDe(h.equip[s]) === c ? h.equip[s] : h.mochila.filter((x) => x.slot === s && conjDe(x) === c).sort((a, b) => b.raridade - a.raridade || b.nivel - a.nivel)[0] || null]));
const vestido = (h, c) => { const equip = { ...h.equip }; for (const s of ESPACOS_CONJ) equip[s] = { slot: s, base: CONJUNTOS[c].pecas[s][0], conj: c }; return visualDe({ equip, aparencia: { ...h.aparencia, modo: 'armadura' } }); };
/** O que se ouve por ai sobre as oito armas de historia. */
const boatos = (h) => `<h3 class="boatos">Armas com nome</h3><div class="lista dupla">${ORDEM_LENDAS.map((id) => { const L = LENDAS[id], tem = temLenda(h, id), m = MISSOES.get(L.missao); return `<div class="cart ${tem ? '' : 'longe'}">${miniatura('arma', L.base, 4, null, { lenda: id }) ? `<img class="foto-arma" src="${miniatura('arma', L.base, 4, null, { lenda: id })}" alt="">` : ''}<div><b>${L.nome}</b><small>${tem ? L.dom.faz : `${L.dica} Nível ${m.minimo}.`}</small></div></div>`; }).join('')}</div>`;
export function htmlConjuntos(ui, j, e, K) {
  const h = j.heroi, usa = contarConj(h.equip), c = Object.hasOwn(CONJUNTOS, e.conj || '') ? e.conj : Object.entries(usa).sort((a, b) => b[1] - a[1])[0]?.[0] || ORDEM_CONJ.find((k) => CONJUNTOS[k].combina.includes(h.classe)) || ORDEM_CONJ[0], C = CONJUNTOS[c], tem = minhas(h, c), n = usa[c] || 0;
  const guardadas = lendasGuardadas(h).map((id) => `<div class="cart">${icone('Swords')}<div><b>${LENDAS[id].nome}</b><small>a Dona Brasa guardou para você</small></div>${K.bt('busca', id, 'Buscar', { c: 'forte' })}</div>`).join('');
  const linha = (s) => { const i = tem[s], uso = i && h.equip[s] === i, [, nome] = C.pecas[s];
    if (!i) return `<div class="cart">${icone(SLOTS[s].icone)}<div><b>${nome}</b><small>${K.custo(custoPeca(c, h.nivel))}</small></div>${K.bt('costura', `${c}:${s}`, 'Costurar')}</div>`;
    const velha = i.nivel < h.nivel, bo = velha ? `<span class="faz">${K.bt('ajusta', i.id, `Ajustar para o nível ${h.nivel}`)}<small>${K.custo(custoAjuste(i, h.nivel))}</small></span>` : i.raridade < 4 ? `<span class="faz">${K.bt('lustra', i.id, 'Deixar lendária')}<small>${K.custo(custoLustre(i))}</small></span>` : '<small class="b">no ponto</small>';
    return `<div class="cart tem">${K.cartao(i, 'nada', i.id, false)}<div><b>${nome}</b><small>${uso ? 'vestida' : 'na mochila'} · nível ${i.nivel}</small></div>${bo}</div>`; };
  const passo = (p, t) => `<li class="${n >= p ? 'b' : 'longe'}"><b>${p} peças</b> ${t}</li>`, quem = C.de.map((k) => INIMIGOS[k]?.nome).filter(Boolean);
  return `${guardadas ? `<div class="lista">${guardadas}</div>` : ''}<div class="elementos conjs">${ORDEM_CONJ.map((k) => `<button data-a="conj" data-v="${k}" aria-pressed="${k === c}" style="--cor:${CONJUNTOS[k].luz}">${icone(CONJUNTOS[k].icone)}<span>${CONJUNTOS[k].nome}</span>${usa[k] ? `<em title="peças vestidas">${usa[k]}</em>` : ''}</button>`).join('')}</div>
  <div class="forja" style="--cor:${C.luz};--claro:${C.luz}"><div class="alma"><img src="${retrato(h.aparencia, vestido(h, c), { lado: 240, corpo: true })}" alt=""><b>${C.nome}</b><span class="sub">“${C.lema}”</span><span class="sub">Bom para ${C.combina.map((k) => CLASSES[k].nome.toLowerCase()).join(' e ')}</span></div>
  <div><ul class="degraus">${passo(2, dizBonus(C.bonus[2]))}${passo(3, dizBonus(C.bonus[3]))}${passo(5, `${C.dom.nome}. ${C.dom.faz}`)}</ul><div class="lista">${ESPACOS_CONJ.map(linha).join('')}</div>${ESPACOS_CONJ.some((s) => tem[s] && h.equip[s] !== tem[s]) ? `<div class="bts">${K.bt('veste', c, 'Vestir o que eu tenho', { c: 'forte', i: 'Shirt' })}</div>` : n && modoVisual(h.aparencia) === 'roupa' ? `<div class="bts">${K.bt('aparece', c, 'Mostrar a roupa no personagem', { i: 'Eye' })}</div>` : ''}<p class="sub">Também cai de: ${quem.slice(0, 6).join(', ')}.</p></div></div>${boatos(h)}`;
}

export const ACOES_PEDRAS = (K) => {
  const acha = (h, id) => todos(h).find((x) => x.id === id), cabe = (ui, h) => { if (h.mochila.length < MOCHILA) return true; som('erro'); ui.aviso('Mochila cheia', 'ruim'); return false; };
  return {
    nada: () => {}, peca: (ui, j, e, v) => { e.peca = v; }, gema: (ui, j, e, v) => { e.gema = e.gema === v ? null : v; som('cristal'); }, conj: (ui, j, e, v) => { e.conj = v; som('clique'); },
    encaixa: (ui, j, e, v) => { const h = j.heroi, i = acha(h, v), [k, n] = (e.gema || '').split(':'), erro = encaixar(h, i, k, +n); if (erro) { som('erro'); return ui.aviso(erro, 'ruim'); } e.peca = i.id; som('ferro'); setTimeout(() => som('cristal'), 140); if (!temGema(h, k, +n)) e.gema = null; j.mudou(); j.aventura.evento('encaixar', k); },
    tirag: (ui, j, e, v) => { const [id, n] = v.split(':'), i = acha(j.heroi, id), g = i && tirarGema(j.heroi, i, +n); if (!g) return; e.peca = id; e.gema = g.join(':'); som('pegar'); j.mudou(); },
    junta: (ui, j, e, v) => { const [k, n] = v.split(':'), h = j.heroi; if (!Object.hasOwn(GEMAS, k) || !podeJuntar(h, k, +n) || !K.gasta(ui, h, custoJuntar(+n))) return; const g = juntar(h, k, +n); e.gema = podeJuntar(h, k, +n) ? v : g.join(':'); som('raro'); ui.aviso(`Você fez ${GEMAS[k].g ? 'um' : 'uma'} ${nomeDaGema(g)}!`, 'bom'); ui.marcar(); },
    furar: (ui, j, e, v) => { const h = j.heroi, i = acha(h, v); if (!podeFurar(i) || !K.gasta(ui, h, abrir(h, i))) return; i.furo = 1; e.peca = i.id; som('ferro'); ui.aviso(`${i.nome} ganhou mais um furo`, 'bom'); j.mudou(); },
    costura: (ui, j, e, v) => { const [c, s] = v.split(':'), h = j.heroi; if (!Object.hasOwn(CONJUNTOS, c) || !ESPACOS_CONJ.includes(s) || !cabe(ui, h) || !K.gasta(ui, h, custoPeca(c, h.nivel))) return; const i = criarPeca(c, s, h.nivel); h.mochila.push(i); e.conj = c; som('raro'); ui.ganho(i.nome, CONJUNTOS[c].luz); j.aventura.evento('costurar', c); ui.marcar(); },
    ajusta: (ui, j, e, v) => { const h = j.heroi, i = acha(h, v); if (!conjDe(i) || i.nivel >= h.nivel || !K.gasta(ui, h, custoAjuste(i, h.nivel))) return; ajustarNivel(i, h.nivel); som('ferro'); ui.ganho(`${i.nome}: nível ${h.nivel}`, '#8fd65a'); j.mudou(); },
    lustra: (ui, j, e, v) => { const h = j.heroi, i = acha(h, v); if (!conjDe(i) || i.raridade >= 4 || !K.gasta(ui, h, custoLustre(i))) return; lustrar(i); som('raro'); ui.ganho(`${i.nome}: lendária`, '#ffb43c'); j.mudou(true); },
    veste: (ui, j, e, v) => { const h = j.heroi, t = minhas(h, v); for (const s of ESPACOS_CONJ) { const i = t[s]; if (!i || h.equip[s] === i || i.nivel > h.nivel + 3) continue; h.mochila.splice(h.mochila.indexOf(i), 1); if (h.equip[s]) h.mochila.push(h.equip[s]); h.equip[s] = i; } som('pegar'); j.mudou(true); },
    aparece: (ui, j) => j.trocarVisual('armadura'),
    busca: (ui, j, e, v) => { const h = j.heroi; if (!lendasGuardadas(h).includes(v) || !cabe(ui, h)) return; h.mochila.push(criarLenda(v, h.nivel)); som('raro'); ui.aviso(`${LENDAS[v].nome} voltou para você`, 'bom'); ui.marcar(); },
  };
};
