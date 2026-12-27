// Cartaz da semana: um chefe diferente por semana na Roda da Berenice, para a sala toda. Sem tela: quem vem, em que nivel, quanto paga e o que cada pessoa ja venceu.
import { INIMIGOS } from './dados.js';
import { temporada, fimDaTemporada } from './pontos.js';
const { floor, max, min, round, hypot } = Math, limitar = (v, a, b) => max(a, min(b, v)), inteiro = (v, t) => limitar(floor(+v) || 0, 0, t);

export const RODA = { x: 44, z: 96, raio: 15 }, GONGO = { x: 44, z: 78.6 }, DESCANSO = 240, NIVEL_SEMANA = 5;
/** Ordem dos cartazes: dois parecidos nunca vem seguidos. `dica` ensina a escapar do golpe principal, `frase` e o que a Berenice anuncia. */
export const CARTAZES = {
  sem_galo: { frase: 'Ele canta às quatro. Todo dia. De propósito.', dica: 'Quando as linhas acenderem no chão, fique entre elas.' },
  sem_gelatina: { frase: 'Sobrou do almoço. Agora quer sobremesa.', dica: 'As ondas saem do meio: espere a primeira passar e corra para perto dela.' },
  sem_lobo: { frase: 'Não teve café. Ninguém fala com ele antes do café.', dica: 'Ele corre em linha reta. Um passo para o lado basta.' },
  sem_bau: { frase: 'O vizinho emprestou. O vizinho quer de volta. O baú, não.', dica: 'Ele pula em quem está mais longe. Fique de olho na sombra.' },
  sem_vento: { frase: 'Ela só passou para abrir a janela.', dica: 'Primeiro fuja do meio, depois volte para ele.' },
  sem_caranguejo: { frase: 'Anda para trás e chega antes de você.', dica: 'Chove pedra: não pare de andar.' },
  sem_aranha: { frase: 'Ela tricotou um cachecol para você. Pega.', dica: 'As teias nascem onde você está. Saia do lugar.' },
  sem_goblin: { frase: 'Pequeno por dentro. Enorme por fora.', dica: 'Quando ele levantar o pé, corra para longe.' },
  sem_salamandra: { frase: 'Caiu do teto. Trouxe o teto.', dica: 'Fique atrás dela quando ela encher a bochecha.' },
  sem_morsa: { frase: 'Abriu a porta? Fecha a porta!', dica: 'O sopro congela. Dê a volta e bata nas costas.' },
};
export const ORDEM_CARTAZ = Object.keys(CARTAZES), N = ORDEM_CARTAZ.length;
export const cartazDa = (semana) => ORDEM_CARTAZ[((floor(semana) % N) + N) % N];
export const semanaAgora = (t = Date.now()) => temporada(t), fimDaSemana = (t = Date.now()) => fimDaTemporada(temporada(t));
/** Nivel da luta: a media de quem esta na roda, puxada um pouco para o mais forte. Nunca passa do mais forte. */
export function nivelDaSemana(niveis) { const l = niveis.filter((n) => n > 0); if (!l.length) return NIVEL_SEMANA; const m = l.reduce((a, b) => a + b, 0) / l.length, topo = max(...l); return limitar(round(m * 0.7 + topo * 0.3), NIVEL_SEMANA, min(50, topo)) || NIVEL_SEMANA; }
/** A briga, no formato das brigas de missao. */
export const lutaDaSemana = (semana, nivel) => ({ x: RODA.x, z: RODA.z, raio: RODA.raio, nivel, ondas: [[cartazDa(semana)]], semanal: true });
export const naRoda = (p, folga = 0) => hypot(p.x - RODA.x, p.z - RODA.z) < RODA.raio + folga;

// ------------------------------------------------------------------ o que e de cada pessoa
export const arenaNova = () => ({ s: 0, n: 0, v: {} });
/** So a primeira vitoria da semana paga o premio grande. Devolve o premio, ou null se a semana ja foi paga. */
export function venceuSemana(h, tipo, semana) {
  const a = h.arena; if (!Object.hasOwn(CARTAZES, tipo)) return null; const primeira = a.s !== semana; a.v[tipo] = min(9999, (a.v[tipo] || 0) + 1); a.s = semana; a.n = primeira ? 1 : a.n + 1;
  return primeira ? { ouro: 180 + h.nivel * 45, xpDe: 0.3, grau: h.nivel >= 35 ? 4 : h.nivel >= 16 ? 3 : 2, raridade: 3, pontos: 60 } : null;
}
export const jaVenceu = (h, semana) => h.arena?.s === semana;
export const cartazesVencidos = (h) => ORDEM_CARTAZ.filter((k) => h.arena?.v?.[k]).length;
export function arenaValida(x) { const a = arenaNova(); if (!x || typeof x !== 'object') return a; a.s = inteiro(x.s, 1e6); a.n = inteiro(x.n, 9999); for (const k of ORDEM_CARTAZ) { const n = inteiro(x.v?.[k], 9999); if (n) a.v[k] = n; } return a; }
for (const k of ORDEM_CARTAZ) if (!INIMIGOS[k]?.semanal) throw new Error(`cartaz sem bicho: ${k}`);
