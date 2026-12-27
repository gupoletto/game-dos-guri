// Pesca sem tela: que agua e esta, quem mora nela, a briga na ponta da linha, o livro de peixes e as receitas. Quem mostra e pescar.js e telaPesca.js.
import { CULTURAS } from './horta.js';
import { FESTAS, LAGO, MATERIAIS } from './dados.js';
import { ILHAS, noMar } from './ilhas.js';
import { BREJO } from './regioes.js';
import { AGUA, altura, dentroDeCasa, lavaEm, neveEm } from './terreno.js';
import { noFundo } from './historia/lugares.js';
import { VAZIO, noAlem, zonaEm } from './zonas.js';

const { min, max, sin, cos, round, hypot, floor } = Math, limitar = (v, a, b) => max(a, min(b, v));
export const AGUAS = {
  lago: { nome: 'Lago Sereno', cor: '#5fb8e8' }, brejo: { nome: 'Brejo da Neblina', cor: '#8a9a5a' }, gelo: { nome: 'Mar gelado, no norte', cor: '#a8e4f8' }, mar: { nome: 'Beira do mar', cor: '#4d9fd1' },
  ilhas: { nome: 'Perto das ilhas', cor: '#3fc6b8' }, fogo: { nome: 'Lava da Terra Queimada', cor: '#ff7a24' }, ceu: { nome: 'Beirada do Varal de Cima', cor: '#c9b6ff' },
};
export const HORAS = { dia: 'de dia', noite: 'de noite', cedo: 'no nascer ou no pôr do sol' };
/** Em que parte do dia cai uma hora de 0 a 24. */
export const parteDoDia = (h) => (h >= 5 && h < 8) || (h >= 17 && h < 19.5) ? 'cedo' : h >= 8 && h < 17 ? 'dia' : 'noite';

