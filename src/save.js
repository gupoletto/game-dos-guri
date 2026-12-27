// Herois e opcoes ficam no proprio navegador. Da para exportar e importar como texto.
import { atlasValido } from './atlas.js';
import { altoValido } from './alto.js';
import { subsoloValido } from './masmorra.js';
import { pescaValida } from './pesca.js';
import { feitosValidos } from './conquistas.js';
import { arenaValida } from './semanal.js';
import { corridasValidas } from './corrida.js';
import { hortaValida } from './horta.js';
import { festaValida } from './estacoes.js';
import { barcoValido } from './barcos.js';
import { bolsaValida } from './gemas.js';
import { casaValida, casasValidas, depositoValido } from './casas.js';
import { duelosValidos } from './duelo.js';
import { magiasValidas } from './magias.js';
import { mascotesValidos } from './mascotes.js';
import { montariasValidas } from './montarias.js';
import { consertarHist } from './missoes.js';
import { novoHeroi } from './regras.js';
import { vilaValida } from './vila.js';
import { memoriaValida } from './mundao.js';
const SOLTOS = 'guri.herois', KC = 'guri.config'; let K = SOLTOS;
const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } };
const por = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
/** Completa o que faltar num heroi de versao antiga ou importado. */
export function completar(h) {
  if (!h || typeof h !== 'object' || !h.nome || !h.equip || !h.aparencia) return null;
  const base = novoHeroi({ nome: h.nome, classe: h.classe === 'propria' && !h.classePropria ? 'guerreiro' : h.classe, classePropria: h.classePropria, aparencia: h.aparencia });
  return { ...base, ...h, casa: { ...base.casa, ...h.casa, ...(h.casa ? casaValida(h.casa) : {}) }, casas: casasValidas(h.casas), deposito: depositoValido(h.deposito), vila: vilaValida(h.vila), mundao: memoriaValida(h.mundao), montarias: montariasValidas(h.montarias), barco: barcoValido(h.barco), alto: altoValido(h.alto), porao: subsoloValido(h.porao), pesca: pescaValida(h.pesca), arena: arenaValida(h.arena), corridas: corridasValidas(h.corridas), horta: hortaValida(h.horta), festa: festaValida(h.festa), feitos: feitosValidos(h.feitos || { c: { defesas: h.mundao?.base ? 0 : h.vila?.vitorias } }), gemas: bolsaValida(h.gemas), atlas: atlasValido(h.atlas), magias: magiasValidas(h.magias), mascotes: mascotesValidos(h.mascotes), duelos: duelosValidos(h.duelos), pvp: h.pvp === true, guilda: { ...base.guilda, ...h.guilda }, hist: consertarHist(h.hist), bestiario: { ...h.bestiario }, aparencia: { extras: [], estampa: 'nenhuma', visual: {}, ...h.aparencia } };
}
/** Cada conta tem a propria lista no aparelho. Sem conta, vale a de sempre. */
export const usarConta = (nome) => { K = nome ? `${SOLTOS}@${nome}` : SOLTOS; };
export const crus = () => ler(K, []).filter((h) => h?.id), gravarCrus = (l) => por(K, l), soltos = () => ler(SOLTOS, []).filter((h) => h?.id), gravarSoltos = (l) => por(SOLTOS, l), esquecerLista = (nome) => { try { localStorage.removeItem(`${SOLTOS}@${nome}`); } catch { /* sem memoria */ } };
export const aoSalvar = new Set();
export const herois = () => ler(K, []).map((h) => { try { return completar(h); } catch { return null; } }).filter(Boolean);
export function salvar(h) { const l = ler(K, []), i = l.findIndex((x) => x.id === h.id); h.salvo = Date.now(); i < 0 ? l.push(h) : (l[i] = h); const ok = por(K, l); for (const f of aoSalvar) f(h); return ok; }
export const apagar = (id) => por(K, ler(K, []).filter((h) => h.id !== id));
const b64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t))), de64 = (t) => new TextDecoder().decode(Uint8Array.from(atob(t.trim()), (c) => c.charCodeAt(0)));
export const exportar = (h) => `GURI1.${b64(JSON.stringify(h)).replace(/=+$/, '')}`;
export function importar(txt) { try { const h = completar(JSON.parse(de64(txt.trim().replace(/^GURI1\./, '')))); if (!h) return null; h.id = Math.random().toString(36).slice(2, 10); return salvar(h) ? h : null; } catch { return null; } }
export const config = { qualidade: 'auto', sangue: 'muito', efeitos: 0.7, musica: 0.35, vozes: 0.9, somSempre: true, idioma: 'pt', sozinho: false, sensibilidade: 1, tremor: true, dificuldade: 'normal', numeros: true, inverterY: false, inverterX: false, travarMouse: false, teclas: {}, teclasV: 0, macros: [], botoes: { pe: {}, deitado: {} }, opacidade: 0.92, flutua: true, segue: true, distancia: null, emPe: false, ...ler(KC, {}) };
if (!(config.v >= 2)) { config.v = 2; config.flutua = true; } // a alavanca solta virou a de fabrica no celular; quem preferir a fixa muda em Ajustes
config.distancia = config.distancia >= 3 && config.distancia <= 15 ? +config.distancia : null;
config.teclas = Object.fromEntries(Object.entries(config.teclas || {}).filter(([, l]) => Array.isArray(l)).map(([k, l]) => [k, l.filter((c) => typeof c === 'string').slice(0, 2)])); config.macros = (Array.isArray(config.macros) ? config.macros : []).filter((m) => Array.isArray(m?.passos)).slice(0, 6); config.botoes = { pe: { ...config.botoes?.pe }, deitado: { ...config.botoes?.deitado } };
config.modelo = config.modelo === 'pequenos' ? 'pequenos' : null; if (!config.botoesAntes?.l || !['pe', 'deitado'].includes(config.botoesAntes.m)) config.botoesAntes = null; if (!Array.isArray(config.pedidos)) config.pedidos = [];
export const salvarConfig = () => por(KC, config);
