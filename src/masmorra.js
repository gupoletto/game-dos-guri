// O Subsolo: o elevador do Seu Valdemar so desce, e cada andar e sorteado na hora. Planta, salas, armadilhas, cismas, premios e o estado dividido pela sala. Sem tela.
// Uma planta e feita de ladrilhos de 2 m. Tudo sai da semente e do numero do andar: quem recebe os dois monta exatamente o mesmo lugar.

const { max, min, round, floor, ceil, abs, hypot, sin, cos, PI } = Math, limitar = (v, a, b) => max(a, min(b, v));
export const PORAO = { x: 5200, z: 0 }, T = 2, CEL = 14, GRADE = 5, N = CEL * GRADE, LADO_PORAO = N * T;
export const noPorao = (x) => x > PORAO.x - 300 && x < PORAO.x + 300;
/** Altura da "parede" para as contas de andar: alta o bastante para nenhum passo ou nascimento passar por cima. */
export const PAREDE = 40;
const sorteio = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mistura = (a, b) => { let h = (a ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ (b + 0x7f4a7c15), 0x85ebca6b) >>> 0; h ^= h >>> 13; return Math.imul(h, 0xc2b2ae35) >>> 0; };
export const xDe = (i) => PORAO.x + (i - N / 2 + 0.5) * T, zDe = (j) => PORAO.z + (j - N / 2 + 0.5) * T;
const iDe = (x) => floor((x - PORAO.x) / T + N / 2), jDe = (z) => floor((z - PORAO.z) / T + N / 2);

// ------------------------------------------------------------------ andares
export const ANDAR_MAX = 30, CADA_CHEFE = 3;
export const nivelDoAndar = (n) => min(60, round(7 + (n - 1) * 2.6));
export const temChefe = (n) => n % CADA_CHEFE === 0;
/** Jeito de cada andar. `beira` encosta na parede, `meio` fica solto; [peca, raio que barra]. */
export const TEMAS = {
  deposito: { nome: 'Depósito dos Esquecidos', dito: 'Tudo o que alguém jurou guardar direitinho', parede: ['#c4745a', '#ad6048'], topo: '#5a3428', rodape: '#6f4a30', chao: ['#ecd09a', '#d9ae70'], vazio: '#1c1210', luz: '#ffcf8a', bichos: ['goblin', 'slime', 'goblin_arqueiro', 'bandido', 'goblin_xama'], chefes: ['rei_goblin', 'capita'], beira: [['estante_perdidos', 0.9], ['caixotes', 1], ['manequim', 0.45], ['relogio_pe', 0.5]], meio: [['caixotes', 1], ['guarda_chuvas', 0.45], ['poltrona', 0.75]] },
  raizes: { nome: 'Jardim de Cabeça para Baixo', dito: 'As raízes crescem para onde tem companhia', parede: ['#7a9a5a', '#668549'], topo: '#33452c', rodape: '#5a4630', chao: ['#b9a06a', '#8fae5c'], vazio: '#10180e', luz: '#d8ff9a', bichos: ['aranha', 'slime', 'ent', 'aranha', 'espectro'], chefes: ['ent_anciao'], beira: [['raiz_parede', 0.9], ['cogumelo_luz', 0.5], ['vaso_raiz', 0.6]], meio: [['cogumelo_luz', 0.5], ['raiz_no', 1], ['vaso_raiz', 0.6]] },
  frio: { nome: 'Câmara Fria', dito: 'Alguém esqueceu um picolé aqui em 1952', parede: ['#a8d4ee', '#8fc0e2'], topo: '#3e6486', rodape: '#5f86a4', chao: ['#a9cbdf', '#86aecb'], brilho: 0.8, vazio: '#0c1824', luz: '#c8f0ff', bichos: ['slime_gelo', 'lobo_neve', 'yeti', 'slime_gelo', 'lobo_neve'], chefes: ['yeti_colossal'], beira: [['geladeira', 0.85], ['bloco_gelo', 0.95], ['pilha_picole', 0.7]], meio: [['bloco_gelo', 0.95], ['pilha_picole', 0.7], ['cone_neve', 0.6]] },
  caldeira: { nome: 'Casa das Caldeiras', dito: 'Quente o ano inteiro, menos no banho', parede: ['#8a6a78', '#745664'], topo: '#3a2630', rodape: '#d8824a', chao: ['#c9a08a', '#a87e6c'], vazio: '#1a0c0a', luz: '#ff9a4a', bichos: ['cao_brasa', 'slime_magma', 'goblin_fogo', 'golem', 'cao_brasa'], chefes: ['colosso'], beira: [['caldeira', 1.15], ['canos', 0.8], ['carvao', 0.9]], meio: [['carvao', 0.9], ['valvula', 0.6], ['canos', 0.8]] },
  arquivo: { nome: 'Arquivo Morto', dito: 'Nem tão morto assim', parede: ['#8f86b8', '#7a709f'], topo: '#332c4e', rodape: '#5b4a3a', chao: ['#b6a9d0', '#9687b6'], brilho: 0.9, vazio: '#100e1c', luz: '#d9c6ff', bichos: ['esqueleto', 'esqueleto_mago', 'esqueleto', 'espectro', 'esqueleto'], chefes: ['lorde_ossos'], beira: [['arquivo', 0.75], ['pilha_papel', 0.7], ['relogio_pe', 0.5]], meio: [['mesa_carimbo', 0.95], ['pilha_papel', 0.7], ['arquivo', 0.75]] },
};
/** Cada andar pode acordar com uma cisma. */
export const CISMAS = {
  escuro: { nome: 'Queimou a lâmpada', dica: 'Só dá para ver o que está perto', icone: 'Lightbulb' },
  lua: { nome: 'Gravidade de folga', dica: 'O pulo vai bem mais alto', icone: 'Moon' },
  ouro: { nome: 'Dia de pagamento', dica: 'Bichos soltam o dobro de ouro', icone: 'Coins' },
  fiscal: { nome: 'Fiscalização', dica: 'Mais bichos fortes, e uma ficha a mais no fim', icone: 'ClipboardList' },
  pressa: { nome: 'Manutenção às onze', dica: 'Termine em quatro minutos e ganhe o dobro de fichas', icone: 'Timer', tempo: 240 },
};
/** Tipos de sala. `fusivel`: resolver a sala da um fusivel para o elevador. */
export const TIPOS = { entrada: {}, saida: {}, chefe: { luta: true }, luta: { luta: true }, memoria: {}, espinhos: {}, tesouro: {}, mimico: { luta: true }, fonte: {}, maquina: {}, estranha: {} };

