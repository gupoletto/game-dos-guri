// Painel da horta: escolher o que plantar, o celeiro e os pedidos do dia. As contas ficam em horta.js; a cena, em plantar.js.
import { som } from './audio.js';
import { CULTURAS, ORDEM, abriu, dizFalta, doDia, entregar, plantar, precoDaSemente, valeCada, vender } from './horta.js';
import { icone } from './icones.js';
import { criarObjeto, matFosco } from './modelos.js';
import { fotoDe } from './retrato.js';
import { num } from './ui.js';

export const fotoFruto = (id) => fotoDe(`fruto_${id}`, () => criarObjeto(`fruto_${id}`, null, { material: matFosco }), { lado: 160, giro: 0.3, alto: 0.3, perto: 0.92 });
const abas = (l, at) => `<div class="abas">${Object.entries(l).map(([k, n]) => `<button data-a="aba" data-v="${k}" aria-pressed="${k === at}">${n}</button>`).join('')}</div>`, vg = (v) => String(v).replace('.', ',');
const daVez = (j, e) => j.roca.l.find((l) => l.minha && l.lote === e.lote && l.i === e.i && !l.leira.p), vazios = (j, e) => j.roca.l.filter((l) => l.minha && l.lote === e.lote && !l.leira.p);
export const htmlCeleiro = (j, bt, vende) => {
  const h = j.heroi, c = h.horta.cel, l = ORDEM.filter((id) => c[id]); if (!l.length) return '<p class="vazio">O celeiro está vazio. Plante no quintal da sua casa.</p>';
  return `${vende && l.length > 1 ? `<p>${bt('vende', 'tudo', `Vender tudo por ${num(l.reduce((s, id) => s + Math.max(1, Math.round(c[id] * valeCada(id, h.nivel))), 0))}`, { i: 'Coins' })}</p>` : ''}<div class="lista">${l.map((id) => `<div class="cart prato"><img src="${fotoFruto(id)}" alt=""><div><b>${CULTURAS[id].nome} ×${c[id]}</b><p>${vende ? `${vg(valeCada(id, h.nivel))} de ouro cada` : CULTURAS[id].dito}</p></div>${vende ? `<div class="lado">${bt('vende', id, 'Vender 1')}${c[id] > 1 ? bt('vende', `${id}:999`, 'Todos') : ''}</div>` : ''}</div>`).join('')}</div>`;
};
const semear = (j, e, bt) => {
  const h = j.heroi, livres = vazios(j, e).length; return `<p class="nota">Regue quando aparecer a gota: são três vezes, e cada uma adianta a colheita. Quem rega as três colhe um a mais, e de vez em quando nasce uma gigante.</p><div class="lista">${ORDEM.map((id) => {
    const C = CULTURAS[id], ok = abriu(h, id), o = precoDaSemente(id, h.nivel), pode = ok && h.ouro >= o; return `<div class="cart prato ${ok ? '' : 'falta2'}"><img src="${fotoFruto(id)}" alt=""><div><b>${C.nome}</b><p>${ok ? C.dito : `Libera no nível ${C.nivel}`}</p><small>${icone('Clock')}${dizFalta(C.tempo)} · dá ${C.rende[0]} a ${C.rende[1]} · ${vg(valeCada(id, h.nivel))} de ouro cada</small></div>${ok ? `<div class="lado">${bt('planta', id, `Plantar · ${num(o)}`, { c: 'forte', d: !pode })}${livres > 1 ? bt('planta', `${id}:todos`, `Nos ${livres} · ${num(o * livres)}`, { d: h.ouro < o * livres }) : ''}</div>` : ''}</div>`;
  }).join('')}</div>`;
};
const pedidos = (j, bt, la) => {
  const h = j.heroi, l = doDia(h, j.roca.agora()); return `<p class="nota">${la ? 'O Seu Nonô leva a encomenda. Os pedidos trocam à meia-noite.' : 'Leve a encomenda para o Seu Nonô, na roça ao sul da vila. Os pedidos trocam à meia-noite.'}</p><div class="lista">${l.map((q) => {
    const C = CULTURAS[q.id], tem = h.horta.cel[q.id] || 0; return `<div class="cart prato ${q.feito ? 'falta2' : ''}"><img src="${fotoFruto(q.id)}" alt=""><div><b>${q.n} ${q.n > 1 ? C.varios : C.nome.toLowerCase()}</b><p>${q.quem} ${q.pra}.</p><small>${icone('Coins')}${num(q.ouro)} · ${num(q.xp)} de experiência${q.feito ? '' : ` · você tem ${tem}`}</small></div>${q.feito ? '<span class="marca">Entregue</span>' : la ? bt('entrega', q.i, 'Entregar', { c: 'forte', d: tem < q.n }) : ''}</div>`;
  }).join('')}</div>`;
};
export const painelHorta = ({ bt }) => ({
  html: (ui, j, e) => {
    const h = j.heroi, la = j.roca.noNono(), planta = !!daVez(j, e); if (e.aba === 'plantar' && !planta) e.aba = 'celeiro'; const ab = e.aba || (la ? 'pedidos' : 'celeiro');
    return `${abas({ ...(planta ? { plantar: 'Plantar' } : {}), pedidos: 'Pedidos', celeiro: 'Celeiro' }, ab)}<div class="tenhos"><span class="tenho">${icone('Coins')}${num(h.ouro)}</span></div>${ab === 'plantar' ? semear(j, e, bt) : ab === 'pedidos' ? pedidos(j, bt, la) : `${la ? '' : '<p class="nota">Para vender, leve ao Seu Nonô, na roça ao sul da vila. A colheita também serve para cozinhar.</p>'}${htmlCeleiro(j, bt, la)}`}`;
  },
  acoes: {
    aba: (ui, j, e, v) => { e.aba = v; },
    planta: (ui, j, e, v) => {
      const [id, todos] = v.split(':'), l = daVez(j, e); if (!l) return; let n = 0, nao = null; for (const q of todos ? vazios(j, e) : [l]) { nao = plantar(j.heroi, q.leira, id, j.roca.agora()); if (nao) break; n++; j.roca.plantou(q); }
      if (!n) { som('erro'); return ui.aviso(nao, 'ruim'); } som('moeda'); ui.fechar(); j.progresso('plantar', id, n); j.roca.salvar(); j.roca._ve(); ui.aviso('Plantado! Regue para crescer mais rápido', 'bom'); return false;
    },
    vende: (ui, j, e, v) => { if (!j.roca.noNono()) return; const [id, n] = v.split(':'), o = id === 'tudo' ? ORDEM.reduce((s, k) => s + vender(j.heroi, k, 999), 0) : vender(j.heroi, id, +n || 1); if (!o) { som('erro'); return; } som('moeda'); ui.ganho(`+${num(o)} de ouro`, '#ffcf4a'); j.salvar(); ui.marcar(); },
    entrega: (ui, j, e, i) => { if (!j.roca.noNono()) return; const q = entregar(j.heroi, +i, j.roca.agora()); if (!q) { som('erro'); return; } som('missao'); j.dar({ ouro: q.ouro, xp: q.xp }); j.pontuar(8); if (q.todos) { ui.banner('Freguesia feliz', 'Os três pedidos de hoje foram entregues'); j.pontuar(12); } j.progresso('pedido', q.id); j.salvar(); ui.marcar(); },
  },
});
