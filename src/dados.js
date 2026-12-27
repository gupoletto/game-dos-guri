// Tudo que define o RPG fica aqui. Para criar uma classe, habilidade, inimigo
// ou item novo, basta acrescentar uma linha: o resto do jogo le estas tabelas.

export const NIVEL_MAX = 50;

export const ATRIBUTOS = {
  forca: { nome: 'Força', desc: 'Dano com espada, machado e martelo' },
  destreza: { nome: 'Destreza', desc: 'Dano com arco e adaga, crítico e velocidade de ataque' },
  inteligencia: { nome: 'Inteligência', desc: 'Dano com cajado e varinha, e mana' },
  sabedoria: { nome: 'Sabedoria', desc: 'Dano com maça, cura, mana e recuperação' },
  vitalidade: { nome: 'Vitalidade', desc: 'Vida e defesa' },
};

// ------------------------------------------------------------------ habilidades
// tipo: corpo (arco a frente) | area (em volta, ou no alvo se tiver alcance) |
// projetil | investida | chuva (varios golpes no lugar) | apoio (cura e bonus) | teleporte
// anim: golpe de golpes.js usado pelo personagem
export const HABILIDADES = {
  giro: { nome: 'Golpe Giratório', icone: 'RefreshCw', tipo: 'area', anim: 'giro', raio: 3.4, mult: 1.5, mana: 12, recarga: 5, desc: 'Acerta todos em volta.' },
  investida: { nome: 'Investida', icone: 'ChevronsRight', tipo: 'investida', anim: 'est', dist: 9, raio: 2, mult: 1.6, mana: 14, recarga: 8, efeito: { atordoa: 1 }, desc: 'Avança e atordoa quem estiver no caminho.' },
  grito: { nome: 'Grito de Guerra', icone: 'Megaphone', tipo: 'apoio', anim: 'grito', grupo: true, raio: 14, bonus: { dano: 20, defesa: 30 }, dura: 12, mana: 20, recarga: 24, desc: 'Você e aliados ganham dano e defesa.' },
  terremoto: { nome: 'Terremoto', icone: 'Mountain', tipo: 'area', anim: 'salto', raio: 7, mult: 3.4, mana: 40, recarga: 30, efeito: { atordoa: 2.2 }, cor: '#d29a5a', desc: 'Racha o chão, fere e atordoa.' },
  brutal: { nome: 'Golpe Brutal', icone: 'Axe', tipo: 'corpo', anim: 'golfe', alcance: 3.4, arco: 100, mult: 2.4, mana: 14, recarga: 6, efeito: { sangra: 0.6 }, desc: 'Pancada pesada que faz sangrar.' },
  furia: { nome: 'Fúria', icone: 'Flame', tipo: 'apoio', anim: 'grito', bonus: { velAtaque: 40, roubo: 8, dano: 15 }, dura: 10, mana: 22, recarga: 26, desc: 'Ataca mais rápido e rouba vida.' },
  salto: { nome: 'Salto Esmagador', icone: 'ArrowDownToLine', tipo: 'investida', anim: 'salto', dist: 11, salto: true, raio: 4.5, mult: 2.2, mana: 20, recarga: 12, efeito: { lento: 2.5 }, desc: 'Salta e esmaga onde cair.' },
  redemoinho: { nome: 'Redemoinho', icone: 'Tornado', tipo: 'chuva', anim: 'ciclone', segue: true, raio: 3.8, mult: 0.75, golpes: 9, dura: 3.2, mana: 42, recarga: 28, desc: 'Gira sem parar, ferindo tudo por perto.' },
  tiro_triplo: { nome: 'Tiro Triplo', icone: 'Split', tipo: 'projetil', anim: 'tiro', visual: 'flecha', n: 3, abre: 16, vel: 32, alcance: 26, mult: 0.95, mana: 12, recarga: 4, desc: 'Três flechas em leque.' },
  perfurante: { nome: 'Flecha Perfurante', icone: 'MoveUpRight', tipo: 'projetil', anim: 'tiro', visual: 'flecha', n: 1, vel: 42, alcance: 38, fura: 6, mult: 2.3, mana: 16, recarga: 7, desc: 'Atravessa até seis inimigos.' },
  armadilha: { nome: 'Armadilha Gélida', elem: 'gelo', icone: 'Snowflake', tipo: 'area', anim: 'magia2', alcance: 16, raio: 4.2, mult: 1.1, mana: 18, recarga: 12, efeito: { lento: 4, atordoa: 0.8 }, cor: '#9be0ff', desc: 'Congela o chão no alvo.' },
  chuva_flechas: { nome: 'Chuva de Flechas', icone: 'CloudHail', tipo: 'chuva', anim: 'tiro', alcance: 24, raio: 6, mult: 0.8, golpes: 9, dura: 3, mana: 40, recarga: 28, cor: '#e8d28a', desc: 'Flechas caem na área por três segundos.' },
  apunhalar: { nome: 'Apunhalar', icone: 'Sword', tipo: 'corpo', anim: 'est', alcance: 2.8, arco: 70, mult: 2, critico: 35, mana: 10, recarga: 4.5, desc: 'Golpe preciso com grande chance de crítico.' },
  facas: { nome: 'Leque de Facas', elem: 'veneno', icone: 'Fan', tipo: 'projetil', anim: 'arremesso', visual: 'faca', n: 7, abre: 70, vel: 28, alcance: 13, mult: 0.7, mana: 15, recarga: 7, efeito: { veneno: 0.35 }, desc: 'Facas envenenadas em leque.' },
  sombras: { nome: 'Passo das Sombras', icone: 'Ghost', tipo: 'apoio', anim: 'grito', bonus: { critico: 25, velocidade: 30, furtivo: 1 }, dura: 7, mana: 20, recarga: 22, desc: 'Some da vista, corre mais e acerta mais críticos.' },
  danca: { nome: 'Dança das Lâminas', icone: 'Swords', tipo: 'chuva', anim: 'rajada', segue: true, raio: 4.5, mult: 0.9, golpes: 8, dura: 2.2, mana: 38, recarga: 26, desc: 'Uma sequência de cortes rápidos.' },
  bola_fogo: { nome: 'Bola de Fogo', elem: 'fogo', icone: 'Flame', tipo: 'projetil', anim: 'magia', visual: 'fogo', n: 1, vel: 22, alcance: 28, explode: 3.6, mult: 1.9, mana: 14, recarga: 3.5, efeito: { queima: 0.5 }, cor: '#ff8a3c', desc: 'Explode e deixa queimando.' },
  nova_gelo: { nome: 'Nova de Gelo', elem: 'gelo', icone: 'Snowflake', tipo: 'area', anim: 'magiaG', raio: 6, mult: 1.5, mana: 22, recarga: 10, efeito: { lento: 4 }, cor: '#9be0ff', desc: 'Onda de frio que deixa lento.' },
  corrente: { nome: 'Corrente de Raios', elem: 'raio', icone: 'Zap', tipo: 'projetil', anim: 'magia2', visual: 'raio', n: 1, vel: 55, alcance: 26, salta: 5, mult: 1.45, mana: 20, recarga: 7, cor: '#c9b6ff', desc: 'O raio salta entre cinco inimigos.' },
  meteoro: { nome: 'Meteoro', elem: 'fogo', icone: 'Sparkles', tipo: 'area', anim: 'magiaG', alcance: 26, raio: 7, atraso: 1.1, mult: 4.6, mana: 55, recarga: 32, efeito: { queima: 1 }, cor: '#ff6a2a', desc: 'Cai do céu com força enorme.' },
  luz: { nome: 'Luz Curativa', icone: 'HeartPulse', tipo: 'apoio', anim: 'magiaG', grupo: true, raio: 14, cura: 2.4, mana: 20, recarga: 7, cor: '#ffe9a0', desc: 'Cura você e os aliados perto.' },
  martelo_luz: { nome: 'Martelo Sagrado', elem: 'luz', icone: 'Hammer', tipo: 'projetil', anim: 'arremesso', visual: 'luz', n: 1, vel: 24, alcance: 24, explode: 2.5, mult: 1.7, mana: 13, recarga: 4, efeito: { atordoa: 0.7 }, cor: '#ffe28a', desc: 'Martelo de luz que atordoa.' },
  bencao: { nome: 'Bênção', icone: 'Sun', tipo: 'apoio', anim: 'grito', grupo: true, raio: 16, bonus: { dano: 15, defesa: 20, regen: 2 }, dura: 20, mana: 28, recarga: 28, cor: '#ffe9a0', desc: 'Fortalece o grupo e regenera vida.' },
  julgamento: { nome: 'Julgamento', elem: 'luz', icone: 'Gavel', tipo: 'area', anim: 'magiaG', raio: 8, mult: 2.9, curaPorAlvo: 0.5, mana: 45, recarga: 30, efeito: { atordoa: 1.2 }, cor: '#fff0b0', desc: 'Pilar de luz: fere inimigos e cura você.' },
  castigo: { nome: 'Castigo', elem: 'luz', icone: 'Hammer', tipo: 'corpo', anim: 'golfe', alcance: 3.4, arco: 130, mult: 1.9, curaPorAlvo: 0.3, mana: 13, recarga: 5.5, efeito: { atordoa: 0.5 }, cor: '#ffe28a', desc: 'Pancada de luz que atordoa e cura você por inimigo acertado.' },
  egide: { nome: 'Égide', icone: 'ShieldHalf', tipo: 'apoio', anim: 'grito', grupo: true, raio: 14, escudo: 2, bonus: { defesa: 20 }, dura: 10, mana: 24, recarga: 22, cor: '#ffe9a0', desc: 'Escudo de luz em você e nos aliados perto.' },
  consagrar: { nome: 'Chão Sagrado', elem: 'luz', icone: 'Sun', tipo: 'chuva', anim: 'salto', aqui: true, raio: 5, mult: 0.42, golpes: 10, dura: 6, cura: 0.14, mana: 28, recarga: 16, cor: '#ffd86a', desc: 'O chão em volta brilha: fere quem ataca e cura você lá dentro.' },
  alvorada: { nome: 'Queda da Alvorada', elem: 'luz', icone: 'Sunrise', tipo: 'investida', anim: 'salto', dist: 13, salto: true, raio: 6, mult: 3.3, mana: 42, recarga: 30, efeito: { atordoa: 1.6 }, cor: '#fff0b0', desc: 'Salta longe e cai com um clarão que atordoa todo mundo.' },
  espinhos: { nome: 'Campo de Espinhos', elem: 'veneno', icone: 'Sprout', tipo: 'chuva', anim: 'magia2', alcance: 18, raio: 5, mult: 0.5, golpes: 10, dura: 5, mana: 24, recarga: 14, efeito: { veneno: 0.2, lento: 1 }, cor: '#7cc45a', desc: 'Raízes ferem, envenenam e prendem.' },
  drenar: { nome: 'Drenar Vida', elem: 'sombra', icone: 'Droplets', tipo: 'projetil', anim: 'magia', visual: 'sangue', n: 1, vel: 26, alcance: 20, mult: 1.6, rouba: 60, mana: 18, recarga: 8, cor: '#d8364f', desc: 'Devolve 60% do dano como vida.' },
  barreira: { nome: 'Barreira', icone: 'Shield', tipo: 'apoio', anim: 'grito', escudo: 3, dura: 10, mana: 24, recarga: 20, cor: '#8fd0ff', desc: 'Escudo que absorve dano.' },
  teleporte: { nome: 'Teleporte', icone: 'Wand', tipo: 'teleporte', anim: 'magia2', dist: 12, mana: 14, recarga: 7, cor: '#b79bff', desc: 'Aparece alguns metros à frente.' },
  renovar: { nome: 'Renovar', icone: 'Leaf', tipo: 'apoio', anim: 'magiaG', bonus: { regen: 5 }, dura: 12, mana: 22, recarga: 20, cor: '#8fe08a', desc: 'Regenera muita vida aos poucos.' },
  veneno: { nome: 'Lâmina Venenosa', icone: 'FlaskConical', tipo: 'apoio', anim: 'grito', bonus: { venenoArma: 1, dano: 8 }, dura: 14, mana: 18, recarga: 20, cor: '#8ad14f', desc: 'Seus golpes passam a envenenar.' },
};
// Nivel em que cada espaco da barra e liberado.
export const NIVEL_ESPACO = [1, 3, 6, 10];
export const RANK_MAX = 5;