/** Conta de quantos bichos e de que forca: cresce com o andar. Devolve as ondas no formato das lutas da historia. */
function ondasDe(rng, tema, andar, cisma, tipo) {
  if (tipo === 'mimico') return [['mimico']]; const L = TEMAS[tema].bichos, ondas = [], n = 1 + (andar > 1) + (andar > 8);
  if (tipo === 'chefe') { const c = andar % 9 === 0 ? 'sindico' : TEMAS[tema].chefes[floor(rng() * TEMAS[tema].chefes.length)]; return [[c, `${L[floor(rng() * 3)]}*2`]]; }
  for (let k = 0; k < n; k++) { const quantos = min(6, 2 + (k === n - 1) + floor(andar / 4) + (rng() < 0.4)), a = L[floor(rng() * L.length)], b = L[floor(rng() * L.length)], p = floor(quantos / 2), l = [`${a}*${quantos - p}`]; if (p) l.push(`${b}*${p}`); if (rng() < (cisma === 'fiscal' ? 0.75 : 0.06 + andar * 0.015)) l.push(`${a}!${FUNCIONARIOS[floor(rng() * FUNCIONARIOS.length)]}`); ondas.push(l); } return ondas;
}
/** Nome de guerra dos bichos fortes do andar. */
export const FUNCIONARIOS = ['Chefe de Seção', 'Estagiário Eterno', 'Encarregado', 'Vigia da Noite', 'Tia do Café', 'Almoxarife', 'Hora Extra', 'Fiscal de Corredor'];

