// Marcos do mapa que a historia usa. Entram no relevo, na colisao e no mapa como qualquer construcao.
// limpa: raio sem arvores nem pedras em volta. nome: aparece no mapa grande.
import { BARRACA, MASTROS, PALCO } from '../estacoes.js';
import { LARGADAS, PISTAS } from '../corrida.js';
import { LOCAIS } from './resgates.js';

export const MESA = { x: -14.5, z: -30.5 };
export const POCO = { x: 0, z: 0 };
/** Fundo do poco: fica fora do mapa, como o interior das casas. */
export const FUNDO = { x: 2000, z: 0, raio: 25 };
export const noFundo = (x) => x > 1800 && x <= 2400;

const roda = (cx, cz, n, r, f) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return f(cx + Math.sin(a) * r, cz + Math.cos(a) * r, a, i); });
export const RODA_NEVE = { x: -206, z: -196 };
export const FAROIS_PICO = [[30, -298], [112, -296], [118, -354], [24, -362]].map(([x, z]) => ({ x, z }));
export const LAMPIOES = [[-4, 56], [-47, 20], [54, -13], [24, -64]].map(([x, z]) => ({ x, z }));

/** Pedras das runas: cada uma ensina uma magia (magias.js). A face lisa olha para a vila. */
export const PEDRAS = Object.fromEntries(Object.entries({ luz: ['Pedra da Luz', -91, -67], raio: ['Pedra do Raio', -60, 70], vento: ['Pedra do Vento', -202, 54], agua: ['Pedra da Água', 136, 166], fogo: ['Pedra do Fogo', 264, -62], vazio: ['Pedra do Vazio', 28, 284], terra: ['Pedra da Terra', -300, 20], gelo: ['Pedra do Gelo', 172, -222], estrela: ['Pedra da Estrela', -44, -326] }).map(([id, [nome, x, z]]) => [id, { id, nome, x, z, r: Math.atan2(-x, -z) }]));

