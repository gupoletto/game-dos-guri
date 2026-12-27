// Conjuntos de roupa: oito familias de cinco pecas. Usar 2, 3 e 5 da mesma da bonus, e as cinco juntas ligam um dom. So numeros e regras, sem tela.
// O item guarda `conj: 'alcateia'`. O que o dom faz na luta esta em dotes.js; os modelos `cabeca_cj_*` e `costas_cj_*`, em ferramentas/modelos/itens.py.
import { AFIXOS, MATERIAIS } from './dados.js';

export const ESPACOS_CONJ = ['cabeca', 'peito', 'pernas', 'pes', 'costas'];
/** `pecas`: espaco -> [molde da peca, nome]. `cores`: as tres cores da roupa. `mat`: do que e feito. `de`: quem costuma carregar. `media`: quanto o dom rende numa luta comum, so para o teste de equilibrio. */
export const CONJUNTOS = {
  alcateia: {
    nome: 'Alcateia', cores: ['#5b6678', '#8d9db4', '#e6edf5'], luz: '#ffd24a', icone: 'PawPrint', combina: ['arqueiro', 'ladino'], lema: 'Quem corre junto morde junto.',
    pecas: { cabeca: ['capuz', 'Cara de Lobo'], peito: ['couro', 'Gibão da Alcateia'], pernas: ['couro', 'Calça da Alcateia'], pes: ['pelo', 'Patas da Alcateia'], costas: ['capa_curta', 'Pelego da Alcateia'] },
    bonus: { 2: { critico: 4 }, 3: { velAtaque: 5, velocidade: 3 } }, dom: { nome: 'Uivo', faz: 'Cada inimigo que cai deixa você mais feroz: +4% de dano e +3% de velocidade de ataque por 9 segundos, até 4 vezes.' }, media: 1.12,
    mat: { presa: 4, seda: 2 }, de: ['lobo', 'lobo_neve', 'cao_brasa', 'urso', 'javali', 'ent_anciao'],
  },
  tatu: {
    nome: 'Tatu-Bola', cores: ['#8a6a4e', '#c79a68', '#5a4638'], luz: '#ffc46a', icone: 'ShieldHalf', combina: ['guerreiro'], lema: 'Apanhar é uma arte. Enrolar também.',
    pecas: { cabeca: ['elmo', 'Capacete do Tatu'], peito: ['armadura', 'Carapaça do Tatu'], pernas: ['placas', 'Perneiras do Tatu'], pes: ['metal', 'Garras do Tatu'], costas: ['capa', 'Casco do Tatu'] },
    bonus: { 2: { defesa: 14 }, 3: { vida: 9 } }, dom: { nome: 'Casca Dura', faz: 'A cada 9 segundos, o próximo golpe que você leva perde 80% da força.' }, media: 1.16,
    mat: { minerio: 6, osso: 3 }, de: ['golem', 'golem_coral', 'caranguejo_bronze', 'esqueleto', 'estatua_viva', 'lorde_ossos', 'zelador'],
  },
  vagalume: {
    nome: 'Vaga-Lume', cores: ['#2f4a3a', '#5f8a4a', '#ffe27a'], luz: '#ffe27a', icone: 'Sparkles', combina: ['mago'], lema: 'Pequeno, sim. Apagado, nunca.',
    pecas: { cabeca: ['chapeu_mago', 'Lampião de Cabeça'], peito: ['manto', 'Manto do Vaga-Lume'], pernas: ['calca', 'Calça do Vaga-Lume'], pes: ['botas', 'Botas do Vaga-Lume'], costas: ['capa_curta', 'Asinhas do Vaga-Lume'] },
    bonus: { 2: { mana: 10, regenMana: 12 }, 3: { inteligencia: 5, sabedoria: 5 } }, dom: { nome: 'Enxame', faz: 'A cada 6 acertos, três vaga-lumes voam nos inimigos mais perto e devolvem 4% da sua mana.' }, media: 1.13,
    mat: { erva_mana: 5, mel: 2 }, de: ['goblin_xama', 'esqueleto_mago', 'agua_viva_lume', 'trovinho', 'espectro', 'dragao'],
  },
  geada: {
    nome: 'Geada Velha', cores: ['#dcecf7', '#7fb8dc', '#3f6f9c'], luz: '#c6ecff', icone: 'Snowflake', combina: ['guerreiro', 'arqueiro'], lema: 'Vingança se serve com cachecol.',
    pecas: { cabeca: ['gorro', 'Gorro de Geada'], peito: ['casaco', 'Casaco de Geada'], pernas: ['couro', 'Calça de Geada'], pes: ['pelo', 'Botas de Geada'], costas: ['capa', 'Pingentes de Geada'] },
    bonus: { 2: { frio: 25, vida: 5 }, 3: { defesa: 8, dano: 4 } }, dom: { nome: 'Couro Frio', faz: 'Quem te acerta de perto fica lento. E você bate 20% mais forte em quem está lento ou tonto.' }, media: 1.12,
    mat: { erva_gelida: 5, presa: 3 }, de: ['slime_gelo', 'yeti', 'golem', 'morsa', 'yeti_colossal'],
  },
  brasa: {
    nome: 'Brasa Viva', cores: ['#3a2622', '#d8481c', '#ffb43c'], luz: '#ff7a2c', icone: 'Flame', combina: ['barbaro', 'ladino'], lema: 'Não encoste. Sério.',
    pecas: { cabeca: ['chifres', 'Chifres de Brasa'], peito: ['barbaro', 'Peitoral de Brasa'], pernas: ['couro', 'Calça de Brasa'], pes: ['metal', 'Botas de Brasa'], costas: ['capa', 'Fornalha de Brasa'] },
    bonus: { 2: { fogo: 25, dano: 4 }, 3: { danoCritico: 18 } }, dom: { nome: 'Estouro', faz: 'Quatro em cada dez golpes críticos estouram em volta do inimigo e deixam queimando.' }, media: 1.11,
    mat: { erva_fogo: 4, minerio: 4 }, de: ['slime_magma', 'goblin_fogo', 'cao_brasa', 'salamandra', 'colosso', 'mae_magma'],
  },
  mare: {
    nome: 'Maré Cheia', cores: ['#1f6f8a', '#5ad0d8', '#ffe9c4'], luz: '#8ff0f0', icone: 'Waves', combina: ['clerigo', 'mago'], lema: 'Vai, volta, e volta mais forte.',
    pecas: { cabeca: ['tiara', 'Tiara da Maré'], peito: ['tunica', 'Túnica da Maré'], pernas: ['calca', 'Calça da Maré'], pes: ['botas', 'Botas da Maré'], costas: ['capa_curta', 'Concha da Maré'] },
    bonus: { 2: { regenMana: 18 }, 3: { regen: 0.35, vida: 5 } }, dom: { nome: 'Ressaca', faz: 'Usar uma habilidade solta uma onda em volta: empurra, fere e cura 3% da sua vida. A cada 4 segundos.' }, media: 1.13,
    mat: { concha: 5, coral_vivo: 2 }, de: ['caranguejo', 'agua_viva', 'tubarao', 'pirata', 'pirata_tiro', 'marujo_fantasma', 'kraken', 'capita', 'navio_fantasma'],
  },
  arraial: {
    nome: 'Arraial', cores: ['#c8352c', '#ffd24a', '#3f8f5a'], luz: '#ffd24a', icone: 'PartyPopper', combina: ['barbaro', 'arqueiro'], lema: 'Olha a chuva! É mentira!',
    pecas: { cabeca: ['bone', 'Chapéu de Palha'], peito: ['camiseta', 'Camisa Xadrez'], pernas: ['calca', 'Calça Remendada'], pes: ['botas', 'Botina de Quadrilha'], costas: ['mochila', 'Varal de Bandeirinhas'] },
    bonus: { 2: { ouro: 15, sorte: 8 }, 3: { xp: 5, dano: 4 } }, dom: { nome: 'Rojão', faz: 'De cada oito golpes, um solta um rojão que estoura no meio dos inimigos.' }, media: 1.1,
    mat: { linho: 2, trevo: 3 }, de: ['slime', 'goblin', 'goblin_arqueiro', 'bandido', 'mimico', 'rei_goblin', 'sindico', 'goblin_bomba'],
  },
  alvorada: {
    nome: 'Alvorada', cores: ['#fff3d6', '#ffc24a', '#e88a5a'], luz: '#ffd76a', icone: 'Sun', combina: ['paladino', 'clerigo'], lema: 'Sempre tem outra manhã.',
    pecas: { cabeca: ['coroa', 'Auréola da Alvorada'], peito: ['armadura', 'Peitoral da Alvorada'], pernas: ['placas', 'Perneiras da Alvorada'], pes: ['metal', 'Botas da Alvorada'], costas: ['capa', 'Penas da Alvorada'] },
    bonus: { 2: { vida: 6 }, 3: { pocao: 20, defesa: 8 } }, dom: { nome: 'Segundo Fôlego', faz: 'Com menos de 30% da vida, você recupera 35% e ganha um escudo. Uma vez por minuto.' }, media: 1.17,
    mat: { pena: 3, mel: 3 }, de: ['gaviao', 'urubu', 'nuvem_brava', 'elemental_vento', 'urubu_rei', 'ent'],
  },
};
export const ORDEM_CONJ = Object.keys(CONJUNTOS);
export const conjDe = (item) => (item && typeof item.conj === 'string' && Object.hasOwn(CONJUNTOS, item.conj) && CONJUNTOS[item.conj].pecas[item.slot]?.[0] === item.base ? item.conj : null);
/** { alcateia: 3, ... } do que a pessoa veste. */
export function contarConj(equip) { const c = {}; for (const s of ESPACOS_CONJ) { const k = conjDe(equip?.[s]); if (k) c[k] = (c[k] || 0) + 1; } return c; }
export function bonusDosConj(equip) { const b = {}; for (const [k, n] of Object.entries(contarConj(equip))) for (const p of [2, 3]) if (n >= p) for (const [a, v] of Object.entries(CONJUNTOS[k].bonus[p])) b[a] = (b[a] || 0) + v; return b; }
/** O conjunto que esta inteiro no corpo, ou null. So cabe um. */
export const conjInteiro = (equip) => Object.entries(contarConj(equip)).find(([, n]) => n >= 5)?.[0] || null;