/** Sorteia o andar inteiro. Mesma semente e mesmo andar: mesma planta em todo aparelho. */
export function gerar(semente, andar) {
  const rng = sorteio(mistura(semente >>> 0, andar)), entre = (a, b) => a + floor(rng() * (b - a + 1)), escolhe = (l) => l[floor(rng() * l.length)], mistura_ = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const tema = Object.keys(TEMAS)[(floor(rng() * 5) + andar) % 5], chefe = temChefe(andar), cisma = andar > 1 && rng() < 0.62 ? escolhe(Object.keys(CISMAS)) : null, quantas = 5 + min(4, ceil(andar / 2));
  // --- caminho: uma arvore que cresce de preferencia da ultima sala, com um ou outro atalho
  const VIZ = [[1, 0], [-1, 0], [0, 1], [0, -1]], casa = new Map(), salas = [], liga = [], ck = (a, b) => a * 9 + b, nova = (a, b) => { const s = { i: salas.length, a, b, tipo: '', viz: [] }; casa.set(ck(a, b), s); salas.push(s); return s; }, une = (s, q) => { liga.push([s.i, q.i]); s.viz.push(q.i); q.viz.push(s.i); };
  nova(entre(1, 3), entre(1, 3)); for (let t = 0; salas.length < quantas && t < 500; t++) { const s = rng() < 0.62 ? salas[salas.length - 1] : escolhe(salas), [da, db] = escolhe(VIZ), a = s.a + da, b = s.b + db; if (a < 0 || b < 0 || a >= GRADE || b >= GRADE || casa.has(ck(a, b)) || s.viz.length > 2) continue; une(s, nova(a, b)); }
  for (const s of salas) for (const [da, db] of [[1, 0], [0, 1]]) { const q = casa.get(ck(s.a + da, s.b + db)); if (q && !s.viz.includes(q.i) && rng() < 0.22) une(s, q); }
  const passos = (de) => { const d = salas.map(() => 99), f = [de]; d[de] = 0; while (f.length) { const q = f.shift(); for (const v of salas[q].viz) if (d[v] > 98) { d[v] = d[q] + 1; f.push(v); } } return d; }, dist = passos(0);
  let fim = salas.length - 1; for (const s of salas) if (dist[s.i] > dist[fim] || (dist[s.i] === dist[fim] && s.viz.length < salas[fim].viz.length)) fim = s.i; salas[0].tipo = 'entrada'; salas[fim].tipo = chefe ? 'chefe' : 'saida';
  // --- o que tem em cada sala
  const resto = mistura_(salas.filter((s) => !s.tipo)), pontas = resto.filter((s) => s.viz.length === 1), faltam = chefe ? 1 : andar === 1 ? 2 : 3, provas = mistura_(['memoria', 'espinhos']).concat('luta'), jeitos = andar === 1 ? ['luta', provas[0]] : chefe ? [escolhe(['luta', 'memoria', 'espinhos'])] : ['luta', ...provas].slice(0, 3);
  { const p = pontas[0] || resto[0]; if (resto.length > faltam) { p.tipo = andar > 1 && rng() < 0.35 ? 'mimico' : 'tesouro'; } } for (const j of jeitos) { const s = resto.find((q) => !q.tipo); if (s) { s.tipo = j; s.fusivel = true; } }
  const mais = mistura_(['fonte', 'maquina', 'estranha', andar > 1 && !resto.some((s) => s.tipo === 'mimico') ? 'mimico' : 'luta']).concat('luta', 'tesouro', 'luta'); for (const s of resto) if (!s.tipo) s.tipo = mais.shift(); if (chefe) salas[fim].fusivel = true;
  // --- ladrilhos
  const mapa = new Int8Array(N * N).fill(-1), poe = (i, j, d) => { if (i > 0 && j > 0 && i < N - 1 && j < N - 1 && mapa[j * N + i] < 0) mapa[j * N + i] = d; };
  for (const s of salas) {
    const grande = s.tipo === 'chefe', ci = s.a * CEL + 6, cj = s.b * CEL + 6, m = grande ? 6 : s.tipo === 'luta' || s.tipo === 'espinhos' ? 5 : 4, w = [0, 0, 0, 0].map(() => (grande ? 6 : s.tipo === 'memoria' || s.tipo === 'espinhos' ? m : max(3, m - (rng() < 0.45 ? 1 : 0)))), forma = grande ? 'corte' : s.tipo === 'memoria' || s.tipo === 'espinhos' ? 'reta' : escolhe(['reta', 'reta', 'corte', 'cruz', 'redonda']);
    Object.assign(s, { ci, cj, w, forma, x: xDe(ci), z: zDe(cj), dist: dist[s.i] });
    for (let i = -w[0]; i <= w[1]; i++) for (let j = -w[2]; j <= w[3]; j++) { const u = i < 0 ? -i / w[0] : i / w[1], v = j < 0 ? -j / w[2] : j / w[3]; if (forma === 'corte' && u + v > 1.62) continue; if (forma === 'redonda' && u * u + v * v > 1.32) continue; if (forma === 'cruz' && u > 0.6 && v > 0.6) continue; poe(ci + i, cj + j, s.i); }
    s.raio = (min(...w) + 0.5) * T;
  }
  const corredores = liga.map(([p, q], k) => {
    const a = salas[p], b = salas[q], deitado = a.b === b.b, [u, v] = (deitado ? a.a < b.a : a.b < b.b) ? [a, b] : [b, a], id = salas.length + k, c = { id, de: u.i, para: v.i, deitado, tiles: [], espinhos: [] };
    if (deitado) for (let i = u.ci + u.w[1] + 1; i < v.ci - v.w[0]; i++) for (let l = -1; l <= 1; l++) { poe(i, u.cj + l, id); c.tiles.push([i, u.cj + l]); } else for (let j = u.cj + u.w[3] + 1; j < v.cj - v.w[2]; j++) for (let l = -1; l <= 1; l++) { poe(u.ci + l, j, id); c.tiles.push([u.ci + l, j]); }
    c.x = (u.x + v.x) / 2; c.z = (u.z + v.z) / 2; // portas nas duas bocas, ja viradas para dentro do corredor
    c.portas = deitado ? [{ sala: u.i, x: xDe(u.ci + u.w[1]) + T / 2 + 0.2, z: u.z, r: PI / 2, sx: -1, sz: 0 }, { sala: v.i, x: xDe(v.ci - v.w[0]) - T / 2 - 0.2, z: v.z, r: PI / 2, sx: 1, sz: 0 }] : [{ sala: u.i, x: u.x, z: zDe(u.cj + u.w[3]) + T / 2 + 0.2, r: 0, sx: 0, sz: -1 }, { sala: v.i, x: v.x, z: zDe(v.cj - v.w[2]) - T / 2 - 0.2, r: 0, sx: 0, sz: 1 }];
    if (andar > 1 && rng() < 0.28 && c.tiles.length >= 9) { const n = c.tiles.length / 3, m = floor(n / 2); for (let l = 0; l < 3; l++) { const [i, j] = c.tiles[m * 3 + l]; c.espinhos.push({ x: xDe(i), z: zDe(j), fase: rng() < 0.5 ? 0 : l / 3 }); } } return c;
  });
  // --- o recheio de cada sala
  const coisas = [], D = TEMAS[tema];
  for (const s of salas) {
    const livre = (x, z, f) => coisas.every((o) => o.sala !== s.i || hypot(o.x - x, o.z - z) > o.c + f), naSala = (i, j) => mapa[j * N + i] === s.i, bocas = new Set(corredores.flatMap((c) => c.portas.filter((p) => p.sala === s.i).map((p) => `${-p.sx},${-p.sz}`))), naLinha = (i, j) => (abs(j - s.cj) <= 1 && ((i >= s.ci && bocas.has('1,0')) || (i <= s.ci && bocas.has('-1,0')))) || (abs(i - s.ci) <= 1 && ((j >= s.cj && bocas.has('0,1')) || (j <= s.cj && bocas.has('0,-1'))));
    s.ponto = { x: s.x, z: s.z }; if (s.tipo === 'entrada' || s.tipo === 'saida' || s.tipo === 'chefe') { // a cabine do elevador encosta numa parede sem porta
      const lado = [[0, -1], [-1, 0], [1, 0], [0, 1]].find(([a, b]) => !bocas.has(`${a},${b}`)) || [0, -1], w = lado[0] < 0 ? s.w[0] : lado[0] > 0 ? s.w[1] : lado[1] < 0 ? s.w[2] : s.w[3], d = (w + 0.5) * T - 1.25; s.cabine = { x: s.x + lado[0] * d, z: s.z + lado[1] * d, r: Math.atan2(-lado[0], -lado[1]) }; s.frente = { x: s.cabine.x - lado[0] * 2.1, z: s.cabine.z - lado[1] * 2.1 }; coisas.push({ peca: 'elevador', sala: s.i, x: s.cabine.x, z: s.cabine.z, r: s.cabine.r, c: 1.35 });
    }
    if (s.tipo === 'memoria') { s.placas = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ x: s.x + a * 3.2, z: s.z + b * 3.2 })); s.ordem = Array.from({ length: min(6, 3 + floor(andar / 4)) }, () => entre(0, 3)); for (let i = 1; i < s.ordem.length; i++) if (s.ordem[i] === s.ordem[i - 1]) s.ordem[i] = (s.ordem[i] + entre(1, 3)) % 4; }
    if (s.tipo === 'espinhos') { s.espinhos = []; const jeito = entre(0, 2); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const q = max(abs(i), abs(j)); if (!q) continue; s.espinhos.push({ x: s.x + i * T, z: s.z + j * T, fase: jeito === 0 ? (q % 3) / 3 : jeito === 1 ? ((((i + j) % 3) + 3) % 3) / 3 : ((abs(i) + abs(j)) % 3) / 3 }); } }
    if (['tesouro', 'mimico', 'fonte', 'maquina', 'estranha', 'espinhos', 'memoria'].includes(s.tipo)) { const peca = { tesouro: null, mimico: null, fonte: 'bebedouro', maquina: 'maquina_lanche', espinhos: 'alavanca_porao', memoria: 'caixa_luz', estranha: null }[s.tipo]; coisas.push({ peca, sala: s.i, x: s.x, z: s.z, r: 0, c: s.tipo === 'estranha' ? 1.5 : s.tipo === 'maquina' ? 0.8 : 0.55, fixo: true }); }
    if (s.tipo === 'estranha') s.cena = entre(0, CENAS - 1);
    // beirada: moveis encostados na parede, virados para dentro
    const vagas = []; for (let i = s.ci - 6; i <= s.ci + 6; i++) for (let j = s.cj - 6; j <= s.cj + 6; j++) { if (!naSala(i, j) || naLinha(i, j)) continue; const viz = VIZ.filter(([a, b]) => mapa[(j + b) * N + i + a] < 0); if (viz.length) vagas.push([i, j, viz[0]]); } mistura_(vagas);
    const quer = s.tipo === 'espinhos' ? 0 : s.tipo === 'chefe' ? 7 : 3 + entre(0, 3); let feitos = 0; for (const [i, j, [a, b]] of vagas) { if (feitos >= quer) break; const [peca, c] = escolhe(D.beira), x = xDe(i) + a * (0.95 - c * 0.85), z = zDe(j) + b * (0.95 - c * 0.85); if (!livre(x, z, c + 0.35) || (s.frente && hypot(x - s.frente.x, z - s.frente.z) < c + 1.8) || (s.placas && s.placas.some((p) => hypot(p.x - x, p.z - z) < c + 1.5))) continue; coisas.push({ peca, sala: s.i, x, z, r: Math.atan2(-a, -b) + (rng() - 0.5) * 0.2, c }); feitos++; }
    if (s.tipo === 'luta' || s.tipo === 'chefe' || s.tipo === 'entrada') { const lim = s.tipo === 'entrada' ? 1 : s.tipo === 'chefe' ? 4 : entre(1, 3); for (let n = 0, t = 0; n < lim && t < 60; t++) { const i = s.ci + entre(-3, 3), j = s.cj + entre(-3, 3); if (!naSala(i, j) || (abs(i - s.ci) <= 1 && abs(j - s.cj) <= 1) || naLinha(i, j)) continue; const [peca, c] = escolhe(D.meio), x = xDe(i), z = zDe(j); if (!livre(x, z, c + 1.5) || (s.frente && hypot(x - s.frente.x, z - s.frente.z) < c + 1.9)) continue; coisas.push({ peca, sala: s.i, x, z, r: rng() * 6.28, c }); n++; } }
    if (TIPOS[s.tipo].luta) s.luta = { x: s.x, z: s.z, raio: s.tipo === 'chefe' ? 10.5 : s.raio, nivel: nivelDoAndar(andar) + (s.tipo === 'chefe' ? 1 : 0), ondas: ondasDe(rng, tema, andar, cisma, s.tipo), ...(s.tipo === 'mimico' ? { meio: true } : {}) };
  }
  return { semente: semente >>> 0, andar, tema, cisma, chefe, salas, corredores, coisas, mapa, fim, nivel: nivelDoAndar(andar), fusiveis: salas.filter((s) => s.fusivel).length };
}
/** Quantas cenas diferentes existem para a sala "estranha" (textos em historia/porao.js, pecas em cenaMasmorra.js). */
export const CENAS = 8;