// ------------------------------------------------------------------ classes
export const CLASSES = {
  guerreiro: { nome: 'Guerreiro', desc: 'Aguenta a linha de frente e protege o grupo.', attr: 'forca', atributos: { forca: 8, destreza: 4, inteligencia: 2, sabedoria: 3, vitalidade: 8 }, vida: 13, arma: 'espada', mao2: 'escudo', peito: 'armadura', habs: ['giro', 'investida', 'grito', 'terremoto'], cores: ['#3d5fa8', '#7a4a2c', '#d8c49a'] },
  paladino: { nome: 'Paladino', desc: 'Martelo e luz. Protege a turma e castiga de perto.', attr: 'forca', atributos: { forca: 8, destreza: 2, inteligencia: 2, sabedoria: 6, vitalidade: 7 }, vida: 12, arma: 'martelo', peito: 'armadura', costas: 'capa_curta', habs: ['castigo', 'egide', 'consagrar', 'alvorada'], cores: ['#e8e2d2', '#c99a34', '#3d6fb8'] },
  barbaro: { nome: 'Bárbaro', desc: 'Quanto mais briga, mais forte bate.', attr: 'forca', atributos: { forca: 10, destreza: 5, inteligencia: 1, sabedoria: 2, vitalidade: 7 }, vida: 12, arma: 'machado', peito: 'barbaro', habs: ['brutal', 'furia', 'salto', 'redemoinho'], cores: ['#8c3b2e', '#6b4428', '#cbb58c'] },
  arqueiro: { nome: 'Arqueiro', desc: 'Dano alto de longe e controle do terreno.', attr: 'destreza', atributos: { forca: 3, destreza: 10, inteligencia: 3, sabedoria: 4, vitalidade: 5 }, vida: 9, arma: 'arco', peito: 'couro', costas: 'aljava', habs: ['tiro_triplo', 'perfurante', 'armadilha', 'chuva_flechas'], cores: ['#3f7f4f', '#7a5232', '#d8c49a'] },
  ladino: { nome: 'Ladino', desc: 'Rápido, crítico e venenoso.', attr: 'destreza', atributos: { forca: 4, destreza: 10, inteligencia: 3, sabedoria: 2, vitalidade: 6 }, vida: 9, arma: 'adaga', peito: 'couro', cabeca: 'capuz', habs: ['apunhalar', 'facas', 'sombras', 'danca'], cores: ['#4a3f63', '#2f2a3a', '#b9a47c'] },
  mago: { nome: 'Mago', desc: 'Fogo, gelo e raio. Frágil, mas devastador.', attr: 'inteligencia', atributos: { forca: 1, destreza: 4, inteligencia: 11, sabedoria: 5, vitalidade: 4 }, vida: 7, arma: 'cajado', peito: 'manto', cabeca: 'chapeu_mago', habs: ['bola_fogo', 'nova_gelo', 'corrente', 'meteoro'], cores: ['#5a3f9a', '#d9a63c', '#e9dcc0'] },
  clerigo: { nome: 'Clérigo', desc: 'Cura, abençoa e ainda bate forte.', attr: 'sabedoria', atributos: { forca: 4, destreza: 2, inteligencia: 4, sabedoria: 9, vitalidade: 6 }, vida: 10, arma: 'maca', mao2: 'escudo', peito: 'manto', habs: ['martelo_luz', 'luz', 'bencao', 'julgamento'], cores: ['#e9e2d0', '#d9a63c', '#8a5a34'] },
};

// ------------------------------------------------------------------ talentos (passivos, 5 niveis cada)
export const TALENTOS = {
  forca_bruta: { nome: 'Força Bruta', icone: 'Dumbbell', bonus: { dano: 3 }, desc: '+3% de dano' },
  pele_ferro: { nome: 'Pele de Ferro', icone: 'ShieldHalf', bonus: { defesa: 6 }, desc: '+6% de defesa' },
  vigor: { nome: 'Vigor', icone: 'Heart', bonus: { vida: 5 }, desc: '+5% de vida' },
  mente_clara: { nome: 'Mente Clara', icone: 'Brain', bonus: { mana: 8, regenMana: 10 }, desc: '+8% de mana e +10% de recuperação' },
  olho_aguia: { nome: 'Olho de Águia', icone: 'Eye', bonus: { critico: 2 }, desc: '+2% de chance de crítico' },
  golpe_fatal: { nome: 'Golpe Fatal', icone: 'Skull', bonus: { danoCritico: 12 }, desc: '+12% de dano crítico' },
  pes_leves: { nome: 'Pés Leves', icone: 'Footprints', bonus: { velocidade: 3 }, desc: '+3% de velocidade' },
  sede_sangue: { nome: 'Sede de Sangue', icone: 'Droplet', bonus: { roubo: 1 }, desc: '+1% do dano vira vida' },
  alquimista: { nome: 'Alquimista', icone: 'FlaskRound', bonus: { pocao: 10 }, desc: 'Poções 10% mais fortes' },
  cacador: { nome: 'Caçador de Tesouros', icone: 'Gem', bonus: { sorte: 8, ouro: 10 }, desc: '+8% de sorte e +10% de ouro' },
};

// ------------------------------------------------------------------ equipamento
export const RARIDADES = [
  { nome: 'Comum', cor: '#cfc8b8', afixos: 0, poder: 1, peso: 60 },
  { nome: 'Incomum', cor: '#7fcf6a', afixos: 1, poder: 1.1, peso: 26 },
  { nome: 'Raro', cor: '#5aa9ff', afixos: 2, poder: 1.22, peso: 10 },
  { nome: 'Épico', cor: '#c07bff', afixos: 3, poder: 1.36, peso: 3.2 },
  { nome: 'Lendário', cor: '#ffae3b', afixos: 4, poder: 1.55, peso: 0.6 },
];

export const SLOTS = {
  arma: { nome: 'Arma', icone: 'Sword' }, mao2: { nome: 'Mão secundária', icone: 'Shield' },
  cabeca: { nome: 'Cabeça', icone: 'HardHat' }, peito: { nome: 'Peito', icone: 'Shirt' },
  pernas: { nome: 'Pernas', icone: 'RectangleVertical' }, pes: { nome: 'Pés', icone: 'Footprints' },
  costas: { nome: 'Costas', icone: 'Flag' }, anel: { nome: 'Anel', icone: 'Circle' }, amuleto: { nome: 'Amuleto', icone: 'Gem' },
};

