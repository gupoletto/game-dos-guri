// Tela da pescaria: livro de peixes, cozinha, balcao do Seu Lorota e a aba da mochila com os pratos. As contas ficam em pesca.js.
import { som } from './audio.js';
import { AFIXOS, FESTAS, MATERIAIS } from './dados.js';
import { CULTURAS } from './horta.js';
import { icone } from './icones.js';
import { criarObjeto, matFosco } from './modelos.js';
import { AGUAS, HORAS, ORDEM_PEIXES, ORDEM_RECEITAS, PEIXES, RECEITAS, TOPO_VARA, VARAS, chaveDa, comprarVara, cozinhar, despensa, especies, estrelasDoTam, nomeDoPede, precoDoPeixe, sabe, separar, tirarPrato, vender } from './pesca.js';
import { fotoDe } from './retrato.js';
import { htmlCeleiro } from './telaHorta.js';
import { num } from './ui.js';

const foto = (nome, o = {}) => fotoDe(nome, () => criarObjeto(nome, null, { material: matFosco }), { lado: 160, giro: 0, alto: 0.16, ...o });
const fotoPeixe = (id) => foto(`peixe_${id}`, { giro: -0.28, perto: 0.95 }), fotoPrato = (id) => foto(`prato_${id}`, { alto: 0.75, perto: 0.8, giro: 0.35 });
const SEM_PCT = { regen: 'de vida por segundo', regenMana: 'de mana por segundo' }, NOMES = { xp: 'de experiência', fogo: 'de proteção contra fogo', frio: 'de proteção contra gelo', ouro: 'de ouro', sorte: 'de sorte' };
/** "+10% Vida" para cada bonus de um prato. */
export const dizBonus = (b) => Object.entries(b).map(([k, v]) => `<li>${SEM_PCT[k] ? `+${String(v).replace('.', ',')} ${SEM_PCT[k]}` : `+${v}% ${NOMES[k] || `de ${AFIXOS[k].nome.toLowerCase()}`}`}</li>`).join('');
export const tamanho = (cm) => (cm >= 100 ? `${(cm / 100).toFixed(2).replace('.', ',')} m` : `${String(cm).replace('.', ',')} cm`);
const estrelas = (n) => `<span class="estrelas" aria-label="${n} de 3 estrelas">${'★'.repeat(n)}<s>${'★'.repeat(3 - n)}</s></span>`, raro = (n) => ['', 'Comum', 'Pouco comum', 'Raro', 'Muito raro', 'Lenda'][n];
const abas = (l, at) => `<div class="abas">${Object.entries(l).map(([k, n]) => `<button data-a="aba" data-v="${k}" aria-pressed="${k === at}">${n}</button>`).join('')}</div>`;