// ------------------------------------------------------------------ andar pelo mapa
/** Planta de agora, uma so por sala de jogo. Quem monta e `porPlanta`. */
export const agora = { p: null, versao: 0 };
export const dono = (x, z, p = agora.p) => { if (!p) return -1; const i = iDe(x), j = jDe(z); return i < 0 || j < 0 || i >= N || j >= N ? -1 : p.mapa[j * N + i]; };
export const alturaPorao = (x, z) => (!agora.p || dono(x, z) >= 0 ? 0 : PAREDE);
/** Sala (nao corredor) debaixo do ponto. */
export const salaEm = (x, z, p = agora.p) => { const d = dono(x, z, p); return d >= 0 && d < p.salas.length ? p.salas[d] : null; };
/** Paredes e moveis para a conta de colisao: caixas juntadas por fileira, para nao pesar. */
export function solidosDaPlanta(p) {
  const l = [], beira = (i, j) => { if (p.mapa[j * N + i] >= 0) return false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = i + a, w = j + b; if (q >= 0 && w >= 0 && q < N && w < N && p.mapa[w * N + q] >= 0) return true; } return false; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (!beira(i, j)) continue; const i0 = i; while (i + 1 < N && beira(i + 1, j)) i++; l.push({ x: (xDe(i0) + xDe(i)) / 2, z: zDe(j), r: 0, hw: ((i - i0 + 1) * T) / 2, hd: T / 2 }); }
  for (const o of p.coisas) if (o.c) l.push({ x: o.x, z: o.z, raio: o.c }); return l;
}
export const FECHA = { hw: 3, hd: 0.3 };
/** Grades das salas em briga. */
export const portasFechadas = (p, estados) => p.corredores.flatMap((c) => c.portas.filter((d) => estados[d.sala] === 1).map((d) => ({ x: d.x, z: d.z, r: d.r, hw: FECHA.hw, hd: FECHA.hd })));

