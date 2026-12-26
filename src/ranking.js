// Ranking online sem servidor nosso: cada um assina o proprio placar e deixa em pontos publicos da rede Nostr.
// So entra quem quiser. Vai para a internet: apelido, classe, nivel, pontos e a aparencia do personagem. Nada mais.
import { schnorr } from '@noble/secp256k1';
import { limparNome, ordenar, placarValido, pontosEm, temporada, vantagens } from './pontos.js';

const PONTOS_REDE = import.meta.env?.VITE_RANKING ? import.meta.env.VITE_RANKING.split(',') : ['wss://nos.lol', 'wss://relay.damus.io', 'wss://relay.primal.net', 'wss://nostr.mom', 'wss://relay.ditto.pub'];
const TIPO = 30078, MARCA = 'game-dos-guri-ranking', K = 'guri.ranking', MIN = 6e4;
const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join(''), bytes = (h) => Uint8Array.from(h.match(/../g), (x) => parseInt(x, 16)), respira = () => new Promise((r) => { setTimeout(r); });
const resumo = async (e) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))));
const ler = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } };
export const CHAVE = /^[0-9a-f]{64}$/;

export async function assinar(segredo, { kind, tags, content, created_at = Math.floor(Date.now() / 1000) }) { const e = { pubkey: hex(schnorr.getPublicKey(segredo)), created_at, kind, tags, content }, id = await resumo(e); return { ...e, id: hex(id), sig: hex(await schnorr.signAsync(id, segredo)) }; }
/** O placar e mesmo de quem diz ser? Confere o resumo e a assinatura. */
export async function assinaturaBoa(e) { try { const id = await resumo(e); return hex(id) === e.id && await schnorr.verifyAsync(bytes(e.sig), id, bytes(e.pubkey)); } catch { return false; } }
/** Primeira peneira, sem a conta pesada da assinatura. */
export function abrirEvento(e, agora = Date.now()) {
  if (!e || e.kind !== TIPO || !CHAVE.test(e.pubkey) || !CHAVE.test(e.id) || !/^[0-9a-f]{128}$/.test(e.sig) || !Number.isInteger(e.created_at) || e.created_at * 1000 > agora + 10 * MIN || typeof e.content !== 'string' || e.content.length > 4000 || !Array.isArray(e.tags) || !e.tags.some((t) => t?.[0] === 'd' && t[1] === MARCA)) return null;
  let x; try { x = JSON.parse(e.content); } catch { return null; } if (x?.v === 0) return { pk: e.pubkey, em: e.created_at, saiu: true }; const g = placarValido(x, agora); return g && { ...g, pk: e.pubkey, em: e.created_at };
}

export class Ranking {
  constructor() { const d = ler(); this.d = { dentro: false, segredo: null, amigos: {}, visto: 0, ...d }; this.gente = new Map((d.gente || []).filter((g) => CHAVE.test(g?.pk)).map((g) => { const x = placarValido({ v: 1, n: g.nome, l: g.nivel, s: g.s, p: g.p, a: g.a, t: g.t, c: g.classe, h: g.horda, ap: g.ap, vi: g.visual }); return x && [g.pk, { ...x, pk: g.pk, em: g.em }]; }).filter(Boolean)); this.estado = this.gente.size ? 'guardado' : 'vazio'; this.mudou = () => {}; this.ultimo = null; this.quando = 0; }
  get dentro() { return this.d.dentro; }
  get pk() { return this.d.segredo && this.d.dentro ? (this._pk ||= hex(schnorr.getPublicKey(bytes(this.d.segredo)))) : null; }
  get podeUsar() { return typeof WebSocket !== 'undefined' && !!globalThis.crypto?.subtle; }
  guardar() { try { localStorage.setItem(K, JSON.stringify({ ...this.d, gente: ordenar([...this.gente.values()]).slice(0, 120).map((x) => x.g) })); } catch { /* sem espaco: fica so na memoria */ } }
  amigo(pk, nome) { if (!CHAVE.test(pk) || pk === this.pk || this.d.amigos[pk]) return; const l = Object.entries(this.d.amigos); if (l.length >= 80) delete this.d.amigos[l[0][0]]; this.d.amigos[pk] = limparNome(nome) || 'Amigo'; this.guardar(); }