// cad = golpes por segundo; combo = golpes de golpes.js, em ordem; ponta = tamanho da lamina (rastro);
// vale = quanto o combo inteiro rende por tempo (src/combate.js ajusta a forca de cada golpe para dar esse numero).
// forte = ataque de segurar o botao, no mesmo formato das habilidades.
export const ARMAS = {
  espada: { nome: 'Espada', attr: 'forca', dano: 1, cad: 1.75, alcance: 2.7, arco: 115, ponta: 0.95, combo: ['h', 'hb', 'est', 'cruz', 'pirueta'], vale: 1.07, forte: { nome: 'Giro do Herói', tipo: 'area', raio: 4.2, mult: 2.4, anim: 'giro', cor: '#9fd8ff' } },
  facao: { nome: 'Facão', attr: 'forca', dano: 0.92, cad: 2.1, alcance: 2.5, arco: 105, ponta: 0.7, sangra: 0.35, combo: ['diag', 'diagb', 'cruz', 'chute', 'salto'], vale: 0.989, forte: { nome: 'Abre-Mato', tipo: 'investida', dist: 6, raio: 2.2, mult: 2.3, anim: 'ciclone', efeito: { sangra: 1 }, cor: '#ff6a5a' } },
  katana: { nome: 'Katana', attr: 'destreza', dano: 0.98, cad: 1.8, alcance: 2.9, arco: 110, ponta: 0.98, critico: 6, duas: true, combo: ['saque', 'sobe', 'hb', 'moinho', 'fundo'], vale: 1.037, forte: { elem: 'raio', nome: 'Corte Relâmpago', tipo: 'investida', dist: 9, raio: 2, mult: 2.7, anim: 'relampago', critico: 25, cor: '#d9ccff' } },
  rapieira: { nome: 'Rapieira', attr: 'destreza', dano: 0.82, cad: 2.35, alcance: 3, arco: 95, ponta: 0.92, critico: 7, combo: ['est', 'est', 'hb', 'cruz', 'fundo'], vale: 1.075, forte: { nome: 'Mil Estocadas', tipo: 'corpo', alcance: 3.6, arco: 70, mult: 0.62, golpes: 5, anim: 'rajada', cor: '#ffe28a' } },
  montante: { nome: 'Montante', attr: 'forca', dano: 1.65, cad: 1.12, alcance: 3.4, arco: 130, ponta: 1.25, combo: ['h', 'hb', 'giro', 'mortal'], vale: 1.043, duas: true, forte: { nome: 'Racha-Terra', tipo: 'area', frente: 2.6, raio: 4, mult: 3.4, anim: 'salto', efeito: { atordoa: 1 }, cor: '#ffb45a' } },
  machado: { nome: 'Machado', attr: 'forca', dano: 1.3, cad: 1.35, alcance: 2.9, arco: 110, ponta: 0.65, sangra: 0.15, combo: ['v', 'h', 'moinho', 'salto'], vale: 1.043, forte: { nome: 'Machado Bumerangue', tipo: 'projetil', visual: 'machado', n: 1, vel: 21, alcance: 13, fura: 99, volta: true, mult: 1.9, anim: 'arremesso', cor: '#9be0ff' } },
  martelo: { nome: 'Martelo', attr: 'forca', dano: 1.75, cad: 1.0, alcance: 3, arco: 100, ponta: 0.7, combo: ['h', 'golfe', 'giro', 'mortal'], vale: 1.116, duas: true, forte: { nome: 'Marretada Sísmica', tipo: 'area', frente: 1.6, raio: 5.4, mult: 2.9, anim: 'salto', efeito: { atordoa: 1.6 }, cor: '#d29a5a' } },
  clava: { nome: 'Clava', attr: 'forca', dano: 1.4, cad: 1.2, alcance: 2.7, arco: 110, ponta: 0.62, combo: ['v', 'golfe', 'rasteira', 'salto'], vale: 1.116, forte: { nome: 'Rebatida', tipo: 'corpo', alcance: 3.4, arco: 130, mult: 2.6, anim: 'golfe', efeito: { atordoa: 1.2, empurra: 6 }, cor: '#ffd24a' } },
  mangual: { nome: 'Mangual', attr: 'forca', dano: 1.2, cad: 1.3, alcance: 3.1, arco: 160, ponta: 0.75, combo: ['rodopio', 'h', 'pirueta', 'salto'], vale: 1.118, forte: { nome: 'Ciclone de Ferro', tipo: 'chuva', segue: true, raio: 3.9, mult: 0.62, golpes: 6, dura: 1.5, anim: 'ciclone', cor: '#cfd6e0' } },
  lanca: { nome: 'Lança', attr: 'destreza', dano: 1.12, cad: 1.6, alcance: 3.8, arco: 90, ponta: 1.15, duas: true, combo: ['est', 'est', 'moinho', 'giro', 'fundo'], vale: 1.121, forte: { nome: 'Lança Celeste', tipo: 'projetil', visual: 'lanca', n: 1, vel: 40, alcance: 28, fura: 8, mult: 2.5, anim: 'arremesso', cor: '#8fd0ff' } },
  tridente: { nome: 'Tridente', attr: 'sabedoria', dano: 1.18, cad: 1.5, alcance: 3.7, arco: 95, ponta: 1.1, duas: true, combo: ['est', 'h', 'est', 'rasteira', 'fundo'], vale: 1.093, forte: { elem: 'gelo', nome: 'Maré Alta', tipo: 'corpo', alcance: 7, arco: 80, mult: 2.2, anim: 'est', efeito: { empurra: 5, lento: 2.5 }, cor: '#5ad0ff' } },
  alabarda: { nome: 'Alabarda', attr: 'forca', dano: 1.5, cad: 1.15, alcance: 3.9, arco: 125, ponta: 1.05, duas: true, combo: ['ceifa', 'est', 'rasteira', 'giro'], vale: 1.088, forte: { nome: 'Meia-Lua', tipo: 'corpo', alcance: 5.2, arco: 190, mult: 2.8, anim: 'ceifa', efeito: { sangra: 0.6 }, cor: '#ff9a6a' } },
  foice: { nome: 'Foice', attr: 'inteligencia', dano: 1.4, cad: 1.2, alcance: 3.4, arco: 150, ponta: 0.75, duas: true, combo: ['ceifa', 'hb', 'pirueta', 'giro'], vale: 1.059, forte: { elem: 'sombra', nome: 'Ceifa-Almas', tipo: 'area', raio: 6, mult: 1.9, puxa: 4.5, curaPorAlvo: 0.35, anim: 'ceifa', cor: '#b06bff' } },
  maca: { nome: 'Maça', attr: 'sabedoria', dano: 1.1, cad: 1.6, alcance: 2.6, arco: 110, ponta: 0.55, combo: ['diag', 'diagb', 'cruz', 'v'], vale: 1, forte: { elem: 'luz', nome: 'Castigo Divino', tipo: 'area', frente: 1.8, raio: 3.6, mult: 2.5, curaPorAlvo: 0.25, anim: 'salto', cor: '#ffe9a0' } },
  adaga: { nome: 'Adaga', attr: 'destreza', dano: 0.72, cad: 2.7, alcance: 2.2, arco: 95, ponta: 0.42, critico: 8, combo: ['est', 'hb', 'cruz', 'diag', 'pirueta'], vale: 1.07, forte: { nome: 'Pelas Costas', tipo: 'corpo', costas: true, alcance: 9, arco: 120, mult: 2.3, critico: 60, anim: 'est', cor: '#a06bff' } },
  garras: { nome: 'Garras', attr: 'destreza', dano: 0.68, cad: 2.6, alcance: 2.1, arco: 110, ponta: 0.34, critico: 6, sangra: 0.25, duas: true, combo: ['dupla', 'diag', 'diagb', 'cruz', 'dupla'], vale: 1.067, forte: { nome: 'Fúria Selvagem', tipo: 'corpo', alcance: 2.8, arco: 130, mult: 0.6, golpes: 5, rouba: 20, anim: 'rajada', cor: '#ff5a5a' } },
  arco: { nome: 'Arco', attr: 'destreza', dano: 1.05, cad: 1.5, alcance: 26, combo: ['tiro', 'tiro2', 'tiroS'], vale: 1, projetil: 'flecha', duas: true, forte: { nome: 'Tiro Carregado', tipo: 'projetil', visual: 'flecha', n: 1, vel: 50, alcance: 40, fura: 5, mult: 2.6, anim: 'tiro', cor: '#8fe08a' } },
  besta: { nome: 'Besta', attr: 'destreza', dano: 1.3, cad: 1.15, alcance: 24, combo: ['besta', 'besta', 'bestaG'], vale: 1, projetil: 'flecha', forte: { elem: 'fogo', nome: 'Virote Explosivo', tipo: 'projetil', visual: 'fogo', n: 1, vel: 34, alcance: 28, explode: 4, mult: 2.3, anim: 'besta', efeito: { queima: 0.4 }, cor: '#ff8a3c' } },
  cajado: { nome: 'Cajado', attr: 'inteligencia', dano: 1.1, cad: 1.35, alcance: 22, combo: ['magia', 'magia2', 'magia3', 'magiaG'], vale: 1.075, projetil: 'magia', duas: true, forte: { nome: 'Orbe Arcano', tipo: 'projetil', visual: 'orbe', n: 1, vel: 11, alcance: 20, fura: 99, repete: 0.35, explode: 3.4, mult: 1.0, anim: 'magiaG', cor: '#b79bff' } },
  varinha: { nome: 'Varinha', attr: 'inteligencia', dano: 0.75, cad: 2.05, alcance: 20, combo: ['magia', 'magia2', 'magia', 'magia3', 'magiaG'], vale: 1.057, projetil: 'magia', forte: { nome: 'Leque de Estrelas', tipo: 'projetil', visual: 'estrela', n: 7, abre: 60, vel: 24, alcance: 16, mult: 0.75, anim: 'magia2', persegue: true, cor: '#ffd24a' } },
};
export const PECAS = {
  mao2: { escudo: { nome: 'Escudo', def: 1.2 }, escudo_torre: { nome: 'Escudo de Torre', def: 1.6 }, livro: { nome: 'Grimório', def: 0.3, extra: 'mana' } },
  cabeca: { elmo: { nome: 'Elmo', def: 1 }, chapeu_mago: { nome: 'Chapéu de Mago', def: 0.5, extra: 'mana' }, capuz: { nome: 'Capuz', def: 0.6, extra: 'critico' }, coroa: { nome: 'Coroa', def: 0.7, extra: 'ouro' }, bone: { nome: 'Boné', def: 0.4, extra: 'velocidade' }, gorro: { nome: 'Gorro', def: 0.6, extra: 'vida' }, tiara: { nome: 'Tiara', def: 0.5, extra: 'regenMana' }, chifres: { nome: 'Elmo de Chifres', def: 0.9, extra: 'dano' }, flores: { nome: 'Coroa de Flores', def: 0.4, extra: 'regen' },
    gorro_natal: { nome: 'Gorro de Natal', def: 0.6, extra: 'vida', festa: 'natal' }, coroa_folia: { nome: 'Coroa de Folia', def: 0.5, extra: 'critico', festa: 'carnaval' }, chapeu_folhas: { nome: 'Chapéu de Folhas', def: 0.6, extra: 'regen', festa: 'folhas' }, chapeu_palha: { nome: 'Chapéu de Palha', def: 0.5, extra: 'ouro', festa: 'junina' }, coroa_primavera: { nome: 'Coroa da Primavera', def: 0.5, extra: 'regenMana', festa: 'flores' }, chapeu_abobora: { nome: 'Chapéu de Abóbora', def: 0.7, extra: 'dano', festa: 'saci' } },
  peito: { armadura: { nome: 'Armadura', def: 2.4 }, couro: { nome: 'Gibão de Couro', def: 1.6, extra: 'critico' }, manto: { nome: 'Manto', def: 1.1, extra: 'mana' }, tunica: { nome: 'Túnica', def: 1.2, extra: 'vida' }, casaco: { nome: 'Casaco de Pele', def: 1.7, extra: 'vida' }, barbaro: { nome: 'Peitoral Bárbaro', def: 1.4, extra: 'dano' }, camiseta: { nome: 'Camiseta', def: 0.8, extra: 'velocidade' }, polo: { nome: 'Polo', def: 0.9, extra: 'ouro' }, regata: { nome: 'Regata', def: 0.6, extra: 'dano' }, kimono: { nome: 'Kimono', def: 1.2, extra: 'velAtaque' }, moletom: { nome: 'Moletom', def: 1, extra: 'regen' }, festa: { nome: 'Traje de Gala', def: 0.9, extra: 'ouro' } },
  pernas: { placas: { nome: 'Perneiras de Placa', def: 1.6 }, couro: { nome: 'Calça de Couro', def: 1.1, extra: 'critico' }, calca: { nome: 'Calça', def: 0.8, extra: 'velocidade' }, bermuda: { nome: 'Bermuda', def: 0.6, extra: 'velocidade' } },
  pes: { metal: { nome: 'Botas de Metal', def: 1 }, botas: { nome: 'Botas', def: 0.7, extra: 'velocidade' }, pelo: { nome: 'Botas de Pele', def: 0.8, extra: 'vida' }, tenis: { nome: 'Tênis', def: 0.4, extra: 'velocidade' } },
  costas: { capa: { nome: 'Capa Longa', def: 0.6 }, capa_curta: { nome: 'Capa Curta', def: 0.5, extra: 'velocidade' }, mochila: { nome: 'Mochila', def: 0.4, extra: 'ouro' }, aljava: { nome: 'Aljava', def: 0.3, extra: 'dano' }, asas: { nome: 'Asas', def: 0.5, extra: 'velocidade' } },
  anel: { anel: { nome: 'Anel', def: 0, extra: 'dano' } },
  amuleto: { amuleto: { nome: 'Amuleto', def: 0, extra: 'vida' } },
};

// base + porNivel * nivel do item; pct indica porcentagem.
/** Bonus que os moveis da casa dao para quem esta junto (lar.js). Os nomes tambem servem para conferir o que chega pela rede. */
export const FESTAS = {
  churrasco: { nome: 'Churrasco dos guris', bonus: { dano: 5, vida: 5 }, dura: 300, cor: '#ff9a3c', icone: 'Flame' },
  comida: { nome: 'Comida caseira', bonus: { vida: 6, regen: 0.4 }, dura: 300, cor: '#ffcf7a', icone: 'Heart' },
  musica: { nome: 'No embalo', bonus: { mana: 6, critico: 2 }, dura: 300, cor: '#e88bb0', icone: 'Sparkles' },
  peixada: { nome: 'Peixada da Turma', bonus: { dano: 4, vida: 5, defesa: 5 }, dura: 600, cor: '#ffd24a', icone: 'CookingPot' },
};
export const AFIXOS = {
  forca: { nome: 'Força', de: 'do Touro', base: 1, porNivel: 0.42 }, destreza: { nome: 'Destreza', de: 'do Lince', base: 1, porNivel: 0.42 },
  inteligencia: { nome: 'Inteligência', de: 'da Coruja', base: 1, porNivel: 0.42 }, sabedoria: { nome: 'Sabedoria', de: 'do Ancião', base: 1, porNivel: 0.42 },
  vitalidade: { nome: 'Vitalidade', de: 'do Urso', base: 1, porNivel: 0.42 },
  dano: { nome: 'Dano', de: 'da Fúria', base: 3, porNivel: 0.2, pct: true }, vida: { nome: 'Vida', de: 'do Carvalho', base: 3, porNivel: 0.2, pct: true },
  mana: { nome: 'Mana', de: 'da Lua', base: 4, porNivel: 0.25, pct: true }, defesa: { nome: 'Defesa', de: 'da Muralha', base: 4, porNivel: 0.25, pct: true },
  critico: { nome: 'Crítico', de: 'da Serpente', base: 1.5, porNivel: 0.1, pct: true }, danoCritico: { nome: 'Dano crítico', de: 'do Carrasco', base: 6, porNivel: 0.5, pct: true },
  velAtaque: { nome: 'Velocidade de ataque', de: 'do Vento', base: 2, porNivel: 0.14, pct: true }, velocidade: { nome: 'Velocidade', de: 'do Cervo', base: 2, porNivel: 0.05, pct: true },
  roubo: { nome: 'Roubo de vida', de: 'do Vampiro', base: 0.8, porNivel: 0.045, pct: true }, regen: { nome: 'Regeneração', de: 'da Fonte', base: 0.2, porNivel: 0.02 },
  regenMana: { nome: 'Recuperação de mana', de: 'da Maré', base: 6, porNivel: 0.4, pct: true }, ouro: { nome: 'Ouro', de: 'do Dragão', base: 5, porNivel: 0.5, pct: true },
  sorte: { nome: 'Sorte', de: 'do Trevo', base: 4, porNivel: 0.3, pct: true }, xp: { nome: 'Experiência', de: 'do Sábio', base: 2, porNivel: 0.15, pct: true },
};
// Poder especial, so em lendarios.
export const PODERES = {
  cadeia: { nome: 'Relâmpago', desc: '20% de chance de o golpe saltar para outros 3 inimigos' },
  explosao: { nome: 'Detonação', desc: 'Críticos explodem em volta do alvo' },
  gelo: { nome: 'Inverno', desc: '25% de chance de deixar o alvo lento' },
  eco: { nome: 'Eco', desc: '20% de chance de a habilidade não gastar mana' },
};

