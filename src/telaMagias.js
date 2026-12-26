// Aba Magias do painel de habilidades: o grimorio com as nove runas, o grau de cada uma e onde achar as que faltam.
import { etiqueta, toque } from './controles.js';
import { PEDRAS } from './historia/lugares.js';
import { GRAU_MAX, MAGIAS, ORDEM, conhecidas, forcaMagia, grauDe, proximoGrau, recargaMagia, runaSvg } from './magias.js';
import { neveEm } from './terreno.js';
import { REGIOES, regiaoEm } from './regioes.js';

const onde = (id) => { const p = PEDRAS[id]; return REGIOES[regiaoEm(p.x, p.z, neveEm(p.x, p.z)).a].nome; };
const golpes = (M) => (M.golpes || M.n || 1);
export function htmlMagias(h) {
  const tem = conhecidas(h).length, k = etiqueta('magia');
  return `<p class="pontos">${tem} de ${ORDEM.length} runas</p><p class="nota">${tem ? `${toque ? 'Toque no botão da runa' : k ? `Aperte ${k}` : 'Escolha uma tecla para a magia nos ajustes'} e desenhe a runa na tela. Traço caprichado bate até 25% mais forte. Tocar no nome da magia também lança, sem o bônus.` : 'A Dona Zulmira, na tenda a noroeste da vila, ensina a primeira runa.'}</p><div class="lista">${ORDEM.map((id) => {
    const M = MAGIAS[id], g = grauDe(h, id), p = proximoGrau(h, id); if (!g) return `<div class="cart mag falta" style="--cor:${M.cor}"><span class="quad">${runaSvg(id, 11)}</span><div><b>${M.nome}</b><p>${M.desc}</p><p class="sub">${h.nivel < M.nivel ? `A pedra acorda no nível ${M.nivel}` : 'A pedra já acordou'} · ${onde(id)}</p></div></div>`;
    return `<div class="cart mag" style="--cor:${M.cor}"><span class="quad">${runaSvg(id, 11)}</span><div><b>${M.nome}</b><span class="rank">${'●'.repeat(g)}${'○'.repeat(GRAU_MAX - g)}</span><p>${M.desc}</p><p class="sub">${Math.round((M.mult * golpes(M) + (M.final || 0)) * forcaMagia(g) * 100)}% do dano · ${M.mana} de mana · ${recargaMagia(id, g).toFixed(1).replace('.', ',').replace(',0', '')} s</p>${p ? `<div class="uso" title="Use a magia para subir de grau"><i style="width:${(p[0] / p[1]) * 100}%"></i><span>${p[0]}/${p[1]} usos</span></div>` : '<p class="sub">Grau máximo</p>'}</div></div>`;
  }).join('')}</div>`;
}