// id: [nome, agua, raro 1 a 5, tamanho em cm, hora ou null, cor, frase]. A forca do peixe e o quanto ele e raro.
const P = (nome, agua, raro, de, ate, hora, cor, frase) => ({ nome, agua, raro, de, ate, hora, cor, frase });
export const PEIXES = {
  lambari: P('Lambari', 'lago', 1, 6, 16, null, '#cfd8dc', 'Pequeno, rápido e convencido.'),
  tilapia: P('Tilápia', 'lago', 1, 18, 45, null, '#a9b8b0', 'Mora em todo lugar. Nunca pagou aluguel.'),
  carpa: P('Carpa Filósofa', 'lago', 3, 40, 90, 'noite', '#ff9a4a', 'Sabe o sentido da vida. Não conta, porque está debaixo d’água.'),
  tucunare: P('Tucunaré', 'lago', 2, 30, 75, 'dia', '#e8c23c', 'Tem um olho desenhado no rabo, para ver quem fala mal dele.'),
  dourado: P('Dourado', 'lago', 3, 45, 100, 'cedo', '#ffb52c', 'Brilha tanto que chega antes de si mesmo.'),
  pirarucu: P('Pirarucu', 'lago', 4, 120, 260, null, '#b0483a', 'Maior que o barco. Mais educado também.'),
  cascudo: P('Cascudo', 'brejo', 1, 12, 35, null, '#6b5a44', 'Passa o dia beijando pedra. Não julgue.'),
  traira: P('Traíra', 'brejo', 2, 25, 60, null, '#7a6a3c', 'O nome já avisa. Mesmo assim, todo mundo empresta dinheiro.'),
  bagre: P('Bagre Bigodudo', 'brejo', 1, 20, 70, 'noite', '#5a5f6a', 'O bigode é de verdade. O diploma, não.'),
  poraque: P('Poraquê', 'brejo', 3, 60, 180, null, '#4a4f5f', 'Dá choque em quem segura e bom dia em quem solta.'),
  truta: P('Truta Gelada', 'gelo', 1, 20, 50, null, '#9fc4d8', 'Vem com cubinho de gelo de brinde.'),
  bacalhau: P('Bacalhau', 'gelo', 2, 40, 110, null, '#c9c2a8', 'Já nasce salgado. Ninguém sabe por quê.'),
  salmao: P('Salmão', 'gelo', 2, 45, 100, 'dia', '#ff8a6a', 'Sobe cachoeira por esporte.'),
  picole: P('Peixe-Picolé', 'gelo', 3, 10, 22, 'noite', '#8fe3f5', 'O palito já vem. O sabor é surpresa.'),
  sardinha: P('Sardinha', 'mar', 1, 10, 24, null, '#8fa8c0', 'Só anda em grupo e só reclama de aperto.'),
  baiacu: P('Baiacu', 'mar', 2, 15, 40, null, '#e8d38a', 'Leva tudo para o lado pessoal.'),
  linguado: P('Linguado', 'mar', 2, 25, 60, 'dia', '#b89a6a', 'Olha você com os dois olhos do mesmo lado. É carinho.'),
  robalo: P('Robalo', 'mar', 2, 35, 95, 'cedo', '#b8c4b0', 'Jura que não roubou nada.'),
  espada: P('Peixe-Espada', 'mar', 4, 150, 320, null, '#4d6fa8', 'Já venceu três duelos. Todos por falta do outro.'),
  palhaco: P('Peixe-Palhaço', 'ilhas', 2, 6, 14, 'dia', '#ff7a2c', 'Não tem a menor graça.'),
  atum: P('Atum', 'ilhas', 3, 80, 210, null, '#3d5f8f', 'Nasceu para ser grande. Acabou enlatado.'),
  lula: P('Lula da Meia-Noite', 'ilhas', 3, 40, 130, 'noite', '#b06bff', 'Escreve cartas de amor com a própria tinta.'),
  garoupa: P('Garoupa de Cem', 'ilhas', 4, 50, 120, null, '#4fa8c0', 'Vale exatamente cem. Ninguém nunca tem troco.'),
  piranha: P('Piranha-Brasa', 'fogo', 3, 18, 40, null, '#ff5a2c', 'Morde quente e pede desculpa.'),
  chapa: P('Linguado na Chapa', 'fogo', 3, 25, 55, null, '#d98a4a', 'Já vem pronto. Falta só o limão.'),
  lamparina: P('Peixe-Lamparina', 'fogo', 4, 30, 80, 'noite', '#ffcf4a', 'Ele mesmo ilumina a própria pescaria.'),
  nuvem: P('Peixe-Nuvem', 'ceu', 3, 30, 90, null, '#f0f4ff', 'Pesa menos que nada. A balança sobe.'),
  arraia: P('Arraia-Pipa', 'ceu', 4, 90, 220, 'dia', '#e88bb0', 'Tem rabiola e tudo. Cuidado com o fio.'),
  lua: P('Peixe-Lua', 'ceu', 5, 100, 300, 'noite', '#fff0b8', 'Muda de tamanho durante o mês. É sempre o mesmo.'),
  jurandir: { ...P('Jurandir', 'lago', 5, 340, 340, null, '#3f7a6a', 'Quarenta anos de amizade e nem uma isca de graça.'), unico: true, forca: 4 },
};
export const ORDEM_PEIXES = Object.keys(PEIXES);
/** O quanto o peixe puxa: quanto mais raro, mais forte. */
export const forcaDo = (id) => (id ? PEIXES[id].forca || PEIXES[id].raro : 1);
export const TRALHAS = {
  bota: { nome: 'Bota Velha', frase: 'Tamanho 38. O outro pé está em algum lugar do lago.', ouro: 3 }, lata: { nome: 'Lata Amassada', frase: 'Dentro tem um bilhete: "acabou".', ouro: 4 },
  galho: { nome: 'Galho Encharcado', frase: 'Brigou como peixe. Merece respeito.', mat: 'madeira' }, garrafa: { nome: 'Garrafa Boiando', frase: 'Sem bilhete, mas com moedas.', ouro: 26 }, chinelo: { nome: 'Chinelo Esquerdo', frase: 'Alguém, em algum lugar, está pulando num pé só.', ouro: 5 },
};
/** Varas: forca contra peixe bravo, sorte para raro, folga (s) a mais na fisgada. */
export const VARAS = [null,
  { nome: 'Vara de Bambu', forca: 1, sorte: 0, folga: 0, nivel: 1, preco: null, dica: 'Presente do Seu Lorota. Verga, mas não reclama.' },
  { nome: 'Vara de Ipê', forca: 2, sorte: 6, folga: 0.1, nivel: 7, preco: { ouro: 420, madeira: 8 }, dica: 'Flor amarela no cabo. O peixe acha chique.' },
  { nome: 'Vara de Ferro', forca: 3, sorte: 14, folga: 0.18, nivel: 14, preco: { ouro: 1600, minerio: 10 }, fogo: true, dica: 'Não queima: serve até para pescar na lava.' },
  { nome: 'Vara de Estrela', forca: 4, sorte: 26, folga: 0.26, nivel: 24, preco: { ouro: 5200, cristal: 10, essencia: 8 }, fogo: true, dica: 'A linha brilha. De noite, os peixes fazem fila.' },
];
export const TOPO_VARA = VARAS.length - 1, LIMITE = 99;
const POR_RARO = [0, 5, 11, 26, 70, 180], CHANCE = [0, 100, 46, 17, 5.5, 2];
export const precoDoPeixe = (id, nivel = 1) => round(POR_RARO[PEIXES[id].raro] * (1 + nivel / 14));
export const xpDoPeixe = (id, nivel, novo) => round((3 + nivel * 0.8) * PEIXES[id].raro * (novo ? 4 : 1));