// ------------------------------------------------------------------ materiais e alquimia
// props: o que o ingrediente da para a pocao. duracao em segundos, o resto em %.
export const MATERIAIS = {
  erva_vida: { nome: 'Erva Rubra', cor: '#e0484a', props: { vida: 14 } },
  erva_mana: { nome: 'Flor Azul', cor: '#5b8ff0', props: { mana: 16 } },
  erva_vento: { nome: 'Folha do Vento', cor: '#6fdc8a', props: { velocidade: 9, regen: 0.8 } },
  erva_gelida: { nome: 'Folha Gélida', cor: '#a8e4f8', props: { frio: 40, defesa: 8 } },
  cogumelo: { nome: 'Cogumelo Roxo', cor: '#9a5fd0', props: { dano: 10, vida: -4 } },
  gosma: { nome: 'Gosma', cor: '#58c26a', props: { duracao: 30, vida: 4 } },
  presa: { nome: 'Presa', cor: '#efe6cf', props: { critico: 6, dano: 4 } },
  osso: { nome: 'Pó de Osso', cor: '#d9d2bd', props: { defesa: 9, duracao: 10 } },
  seda: { nome: 'Seda de Aranha', cor: '#d9dce6', props: { velocidade: 6, critico: 4 } },
  trevo: { nome: 'Trevo da Sorte', cor: '#54b04a', props: { sorte: 14, ouro: 10 } },
  mel: { nome: 'Mel Silvestre', cor: '#f0b43c', props: { xp: 9, vida: 7 } },
  seiva: { nome: 'Seiva Ancestral', cor: '#c98a3a', props: { regen: 2.4, vida: 10 } },
  nucleo_gelo: { nome: 'Núcleo de Gelo', cor: '#7fd3f7', props: { frio: 55, defesa: 16 } },
  escama: { nome: 'Escama de Dragão', cor: '#4d9fd1', props: { dano: 18, critico: 9, defesa: 9 } },
  erva_fogo: { nome: 'Flor de Brasa', cor: '#ff7a24', props: { fogo: 42, dano: 4 } },
  raiz_tita: { nome: 'Raiz de Titã', cor: '#b5763a', props: { gigante: 12, vida: 6 } },
  po_sombra: { nome: 'Pó de Sombra', cor: '#7a5fd0', props: { furtivo: 1, velocidade: 5 } },
  nucleo_fogo: { nome: 'Núcleo de Fogo', cor: '#ff5a1c', props: { fogo: 60, dano: 16 } },
  minerio: { nome: 'Minério', cor: '#b9a26a' },
  essencia: { nome: 'Essência Mágica', cor: '#c79bff' },
  pedra: { nome: 'Pedra Bruta', cor: '#9aa0a8' },
  madeira: { nome: 'Madeira', cor: '#a66f41' },
  cristal: { nome: 'Cristal', cor: '#8fe3f5' },
  // do mar e das ilhas
  concha: { nome: 'Concha', cor: '#ffb9a0', props: { defesa: 7, sorte: 5 } },
  pena: { nome: 'Pena de Gavião', cor: '#8fa6c8', props: { velocidade: 8, critico: 4 } },
  coral_vivo: { nome: 'Coral Vivo', cor: '#ff7f74', props: { regen: 1.8, defesa: 7 } },
  perola: { nome: 'Pérola', cor: '#f3ecff', props: { mana: 30, sorte: 10 } },
  vidro_vulcao: { nome: 'Vidro de Vulcão', cor: '#4a4358', props: { critico: 11, fogo: 25 } },
  tinta_kraken: { nome: 'Tinta de Kraken', cor: '#5a3f9a', props: { dano: 17, furtivo: 1 } },
  linho: { nome: 'Pano de Vela', cor: '#efe3c4' },
  dobrao: { nome: 'Dobrão Antigo', cor: '#e8b23a' },
};
/** Jeito de colher cada recurso. `jogo`: 'golpes' (acertar o tempo de cada pancada), 'puxar' (apertar varias vezes) ou 'calma' (parar a agulha na faixa).
 *  `n` = pancadas, `rende` = quantos vem, `anim` = movimento em golpes.js, que ja traz a ferramenta certa na mao. */
export const COLETA = {
  minerio: { verbo: 'Minerar', jogo: 'golpes', n: 4, anim: 'minerar', dur: 0.85, rende: 2, som: 'picareta', lasca: '#f2c23f', dica: 'Aperte quando o anel encostar no círculo' },
  pedra: { verbo: 'Quebrar', jogo: 'golpes', n: 3, anim: 'quebrar', dur: 0.95, rende: 2, som: 'picareta', lasca: '#b9bec6', dica: 'Aperte quando o anel encostar no círculo' },
  cristal: { verbo: 'Lascar', jogo: 'golpes', n: 3, anim: 'lascar', dur: 0.7, rende: 1, som: 'cristal', lasca: '#b8f4ff', dica: 'Aperte quando o anel encostar no círculo' },
  madeira: { verbo: 'Cortar', jogo: 'golpes', n: 4, anim: 'lenhar', dur: 0.75, rende: 2, som: 'machadada', lasca: '#e0bd84', dica: 'Aperte quando o anel encostar no círculo' },
  erva_vida: { verbo: 'Ceifar', jogo: 'golpes', n: 2, anim: 'ceifar', dur: 0.62, rende: 1, som: 'foice', lasca: '#e2413f', dica: 'Aperte quando o anel encostar no círculo' },
  erva_vento: { verbo: 'Ceifar', jogo: 'golpes', n: 2, anim: 'ceifar', dur: 0.55, rende: 1, som: 'foice', lasca: '#8fe39c', dica: 'Aperte quando o anel encostar no círculo' },
  erva_mana: { verbo: 'Apanhar', jogo: 'calma', anim: 'apanhar', dur: 0.9, rende: 1, som: 'colher', lasca: '#8fb4ff', faixa: 0.3, ritmo: 1.5, dica: 'Pare a agulha na faixa clara' },
  erva_gelida: { verbo: 'Apanhar', jogo: 'calma', anim: 'apanhar', dur: 0.9, rende: 1, som: 'gelo', lasca: '#d8f6ff', faixa: 0.22, ritmo: 1.8, dica: 'Pare a agulha na faixa clara' },
  cogumelo: { verbo: 'Cortar', jogo: 'calma', anim: 'fatiar', dur: 0.8, rende: 1, som: 'foice', lasca: '#c79bff', faixa: 0.26, ritmo: 1.6, dica: 'Pare a agulha na faixa clara' },
  erva_fogo: { verbo: 'Pinçar', jogo: 'calma', anim: 'pincar', dur: 0.9, rende: 1, som: 'fogo', lasca: '#ffb04a', faixa: 0.2, ritmo: 2.1, queima: 0.05, dica: 'Pare a agulha na faixa clara, sem encostar na brasa' },
  concha: { verbo: 'Catar', jogo: 'calma', anim: 'apanhar', dur: 0.8, rende: 2, som: 'colher', lasca: '#ffd9c4', faixa: 0.32, ritmo: 1.4, dica: 'Pare a agulha na faixa clara' },
  coral_vivo: { verbo: 'Lascar', jogo: 'golpes', n: 3, anim: 'lascar', dur: 0.7, rende: 2, som: 'cristal', lasca: '#ffb0a6', dica: 'Aperte quando o anel encostar no círculo' },
  vidro_vulcao: { verbo: 'Lascar', jogo: 'golpes', n: 4, anim: 'lascar', dur: 0.66, rende: 1, som: 'cristal', lasca: '#8a7fa6', dica: 'Aperte quando o anel encostar no círculo' },
  raiz_tita: { verbo: 'Arrancar', jogo: 'puxar', anim: 'arrancar', dur: 0.7, rende: 1, som: 'raiz', lasca: '#8a5a34', forca: 11, dica: 'Aperte várias vezes para puxar' },
};
export const ehPlanta = (t) => !['minerio', 'pedra', 'cristal', 'madeira', 'concha', 'coral_vivo', 'vidro_vulcao'].includes(t);
export const EFEITOS_POCAO = {
  vida: { nome: 'Cura', cor: '#e0484a', na_hora: true, sufixo: 'da Vida' }, mana: { nome: 'Mana', cor: '#5b8ff0', na_hora: true, sufixo: 'da Mente' },
  regen: { nome: 'Regeneração', cor: '#ff9fb0', sufixo: 'da Fonte' }, dano: { nome: 'Força', cor: '#e8743a', sufixo: 'da Força' },
  defesa: { nome: 'Defesa', cor: '#8fb4c9', sufixo: 'da Pedra' }, velocidade: { nome: 'Velocidade', cor: '#6fdc8a', sufixo: 'do Vento' },
  critico: { nome: 'Crítico', cor: '#f0d24a', sufixo: 'do Caçador' }, sorte: { nome: 'Sorte', cor: '#54b04a', sufixo: 'da Sorte' },
  ouro: { nome: 'Ouro', cor: '#e3b341', sufixo: 'da Fortuna' }, xp: { nome: 'Experiência', cor: '#c79bff', sufixo: 'do Sábio' },
  fogo: { nome: 'Resistência ao fogo', cor: '#ff7a24', sufixo: 'à Prova de Fogo' }, frio: { nome: 'Resistência ao gelo', cor: '#8fdcff', sufixo: 'à Prova de Gelo' },
  gigante: { nome: 'Gigante: vida e força', cor: '#b5763a', sufixo: 'do Gigante' }, furtivo: { nome: 'Invisibilidade', cor: '#7a5fd0', sufixo: 'das Sombras', sem_numero: true },
};

