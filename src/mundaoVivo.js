// O Mundao dentro do jogo: busca e guarda o mundo, conta o que a pessoa faz, traz a vila, as casas e os premios. Regras em mundao.js.
import { som } from './audio.js';
import { MATERIAIS } from './dados.js';
import { PEIXES } from './pesca.js';
import { CODIGO, Caixa, SINAL, bonusDo, codigoDoCanal, canalDe, ehMundao, frase, memoriaValida, premioDo, tituloDo, trazer } from './mundao.js';
import { criarItem, sortearRaridade, xpPara } from './regras.js';
import { visualDe } from './personagem.js';
import { salvar } from './save.js';
import { juntarVila } from './vila.js';

/** `?mundo=teste` abre um mundo separado, so para conferir o jogo sem mexer no de verdade. */
export const ONDE = globalThis.location && new URLSearchParams(location.search).get('mundo') === 'teste' ? 'teste' : 'guris';
const K = `guri.mundao.${ONDE}`, ler = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, por = (k, x) => { try { if (x) localStorage.setItem(k, JSON.stringify(x)); else localStorage.removeItem(k); } catch { /* sem espaco: segue so na memoria */ } };
const pede = async (x, vivo = false, prazo = 9000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), prazo), corpo = JSON.stringify({ onde: ONDE, ...x }); try { const r = await fetch('/api/mundo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: corpo, signal: c.signal, keepalive: vivo && corpo.length < 6e4 }), j = await r.json(); if (!r.ok) throw Object.assign(new Error(j?.msg || 'Sem contato com o Mundão.'), { codigo: j?.erro }); return j; } finally { clearTimeout(t); } };
/** Resumo para a tela inicial: nivel do mundo e quem esta jogando agora. */
export const verMundao = () => pede({ op: 'ver' }, false, 7000).then((r) => r.resumo);
const copiaVila = (v) => ({ n: { ...v.n }, prog: structuredClone(v.prog) });

export class Mundao {
  constructor(jogo) { this.j = jogo; this.ativo = false; this.d = null; this.voce = null; this.estado = 'fora'; this.erros = 0; document.addEventListener('visibilitychange', () => { if (!this.ativo || !this.comecei) return; if (document.hidden) this._vai(true); else this.urgente = true; }); }
  get bonus() { return this.ativo && this.d ? bonusDo(this.d.nivel) : null; }
  get eu() { return this.d?.gente[this.voce] || null; }
  get h() { return this.j.heroi; }

  // ---------------------------------------------------------------- entrar e sair
  /** Antes de abrir a sala. Devolve o codigo certo: o do canal com lugar, ou o mesmo quando nao e o Mundao. */
  async preparar(codigo) {
    if (this.ativo) this.sair(); if (!ehMundao(codigo)) return codigo; this.ativo = true; this.comecei = false; this.trouxe = false; this.mandei = ''; this.canal = canalDe(codigo); this.erros = 0; this.h.mundao = memoriaValida(this.h.mundao);
    const c = ler(K); this.d = c?.d || null; this.voce = c?.eu?.[this.h.id] || null; this.quando = 0; this.cx = new Caixa(ler(`${K}.caixa.${this.h.id}`)); this.primeira = !this.h.mundao.visto; this.ultima = 0;
    await Promise.race([this._vai(), new Promise((r) => { setTimeout(r, 6000); })]); if (codigo === CODIGO && this.livre) this.canal = this.livre; return codigoDoCanal(this.canal);
  }
  /** O jogo ja abriu: aplica o que chegou e comeca a contar. */
  comecou() { if (!this.ativo) return; this.comecei = true; this._aplicar(true); clearInterval(this._rel); this._rel = setInterval(() => this._bate(), 2500); this.j.mudou(); }
  sair() { if (!this.ativo) return; clearInterval(this._rel); this._vai(true, true); this._lembrar(); this.ativo = this.comecei = false; this.estado = 'fora'; }
  /** Enquanto se joga aqui, a vila do heroi e a do Mundao. Guarda como ficou, para depois levar so o que for feito fora. */
  _lembrar() { if (this.ativo && this.trouxe) this.h.mundao.base = copiaVila(this.h.vila); }
  _guardarCaixa() { por(`${K}.caixa.${this.h.id}`, this.cx.vazia ? null : this.cx.dados()); }

  // ---------------------------------------------------------------- falar com o servidor
  _bate() {
    if (document.hidden || !this.j.ligado) return; const t = Date.now(), d = t - this.ultima, falta = this.erros ? Math.min(12e4, 12e3 * this.erros) : this.urgente ? 3500 : this.cx.nova ? 5e4 : this.cx.lotes.length ? 75e3 : SINAL - 15e3; if (d > falta) this._vai();
  }
  _oi(tchau) {
    const h = this.h, x = { nome: h.nome, nivel: h.nivel, canal: this.canal, classe: h.classe === 'propria' ? h.classePropria.nome : h.classe }; if (tchau) x.tchau = true; const cara = { ap: h.aparencia, visual: visualDe(h), casa: { ...h.casa, bau: undefined } }, k = JSON.stringify(cara); if (k !== this.mandei) { Object.assign(x, cara); x._k = k; } return x;
  }
  async _vai(vivo = false, tchau = false) {
    if (this.indo && !vivo) return; const h = this.h, cx = this.cx, oi = this._oi(tchau), k = oi._k; delete oi._k; const p = cx.pedido(Date.now()); this._guardarCaixa(); this.ultima = Date.now(); this.urgente = false; const corpo = { op: 'viver', heroi: h.id, oi, ...p, tem: this.quando };
    if (vivo) { pede(corpo, true).catch(() => {}); return; } // a pagina pode fechar: sem resposta, os lotes ficam na caixa e o servidor reconhece os repetidos
    this.indo = true; try { const r = await pede(corpo); if (this.h !== h || !this.ativo || this.cx !== cx) return; if (k) this.mandei = k; this.estado = 'ok'; this.erros = 0; this._chegou(r, p); } catch (e) { if (this.h !== h) return; this.estado = 'sem'; this.erros++; if (this.erros === 1) console.warn('mundao:', e.message); } finally { this.indo = false; this.j.ui?.marcar(); }
  }
  _chegou(r, p) {
    this.voce = r.voce; this.livre = r.canal; this.quando = r.quando; for (const v of this.cx.resposta(p, r, Date.now())) this._devolver(v); this._guardarCaixa(); if (r.mundo) { this.d = r.mundo; this.fuso = r.agora - Date.now(); const c = ler(K); por(K, { d: r.mundo, eu: { ...c?.eu, [this.h.id]: r.voce } }); if (this.eu && !this.eu.casa) this.mandei = ''; }
    if (!this.trouxe && this.d) { // primeira conversa: leva para o mundo o que a pessoa construiu fora dele
      this.trouxe = true; const v = this.h.vila; for (const i of trazer(this.h.mundao.base, v)) this.cx.por(i, Date.now()); if (JSON.stringify(copiaVila(juntarVila(this.d.vila, v))) !== JSON.stringify(copiaVila(juntarVila(this.d.vila, this.d.vila)))) this.cx.por(['vila', copiaVila(v)], Date.now()); if (!this.cx.vazia) { this._guardarCaixa(); this.urgente = true; }
    }
    if (this.comecei) this._aplicar();
  }
  _devolver(volta) { const h = this.h, l = []; for (const u of Object.values(volta)) for (const [k, n] of Object.entries(u)) { if (k === 'ouro') h.ouro += n; else if (Object.hasOwn(MATERIAIS, k)) h.materiais[k] = (h.materiais[k] || 0) + n; else continue; l.push(`${n} ${k === 'ouro' ? 'de ouro' : MATERIAIS[k].nome.toLowerCase()}`); } if (l.length) { this.j.ui?.mensagem(null, `Voltou para você: ${l.join(', ')}. A obra já tinha o que precisava.`); salvar(h); } }

  // ---------------------------------------------------------------- por o mundo no jogo
  _aplicar(comeco = false) {
    const j = this.j, h = this.h, d = this.d; if (!d) return; const v = juntarVila(h.vila, d.vila), antes = this.nivel; h.vila.n = v.n; h.vila.prog = v.prog; this._lembrar(); j.forte.recalcular(); this._lote(); j._casas(); this._premios();
    const novas = d.cronica.filter((c) => c[0] > h.mundao.visto), ult = d.cronica.at(-1)?.[0] || 0; if (ult > h.mundao.visto) h.mundao.visto = ult;
    if (comeco) { const fora = novas.filter((c) => c[1] !== h.nome && c[2] !== 'chegou').map(frase).filter(Boolean); if (!this.primeira && fora.length) { j.ui.mensagem(null, 'Enquanto você esteve fora:'); for (const f of fora.slice(-6)) j.ui.mensagem(null, f); } j.apos(2, () => j.ui.banner(tituloDo(d.nivel), `Mundão nível ${d.nivel} · ${d.metas.filter((m) => !m.ok).length ? 'veja as metas de todos em Grupo' : 'metas cumpridas!'}`)); }
    else for (const c of novas) { if (c[2] === 'mundo') { som('nivel'); j.ui.banner(`O mundo subiu para o nível ${c[3]}!`, `${tituloDo(c[3])} · +${bonusDo(c[3]).xp}% de XP e de ouro para todos`); } else if (c[2] === 'meta') { som('missao'); j.ui.aviso(frase(c), 'bom'); } else if (c[1] !== h.nome) j.ui.mensagem(null, frase(c)); }
    if (antes !== d.nivel) { this.nivel = d.nivel; if (!comeco) j.mudou(); } j.ui.marcar();
  }
  _premios() {
    const j = this.j, h = this.h, l = (this.eu?.pr || []).filter((n) => n > h.mundao.premio); if (!l.length) return; let ouro = 0, sorte = 0; for (const n of l) { const p = premioDo(n, h.nivel); ouro += p.ouro; sorte = Math.max(sorte, p.sorte); } h.mundao.premio = Math.max(...l); const xp = Math.round(xpPara(h.nivel) * 0.22 * Math.min(3, l.length)), item = criarItem({ nivel: h.nivel, raridade: sortearRaridade(j.ficha.sorte + 40, Math.random, sorte) });
    j.apos(3.5, () => { j.dar({ xp, ouro, item }); som('raro'); j.ui.banner('Prêmio do Mundão', `Você ajudou nas metas: +${xp} xp, +${ouro} de ouro e ${item.nome}`); salvar(h); });
  }
  // ---------------------------------------------------------------- casas
  /** Lugar da pessoa na vila. O servidor guarda um para cada; lotado, usa aqui o de quem sumiu ha mais tempo. */
  _lote() { const e = this.j.eu, l = this.lote(); if (e.lote !== l) { e.lote = l; this.j.rede.anunciar(); } }
  lote() { const m = this.eu?.lote; if (m >= 0) return m; const g = Object.values(this.d?.gente || {}).filter((x) => x.lote >= 0), usa = new Set([...g.map((x) => x.lote), ...[...this.j.outros.values()].map((o) => o.info?.lote)]); for (let i = 0; i < 8; i++) if (!usa.has(i)) return i; return g.sort((a, b) => a.em - b.em)[0]?.lote ?? 0; }
  /** Casa de quem nao esta na sala agora. */
  donoDe(lote) { if (!this.ativo || !this.d) return null; const aqui = new Set([this.h.nome, ...[...this.j.outros.values()].map((o) => o.info?.nome)]); for (const [k, g] of Object.entries(this.d.gente)) if (g.lote === lote && g.casa && k !== this.voce && !aqui.has(g.nome)) return { nome: g.nome, casa: g.casa, ap: g.ap, classe: g.classe, ausente: true }; return null; }

  // ---------------------------------------------------------------- o que a pessoa faz
  conta(tipo, alvo = null, n = 1) {
    if (!this.ativo || !(n > 0)) return; const t = Date.now(); if (tipo === 'matar') this.cx.contar('matar', alvo, n); else if (tipo === 'colher' || tipo === 'missao' || tipo === 'nivel' || tipo === 'brincar') this.cx.contar(tipo, null, n); else if (tipo === 'colheita') this.cx.contar('colher', null, n); else if (tipo === 'pescar' && Object.hasOwn(PEIXES, alvo)) this.cx.contar('pescar', null, n); else if (tipo === 'chefe' || tipo === 'defender' || tipo === 'ilha') { this.cx.por([tipo, alvo, 1], t); this._logo(); } else return; this._guardarCaixa();
  }
  capitulo(c) { const m = (this.h.mundao = memoriaValida(this.h.mundao)); if (c <= m.cap) return; m.cap = c; if (this.ativo) { this.cx.por(['cap', c], Date.now()); this._logo(); this._guardarCaixa(); } }
  doou(obra, usou) { if (!this.ativo) return; this.cx.por(['obra', obra, usou], Date.now()); this._lembrar(); this._guardarCaixa(); this._logo(); }
  _logo() { this.urgente = true; clearTimeout(this._chama); this._chama = setTimeout(() => this.ativo && this.j.rede.enviar('mu', 1), 6500); }
  /** Alguem fez algo importante: busca o mundo daqui a pouco, cada um em um momento. */
  chamado() { const t = Date.now(); if (!this.ativo || t - (this.chamou || 0) < 8000) return; this.chamou = t; setTimeout(() => { this.urgente = true; }, 500 + Math.random() * 4000); }
}