// ------------------------------------------------------------------ onde da para pescar
/** Que agua e esta, ou null se aqui nao se pesca. */
export function aguaEm(x, z) {
  if (dentroDeCasa(x) || noFundo(x)) return null; if (noAlem(x)) { const q = zonaEm(x); return q?.voa && altura(x, z) <= VAZIO + 1 ? 'ceu' : null; }
  if (lavaEm(x, z) > 0.6) return 'fogo'; if (AGUA - altura(x, z) < 0.35) return null;
  if (noMar(x, z) && ILHAS.some((i) => hypot(i.x - x, i.z - z) < i.raio + 70)) return 'ilhas'; if (hypot(x - LAGO.x, z - LAGO.z) < LAGO.raio + 24) return 'lago'; if (hypot(x - BREJO.x, z - BREJO.z) < BREJO.raio + 24) return 'brejo';
  return neveEm(x, z) > 0.4 || z < -250 ? 'gelo' : 'mar';
}
/** Onde a boia cai, olhando para r: na frente primeiro, depois para os lados e, com a agua bem perto, ate atras (quem mostra o peixe fica de costas para ela). */
export function lanceEm(x, z, r, { perto = 3.4, longe = 8.5, largo = Math.PI } = {}) {
  for (let g = 0; g <= largo; g += 0.22) for (const l of g ? [1, -1] : [1]) { const a = r + g * l; let boa = null; for (let d = perto; d <= (g > 1.3 ? min(longe, 6.6) : longe); d += 0.8) { const px = x + sin(a) * d, pz = z + cos(a) * d, q = aguaEm(px, pz); if (q) { boa = { x: px, z: pz, agua: q, r: a, d }; if (d >= 5) break; } else if (boa) break; } if (boa) return boa; }
  return null;
}
/** Esta vara serve para esta agua? Texto do que falta, ou null. */
export function faltaPara(p, agua) { if (!p?.vara) return 'Você ainda não tem vara de pescar'; if (agua === 'fogo' && !VARAS[p.vara].fogo) return 'A lava queima a linha: use a Vara de Ferro'; if (agua === 'ceu' && !p.nuvem) return 'Linha comum não pega peixe do céu: fale com o Pipo'; return null; }

/** Um ponto da beira de cada agua, para o mapa das missoes apontar. */
export const BEIRAS = { lago: { x: 82, z: 119 }, brejo: { x: 132, z: 194 }, gelo: { x: 234, z: -250 }, mar: { x: -384, z: -16 }, ilhas: { x: -492, z: 122 }, fogo: { x: 228, z: 92 }, ceu: { x: 2953.4, z: 20.6 } };

