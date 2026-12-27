// Elementos nas armas: fogo, gelo, raio, veneno, sombra, luz, vento e terra, do nivel 1 ao 5, em qualquer arma. So numeros e regras, sem tela.
// A arma guarda [elemento, nivel] em `enc`. O que aparece na tela esta em brilhos.js e briga.js; o painel, em telaForja.js.
import { MATERIAIS } from './dados.js';

export const NIVEL_ENC = 5;
/** Nivel do guri que cada grau pede. */
export const PEDE = [5, 9, 15, 22, 30];
export const GRAUS = ['', 'Sonolento', 'Desperto', 'Atiçado', 'Furioso', 'Lendário'];
export const ENCANTOS = {
  fogo: { nome: 'Fogo', de: 'de Fogo', cor: '#ff7a2c', claro: '#ffd45a', escuro: '#b32a12', elem: 'fogo', mat: 'erva_fogo', raro: 'nucleo_fogo', icone: 'Flame', som: 'fogo', faz: 'Deixa quem apanha pegando fogo.', fim: 'O último golpe do combo abre uma roda de fogo.', morte: 'Quem cai explode em brasa.' },
  gelo: { nome: 'Gelo', de: 'de Gelo', cor: '#7fd8ff', claro: '#eefaff', escuro: '#2f7fc0', elem: 'gelo', mat: 'erva_gelida', raro: 'nucleo_gelo', icone: 'Snowflake', som: 'gelo', faz: 'Deixa lento. Vários golpes seguidos congelam.', fim: 'O último golpe do combo ergue cristais em volta.', morte: 'Quem cai vira estilhaço de gelo.' },
  raio: { nome: 'Raio', de: 'do Trovão', cor: '#a994ff', claro: '#f3efff', escuro: '#5a3fd0', elem: 'raio', mat: 'cristal', raro: 'nucleo_gelo', icone: 'Zap', som: 'raio', faz: 'A faísca salta para quem estiver perto.', fim: 'O último golpe do combo chama um raio do céu.', morte: 'Quem cai solta um choque em volta.' },
  veneno: { nome: 'Veneno', de: 'de Veneno', cor: '#7fd63c', claro: '#d8ff8a', escuro: '#3a7a1c', elem: 'veneno', mat: 'cogumelo', raro: 'seda', icone: 'Droplets', som: 'veneno', faz: 'Cada golpe junta mais veneno, até cinco camadas.', fim: 'O último golpe do combo solta uma nuvem tóxica.', morte: 'Quem cai passa o veneno adiante.' },
  sombra: { nome: 'Sombra', de: 'da Sombra', cor: '#a04cff', claro: '#e6c8ff', escuro: '#3a1470', elem: 'sombra', mat: 'po_sombra', raro: 'osso', icone: 'Ghost', som: 'sombra', faz: 'Rouba um pouco da vida. A cada sete golpes, uma ceifada a mais.', fim: 'O último golpe do combo puxa todo mundo para perto.', morte: 'Quem cai devolve vida e mana a você.' },
  luz: { nome: 'Luz', de: 'da Alvorada', cor: '#ffd23c', claro: '#fffbe0', escuro: '#d08a1c', elem: 'luz', mat: 'mel', raro: 'cristal', icone: 'Sun', som: 'cura', faz: 'Às vezes um clarão cega o inimigo e cura você.', fim: 'O último golpe do combo cura você e os amigos.', morte: 'Quem cai deixa um clarão que cura a turma.' },
  vento: { nome: 'Vento', de: 'do Vendaval', cor: '#6fe8c0', claro: '#effff9', escuro: '#2a9c84', elem: 'pancada', mat: 'erva_vento', raro: 'seda', icone: 'Wind', som: 'esquiva', faz: 'De vez em quando o golpe solta uma lâmina de vento que voa longe.', fim: 'O último golpe do combo solta três lâminas.', morte: 'Quem cai vira um pé de vento.' },
  terra: { nome: 'Terra', de: 'da Terra', cor: '#e0a04c', claro: '#ffe9b8', escuro: '#8a5a26', elem: 'pancada', mat: 'raiz_tita', raro: 'minerio', icone: 'Mountain', som: 'impacto', faz: 'Quebra a guarda do inimigo muito mais rápido e às vezes atordoa.', fim: 'O último golpe do combo faz o chão tremer.', morte: 'Quem cai ergue pedras que viram escudo para você.' },
};
export const ORDEM_ENC = Object.keys(ENCANTOS);
export const encDe = (item) => (item?.enc && Object.hasOwn(ENCANTOS, item.enc[0]) ? item.enc : null);
/** So passa elemento que existe e grau de 1 a 5. */
export function encValido(e) { if (!Array.isArray(e) || typeof e[0] !== 'string' || !Object.hasOwn(ENCANTOS, e[0])) return null; const n = Math.round(Number(e[1])); return n >= 1 && n <= NIVEL_ENC ? [e[0], n] : null; }
/** Grau que a pessoa consegue usar: arma forte demais para o nivel dela acorda so ate onde da. */
export const grauQueVale = (n, nivel) => { let g = 0; while (g < n && PEDE[g] <= nivel) g++; return g; };
export const nomeDoEnc = (e) => `${ENCANTOS[e[0]].nome} ${GRAUS[e[1]]}`;
/** O que o grau faz, em palavras, para o painel. */
export function resumo(el, n, jeito = 1) {
  const p = (v) => `${Math.round(Math.min(0.95, v * jeito) * 100)}%`, d = (v) => (Math.round(v * jeito * 10) / 10).toString().replace('.', ',');
  const l = { fogo: [`${p(0.3 + 0.08 * n)} de chance de deixar queimando`], gelo: [`${p(0.4 + 0.08 * n)} de chance de deixar lento`, `Congela a cada ${Math.ceil(9 - n * 0.5)} golpes`], raio: [`${p(0.18 + 0.035 * n)} de chance de saltar para mais ${1 + Math.ceil(n / 2)}`], veneno: ['O veneno acumula até 5 vezes'], sombra: [`Devolve ${d(1.2 + 0.7 * n)}% do dano em vida`, 'Ceifada extra a cada 7 golpes'], luz: [`${p(0.14 + 0.035 * n)} de chance de clarão`, `O clarão cura ${d(0.8 + 0.3 * n)}% da vida`], vento: ['Uma lâmina de vento a cada 5 golpes', 'Empurra a cada golpe'], terra: [`Quebra a guarda ${Math.round((0.35 + 0.13 * n) * 100)}% mais rápido`, `${p(0.12 + 0.025 * n)} de chance de atordoar`] }[el];
  return [`+${d(EXTRA[n] * PESO[el] * 100)}% de dano de ${ENCANTOS[el].nome.toLowerCase()}`, ...l];
}
/** Arma boa as vezes cai ja acordada: epica no grau 1, lendaria no 2, sempre dentro do que o nivel dela aguenta. */
export function acordada(item, rnd = Math.random) {
  if (item?.slot !== 'arma' || item.enc || item.raridade < 3 || rnd() > (item.raridade > 3 ? 0.7 : 0.35)) return item; const n = grauQueVale(item.raridade > 3 ? 2 : 1, item.nivel); if (n) item.enc = [ORDEM_ENC[Math.floor(rnd() * ORDEM_ENC.length)], n]; return item;
}
export const corDoEnc = (e) => (encValido(e) ? ENCANTOS[e[0]].cor : null);