// ------------------------------------------------------------------ inimigos
// vida, dano e xp multiplicam a base do nivel. O nivel e do lugar, nao do jogador:
// por isso subir de nivel deixa a luta mais facil de verdade.
export const INIMIGOS = {
  slime: { nome: 'Slime', sangue: '#58c26a', rig: 'slime', cores: { gosma: '#58c26a' }, vida: 0.7, dano: 0.7, vel: 2.6, alcance: 1.5, cad: 1.7, xp: 0.8, fraco: ['raio'], forte: ['pancada'], solta: { gosma: 0.6, trevo: 0.12 } },
  lobo: { nome: 'Lobo', rig: 'lobo', vida: 0.8, dano: 0.95, vel: 6, alcance: 1.8, cad: 1.3, xp: 1, fraco: ['fogo'], solta: { presa: 0.45 } },
  javali: { nome: 'Javali', rig: 'javali', cores: { pelo: '#6b4a38', pelo2: '#c99b88' }, vida: 1.15, dano: 1.05, vel: 5, alcance: 1.9, cad: 1.7, xp: 1.1, fraco: ['perfura'], solta: { presa: 0.4, mel: 0.15 } },
  goblin: { nome: 'Goblin', rig: 'humano', especie: 'goblin', arma: 'adaga', escala: 0.82, vida: 0.85, dano: 0.95, vel: 4.6, alcance: 1.9, cad: 1.3, xp: 1, fraco: ['fogo'], solta: { minerio: 0.3, trevo: 0.12 } },
  goblin_arqueiro: { nome: 'Goblin Arqueiro', rig: 'humano', especie: 'goblin', arma: 'arco', escala: 0.8, vida: 0.65, dano: 0.9, vel: 4.2, alcance: 15, cad: 2.1, xp: 1.1, tiro: 'flecha', fraco: ['fogo'], solta: { minerio: 0.3, seda: 0.1 } },
  goblin_xama: { nome: 'Goblin Xamã', rig: 'humano', especie: 'goblin', arma: 'cajado', escala: 0.85, vida: 0.75, dano: 1.1, vel: 3.8, alcance: 14, cad: 2.4, xp: 1.3, tiro: 'veneno', fraco: ['corte'], forte: ['veneno'], solta: { cogumelo: 0.4, essencia: 0.12, erva_fogo: 0.18 } },
  bandido: { nome: 'Bandido', rig: 'humano', especie: 'bandido', arma: 'espada', vida: 1.05, dano: 1.05, vel: 4.8, alcance: 2.2, cad: 1.4, xp: 1.2, fraco: ['veneno'], solta: { minerio: 0.35, essencia: 0.08, po_sombra: 0.12 } },
  aranha: { nome: 'Aranha Gigante', sangue: '#7fae3a', rig: 'aranha', cores: { pelo: '#4b3b52', escuro: '#2a2230', boca: '#c5404a' }, vida: 0.9, dano: 1.1, vel: 5.6, alcance: 2, cad: 1.3, xp: 1.15, veneno: true, fraco: ['fogo'], forte: ['veneno'], solta: { seda: 0.55 } },
  urso: { nome: 'Urso', rig: 'urso', cores: { pelo: '#6a4a34', pelo2: '#b08a68' }, vida: 1.9, dano: 1.4, vel: 4.7, alcance: 2.6, cad: 1.9, xp: 1.9, fraco: ['perfura', 'veneno'], solta: { presa: 0.6, mel: 0.5 } },
  esqueleto: { nome: 'Esqueleto', sangue: '#e8e0c8', rig: 'humano', especie: 'esqueleto', arma: 'espada', vida: 0.9, dano: 1.1, vel: 4.2, alcance: 2.2, cad: 1.4, xp: 1.1, fraco: ['pancada', 'luz'], forte: ['perfura', 'veneno'], solta: { osso: 0.55 } },
  esqueleto_mago: { nome: 'Necromante', sangue: '#a06bff', rig: 'humano', especie: 'necromante', arma: 'cajado', vida: 0.85, dano: 1.25, vel: 3.6, alcance: 16, cad: 2.3, xp: 1.5, tiro: 'sombra', fraco: ['luz'], forte: ['sombra', 'veneno'], solta: { osso: 0.4, essencia: 0.25, po_sombra: 0.3 } },
  ent: { nome: 'Ent Jovem', sangue: '#b98a3a', rig: 'humano', especie: 'ent', escala: 1.15, vida: 1.6, dano: 1.2, vel: 3.3, alcance: 2.5, cad: 1.9, xp: 1.6, fraco: ['fogo', 'corte'], forte: ['veneno', 'pancada'], solta: { seiva: 0.35, erva_vida: 0.4, raiz_tita: 0.25 } },
  lobo_neve: { nome: 'Lobo do Gelo', rig: 'lobo', cores: { pelo: '#dfe9f2', pelo2: '#9fc4dd', olho: '#66d9ff' }, escala: 1.12, vida: 0.95, dano: 1.1, vel: 6.4, alcance: 1.9, cad: 1.25, xp: 1.15, fraco: ['fogo'], forte: ['gelo'], solta: { presa: 0.5, erva_gelida: 0.25 } },
  slime_gelo: { nome: 'Slime de Gelo', sangue: '#9fdcf5', rig: 'slime', cores: { gosma: '#7cc9ee', pelo2: '#ffffff' }, vida: 0.95, dano: 0.95, vel: 3, alcance: 1.6, cad: 1.6, xp: 0.95, lento: true, fraco: ['fogo', 'raio'], forte: ['gelo'], solta: { gosma: 0.5, erva_gelida: 0.25 } },
  yeti: { nome: 'Yeti', rig: 'humano', especie: 'yeti', escala: 1.3, vida: 1.9, dano: 1.45, vel: 4.6, alcance: 2.7, cad: 1.8, xp: 1.9, fraco: ['fogo'], forte: ['gelo'], solta: { nucleo_gelo: 0.3, presa: 0.3 } },
  golem: { nome: 'Golem de Gelo', sangue: '#bfe9ff', rig: 'humano', especie: 'golem', escala: 1.35, vida: 2.4, dano: 1.5, vel: 2.9, alcance: 2.8, cad: 2.2, xp: 2.1, lento: true, fraco: ['pancada', 'fogo'], forte: ['gelo', 'veneno'], solta: { nucleo_gelo: 0.45, minerio: 0.6 } },
  slime_magma: { nome: 'Slime de Magma', sangue: '#ff7a24', rig: 'slime', cores: { gosma: '#ff6a24', pelo2: '#ffd24a' }, vida: 1.05, dano: 1.1, vel: 3.2, alcance: 1.6, cad: 1.5, xp: 1.1, fogo: true, fraco: ['gelo'], forte: ['fogo'], solta: { gosma: 0.5, erva_fogo: 0.3 } },
  cao_brasa: { nome: 'Cão de Brasa', sangue: '#d8481c', rig: 'lobo', cores: { pelo: '#332524', pelo2: '#c8431c', olho: '#ffd24a' }, escala: 1.2, vida: 1.05, dano: 1.2, vel: 6.6, alcance: 2, cad: 1.2, xp: 1.3, fogo: true, fraco: ['gelo'], forte: ['fogo'], solta: { presa: 0.5, erva_fogo: 0.2 } },
  goblin_fogo: { nome: 'Goblin Incendiário', sangue: '#d8481c', rig: 'humano', especie: 'goblin_fogo', arma: 'cajado', escala: 0.9, vida: 0.95, dano: 1.25, vel: 4.2, alcance: 15, cad: 2.1, xp: 1.5, tiro: 'fogo', fraco: ['gelo'], forte: ['fogo'], solta: { erva_fogo: 0.35, essencia: 0.2 } },

  rei_goblin: { nome: 'Rei Goblin', chefe: true, rig: 'humano', especie: 'rei_goblin', arma: 'machado', escala: 2, vida: 23, dano: 1.5, vel: 4.6, alcance: 3.6, cad: 1.7, xp: 14, fraco: ['fogo'], solta: { minerio: 1, essencia: 1 }, golpes: ['pisao', 'investida', 'invocar'], invoca: 'goblin' },
  lorde_ossos: { nome: 'Lorde dos Ossos', sangue: '#e8e0c8', chefe: true, rig: 'humano', especie: 'lorde_ossos', arma: 'montante', escala: 2.1, vida: 28, dano: 1.55, vel: 4.4, alcance: 4, cad: 1.7, xp: 16, fraco: ['luz', 'pancada'], forte: ['sombra', 'veneno'], solta: { osso: 1, essencia: 1 }, golpes: ['radial', 'investida', 'invocar', 'pisao'], invoca: 'esqueleto', tiro: 'sombra' },
  ent_anciao: { nome: 'Ent Ancião', sangue: '#b98a3a', chefe: true, rig: 'humano', especie: 'ent', escala: 3, vida: 44, dano: 1.6, vel: 3.2, alcance: 4.6, cad: 2.1, xp: 18, fraco: ['fogo', 'corte'], forte: ['veneno'], solta: { seiva: 1, essencia: 1 }, golpes: ['pisao', 'raizes', 'invocar'], invoca: 'ent' },
  yeti_colossal: { nome: 'Yeti Colossal', chefe: true, rig: 'humano', especie: 'yeti', escala: 3, vida: 50, dano: 1.7, vel: 5, alcance: 4.8, cad: 1.8, xp: 22, fraco: ['fogo'], forte: ['gelo'], solta: { nucleo_gelo: 1, essencia: 1 }, golpes: ['pisao', 'investida', 'radial', 'raizes'], invoca: 'slime_gelo', tiro: 'gelo' },
  colosso: { nome: 'Colosso de Brasa', sangue: '#ff6a1c', chefe: true, rig: 'humano', especie: 'golem', escala: 3.1, cores: { gelo: '#4a3532', gelo2: '#2b2224', brilho: '#ff7a24' }, texturas: { gelo: 'rocha', gelo2: 'rocha' }, vida: 62, dano: 1.8, vel: 3.8, alcance: 5, cad: 2, xp: 27, fogo: true, fraco: ['gelo', 'pancada'], forte: ['fogo', 'veneno'], solta: { nucleo_fogo: 1, essencia: 1 }, golpes: ['pisao', 'radial', 'raizes', 'sopro', 'invocar'], invoca: 'slime_magma', tiro: 'fogo' },
  dragao: { nome: 'Dragão de Gelo', sangue: '#3f7fd0', chefe: true, rig: 'dragao', escala: 1.7, vida: 74, dano: 1.9, vel: 5, alcance: 6.5, cad: 1.9, xp: 32, fraco: ['fogo', 'raio'], forte: ['gelo'], solta: { escama: 1, essencia: 1, nucleo_gelo: 1 }, golpes: ['sopro', 'radial', 'pisao', 'raizes', 'invocar'], invoca: 'lobo_neve', tiro: 'gelo' },
  // da historia (sempre no fim: a ordem desta lista e o que viaja pela rede)
  sem_nome: { nome: 'Sem-Nome', sangue: '#5a3f7a', rig: 'humano', especie: 'sem_nome', vida: 0.8, dano: 1, vel: 4.4, alcance: 2, cad: 1.5, xp: 1.15, fraco: ['luz', 'fogo'], forte: ['sombra', 'veneno'], solta: { po_sombra: 0.45, essencia: 0.1 } },
  sem_rosto: { nome: 'Sem-Rosto', sangue: '#5a3f7a', rig: 'humano', especie: 'sem_nome', arma: 'foice', escala: 1.35, vida: 1.7, dano: 1.3, vel: 4.8, alcance: 3, cad: 1.8, xp: 1.9, fraco: ['luz', 'fogo'], forte: ['sombra', 'veneno'], solta: { po_sombra: 0.7, essencia: 0.3 } },
  mboitata: { nome: "M'Boitatá", sangue: '#ff8a2c', chefe: true, rig: 'serpente', escala: 1.6, vida: 118, dano: 1.7, vel: 6, alcance: 5.2, cad: 1.7, xp: 45, fogo: true, fraco: ['gelo', 'luz'], forte: ['fogo', 'sombra'], solta: { nucleo_fogo: 1, essencia: 1, escama: 1 }, golpes: ['sopro', 'radial', 'anel', 'investida', 'raizes', 'invocar'], invoca: 'sem_nome', tiro: 'fogo' },
  // do ataque a vila: o barril explode no portao (e em quem estiver junto), o ariete so quer saber de porta
  goblin_bomba: { nome: 'Goblin Bombinha', cerco: true, rig: 'humano', especie: 'goblin', leva: 'barril_bomba', escala: 0.82, vida: 0.6, dano: 1, vel: 5, alcance: 1.7, cad: 1.4, xp: 1.2, bomba: 26, fraco: ['fogo', 'perfura'], solta: { minerio: 0.4 } },
  ariete: { nome: 'Aríete', cerco: true, sangue: '#8a5c38', rig: 'ariete', vida: 3.6, dano: 1, vel: 2.1, alcance: 2.2, cad: 2.6, xp: 3, quebra: 9, soObra: true, fraco: ['fogo', 'pancada'], forte: ['perfura', 'veneno'], solta: { madeira: 1, minerio: 0.6 } },
  // do mar e das ilhas. `agua`: so anda onde o mar e fundo; `voa`: altura do corpo
  caranguejo: { nome: 'Caranguejo Valentão', sangue: '#4aa8c8', rig: 'caranguejo', cores: { pelo: '#e2503a', pelo2: '#ffb27a', boca: '#7a2a24' }, escala: 1.15, vida: 1.1, dano: 0.95, vel: 4.4, alcance: 1.9, cad: 1.4, xp: 1.05, fraco: ['pancada', 'raio'], forte: ['corte'], solta: { concha: 0.5, presa: 0.15 } },
  gaviao: { nome: 'Gavião do Mar', rig: 'gaviao', voa: 1.35, cores: { pelo: '#5a6a86', pelo2: '#f4efe2', escuro: '#2c3346', olho: '#f2b33a', boca: '#d8432f' }, vida: 0.75, dano: 1.05, vel: 7, alcance: 1.9, cad: 1.25, xp: 1.1, fraco: ['perfura', 'raio'], forte: ['pancada'], solta: { pena: 0.55 } },
  pirata: { nome: 'Pirata', rig: 'humano', especie: 'pirata', arma: 'facao', vida: 1.15, dano: 1.1, vel: 4.9, alcance: 2.2, cad: 1.3, xp: 1.25, fraco: ['veneno', 'gelo'], solta: { dobrao: 0.45, minerio: 0.2, po_sombra: 0.08 } },
  pirata_tiro: { nome: 'Pirata Mosqueteiro', rig: 'humano', especie: 'pirata_tiro', arma: 'besta', vida: 0.85, dano: 1.05, vel: 4.2, alcance: 15, cad: 2.1, xp: 1.3, tiro: 'bala', fraco: ['veneno', 'corte'], solta: { dobrao: 0.5, minerio: 0.2 } },
  elemental_vento: { nome: 'Espírito do Vento', sangue: '#dff2ff', rig: 'vento', cores: { pelo: '#e6f4ff', gelo: '#9cd0f0', escuro: '#39506e', brilho: '#7fe0ff', boca: '#39506e' }, vida: 1.05, dano: 1.15, vel: 5.8, alcance: 12, cad: 1.9, xp: 1.45, tiro: 'vento', fraco: ['gelo', 'pancada'], forte: ['corte', 'perfura'], solta: { pena: 0.3, essencia: 0.2 } },
  golem_coral: { nome: 'Guardião de Coral', sangue: '#ff9a8a', rig: 'humano', especie: 'golem', escala: 1.3, cores: { gelo: '#ff7f74', gelo2: '#b86ae0', brilho: '#3fe0cc' }, texturas: { gelo: 'rocha', gelo2: 'rocha' }, vida: 2.2, dano: 1.4, vel: 3.1, alcance: 2.8, cad: 2.1, xp: 2, fraco: ['pancada', 'raio'], forte: ['veneno', 'fogo'], solta: { coral_vivo: 0.6, concha: 0.4 } },
  marujo_fantasma: { nome: 'Marujo Fantasma', sangue: '#8affdc', rig: 'humano', especie: 'marujo_fantasma', arma: 'facao', vida: 1.05, dano: 1.2, vel: 4.6, alcance: 2.2, cad: 1.4, xp: 1.4, fraco: ['luz', 'fogo'], forte: ['perfura', 'veneno', 'sombra'], solta: { osso: 0.3, dobrao: 0.3, po_sombra: 0.3 } },
  espectro: { nome: 'Lamparineiro', sangue: '#8affdc', rig: 'humano', especie: 'espectro', arma: 'cajado', vida: 0.9, dano: 1.3, vel: 3.8, alcance: 15, cad: 2.2, xp: 1.6, tiro: 'sombra', fraco: ['luz'], forte: ['sombra', 'gelo'], solta: { po_sombra: 0.4, essencia: 0.25 } },
  morsa: { nome: 'Morsa Rabugenta', rig: 'morsa', cores: { pelo: '#8a6a5c', pelo2: '#c9a58e', osso: '#fff3da' }, escala: 1.35, vida: 2.1, dano: 1.4, vel: 3.9, alcance: 2.7, cad: 1.9, xp: 1.95, lento: true, fraco: ['fogo', 'perfura'], forte: ['gelo', 'pancada'], solta: { presa: 0.7, erva_gelida: 0.2 } },
  agua_viva: { nome: 'Água-Viva Gigante', agua: true, sangue: '#d98aff', rig: 'aguaviva', cores: { gosma: '#c79bff', brilho: '#8afff0', escuro: '#3a2a5a' }, escala: 1.7, vida: 1, dano: 1.2, vel: 3.4, alcance: 3.2, cad: 1.6, xp: 1.5, veneno: true, fraco: ['raio', 'perfura'], forte: ['pancada'], solta: { gosma: 0.6, perola: 0.12 } },
  tubarao: { nome: 'Tubarão Ranzinza', agua: true, rig: 'tubarao', cores: { pelo: '#5f7890', pelo2: '#e8eef2', escuro: '#1f2a36', boca: '#c5404a', osso: '#ffffff' }, escala: 1.7, vida: 1.7, dano: 1.45, vel: 7.6, alcance: 3.4, cad: 1.7, xp: 1.9, fraco: ['raio', 'perfura'], solta: { presa: 0.9, perola: 0.08 } },
  salamandra: { nome: 'Salamandra', sangue: '#ff7a24', rig: 'salamandra', cores: { pelo: '#d8432f', pelo2: '#ffb24a', brilho: '#ffd24a', olho: '#fff3c0', escuro: '#2b1a16', boca: '#7a1f18' }, escala: 1.35, vida: 1.2, dano: 1.3, vel: 6.2, alcance: 2.1, cad: 1.25, xp: 1.5, fogo: true, fraco: ['gelo'], forte: ['fogo'], solta: { erva_fogo: 0.35, escama: 0.05, presa: 0.3 } },
  capita: { nome: 'Capitã Dente-de-Ouro', chefe: true, rig: 'humano', especie: 'capita', arma: 'rapieira', escala: 1.75, vida: 40, dano: 1.55, vel: 5.4, alcance: 3.6, cad: 1.4, xp: 18, fraco: ['veneno', 'gelo'], forte: ['corte'], solta: { dobrao: 1, essencia: 1, perola: 1 }, golpes: ['radial', 'investida', 'invocar', 'pisao'], invoca: 'pirata', tiro: 'bala' },
  mae_magma: { nome: 'Mãe Magma', sangue: '#ff7a24', chefe: true, rig: 'mae', cores: { gosma: '#ff6a24', escuro: '#3a2a2c', boca: '#5a1a14', branco: '#fff6e0' }, escala: 3.2, vida: 88, dano: 1.9, vel: 4, alcance: 4.6, cad: 1.8, xp: 38, fogo: true, fraco: ['gelo'], forte: ['fogo', 'veneno'], solta: { nucleo_fogo: 1, essencia: 1, vidro_vulcao: 1 }, golpes: ['pisao', 'radial', 'raizes', 'invocar', 'anel'], invoca: 'slime_magma', tiro: 'fogo' },
  kraken: { nome: 'Kraken', agua: true, chefe: true, sangue: '#5a3f9a', rig: 'kraken', cores: { pelo: '#7a4ab8', pelo2: '#ffb0c0', olho: '#ffe27a', escuro: '#241a3a', brilho: '#7affe0' }, escala: 1.5, vida: 27, dano: 1.4, vel: 3.4, alcance: 8, cad: 1.8, xp: 40, fraco: ['raio', 'fogo'], forte: ['veneno', 'pancada'], solta: { tinta_kraken: 1, essencia: 1, perola: 1 }, golpes: ['radial', 'anel', 'raizes', 'invocar', 'pisao'], invoca: 'agua_viva', tiro: 'sombra' },
  navio_pirata: { nome: 'Barco Pirata', agua: true, barco: 'saveiro', sangue: '#8a5c38', rig: 'navio', vida: 3.4, dano: 1.3, vel: 6.2, alcance: 17, cad: 2.6, xp: 3, tiro: 'bala', soMar: true, fraco: ['fogo'], forte: ['veneno', 'corte'], solta: { dobrao: 1, madeira: 1, linho: 0.5 } },
  navio_fantasma: { nome: 'O Atrasado', agua: true, barco: 'navio', chefe: true, sangue: '#8affdc', rig: 'navio', vida: 29, dano: 1.6, vel: 6.4, alcance: 19, cad: 2.2, xp: 34, tiro: 'sombra', soMar: true, fraco: ['luz', 'fogo'], forte: ['sombra', 'veneno'], solta: { dobrao: 1, essencia: 1, perola: 1 }, golpes: ['radial', 'investida', 'invocar'], invoca: 'agua_viva' },
  // Varal de Cima
  urubu: { nome: 'Urubu de Varal', rig: 'gaviao', voa: 1.45, cores: { pelo: '#3a3548', pelo2: '#5a5470', escuro: '#221f2e', olho: '#ffe27a', boca: '#f2a03a' }, escala: 1.25, vida: 0.95, dano: 1.1, vel: 6.6, alcance: 2, cad: 1.35, xp: 1.25, fraco: ['perfura', 'raio'], forte: ['pancada', 'sombra'], solta: { pena: 0.5, linho: 0.3, seda: 0.25 } },
  nuvem_brava: { nome: 'Nuvem Emburrada', sangue: '#eaf4ff', rig: 'slime', cores: { gosma: '#eef5ff', pelo2: '#ffffff' }, escala: 1.35, vida: 1.1, dano: 1.05, vel: 3.6, alcance: 11, cad: 2.1, xp: 1.3, tiro: 'raio', fraco: ['fogo', 'pancada'], forte: ['raio', 'corte'], solta: { essencia: 0.25, linho: 0.25 } },
  trovinho: { nome: 'Trovinho', sangue: '#ffe27a', rig: 'vento', cores: { pelo: '#ffe27a', gelo: '#ffb03a', escuro: '#4a3a6e', brilho: '#c9b6ff', boca: '#4a3a6e' }, vida: 0.95, dano: 1.25, vel: 6.4, alcance: 11, cad: 1.8, xp: 1.5, tiro: 'raio', fraco: ['gelo', 'pancada'], forte: ['raio', 'corte'], solta: { essencia: 0.3, cristal: 0.2 } },
  urubu_rei: { nome: 'Urubu-Rei', sangue: '#3a3548', chefe: true, rig: 'gaviao', voa: 1.1, cores: { pelo: '#f4ecd8', pelo2: '#2c2838', escuro: '#2c2838', olho: '#ff5a3a', boca: '#ff7a3a' }, escala: 4.2, vida: 66, dano: 1.65, vel: 6.4, alcance: 4.8, cad: 1.7, xp: 30, fraco: ['perfura', 'raio'], forte: ['pancada', 'sombra'], solta: { pena: 1, essencia: 1, seda: 1 }, golpes: ['investida', 'radial', 'sopro', 'invocar', 'anel'], invoca: 'urubu', tiro: 'vento' },
  // Sereno Velho
  caranguejo_bronze: { nome: 'Caranguejo de Bronze', sangue: '#8fe0c8', rig: 'caranguejo', cores: { pelo: '#58b89a', pelo2: '#d99a3a', boca: '#3a5a52' }, escala: 1.2, vida: 1.35, dano: 1, vel: 4, alcance: 1.9, cad: 1.45, xp: 1.15, fraco: ['raio', 'pancada'], forte: ['corte', 'perfura'], solta: { concha: 0.35, minerio: 0.35 } },
  agua_viva_lume: { nome: 'Abajur do Lago', sangue: '#ffe9a0', rig: 'aguaviva', voa: 1.1, cores: { gosma: '#ffe28a', brilho: '#ffffff', escuro: '#c9742a' }, escala: 1.1, vida: 0.85, dano: 1.1, vel: 3.4, alcance: 11, cad: 2, xp: 1.2, tiro: 'luz', fraco: ['sombra', 'perfura'], forte: ['luz', 'pancada'], solta: { gosma: 0.5, essencia: 0.2 } },
  estatua_viva: { nome: 'Estátua com Pressa', sangue: '#c9c2a4', rig: 'humano', especie: 'golem', escala: 1.25, cores: { gelo: '#c9c2a4', gelo2: '#5fae6a', brilho: '#7fe6f2' }, texturas: { gelo: 'rocha', gelo2: 'rocha' }, vida: 1.9, dano: 1.35, vel: 3.3, alcance: 2.7, cad: 2, xp: 1.8, fraco: ['pancada', 'gelo'], forte: ['corte', 'veneno'], solta: { minerio: 0.6, cristal: 0.2 } },
  zelador: { nome: 'Zelador das Águas', sangue: '#8fe0f2', chefe: true, rig: 'humano', especie: 'golem', escala: 2.8, cores: { gelo: '#d99a3a', gelo2: '#3f9fd0', brilho: '#7fe6f2' }, texturas: { gelo: 'rocha', gelo2: 'rocha' }, vida: 50, dano: 1.55, vel: 3.7, alcance: 4.8, cad: 1.95, xp: 22, lento: true, fraco: ['raio', 'pancada'], forte: ['gelo', 'corte'], solta: { minerio: 1, cristal: 1, essencia: 1 }, golpes: ['pisao', 'radial', 'raizes', 'anel', 'invocar'], invoca: 'caranguejo_bronze', tiro: 'gelo' },
  // do Subsolo
  mimico: { nome: 'Baú Que Morde', sangue: '#e8b53c', rig: 'mimico', escala: 1.15, vida: 2.4, dano: 1.4, vel: 4.6, alcance: 2.1, cad: 1.35, xp: 2.2, fraco: ['fogo', 'pancada'], forte: ['perfura'], solta: { essencia: 0.6, cristal: 0.4 } },
  sindico: { nome: 'O Síndico', chefe: true, rig: 'humano', especie: 'sindico', arma: 'carimbo', escala: 2.1, vida: 52, dano: 1.55, vel: 4.3, alcance: 4.2, cad: 1.8, xp: 24, lento: true, fraco: ['raio', 'corte'], forte: ['pancada', 'sombra'], solta: { essencia: 1, cristal: 1, minerio: 1 }, golpes: ['pisao', 'raizes', 'investida', 'anel', 'invocar'], invoca: 'esqueleto', tiro: 'luz' },
  // cartaz da semana: um por semana na Roda da Berenice (semanal.js). Fora da lista de chefes do mapa.
  sem_bau: { nome: 'Baú do Vizinho', sangue: '#e8b53c', chefe: true, semanal: true, rig: 'mimico', escala: 3.3, vida: 46, dano: 1.45, vel: 4.6, alcance: 4.2, cad: 1.7, xp: 24, fraco: ['fogo', 'pancada'], forte: ['perfura'], solta: { essencia: 1, cristal: 0.8 }, golpes: ['pulo', 'chuva', 'investida'] },
  sem_gelatina: { nome: 'Gelatina de Domingo', sangue: '#ff7ac0', chefe: true, semanal: true, rig: 'slime', cores: { gosma: '#ff7ac0' }, escala: 4, vida: 52, dano: 1.35, vel: 3.6, alcance: 4.4, cad: 1.8, xp: 24, fraco: ['raio', 'gelo'], forte: ['pancada'], solta: { gosma: 1, trevo: 0.7 }, golpes: ['pulo', 'ondas', 'invocar'], invoca: 'slime' },
  sem_lobo: { nome: 'Lobo Mal-Humorado', chefe: true, semanal: true, rig: 'lobo', cores: { pelo: '#5a5470', pelo2: '#c9bfe0', olho: '#ffcf3a' }, escala: 2.9, vida: 44, dano: 1.5, vel: 6, alcance: 3.9, cad: 1.4, xp: 24, fraco: ['fogo', 'luz'], solta: { presa: 1, essencia: 0.6 }, golpes: ['investida', 'cruz', 'invocar'], invoca: 'lobo' },
  sem_aranha: { nome: 'Dona Novelo', sangue: '#c78aff', chefe: true, semanal: true, rig: 'aranha', cores: { pelo: '#a84a8a', escuro: '#5a2a5a', boca: '#ffd24a' }, escala: 3, vida: 45, dano: 1.4, vel: 5, alcance: 4, cad: 1.5, xp: 24, tiro: 'veneno', fraco: ['fogo', 'corte'], forte: ['veneno'], solta: { seda: 1, essencia: 0.6 }, golpes: ['raizes', 'radial', 'pulo'] },
  sem_caranguejo: { nome: 'Caranguejo de Ré', sangue: '#4aa8c8', chefe: true, semanal: true, rig: 'caranguejo', cores: { pelo: '#3a8fd8', pelo2: '#ffd24a', boca: '#1f4a7a' }, escala: 3.8, vida: 54, dano: 1.45, vel: 4.2, alcance: 4.4, cad: 1.7, xp: 25, fraco: ['pancada', 'raio'], forte: ['corte'], solta: { concha: 1, presa: 0.6 }, golpes: ['cruz', 'chuva', 'investida'] },
  sem_salamandra: { nome: 'Lagartixa do Teto', sangue: '#ff7a24', chefe: true, semanal: true, rig: 'salamandra', cores: { pelo: '#5fae3c', pelo2: '#ffe27a', brilho: '#ff8a2c', olho: '#fff3c0', escuro: '#2a4a1c', boca: '#d8432f' }, escala: 3.8, vida: 48, dano: 1.5, vel: 5.4, alcance: 4.4, cad: 1.5, xp: 25, tiro: 'fogo', fogo: true, fraco: ['gelo', 'perfura'], forte: ['fogo'], solta: { erva_fogo: 1, escama: 0.4 }, golpes: ['sopro', 'ondas', 'investida'] },
  sem_vento: { nome: 'Dona Ventania', sangue: '#8fe0f2', chefe: true, semanal: true, rig: 'vento', cores: { pelo: '#8fe0f2', gelo: '#4f9fe0', escuro: '#2f3f7a', brilho: '#ffe27a', boca: '#2f3f7a' }, escala: 3.2, vida: 43, dano: 1.45, vel: 5, alcance: 4.4, cad: 1.5, xp: 24, tiro: 'gelo', fraco: ['raio', 'sombra'], forte: ['corte'], solta: { pena: 1, essencia: 0.7 }, golpes: ['cruz', 'ondas', 'radial'] },
  sem_goblin: { nome: 'Gigante de Bolso', chefe: true, semanal: true, rig: 'humano', especie: 'goblin', arma: 'martelo', escala: 3, vida: 50, dano: 1.55, vel: 4.4, alcance: 4.6, cad: 1.8, xp: 25, fraco: ['fogo', 'perfura'], solta: { minerio: 1, trevo: 0.7 }, golpes: ['pisao', 'chuva', 'invocar'], invoca: 'goblin' },
  sem_morsa: { nome: 'Tio Geladeira', chefe: true, semanal: true, rig: 'morsa', cores: { pelo: '#9fd0e8', pelo2: '#eaf8ff', osso: '#fff3da' }, escala: 3.2, vida: 56, dano: 1.5, vel: 3.9, alcance: 4.8, cad: 1.9, xp: 26, tiro: 'gelo', lento: true, fraco: ['fogo', 'perfura'], forte: ['gelo', 'pancada'], solta: { nucleo_gelo: 0.7, erva_gelida: 1 }, golpes: ['sopro', 'ondas', 'pisao'] },
  sem_galo: { nome: 'Galo das Quatro da Manhã', chefe: true, semanal: true, rig: 'gaviao', voa: 0.9, cores: { pelo: '#e8503c', pelo2: '#fff4dc', escuro: '#2f6a4a', olho: '#ffd24a', boca: '#ffb02a' }, escala: 4, vida: 44, dano: 1.45, vel: 5.8, alcance: 4.4, cad: 1.4, xp: 25, tiro: 'fogo', fraco: ['perfura', 'gelo'], forte: ['pancada'], solta: { pena: 1, trevo: 0.8 }, golpes: ['pulo', 'cruz', 'radial'] },
};
/** Bandos que atacam juntos, na horda e na vila, e quais aparecem em cada nivel. */
export const BANDOS = {
  goblins: ['goblin', 'goblin', 'goblin_arqueiro', 'goblin_xama'], mortos: ['esqueleto', 'esqueleto', 'esqueleto_mago'], mata: ['lobo', 'javali', 'aranha'], neve: ['lobo_neve', 'slime_gelo', 'yeti', 'golem'], bosque: ['ent', 'urso', 'aranha'], brasa: ['cao_brasa', 'goblin_fogo', 'slime_magma'],
};
export const bandosDoNivel = (n) => (n < 7 ? ['mata', 'goblins'] : n < 13 ? ['goblins', 'mortos', 'mata'] : n < 20 ? ['mortos', 'bosque', 'neve'] : ['neve', 'bosque', 'mortos', 'brasa']);
export const ELEMENTOS = { fogo: { nome: 'fogo', cor: '#ff8a3c' }, gelo: { nome: 'gelo', cor: '#9be0ff' }, raio: { nome: 'raio', cor: '#c9b6ff' }, luz: { nome: 'luz', cor: '#ffe28a' }, veneno: { nome: 'veneno', cor: '#8ad14f' }, sombra: { nome: 'sombra', cor: '#b06bff' }, corte: { nome: 'corte', cor: '#dfe9ff' }, pancada: { nome: 'pancada', cor: '#d8b98a' }, perfura: { nome: 'perfuração', cor: '#cfd6e0' } };
/** Que tipo de ferida cada arma faz no golpe comum. Cajado e varinha nao tem tipo. */
export const TIPO_ARMA = { martelo: 'pancada', clava: 'pancada', maca: 'pancada', mangual: 'pancada', lanca: 'perfura', arco: 'perfura', besta: 'perfura', rapieira: 'perfura', adaga: 'perfura', tridente: 'perfura', espada: 'corte', facao: 'corte', katana: 'corte', montante: 'corte', machado: 'corte', alabarda: 'corte', foice: 'corte', garras: 'corte' };

