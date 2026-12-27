// Aba "Elementos" da ferraria: acordar a arma com fogo, gelo, raio e companhia, subir o grau, trocar de elemento e passar para outra arma.
// As contas estao em encantos.js. As pecas do painel (precos, botoes, cartoes) vem de paineis.js por `K`.
import * as THREE from 'three';
import { jeitoComArma, precoDoJeito } from './afinidade.js';
import { som } from './audio.js';
import { vestir } from './brilhos.js';
import { ARMAS, ELEMENTOS, INIMIGOS, RARIDADES } from './dados.js';
import { ENCANTOS, GRAUS, NIVEL_ENC, ORDEM_ENC, PEDE, custoEncanto, custoMudanca, custoTroca, encDe, nomeDoEnc, resumo } from './encantos.js';
import { icone } from './icones.js';
import { LENDAS, lendaDe } from './lendarias.js';
import { etapaDe } from './missoes.js';
import { criarObjeto, matFosco } from './modelos.js';
import { fotoDe } from './retrato.js';
import { esc } from './ui.js';

const armas = (h) => [h.equip.arma, ...h.mochila.filter((x) => x.slot === 'arma')].filter(Boolean), algum = (h) => armas(h).some(encDe);
/** A primeira arma acordada da missao e por conta da Dona Brasa. */
export const deGraca = (h) => !algum(h) && Object.keys(h.hist.ativas).some((id) => etapaDe(h.hist, id)?.t === 'encantar');
/** Foto da arma ja vestida com o elemento. */
export function fotoArma(i, enc = encDe(i), lado = 190) {
  const L = lendaDe(i); return fotoDe(`forja|${L || i.base}|${i.raridade}|${enc || ''}`, () => { const cor = RARIDADES[i.raridade].cor, g = criarObjeto(L ? `arma_l_${L}` : `arma_${i.base}`, L ? { brilho: LENDAS[L].cor } : { roupa1: '#6b4428', roupa2: '#3d74c4', roupa3: '#d8c49a', ...(i.raridade ? { ouro: cor, brilho: cor } : {}) }, { material: matFosco }), l = []; g.traverse((m) => { if (m.isMesh) l.push(m); }); vestir(l, enc); const w = new THREE.Group(); w.add(g); g.rotation.z = -0.72; return w; }, { lado, giro: i.base === 'arco' ? 0.9 : 0.35, alto: 0.05, perto: 0.86 });
}
const pinos = (n, cor) => `<span class="pinos" style="--cor:${cor}" aria-label="grau ${n} de ${NIVEL_ENC}">${Array.from({ length: NIVEL_ENC }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span>`;
const lista = (el) => { const E = ENCANTOS[el].elem, f = Object.values(INIMIGOS).filter((x) => x.fraco?.includes(E)).map((x) => x.nome); return f.length ? `<p class="sub">Dói mais em: ${f.slice(0, 5).join(', ')}${f.length > 5 ? ` e mais ${f.length - 5}` : ''}</p>` : ''; };

/** O que o botao vai fazer com a arma `i` e o elemento `el`: { tipo, n, custo, pede } ou null se ja esta no maximo. */
export function proximoEncanto(h, i, el) {
  const e = encDe(i), f = precoDoJeito(h, el); if (deGraca(h)) return { tipo: 'acordar', n: 1, custo: {}, pede: PEDE[0] };
  if (e && e[0] !== el) return { tipo: 'trocar', n: e[1], custo: custoTroca(el, e[1], f), pede: PEDE[e[1] - 1] }; const n = (e?.[1] || 0) + 1; return n > NIVEL_ENC ? null : { tipo: e ? 'subir' : 'acordar', n, custo: custoEncanto(el, n, f), pede: PEDE[n - 1] };
}