// ------------------------------------------------------------------ armadilha e jogo das luzes
export const ESPINHO = { volta: 2.7, sobe: 0.34, dano: 0.11, raio: 0.95 };
/** Altura do espinho (0 a 1) nesta hora. Avisa tremendo antes de subir. */
export function espinho(fase, t) { const u = (((t / ESPINHO.volta + fase) % 1) + 1) % 1; if (u < 0.05) return u / 0.05; if (u < ESPINHO.sobe) return 1; if (u < ESPINHO.sobe + 0.08) return 1 - (u - ESPINHO.sobe) / 0.08; return u > 0.86 ? 0.12 : 0; }
export const espeta = (l, x, z, t) => l.find((e) => abs(e.x - x) < ESPINHO.raio && abs(e.z - z) < ESPINHO.raio && espinho(e.fase, t) > 0.7) || null;
/** Jogo das luzes: mostra a ordem e espera a pessoa pisar igual. */
export class Memoria {
  constructor(ordem) { this.ordem = ordem; this.fase = 'espera'; this.k = 0; this.t = 0; this.erros = 0; }
  mostrar() { if (this.fase === 'certo') return; this.fase = 'mostra'; this.t = -0.5; this.k = 0; }
  /** Devolve a placa acesa agora (ou -1). */
  passo(dt) { if (this.fase !== 'mostra') return -1; this.t += dt; if (this.t >= this.ordem.length * 0.75) { this.fase = 'vez'; this.k = 0; return -1; } return this.t < 0 || (this.t / 0.75) % 1 > 0.72 ? -1 : this.ordem[floor(this.t / 0.75)]; }
  /** Pisou na placa: 'boa', 'errou', 'certo' ou ''. */
  pisar(i) { if (this.fase !== 'vez') return ''; if (this.ordem[this.k] !== i) { this.erros++; this.fase = 'espera'; return 'errou'; } this.k++; if (this.k < this.ordem.length) return 'boa'; this.fase = 'certo'; return 'certo'; }
}