// ------------------------------------------------------------------ quem morde
const chanceDe = (id, { vara = 1, sorte = 0, livro = {}, alvo = null }) => { const f = PEIXES[id], s = 1 + (VARAS[vara].sorte + min(60, sorte)) / 40; return CHANCE[f.raro] * (f.raro > 1 ? s ** ((f.raro - 1) * 0.55) : 1) * (alvo === id ? 7 : 1) * (livro[id] ? 1 : 1.5); };
export const moradores = (agua, hora) => ORDEM_PEIXES.filter((id) => PEIXES[id].agua === agua && !PEIXES[id].unico && (!hora || !PEIXES[id].hora || PEIXES[id].hora === hora));
/** Sorteia quem morde. Sem peixe para esta hora, ou por azar, vem tralha: { peixe, tam, k } ou { tralha }. */
export function quemMorde({ agua, hora, vara = 1, sorte = 0, livro = {}, alvo = null, rng = Math.random }) {
  if (alvo && PEIXES[alvo]?.unico) return peixeDe(alvo, 1); const l = moradores(agua, hora).filter((id) => id !== alvo || !PEIXES[id].unico);
  if (!l.length || rng() < 0.12 - vara * 0.02) { const t = Object.keys(TRALHAS); return { tralha: t[floor(rng() * t.length)] }; }
  const o = { vara, sorte, livro, alvo }; let q = rng() * l.reduce((s, id) => s + chanceDe(id, o), 0), id = l[0]; for (id of l) { q -= chanceDe(id, o); if (q <= 0) break; }
  return peixeDe(id, min(1, rng() ** (2 - vara * 0.12) + sorte / 1500));
}
const peixeDe = (id, k) => ({ peixe: id, k, tam: round((PEIXES[id].de + (PEIXES[id].ate - PEIXES[id].de) * k) * (PEIXES[id].ate < 30 ? 10 : 1)) / (PEIXES[id].ate < 30 ? 10 : 1) });
/** Tamanho em estrelas: 1 comum, 2 grande, 3 de contar historia. */
export const estrelasDo = (k) => (k > 0.82 ? 3 : k > 0.5 ? 2 : 1);
export const estrelasDoTam = (id, tam) => { const f = PEIXES[id]; return f.unico ? 3 : estrelasDo((tam - f.de) / (f.ate - f.de)); };

// ------------------------------------------------------------------ a pescaria
/** Peixe mais forte que a vara puxa mais e vai gastando a linha (`gasto`, de 0 a 1). segura: tensao por segundo puxando, e briga: a mais quando ele arranca, os dois crescem com o peixe; solta: quanto cai soltando; avisa: segundos de aviso antes da arrancada. */
export const LINHA = { comeca: 30, segura: 8, briga: 34, solta: 58, avisa: 0.32, estoura: 0.22, bamba: 1.9, janela: 1.05, voo: 0.62 };
export class Pescaria {
  constructor({ agua, vara = 1, sorte = 0, hora = 'dia', livro = {}, alvo = null, rng = Math.random }) { Object.assign(this, { agua, vara, sorte, hora, livro, alvo, rng }); this.fase = 'voa'; this.t = 0; this.total = 0; this.perdeu = 0; this.tensao = LINHA.comeca; this.dist = 1; this.puxa = false; this.briga = 0; this.susto = 0; }
  _espera(mais = 0) { this.fase = 'espera'; this.t = 0; this.morde = 1.7 + this.rng() * 3.6 - this.vara * 0.22 + mais; this.belisca = Array.from({ length: floor(this.rng() * 2.6) }, () => 0.7 + this.rng() * max(0.2, this.morde - 1.5)).filter((q) => q < this.morde - 0.75).sort((a, b) => a - b); this.toque = 0; }
  /** Anda no tempo; `segura`: a pessoa esta puxando. Devolve o que aconteceu: 'caiu', 'belisca', 'fisga', 'perdeu', 'aviso', 'arranca', 'pegou', 'arrebentou', 'escapou' ou 'nada'. */
  passo(dt, segura = false) {
    if (this.fim) return null; this.t += dt; this.total += dt; this.susto = max(0, this.susto - dt); this.toque = max(0, (this.toque || 0) - dt);
    if (this.fase === 'voa') { if (this.t < LINHA.voo) return null; this._espera(); return 'caiu'; }
    if (this.fase === 'espera') { if (this.belisca.length && this.t >= this.belisca[0]) { this.belisca.shift(); this.toque = 0.42; return 'belisca'; } if (this.t < this.morde) return null; this.fase = 'fisga'; this.t = 0; this.quem = quemMorde(this); return 'fisga'; }
    if (this.fase === 'fisga') { if (this.t < LINHA.janela + VARAS[this.vara].folga) return null; if (++this.perdeu >= 3) return this._acaba('nada'); this._espera(); return 'perdeu'; }
    return this._luta(dt, segura);
  }
  _luta(dt, segura) {
    const id = this.quem.peixe, f = forcaDo(id), dif = max(0, f - VARAS[this.vara].forca), duro = 1 + 0.2 * dif, L = LINHA; let ev = null; this.puxa = segura;
    if (this.briga > 0) { this.briga -= dt; if (this.briga <= 0) this.proxima = this.t + 1.1 + this.rng() * 1.5 - f * 0.08; } else if (id && this.t >= this.proxima - L.avisa) { if (!this.avisou) { this.avisou = true; ev = 'aviso'; } if (this.t >= this.proxima) { this.briga = 0.4 + this.rng() * 0.35 + f * 0.06; this.avisou = false; ev = 'arranca'; } }
    const b = this.briga > 0; if (segura) { this.tensao += (L.segura * (1 + f) + (b ? L.briga * (0.5 + f * 0.5) : 0)) * duro * dt; this.dist -= (b ? 0.02 : this.veloz) * dt; } else { this.tensao -= (b ? L.solta * 0.25 : L.solta) * dt; this.dist = min(1.15, this.dist + (b ? 0.05 + f * 0.012 : 0.02) * dt); }
    this.tensao = limitar(this.tensao, 0, 100); this.alta = this.tensao >= 100 ? (this.alta || 0) + dt : 0; this.baixa = this.tensao <= 0 ? (this.baixa || 0) + dt : 0;
    this.gasto = min(1, (this.gasto || 0) + ((this.tensao > 86 ? 0.13 : 0) + dif * dif * 0.005 + (b && segura ? 0.04 * dif : 0)) * dt);
    if (this.dist <= 0) return this._acaba('pegou'); if (this.gasto >= 1 || this.alta > L.estoura) return this._acaba('arrebentou'); if (this.baixa > L.bamba) return this._acaba('escapou'); return ev;
  }
  _acaba(como) { this.fim = como; this.fase = 'fim'; return como; }
  /** Apertou o botao. Devolve 'fisgou', 'cedo' ou null (nao valeu nada). */
  aperta() {
    if (this.fase === 'fisga') { const id = this.quem.peixe, f = forcaDo(id); this.fase = 'luta'; this.t = 0; this.veloz = id ? 0.44 - f * 0.04 : 0.7; this.proxima = 0.9 + this.rng() * 0.9; this.avisou = false; return 'fisgou'; }
    if (this.fase === 'espera' && (this.toque > 0 || (this.belisca.length && this.belisca[0] - this.t < 0.25))) { this.belisca = []; this.toque = 0; this.susto = 0.6; this.morde = max(this.morde, this.t + 1.6 + this.rng() * 1.6); return 'cedo'; }
    return null;
  }
}

