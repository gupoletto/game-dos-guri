// Conta com senha: o mesmo progresso em qualquer aparelho. O jogo continua salvando aqui primeiro; a conta recebe o que mudou
// ao entrar, ao sair, quando a tela some e de tres em tres minutos. Sem internet, tudo segue valendo neste aparelho.
import { chaveDoNome, resumo } from './juntar.js';
import { aoSalvar, crus, esquecerLista, gravarCrus, gravarSoltos, importar, exportar, soltos, usarConta } from './save.js';

const K = 'guri.conta', MIN = 6e4, copia = (x) => JSON.parse(JSON.stringify(x));
const ler = () => { try { return JSON.parse(localStorage.getItem(K)); } catch { return null; } };
const FORA = 'Sem contato com a conta agora. Seu progresso continua salvo neste aparelho.';

export class Conta {
  constructor() {
    const d = ler(); this.d = d?.chave ? { base: {}, apagados: [], mandei: {}, guardados: [], ...d } : null; usarConta(this.d?.chave); this.estado = this.d ? (this.d.passe ? 'ok' : 'entrar') : 'fora'; this.ultima = 0;
    this.mudou = () => {}; this.aviso = () => {}; this.antes = async () => {}; this.salvarJogo = () => {}; this.ranking = null; aoSalvar.add(() => { if (this.dentro && !this.quieta && Date.now() - this.ultima > 3 * MIN && this.sujo()) this.juntar(); });
  }
  get dentro() { return !!this.d?.passe; }
  get nome() { return this.d?.nome || ''; }
  guardar() { try { if (this.d) localStorage.setItem(K, JSON.stringify(this.d)); else localStorage.removeItem(K); } catch { /* sem espaco */ } }
  async _pede(op, x = {}, vivo = false) {
    let r, j; try { const corpo = JSON.stringify({ op, ...x }); r = await fetch('/api/conta', { method: 'POST', headers: { 'content-type': 'application/json' }, body: corpo, keepalive: vivo && corpo.length < 6e4 }); j = await r.json(); } catch { throw Object.assign(new Error(FORA), { codigo: 'fora' }); }
    if (!r.ok) throw Object.assign(new Error(j?.msg || FORA), { codigo: j?.erro || 'fora' }); return j;
  }
  /** Algo aqui ainda nao foi para a conta? */
  sujo() { if (!this.d) return false; const l = crus(); return this.d.apagados.length > 0 || l.some((h) => this.d.base[h.id]?.h !== resumo(h)) || Object.keys(this.d.base).some((id) => !l.some((h) => h.id === id)); }

  // ---------------------------------------------------------------- entrar e sair
  async _dentro(r, levar) {
    const chave = chaveDoNome(r.nome), antes = levar ? soltos() : []; this.d = { ...(this.d?.chave === chave ? this.d : { base: {}, apagados: [], mandei: {}, guardados: [] }), chave, nome: r.nome, passe: r.passe }; usarConta(chave); this.guardar();
    if (antes.length) { const l = crus(); for (const h of antes) if (!l.some((x) => x.id === h.id)) l.push(h); if (gravarCrus(l)) gravarSoltos([]); } this.estado = 'ok'; await this.juntar(); return r;
  }
  async criar(nome, senha, levar) { return this._dentro(await this._pede('criar', { nome, senha }), levar); }
  async entrar(nome, senha, levar) { return this._dentro(await this._pede('entrar', { nome, senha }), levar); }
  async resgatar(nome, resgate, nova, levar) { return this._dentro(await this._pede('senha', { nome, resgate, nova }), levar); }
  async trocarSenha(senha, nova) { const r = await this._pede('senha', { passe: this.d.passe, senha, nova }); this.d.passe = r.passe; this.guardar(); return r; }
  /** Sai deste aparelho. So tira os personagens daqui se tudo ja estiver na conta. */
  async sair() { if (this.dentro) await this.juntar(); const guardado = !this.sujo(), chave = this.d.chave; if (guardado) esquecerLista(chave); this.d = null; usarConta(null); this.estado = 'fora'; this.guardar(); this.mudou(); return guardado; }
  /** Apaga da internet. Os personagens ficam neste aparelho, como antes de ter conta. */
  async apagarConta(senha) { await this._pede('apagar', { passe: this.d.passe, senha }); const l = crus(), s = soltos(); if (gravarSoltos([...s, ...l.filter((h) => !s.some((x) => x.id === h.id))])) esquecerLista(this.d.chave); this.d = null; usarConta(null); this.estado = 'fora'; this.guardar(); this.mudou(); }