const livro = (h, e) => {
  const p = h.pesca, n = especies(p), sel = e.peixe && PEIXES[e.peixe] ? e.peixe : null, f = sel && PEIXES[sel], l = sel && p.livro[sel];
  const carta = f ? `<div class="imovel peixe ${l ? '' : 'falta'}"><img src="${fotoPeixe(sel)}" alt=""><div>${l ? `<b>${f.nome}</b>${estrelas(estrelasDoTam(sel, l[1]))}<small>${raro(f.raro)} · recorde ${tamanho(l[1])} · ${l[0] === 1 ? 'pescado 1 vez' : `pescado ${num(l[0])} vezes`}</small><p>${f.frase}</p>` : `<b>???</b><small>${raro(f.raro)}</small>`}<small>${icone('MapPin')}${f.unico ? 'Só o Seu Lorota sabe onde ele mora' : `${AGUAS[f.agua].nome}${f.hora ? `, ${HORAS[f.hora]}` : ''}`}</small></div></div>` : '';
  return `<div class="tenhos"><span class="tenho">${icone('Fish')}${n} de ${ORDEM_PEIXES.length} espécies</span></div>${carta}${Object.entries(AGUAS).map(([a, q]) => `<h4>${q.nome}</h4><div class="cardume">${ORDEM_PEIXES.filter((id) => PEIXES[id].agua === a && (!PEIXES[id].unico || p.livro[id] || h.hist.ativas.m_pesca5)).map((id) => `<button data-a="peixe" data-v="${id}" class="${p.livro[id] ? '' : 'falta'}" aria-pressed="${sel === id}" style="--cor:${PEIXES[id].cor}"><img src="${fotoPeixe(id)}" alt=""><span>${p.livro[id] ? PEIXES[id].nome : '???'}</span></button>`).join('')}</div>`).join('')}`;
};
const cozinha = (j, e, bt) => {
  const h = j.heroi, fogo = e.fogo || j.pesca.pertoDoFogo(), l = [...ORDEM_RECEITAS].sort((a, b) => (sabe(h, b) && !!separar(h, b)) - (sabe(h, a) && !!separar(h, a)) || sabe(h, b) - sabe(h, a));
  return `${fogo ? '' : '<p class="nota">Para cozinhar, chegue perto de uma fogueira, do fogo do Pipoca ou de um fogão em casa.</p>'}<div class="lista">${l.map((id) => {
    const r = RECEITAS[id], ok = sabe(h, id); if (!ok && CULTURAS[chaveDa(id)]) return `<div class="cart prato falta"><img src="${fotoPrato(id)}" alt=""><div><b>Receita secreta</b><p>A ideia aparece quando você colher algo novo na sua horta.</p></div></div>`; if (!ok) { const c = PEIXES[chaveDa(id)]; return `<div class="cart prato falta"><img src="${fotoPrato(id)}" alt=""><div><b>Receita secreta</b><p>A ideia aparece quando você pescar um peixe novo ${{ lago: 'no Lago Sereno', brejo: 'no Brejo da Neblina', gelo: 'no mar gelado', mar: 'na beira do mar', ilhas: 'perto das ilhas', fogo: 'na lava', ceu: 'no Varal de Cima' }[c.agua]}.</p></div></div>`; }
    const da = !!separar(h, id), n = h.pesca.pratos[id] || 0; return `<div class="cart prato"><img src="${fotoPrato(id)}" alt=""><div><b>${r.nome}${n ? ` <span class="marca">${n} pronto${n > 1 ? 's' : ''}</span>` : ''}</b><ul>${dizBonus(r.bonus)}<li class="sub">${Math.round(r.dura / 60)} min${r.turma ? ', para a turma toda' : ''}</li></ul><small class="pede">${Object.entries(r.pede).map(([k, q]) => { const t = PEIXES[k] || CULTURAS[k] || MATERIAIS[k] ? despensa(h, k)[k] || 0 : null; return `<span class="${t !== null && t < q ? 'pouco' : ''}">${q} ${nomeDoPede(k, q)}${t !== null ? ` (${t})` : ''}</span>`; }).join(' + ')}</small></div>${bt('cozinha', id, 'Cozinhar', { c: da && fogo ? 'forte' : '', d: !da || !fogo })}</div>`;
  }).join('')}</div>`;
};
const cesto = (h, bt, vende) => { const l = ORDEM_PEIXES.filter((id) => h.pesca.cesto[id]); return l.length ? `${vende && l.length > 1 ? `<p>${bt('vendePeixe', 'tudo', `Vender tudo por ${num(l.reduce((s, id) => s + h.pesca.cesto[id] * precoDoPeixe(id, h.nivel), 0))}`, { i: 'Coins' })}</p>` : ''}<div class="lista">${l.map((id) => `<div class="cart prato"><img src="${fotoPeixe(id)}" alt=""><div><b>${PEIXES[id].nome} ×${h.pesca.cesto[id]}</b><p>${raro(PEIXES[id].raro)}${vende ? ` · ${precoDoPeixe(id, h.nivel)} de ouro cada` : ''}</p></div>${vende ? `<div class="lado">${bt('vendePeixe', id, 'Vender 1')}${h.pesca.cesto[id] > 1 ? bt('vendePeixe', `${id}:99`, 'Todos') : ''}</div>` : ''}</div>`).join('')}</div>` : '<p class="vazio">O cesto está vazio. Chegue na beira da água e lance a linha.</p>'; };
const varas = (j, bt, custo) => { const h = j.heroi, v = h.pesca.vara; return `<div class="lista">${VARAS.slice(1).map((q, i) => { const n = i + 1, tem = n <= v, falta = h.nivel < q.nivel ? `Libera no nível ${q.nivel}` : ''; return `<div class="cart prato vara ${tem ? '' : 'falta2'}"><img src="${foto(`ferr_vara${n}`, { perto: 0.42, alto: 0.05 })}" alt=""><div><b>${q.nome}</b><p>${q.dica}</p><small>Segura peixe ${['', 'comum', 'pouco comum', 'raro', 'muito raro'][q.forca]} sem sofrer${q.sorte ? ` · peixe raro aparece ${Math.round(((1 + q.sorte / 40) ** 1.1 - 1) * 100)}% mais` : ''}</small>${tem || !q.preco ? '' : `<div class="preco">${custo(q.preco)}</div>`}</div>${n === v ? '<span class="marca">Em uso</span>' : tem ? '' : n === v + 1 ? bt('compraVara', n, falta || 'Comprar', { c: falta ? '' : 'forte', d: !!falta }) : ''}</div>`; }).join('')}</div>`; };