export const CORES_TIRO = { flecha: '#d8c49a', veneno: '#8ad14f', sombra: '#a06bff', gelo: '#9be0ff', magia: '#b79bff', fogo: '#ff8a3c', raio: '#d9ccff', luz: '#ffe28a', faca: '#d6dde6', bala: '#3a3a44', vento: '#dff2ff', sangue: '#e0485c', machado: '#9be0ff', lanca: '#8fd0ff', orbe: '#b79bff', estrela: '#ffd24a' };

// ------------------------------------------------------------------ lugares
export const VILA = { x: 0, z: 0, raio: 48 };
export const LUGARES = [
  { id: 'vila', nome: 'Vila dos Guri', x: 0, z: 0, portal: { x: 13, z: 9 } },
  { id: 'goblins', nome: 'Acampamento Goblin', x: -128, z: 42, raio: 24, chefe: 'rei_goblin', nivel: 8, tipos: ['goblin', 'goblin_arqueiro', 'goblin_xama'], portal: { x: -98, z: 34 } },
  { id: 'ruinas', nome: 'Ruínas Esquecidas', x: 205, z: -18, raio: 26, chefe: 'lorde_ossos', nivel: 13, tipos: ['esqueleto', 'esqueleto', 'esqueleto_mago'], portal: { x: 172, z: -12 } },
  { id: 'bosque', nome: 'Bosque Ancestral', x: 48, z: 236, raio: 26, chefe: 'ent_anciao', nivel: 17, tipos: ['ent', 'aranha', 'urso'], portal: { x: 42, z: 200 } },
  { id: 'geleira', nome: 'Geleira do Yeti', x: -158, z: -242, raio: 28, chefe: 'yeti_colossal', nivel: 25, tipos: ['yeti', 'golem', 'lobo_neve'], portal: { x: -128, z: -212 } },
  { id: 'brasa', nome: 'Cratera de Brasa', x: 268, z: 132, raio: 30, chefe: 'colosso', nivel: 29, tipos: ['cao_brasa', 'goblin_fogo', 'slime_magma'], portal: { x: 226, z: 98 } },
  { id: 'dragao', nome: 'Pico do Dragão', x: 72, z: -334, raio: 32, chefe: 'dragao', nivel: 33, tipos: ['golem', 'lobo_neve', 'yeti'], portal: { x: 62, z: -288 } },
];
export const LAGO = { x: 118, z: 112, raio: 44 };
export const ARENA = { x: 86, z: -58, raio: 22 };
export const FAUNA = {
  floresta: [[1, ['slime', 'slime', 'lobo']], [4, ['lobo', 'javali', 'slime']], [7, ['javali', 'bandido', 'lobo', 'aranha']], [12, ['urso', 'aranha', 'bandido']], [17, ['ent', 'urso', 'aranha']]],
  brasa: [[1, ['slime_magma', 'cao_brasa', 'goblin_fogo']]],
  neve: [[1, ['slime_gelo', 'lobo_neve']], [14, ['lobo_neve', 'slime_gelo', 'yeti']], [22, ['yeti', 'golem', 'lobo_neve']]],
};
export const DIFICULDADES = {
  tranquilo: { nome: 'Tranquilo', vida: 0.75, dano: 0.6, xp: 0.9, sorte: 0 },
  normal: { nome: 'Normal', vida: 1, dano: 1, xp: 1, sorte: 0 },
  dificil: { nome: 'Difícil', vida: 1.5, dano: 1.45, xp: 1.35, sorte: 25 },
  pesadelo: { nome: 'Pesadelo', vida: 2.3, dano: 2.1, xp: 1.8, sorte: 60 },
};