const NOMES = { pocao: ['efeito das poções', 1], fogo: ['resistência ao fogo', 1], frio: ['resistência ao gelo', 1] };
export const dizBonus = (b) => Object.entries(b).map(([k, v]) => { const [n, p] = NOMES[k] || [AFIXOS[k].nome.toLowerCase(), AFIXOS[k].pct]; return `+${String(v).replace('.', ',')}${p ? '%' : k === 'regen' ? '% por segundo' : ''} de ${n}`; }).join(' e ');

// ------------------------------------------------------------------ como conseguir
/** Costurar uma peca na Dona Brasa. */
export const custoPeca = (conj, nivel) => ({ ouro: 60 + nivel * 22, essencia: 2 + Math.floor(nivel / 8), ...Object.fromEntries(Object.entries(CONJUNTOS[conj].mat).map(([k, n]) => [k, n + Math.floor((n * nivel) / 25)])) });
/** Trazer uma peca antiga para o nivel da pessoa: paga pelo que falta. */
export const custoAjuste = (item, nivel) => { const d = Math.max(0, nivel - item.nivel); return { ouro: 30 + d * (12 + nivel), minerio: 1 + Math.floor(d / 2), essencia: Math.floor(d / 5) }; };
/** De epica para lendaria. */
export const custoLustre = (item) => ({ ouro: 400 + item.nivel * 45, essencia: 10 + Math.floor(item.nivel / 4), cristal: 6 });
/** Quem carrega a peca. Chefe quase sempre tem; bicho comum, muito de vez em quando. */
export function conjDoInimigo(tipo, { elite = false, chefe = false, sorte = 0 } = {}, rnd = Math.random) {
  const l = ORDEM_CONJ.filter((k) => CONJUNTOS[k].de.includes(tipo)); if (!l.length || rnd() > (chefe ? 0.45 : elite ? 0.08 : 0.006) * (1 + sorte / 250)) return null;
  return { conj: l[Math.floor(rnd() * l.length)], slot: ESPACOS_CONJ[Math.floor(rnd() * 5)], raridade: rnd() < (chefe ? 0.2 : 0.08) ? 4 : 3 };
}
export const conjuntosCertos = () => ORDEM_CONJ.every((k) => Object.keys(CONJUNTOS[k].mat).every((m) => MATERIAIS[m]) && ESPACOS_CONJ.every((s) => CONJUNTOS[k].pecas[s]));
