// Obras da vila: o que da para construir, quanto custa, como a turma doa junto e o que cada nivel faz. Puro, sem tela.
// O ataque mora em cerco.js, o desenho em cenaVila.js e o painel em telaVila.js.
import { MATERIAIS } from './dados.js';
import { limitar } from './regras.js';

/** `niveis`: um custo por nivel. `faz`: o que cada nivel traz, do jeito que aparece no painel. `pede`: outra obra que precisa vir antes. */
export const OBRAS = {
  centro: {
    nome: 'Praça da vila', icone: 'Landmark', dito: 'O coração de tudo. Quanto maior a praça, mais as outras obras podem crescer.',
    niveis: [{ ouro: 80, madeira: 6, pedra: 4 }, { ouro: 300, madeira: 14, pedra: 12 }, { ouro: 900, pedra: 28, minerio: 8 }, { ouro: 2400, pedra: 44, minerio: 14, cristal: 5 }, { ouro: 6000, pedra: 70, cristal: 14, essencia: 8 }],
    faz: ['Calçada redonda, canteiros e telhado novo no poço', 'Lampiões, bancos e bandeirinhas de festa', 'O poço vira uma fonte de três andares', 'Estátuas dos seis guris em volta da fonte', 'A Chama da Vila acende e se vê de longe'],
  },
  muralha: {
    nome: 'Muralha e portões', icone: 'BrickWall', dito: 'Cerca a vila inteira. Sem ela, quem ataca entra andando.',
    niveis: [{ ouro: 60, madeira: 12 }, { ouro: 250, madeira: 28 }, { ouro: 800, pedra: 36, madeira: 10 }, { ouro: 2200, pedra: 60, minerio: 16 }, { ouro: 5500, pedra: 90, minerio: 30, cristal: 8 }],
    faz: ['Paliçada de toras com quatro portões', 'Paliçada alta, com travas e passarela', 'Muro de pedra com ameias', 'Muro grosso, com contrafortes e estandartes', 'Fortaleza de verdade, com tochas e portões de ferro'],
  },
  torres: {
    nome: 'Torres de vigia', icone: 'TowerControl', dito: 'Atiram sozinhas em quem chega perto do portão.', pede: 'muralha',
    niveis: [{ ouro: 120, madeira: 14, pedra: 4 }, { ouro: 400, madeira: 24, pedra: 10 }, { ouro: 1200, pedra: 34, minerio: 10 }, { ouro: 3000, pedra: 50, minerio: 20 }, { ouro: 7000, pedra: 60, cristal: 20, essencia: 6 }],
    faz: ['Plataformas com bestas que miram sozinhas', 'Torres cobertas, com virotes mais fortes', 'Torres de pedra com virotes de fogo', 'Balistas no alto', 'Cristais que soltam raio e pulam de um inimigo para outro'],
  },
  quartel: {
    nome: 'Quartel da guarda', icone: 'Shield', dito: 'Gente da vila que luta do seu lado quando tocam a corneta.',
    niveis: [{ ouro: 180, madeira: 14, pedra: 6 }, { ouro: 600, madeira: 20, pedra: 16 }, { ouro: 1700, pedra: 34, minerio: 14 }, { ouro: 4200, pedra: 48, minerio: 24, cristal: 6 }],
    faz: ['1 guarda', '2 guardas', '3 guardas', '4 guardas, os melhores do reino'],
  },
  armadilhas: {
    nome: 'Estacas e armadilhas', icone: 'Tent', dito: 'Na frente de cada portão. Quem ataca chega devagar e já machucado.', pede: 'muralha',
    niveis: [{ ouro: 90, madeira: 16 }, { ouro: 500, madeira: 24, minerio: 6 }, { ouro: 1800, minerio: 18, cristal: 5 }],
    faz: ['Estacas de madeira', 'Estacas com ponta de ferro', 'Espinhos de cristal'],
  },
  oficina: {
    nome: 'Oficina do Bira', icone: 'Hammer', dito: 'A vila se conserta sozinha, e ampliar a sua casa sai mais barato.',
    niveis: [{ ouro: 150, madeira: 12, pedra: 4 }, { ouro: 550, madeira: 20, pedra: 12, minerio: 6 }, { ouro: 1900, madeira: 30, pedra: 24, minerio: 14 }],
    faz: ['Portões se consertam devagar e casa 8% mais barata', 'Conserto mais rápido e casa 16% mais barata', 'Conserto rápido até no meio do ataque e casa 25% mais barata'],
  },
  horta: {
    nome: 'Horta e moinho', icone: 'Sprout', dito: 'Planta, espera e colhe. Dá ervas, madeira e pedra para a próxima obra.',
    niveis: [{ ouro: 70, madeira: 8 }, { ouro: 350, madeira: 18, pedra: 8 }, { ouro: 1300, madeira: 26, pedra: 20, minerio: 6 }],
    faz: ['Uma colheita a cada 12 minutos', 'O dobro por colheita', 'O moinho gira: o triplo por colheita'],
  },
};
export const LISTA_OBRAS = Object.keys(OBRAS), NIVEL_MAX_VILA = OBRAS.centro.niveis.length;
export const TITULOS_VILA = ['Vilarejo', 'Aldeia', 'Vila', 'Vila Grande', 'Cidadela', 'Fortaleza dos Guris'];
export const novaVila = () => ({ n: {}, prog: {}, vitorias: 0, recorde: 0, colheu: 0, regou: 0, sossego: false });
const MATS = ['ouro', ...Object.keys(MATERIAIS)], inteiro = (v, teto) => (Number.isFinite(+v) ? limitar(Math.floor(+v), 0, teto) : 0);