  // ---------------------------------------------------------------- juntar
  apagou(id) { if (!this.d) return; if (this.d.base[id]) this.d.apagados.push(id); this.guardar(); this.juntar(); }
  /** Manda o que mudou e recebe o que e novo. Chamadas juntas viram uma so. */
  juntar({ vivo = false } = {}) { if (!this.dentro) return Promise.resolve(false); if (this._indo && !vivo) return this._indo; const p = this._juntar(vivo).finally(() => { if (this._indo === p) this._indo = null; this.mudou(); }); this._indo = p; this.mudou(); return p; }
  async _juntar(vivo) {
    this.ultima = Date.now(); const d = this.d, locais = {}, herois = []; for (const h of crus()) { const x = resumo(h); locais[h.id] = x; if (d.base[h.id]?.h !== x) { herois.push(h); d.mandei[h.id] = [x, ...(d.mandei[h.id] || []).filter((y) => y !== x)].slice(0, 5); } }
    const apagados = [...d.apagados], rk = this.ranking?.daConta; this.guardar(); let r;
    try { r = await this._pede('juntar', { passe: d.passe, base: d.base, locais, herois, apagados, mandei: d.mandei, ranking: rk }, vivo); } catch (e) { if (this.d !== d) return false; if (e.codigo === 'entrar') { d.passe = null; this.estado = 'entrar'; this.aviso(e.message, 'ruim'); } else this.estado = 'sem'; this.guardar(); return false; }
    if (this.d !== d) return false; const vem = r.herois || [], tira = r.remover || [], trocam = [...vem.map((h) => h.id), ...tira].filter((id) => locais[id]); if (trocam.length) await this.antes(trocam); if (this.d !== d) return false;
    if (vem.length || tira.length) { const l = crus().filter((h) => !tira.includes(h.id)); for (const h of vem) { const i = l.findIndex((x) => x.id === h.id), y = { salvo: Date.now(), ...h }; i < 0 ? l.push(y) : (l[i] = y); } if (!gravarCrus(l)) { this.estado = 'sem'; return false; } }
    d.base = Object.fromEntries(Object.entries(r.base || {}).filter(([, b]) => b)); d.apagados = d.apagados.filter((id) => !apagados.includes(id)); d.mandei = Object.fromEntries(Object.entries(d.mandei).filter(([id]) => d.base[id])); d.guardados = r.guardados || []; d.quando = Date.now(); if (r.passe) d.passe = r.passe; this.estado = 'ok'; this.guardar();
    for (const a of r.avisos || []) this.aviso(a.tipo === 'cheia' ? `A conta está cheia e ${a.nome} ficou só neste aparelho. Apague um personagem que você não usa.` : `${a.nome} tinha avançado em dois aparelhos. Ficou o de nível ${a.nivel}, e o outro está em Conta, nas versões guardadas.`, a.tipo === 'cheia' ? 'ruim' : 'bom');
    if (r.ranking && this.ranking) await this.ranking.adotar(r.ranking).catch(() => {}); return true;
  }
  async recuperar(h) { const { heroi } = await this._pede('guardado', { passe: this.d.passe, h }), n = importar(exportar(copia(heroi))); if (!n) throw new Error('Não consegui abrir essa versão.'); this.juntar(); return n; }
}
export const conta = new Conta();
if (globalThis.document) {
  document.addEventListener('visibilitychange', () => { if (!conta.dentro) return; if (document.hidden) { conta.quieta = true; conta.salvarJogo(); conta.quieta = false; if (Date.now() - conta.ultima > 5000 && conta.sujo()) conta.juntar({ vivo: true }); } else if (Date.now() - conta.ultima > MIN / 2) conta.juntar(); });
  addEventListener('online', () => { if (conta.dentro) conta.juntar(); });
}