  // ---------------------------------------------------------------- rede
  /** Fala com todos os pontos ao mesmo tempo. Cada um que falha so diminui a chance, nao derruba o resto. */
  _todos(aoAbrir, aoReceber, prazo = 7000) { return Promise.all(PONTOS_REDE.map((u) => new Promise((ok) => { let w, fim = false; const sai = (r) => { if (fim) return; fim = true; clearTimeout(rel); try { w?.close(); } catch { /* ja fechou */ } ok(r); }, rel = setTimeout(() => sai('demorou'), prazo); try { w = new WebSocket(u); } catch { return sai('erro'); } w.onopen = () => aoAbrir(w); w.onerror = () => sai('erro'); w.onclose = () => sai('fechou'); w.onmessage = (m) => { let d; try { d = JSON.parse(m.data); } catch { return; } if (Array.isArray(d)) aoReceber(d, () => sai('ok')); }; }))); }
  /** Busca o placar de todo mundo. Junta chamadas repetidas em uma so. */
  buscar(forcar = false) { if (!this.podeUsar) { this.estado = 'sem'; return Promise.resolve(false); } if (this._buscando) return this._buscando; if (!forcar && Date.now() - this.quando < 2 * MIN) return Promise.resolve(true); this.estado = 'buscando'; this.mudou(); this._buscando = this._buscar().finally(() => { this._buscando = null; this.mudou(); }); return this._buscando; }
  async _buscar() {
    const novos = new Map(), r = await this._todos((w) => w.send(JSON.stringify(['REQ', 'r', { kinds: [TIPO], '#d': [MARCA], limit: 500 }])), (d, fim) => { if (d[0] === 'EOSE' || d[0] === 'CLOSED') return fim(); if (d[0] !== 'EVENT' || novos.size > 3000) return; const g = abrirEvento(d[2]), v = g && novos.get(g.pk); if (g && (!v || v.g.em < g.em)) novos.set(g.pk, { g, e: d[2] }); });
    if (!r.includes('ok')) { this.estado = this.gente.size ? 'guardado' : 'sem'; return false; }
    let n = 0; for (const { g, e } of [...novos.values()].sort((a, b) => (b.g.p || 0) - (a.g.p || 0)).slice(0, 600)) { const v = this.gente.get(g.pk); if (v && v.em >= g.em) continue; if (await assinaturaBoa(e)) g.saiu ? this.gente.delete(g.pk) : this.gente.set(g.pk, g); if (++n % 4 === 0) await respira(); }
    this.quando = Date.now(); this.estado = 'pronto'; this.guardar(); return true;
  }
  async _mandar(kind, tags, content) { const e = await assinar(bytes(this.d.segredo), { kind, tags, content }); let aceitos = 0; await this._todos((w) => w.send(JSON.stringify(['EVENT', e])), (d, fim) => { if (d[0] === 'OK' && d[1] === e.id) { if (d[2]) aceitos++; fim(); } }); return { e, aceitos }; }
  /** Publica o placar, no maximo uma vez a cada tres minutos e so se mudou. */
  async publicar(ficha, forcar = false) {
    if (!this.d.dentro || !this.podeUsar || this._mandando) return false; const c = JSON.stringify(ficha); if (c === this.ultimo || (!forcar && Date.now() - (this._mandei || 0) < 3 * MIN)) return false; this._mandando = true; this._mandei = Date.now();
    try { const { e, aceitos } = await this._mandar(TIPO, [['d', MARCA], ['t', MARCA]], c); if (!aceitos) return false; this.ultimo = c; const g = abrirEvento(e); if (g) this.gente.set(g.pk, g); this.guardar(); this.mudou(); return true; } catch { return false; } finally { this._mandando = false; }
  }
  async entrar(ficha) { if (!this.podeUsar) return false; if (!CHAVE.test(this.d.segredo || '')) { this.d.segredo = hex(schnorr.keygen().secretKey); this._pk = null; } this.d.dentro = true; this.d.em = Date.now(); this.ultimo = null; this.guardar(); const ok = await this.publicar(ficha, true); if (!ok) { this.d.dentro = false; this.guardar(); } this.mudou(); return ok; }
  /** Quem tem conta aparece uma vez so no ranking: os aparelhos dividem a mesma assinatura, e sair em um vale para todos. */
  get daConta() { return { k: CHAVE.test(this.d.segredo || '') ? this.d.segredo : null, dentro: this.d.dentro, em: this.d.em || (this.d.dentro ? 1 : 0) }; }
  async adotar({ k, dentro, em }) { const eu = this.daConta; if (em < eu.em || (k === eu.k && !!dentro === eu.dentro)) return; if (eu.dentro && k !== eu.k) await this.sair(); if (CHAVE.test(k || '')) this.d.segredo = k; this._pk = null; this.d.dentro = !!dentro && !!this.d.segredo; this.d.em = em; this.ultimo = null; this.guardar(); this.mudou(); if (this.d.dentro) this.buscar(true); }
  /** Apaga o placar: troca por um vazio e pede aos pontos da rede que removam. */
  async sair() { const pk = this.pk; if (!pk) return true; const { aceitos } = await this._mandar(TIPO, [['d', MARCA], ['t', MARCA]], '{"v":0}').catch(() => ({ aceitos: 0 })); if (!aceitos) return false; await this._mandar(5, [['a', `${TIPO}:${pk}:${MARCA}`]], '').catch(() => {}); this.gente.delete(pk); this.d.dentro = false; this.d.em = Date.now(); this.ultimo = null; this.guardar(); this.mudou(); return true; }

  // ---------------------------------------------------------------- leitura
  lista(aba = 'semana') { const s = temporada(), eu = this.pk, l = [...this.gente.values()].filter((g) => aba !== 'amigos' || g.pk === eu || this.d.amigos[g.pk]); return ordenar(l, aba === 'geral' ? undefined : s); }
  posicao(s = temporada()) { const l = ordenar([...this.gente.values()], s), i = l.findIndex((x) => x.g.pk === this.pk); return { pos: this.pk ? i + 1 : 0, total: l.length }; }
  /** Com os pontos de agora, sem esperar a proxima publicacao. */
  vantagensDe(h) { const r = h.rk || { p: 0 }, s = temporada(), eu = this.pk && this.gente.get(this.pk); if (eu && r.s === s && pontosEm(eu, s) < r.p && eu.s === s) eu.p = r.p; const a = this.posicao(s), b = this.posicao(s - 1); return vantagens({ pontos: r.s === s ? r.p : 0, pos: a.pos, total: a.total, antesPos: b.pos, antesTotal: b.total }); }
}
export const fichaDoRanking = (h, visual) => ({ v: 1, n: limparNome(h.nome) || 'Guri', l: h.nivel, c: h.classe === 'propria' ? limparNome(h.classePropria?.nome) : h.classe, s: h.rk.s, p: h.rk.p, a: h.rk.a, t: h.rk.t, h: h.recordeHorda || 0, ap: h.aparencia, vi: visual });
