// As regioes do mapa: cada uma tem chao, arvores, plantas, pedras e clima so dela, para nenhum canto parecer com outro.
// So dados e contas: nao usa three.js. Quem planta e terreno.js; quem pinta e mundo.js.
import { LAGO } from './dados.js';
import { ilhaEm, noMar } from './ilhas.js';
import { ruido, suave } from './ruido.js';

/** Baia congelada: agua funda com placas de gelo e icebergs. */
export const BAIA = { x: 302, z: -306, raio: 84 };
/** Brejo: terreno baixo cheio de pocas. */
export const BREJO = { x: 150, z: 236, raio: 62 };
/** Superficies de agua do mapa: todas na mesma altura. */
export const AGUAS = [{ ...LAGO, folga: 24, tipo: 'lago' }, { ...BAIA, folga: 26, tipo: 'gelo' }, { ...BREJO, folga: 12, tipo: 'brejo' }];

// Ordem das camadas de chao que o desenho entende (CHAO, em materiais.js).
export const SOLOS = ['outono', 'musgo', 'folhedo', 'lama', 'seixos', 'gelo', 'vento', 'campo'];

// mapa: onde escrever o nome. dito: a frase que aparece quando alguem chega.
// solo: quanto de cada camada. cor: dois tons que se misturam. capim: quanto, altura e cor. flores: quais (indice em FLORES) e quanto.
// dens: minimo + quanto cresce onde a mata e fechada. sub: mata baixa que nao barra ninguem [quanto, pecas]. arv: [peca, peso, menor, maior]. chao: miudezas perto do heroi [tipo, peso, cor].
// ar: cor do horizonte, quanto tinge, bruma. solta: folhas e petalas no vento.
export const REGIOES = {
  campo: { nome: 'Campos da Vila', mapa: [-44, 92], dito: 'Capim macio e vento bom', solo: { campo: 0.5 }, cor: ['#4a9c56', '#439450'], capim: [1, 1, '#bfdc7c'], flores: [4, 5, 0, 4, 1, 5, 3, 2], florido: 0.8, dens: [0.1, 0.5], musgo: 0.1,
    sub: [0.2, [['arbusto', 2, 0.45, 0.8], ['arbusto_baga', 1, 0.4, 0.7], ['samambaia', 1, 0.6, 1], ['arbusto_flor', 1, 0.4, 0.7]]],
    arv: [['arvore_carvalho', 3, 0.95, 1.6], ['arvore_carvalho2', 3, 0.9, 1.6], ['arvore_carvalho3', 2.2, 0.9, 1.5], ['arvore_betula', 0.8, 0.95, 1.5], ['arbusto', 1.6, 0.8, 1.3], ['arbusto_baga', 1.2, 0.8, 1.3], ['toco', 0.5, 0.8, 1.2], ['rocha_1', 0.4, 0.6, 1.4]],
    chao: [['planta', 1, '#6f9c45'], ['seixo', 0.5, '#9a968c'], ['trevo', 1.4, '#5f9a3e']], solta: ['#9cb84a', '#d9a53a', '#c9742e', '#f3b6cf', '#7fa83e'] },
  outono: { nome: 'Bosque de Outono', mapa: [268, -62], dito: 'Aqui é outono o ano inteiro', solo: { outono: 0.4, folhedo: 0.8 }, cor: ['#d79a4c', '#c98240'], petalas: ['#d3a04a', '#a8553a'], espalha: 0.3, capim: [0.35, 0.95, '#f0c468'], flores: [4, 3], florido: 0.15, dens: [0.22, 0.74], musgo: 0.15,
    sub: [0.4, [['arbusto_ocre', 5, 0.4, 0.85], ['samambaia', 1, 0.7, 1.1], ['cogumelao', 0.5, 0.5, 1], ['tronco_caido', 0.5, 0.8, 1.2]]],
    arv: [['arvore_outono', 4, 0.95, 1.75], ['arvore_outono2', 3.2, 0.95, 1.7], ['arvore_ouro', 3, 1, 1.7], ['arbusto_ocre', 1.8, 0.8, 1.4], ['toco', 0.5, 0.8, 1.3], ['rocha_placas', 0.3, 0.7, 1.3]],
    chao: [['folhas', 6, '#d9772a'], ['folhas', 3, '#b8402a'], ['folhas', 3, '#e5b43a'], ['galho', 0.8, '#6a4a34'], ['cogu', 0.5, '#d98a3a']], solta: ['#e07b28', '#c23f26', '#e8b838', '#b5642a', '#d9902e'], muitas: 1.6, ar: ['#ffd9a0', 0.28, 0.1] },
  pinheiral: { nome: 'Pinheiral', mapa: [-96, -100], dito: 'Pise leve: é tudo pinha', solo: { musgo: 0.35, outono: 0.55 }, cor: ['#5f8f4e', '#4f8350'], capim: [0.3, 0.8, '#a6cc74'], flores: [5, 1], florido: 0.1, dens: [0.3, 0.74], musgo: 0.5,
    sub: [0.42, [['samambaia', 5, 0.7, 1.3], ['arbusto', 1, 0.4, 0.7], ['cogumelao', 0.8, 0.6, 1.3], ['tronco_caido', 0.9, 0.9, 1.3]]],
    arv: [['arvore_pinheiro', 3, 0.95, 1.7], ['arvore_pinheiro2', 3.4, 0.95, 1.7], ['arvore_pinheiro3', 2, 0.9, 1.6], ['toco', 0.6, 0.8, 1.3], ['tronco_musgo', 0.4, 0.8, 1.2], ['rocha_musgo', 0.5, 0.7, 1.4]],
    chao: [['cogu', 1, '#c9503a'], ['galho', 2, '#6a4c38'], ['planta', 0.8, '#5d8a40'], ['pinha', 1.2, '#6b4a30']], ar: ['#cfe4dc', 0.12, 0.1] },
  araucaria: { nome: 'Mata das Araucárias', mapa: [-300, 20], dito: 'As árvores mais antigas da região', solo: { campo: 0.4, musgo: 0.45 }, cor: ['#7fa64c', '#6f9c4c'], capim: [0.75, 1.15, '#d2d886'], flores: [4, 3, 1], florido: 0.3, dens: [0.1, 0.36], musgo: 0.35,
    sub: [0.3, [['planta_pampa', 2.4, 0.5, 0.9], ['samambaia', 3, 0.7, 1.2], ['arbusto', 1.4, 0.4, 0.8]]],
    arv: [['arvore_araucaria', 4, 0.95, 1.45], ['arvore_araucaria2', 2, 0.9, 1.4], ['arvore_carvalho3', 0.6, 0.8, 1.2], ['planta_pampa', 2.4, 0.8, 1.3], ['arbusto', 0.8, 0.8, 1.2], ['rocha_alta', 0.35, 0.6, 1.2]],
    chao: [['pinha', 2, '#7a4a2c'], ['galho', 1.4, '#6d5240'], ['planta', 0.8, '#7c9a48'], ['seco', 0.8, '#c9b36a']], ar: ['#e6ecd8', 0.1, 0.14] },
  ipe: { nome: 'Vale dos Ipês', mapa: [-168, 168], dito: 'Chove flor quando venta', solo: { campo: 0.75 }, cor: ['#6db45c', '#5faa58'], capim: [0.85, 0.85, '#c6e288'], flores: [0, 2, 1, 5, 0], florido: 1.6, dens: [0.16, 0.52], musgo: 0.1, petalas: ['#f2c52a', '#ec86b6'], espalha: 0.14,
    sub: [0.3, [['arbusto_flor', 4, 0.4, 0.85], ['arbusto', 1, 0.4, 0.7], ['samambaia', 0.6, 0.6, 1]]],
    arv: [['arvore_ipe', 3.2, 0.95, 1.6], ['arvore_ipe_rosa', 3, 0.95, 1.6], ['arvore_ipe_roxo', 2, 0.95, 1.6], ['arbusto_flor', 2, 0.8, 1.4], ['arvore_carvalho2', 0.5, 0.8, 1.2]],
    chao: [['folhas', 4, '#f4c824'], ['folhas', 4, '#f08aba'], ['folhas', 1.6, '#b983e0'], ['trevo', 1, '#6aa244'], ['planta', 0.6, '#78a84a']], solta: ['#f7cf2e', '#f394c0', '#f7cf2e', '#c08ee8', '#ffd9ea'], muitas: 1.6, ar: ['#ffe3ec', 0.16, 0.05] },
  bambu: { nome: 'Bambuzal Cochichante', mapa: [-202, 34], dito: 'O vento conta segredo aqui', solo: { folhedo: 0.85 }, cor: ['#a7bf5c', '#8fb352'], espalha: 0.12, capim: [0.15, 0.7, '#d8e08a'], flores: [4], florido: 0.05, dens: [0.46, 0.7], musgo: 0.35,
    sub: [0.36, [['samambaia', 4, 0.7, 1.3], ['planta_folhona', 1.4, 0.5, 0.9], ['tronco_caido', 0.3, 0.8, 1.2]]],
    arv: [['bambu', 5, 0.9, 1.4], ['bambu2', 4, 0.9, 1.5], ['samambaia_arvore', 0.5, 0.7, 1.1], ['rocha_musgo2', 0.6, 0.7, 1.3], ['planta_folhona', 0.8, 0.8, 1.3]],
    chao: [['folhas', 5, '#c6bd62'], ['folhas', 2, '#94a84c'], ['planta', 1, '#6c9440'], ['seixo', 0.6, '#8b8c80']], solta: ['#b9c45e', '#9fb24c', '#d3c86c'], ar: ['#dcefc0', 0.2, 0.16] },
  brejo: { nome: 'Brejo da Neblina', mapa: [150, 226], dito: 'Cuidado onde pisa', solo: { lama: 0.95 }, cor: ['#66804a', '#587646'], capim: [0.4, 1.35, '#b4bf6c'], flores: [5], florido: 0.1, dens: [0.1, 0.34], musgo: 0.7,
    sub: [0.55, [['samambaia', 3, 0.8, 1.4], ['planta_taboa', 3.4, 0.6, 1.1], ['junco', 3, 0.8, 1.4], ['cogumelao', 0.5, 0.6, 1.2], ['tronco_caido', 0.6, 0.9, 1.3]]],
    arv: [['arvore_salgueiro', 3.4, 0.95, 1.6], ['arvore_mangue', 2.6, 0.9, 1.5], ['planta_taboa', 3, 0.8, 1.3], ['tronco_musgo', 0.8, 0.8, 1.3], ['samambaia_arvore', 0.5, 0.7, 1.1]],
    chao: [['planta', 2.4, '#5c7f3c'], ['cogu', 0.8, '#b98a5a'], ['galho', 1.6, '#4f4030'], ['seixo', 0.6, '#6f6c60']], solta: ['#8a9a4a', '#6d7f3c'], ar: ['#b9c9a8', 0.42, 0.5] },
  sombria: { nome: 'Mata Fechada', mapa: [44, 296], dito: 'Nem o sol gosta de entrar', solo: { musgo: 0.55, folhedo: 0.35 }, cor: ['#3c7a58', '#35694f'], capim: [0.4, 0.85, '#6fb47c'], flores: [5, 2], florido: 0.12, dens: [0.34, 0.6], musgo: 0.95,
    sub: [0.62, [['samambaia', 6, 0.8, 1.7], ['cogumelao', 1, 0.7, 1.6], ['tronco_caido', 0.9, 0.9, 1.4], ['planta_folhona', 1, 0.6, 1], ['arbusto', 1, 0.5, 0.9]]],
    arv: [['arvore_sombria', 4, 0.95, 1.7], ['arvore_sombria2', 3.6, 0.95, 1.6], ['cogumelo_gigante', 1.1, 0.7, 1.5], ['arvore_mangue', 0.6, 0.9, 1.3], ['tronco_musgo', 0.7, 0.8, 1.3], ['rocha_musgo2', 0.5, 0.8, 1.4]],
    chao: [['cogu', 2.4, '#8f6ad0'], ['folhas', 2, '#5c5a34'], ['planta', 2, '#3f7040'], ['galho', 1.4, '#46382c']], solta: ['#5c7a3c', '#6f6a38'], poros: 1, ar: ['#5f8078', 0.5, 0.34] },
  tropical: { nome: 'Mata Molhada', mapa: [20, 362], dito: 'Folha do tamanho de gente', solo: { musgo: 0.7 }, cor: ['#3aa85a', '#2f9a56'], capim: [0.85, 1.2, '#8fdc74'], flores: [0, 2, 3, 0], florido: 0.5, dens: [0.36, 0.68], musgo: 0.75,
    sub: [0.7, [['samambaia', 3, 0.8, 1.6], ['planta_folhona', 4, 0.6, 1.3], ['planta_coracao', 2.2, 0.6, 1.2], ['arbusto_flor', 1, 0.5, 0.9]]],
    arv: [['arvore_tropical', 2.6, 0.9, 1.5], ['bananeira', 2.6, 0.9, 1.5], ['palmeira2', 2, 0.9, 1.4], ['samambaia_arvore', 2, 0.9, 1.5], ['planta_folhona', 2, 0.9, 1.7], ['planta_coracao', 1.4, 0.9, 1.6], ['rocha_musgo', 0.4, 0.7, 1.4]],
    chao: [['planta', 4, '#3f8a38'], ['trevo', 1.6, '#4f9a3c'], ['folhas', 1, '#8a6a34'], ['cogu', 0.5, '#e0a03a']], solta: ['#5f9a3c', '#8fb84a'], ar: ['#cdeccb', 0.2, 0.24] },
  cerrado: { nome: 'Cerrado Dourado', mapa: [310, 262], dito: 'Terra vermelha e capim dourado', solo: { campo: 0.6 }, cor: ['#e0bc62', '#d6a254'], capim: [1.25, 1.5, '#f6dc8c'], flores: [4, 1], florido: 0.22, dens: [0.08, 0.3], musgo: 0,
    sub: [0.3, [['arbusto_seco', 4, 0.4, 0.9], ['planta_pampa', 1.6, 0.5, 0.9], ['arbusto_ocre', 0.6, 0.35, 0.6]]],
    arv: [['arvore_cerrado', 3.2, 0.95, 1.7], ['arvore_cerrado2', 2.4, 0.95, 1.6], ['mandacaru', 1.1, 0.8, 1.4], ['cupinzeiro', 1.3, 0.8, 1.6], ['arbusto_seco', 1.8, 0.8, 1.4], ['buriti', 0.7, 0.9, 1.4], ['rocha_placas', 0.4, 0.8, 1.5]],
    chao: [['seco', 5, '#dcbf72'], ['seixo', 1.4, '#b5764a'], ['galho', 0.7, '#7a5a3e']], solta: ['#d9b85c', '#c98f42'], ar: ['#ffe2a8', 0.26, 0.05] },
  gigantes: { nome: 'Floresta dos Gigantes', mapa: [-292, 304], dito: 'Você nunca se sentiu tão pequeno', solo: { musgo: 0.95 }, cor: ['#4f9a58', '#5a9250'], capim: [0.5, 0.95, '#a6d87c'], flores: [1, 5], florido: 0.2, dens: [0.12, 0.26], musgo: 0.9,
    sub: [0.6, [['samambaia', 6, 0.9, 2], ['planta_folhona', 1.4, 0.7, 1.4], ['cogumelao', 0.9, 0.8, 1.9], ['tronco_caido', 0.8, 1, 1.6], ['arbusto', 1, 0.5, 1]]],
    arv: [['arvore_gigante', 1.5, 0.95, 1.45], ['arvore_gigante2', 1.7, 0.9, 1.4], ['samambaia_arvore', 2.6, 0.8, 1.4], ['cogumelo_gigante2', 0.7, 0.7, 1.4], ['tronco_musgo', 1, 1, 1.7], ['rocha_musgo2', 0.9, 0.9, 1.9], ['planta_folhona', 1.4, 0.9, 1.5]],
    chao: [['planta', 3, '#4d8a3c'], ['cogu', 1, '#d9503a'], ['galho', 1.2, '#5f4636'], ['folhas', 1.4, '#7f7a3c']], solta: ['#7fa83e', '#a59a44'], poros: 0.5, ar: ['#d9ecc4', 0.24, 0.2] },
  praia: { nome: 'Lago Sereno', mapa: [112, 124], dito: 'Areia boa de sentar', solo: {}, cor: ['#5fae5c', '#54a458'], capim: [0.8, 1, '#d0e48c'], flores: [1, 4, 3], florido: 0.4, dens: [0.05, 0.16], musgo: 0.1,
    sub: [0.22, [['arbusto_flor', 1, 0.4, 0.7], ['planta_pampa', 1.4, 0.5, 0.9], ['samambaia', 1, 0.6, 1]]],
    arv: [['palmeira', 4, 0.9, 1.45], ['palmeira2', 1.6, 0.9, 1.3], ['arbusto_flor', 1, 0.8, 1.2], ['planta_pampa', 1, 0.8, 1.2]], chao: [['seixo', 2, '#c9bfa6'], ['planta', 0.6, '#7aa24a']] },

  taiga: { neve: true, nome: 'Taiga Nevada', mapa: [40, -172], dito: 'O frio começa aqui', solo: { vento: 0.2 }, cor: ['#f1f6fb', '#d3e3ef'], dens: [0.18, 0.56],
    sub: [0.26, [['arbusto_neve', 3, 0.4, 0.8], ['monte_neve', 2, 0.35, 0.8], ['tronco_caido', 0.6, 0.9, 1.3], ['arvore_pinheirinho_neve', 1, 0.35, 0.6]]],
    arv: [['arvore_pinheiro_neve', 3, 0.95, 1.7], ['arvore_pinheiro_neve2', 3.4, 0.95, 1.7], ['arvore_pinheiro_neve3', 2, 0.9, 1.6], ['arvore_pinheirinho_neve', 1.6, 0.9, 1.6], ['arbusto_neve', 1.2, 0.8, 1.4], ['tronco_musgo', 0.3, 0.8, 1.2], ['rocha_neve', 0.6, 0.7, 1.6]],
    chao: [['seco', 3, '#b9a672'], ['galho', 1, '#6a5444'], ['seixo', 0.6, '#8d95a0']] },
  cristais: { neve: true, nome: 'Floresta de Cristal', mapa: [168, -226], dito: 'As árvores tilintam', solo: { gelo: 0.24, vento: 0.2 }, cor: ['#eeeafc', '#cfd0f2'], dens: [0.14, 0.32], brilho: 1,
    sub: [0.34, [['cristal_lilas', 3, 0.18, 0.42], ['cristal_torre', 1.4, 0.14, 0.3], ['monte_neve', 1.4, 0.35, 0.8], ['espinho_gelo', 0.6, 0.2, 0.35]]],
    arv: [['arvore_cristal', 4, 0.95, 1.8], ['cristal_lilas', 2.6, 0.7, 1.6], ['cristal_torre', 1.4, 0.7, 1.4], ['cristal_gelo', 1.2, 0.8, 1.6], ['rocha_negra_neve', 0.6, 0.7, 1.3]],
    chao: [['caco', 3, '#c4a8f6'], ['caco', 2, '#7fe6da'], ['seixo', 0.5, '#5a5c6c']], ar: ['#dccdf8', 0.42, 0.12] },
  baia: { neve: true, nome: 'Baía dos Icebergs', mapa: [306, -300], dito: 'O gelo estala debaixo do pé', solo: { gelo: 1 }, cor: ['#e4f2fc', '#c4e2f4'], dens: [0.03, 0.08], 
    sub: [0.16, [['bloco_gelo', 2, 0.2, 0.45], ['monte_neve', 1.6, 0.35, 0.8], ['floco', 1, 0.3, 0.6]]],
    arv: [['bloco_gelo', 3, 0.7, 1.5], ['floco', 2, 0.7, 1.3], ['rocha_neve', 0.8, 0.7, 1.4], ['monte_neve', 1, 0.8, 1.3]], chao: [['caco', 2, '#bfe8fb'], ['seixo', 0.3, '#8a97a4']], ar: ['#bfe4f8', 0.3, 0.2] },
  pico: { neve: true, nome: 'Espinhaço Gelado', mapa: [198, -396], dito: 'Quase ninguém volta daqui', solo: { gelo: 0.12, seixos: 0.3, vento: 0.5 }, cor: ['#e2ebf8', '#b4c8e6'], dens: [0.06, 0.16],
    sub: [0.3, [['espinho_gelo', 3, 0.18, 0.4], ['monte_neve', 2, 0.4, 0.9], ['rocha_negra_neve', 1.4, 0.2, 0.4]]],
    arv: [['espinho_gelo', 3.4, 0.6, 1.4], ['rocha_negra_neve', 2.6, 0.8, 1.9], ['estalagmite', 1.4, 0.8, 1.6], ['cristal_gelo', 1, 1, 2]], chao: [['caco', 2, '#a8d8f6'], ['seixo', 0.8, '#4a4f5c']], ar: ['#a9b8dc', 0.4, 0.2] },
  penitentes: { neve: true, nome: 'Campo dos Penitentes', mapa: [-44, -334], dito: 'Mil lanças de neve apontadas para o céu', solo: { vento: 0.95 }, cor: ['#f5f8fd', '#dae7f5'], dens: [0.3, 0.45],
    sub: [0.34, [['penitentes', 3, 0.22, 0.45], ['penitentes2', 3, 0.22, 0.45], ['monte_neve', 1, 0.35, 0.7]]],
    arv: [['penitentes', 5, 0.7, 1.3], ['penitentes2', 4, 0.7, 1.4], ['rocha_neve', 0.4, 0.7, 1.3]], alinhado: 0.5, chao: [['caco', 1, '#e6f4fc']], ar: ['#e8f0fa', 0.2, 0.05] },
  geleira: { neve: true, nome: 'Geleira Azul', mapa: [-150, -372], dito: 'Gelo mais velho que a vila', solo: { gelo: 0.95 }, cor: ['#cfe8f8', '#a4d2ee'], dens: [0.1, 0.24],
    sub: [0.3, [['bloco_gelo', 2.4, 0.2, 0.5], ['estalagmite', 2, 0.2, 0.42], ['monte_neve', 2, 0.35, 0.9]]],
    arv: [['serac', 2.6, 0.8, 1.6], ['serac_muro', 1.2, 0.7, 1.2], ['bloco_gelo', 2.6, 0.8, 1.8], ['estalagmite', 2, 0.7, 1.5], ['arvore_congelada', 1.2, 0.9, 1.4]], chao: [['caco', 3, '#8fd2f4'], ['caco', 1.4, '#e4f6fd']], ar: ['#a8dcf6', 0.4, 0.1] },
  dunas: { neve: true, nome: 'Dunas de Neve', mapa: [-290, -160], dito: 'O vento muda tudo de lugar', solo: { vento: 1 }, cor: ['#faf8f5', '#e0e8f4'], dens: [0.05, 0.1], ventania: 1,
    sub: [0.12, [['monte_neve', 3, 0.4, 0.9], ['mesa_gelo', 0.8, 0.25, 0.45], ['arbusto_seco', 1, 0.4, 0.7]]],
    arv: [['hoodoo_neve', 2, 0.9, 2], ['hoodoo_neve2', 2.2, 0.8, 1.7], ['mesa_gelo', 1.8, 0.8, 1.7], ['arvore_curvada', 2.6, 0.9, 1.6], ['monte_neve', 2, 0.8, 1.6]], alinhado: 0.7, chao: [['seco', 1.4, '#c4b588'], ['caco', 0.5, '#e6f2fa']], ar: ['#f2ece4', 0.3, 0.42] },
  negro: { neve: true, nome: 'Costa Negra', mapa: [-316, -320], dito: 'Areia preta e diamante de gelo', solo: { seixos: 0.95 }, cor: ['#3d424d', '#565e6a'], dens: [0.12, 0.2], neveNoChao: 0.35,
    sub: [0.34, [['diamante', 4, 0.2, 0.55], ['rocha_negra', 1.6, 0.2, 0.45], ['monte_neve', 1, 0.35, 0.7]]],
    arv: [['diamante', 4, 0.7, 1.9], ['coluna_basalto', 2, 0.8, 1.7], ['rocha_negra_neve', 1.6, 0.7, 1.6], ['arvore_congelada', 0.8, 0.9, 1.3], ['rocha_negra', 1.2, 0.6, 1.3]], chao: [['caco', 3, '#9fe6e2'], ['seixo', 3, '#3a3e48']], ar: ['#8d9cb0', 0.34, 0.3] },

  // ---- o mar e as ilhas (ilhas.js). `raso`: o que nasce embaixo d'agua, perto da praia. `ilha`: o nome vai no mapa pelo proprio lugar da ilha.
  mar: { ilha: true, praia: '#e8d3a0', nome: 'Mar Aberto', dito: 'Água para todo lado', solo: {}, cor: ['#e8d3a0', '#dcc48e'], dens: [0, 0], sub: [0, [['coral_ramo', 1, 1, 1]]], arv: [['arbusto', 1, 1, 1]], ar: ['#cfeaf6', 0.22, 0.06] },
  coqueiros: { ilha: true, praia: '#fdedbd', nome: 'Ilha dos Coqueiros', dito: 'Sombra, água de coco e nenhum compromisso', solo: {}, cor: ['#f6e0a4', '#ecd08c'], petalas: ['#8fc85a', '#74b850'], capim: [0.7, 1, '#d4ec8c'], flores: [0, 3, 2], florido: 0.6, dens: [0.12, 0.34], musgo: 0,
    sub: [0.2, [['concha', 3, 0.7, 1.4], ['estrela_mar', 2.4, 0.7, 1.3], ['coco', 1.6, 0.8, 1.2], ['arbusto_flor', 1.4, 0.4, 0.8], ['planta_folhona', 0.8, 0.5, 0.9]]], raso: [0.16, [['alga', 3, 0.6, 1.2], ['coral_ramo', 1, 0.5, 0.9], ['estrela_mar', 1.4, 0.8, 1.3]]],
    arv: [['coqueiro', 5, 0.95, 1.5], ['coqueiro2', 3, 0.9, 1.4], ['arbusto_flor', 1, 0.8, 1.3], ['pedra_praia', 0.8, 0.7, 1.5]], chao: [['seixo', 2, '#f4ead0'], ['planta', 0.6, '#7fb84a']], solta: ['#8fc85a'], ar: ['#fff0c8', 0.2, 0] },
  fmares: { ilha: true, praia: '#c9c0a4', nome: 'Farol das Marés', dito: 'A luz pisca três vezes e espera resposta', solo: { seixos: 0.35 }, cor: ['#7d8f86', '#68806f'], petalas: ['#8fae6a', '#a8bf74'], capim: [0.8, 0.7, '#c2d892'], flores: [4, 1], florido: 0.4, dens: [0.1, 0.3], musgo: 0.3, ingreme: 1.1,
    sub: [0.26, [['tufo_costeiro', 4, 0.6, 1.2], ['craca', 2, 0.6, 1.3], ['pedra_praia', 1, 0.25, 0.5]]], raso: [0.3, [['alga', 4, 0.8, 1.7], ['craca', 2, 0.8, 1.5]]],
    arv: [['rocha_mare', 4, 0.8, 1.9], ['pinheiro_torto', 2.4, 0.9, 1.4], ['tufo_costeiro', 2, 1, 1.6], ['rocha_mare2', 2, 0.8, 1.6]], chao: [['seixo', 3, '#8b9a94'], ['seixo', 1, '#c9d2cc']], ar: ['#cfdde6', 0.26, 0.12] },
  caveira: { ilha: true, praia: '#ecd096', nome: 'Ilha da Caveira', dito: 'Tem alguém cantando desafinado lá dentro', solo: { folhedo: 0.2 }, cor: ['#cfae6c', '#b9975a'], petalas: ['#6f8f45', '#5f7f3e'], espalha: 0.1, capim: [0.6, 1.1, '#c9c878'], flores: [3], florido: 0.1, dens: [0.12, 0.36], musgo: 0.1,
    sub: [0.26, [['tufo_costeiro', 2, 0.6, 1.1], ['osso_solto', 1.6, 0.8, 1.4], ['concha', 1, 0.6, 1.1], ['garrafa', 1, 0.9, 1.2], ['arbusto_seco', 1.4, 0.4, 0.8]]], raso: [0.12, [['alga', 2, 0.7, 1.3], ['garrafa', 1, 0.9, 1.2]]],
    arv: [['coqueiro_seco', 3, 0.9, 1.5], ['coqueiro2', 2, 0.9, 1.4], ['rocha_ocre', 2, 0.8, 1.8], ['arbusto_seco', 1.6, 0.8, 1.4], ['rocha_ocre2', 1, 0.8, 1.6]], chao: [['seco', 2, '#d8bf7c'], ['seixo', 1.4, '#a88a5c']], ar: ['#f0cf94', 0.28, 0.08] },
  ventos: { ilha: true, praia: '#eadfb6', nome: 'Ilha dos Ventos', dito: 'Segure o chapéu', solo: { campo: 0.7 }, cor: ['#7fcb78', '#6abc74'], capim: [1.2, 1.5, '#d0f0a0'], flores: [1, 5, 4], florido: 0.9, dens: [0.06, 0.2], musgo: 0.1, ventania: 1, ingreme: 0.6,
    sub: [0.3, [['tufo_costeiro', 3, 0.7, 1.4], ['dente_leao', 3, 0.7, 1.4], ['arbusto_flor', 0.6, 0.4, 0.7]]], raso: [0.1, [['alga', 1, 0.7, 1.3]]],
    arv: [['arvore_vento', 4, 0.9, 1.6], ['dente_leao', 2, 1.6, 2.6], ['pedra_vento', 1.6, 0.8, 1.7]], chao: [['trevo', 2, '#6fb04a'], ['seixo', 0.8, '#b8c0b0']], solta: ['#f4fbe8', '#ffffff', '#cfe8a8'], muitas: 2, ar: ['#dff4f0', 0.24, 0] },
  corais: { ilha: true, praia: '#ffe9df', nome: 'Ilha dos Corais', dito: 'O fundo do mar resolveu tomar sol', solo: {}, cor: ['#ffd2c0', '#f8bcb0'], petalas: ['#c9a4e8', '#8fdcd0'], capim: null, flores: [], dens: [0.2, 0.42], musgo: 0,
    sub: [0.44, [['anemona', 3, 0.6, 1.3], ['estrela_mar', 2, 0.8, 1.5], ['concha', 2, 0.8, 1.6], ['coral_cerebro', 1.4, 0.3, 0.6], ['coral_ramo', 2, 0.3, 0.6]]], raso: [0.5, [['anemona', 3, 0.8, 1.6], ['coral_ramo', 3, 0.7, 1.4], ['coral_leque', 2, 0.6, 1.2], ['alga', 2, 0.8, 1.5]]],
    arv: [['coral_ramo', 4, 1.2, 2.6], ['coral_leque', 3, 1.1, 2.3], ['coral_tubo', 3, 0.9, 1.9], ['coral_cerebro', 2, 0.9, 1.9], ['anemona', 1, 1.6, 2.6]], chao: [['caco', 1.4, '#ff9ab0'], ['caco', 1, '#8fe8dc'], ['seixo', 2, '#fff0e6']], ar: ['#ffdcd6', 0.26, 0] },
  nevoa: { ilha: true, praia: '#6a7164', nome: 'Ilha da Névoa', dito: 'Os navios entram. Só entram', solo: { lama: 0.8 }, cor: ['#4c5c56', '#3f5150'], capim: [0.35, 1.2, '#8fa08a'], flores: [], dens: [0.14, 0.36], musgo: 0.7,
    sub: [0.34, [['tabua_podre', 3, 0.7, 1.4], ['junco', 3, 0.8, 1.3], ['osso_solto', 1.6, 0.8, 1.3], ['craca', 1, 0.6, 1.2]]], raso: [0.24, [['alga', 3, 0.8, 1.6], ['tabua_podre', 1.4, 0.7, 1.4]]],
    arv: [['arvore_afogada', 4, 0.9, 1.7], ['arvore_mangue', 1.6, 0.8, 1.3], ['rocha_mare2', 1.4, 0.8, 1.7], ['tabua_podre', 1.4, 1.4, 2.2]], chao: [['galho', 2, '#4a4038'], ['seixo', 1.4, '#5f6a66']], poros: 0.7, ar: ['#8fa8a4', 0.72, 0.9] },
  ossada: { ilha: true, praia: '#dbe8f1', neve: true, nome: 'Ilha da Ossada', dito: 'Alguma coisa enorme veio dormir aqui', solo: { gelo: 0.5, vento: 0.3 }, cor: ['#eef6fc', '#c6dff0'], dens: [0.08, 0.2],
    sub: [0.2, [['osso_solto', 2, 1, 1.8], ['monte_neve', 2, 0.35, 0.8], ['bloco_gelo', 1, 0.2, 0.4]]], raso: [0.06, [['alga', 1, 0.8, 1.4]]],
    arv: [['presa_gelo', 3.4, 0.8, 1.9], ['costela_solta', 2, 0.8, 1.5], ['bloco_gelo', 1.4, 0.7, 1.4], ['monte_neve', 1.4, 0.8, 1.5]], chao: [['caco', 2, '#cfeaf8'], ['seixo', 0.6, '#9aa8b4']], ar: ['#cfe4f4', 0.36, 0.2] },
  dentes: { ilha: true, praia: '#5c607a', nome: 'Dentes do Kraken', dito: 'As pedras estão mastigando', solo: { seixos: 0.7 }, cor: ['#5a5f78', '#4a4e68'], petalas: ['#6a5a86', '#4f6a7c'], capim: null, flores: [], dens: [0.1, 0.22], musgo: 0,
    sub: [0.3, [['craca', 4, 0.7, 1.6], ['ventosa', 2, 0.7, 1.4], ['osso_solto', 1, 0.8, 1.4]]], raso: [0.2, [['ventosa', 2, 0.8, 1.6], ['craca', 2, 0.8, 1.5]]],
    arv: [['rocha_roxa', 4, 0.8, 1.9], ['rocha_roxa2', 3, 0.8, 1.7], ['ventosa', 1.4, 1.6, 2.6]], chao: [['seixo', 3, '#6a6e88'], ['caco', 0.6, '#a890e0']], ar: ['#6f7c9c', 0.6, 0.3] },
  caldeirao: { ilha: true, praia: '#2e282b', nome: 'Caldeirão', dito: 'O chão ronca antes de falar', solo: { seixos: 0.9 }, cor: ['#4a3c40', '#5c4644'], petalas: ['#7a4a3a', '#3a3036'], capim: null, flores: [], dens: [0.1, 0.26], musgo: 0, ingreme: 1.2,
    sub: [0.22, [['obsidiana', 3, 0.3, 0.7], ['flor_brasa', 2.4, 0.7, 1.3], ['rocha_vulcao', 1, 0.25, 0.5]]], raso: [0.06, [['rocha_vulcao', 1, 0.6, 1.1]]],
    arv: [['obsidiana', 3.4, 0.8, 1.9], ['arvore_brasa', 3, 0.9, 1.5], ['rocha_vulcao', 2, 0.9, 1.9], ['coluna_basalto', 0.8, 0.7, 1.3]], chao: [['seixo', 3, '#3a3036'], ['caco', 0.8, '#ff8a4a']], ar: ['#e08a5c', 0.6, 0.24] },
};
export const IDS = Object.keys(REGIOES);

