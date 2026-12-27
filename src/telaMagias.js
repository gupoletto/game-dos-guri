// Aba Magias do painel de habilidades: o grimorio com as nove runas, o grau de cada uma e onde achar as que faltam.
import { classeDoJeito, jeitoComMagia, jeitoDe, quemGosta } from './afinidade.js';
import { etiqueta, toque } from './controles.js';
import { CLASSES } from './dados.js';
import { PEDRAS } from './historia/lugares.js';
import { GRAU_MAX, MAGIAS, ORDEM, conhecidas, danoDoJeito, forcaMagia, grauDe, manaDaMagia, nivelDaMagia, proximoGrau, recargaMagia, runaSvg } from './magias.js';
import { ENCANTOS } from './encantos.js';
import { icone } from './icones.js';
import { neveEm } from './terreno.js';
import { REGIOES, regiaoEm } from './regioes.js';

const onde = (id) => { const p = PEDRAS[id]; return REGIOES[regiaoEm(p.x, p.z, neveEm(p.x, p.z)).a].nome; };
const golpes = (M) => (M.golpes || M.n || 1);
const nomes = (l) => l.map((x, i) => `${i ? (i === l.length - 1 ? ' e ' : ', ') : ''}<b>${x}</b>`).join('');
/** O que a classe tem de proprio, em um cartao. Aparece aqui e na criacao do personagem. */
export function cartaoJeito(h, titulo = '') {
  const J = jeitoDe(h), E = J.embalo; return `<div class="jeito" style="--cor:${E.cor}">${titulo ? `<h4>${titulo}</h4>` : ''}<p>★ Aprende mais cedo ${nomes(J.magias.map((m) => MAGIAS[m].nome))}, com 25% a mais de dano, menos mana e grau que sobe mais rápido.</p><p>${icone(E.icone)}<b>${E.nome}</b>: lançar uma delas dá ${E.diz} por ${E.dura} s.</p><p>${icone('Hammer')}Arma com ${nomes(J.armas.map((a) => ENCANTOS[a].nome))} sai mais barata e bate mais forte.</p><p>${icone('Star')}<b>${J.dom.nome}</b>: ${J.dom.diz}, sempre.</p></div>`;
}
export function htmlMagias(h) {
  const tem = conhecidas(h).length, k = etiqueta('magia');
  return `<p class="pontos">${tem} de ${ORDEM.length} runas</p><p class="nota">${tem ? `${toque ? 'Toque no botão da runa' : k ? `Aperte ${k}` : 'Escolha uma tecla para a magia nos ajustes'} e desenhe a runa na tela. Traço caprichado bate até 25% mais forte. Tocar no nome da magia também lança, sem o bônus.` : 'A Dona Zulmira, na tenda a noroeste da vila, ensina a primeira runa.'}</p>${cartaoJeito(h, h.classe === 'propria' ? `Sua classe tem o jeito do ${CLASSES[classeDoJeito(h)].nome}` : `O jeito do ${CLASSES[h.classe]?.nome}`)}<div class="lista">${ORDEM.map((id) => {
    const M = MAGIAS[id], g = grauDe(h, id), p = proximoGrau(h, id), leva = jeitoComMagia(h, id), nv = nivelDaMagia(h, id), sinal = leva ? '<em class="leva">★ da sua classe</em>' : ''; if (!g) return `<div class="cart mag falta ${leva ? 'gosta' : ''}" style="--cor:${M.cor}"><span class="quad">${runaSvg(id, 11)}</span><div><b>${M.nome}</b>${sinal}<p>${M.desc}</p><p class="sub">${h.nivel < nv ? `A pedra acorda no nível ${nv}${leva && nv < M.nivel ? ` (${M.nivel} para os outros)` : ''}` : 'A pedra já acordou'} · ${onde(id)}${leva ? '' : ` · combina com ${quemGosta(id).map((c) => CLASSES[c].nome).join(', ')}`}</p></div></div>`;
    return `<div class="cart mag ${leva ? 'gosta' : ''}" style="--cor:${M.cor}"><span class="quad">${runaSvg(id, 11)}</span><div><b>${M.nome}</b>${sinal}<span class="rank">${'●'.repeat(g)}${'○'.repeat(GRAU_MAX - g)}</span><p>${M.desc}</p><p class="sub">${Math.round((M.mult * golpes(M) + (M.final || 0)) * forcaMagia(g) * danoDoJeito(h, id) * 100)}% do dano · ${manaDaMagia(h, id)} de mana · ${recargaMagia(id, g).toFixed(1).replace('.', ',').replace(',0', '')} s</p>${p ? `<div class="uso" title="Use a magia para subir de grau"><i style="width:${(p[0] / p[1]) * 100}%"></i><span>${p[0]}/${p[1]} usos</span></div>` : '<p class="sub">Grau máximo</p>'}</div></div>`;
  }).join('')}</div>`;
}