// ------------------------------------------------------------------ na bigorna
const OURO = [120, 320, 800, 1900, 4200], ERVA = [3, 5, 8, 12, 16], ESSENCIA = [1, 3, 6, 10, 15], RARO = [0, 0, 2, 4, 7];
/** Preco do grau `n` do elemento. `f` e o desconto de quem tem jeito com ele. */
export function custoEncanto(el, n, f = 1) {
  const E = ENCANTOS[el], i = n - 1, c = { ouro: Math.round(OURO[i] * f), essencia: Math.max(1, Math.round(ESSENCIA[i] * f)), [E.mat]: Math.max(1, Math.round(ERVA[i] * f)) }; if (RARO[i]) c[E.raro] = (c[E.raro] || 0) + Math.max(1, Math.round(RARO[i] * f)); return c;
}
/** Trocar o elemento mantem o grau e custa a metade; mudar o encanto de arma custa so ouro. */
export const custoTroca = (el, n, f = 1) => Object.fromEntries(Object.entries(custoEncanto(el, n, f)).map(([k, v]) => [k, Math.max(1, Math.ceil(v * 0.5))]));
export const custoMudanca = (n) => ({ ouro: 60 * n * n });
export const materiaisValidos = () => ORDEM_ENC.every((k) => MATERIAIS[ENCANTOS[k].mat] && MATERIAIS[ENCANTOS[k].raro]);