const MATO = [
  ['campo', 0, 0], ['campo', -42, 96], ['campo', 62, 44], ['campo', -58, -22], ['campo', 40, 110], ['bambu', -135, 46], ['bambu', -178, 84], ['ipe', -150, 142], ['ipe', -214, 138], ['ipe', -112, 218], ['ipe', -90, 150],
  ['araucaria', -250, -22], ['araucaria', -330, 40], ['araucaria', -292, -80], ['araucaria', -205, -30], ['araucaria', -340, 130], ['pinheiral', -90, -98], ['pinheiral', 0, -104], ['pinheiral', 92, -100], ['pinheiral', -190, -104], ['pinheiral', 180, -108], ['pinheiral', 330, -104],
  ['outono', 196, -20], ['outono', 262, -48], ['outono', 336, -30], ['outono', 146, -42], ['outono', 306, 26], ['brejo', 128, 212], ['brejo', 168, 246], ['brejo', 150, 290], ['tropical', -36, 330], ['tropical', 56, 356], ['tropical', -124, 316], ['tropical', 146, 366], ['tropical', -20, 396],
  ['cerrado', 262, 236], ['cerrado', 338, 196], ['cerrado', 252, 330], ['cerrado', 352, 320], ['cerrado', 366, 76], ['sombria', 48, 236], ['sombria', 6, 212], ['sombria', 40, 284], ['sombria', 74, 200], ['gigantes', -300, 300], ['gigantes', -226, 258], ['gigantes', -350, 212], ['gigantes', -236, 366],
];
const GELO = [
  ['taiga', 0, -150], ['taiga', -104, -158], ['taiga', 84, -166], ['taiga', -56, -206], ['taiga', 236, -164], ['taiga', 340, -160], ['taiga', -190, -140], ['taiga', 24, -216], ['cristais', 168, -250], ['cristais', 196, -206], ['cristais', 140, -216], ['cristais', 186, -330],
  ['pico', 72, -334], ['pico', 22, -330], ['pico', 122, -330], ['pico', 72, -384], ['penitentes', -44, -316], ['penitentes', -62, -380], ['penitentes', -26, -262], ['geleira', -158, -242], ['geleira', -196, -296], ['geleira', -126, -300], ['geleira', -110, -238], ['geleira', -150, -360],
  ['dunas', -272, -172], ['dunas', -340, -160], ['dunas', -226, -190], ['negro', -322, -306], ['negro', -262, -344], ['negro', -366, -236], ['negro', -250, -392],
];
const _r = { a: 'campo', b: 'campo', k: 1 };
/** Em que regiao fica um ponto: `a` e a principal, `b` a vizinha e `k` o quanto e da principal (0,5 a 1). O objeto e sempre o mesmo: copie se for guardar. */
export function regiaoEm(x, z, neve) {
  if (noMar(x, z)) { _r.a = _r.b = ilhaEm(x, z)?.id || 'mar'; _r.k = 1; return _r; }
  const wx = x + (ruido(x * 0.021 + 3, z * 0.021) - 0.5) * 44 + (ruido(x * 0.09, z * 0.09 + 5) - 0.5) * 12, wz = z + (ruido(x * 0.021, z * 0.021 + 60) - 0.5) * 44 + (ruido(x * 0.09 + 8, z * 0.09) - 0.5) * 12;
  let a = '', b = '', d1 = 1e9, d2 = 1e9;
  const ve = (id, d) => { if (id === a) { if (d < d1) d1 = d; } else if (d < d1) { d2 = d1; b = a; d1 = d; a = id; } else if (d < d2) { d2 = d; b = id; } };
  const l = neve > 0.5 ? GELO : MATO; for (let i = 0; i < l.length; i++) { const s = l[i], dx = wx - s[1], dz = wz - s[2]; ve(s[0], dx * dx + dz * dz); }
  d1 = Math.sqrt(d1); d2 = Math.sqrt(d2);
  if (neve > 0.5) { const d = Math.hypot(x - BAIA.x, z - BAIA.z) + (ruido(x * 0.05, z * 0.05) - 0.5) * 18; ve('baia', Math.max(0, d1 + (d - BAIA.raio - 24) * 1.5)); } else { const d = Math.hypot(x - LAGO.x, z - LAGO.z) + (ruido(x * 0.06, z * 0.06) - 0.5) * 16; ve('praia', Math.max(0, d1 + (d - LAGO.raio - 24) * 1.5)); }
  _r.a = a; _r.b = b || a; _r.k = 0.5 + 0.5 * suave(0, 15, d2 - d1); return _r;
}