// ------------------------------------------------------------------ receitas: [peixes ou materiais], bonus e quanto dura. Aprende quem pesca o primeiro ingrediente.
const R = (nome, pede, bonus, cor, frase, extra) => ({ nome, pede, bonus, dura: 900, cor, frase, icone: 'CookingPot', ...extra });
export const RECEITAS = {
  frito: R('Peixe Frito no Capricho', { peixe: 2 }, { vida: 5, regen: 0.4 }, '#e8b45a', 'Dois peixes quaisquer, dos simples, e coragem com o óleo.', { base: true }),
  moqueca: R('Moqueca de Robalo', { robalo: 1, erva_vida: 2 }, { vida: 10, regen: 0.6 }, '#ff8a3c', 'Metade é peixe, metade é discussão sobre a receita certa.'),
  pirao: R('Pirão de Bagre', { bagre: 2, cogumelo: 1 }, { defesa: 11 }, '#c9a26a', 'Tão firme que a colher fica em pé.'),
  sardinha: R('Sardinha na Brasa', { sardinha: 3 }, { velocidade: 6 }, '#b0c4d8', 'O cheiro chega antes, e fica depois.'),
  ligado: R('Poraquê Ligado', { poraque: 1, cristal: 1 }, { velAtaque: 7 }, '#ffe04a', 'Não precisa de fogão. Ele se vira.'),
  bacalhoada: R('Bacalhoada da Vó', { bacalhau: 2, erva_vida: 2 }, { xp: 12 }, '#d8c49a', 'Quem come aprende. A Vó não repete a explicação.'),
  salmao: R('Salmão na Neve', { salmao: 1, erva_mana: 2 }, { mana: 14, frio: 30 }, '#ff9a8a', 'Servido frio, como a vingança. E a sobremesa.'),
  recheado: R('Tucunaré Recheado', { tucunare: 1, cogumelo: 2 }, { dano: 7 }, '#e8c23c', 'O recheio é segredo. O segredo é cogumelo.'),
  troco: R('Garoupa do Troco', { garoupa: 1, trevo: 1 }, { ouro: 28, sorte: 10 }, '#4fa8c0', 'Sai caro, mas rende.'),
  luar: R('Lula ao Luar', { lula: 1, po_sombra: 1 }, { danoCritico: 14, mana: 6 }, '#b06bff', 'Deixa a língua roxa e o golpe certeiro.'),
  casaca: R('Pirarucu de Casaca', { pirarucu: 1, mel: 1 }, { vida: 8, defesa: 9 }, '#b0483a', 'O único prato que se veste para o jantar.'),
  brasa: R('Caldo de Piranha', { piranha: 1, erva_fogo: 2 }, { dano: 6, fogo: 35 }, '#ff5a2c', 'Um gole e você entende por que ela estava brava.'),
  nuvem: R('Suspiro de Nuvem', { nuvem: 1, mel: 1 }, { velocidade: 5, critico: 3 }, '#e6ecff', 'Some na boca. Some mesmo. Tem que ser rápido.'),
  salada: R('Salada Tagarela', { alface: 3, tomate: 1 }, { velocidade: 5, regen: 0.4 }, '#9ad24a', 'Faz tanto barulho na boca que ninguém ouve a conversa.'),
  sopa: R('Sopa de Abóbora', { abobora: 1, cenoura: 2 }, { vida: 9, defesa: 4 }, '#f0a030', 'Esquenta até quem não estava com frio.'),
  pamonha: R('Pamonha de Respeito', { milho: 3 }, { xp: 10, vida: 4 }, '#ffc22c', 'Vem embrulhada, como todo bom presente.'),
  geleia: R('Geleia de Morango', { morango: 4, mel: 1 }, { mana: 12, regenMana: 0.8 }, '#ff3a4a', 'Dura uma semana. Mentira: dura até alguém achar o pote.'),
  molho: R('Molho Nervoso', { pimenta: 2, tomate: 2 }, { dano: 6, velAtaque: 3 }, '#d8281c', 'Você não toma o molho. Ele toma você.'),
  suco: R('Suco de Melancia', { melancia: 1 }, { fogo: 30, velocidade: 4 }, '#ff5a5a', 'Refresca até pensamento.'),
  cha: R('Chá da Lua', { flor_lua: 1, erva_mana: 1 }, { danoCritico: 12, sorte: 8 }, '#b9a8ff', 'Tem gosto de meia-noite, com uma colher de açúcar.'),
  peixada: { ...R('Peixada da Turma', { tres: 3, erva_vida: 1 }, FESTAS.peixada.bonus, '#ffd24a', 'Três peixes diferentes numa panela só. Alimenta quem estiver em volta.'), base: true, turma: true, dura: FESTAS.peixada.dura },
};
export const ORDEM_RECEITAS = Object.keys(RECEITAS);
export const nomeDoPede = (k, n = 1) => (k === 'peixe' ? (n > 1 ? 'peixes comuns' : 'peixe comum') : k === 'tres' ? 'peixes diferentes' : PEIXES[k]?.nome || (CULTURAS[k] ? CULTURAS[k][n > 1 ? 'varios' : 'nome'] : MATERIAIS[k].nome));
/** Peixe que abre a receita (null: todo mundo ja sabe). */
export const chaveDa = (id) => (RECEITAS[id].base ? null : Object.keys(RECEITAS[id].pede)[0]);
export const sabe = (h, id) => { const c = chaveDa(id); return !c || !!(CULTURAS[c] ? h.horta?.livro[c] : h.pesca.livro[c]); };
/** De onde sai cada ingrediente: o cesto, o celeiro da horta ou a bolsa de materiais. */
export const despensa = (h, k) => (PEIXES[k] ? h.pesca.cesto : CULTURAS[k] ? h.horta?.cel || {} : h.materiais);
const tem = (h) => (k, n) => (despensa(h, k)[k] || 0) >= n;
/** Quais peixes entram no lugar de 'peixe' e 'tres': gasta primeiro os mais simples. */
export function separar(h, id) {
  const c = h.pesca.cesto, l = ORDEM_PEIXES.filter((k) => c[k] > 0 && !PEIXES[k].unico).sort((a, b) => PEIXES[a].raro - PEIXES[b].raro || c[b] - c[a]), usa = {}; for (const [k, n] of Object.entries(RECEITAS[id].pede)) {
    if (k === 'peixe') { let f = n; for (const p of l) { const q = min(f, c[p]); if (q && PEIXES[p].raro <= 2) { usa[p] = q; f -= q; } if (!f) break; } if (f) return null; } else if (k === 'tres') { if (l.length < n) return null; for (const p of l.slice(0, n)) usa[p] = 1; } else if (!tem(h)(k, n)) return null; else usa[k] = n;
  } return usa;
}
export function cozinhar(h, id) { const r = RECEITAS[id]; if (!r || !sabe(h, id)) return null; const usa = separar(h, id); if (!usa || (h.pesca.pratos[id] || 0) >= LIMITE) return null; for (const [k, n] of Object.entries(usa)) { const d = despensa(h, k); d[k] -= n; if (!d[k] && d !== h.materiais) delete d[k]; } h.pesca.pratos[id] = (h.pesca.pratos[id] || 0) + 1; h.pesca.feitas[id] = 1; return usa; }
export function tirarPrato(h, id) { const p = h.pesca.pratos; if (!RECEITAS[id] || !(p[id] > 0)) return false; p[id]--; if (!p[id]) delete p[id]; return true; }