/** Onde o Altino ensina a subir, a oeste da vila. */
export const TREINO = { torre: { x: -114, z: 10 }, sopro: { x: -88, z: 14 }, oficina: { x: -101, z: -8 }, altino: { x: -98.4, z: -0.4 } };
export const MARCOS = [
  { id: 'mesa', peca: 'mesa_sete', x: MESA.x, z: MESA.z, r: 0, circulo: 1.5 },
  ...LAMPIOES.map((l, i) => ({ id: `lampiao${i}`, peca: 'lampiao', ...l, r: Math.atan2(-l.x, -l.z), circulo: 0.2, limpa: 3 })),
  { id: 'carroca', peca: 'carroca', x: -76, z: 21, r: 0.7, circulo: 1.4, limpa: 6 },
  { id: 'moinho', nome: 'Moinho Parado', peca: 'moinho', x: -62, z: 116, r: 0.6, circulo: 2.3, limpa: 9 },
  { id: 'festa', nome: 'Largo da Festa', peca: 'largo_palco', x: PALCO.x, z: PALCO.z, r: PALCO.r, circulo: 2.4, limpa: 4 }, { id: 'barraca_festa', peca: 'largo_barraca', x: BARRACA.x, z: BARRACA.z, r: BARRACA.r, furos: [[-0.9, 0, 0.8], [0, 0, 0.8], [0.9, 0, 0.8]], limpa: 5 },
  ...MASTROS.map((m, i) => ({ id: `mastro_festa${i}`, peca: 'largo_mastro', x: m.x, z: m.z, r: 0, circulo: 0.28, limpa: 2 })),
  { id: 'caixote', peca: 'horta_caixote', x: -26.2, z: 87.6, r: 2.4, circulo: 0.55 },
  { id: 'espantalho', nome: 'Roça do Nonô', peca: 'espantalho', x: -28, z: 90, r: 0.3, circulo: 0.3, limpa: 9 },
  { id: 'pesqueiro', nome: 'Canto do Seu Lorota', peca: 'pesqueiro', x: 78.6, z: 120.4, r: -1.45, furos: [[0, 0, 0.3], [0.7, 0.2, 0.3], [-0.72, 0.34, 0.12], [1.45, 0.55, 0.3], [0.15, 0.75, 0.3]], limpa: 9 },
  ...LARGADAS.map((l) => ({ id: `largada_${l.id}`, nome: PISTAS[l.id].nome, peca: 'pista_largada', x: l.x, z: l.z, r: l.r, furos: [[-4.3, 0, 0.4], [4.3, 0, 0.4]] })),
  { id: 'roda', nome: 'Roda da Berenice', peca: 'arena_roda', x: 44, z: 96, r: 0, limpa: 24 },
  { id: 'gongo', peca: 'gongo', x: 44, z: 78.6, r: 3.14, furos: [[-1.35, 0, 0.3], [1.35, 0, 0.3]] }, { peca: 'megafone', x: 42.3, z: 75.3, r: -2.6, circulo: 0.5 }, { id: 'cartaz', peca: 'arena_cartaz', x: 37.4, z: 76.4, r: -2.69, circulo: 1.5 },
  ...[[0.62, 0], [2.52, 1], [3.68, 2], [5.76, 3]].map(([a, i]) => ({ id: `banco_arena${i}`, peca: 'arena_banco', x: 44 + Math.sin(a) * 19.4, z: 96 + Math.cos(a) * 19.4, r: a + Math.PI, furos: [-2.4, -1.2, 0, 1.2, 2.4].map((x) => [x, -0.3, 1.1]) })),
  ...Array.from({ length: 10 }, (_, i) => ({ id: `mastro_arena${i}`, peca: i % 2 ? 'arena_mastro' : 'arena_mastro2', x: 44 + Math.sin(0.314 + i * 0.628) * 16.9, z: 96 + Math.cos(0.314 + i * 0.628) * 16.9, r: 0.314 + i * 0.628, circulo: 0.22 })),
  { id: 'barco', nome: 'Barco do Pescador', peca: 'barco', x: 60, z: 122, r: 1.1, circulo: 1.0, limpa: 6 },
  { id: 'farol', nome: 'Farol do Lago', peca: 'farol', x: 176, z: 122, r: -1.57, circulo: 2.8, limpa: 9 },
  { id: 'estatua', nome: 'Estátua dos Guris', peca: 'estatua_guris', x: 166, z: -44, r: 0.35, caixa: [4.4, 1.1], limpa: 9 },
  { id: 'oca', nome: 'Árvore Oca', peca: 'arvore_oca', x: -8, z: 214, r: 1.2, circulo: 1.7, limpa: 8 },
  { id: 'palco', nome: 'Palco do Grubnaldo', peca: 'palco', x: -152, z: 112, r: 2.6, caixa: [2.7, 1.7], limpa: 10 },
  { id: 'navio', nome: 'Navio Sem Mar', peca: 'navio', x: -286, z: -52, r: 0.9, caixa: [2.6, 6.2], limpa: 13 },
  { id: 'arco', nome: 'Arco do Vento', peca: 'arco_pedra', x: 232, z: -156, r: 0.4, limpa: 8 },
  { id: 'vidente', nome: 'Tenda da Zulmira', peca: 'tenda_vidente', x: -84, z: -62, r: 0.95, circulo: 1.7, limpa: 7 },
  { id: 'cama', peca: 'movel_cama', x: 104, z: -118, r: 0.5, circulo: 1.0, limpa: 6 },
  { id: 'cabana', peca: 'casa', x: -100, z: -186, r: -2.4, caixa: [2.95, 2.45], limpa: 8 },
  { id: 'formigueiro', nome: 'Formigueiro da Vela', peca: 'formigueiro', x: 40, z: 34, r: 2.6, circulo: 0.8, limpa: 4 },
  { id: 'panela', peca: 'panela', x: -95.6, z: 61.4, r: 0, circulo: 0.45, limpa: 5 },
  { id: 'elevador', nome: 'Elevador do Valdemar', peca: 'elevador_mata', x: 20, z: -100, r: -0.2, circulo: 1.9, limpa: 9 },
  // casas a venda (as regras estao em casas.js)
  { id: 'casa_lago', nome: 'Cabana do Lago', peca: 'casa_lago', x: 76, z: 96, r: 1.21, caixa: [2.6, 2.1], limpa: 8, casa: true }, { id: 'casa_arvore', nome: 'Casa na Árvore', peca: 'casa_arvore', x: 28, z: 174, r: 1.1, circulo: 1.7, limpa: 7, casa: true },
  { id: 'casa_chale', nome: 'Chalé da Neve', peca: 'casa_chale', x: 28, z: -186, r: 1, caixa: [2.7, 2.3], limpa: 8, casa: true }, { id: 'casa_torre', nome: 'Torre de Basalto', peca: 'casa_torre', x: 262, z: 192, r: 3.1, circulo: 2.5, limpa: 8, casa: true },
  // resgates
  { id: 'pedra_lobos', peca: 'pedra_alta', ...LOCAIS.lobos.q, r: 0.4, circulo: 1.15, limpa: 11 },
  { id: 'carga', nome: 'Banca da Jacira', peca: 'carroca_tombada', x: LOCAIS.carga.p.x + 2.2, z: LOCAIS.carga.p.z - 2.4, r: 0.5, circulo: 1.35, limpa: 7 }, { id: 'esconderijo', peca: 'barricada', x: LOCAIS.carga.q.x + 3.4, z: LOCAIS.carga.q.z - 2.6, r: -0.9, circulo: 0.9, limpa: 11 },
  { id: 'teia', peca: 'teia_grande', x: LOCAIS.teia.q.x + 1.6, z: LOCAIS.teia.q.z + 2.2, r: 3.76, limpa: 10 },
  { id: 'acampa', nome: 'Acampamento da Irina', peca: 'barraca_neve', x: LOCAIS.neve.p.x - 2.6, z: LOCAIS.neve.p.z - 1.6, r: 0.9, circulo: 1.3, limpa: 7 }, { id: 'pedra_yetis', peca: 'pedra_alta_neve', ...LOCAIS.neve.q, r: 1.2, circulo: 1.15, limpa: 12 },
  { id: 'vidraria', nome: 'Forno do Mestre Ovídio', peca: 'forno_vidro', x: LOCAIS.brasa.p.x - 2.6, z: LOCAIS.brasa.p.z - 2, r: 0.8, circulo: 1.25, limpa: 7 }, { id: 'balde', peca: 'balde_lava', x: LOCAIS.brasa.q.x + 0.75, z: LOCAIS.brasa.q.z - 0.3, r: 0, limpa: 11 },
  { id: 'bigorna', peca: 'bigorna', x: 276, z: 141, r: 0.8, circulo: 0.8 },
  ...[[238, 34], [-214, 130], [150, 262], [-52, -128], [-262, -176], [170, -238]].map(([x, z], i) => ({ id: `totem${i}`, peca: 'totem_cobra', x, z, r: i * 1.3, circulo: 0.6, limpa: 5 })),
  ...roda(RODA_NEVE.x, RODA_NEVE.z, 7, 4.6, (x, z, a) => ({ peca: 'boneco_neve', x, z, r: a + Math.PI, circulo: 0.42, limpa: 4 })),
  ...FAROIS_PICO.map((p, i) => ({ id: `farol${i}`, peca: 'fogueira', ...p, r: 0, circulo: 0.8, limpa: 5 })),
  // alturas: a oficina enterrada, a torre de treino e o ventilador que sopra para cima
  { id: 'oficina_alto', nome: 'Oficina do Altino', peca: 'oficina_altino', ...TREINO.oficina, r: 0.2, circulo: 3.9, limpa: 26 }, { id: 'treino', peca: 'torre_treino', ...TREINO.torre, r: 0.5, furos: [[-1.9, -1.9, 0.4], [1.9, -1.9, 0.4], [1.9, 1.9, 0.4], [-1.9, 1.9, 0.4]], limpa: 6 }, { id: 'ventilador', peca: 'ventilador', ...TREINO.sopro, r: 2.4, circulo: 2.3, limpa: 6 },
  // magia
  ...Object.values(PEDRAS).map((p) => ({ id: `runa_${p.id}`, nome: p.nome, peca: 'pedra_runa', x: p.x, z: p.z, r: p.r, circulo: 1.05, limpa: 7 })),
];
export const marco = (id) => MARCOS.find((m) => m.id === id);
/** Bonecos de neve com rosto e cachecol: todos menos um. */
export const BONECOS = roda(RODA_NEVE.x, RODA_NEVE.z, 7, 4.6, (x, z, a, i) => ({ x, z, r: a + Math.PI, rosto: i !== 3 }));
