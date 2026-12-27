// Armas lendarias da historia: uma de cada, com dono, missao e um dom que nenhuma outra tem. So numeros e regras, sem tela.
// O item guarda `lenda: 'quebratoco'`. O molde (`base`) continua mandando no jeito de lutar, no alcance e no duelo; o modelo e `arma_l_<id>` (ferramentas/modelos/itens.py).
// Elas crescem com a pessoa: o nivel e sempre o dela. Nao se vende, nao se troca e nao se desmonta. O dom na luta esta em dotes.js.
import { AFIXOS, ARMAS } from './dados.js';

export const LENDAS = {
  quebratoco: { nome: 'Quebra-Toco', base: 'machado', cor: '#8fd65a', combina: ['barbaro', 'guerreiro'], missao: 'm_lenda1', dica: 'A Cida, na clareira dos lenhadores, conhece este machado.', bonus: ['dano', 'forca', 'vitalidade'], dom: { nome: 'Madeeeira!', faz: 'A cada 5 acertos, uma árvore encantada tomba na sua frente e atordoa quem estiver embaixo.' }, media: 1.13 },
  coruja: { nome: 'Olho da Coruja', base: 'cajado', cor: '#ffd76a', combina: ['mago'], missao: 'm_lenda2', dica: 'O Prof. Aristides estuda uma coruja que não pisca.', bonus: ['dano', 'inteligencia', 'regenMana'], dom: { nome: 'De olho em você', faz: 'Durante a luta, uma coruja de luz voa com você e belisca o inimigo mais perto a cada segundo e meio.' }, media: 1.14 },
  saudade: { nome: 'Saudade', base: 'arco', cor: '#ff9a6a', combina: ['arqueiro'], missao: 'm_lenda3', dica: 'O Grubnaldo perdeu uma viola que atira.', bonus: ['dano', 'destreza', 'critico'], dom: { nome: 'Moda de viola', faz: 'A flecha que acerta toca uma nota e pula para mais dois inimigos.' }, media: 1.14 },
  ferrao: { nome: 'Ferrão do Saci', base: 'adaga', cor: '#ff5a4a', combina: ['ladino'], missao: 'm_lenda4', dica: 'A Dona Zulmira viu um rodamoinho com uma adaga dentro.', bonus: ['critico', 'destreza', 'velocidade'], dom: { nome: 'Rodamoinho', faz: 'Depois de rolar, o próximo golpe é crítico e abre um rodamoinho que puxa todo mundo.' }, media: 1.13 },
  badalo: { nome: 'Badalo', base: 'martelo', cor: '#ffc95a', combina: ['paladino', 'guerreiro'], missao: 'm_lenda5', dica: 'O Capitão Tonho sabe que fim levou o badalo do sino velho.', bonus: ['dano', 'forca', 'defesa'], dom: { nome: 'Hora da missa', faz: 'Golpe crítico ou pesado toca o sino: atordoa em volta e cura você e a turma em 5%. A cada 6 segundos.' }, media: 1.15 },
  lingua: { nome: 'Língua de Boitatá', base: 'espada', cor: '#ff7a2c', combina: ['guerreiro', 'paladino'], missao: 'm_lenda6', dica: 'O Seu Tição achou uma lâmina quente no fundo da mina.', bonus: ['dano', 'forca', 'danoCritico'], dom: { nome: 'Cobra de fogo', faz: 'O último golpe da sequência solta uma cobra de fogo que persegue até quatro inimigos.' }, media: 1.13 },
  segunda: { nome: 'Segunda-Feira', base: 'foice', cor: '#a78bff', combina: ['mago', 'barbaro'], missao: 'm_lenda7', dica: 'O Nhô Quim, no cemitério, tem medo de uma foice com nome de dia.', bonus: ['dano', 'inteligencia', 'roubo'], dom: { nome: 'Acabou o descanso', faz: 'Inimigo com menos de 15% da vida cai na hora (chefe não). Cada queda adianta suas habilidades em 1 segundo.' }, media: 1.12 },
  concha: { nome: 'Concha da Mãe-d’Água', base: 'maca', cor: '#5fd8e8', combina: ['clerigo', 'paladino'], missao: 'm_lenda8', dica: 'A Dona Marola ouviu o mar cantando dentro de uma maça.', bonus: ['dano', 'sabedoria', 'vida'], dom: { nome: 'Canto da maré', faz: 'Depois de 8 acertos, uma maré sobe em volta: deixa os inimigos lentos e cura você e a turma em 4%. A cada 6 segundos.' }, media: 1.14 },
};
export const ORDEM_LENDAS = Object.keys(LENDAS);
export const lendaDe = (item) => (item?.slot === 'arma' && typeof item.lenda === 'string' && Object.hasOwn(LENDAS, item.lenda) && LENDAS[item.lenda].base === item.base ? item.lenda : null);
const FORCA = 1.55 * 1.06;   // o mesmo de uma lendaria muito boa
/** Os numeros da arma naquele nivel. Sempre iguais: nao ha sorteio em arma de historia. */
function numeros(id, nivel) {
  const L = LENDAS[id], bonus = {}; for (const k of L.bonus) { const v = (AFIXOS[k].base + AFIXOS[k].porNivel * nivel) * 1.55; bonus[k] = v < 10 ? Math.round(v * 10) / 10 : Math.round(v); }
  return { nivel, dano: Math.round((6 + nivel * 2.6) * ARMAS[L.base].dano * FORCA * 10) / 10, bonus };
}
export function criarLenda(id, nivel = 1) { const L = LENDAS[id]; return { id: `lenda_${id}`, slot: 'arma', base: L.base, raridade: 4, mais: 0, nome: L.nome, nomeProprio: true, vinculo: true, lenda: id, ...numeros(id, nivel) }; }
/** A arma acompanha o nivel de quem usa. Devolve true quando mudou alguma coisa. */
export function crescer(item, nivel) { const id = lendaDe(item); if (!id || item.nivel === nivel) return false; Object.assign(item, numeros(id, nivel)); return true; }
/** Todas as armas da pessoa, onde quer que estejam. */
const lugares = (h) => [...Object.values(h.equip), ...h.mochila, ...(h.casa?.bau || []), ...Object.values(h.casas || {}).flatMap((c) => c?.bau || [])].filter(Boolean);
export const temLenda = (h, id) => lugares(h).some((i) => i.lenda === id);
/** Ganhou na missao mas nao esta mais com a pessoa (mochila cheia na hora, por exemplo): a Dona Brasa guarda. */
export const lendasGuardadas = (h) => ORDEM_LENDAS.filter((id) => h.hist.feitas[LENDAS[id].missao] && !temLenda(h, id));