/** So o que o jogo conhece passa: serve para o que foi salvo, importado e recebido de outro jogador. */
export const niveisValidos = (x) => Object.fromEntries(LISTA_OBRAS.map((k) => [k, x && typeof x === 'object' && Object.hasOwn(x, k) ? inteiro(x[k], OBRAS[k].niveis.length) : 0]));
export function vilaValida(x) {
  const v = novaVila(); if (!x || typeof x !== 'object') return { ...v, n: niveisValidos(null) };
  v.n = niveisValidos(x.n); for (const k of LISTA_OBRAS) { const c = custoDe(v, k), p = x.prog && typeof x.prog === 'object' && Object.hasOwn(x.prog, k) ? x.prog[k] : null; if (!c || !p || typeof p !== 'object') continue; const q = {}; for (const [m, n] of Object.entries(c)) if (Object.hasOwn(p, m) && inteiro(p[m], n)) q[m] = inteiro(p[m], n); if (Object.keys(q).length) v.prog[k] = q; }
  v.vitorias = inteiro(x.vitorias, 1e6); v.recorde = inteiro(x.recorde, 50); v.colheu = inteiro(x.colheu, 1e14); v.regou = inteiro(x.regou, 1e14); v.sossego = x.sossego === true; return v;
}
export const nivelDa = (v, obra) => v?.n?.[obra] || 0;
/** Custo do proximo nivel, ou null quando a obra ja esta completa. */
export const custoDe = (v, obra) => OBRAS[obra].niveis[nivelDa(v, obra)] || null;
/** O que ainda falta entregar para o proximo nivel. */
export function faltaPara(v, obra) { const c = custoDe(v, obra); return c ? Object.fromEntries(Object.entries(c).map(([k, n]) => [k, n - (v.prog[obra]?.[k] || 0)]).filter(([, n]) => n > 0)) : {}; }
/** Por que a obra ainda nao pode comecar (ou '' quando pode). */
export function trava(v, obra) {
  const o = OBRAS[obra], n = nivelDa(v, obra); if (!o.niveis[n]) return 'Obra completa';
  if (obra !== 'centro' && n >= nivelDa(v, 'centro') + 1) return `Precisa da praça no nível ${n}`;
  if (o.pede && nivelDa(v, o.pede) < 1) return `Precisa de ${OBRAS[o.pede].nome.toLowerCase()}`; return '';
}
/**
 * Entrega coisas para uma obra. Recebe `tem` (ouro e materiais oferecidos) e devolve { usou, subiu }.
 * So aceita o que ainda falta. Quando completa, sobe um nivel e comeca o proximo do zero.
 */