/** Aba da mochila: comer, ver o cesto e abrir o livro. */
export const htmlPesca = (j, bt) => { const h = j.heroi, p = h.pesca, l = ORDEM_RECEITAS.filter((id) => p.pratos[id]), at = j.eu.ativos.find((a) => a.prato); return `<div class="abre-pesca">${bt('livroPesca', 'livro', 'Livro de peixes', { i: 'BookOpen' })}${bt('livroPesca', 'cozinha', 'Receitas', { i: 'CookingPot' })}${bt('verHorta', '', 'Horta', { i: 'Sprout' })}</div>${at ? `<p class="nota">Fazendo efeito: ${at.nome}</p>` : ''}<h4>Pratos prontos</h4>${l.length ? `<div class="lista">${l.map((id) => `<div class="cart prato"><img src="${fotoPrato(id)}" alt=""><div><b>${RECEITAS[id].nome} ×${p.pratos[id]}</b><ul>${dizBonus(RECEITAS[id].bonus)}<li class="sub">${Math.round(RECEITAS[id].dura / 60)} min${RECEITAS[id].turma ? ', para a turma toda' : ''}</li></ul></div>${bt('comePrato', id, RECEITAS[id].turma ? 'Servir' : 'Comer', { c: 'forte' })}</div>`).join('')}</div>` : '<p class="vazio">Nenhum prato pronto. Cozinhe perto de um fogo.</p>'}${Object.keys(h.horta.cel).length ? `<h4>Colheita</h4>${htmlCeleiro(j, bt)}` : ''}<h4>Cesto</h4>${cesto(h, bt)}`; };
export const ACOES_PESCA = {
  verHorta: (ui) => { ui.abrir('horta', { aba: 'pedidos' }); return false; }, livroPesca: (ui, j, e, v) => { ui.abrir('pesca', { aba: v }); return false; },
  comePrato: (ui, j, e, id) => {
    const h = j.heroi, r = RECEITAS[id]; if (!j.eu.vivo) return; if (j.social.duelo) { som('erro'); return ui.aviso('Sem lanche no duelo!', 'ruim'); } if (!tirarPrato(h, id)) { som('erro'); return; }
    if (r.turma) j.lar._junto(FESTAS.peixada); else { j.eu.ativos = j.eu.ativos.filter((a) => !a.prato); j.ativar({ nome: r.nome, bonus: r.bonus, dura: r.dura, cor: r.cor, icone: r.icone, prato: id }); } som('nhac'); j.ef.curar(j.eu.x, j.eu.y, j.eu.z, r.cor); ui.aviso(r.turma ? 'Peixada servida para quem está perto!' : `${r.nome}: que delícia!`, 'bom'); j.progresso('comer', id); j.salvar();
  },
};
export const painelPesca = ({ bt, custo }) => ({
  html: (ui, j, e) => {
    const h = j.heroi, loja = j.pesca.noLorota(), ab = e.aba || (loja && h.pesca.vara ? 'vender' : 'livro'); if (!h.pesca.vara) return '<p class="vazio">O Seu Lorota ainda não emprestou a vara para você. Converse com ele na beira do Lago Sereno.</p>';
    return `${abas({ ...(loja ? { vender: 'Vender', varas: 'Varas' } : {}), livro: 'Livro', cozinha: 'Receitas' }, ab)}${ab === 'livro' ? livro(h, e) : ab === 'cozinha' ? cozinha(j, e, bt) : ab === 'varas' ? varas(j, bt, custo) : `<div class="tenhos"><span class="tenho">${icone('Coins')}${num(h.ouro)}</span></div>${cesto(h, bt, true)}`}`;
  },
  acoes: {
    aba: (ui, j, e, v) => { e.aba = v; }, peixe: (ui, j, e, v) => { e.peixe = e.peixe === v ? null : v; som('gota'); },
    cozinha: (ui, j, e, id) => { if (!e.fogo && !j.pesca.pertoDoFogo()) return; if (!cozinhar(j.heroi, id)) { som('erro'); return ui.aviso('Faltam ingredientes', 'ruim'); } som('fritura'); som('pegar'); ui.banner(RECEITAS[id].nome, RECEITAS[id].frase); j.progresso('cozinhar', id); j.salvar(); ui.marcar(); },
    vendePeixe: (ui, j, e, v) => { if (!j.pesca.noLorota()) return; const [id, n] = v.split(':'), o = id === 'tudo' ? ORDEM_PEIXES.reduce((s, k) => s + vender(j.heroi, k, 99), 0) : vender(j.heroi, id, +n || 1); if (!o) { som('erro'); return; } som('moeda'); ui.ganho(`+${num(o)} de ouro`, '#ffcf4a'); j.salvar(); ui.marcar(); },
    compraVara: (ui, j, e, v) => { if (!j.pesca.noLorota()) return; const r = comprarVara(j.heroi, +v); if (r) { som('erro'); return ui.aviso(r, 'ruim'); } som('raro'); ui.banner(VARAS[+v].nome, +v === TOPO_VARA ? 'A melhor de todas' : 'Peixe grande, aí vamos nós'); j.salvar(); ui.marcar(); },
  },
});