// ------------------------------------------------------------------ casa e guilda
/** `uso`: o que da para fazer com ele. `parede`: fica pendurado. `raio` 0 = da para pisar em cima. `pede`: o que libera a compra. */
export const MOVEIS = {
  cama: { nome: 'Cama', preco: 0, raio: 1, uso: 'descansar' }, bau: { nome: 'Baú', preco: 60, raio: 0.6, uso: 'bau' },
  caldeirao: { nome: 'Caldeirão', preco: 120, raio: 0.6, uso: 'alquimia' }, armario: { nome: 'Guarda-roupa', preco: 80, raio: 0.7, uso: 'visual' },
  mesa: { nome: 'Mesa', preco: 40, raio: 0.7 }, cadeira: { nome: 'Cadeira', preco: 15, raio: 0.3 }, estante: { nome: 'Estante', preco: 70, raio: 0.6 },
  tapete: { nome: 'Tapete', preco: 35, raio: 0 }, lareira: { nome: 'Lareira', preco: 150, raio: 0.9 }, planta: { nome: 'Planta', preco: 20, raio: 0.3 },
  lustre: { nome: 'Candelabro', preco: 45, raio: 0.25 }, trofeu: { nome: 'Troféu', preco: 250, raio: 0.35 }, estatua: { nome: 'Estátua', preco: 400, raio: 0.55 },
  cama_casal: { nome: 'Cama de casal', preco: 180, raio: 1.15, uso: 'descansar' }, beliche: { nome: 'Beliche', preco: 140, raio: 0.95, uso: 'descansar' }, sofa: { nome: 'Sofá', preco: 90, raio: 0.85 }, poltrona: { nome: 'Poltrona', preco: 60, raio: 0.5 },
  mesa_jantar: { nome: 'Mesa de jantar', preco: 160, raio: 1.1 }, fogao: { nome: 'Fogão a lenha', preco: 130, raio: 0.7, uso: 'cozinhar' }, violao: { nome: 'Violão', preco: 110, raio: 0.3, uso: 'tocar' }, piano: { nome: 'Piano', preco: 420, raio: 0.95, uso: 'tocar' },
  aquario: { nome: 'Aquário', preco: 260, raio: 0.65 }, peixe_cantor: { nome: 'Peixe Cantor', preco: 340, raio: 0.4, uso: 'tocar' }, banheira: { nome: 'Banheira', preco: 220, raio: 0.85, uso: 'banho' }, relogio: { nome: 'Relógio de pé', preco: 150, raio: 0.4 }, abajur: { nome: 'Abajur', preco: 45, raio: 0.25 },
  tapete_redondo: { nome: 'Tapete redondo', preco: 50, raio: 0 }, tapete_urso: { nome: 'Tapete de urso', preco: 160, raio: 0, pede: { bicho: 'urso' } }, manequim: { nome: 'Manequim', preco: 130, raio: 0.35, uso: 'visual' }, barril: { nome: 'Barril', preco: 25, raio: 0.35 },
  biombo: { nome: 'Biombo', preco: 70, raio: 0.6 }, cama_pet: { nome: 'Caminha de bicho', preco: 80, raio: 0 }, globo: { nome: 'Globo', preco: 140, raio: 0.35 }, fliperama: { nome: 'Fliperama', preco: 900, raio: 0.5, uso: 'tocar' },
  quadro: { nome: 'Quadro da vila', preco: 55, raio: 0, parede: 1.75 }, quadro2: { nome: 'Quadro da montanha', preco: 55, raio: 0, parede: 1.75 }, brasao: { nome: 'Brasão da guilda', preco: 120, raio: 0, parede: 1.9 }, prateleira: { nome: 'Prateleira', preco: 40, raio: 0, parede: 1.6 },
  cabeca_dragao: { nome: 'Cabeça de dragão', preco: 300, raio: 0, parede: 2, pede: { bicho: 'dragao' } },
};
/** O que vai no quintal, do lado de fora. Mesmas marcas dos moveis. */
export const JARDIM = {
  cerquinha: { nome: 'Cerquinha', preco: 12, raio: 0.35 }, cerca_viva: { nome: 'Cerca viva', preco: 25, raio: 0.45 }, flores: { nome: 'Canteiro de flores', preco: 20, raio: 0 }, tulipas: { nome: 'Canteiro de tulipas', preco: 25, raio: 0 }, roseira: { nome: 'Roseira', preco: 45, raio: 0.45 },
  ipe: { nome: 'Ipê-amarelo', preco: 160, raio: 0.35 }, cerejeira: { nome: 'Cerejeira', preco: 160, raio: 0.35 }, jabuticabeira: { nome: 'Jabuticabeira', preco: 140, raio: 0.35 }, banco_jardim: { nome: 'Banco', preco: 40, raio: 0.55 }, luz_jardim: { nome: 'Lampião', preco: 70, raio: 0.2 },
  caixa_correio: { nome: 'Caixa de correio', preco: 35, raio: 0.2 }, gnomo: { nome: 'Gnomo de jardim', preco: 55, raio: 0.25 }, espantalho: { nome: 'Espantalho', preco: 60, raio: 0.3 }, varal_roupa: { nome: 'Varal de roupa', preco: 40, raio: 0 }, barraca: { nome: 'Barraca de feira', preco: 180, raio: 0.9 },
  pinheirinho: { nome: 'Pinheirinho de Natal', preco: 60, raio: 0.45, festa: 'natal' }, bonecao: { nome: 'Sombrinha de frevo', preco: 60, raio: 0.3, festa: 'carnaval' }, monte_folhas: { nome: 'Monte de folhas', preco: 60, raio: 0, festa: 'folhas' }, fogueira_junina: { nome: 'Fogueira de São João', preco: 60, raio: 0.6, festa: 'junina' }, arco_flores: { nome: 'Arco de flores', preco: 60, raio: 0, festa: 'flores' }, abobora_risonha: { nome: 'Abóbora risonha', preco: 60, raio: 0.5, festa: 'saci' },
  leira: { nome: 'Canteiro de plantar', preco: 45, raio: 0 }, hortinha: { nome: 'Hortinha', preco: 150, raio: 0, uso: 'hortinha' }, churrasqueira: { nome: 'Churrasqueira', preco: 200, raio: 0.6, uso: 'churrasco' }, mesa_picnic: { nome: 'Mesa de piquenique', preco: 90, raio: 0.9 }, rede: { nome: 'Rede', preco: 120, raio: 0.3, uso: 'descansar' }, balanco: { nome: 'Balanço', preco: 140, raio: 0.3 },
  cama_elastica: { nome: 'Cama elástica', preco: 260, raio: 0, uso: 'pular' }, casinha_pet: { nome: 'Casinha de bicho', preco: 130, raio: 0.7 }, fogueira_jardim: { nome: 'Fogueira', preco: 60, raio: 0.5 }, boneco_neve: { nome: 'Boneco de neve', preco: 50, raio: 0.45 }, estandarte: { nome: 'Estandarte da guilda', preco: 90, raio: 0.2 },
  poco_desejos: { nome: 'Poço dos desejos', preco: 300, raio: 0.8, uso: 'desejo' }, fonte_jardim: { nome: 'Fonte', preco: 480, raio: 1.1 }, piscina: { nome: 'Piscina', preco: 900, raio: 0, pede: { casa: 3 } }, minha_estatua: { nome: 'Sua estátua', preco: 1200, raio: 0.6, pede: { casa: 4 } },
  canhao: { nome: 'Canhão', preco: 350, raio: 0.7, pede: { defesas: 3 }, uso: 'canhao' }, arco_vitoria: { nome: 'Arco da vitória', preco: 800, raio: 0, pede: { defesas: 8 } },
};

