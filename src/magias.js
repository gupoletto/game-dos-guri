// Magias: o que cada runa faz, quanto custa e como melhora. So numeros e regras, sem tela (os efeitos estao em feitico.js).
// Qualquer classe aprende. Cada runa dorme numa pedra do mapa: a pessoa copia o desenho e passa a lancar desenhando.
import { JEITO, jeitoComMagia } from './afinidade.js';
import { RUNAS } from './runas.js';

export const MAGIAS = {
  luz: { nome: 'Vaga-lumes', runa: 'Runa da Luz', elem: 'luz', cor: '#ffe27a', claro: '#fff6c8', nivel: 3, mana: 20, recarga: 18, n: 5, mult: 0.5, dura: 18, alcance: 11, desc: 'Vaga-lumes giram em volta de você, clareiam o escuro, curam aos poucos e voam em quem chegar perto.' },
  raio: { nome: 'Trovoada', runa: 'Runa do Raio', elem: 'raio', cor: '#b9a4ff', claro: '#f1ecff', nivel: 5, mana: 24, recarga: 9, mult: 1.8, raio: 3.2, alcance: 20, salta: 4, efeito: { atordoa: 0.8 }, desc: 'O céu escurece e um raio cai no alvo. A faísca ainda salta para quem estiver perto.' },
  vento: { nome: 'Pé de Vento', runa: 'Runa do Vento', elem: 'pancada', cor: '#8fe8c8', claro: '#e4fff5', nivel: 9, mana: 34, recarga: 20, mult: 0.42, golpes: 9, dura: 5.4, raio: 3.4, alcance: 16, puxa: 2.2, desc: 'Um redemoinho passeia atrás dos inimigos, puxa todo mundo para dentro e não larga.' },
  agua: { nome: 'Ressaca', runa: 'Runa da Água', elem: 'gelo', cor: '#4cc4ee', claro: '#e2f8ff', nivel: 12, mana: 30, recarga: 15, mult: 1.35, largura: 9, alcance: 15, cura: 1.5, efeito: { empurra: 5, lento: 2.5 }, desc: 'Uma onda varre a sua frente, empurra os inimigos e cura você e os amigos.' },
  fogo: { nome: 'Fênix', runa: 'Runa do Fogo', elem: 'fogo', cor: '#ff8a3c', claro: '#ffe08a', nivel: 15, mana: 32, recarga: 12, mult: 1.7, alcance: 24, raio: 1.7, explode: 3.4, efeito: { queima: 0.6 }, desc: 'Um pássaro de fogo atravessa os inimigos em linha reta e explode no fim.' },
  vazio: { nome: 'Buraco Negro', runa: 'Runa do Vazio', elem: 'sombra', cor: '#a05cff', claro: '#e9d2ff', nivel: 18, mana: 46, recarga: 28, mult: 2.7, gota: 0.14, dura: 2.4, raio: 6, alcance: 15, puxa: 3, desc: 'Engole o que estiver em volta, aperta num ponto só e estoura.' },
  terra: { nome: 'Muralha', runa: 'Runa da Terra', elem: 'pancada', cor: '#c89a62', claro: '#ffe6bd', nivel: 20, mana: 34, recarga: 20, mult: 1.5, raio: 4.4, escudo: 3.4, dura: 12, efeito: { atordoa: 1, empurra: 3 }, desc: 'Pedras brotam em roda, jogam os inimigos para longe e viram um escudo.' },
  gelo: { nome: 'Jardim de Gelo', runa: 'Runa do Gelo', elem: 'gelo', cor: '#8fdcff', claro: '#f0fbff', nivel: 23, mana: 36, recarga: 16, mult: 2.1, alcance: 13, arco: 62, efeito: { lento: 3.5, atordoa: 1.2 }, desc: 'Cristais nascem do chão em leque e prendem quem estiver na frente.' },
  estrela: { nome: 'Chuva de Estrelas', runa: 'Runa da Estrela', elem: 'luz', cor: '#ffd24a', claro: '#fff4c2', nivel: 28, mana: 58, recarga: 36, n: 14, mult: 0.62, final: 2.2, dura: 3, raio: 8, cai: 2.6, alcance: 20, desc: 'O céu despeja estrelas coloridas. A última é enorme.' },
};
export const ORDEM = Object.keys(MAGIAS);
/** Usos para chegar a cada grau. Magia nao gasta ponto: melhora com o uso. */
export const USOS = [0, 12, 35, 80, 160], GRAU_MAX = USOS.length;
export const sabe = (h, id) => h.magias?.[id] !== undefined;
export const conhecidas = (h) => ORDEM.filter((id) => sabe(h, id));
/** Usos que esta pessoa precisa para o grau `g`: quem leva jeito com a magia precisa de menos. */
export const usosPara = (h, id, g) => Math.round(USOS[g] * (jeitoComMagia(h, id) ? JEITO.usos : 1));
/** Nivel em que a pedra acorda para esta pessoa. */
export const nivelDaMagia = (h, id) => Math.max(1, MAGIAS[id].nivel - (jeitoComMagia(h, id) ? JEITO.nivel : 0));
export const manaDaMagia = (h, id) => Math.round(MAGIAS[id].mana * (jeitoComMagia(h, id) ? JEITO.mana : 1));
export const danoDoJeito = (h, id) => (jeitoComMagia(h, id) ? JEITO.magia : 1);
export const grauDe = (h, id) => { const n = h.magias?.[id]; if (n === undefined) return 0; let g = 1; while (g < GRAU_MAX && n >= usosPara(h, id, g)) g++; return g; };
/** Quanto falta para o proximo grau: [usos feitos, usos pedidos], ou nada no maximo. */
export const proximoGrau = (h, id) => { const g = grauDe(h, id); return g && g < GRAU_MAX ? [h.magias[id], usosPara(h, id, g)] : null; };
/** Desenho caprichado rende ate 25% a mais. Pelo atalho (nota nula) vale o normal. */
export const forcaDesenho = (nota) => 1 + 0.25 * Math.max(0, Math.min(1, nota ?? 0));
export const forcaMagia = (grau, nota = null) => (1 + 0.1 * (Math.max(1, grau) - 1)) * forcaDesenho(nota);
export const recargaMagia = (id, grau) => MAGIAS[id].recarga * (1 - 0.05 * (Math.max(1, grau) - 1));
export const NOTAS = [[0.92, 'Perfeita!'], [0.7, 'Caprichada!'], [0.4, 'Boa!'], [0, 'Deu para o gasto']];
export const elogio = (nota) => NOTAS.find(([n]) => nota >= n)[1];
/** Aceita qualquer coisa salva e devolve so magia que existe, com contagem que faz sentido. */
export function magiasValidas(m) { const s = {}; if (m && typeof m === 'object') for (const id of ORDEM) if (m[id] !== undefined && m[id] !== null && Number.isFinite(+m[id])) s[id] = Math.max(0, Math.min(99999, Math.floor(+m[id]))); return s; }
/** Runa em SVG, para botoes e painel. */
export const runaSvg = (id, grossura = 9) => `<svg class="runa" viewBox="-12 -12 124 124" aria-hidden="true"><polyline points="${RUNAS[id].map(([x, y]) => `${(x * 100).toFixed(1)},${(y * 100).toFixed(1)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="${grossura}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
