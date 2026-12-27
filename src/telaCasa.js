// Painel da casa: o nivel, o que ganha no proximo, e as portas para o modo de decorar.
import { som } from './audio.js';
import { custoDoNivel, fichaDaCasa, impedeNivel, naCasa, niveisDe, nivelDaCasa, quintalDe, salaDe, subirCasa, vagasDoBau } from './casas.js';
import { desenharCasa } from './cenaCasas.js';
import { MATERIAIS } from './dados.js';
import { icone } from './icones.js';
import { loteDe } from './mundo.js';
import { fotoDe } from './retrato.js';
import { dentroDeCasa } from './terreno.js';
import { descontoDaOficina, nivelDa } from './vila.js';
import * as THREE from 'three';

const num = (n) => Math.round(n).toLocaleString('pt-BR'), esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** A casa de que o painel fala: a do interior ou do quintal em que a pessoa esta, ou a da vila. */
export function casaAqui(j) { const e = j.eu, l = dentroDeCasa(e.x) ? loteDe(e.x) : j.lar.quintalAqui(), d = l === null ? null : j.donoDe(l); return d?.minha ? { lote: l, m: d.imovel || null, c: d.casa } : { lote: e.lote, m: null, c: j.heroi.casa }; }
/** Foto da casa num nivel, com as cores de quem mora nela. */
const fotoNivel = (m, c, n) => fotoDe(`lar|${m?.id || 'vila'}|${n}|${c.parede}${c.telhado}${c.porta}${c.madeira}`, () => { const g = new THREE.Group(); desenharCasa(g, null, m, { ...c, nivel: n, fora: [], topo: null }, null, true); return g; }, { giro: 0.55, alto: 0.32 });
/** O maior dos dois: a oficina do Bira ou o ranking. */
const desconto = (j) => Math.max(j.vantagem?.desconto || 0, descontoDaOficina(nivelDa(j.heroi.vila, 'oficina')));

export const PAINEL_CASA = {
  html(ui, j) {
    const h = j.heroi, { m, c, lote } = casaAqui(j), n = nivelDaCasa(c, m), L = niveisDe(m), f = fichaDaCasa(c, m), prox = L[n], p = custoDoNivel(c, m, desconto(j)), nao = prox && impedeNivel(h, c, m, desconto(j)), s = salaDe(c, m), dentro = dentroDeCasa(j.eu.x), S = prox && salaDe({ ...c, nivel: n + 1 }, m);
    const ganha = prox ? [S.l > s.l && `Sala de ${S.l} por ${S.f} metros`, prox.moveis > f.moveis && `${prox.moveis} móveis por dentro`, prox.fora > f.fora && `${prox.fora} enfeites por fora`, prox.vagas > f.vagas && `${prox.vagas - f.vagas} vagas a mais no baú`].filter(Boolean) : [];
    const pede = p ? Object.entries(p).map(([k, q]) => { const tem = k === 'ouro' ? h.ouro : h.materiais[k] || 0; return `<span class="pede ${tem >= q ? 'da' : ''}">${k === 'ouro' ? `<i class="cor-ouro">${icone('Coins')}</i>` : `<i style="--cor:${MATERIAIS[k].cor}" class="mat-p"></i>`}<b>${num(tem)}/${num(q)}</b><small>${k === 'ouro' ? 'ouro' : MATERIAIS[k].nome.toLowerCase()}</small></span>`; }).join('') : '';
    return `<div class="lar"><img src="${fotoNivel(m, c, n)}" alt=""><div><h3>${esc(m ? m.nome : 'Casa da vila')}</h3><span class="est" aria-label="Nível ${n} de ${L.length}">${L.map((_, i) => `<i class="${i < n ? 'cheio' : ''}"></i>`).join('')}</span><p>${esc(f.nome)}. ${c.moveis.length} de ${f.moveis} móveis, ${c.fora.length} de ${f.fora} enfeites no quintal, baú com ${vagasDoBau(h)} vagas.</p><div class="bts"><button class="bt forte" data-a="dentro" data-v="${lote}">${icone('Sofa')}Decorar por dentro</button><button class="bt forte" data-a="fora" data-v="${lote}">${icone('Trees')}Decorar por fora</button></div></div></div>
      ${prox ? `<h4>Aumentar para o nível ${n + 1}</h4><div class="lar vem"><img src="${fotoNivel(m, c, n + 1)}" alt=""><div><h3>${esc(prox.nome)}</h3><ul>${ganha.map((g) => `<li>${g}</li>`).join('')}</ul><div class="custos">${pede}</div>${desconto(j) ? `<p class="nota">Já com ${desconto(j)}% de desconto</p>` : ''}<button class="bt ${nao ? '' : 'forte'}" data-a="subir" data-v="${lote}" ${nao ? 'disabled' : ''}>${icone('Hammer')}${esc(nao || 'Aumentar a casa')}</button></div></div>` : '<p class="nota">Sua casa está no nível máximo. Agora é só caprichar na decoração!</p>'}${dentro ? '' : '<p class="nota">Dica: dentro de casa dá para dormir, cozinhar e tocar com os móveis. No quintal, a hortinha dá ervas.</p>'}`;
  },
  acoes: {
    dentro: (ui, j, e, v) => { ui.fechar(); j.decorar.abrir(+v, false); return false; },
    fora: (ui, j, e, v) => { ui.fechar(); j.decorar.abrir(+v, true); return false; },
    subir: (ui, j, e, v) => {
      const { m, c, lote } = casaAqui(j); if (+v !== lote || !subirCasa(j.heroi, c, m, desconto(j))) { som('erro'); return; } const p = j.lar.lugar(lote); som('raro'); ui.banner(m ? m.nome : 'Casa maior!', `Nível ${nivelDaCasa(c, m)}: ${fichaDaCasa(c, m).nome}`); j.aventura.evento('casa', lote); j.lar.refazer(); j.salvar(); j.rede.anunciar(); ui.marcar();
      if (!dentroDeCasa(j.eu.x)) { j.ef.pilar(p.x, p.z, 3, '#ffe08a', 1.6); j.ef.tremer(0.25); const q = naCasa(p, j.eu.x, j.eu.z), z = quintalDe(m, nivelDaCasa(c, m)).casa; if (Math.abs(q.x) < z.x + 0.6 && q.z > z.z0 - 0.6 && q.z < z.z1 + 0.6) j.irPara(p.x + Math.sin(p.r) * (z.z1 + 2), p.z + Math.cos(p.r) * (z.z1 + 2)); }
    },
  },
};

