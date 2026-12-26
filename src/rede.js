// Sala entre jogadores, direto de navegador para navegador (Trystero/WebRTC). Sem servidor nosso.
// Quem esta na sala ha mais tempo e o anfitriao: so ele simula os inimigos.
const estrategia = async () => (import.meta.env.VITE_RELAY ? import('@trystero-p2p/ws-relay') : import('trystero'));
/** Codigo da sala, digitado ou tirado do link do convite inteiro. */
export const codigoDe = (t) => { const s = String(t ?? ''), m = s.match(/[?&]sala=([A-Za-z0-9]+)/); return (m ? m[1] : /[:/]/.test(s) ? '' : s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); };
export const codigoNovo = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');
export class Rede {
  constructor() { this.eu = 'eu'; this.sala = null; this.codigo = null; this.gente = new Map(); this.entrei = Date.now(); this.ouvir = () => {}; }
  get online() { return !!this.sala; }
  async conectar(codigo, meuOi) {
    const m = await estrategia(); this.codigo = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); this.entrei = Date.now(); this.meuOi = meuOi;
    const cfg = { appId: 'game-dos-guri-rpg', identity: 'none' }; if (import.meta.env.VITE_RELAY) cfg.relayConfig = { urls: [import.meta.env.VITE_RELAY] };
    const sala = m.joinRoom(cfg, `guri-${this.codigo}`), canal = sala.makeAction('m'); this.gente.clear();
    canal.onMessage((d, { peerId }) => this._chegou(d, peerId));
    this.eu = (await sala.getSelf()).peerId; this.sala = sala; this.canal = canal; this.ultimoAnf = this.eu;
    sala.onError?.((e) => console.warn('rede:', e?.code || e));
    sala.onPeerJoin(({ peerId }) => this._mandar(['oi', this._oi()], peerId));
    sala.onPeerLeave(({ peerId }) => { if (this.gente.delete(peerId)) this.ouvir('saiu', null, peerId); this._anfitriao(); });
  }
  _oi() { return { ...this.meuOi(), entrei: this.entrei }; }
  /** Reenvia a ficha para todos (mudou roupa, nivel, casa...). */
  anunciar() { if (this.online) this._mandar(['oi', this._oi()]); }
  _chegou(d, de) {
    if (!Array.isArray(d)) return; const [t, x] = d;
    if (t === 'oi') { const novo = !this.gente.has(de); this.gente.set(de, x); this.ouvir(novo ? 'entrou' : 'mudou', x, de); if (novo) this._mandar(['oi', this._oi()], de); this._anfitriao(); return; }
    if (this.gente.has(de)) this.ouvir(t, x, de);
  }
  _mandar(d, alvo) { try { const p = this.canal?.send(d, alvo ? { target: alvo } : undefined); p?.catch?.(() => {}); } catch { /* quem saiu no meio do envio */ } }
  enviar(t, x, alvo) { if (this.online && this.gente.size) this._mandar([t, x], alvo); }
  get anfitriao() { let id = this.eu, e = this.entrei; for (const [k, g] of this.gente) if (g.entrei < e || (g.entrei === e && k < id)) { id = k; e = g.entrei; } return id; }
  get mando() { return this.anfitriao === this.eu; }
  _anfitriao() { const a = this.anfitriao; if (a !== this.ultimoAnf) { this.ultimoAnf = a; this.ouvir('anfitriao', a); } }
  async sair() { const s = this.sala; this.sala = this.canal = null; this.gente.clear(); this.codigo = null; this.eu = 'eu'; this.ultimoAnf = null; try { await s?.leave(); } catch { /* ja caiu */ } }
}
