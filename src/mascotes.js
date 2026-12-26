// Mascotes: os seis bichos encantados, onde moram, do que gostam, como ajudam e quanto a amizade vale. So regras, sem tela.
const { floor, max, min } = Math, inteiro = (v, a, b) => max(a, min(b, floor(Number.isFinite(+v) ? +v : a)));
/** nivel: quando ele deixa chegar perto. arisco: quanto mais alto, menos tempo ele passa comendo distraido. ritmo: segundos de cada respiro no carinho. golpe.cada: segundos entre uma ajuda e outra; mult: vezes o dano de quem e dono.
 *  bonus: o que a companhia da o tempo todo (soma com os itens). tam: [filhote, crescido]. flutua: altura de quem voa. montaria: vira bicho de sela quando cresce. */
export const MASCOTES = [
  { id: 'tatu', arisco: 1, nome: 'Tatu-Estrela', rig: 'tatu', nivel: 4, x: 48, z: 60, gosta: ['cogumelo', 2], ritmo: [1.7, 1.7, 1.5, 1.4], cor: '#ffe08a', tam: [0.92, 1.3], vel: 6.4, som: 'capivara', cores: { pelo: '#8a6a9c', pelo2: '#f0c9a8', escuro: '#5a4270', olho: '#1b1613', brilho: '#ffe88a' },
    bonus: { defesa: 5 }, bom: 'Defesa +5%', golpe: { nome: 'Boliche', cada: 6.5, alcance: 9, mult: 0.9, efeito: { atordoa: 0.7 }, elem: 'pancada', desc: 'Vira bola e atropela quem estiver na frente' }, dito: 'Comeu uma estrela cadente achando que era vaga-lume. Não se arrepende.' },
  { id: 'boto', arisco: 1.08, nome: 'Boto Voador', rig: 'boto', nivel: 9, x: 120, z: 58, gosta: ['erva_mana', 3], ritmo: [1.6, 1.3, 1.6, 1.3, 1.1], cor: '#ff9ad0', tam: [0.95, 1.3], vel: 7, flutua: 1.05, som: 'boto', cores: { pelo: '#f08ab8', pelo2: '#ffe0ec', escuro: '#7a3a5a', olho: '#1b1613', brilho: '#ffd0ec', sela: '#f0d9a0', manta: '#a83a44', boca: '#ff6a9a' },
    bonus: { regen: 0.4 }, bom: 'Cura 0,4% da vida por segundo', golpe: { nome: 'Serenata', cada: 11, alcance: 10, cura: 0.09, desc: 'Canta e cura você e os amigos perto quando alguém se machuca' }, dito: 'Tirou o corpo da água para não estragar o chapéu.' },
  { id: 'arara', arisco: 1.16, nome: 'Arara-de-Brasa', rig: 'arara', nivel: 14, x: 214, z: 20, gosta: ['erva_fogo', 2], ritmo: [1.2, 1.2, 0.95, 1.2, 0.95], cor: '#ff8a3c', tam: [1.05, 1.45], vel: 9, flutua: 1.75, som: 'arara', cores: { pelo: '#e0402c', pelo2: '#ffb03c', escuro: '#2a5ac0', osso: '#3a3236', branco: '#fbf2e6', brilho: '#ffb84a' },
    bonus: { ouro: 12 }, bom: 'Ouro +12%', golpe: { nome: 'Rasante', cada: 5, alcance: 12, mult: 1.15, efeito: { queima: 3 }, elem: 'fogo', desc: 'Mergulha pegando fogo em cima do inimigo' }, dito: 'Repete tudo o que você fala, mas em chamas.' },
  { id: 'raposa', arisco: 1.24, nome: 'Raposa-Aurora', rig: 'raposa', nivel: 19, x: -20, z: -202, gosta: ['erva_gelida', 3], ritmo: [1.4, 1, 1.4, 1, 0.9, 1.2], cor: '#8ff0d8', tam: [0.95, 1.3], vel: 8, som: 'raposa', cores: { pelo: '#eef6fb', pelo2: '#c4dcf0', escuro: '#5a6a8a', olho: '#1b3a5a', brilho: '#8ff0d0', gelo2: '#a98af0' },
    bonus: { regenMana: 25 }, bom: 'Mana volta 25% mais rápido', golpe: { nome: 'Cauda de Aurora', cada: 8, alcance: 7, mult: 0.75, raio: 4.6, efeito: { gelo: 2.5 }, elem: 'gelo', desc: 'Gira as três caudas e deixa todo mundo em volta lento' }, dito: 'Tem três caudas porque não conseguiu escolher uma cor só.' },
  { id: 'onca', arisco: 1.3, nome: 'Onça-Lua', rig: 'onca', nivel: 24, x: -18, z: 246, gosta: ['presa', 6], ritmo: [1.2, 0.9, 0.9, 1.2, 0.8, 0.8], cor: '#cfc4ff', tam: [0.62, 0.98], vel: 9, som: 'onca', rodeio: 0.85, montaria: 'onca', cores: { pelo: '#2c2a4c', pelo2: '#6a66a0', escuro: '#15131f', olho: '#d9f06a', osso: '#f6efdf', boca: '#c86a8a', brilho: '#d8d0ff' },
    bonus: { critico: 5 }, bom: 'Crítico +5', golpe: { nome: 'Bote', cada: 5.5, alcance: 11, mult: 1.9, efeito: { sangra: 3 }, elem: 'perfura', desc: 'Salta em cima do alvo com tudo' }, dito: 'As pintas são o céu da noite em que ela nasceu. Pode conferir.' },
  { id: 'mula', arisco: 1.36, nome: 'Mula-sem-Cabeça', rig: 'mula', nivel: 28, x: 252, z: 228, gosta: ['trevo', 5], ritmo: [1, 0.85, 1, 0.75, 0.85, 0.75, 1], cor: '#ff7a2c', tam: [0.6, 1], vel: 9.5, som: 'relincho', rodeio: 1.15, montaria: 'mula', cores: { pelo: '#4a3440', pelo2: '#6a4a56', escuro: '#1f1820', brilho: '#ffd45a', fogo: '#ff6a24', ouro: '#e8b84a' },
    bonus: { velocidade: 6 }, bom: 'Velocidade +6%', golpe: { nome: 'Coice de Fogo', cada: 7, alcance: 8, mult: 1.5, raio: 3.6, efeito: { queima: 4 }, elem: 'fogo', desc: 'Dá um coice que espalha labaredas' }, dito: 'Ninguém sabe do que ela tem medo. Ninguém nunca perguntou na frente dela.' },
];
export const mascote = (id) => MASCOTES.find((m) => m.id === id);
/** Pontos de amizade para cada coracao. Vem de lutar junto, carinho e comida. */
export const AMIZADE = [0, 20, 50, 95, 155, 235, 340, 470, 630, 820], CRESCE = 5, CARINHO = { pontos: 4, espera: 90 }, COMIDA = { pontos: 12, espera: 60 };
export const amizadeDe = (p) => { let n = 1; while (n < AMIZADE.length && p >= AMIZADE[n]) n++; return n; };
export const temMascote = (h, id) => !!h.mascotes && Object.hasOwn(h.mascotes.tem, id);
export const mascoteEmUso = (h) => (h.mascotes?.usa && temMascote(h, h.mascotes.usa) ? mascote(h.mascotes.usa) : null);
export const nivelDoMascote = (h, id) => (temMascote(h, id) ? amizadeDe(h.mascotes.tem[id].p) : 0);
export const nomeDoMascote = (h, id) => h.mascotes?.tem[id]?.nome || mascote(id).nome;
/** Tamanho de filhote ate crescer, no coracao CRESCE. */
export const tamanhoDe = (m, n) => m.tam[0] + (m.tam[1] - m.tam[0]) * min(1, (n - 1) / (CRESCE - 1));
/** Cada coracao a mais deixa o golpe 6% mais forte. */
export const forcaDe = (n) => 1 + 0.06 * (n - 1);
export const bonusDoMascote = (h) => mascoteEmUso(h)?.bonus || null;
/** Domou: entra na turma e ja vai junto. */
export function adotar(h, id) { if (!mascote(id) || temMascote(h, id)) return false; h.mascotes.tem[id] = { p: 0, nome: '' }; h.mascotes.usa = id; return true; }
/** Soma amizade. Devolve o novo coracao quando sobe, ou 0. */
export function somarAmizade(h, id, p) { const b = h.mascotes.tem[id]; if (!b) return 0; const antes = amizadeDe(b.p); b.p = min(AMIZADE[AMIZADE.length - 1], b.p + p); const n = amizadeDe(b.p); return n > antes ? n : 0; }
export const nomeLimpo = (t) => String(t ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
/** Do jogo salvo: so bichos que existem, amizade dentro do limite. */
export function mascotesValidos(l) { const tem = {}; if (l && typeof l === 'object' && l.tem && typeof l.tem === 'object') for (const m of MASCOTES) if (Object.hasOwn(l.tem, m.id) && l.tem[m.id] && typeof l.tem[m.id] === 'object') tem[m.id] = { p: inteiro(l.tem[m.id].p, 0, AMIZADE[AMIZADE.length - 1]), nome: nomeLimpo(l.tem[m.id].nome) }; return { usa: typeof l?.usa === 'string' && Object.hasOwn(tem, l.usa) ? l.usa : null, tem }; }
/** Como o mascote vai para os amigos: [bicho, coracoes, nome]. */
export const mascoteParaRede = (h) => { const m = mascoteEmUso(h); return m ? [m.id, nivelDoMascote(h, m.id), h.mascotes.tem[m.id].nome] : null; };
export function mascoteDaRede(v) { const m = Array.isArray(v) && typeof v[0] === 'string' ? mascote(v[0]) : null; return m ? { m, n: inteiro(v[1], 1, AMIZADE.length), nome: nomeLimpo(v[2]) || m.nome } : null; }

// ------------------------------------------------------------------ chegar perto
/** O bicho come, desconfia e olha, sempre nessa ordem. So quem anda enquanto ele olha leva susto; depois do susto ele pula para tras e continua olhando. */
export const VIGIA = { come: [1, 1.9], desconfia: 0.55, olha: [1.1, 1.9], tolera: 0.28, ve: 17, sustos: 3, parado: 0.7, salto: 5 };
export class Vigia {
  constructor(arisco = 1, rng = Math.random) { this.arisco = arisco; this.rng = rng; this.fase = 'come'; this.t = 1; this.sustos = 0; this.mexeu = 0; }
  _dur(p) { return Array.isArray(p) ? p[0] + (p[1] - p[0]) * this.rng() : p; }
  /** Um passo do tempo. Devolve 'susto' ou 'foge' quando a pessoa errou, senao null. */
  passo(dt, dist, vel) {
    if (dist > VIGIA.ve) { this.fase = 'come'; this.t = max(this.t, 0.8); this.mexeu = 0; return null; }
    if (this.fase === 'olha') { this.mexeu = vel > VIGIA.parado ? this.mexeu + dt : max(min(0, this.mexeu), this.mexeu - dt); if (this.mexeu > VIGIA.tolera) { this.mexeu = -0.4; this.t = 1.1; return ++this.sustos >= VIGIA.sustos ? 'foge' : 'susto'; } }
    if ((this.t -= dt) <= 0) { this.fase = { come: 'desconfia', desconfia: 'olha', olha: 'come' }[this.fase]; this.t = this._dur(VIGIA[this.fase]) / (this.fase === 'come' ? this.arisco : 1); this.mexeu = 0; }
    return null;
  }
}
// ------------------------------------------------------------------ carinho: encostar a mao na hora em que ele respira
export const ACERTO = { otimo: 0.09, bom: 0.2, erros: 3 };
export class Carinho {
  constructor(ritmo) { this.ritmo = ritmo; this.i = 0; this.t = -0.7; this.erros = 0; this.boas = 0; this.otimas = 0; }
  get dur() { return this.ritmo[min(this.i, this.ritmo.length - 1)]; }
  /** 0 = acabou de comecar, 1 = a hora certa. */
  get k() { return this.t / this.dur; }
  get acabou() { return this.boas >= this.ritmo.length ? 'domou' : this.erros >= ACERTO.erros ? 'foi' : null; }
  _passa(ok) { if (ok) { this.boas++; this.i++; } else this.erros++; this.t = -0.35; }
  /** A pessoa encostou. 'otimo', 'bom', 'cedo' ou null (ainda no intervalo). */
  toque() { if (this.acabou || this.t < 0) return null; const e = Math.abs(this.t - this.dur); if (e <= ACERTO.bom) { const o = e <= ACERTO.otimo; if (o) this.otimas++; this._passa(true); return o ? 'otimo' : 'bom'; } this._passa(false); return 'cedo'; }
  passo(dt) { if (this.acabou) return null; this.t += dt; if (this.t > this.dur + ACERTO.bom) { this._passa(false); return 'tarde'; } return null; }
}
// ------------------------------------------------------------------ rodeio: oito segundos em cima do bicho bravo
/** x vai de -1 (cai para a esquerda) a 1 (cai para a direita). O tranco puxa, a pessoa pesa para o outro lado. */
export class Rodeio {
  constructor(forca = 0.6, dur = 8, rng = Math.random) { this.forca = forca; this.dur = dur; this.rng = rng; this.t = -1; this.x = 0; this.v = 0; this.lado = rng() < 0.5 ? -1 : 1; this.troca = 1; }
  get acabou() { return Math.abs(this.x) >= 1 ? 'caiu' : this.t >= this.dur ? 'ficou' : null; }
  /** peso: -1, 0 ou 1, para onde a pessoa joga o corpo. */
  passo(dt, peso) {
    if (this.acabou) return; this.t += dt; if (this.t < 0) return; if ((this.troca -= dt) <= 0) { this.lado = -this.lado; this.troca = 0.75 + this.rng() * 1.1; this.tranco = true; }
    const cansa = 1 + 0.35 * (this.t / this.dur); this.v += ((this.lado * this.forca * cansa + this.x * 0.7) * 1.9 + max(-1, min(1, peso)) * 3.1) * dt; this.v *= Math.exp(-dt * 2.1); this.x = max(-1, min(1, this.x + this.v * dt));
  }
}
// ------------------------------------------------------------------ mestre das redeas: quanto mais cavalga, melhor
export const REDEAS = [{ nome: 'Aprendiz', m: 0, bom: 'Cavalgue para subir' }, { nome: 'Peão', m: 1200, bom: 'Arrancada: role montado para disparar' }, { nome: 'Vaqueiro', m: 4000, bom: 'Montaria 6% mais rápida' }, { nome: 'Domador', m: 10000, bom: 'Não cai mais quando apanha' }, { nome: 'Mestre das Rédeas', m: 22000, bom: 'A arrancada atropela os inimigos' }];
export const redeasDe = (h) => { const m = h.montarias?.andou || 0; let n = 1; while (n < REDEAS.length && m >= REDEAS[n].m) n++; return n; };
export const ARRANCADA = { dura: 1.7, vel: 1.75, recarga: 7 };