export function htmlEncantos(ui, j, e, K) {
  const h = j.heroi, l = armas(h); if (!l.length) return '<p class="vazio">Você está sem arma. Traga uma e a Dona Brasa acorda ela.</p>';
  const i = l.find((x) => x.id === e.arma) || l[0], enc = encDe(i), el = e.elem || enc?.[0] || ORDEM_ENC[0], E = ENCANTOS[el], p = proximoEncanto(h, i, el), jeito = jeitoComArma(h, el), n = p?.n || NIVEL_ENC, outras = enc ? [] : l.filter((x) => x !== i && encDe(x));
  const passo = (g, t) => `<li class="${n >= g ? '' : 'longe'}">${t}${n >= g ? '' : ` <small>grau ${g}</small>`}</li>`, botao = !p ? `<p class="b">No máximo! Não tem arma mais acordada que essa.</p>` : `<div>${K.bt('encantar', i.id, { acordar: `Acordar com ${E.nome}`, subir: `Subir para ${GRAUS[p.n]}`, trocar: `Trocar para ${E.nome}` }[p.tipo], { c: 'forte', i: E.icone, d: h.nivel < p.pede })} ${Object.keys(p.custo).length ? K.custo(p.custo) : '<b class="b">por conta da casa</b>'}<small>${h.nivel < p.pede ? `precisa ser nível ${p.pede}` : p.tipo === 'trocar' ? 'mantém o grau, pela metade do preço' : jeito > 1 ? 'sua classe paga menos e bate mais forte' : ''}</small></div>`;
  return `<p class="nota">Escolha a arma e o elemento. Vale para qualquer uma: espada, machado, lança, arco, cajado.</p><div class="grade armas" data-rola>${l.map((x) => K.cartao(x, 'arma', x.id, x === i, h.equip.arma === x ? '<b class="uso">em uso</b>' : '')).join('')}</div>
  <div class="forja" style="--cor:${E.cor};--claro:${E.claro}"><div class="alma ${performance.now() - (e.acendeu || 0) < 500 ? 'acendeu' : ''}"><img src="${fotoArma(i, [el, n])}" alt=""><b>${esc(i.nome)}</b>${enc ? `<span style="color:${ENCANTOS[enc[0]].cor}">${nomeDoEnc(enc)}</span>${pinos(enc[1], ENCANTOS[enc[0]].cor)}` : `<span class="sub">${ARMAS[i.base].nome} dormindo</span>${pinos(0, E.cor)}`}</div>
  <div><div class="elementos">${ORDEM_ENC.map((k) => `<button data-a="elem" data-v="${k}" aria-pressed="${k === el}" style="--cor:${ENCANTOS[k].cor}" title="${ENCANTOS[k].nome}">${icone(ENCANTOS[k].icone)}<span>${ENCANTOS[k].nome}</span>${jeitoComArma(h, k) > 1 ? '<em title="combina com a sua classe">★</em>' : ''}</button>`).join('')}</div>
  <div class="detalhe"><h3>${E.nome} ${GRAUS[n]}${p?.tipo === 'subir' ? ' <small>próximo grau</small>' : ''}</h3><p>${E.faz}</p><ul>${resumo(el, n, jeito).map((t) => `<li class="b">${t}</li>`).join('')}${passo(3, E.fim)}${passo(5, E.morte)}</ul>${ELEMENTOS[E.elem] ? lista(el) : ''}<div class="bts col">${botao}${outras.map((x) => { const q = encDe(x), c = custoMudanca(q[1]); return `<div>${K.bt('passar', x.id, `Passar o ${nomeDoEnc(q)} para cá`, { i: 'ArrowLeftRight' })} ${K.custo(c)}<small>sai de ${esc(x.nome)}</small></div>`; }).join('')}</div></div></div></div>`;
}

export const ACOES_ENCANTOS = (K) => ({
  arma: (ui, j, e, v) => { e.arma = v; e.elem = null; }, elem: (ui, j, e, v) => { e.elem = v; som(ENCANTOS[v]?.som || 'clique'); },
  encantar: (ui, j, e, v) => { const h = j.heroi, i = armas(h).find((x) => x.id === v), el = Object.hasOwn(ENCANTOS, e.elem || '') ? e.elem : encDe(i)?.[0] || ORDEM_ENC[0], p = i && proximoEncanto(h, i, el); if (!p || h.nivel < p.pede || !K.gasta(ui, h, p.custo)) return; i.enc = [el, p.n]; pronto(ui, j, i, p.tipo === 'acordar'); },
  passar: (ui, j, e, v) => { const h = j.heroi, l = armas(h), de = l.find((x) => x.id === v), i = l.find((x) => x.id === e.arma) || l[0], q = encDe(de); if (!q || encDe(i) || i === de || !K.gasta(ui, h, custoMudanca(q[1]))) return; i.enc = [...q]; delete de.enc; e.elem = null; pronto(ui, j, i, false); },
});
function pronto(ui, j, i, primeira) {
  const E = ENCANTOS[i.enc[0]], e = j.eu; som('ferro'); setTimeout(() => som(E.som), 180); ui.est.acendeu = performance.now(); if (primeira) ui.aviso(`${i.nome} acordou com ${E.nome}!`, 'bom'); j.mudou(true); j.briga.verEstouro({ el: ORDEM_ENC.indexOf(i.enc[0]), x: e.x, z: e.z, r: 1.6 }); j.aventura.evento('encantar', i.enc[0]);
}