export function doar(v, obra, tem) {
  const usou = {}; if (!Object.hasOwn(OBRAS, obra) || trava(v, obra)) return { usou, subiu: 0 };
  for (const [k, n] of Object.entries(faltaPara(v, obra))) { const q = Math.min(n, Object.hasOwn(tem || {}, k) ? inteiro(tem[k], 1e7) : 0); if (q > 0) usou[k] = q; }
  const p = (v.prog[obra] ||= {}); for (const [k, n] of Object.entries(usou)) p[k] = (p[k] || 0) + n;
  if (Object.keys(faltaPara(v, obra)).length) { if (!Object.keys(p).length) delete v.prog[obra]; return { usou, subiu: 0 }; }
  delete v.prog[obra]; v.n[obra] = nivelDa(v, obra) + 1; return { usou, subiu: v.n[obra] };
}
/** Quanto do proximo nivel ja foi entregue, de 0 a 1: cada material pesa igual. */
export function andamentoDa(v, obra) { const c = custoDe(v, obra); if (!c) return 1; const l = Object.entries(c); return l.reduce((t, [k, n]) => t + Math.min(1, (v.prog[obra]?.[k] || 0) / n), 0) / l.length; }
/** O que a pessoa pode doar agora com o que tem na mochila. */
export function possoDoar(heroi, obra) { const f = trava(heroi.vila, obra) ? {} : faltaPara(heroi.vila, obra); return Object.fromEntries(Object.entries(f).map(([k, n]) => [k, Math.min(n, k === 'ouro' ? heroi.ouro : heroi.materiais[k] || 0)]).filter(([, n]) => n > 0)); }
/** Tira do heroi e poe na obra. */
export function doarDoHeroi(heroi, obra) { const r = doar(heroi.vila, obra, possoDoar(heroi, obra)); for (const [k, n] of Object.entries(r.usou)) if (k === 'ouro') heroi.ouro -= n; else heroi.materiais[k] -= n; return r; }
/** Doacao que chegou de outra pessoa da sala: vale para a sua vila tambem, na mesma obra. So passa o que a obra pede. */
export function doacaoDaRede(v, d) { if (!d || typeof d !== 'object' || typeof d.o !== 'string' || !Object.hasOwn(OBRAS, d.o) || !d.u || typeof d.u !== 'object') return null; const tem = {}; for (const k of MATS) if (Object.hasOwn(d.u, k)) tem[k] = d.u[k]; const r = doar(v, d.o, tem); return Object.keys(r.usou).length ? { obra: d.o, ...r } : null; }
/** Junta duas vilas sem perder nada: em cada obra vale o nivel mais alto e, no mesmo nivel, a maior entrega de cada material. */
export function juntarVila(a, b) {
  const x = vilaValida(a), y = vilaValida(b), v = { ...x, n: {}, prog: {}, vitorias: Math.max(x.vitorias, y.vitorias), recorde: Math.max(x.recorde, y.recorde) };
  for (const k of LISTA_OBRAS) { const p = x.n[k], q = y.n[k], m = {}; v.n[k] = Math.max(p, q); for (const u of [p >= q && x.prog[k], q >= p && y.prog[k]]) if (u) for (const [i, n] of Object.entries(u)) m[i] = Math.max(m[i] || 0, n); if (Object.keys(m).length) v.prog[k] = m; } return v;
}
export const vilaCompleta = (v) => LISTA_OBRAS.every((k) => nivelDa(v, k) >= OBRAS[k].niveis.length);
/** A vila que todo mundo da sala enxerga: o melhor nivel de cada obra entre quem esta junto. */
export function vilaDaSala(lista) { const n = niveisValidos(null); for (const l of lista) if (l) for (const k of LISTA_OBRAS) n[k] = Math.max(n[k], l[k] || 0); return n; }

// ------------------------------------------------------------------ o que cada obra faz
/** Vida do portao e da praca, contada em golpes de um goblin do nivel do ataque. */
export const VIDA_PORTAO = [0, 110, 170, 250, 350, 480], VIDA_PRACA = [150, 190, 230, 280, 330, 400];
/** Fracao da vida de um goblin que cada tiro de torre tira, e de quanto em quanto tempo ela atira. */
export const TORRE = { alcance: 24, cada: 2.3, dano: [0, 0.12, 0.14, 0.16, 0.19, 0.2], pula: [0, 0, 0, 0, 0, 2] };
export const GUARDA_VILA = { vida: 15, dano: 0.2, cada: 1.35, alcance: 7, volta: 18, vel: 5.4 };
export const ESTACAS = { fundo: 6.5, lado: 5, lento: [1, 0.72, 0.62, 0.52], dps: [0, 0.03, 0.05, 0.075] };
/** Quanto da vida volta por segundo: [fora do ataque, durante o ataque]. */
export const CONSERTO = { mao: 0.16, descanso: [0.004, 0.009, 0.016, 0.03], briga: [0, 0, 0.0012, 0.003] };
export const descontoDaOficina = (n) => [0, 8, 16, 25][n] || 0;
/** Agua da fonte: efeito que a pessoa ganha ao beber. Nao entra no duelo, como todo efeito de pocao. */
export const aguaDa = (n) => (n > 0 ? { nome: 'Água da vila', bonus: { xp: 3 * n, regen: 0.3 * n }, dura: 240 + 60 * n, cor: '#8fd0ff', icone: 'Droplets' } : null);
/** Horta: colheita para cada pessoa, no relogio do aparelho dela. */
export const ESPERA_HORTA = 12 * 60e3;
export const hortaPronta = (v, agora) => nivelDa(v, 'horta') > 0 && agora - v.colheu >= ESPERA_HORTA;
export function colherHorta(v, agora, rng = Math.random) {
  if (!hortaPronta(v, agora)) return null; v.colheu = agora; const n = nivelDa(v, 'horta'), r = {}, por = (k, q) => { r[k] = (r[k] || 0) + q; };
  por('madeira', 2 * n); por('pedra', 2 * n); for (let i = 0; i < 2 * n; i++) por(['erva_vida', 'erva_mana', 'erva_vento', 'cogumelo', 'trevo', 'mel'][Math.floor(rng() * 6)], 1); if (n > 1) por('minerio', n - 1); return r;
}
/** Conserto a mao: o que gasta e se a pessoa tem. */
export const CUSTO_CONSERTO = { madeira: 1, pedra: 1 };
/** Um dos dois ja serve: quem tem madeira usa madeira. */
export const pagaConserto = (h, nivelMuro) => { const k = (nivelMuro >= 3 ? ['pedra', 'madeira'] : ['madeira', 'pedra']).find((m) => (h.materiais[m] || 0) > 0); return k || null; };
