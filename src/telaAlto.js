// Painel do Altino, na oficina enterrada: melhorar gancho, asas e luvas e escolher os panos. As contas ficam em alto.js.
import { APARELHOS, NIVEL_ALTO, PANOS, TIRAS, TOPO_ALTO, TOTAL_PENAS, folegoMax, melhorarAlto, penasDe } from './alto.js';
import { som } from './audio.js';
import { faltaDoBarco } from './barcos.js';
import { etiqueta } from './controles.js';
import { MATERIAIS } from './dados.js';
import { icone } from './icones.js';
import { criarObjeto, matFosco } from './modelos.js';
import { fotoDe } from './retrato.js';
import { num } from './ui.js';
import * as THREE from 'three';

const NOMES = ['Ponta', 'Meio', 'Raiz'], num1 = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const foto = (panos) => fotoDe(`asas|${panos.join('.')}`, () => { const g = new THREE.Group(), c = Object.fromEntries(TIRAS.map((t, i) => [t, PANOS[panos[i]][0]])); for (const [q, l] of [['asa_d', -1], ['asa_e', 1]]) { const o = criarObjeto(q, c, { material: matFosco }); o.position.x = l * 0.09; o.rotation.z = l * 0.14; g.add(o); } g.add(criarObjeto('asa_mochila', null, { material: matFosco })); g.rotation.x = 0.95; return g; }, { giro: 0, alto: 0.1 });
const NUMEROS = { gancho: (n) => `alcança ${APARELHOS.gancho.alcance[n]} m · volta em ${num1(APARELHOS.gancho.recarga[n])} s`, asas: (n) => `${num1(APARELHOS.asas.vel[n])} m/s · desce ${num1(APARELHOS.asas.desce[n])} m por segundo`, luvas: (n) => `sobe ${num1(APARELHOS.luvas.sobe[n])} m/s · aguenta ${Math.round(100 / APARELHOS.luvas.gasta[n])} s` };
const COMO = { gancho: () => `Olhe para uma bandeirinha vermelha e lance${etiqueta('gancho') ? ` (${etiqueta('gancho')} ou ${etiqueta('interagir')})` : ''}`, asas: () => 'Pule e, no ar, pule de novo', luvas: () => 'Empurre o corpo contra o barranco, a pedra ou o tronco' };
const mudou = (j) => { j.voo.mudou(); j.mudou(); j.salvar(); j.rede.anunciar(); };

export const painelAlto = ({ bt, custo, gota }) => ({
  html: (ui, j) => {
    const h = j.heroi, a = h.alto, penas = penasDe(a), quais = [...new Set(Object.keys(APARELHOS).flatMap((k) => Object.keys(APARELHOS[k].custos[Math.min(TOPO_ALTO, a[k] + 1)] || {})))].filter((k) => k !== 'ouro');
    const topo = `<div class="tenhos"><span class="tenho">${icone('Coins')}${num(h.ouro)}</span>${quais.map((k) => `<span class="tenho">${gota(k)}${num(h.materiais[k] || 0)} ${MATERIAIS[k].nome}</span>`).join('')}</div>`;
    const penasHtml = `<div class="cart penas"><span class="quad" style="--cor:#ffcf4a">${icone('Feather')}</span><div><b>Penas douradas: ${penas} de ${TOTAL_PENAS}</b><span class="barrinha"><i style="width:${((penas / TOTAL_PENAS) * 100).toFixed(1)}%"></i></span><p>Uma em cada poleiro do mundo. Elas aumentam o fôlego (agora ${Math.round(folegoMax(a))}) e liberam panos novos. As que faltam aparecem no mapa, nos lugares que você já conhece.</p></div></div>`;
    const cartas = Object.entries(APARELHOS).map(([k, o]) => {
      const n = a[k], cheio = n >= TOPO_ALTO, c = o.custos[n + 1], nao = !n ? '' : cheio ? '' : h.nivel < NIVEL_ALTO[n + 1] ? `Libera no nível ${NIVEL_ALTO[n + 1]}` : faltaDoBarco(h, c);
      return `<div class="cart obrabarco ${n ? '' : 'sem'}"><span class="quad">${icone(o.icone)}</span><div><b>${o.nome}</b><span class="rank" aria-label="Nível ${n} de ${TOPO_ALTO}">${'■'.repeat(n)}<s>${'■'.repeat(TOPO_ALTO - n)}</s></span>${n ? `<p>${NUMEROS[k](n)}</p><small>${COMO[k]()}</small>${cheio ? '<small>No máximo</small>' : `<p class="depois">Depois: ${NUMEROS[k](n + 1)}</p><div class="preco">${custo(c)}</div>`}` : '<p>O Altino entrega na missão dele. Fale com ele.</p>'}</div>${!n || cheio ? '' : bt('melhorarAlto', k, nao || 'Melhorar', { c: 'forte', d: !!nao })}</div>`;
    }).join('');
    const panos = a.asas ? `<h4>Panos das asas</h4><div class="imovel panos"><img src="${foto(a.panos)}" alt="Suas asas"><div class="tintas">${NOMES.map((nome, q) => `<div><small>${nome}</small><div class="pelos">${PANOS.map(([cor, pede], i) => `<button data-a="pano" data-v="${q}.${i}" aria-pressed="${a.panos[q] === i}" ${pede > penas ? `disabled title="${pede} penas"` : ''} aria-label="${nome}: cor ${i + 1}${pede > penas ? `, pede ${pede} penas douradas` : ''}" style="--c:${cor}">${pede > penas ? pede : ''}</button>`).join('')}</div></div>`).join('')}<p class="nota">O número é quantas penas a cor pede.</p></div></div>` : '';
    return `${topo}${penasHtml}<div class="lista">${cartas}</div>${panos}`;
  },
  acoes: {
    melhorarAlto: (ui, j, e, v) => { const r = melhorarAlto(j.heroi, v); if (r) { som('erro'); ui.aviso(r, 'ruim'); return; } som('ferro'); som('asas'); ui.aviso(`${APARELHOS[v].nome}: nível ${j.heroi.alto[v]}`, 'bom'); mudou(j); },
    pano: (ui, j, e, v) => { const [q, i] = v.split('.').map(Number), p = PANOS[i]; if (!p || !(q >= 0 && q < TIRAS.length)) return; if (p[1] > penasDe(j.heroi.alto)) { som('erro'); ui.aviso(`Esta cor pede ${p[1]} penas douradas`, 'ruim'); return; } j.heroi.alto.panos[q] = i; som('pegar'); mudou(j); },
  },
});