// ------------------------------------------------------------------ na pancada
/** Parte do golpe que volta como dano do elemento. */
export const EXTRA = [0, 0.05, 0.075, 0.1, 0.13, 0.16];
const PESO = { fogo: 1, gelo: 1.05, raio: 0.8, veneno: 0.75, sombra: 1, luz: 1.1, vento: 0.85, terra: 1.05 };
export const extraDe = (el, n, jeito = 1) => EXTRA[n] * PESO[el] * jeito;
/** O que mais acontece quando a arma encantada acerta. `estado` mora no inimigo; `fim`: ultimo golpe do combo.
 *  Devolve { efeito, salta, cura, mana, ceifa, laminas, estouro, mostra }: quem chama aplica. */
export function aoAcertar(el, n, estado, { t = 0, rnd = Math.random, dano = 1, jeito = 1, forca = 1 } = {}) {
  if (estado.el !== el || t - (estado.t ?? -99) > 6) { estado.el = el; estado.k = 0; } estado.t = t; const r = { efeito: {} }, sorte = (p) => rnd() < Math.min(0.95, p * jeito * Math.min(1.3, forca));
  if (el === 'fogo') { if (sorte(0.3 + 0.08 * n)) { r.efeito.dps = dano * (0.07 + 0.017 * n) * jeito; r.efeito.cor = ENCANTOS.fogo.cor; r.mostra = 'queima'; } }
  else if (el === 'gelo') { if (sorte(0.4 + 0.08 * n)) r.efeito.lento = 1.6 + 0.2 * n; if (++estado.k >= 9 - n * 0.5) { estado.k = 0; r.efeito.atordoa = 0.9 + 0.08 * n; r.mostra = 'congela'; } }
  else if (el === 'raio') { if (sorte(0.18 + 0.035 * n)) { r.salta = 1 + Math.ceil(n / 2); r.saltaMult = 0.3 + 0.03 * n; r.mostra = 'salta'; } }
  else if (el === 'veneno') { estado.k = Math.min(5, estado.k + 1); r.efeito.dps = dano * (0.017 + 0.0062 * n) * estado.k * jeito; r.efeito.cor = ENCANTOS.veneno.cor; r.camadas = estado.k; if (estado.k === 5) r.mostra = 'cheio'; }
  else if (el === 'sombra') { r.rouba = (1.2 + 0.7 * n) * jeito; if (++estado.k >= 7) { estado.k = 0; r.ceifa = 0.3 + 0.07 * n; r.mostra = 'ceifa'; } }
  else if (el === 'luz') { if (t >= (estado.brilhou || 0) && sorte(0.14 + 0.035 * n)) { estado.brilhou = t + 1.4; r.efeito.atordoa = 0.5; r.cura = (0.8 + 0.3 * n) * jeito; r.mana = 1 + 0.4 * n; r.mostra = 'clarao'; } }
  else if (el === 'vento') { r.efeito.empurra = 0.4; if (++estado.k >= 5) { estado.k = 0; r.laminas = 1; } }
  else if (el === 'terra') { r.abalo = 1.35 + 0.13 * n; if (sorte(0.12 + 0.025 * n)) { r.efeito.atordoa = 0.45 + 0.05 * n; r.mostra = 'treme'; } }
  return r;
}
/** O estouro do ultimo golpe do combo, do grau 3 em diante. Fere em volta de quem bateu (ou do alvo, de longe). */
export function estouroDe(el, n, jeito = 1) {
  if (n < 3) return null; const k = n - 3, b = { el, raio: 2.7 + 0.35 * k, mult: (0.34 + 0.09 * k) * jeito, efeito: {} };
  if (el === 'fogo') b.efeito.queima = 0.3; if (el === 'gelo') { b.efeito.lento = 2; b.efeito.atordoa = 0.5; } if (el === 'raio') { b.salta = 2 + k; b.raio = 2; } if (el === 'veneno') { b.efeito.veneno = 0.35; b.mult *= 0.8; }
  if (el === 'sombra') { b.efeito.empurra = -2.4; b.cura = 1.5; } if (el === 'luz') { b.cura = 2; b.grupo = true; b.mult *= 0.8; } if (el === 'vento') { b.laminas = 3; b.raio = 0; } if (el === 'terra') { b.efeito.atordoa = 0.7; b.escudo = 4; }
  return b;
}
/** No grau 5, quem cai pela arma ainda faz estrago. */
export function morteDe(el, n, jeito = 1) { if (n < NIVEL_ENC) return null; const b = estouroDe(el, n, jeito); return { ...b, laminas: 0, raio: Math.max(2.6, b.raio), mult: b.mult * 0.9, cura: el === 'sombra' ? 2.5 : el === 'luz' ? 2.5 : 0, morte: true }; }
export const LAMINA = { mult: 0.36, alcance: 11, vel: 19 };