/** Peca grande que nao e um pilar so: onde ela barra a passagem [x, z, raio], em metros no tamanho 1. */
export const SOLIDOS = {
  raiz_arco: [[-2.6, 0, 0.6], [2.6, 0, 0.6]], arco_gelo: [[-3.8, 0, 1.3], [3.8, 0, 1.3]], iceberg_arco: [[-4.6, 0, 2.2], [4.6, 0, 2.2]],
  tunel_gelo: [-3.5, -1.75, 0, 1.75, 3.5].flatMap((z) => [[-3.3, z, 1.1], [3.3, z, 1.1]]), tronco_tunel: [-3, -2, -1, 0, 1, 2, 3].flatMap((z) => [[-1.75, z, 0.5], [1.75, z, 0.5]]),
  cascata_gelo: [-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4].map((x) => [x, -0.2, 1.7]), serac_muro: [-4, -2.4, -0.8, 0.8, 2.4, 4].map((x) => [x, 0, 1]), fossil: [[0, 5.8, 1], [0, 2.4, 0.5], [0, 0, 0.5], [0, -2.4, 0.5]], tronco_musgo: [[-1.4, 0, 0.4], [-0.5, 0, 0.4], [0.4, 0, 0.4], [1.3, 0, 0.4]],
  rochedo_barro: [[0, 0, 2.1], [2.7, -0.5, 1.7], [-2.3, -0.9, 1.4], [0.9, 1.9, 1.2]], rochedo_cinza: [[0, 0, 2.3], [-2.6, 0.4, 1.8], [1.9, -1.5, 1.7], [2.5, 1.2, 1.3]], rochedo_baixo: [[0, 0, 1.25], [1.35, -0.35, 0.8]], rochedo_baixo2: [[0, 0, 1.15], [-1.2, -0.4, 0.75]],
  ponte_corda: [-1, 1].flatMap((s) => [[s * 7.4, 0, 2.6], [s * 9.6, -1.4 * s, 2.1], [s * 7.2, 2.6, 1.5]]),
  geodo: [[-1.2, -0.3, 0.8], [1.2, -0.3, 0.8], [0, -1, 1]], iceberg_mesa: [[-4, 0, 3.6], [0, 0, 4.6], [4, 0, 3.6]],
};
/** Quanto cada peca barra a passagem quando nao esta em SOLIDOS. Fora da lista: arvore 0,3 e o resto nada. */
export const RAIO = { arvore_gigante: 1.7, arvore_gigante2: 1.3, arvore_araucaria: 0.4, arvore_mangue: 0.9, arvore_salgueiro: 0.55, arvore_cristal: 0.3, bambu: 0.75, bambu2: 0.5, bananeira: 0.35, palmeira: 0.28, palmeira2: 0.28, buriti: 0.28, samambaia_arvore: 0.25, mandacaru: 0.35, cupinzeiro: 0.7, toco: 0.4, rocha_musgo: 0.85, rocha_musgo2: 1.1, rocha_alta: 0.95, rocha_placas: 1, pedra_equilibrio: 1.6, menir: 0.5, cogumelo_gigante: 0.45, cogumelo_gigante2: 0.4,
  rocha_neve: 0.75, bloco_gelo: 1.05, serac: 2, estalagmite: 0.85, espinho_gelo: 1.25, diamante: 0.75, coluna_basalto: 1.35, rocha_negra: 0.95, rocha_negra_neve: 1.1, cristal_lilas: 0.65, cristal_torre: 1.1, cristal_gelo: 0.55, penitentes: 1.35, penitentes2: 0, mesa_gelo: 0.75, hoodoo_neve: 0.85, hoodoo_neve2: 0.75, floco: 0.8, iceberg_pico: 3.4, iceberg_liso: 3.6, iglu: 2, buraco_pesca: 0.9, rocha_1: 0.75, rocha_2: 0.75, rocha_3: 0.75, rocha_vulcao: 0.7, arbusto_neve: 0,
  coqueiro: 0.3, coqueiro2: 0.3, coqueiro_seco: 0.3, pedra_praia: 0.8, rocha_mare: 1.1, rocha_mare2: 0.9, pinheiro_torto: 0.35, rocha_ocre: 1.1, rocha_ocre2: 0.9, pedra_vento: 0.9, dente_leao: 0, coral_ramo: 0.35, coral_leque: 0.35, coral_tubo: 0.7, coral_cerebro: 0.9, anemona: 0, presa_gelo: 0.8, costela_solta: 0.35, rocha_roxa: 1.1, rocha_roxa2: 0.9, ventosa: 0, obsidiana: 0.8, tabua_podre: 0, tufo_costeiro: 0 };