// ------------------------------------------------------------------ o que a pessoa guarda
export const subsoloNovo = () => ({ fundo: 0, fichas: 0, andares: 0 });
export function subsoloValido(x) { const n = (v, m) => limitar(floor(+v) || 0, 0, m); return x && typeof x === 'object' ? { fundo: n(x.fundo, ANDAR_MAX), fichas: n(x.fichas, 99999), andares: n(x.andares, 1e6) } : subsoloNovo(); }
/** Andares onde da para comecar: o primeiro e o seguinte a cada chefe vencido. */
export const paradas = (fundo) => { const l = [1]; for (let n = CADA_CHEFE; n <= fundo && n < ANDAR_MAX; n += CADA_CHEFE) l.push(n + 1); return l; };
/** Premio por terminar um andar. `xp` e a parte de um nivel inteiro da pessoa. */
export function premioDoAndar(p, segundos = 1e9, nivel = 50) { const n = p.nivel, justo = limitar(1 - max(0, nivel - n - 4) * 0.09, 0.12, 1), rapido = p.cisma === 'pressa' && segundos <= CISMAS.pressa.tempo; return { xp: (p.chefe ? 0.3 : 0.16) * justo, ouro: round((30 + n * 13) * (p.chefe ? 2 : 1)), fichas: (1 + floor(p.andar / 3) + (p.chefe ? 3 : 0) + (p.cisma === 'fiscal' ? 1 : 0)) * (rapido ? 2 : 1), rapido }; }
/** Balcao do Seu Valdemar. */
export const BALCAO = [
  { id: 'essencia', nome: '6 Essências Mágicas', icone: 'Sparkles', custo: 4, material: ['essencia', 6] },
  { id: 'cristal', nome: '4 Cristais', icone: 'Gem', custo: 5, material: ['cristal', 4] },
  { id: 'raro', nome: 'Pacote perdido raro', icone: 'Package', custo: 9, raridade: 2 },
  { id: 'epico', nome: 'Pacote perdido épico', icone: 'PackageOpen', custo: 22, raridade: 3 },
  { id: 'lenda', nome: 'Pacote que ninguém veio buscar', icone: 'Gift', custo: 60, raridade: 4 },
];
/** Lanche da maquina: [nome, o que faz]. Um por andar, pago em ouro. */
export const LANCHES = [
  { id: 'coxinha', nome: 'Coxinha de ontem', dica: 'Recupera 60% da vida', cura: 0.6 }, { id: 'pastel', nome: 'Pastel de vento', dica: '+18% de velocidade', bonus: { velocidade: 18 }, dura: 150 }, { id: 'cafe', nome: 'Café requentado', dica: '+15% de dano', bonus: { dano: 15 }, dura: 150 }, { id: 'bolo', nome: 'Bolo de sexta-feira', dica: '+20% de defesa', bonus: { defesa: 20 }, dura: 150 },
];
export const precoDoLanche = (p) => round(12 + p.nivel * 4);
export const lancheDe = (p, i) => LANCHES[(mistura(p.semente, p.andar * 31 + i) >>> 8) % LANCHES.length];