// ------------------------------------------------------------------ aparencia
/** Racas dos herois. corpo: altura, largura e cabeca em relacao ao humano. bonus: os mesmos nomes de TALENTOS e AFIXOS. A forma das orelhas, nariz e presas vem da peca raca_<id>. */
export const RACAS = {
  humano: { nome: 'Humano', desc: 'Aprende rápido e se vira em tudo.', vantagem: '+8% de experiência e +6% de ouro', bonus: { xp: 8, ouro: 6 }, corpo: [1, 1, 1], pele: ['#fbe0cc', '#f3c9a8', '#e0a884', '#c98a60', '#a86b45', '#84502f', '#5f3822', '#43271a'] },
  anao: { nome: 'Anão', desc: 'Baixo, largo e duro de derrubar.', vantagem: '+10% de defesa e +5% de vida, mas anda 3% mais devagar', bonus: { defesa: 10, vida: 5, velocidade: -3 }, corpo: [0.77, 1.36, 1.2], pele: ['#f6d0b4', '#eab38f', '#d99a74', '#c07a52', '#9c5f3e', '#7a4830', '#8d8a8c', '#5a3626'] },
  elfo: { nome: 'Elfo', desc: 'Leve, certeiro e cheio de magia.', vantagem: '+3% de crítico, +4% de velocidade e +8% de mana, mas 4% menos vida', bonus: { critico: 3, velocidade: 4, mana: 8, vida: -4 }, corpo: [1.1, 0.88, 0.94], pele: ['#fdeadb', '#f5d3b8', '#e6b492', '#c48c66', '#8a5a3c', '#d9dcef', '#9aa4c8', '#5f6a94'] },
  orc: { nome: 'Orc', desc: 'Força bruta e cara de bravo.', vantagem: '+5% de dano e +5% de vida, mas 8% menos mana', bonus: { dano: 5, vida: 5, mana: -8 }, corpo: [1.08, 1.24, 0.98], pele: ['#a9c46c', '#86ab58', '#6b934c', '#4f7a45', '#3d6248', '#8f9a86', '#7d8f9c', '#a8664a'] },
};
export const racaDe = (ap) => (Object.hasOwn(RACAS, ap?.raca) ? ap.raca : 'humano');
/** Altura final do boneco (1 = humano sem mexer na regua). */
export const porte = (ap) => (ap?.altura || 1) * RACAS[racaDe(ap)].corpo[0];

export const APARENCIA = {
  cabelo: { nenhum: 'Careca', curto: 'Curto', social: 'Social', raspado: 'Raspado', medio: 'Médio', longo: 'Longo', cacheado: 'Cacheado', black: 'Black power', moicano: 'Moicano', coque: 'Coque', rabo: 'Rabo de cavalo', trancas: 'Tranças', espetado: 'Espetado', calvo: 'Calvo', maquina: 'Na máquina', topete: 'Topete para trás', franja: 'Franja de lado', ondulado: 'Ondulado', repartido: 'Repartido', moletinha: 'Mullet' },
  barba: { nenhum: 'Sem barba', rala: 'Rala', cheia: 'Cheia', longa: 'Longa', trancada: 'Trançada', bigode: 'Bigode', cavanhaque: 'Cavanhaque', bigode_cheio: 'Bigode cheio', bigode_caido: 'Bigodão', por_fazer: 'Por fazer' },
  nariz: { botao: 'Botão', reto: 'Reto', largo: 'Largo', fino: 'Fino', batata: 'Batatinha' },
  estampa: { nenhuma: 'Lisa', gotica: 'Gótica', desenho: 'Desenho', festa: 'Festa', raio: 'Raio', coracao: 'Coração', caveira: 'Caveira', listras: 'Listras' },
  extras: { oculos_testa: 'Óculos na testa', argolas: 'Argolas', brinco: 'Brinco', corrente: 'Corrente', tatuagem: 'Tatuagem', pinta: 'Pinta', sardas: 'Sardas' },
  olhos: { redondos: 'Redondos', grandes: 'Grandes', puxados: 'Puxados', serios: 'Sérios', felizes: 'Felizes', sonolentos: 'Sonolentos' },
  sobrancelha: { nenhum: 'Sem', normal: 'Normal', grossa: 'Grossa', brava: 'Brava', fina: 'Fina' },
  boca: { sorriso: 'Sorriso', neutra: 'Neutra', lado: 'De lado', aberta: 'Aberta' },
  rosto: { nenhum: 'Nada', oculos_redondo: 'Óculos redondos', oculos_quadrado: 'Óculos quadrados', oculos_escuros: 'Óculos escuros', tapa_olho: 'Tapa-olho', cicatriz: 'Cicatriz', pintura: 'Pintura' },
};
/** Vozes gravadas que o heroi pode ter. */
export const VOZES = { h1: 'Tranquila', h2: 'Animada', h3: 'Relaxada', h4: 'Esperta', h5: 'Alegre', h6: 'Suave', h7: 'Feminina' };
export const PALETA = {
  pele: ['#fbe0cc', '#f3c9a8', '#e0a884', '#c98a60', '#a86b45', '#84502f', '#5f3822', '#43271a'],
  cabelo: ['#1c1613', '#3b2417', '#5f3a22', '#8b5a2f', '#c08a42', '#e6c270', '#b5482a', '#8d8d92', '#ece9e2', '#3f6fd1', '#7a3fb0', '#d24f8f', '#3fa06a'],
  olhos: ['#3b2a20', '#6a4524', '#4c7a3a', '#3a78b8', '#7a8a96', '#8a3fb0', '#b0382f'],
  roupa: ['#1f2027', '#4b4f5a', '#9aa0aa', '#f0ece2', '#6b4428', '#a8743f', '#d8c49a', '#8c2f2b', '#cf4a3c', '#e8863a', '#ecc24a', '#6f9e3f', '#2f6b45', '#2f8f8a', '#3d74c4', '#28407c', '#5a3f9a', '#a04fb8', '#d76a9a'],
};
export const EMOTES = { acenar: 'Acenar', dancar: 'Dançar', sentar: 'Sentar', comemorar: 'Comemorar' };
/** Bloqueio. `segura`: parte do golpe que a guarda para. `lado`: quanto ela cobre para cada lado (radianos). `perfeito`: segundos depois de levantar. O folego vai de 0 a 100; zerou, a guarda abre. */
export const GUARDA = { segura: { escudo_torre: 0.85, escudo: 0.75, arma: 0.5 }, duelo: 0.6, lado: 1.25, perfeito: 0.22, descanso: 0.45, volta: 30, voltaAlta: 8, aberta: 1.5, anda: 0.45 };
/** Pulo a pe: altura em metros e duracao em segundos. */
export const PULO = { alto: 1.25, dura: 0.56 };