// ------------------------------------------------------------------ mistura de elementos
/** Um elemento em cima de outro: vale para arma, magia, mascote e golpe de amigo. */
export const MISTURAS = {
  'fogo+gelo': { nome: 'Vapor!', cor: '#ffe9dc', raio: 2.6, mult: 0.45, efeito: { lento: 2 } },
  'fogo+veneno': { nome: 'Estouro!', cor: '#d6ff5a', raio: 3.2, mult: 0.7, efeito: { empurra: 1.5 } },
  'fogo+vento': { nome: 'Incêndio!', cor: '#ff9a3c', raio: 3.8, mult: 0.35, efeito: { queima: 0.5 } },
  'fogo+raio': { nome: 'Sobrecarga!', cor: '#ff8ad0', raio: 2.8, mult: 0.55, efeito: { atordoa: 0.5 } },
  'gelo+raio': { nome: 'Estilhaço!', cor: '#c8f0ff', raio: 2.6, mult: 0.6, efeito: { atordoa: 0.7 } },
  'gelo+terra': { nome: 'Avalanche!', cor: '#e8f4ff', raio: 3.2, mult: 0.45, efeito: { lento: 2.5, atordoa: 0.6 } },
  'gelo+vento': { nome: 'Nevasca!', cor: '#dff6ff', raio: 3.8, mult: 0.35, efeito: { lento: 3 } },
  'raio+vento': { nome: 'Tempestade!', cor: '#b8f0ff', raio: 3.6, mult: 0.45, efeito: { empurra: -1.5 } },
  'luz+sombra': { nome: 'Eclipse!', cor: '#ffc8f4', raio: 3, mult: 0.8, efeito: { atordoa: 0.5 }, cura: 2 },
  'terra+veneno': { nome: 'Lodo!', cor: '#a8b04c', raio: 3.2, mult: 0.35, efeito: { lento: 3, veneno: 0.3 } },
  'sombra+veneno': { nome: 'Praga!', cor: '#b06bd0', raio: 3.4, mult: 0.35, efeito: { veneno: 0.6 } },
  'fogo+luz': { nome: 'Sol a pino!', cor: '#fff0a0', raio: 3, mult: 0.55, efeito: { queima: 0.4 }, cura: 1 },
};
export const misturaDe = (a, b) => (a && b && a !== b ? MISTURAS[[a, b].sort().join('+')] || null : null);
export const MARCA = { dura: 4, folga: 2.2 };
/** O elemento de uma magia ou habilidade, no nome que a mistura entende. */
export const marcaDe = (elem) => (elem === 'neutro' ? null : ['fogo', 'gelo', 'raio', 'veneno', 'sombra', 'luz', 'vento', 'terra'].includes(elem) ? elem : null);
/** Marca o inimigo e diz se misturou. `m` mora no inimigo: { el, ate, livre }. */
export function marcar(m, el, t) { const r = m.ate > t && t >= (m.livre || 0) ? misturaDe(m.el, el) : null; if (r) { m.el = null; m.ate = 0; m.livre = t + MARCA.folga; } else { m.el = el; m.ate = t + MARCA.dura; } return r; }