/** Rochedos com tampo de grama, por regiao: [peca, peso]. Quem espalha e terreno.js. */
export const ROCHEDOS = { campo: [['rochedo_barro', 3], ['rochedo_cinza', 3], ['rochedo_baixo', 2], ['rochedo_baixo2', 2]], ipe: [['rochedo_cinza', 2], ['rochedo_baixo', 2]], araucaria: [['rochedo_barro', 2], ['rochedo_baixo2', 2]], praia: [['rochedo_baixo', 1], ['rochedo_cinza', 1]], gigantes: [['rochedo_cinza', 1]], tropical: [['rochedo_barro', 1], ['rochedo_baixo2', 1]] };

/** Um de cada: o que da para lembrar de cada lugar. */
export const UNICOS = [
  // mata
  { peca: 'arvore_gigante', x: -262, z: 284, esc: 2.1 }, { peca: 'tronco_tunel', x: -238, z: 300, r: 0.7, esc: 1.35 }, { peca: 'raiz_arco', x: -286, z: 262, r: 1.1, esc: 1.5 }, { peca: 'raiz_arco', x: 18, z: 262, r: 0.4, esc: 1.2 },
  { peca: 'ponte_corda', x: 87, z: -6, r: -1.57, esc: 1 }, { peca: 'ponte_corda', x: 36, z: -51, r: -4.37, esc: 0.92 }, { peca: 'ponte_corda', x: 42, z: 199, r: -2.97, esc: 1.05 },
  { peca: 'pedra_equilibrio', x: -238, z: -66, r: 0.6, esc: 1.5 }, { peca: 'pedra_equilibrio', x: 320, z: 248, r: 2, esc: 1.25 }, { peca: 'arvore_ipe', x: -168, z: 176, esc: 2.5 }, { peca: 'arvore_salgueiro', x: 142, z: 236, esc: 1.9 }, { peca: 'arvore_outono', x: 240, z: -78, esc: 2.4 },
  ...Array.from({ length: 9 }, (_, i) => ({ peca: 'menir', x: 292 + Math.cos(i * 0.698) * 8.5, z: -66 + Math.sin(i * 0.698) * 8.5, r: Math.PI / 2 - i * 0.698, esc: 1 + (i % 3) * 0.18 })),
  ...Array.from({ length: 9 }, (_, i) => ({ peca: i % 2 ? 'cogumelo_gigante' : 'cogumelo_gigante2', x: -22 + Math.cos(i * 0.698) * 6.5, z: 256 + Math.sin(i * 0.698) * 6.5, r: i, esc: 0.7 + (i % 3) * 0.2 })),
  // gelo
  { peca: 'cascata_gelo', x: -196, z: -262, r: 0.8, esc: 1.35 }, { peca: 'arco_gelo', x: -128, z: -278, r: 0.5, esc: 1.5 }, { peca: 'tunel_gelo', x: -176, z: -316, r: 0.2, esc: 1.3 }, { peca: 'arco_gelo', x: 214, z: -262, r: 1.3, esc: 1.25 },
  { peca: 'geodo', x: 190, z: -252, r: 0.4, esc: 1.7 }, { peca: 'geodo', x: 148, z: -232, r: 2.4, esc: 1.2 }, { peca: 'cristal_torre', x: 168, z: -272, esc: 2.4 }, { peca: 'fossil', x: -302, z: -182, r: 1.9, esc: 1.7 }, { peca: 'iglu', x: 224, z: -286, r: -0.9, esc: 1.15 }, { peca: 'iglu', x: 230, z: -298, r: -1.6, esc: 0.95 }, { peca: 'buraco_pesca', x: 231, z: -290, r: 0.6, esc: 1.1 },
  { peca: 'coluna_basalto', x: -318, z: -282, esc: 2.6 }, { peca: 'coluna_basalto', x: -324, z: -276, esc: 1.9 }, { peca: 'espinho_gelo', x: 40, z: -300, esc: 1.9 }, { peca: 'espinho_gelo', x: 104, z: -372, esc: 2.3 }, { peca: 'mesa_gelo', x: -258, z: -204, esc: 2.4 },
];