// ------------------------------------------------------------------ o que e de cada pessoa
export const pescaNova = () => ({ vara: 0, nuvem: 0, livro: {}, cesto: {}, pratos: {}, feitas: {} });
/** Guarda o peixe: { novo, recorde } para a festa na tela. O livro lembra [quantos, maior tamanho]. */
export function guardar(h, id, tam) { const p = h.pesca, l = p.livro[id], novo = !l, recorde = !novo && tam > l[1]; p.livro[id] = [min(9999, (l?.[0] || 0) + 1), max(l?.[1] || 0, tam)]; if (!PEIXES[id].unico) p.cesto[id] = min(LIMITE, (p.cesto[id] || 0) + 1); return { novo, recorde }; }
export function vender(h, id, n = 1) { const c = h.pesca.cesto, q = min(n, c[id] || 0); if (!q || !PEIXES[id]) return 0; const o = q * precoDoPeixe(id, h.nivel); c[id] -= q; if (!c[id]) delete c[id]; h.ouro += o; return o; }
/** Troca de vara: texto do que falta ou null se deu certo. */
export function comprarVara(h, n) { const v = VARAS[n], p = h.pesca; if (!v || n !== p.vara + 1 || !p.vara) return 'Compre uma de cada vez'; if (h.nivel < v.nivel) return `Libera no nível ${v.nivel}`; for (const [k, q] of Object.entries(v.preco)) if ((k === 'ouro' ? h.ouro : h.materiais[k] || 0) < q) return `Falta ${k === 'ouro' ? 'ouro' : MATERIAIS[k].nome}`; for (const [k, q] of Object.entries(v.preco)) if (k === 'ouro') h.ouro -= q; else h.materiais[k] -= q; p.vara = n; return null; }
export const especies = (p) => ORDEM_PEIXES.filter((id) => p.livro[id]).length;
const inteiro = (v, a, b) => (Number.isFinite(v) ? limitar(floor(v), a, b) : a);
export function pescaValida(v) {
  const p = pescaNova(); if (!v || typeof v !== 'object') return p; p.vara = inteiro(v.vara, 0, TOPO_VARA); p.nuvem = v.nuvem ? 1 : 0;
  for (const id of ORDEM_PEIXES) { const l = v.livro?.[id], f = PEIXES[id]; if (Array.isArray(l) && l[0] > 0) p.livro[id] = [inteiro(l[0], 1, 9999), limitar(Number.isFinite(l[1]) ? l[1] : f.de, f.de, f.ate)]; const c = inteiro(v.cesto?.[id], 0, LIMITE); if (c && !f.unico) p.cesto[id] = c; }
  for (const id of ORDEM_RECEITAS) { const n = inteiro(v.pratos?.[id], 0, LIMITE); if (n) p.pratos[id] = n; if (v.feitas?.[id]) p.feitas[id] = 1; } return p;
}