// ------------------------------------------------------------------ estado da sala, em quem manda
export const faltamFusiveis = (p, estados) => p.salas.filter((s) => s.fusivel && estados[s.i] !== 2).length;
/** Confere o que veio da rede: [semente, andar, estados, segundos para descer]. */
export function estadoValido(d) { if (!Array.isArray(d) || !Number.isInteger(d[0]) || !Number.isInteger(d[1]) || d[1] < 1 || d[1] > ANDAR_MAX || typeof d[2] !== 'string' || !/^[012]{4,12}$/.test(d[2])) return null; return { semente: d[0] >>> 0, andar: d[1], salas: [...d[2]].map(Number), prazo: limitar(+d[3] || 0, 0, 60) }; }
const DESCE = 6, VAZIO = 25;
/** Um andar por sala de jogo: quem entra depois cai no mesmo lugar, e o elevador leva todo mundo que esta la embaixo. */
export class Subsolo {
  constructor(sim) { this.sim = sim; this.v = null; }
  gente() { return [...this.sim.jogadores.values()].filter((j) => noPorao(j.x)); }
  _abrir(andar, semente = floor(this.sim.rng() * 4294967295)) { const p = gerar(semente, andar); this.v = { p, salas: p.salas.map(() => 0), prazo: 0, sozinho: 0, nova: this.sim.t }; this._limpar(); }
  _limpar() { const s = this.sim; for (const [k, l] of s.lutas) if (l.porao) s.lutas.delete(k); for (const e of [...s.inimigos.values()]) if (/^porao:/.test(e.luta || '')) s.inimigos.delete(e.id); }
  luta(i) { return this.v?.p.salas[i]?.luta || null; }
  /** Pedido de um jogador: ['entra', andar], ['sala', i], ['feito', i] ou ['desce']. */
  pedir(quem, d) {
    const j = this.sim.jogadores.get(quem); if (!j || !Array.isArray(d)) return false; const v = this.v, i = d[1] | 0;
    if (d[0] === 'entra') { if (!v || (!this.gente().length && this.sim.t - v.nova > 8)) this._abrir(limitar(i, 1, ANDAR_MAX)); this.v.sozinho = 0; return true; }
    if (!v || !noPorao(j.x)) return false; const s = v.p.salas[i], perto = (q, m) => hypot(q.x - j.x, q.z - j.z) < m;
    if (d[0] === 'sala') { if (!s?.luta || v.salas[i] || !perto(s, 18) || !this.sim.convocar(quem, 'porao', i)) return false; this.sim.lutas.get(`porao:${i}`).porao = true; v.salas[i] = 1; return true; }
    if (d[0] === 'feito') { if (!s || v.salas[i] || !(s.tipo === 'memoria' || s.tipo === 'espinhos') || !perto(s, 16)) return false; v.salas[i] = 2; return true; }
    if (d[0] === 'desce') { if (v.prazo || v.p.andar >= ANDAR_MAX || faltamFusiveis(v.p, v.salas) || !perto(v.p.salas[v.p.fim].cabine, 7)) return false; v.prazo = this.sim.t + DESCE; return true; } return false;
  }
  /** Fim de uma briga: vencida abre as portas de vez, abandonada volta ao comeco. */
  acabou(k, venceu) { const m = /^porao:(\d+)$/.exec(k); if (m && this.v && this.v.salas[m[1]] === 1) this.v.salas[m[1]] = venceu ? 2 : 0; }
  passo(dt) { const v = this.v; if (!v) return; v.sozinho = this.gente().length ? 0 : v.sozinho + dt; if (v.sozinho > VAZIO) { this._limpar(); this.v = null; return; } if (v.prazo && this.sim.t >= v.prazo) this._abrir(v.p.andar + 1); }
  foto() { const v = this.v; return v ? [v.p.semente, v.p.andar, v.salas.join(''), v.prazo ? max(1, ceil(v.prazo - this.sim.t)) : 0] : 0; }
  /** Novo dono da sala: segue do ponto em que o outro parou. Briga pela metade recomeca. */
  retomar(d) { const e = estadoValido(d); if (!e || this.v) return; const p = gerar(e.semente, e.andar); if (p.salas.length !== e.salas.length) return; this.v = { p, salas: e.salas.map((x) => (x === 1 ? 0 : x)), prazo: e.prazo ? this.sim.t + e.prazo : 0, sozinho: 0, nova: this.sim.t }; }
}
