// A corrida de montarias na tela (`jogo.corre`): arma a pista, poe os rivais para correr, cuida da largada, da camera, do placar e das corridas com amigos. Regras e pistas em corrida.js.
import * as THREE from 'three';
import { som } from './audio.js';
import { Cavalgada } from './cavalgar.js';
import { Corrida, LARGADAS, MEDALHAS, PISTAS, RIVAIS, TURBO, chegou, chegouComAmigos, dizTempo, pista, ponto, tempoMinimo, tracado, vaga } from './corrida.js';
import { aparencia } from './historia/pessoas.js';
import { criarObjeto } from './modelos.js';
import { montaria, montariaEmUso } from './montarias.js';
import { Boneco } from './personagem.js';
import { atras } from './seguir.js';
import { altura, dentroDeCasa } from './terreno.js';

const { sin, cos, hypot, min, max, random, floor, PI, exp, round } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z), CABE = 8, ESPERA = 75;
const boneco = (r) => new Boneco().montar(aparencia(r.ap[0], r.ap[1], r.ap[2], { olhos: 'felizes', boca: 'sorriso', ...(r === RIVAIS.barao ? { barba: 'bigode', corBarba: r.ap[2] } : {}), cores: [r.ap[3], '#fff2d6', '#2f2a36'] }), { peito: 'tunica', cabeca: r === RIVAIS.barao ? 'coroa' : r === RIVAIS.capota ? 'bone' : null, pernas: 'calca', pes: 'botas' });
/** O bicho de quem corre sem ter montaria. */
export const EMPRESTADA = { m: montaria('capivara'), pelo: 0, sela: true };
export class Correr {
  constructor(jogo) { this.j = jogo; this.grupo = new THREE.Group(); jogo.cena.add(this.grupo); this.c = null; this.sala = null; this.pecas = []; this.bichos = []; }
  get ativa() { return !!this.c && this.c.fase !== 'fim'; }
  get flag() { return this.ativa ? 2048 : 0; }
  velocidade() { return this.ativa ? this.c.vel : null; }
  perto(por) {
    const j = this.j, e = j.eu; if (this.c || dentroDeCasa(e.x)) return;
    for (const l of LARGADAS) if (dist(l, e) < 8) por(l, 8, this.sala ? 'Largada' : `Correr: ${PISTAS[l.id].nome}`, () => j.ui.abrir('corrida', { pista: l.id }), 9);
  }
  naLargada(id) { const l = LARGADAS.find((x) => x.id === id); return !!l && dist(l, this.j.eu) < 14; }
  /** Da para correr agora? Devolve o motivo, ou null. */
  impede(id) { const j = this.j, e = j.eu; if (!pista(id)) return 'Pista fechada'; if (this.c) return 'Você já está correndo'; if (!e.vivo || j.emCena || j.social.duelo || j.voo.n || j.mar.abordo || e.nada) return 'Agora não dá'; if (j.ficha.gigante) return 'Gigante não cabe na sela'; if (j.t - e.ultimoCombate < 3) return 'Termine a luta primeiro'; return null; }
  /** Comeca a prova. Sem `lista`, contra os rivais da pista. */
  largar(id, lista = null) {
    const j = this.j, e = j.eu, nao = this.impede(id); if (nao) { som('erro'); j.ui.aviso(nao, 'ruim'); return false; }
    j.ui.fechar(); j.pesca.parar(); const eu = lista ? max(0, lista.indexOf(e.id)) : 0; this.id = id; this.c = new Corrida({ id, rivais: lista ? [] : null, vaga: eu }); if (lista) for (const k of lista) if (k !== e.id) this.c.amigos.set(k, { s: this.c.s, tempo: 0 });
    const v = vaga(this.c.p, eu); if (dist(v, e) > 30) j.irPara(v.x, v.z); e.x = v.x; e.z = v.z; e.r = v.r; e.ex = e.ez = 0; e.acao = e.dash = e.rola = null; j.cam.yaw = v.r + PI;
    if (!e.monta) { const m = montariaEmUso(j.heroi), q = m || montaria('capivara'); this.emprestada = !m; e.monta = new Cavalgada(j.cena, q, m ? j.heroi.montarias.tem[m.id] : 0, j.selaMinha?.() ?? true); som(q.som); }
    this._monta(); document.body.classList.add('correndo'); som('sino'); j.ui.banner(PISTAS[id].nome, lista ? `${lista.length} na largada` : this.emprestada ? 'A Dona Cota emprestou uma capivara' : `${PISTAS[id].voltas > 1 ? `${PISTAS[id].voltas} voltas · ` : ''}pule as cercas, pegue as cenouras`); this.mandou = 0; this.fimEm = 0; j.ui.marcar(); return true;
  }
  _monta() {
    this._limpa(); const p = this.c.p, g = this.grupo, poe = (peca, q, dy = 0, extra = {}) => { const o = criarObjeto(peca); o.position.set(q.x, altura(q.x, q.z) + dy, q.z); o.rotation.y = q.r; g.add(o); this.pecas.push({ o, x: q.x, z: q.z, y: o.position.y, ...extra }); return o; };
    for (const c of p.coisas) { const q = { ...c, r: c.t === 'lama' ? c.s : c.r }, o = poe(`pista_${c.t}`, q, c.t === 'lama' ? 0.02 : 0, { c }); if (c.t === 'cerca') { const a = altura(c.x + cos(c.r) * 3.2, c.z - sin(c.r) * 3.2), b = altura(c.x - cos(c.r) * 3.2, c.z + sin(c.r) * 3.2); o.rotation.order = 'YXZ'; o.rotation.z = Math.atan2(a - b, 6.4); o.position.y = (a + b) / 2; } if (c.t === 'lama') { const a = altura(c.x + 1.2, c.z), b = altura(c.x - 1.2, c.z), d = altura(c.x, c.z + 1.2), f = altura(c.x, c.z - 1.2); o.rotation.set(0, 0, 0); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b - a, 2.4, f - d).normalize()); } }
    for (let s = 58; s < p.comp - 25; s += 62) { let q = s; while (p.coisas.some((c) => Math.abs(c.s - q) < 4)) q += 3; poe('pista_arco', ponto(p, q)); } for (let s = 9; s < p.comp - 4; s += 13) for (const l of [-4.1, 4.1]) poe('pista_marco', ponto(p, s + (l > 0 ? 6 : 0), l));
    this.bichos = this.c.rivais.map((r) => { const m = montaria(r.d.monta), cav = new Cavalgada(this.j.cena, m, r.d.pelo), b = boneco(r.d); this.j.cena.add(b.grupo); const q = ponto(p, r.s, r.lado); return { r, cav, b, e: { x: q.x, z: q.z, y: altura(q.x, q.z), r: q.r, vel: 0 } }; });
  }
  _limpa() { for (const x of this.pecas) x.o.removeFromParent(); this.pecas = []; for (const x of this.bichos) { x.cav.sair(); x.b.limpar?.(); x.b.grupo.removeFromParent(); } this.bichos = []; }
  sair(texto = 'Você saiu da corrida') { if (!this.c) return; const j = this.j, era = this.ativa; if (era && this.sala) this._manda('fora'); this.c = null; this.sala = null; this._limpa(); if (this.emprestada) { this.emprestada = false; j.desmontar(); } document.body.classList.remove('correndo'); if (era && texto) j.ui.aviso(texto); j.ui.marcar(); }
  parar() { document.body.classList.remove('correndo'); this.c = null; this.sala = null; this.emprestada = false; this._limpa(); }
  /** Direcao da camera: olha a pista um pouco adiante, menos quando a pessoa mexe nela. */
  _camera(dt) { const j = this.j; if (performance.now() - j.ctl.mexeu < 500) return; const a = ponto(this.c.p, this.c.s + 7); j.cam.yaw += atras(j.cam.yaw, a.r) * (1 - exp(-dt * 2.6)); }
  quadro(dt) {
    const j = this.j, e = j.eu, S = this.sala; if (S && !this.c && j.t - S.t > ESPERA) { this.sala = null; j.ui.aviso('A corrida não saiu do lugar'); } if (this.c === null) return; const c = this.c; if (!e.vivo || j.emCena || dentroDeCasa(e.x)) return this.sair();
    if (c.fase !== 'fim') { if (!e.monta) return this.sair(); this._camera(dt); }
    for (const [t, v] of c.passo(dt, e.x, e.z, e.monta?.pulo || 0)) this._evento(t, v); if (!this.c) return;
    for (const b of this.bichos) { const { r, cav, e: q } = b, a = ponto(c.p, r.s, r.lado); if (r.salta) { if (cav.saltar() && dist(q, e) < 14) som('esquiva', dist(q, e)); } q.x = a.x; q.z = a.z; q.y = altura(a.x, a.z); q.r = a.r; q.vel = r.vel; if (r.trope > 0.7 && !b.ai) { b.ai = 1; j.ef.poeira(q.x, q.z, 8, 0.8); som('impacto', dist(q, e)); } if (r.trope <= 0) b.ai = 0; b.b.animar(dt, { vel: 0, monta: cav.atualizar(dt, q, b.b) }); if (r.turbo > 0 && j._q % 3 === 0) j.ef.jato({ x: q.x, y: q.y + 0.4, z: q.z, n: 1, cor: '#ffa04a', vel: 0.7, vida: 0.4, tam: 0.24, grav: 0 }); }
    if (this.bichos.length && j._q % 150 === 0 && c.fase === 'corre') { const b = this.bichos[floor(random() * this.bichos.length)]; if (dist(b.e, e) < 16) j.aventura.dizer(b.e.x + sin(b.e.r) * 5, b.e.y + 2.9, b.e.z + cos(b.e.r) * 5, b.r.d.frases[floor(random() * b.r.d.frases.length)], 1.6); }
    if (j._q % 8 === 0) for (const x of this.pecas) x.o.visible = dist(x, e) < (x.c?.t === 'cenoura' ? 48 : 74); const volta = floor(max(0, c.s) / c.p.comp); for (const x of this.pecas) if (x.c?.t === 'cenoura' && x.o.visible) { const comida = c.pegas.has(volta * c.p.coisas.length + x.c.i); x.o.visible = !comida; x.o.rotation.y += dt * 2.4; x.o.position.y = x.y + 0.12 + sin(j.t * 3 + x.c.i) * 0.1; }
    if (c.turbo > 0) j.ef.jato({ x: e.x, y: e.y + 0.5 + (e.monta?.pulo || 0), z: e.z, n: 2, cor: random() < 0.5 ? '#ffb14a' : '#fff0b0', vel: 0.9, vida: 0.45, tam: 0.26, grav: 0, espalha: 0.4 }); if (c.naLama && j._q % 3 === 0) j.ef.jato({ x: e.x, y: e.y + 0.2, z: e.z, n: 3, cor: '#7a5236', vel: 2, sobe: 2, vida: 0.5, tam: 0.14, brilho: false });
    if (S && j.t - this.mandou > 0.4) { this.mandou = j.t; this._manda('s', round(c.s * 10) / 10, c.tempo ? round(c.tempo * 100) / 100 : 0); } if (c.fase === 'fim' && (this.fimEm ||= j.t + (S ? 14 : 7)) < j.t) this.sair(null);
  }
  _evento(t, v) {
    const j = this.j, e = j.eu, c = this.c;
    if (t === 'conta') { j.ui.banner(String(v), ''); som('pegar'); } if (t === 'ja') { j.ui.banner('Já!', ''); som('sino'); som(e.monta?.m.som); }
    if (t === 'cenoura') { som('nhac'); j.ui.numero(e.x, e.y + 2.2, e.z, 'Cenoura!', 'xp', '#ffb14a'); navigator.vibrate?.(15); } if (t === 'pulou') { j.ui.numero(e.x, e.y + 2.4, e.z, 'Boa!', 'xp', '#a8f08a'); } if (t === 'tropecou') { som('impacto'); j.ef.tremer(0.3); j.ef.poeira(e.x, e.z, 12, 0.9); navigator.vibrate?.(60); } if (t === 'lama') som('mergulho');
    if (t === 'chegou') document.body.classList.remove('correndo'); if (t === 'volta') { som('anelc'); j.ui.aviso(v === c.D.voltas ? 'Última volta!' : `Volta ${v} de ${c.D.voltas}`, 'bom'); } if (t === 'fora') j.ui.aviso('Volte para a pista!', 'ruim'); if (t === 'rival' && c.fase === 'corre') j.ui.aviso(`${RIVAIS[v].nome} chegou`); if (t === 'chegou') this._chegou(v);
  }
  _chegou(lugar) {
    const j = this.j, h = j.heroi, c = this.c, e = j.eu, com = c.amigos.size > 0; som(lugar === 1 ? 'raro' : 'missao'); som('torcida'); const cs = ['#ff5a4a', '#ffd23a', '#4fb8ff', '#8ae05a']; for (let i = 0; i < 8; i++) j.apos(i * 0.12, () => j.ef.explosao(e.x + (random() - 0.5) * 7, e.y + 3 + random() * 2, e.z + (random() - 0.5) * 7, 1.5, cs[i % 4]));
    let linha; if (com) { this._manda('s', round(c.s * 10) / 10, round(c.tempo * 100) / 100); const p = chegouComAmigos(h, lugar, c.gente); if (p.ouro) j.dar({ ouro: round(p.ouro * j.ficha.ouro) }); const t = h.corridas.t[c.id]; if (!t || c.tempo < t) h.corridas.t[c.id] = round(c.tempo * 100) / 100; linha = dizTempo(c.tempo); }
    else { const r = chegou(h, c.id, lugar, c.tempo); if (r.ouro) j.dar({ ouro: round(r.ouro * j.ficha.ouro) }); if (r.pontos) j.pontuar(r.pontos); linha = `${dizTempo(c.tempo)}${r.recorde ? ' · seu recorde' : ''}${r.nova ? ` · medalha de ${MEDALHAS[lugar].toLowerCase()}` : ''}`; if (r.sela) j.apos(3.4, () => { som('nivel'); j.ui.banner('Sela dourada!', 'Ouro nas cinco pistas. Ela já está no seu bicho'); j.rede.anunciar(); }); }
    j.ui.banner(`${lugar}º lugar`, linha); if (lugar <= 3 && !com) j.progresso('correr', c.id); if (lugar === 1 && !com) j.progresso('vencer', c.id); j.salvar(); j.ui.marcar();
  }
  // ================================================================ com amigos
  _manda(...d) { if (this.sala) this.j.rede.enviar('fx', { k: 'cr', d: [d[0], this.sala.n, ...d.slice(1)] }); }
  nome(id) { return id === this.j.eu.id ? this.j.heroi.nome : this.j.outros.get(id)?.info?.nome || 'Alguém'; }
  chamar(id) { const j = this.j, nao = this.impede(id); if (nao) return j.ui.aviso(nao, 'ruim'); this.sala = { id, n: floor(random() * 1e9), dono: j.eu.id, gente: [j.eu.id], t: j.t }; this._manda('chama', id); som('sino'); j.ui.aviso('Convite enviado para a sala', 'bom'); }
  aceitar(c) { const j = this.j, l = LARGADAS.find((x) => x.id === c.pista), nao = this.impede(c.pista); if (nao) return j.ui.aviso(nao, 'ruim'); this.sala = { id: c.pista, n: c.n, dono: c.id, gente: [c.id, j.eu.id], t: j.t }; if (dist(l, j.eu) > 12) { const v = vaga(tracado(c.pista), 7); j.irPara(v.x, v.z); j.eu.r = v.r; j.cam.yaw = v.r + PI; } this._manda('entra'); j.ui.aviso('Você está na largada. Espere o sinal', 'bom'); }
  valendo() { const S = this.sala; if (!S || S.dono !== this.j.eu.id || S.gente.length < 2) return; this._manda('larga', S.gente); if (!this.largar(S.id, S.gente)) this.sala = null; }
  desistir() { if (this.sala) { this._manda('fora'); this.sala = null; } }
  /** Tudo que chega aqui veio de outra pessoa: so passa o que faz sentido. */
  remoto(d, o) {
    if (!Array.isArray(d) || !Number.isInteger(d[1])) return; const j = this.j, S = this.sala, [t, n] = d;
    if (t === 'chama') { if (!pista(d[2]) || this.c || S || j.social.ocupado() || j.social.convite || !j.eu.vivo || j.emCena || j.palco.ativa || (this.surdo?.[o.id] || 0) > j.t) return; (this.surdo ||= {})[o.id] = j.t + 12; j.social.convite = { tipo: 'corrida', id: o.id, t: j.t, pista: d[2], n }; j.ui.convite({ nome: this.nome(o.id), texto: `chamou para a corrida: ${PISTAS[d[2]].nome}`, tipo: 'corrida' }); som('sino'); return; }
    if (!S || S.n !== n) return; const c = this.c;
    if (t === 'entra' && S.dono === j.eu.id && !c && !S.gente.includes(o.id) && S.gente.length < CABE) { S.gente.push(o.id); S.t = j.t; som('pegar'); j.ui.aviso(`${this.nome(o.id)} está na largada`, 'bom'); j.ui.refaz = true; }
    if (t === 'larga' && S.dono === o.id && !c && Array.isArray(d[2])) { const l = [...new Set(d[2].filter((k) => k === j.eu.id || j.outros.has(k)))].slice(0, CABE); if (l.includes(j.eu.id) && l.includes(o.id) && !this.largar(S.id, l)) this.sala = null; }
    if (t === 's' && c) { const a = c.amigos.get(o.id), s = +d[2], q = +d[3]; if (a && Number.isFinite(s)) { if (!a.tempo) a.s = min(c.total + 5, max(-12, min(s, a.s + 12 * (j.t - (a.em ?? j.t - 8)) + 8))); a.em = j.t; if (Number.isFinite(q) && q >= tempoMinimo(S.id) * 0.98 && a.s >= c.total - 12 && !a.tempo) { a.tempo = q; if (c.fase === 'corre') j.ui.aviso(`${this.nome(o.id)} chegou`); } } }
    if (t === 'fora') this.saiu(o.id);
  }
  saiu(id) { const S = this.sala; if (!S) return; S.gente = S.gente.filter((k) => k !== id); this.c?.amigos.delete(id); if (S.dono === id && !this.c) { this.sala = null; this.j.ui.aviso('A corrida foi cancelada'); } this.j.ui.refaz = true; }
  // ================================================================ placar em cima da tela
  desenha(ui, T) {
    const c = this.c; if (!c) return; const deit = document.body.classList.contains('deitado') && ui.toque, y = deit ? 118 : 138, x = (deit ? 118 : 150) + (deit ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sf-l')) || 0 : 0); if (c.fase === 'fim') return; T(`${c.lugar}º`, x - 42, y, deit ? 40 : 50, c.lugar === 1 ? '#ffd23a' : '#fff', 800, 7); T(`de ${c.gente}`, x - 42, y + 18, 13.5, '#ffe7c0', 700, 4); T(dizTempo(max(0, c.t)), x + 40, y - 12, deit ? 19 : 22, '#fff', 800, 5); T(c.D.voltas > 1 ? `volta ${c.volta}/${c.D.voltas}` : 'uma volta', x + 40, y + 6, 13.5, '#ffe7c0', 700, 4);
    const g = ui.g, w = 108, k = max(0, min(1, c.s / c.total)); g.fillStyle = 'rgba(20,14,10,.55)'; g.beginPath(); g.roundRect(x - w / 2, y + 27, w, 6, 3); g.fill(); g.fillStyle = '#ffb14a'; g.beginPath(); g.roundRect(x - w / 2, y + 27, max(6, w * k), 6, 3); g.fill(); for (const r of [...c.rivais, ...c.amigos.values()]) { g.beginPath(); g.arc(x - w / 2 + w * max(0, min(1, r.s / c.total)), y + 30, 4, 0, 7); g.fillStyle = r.d?.ap[3] || '#7fd0ff'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#1b1613'; g.stroke(); }
    if (c.fora) T('Volte para a pista!', innerWidth / 2, innerHeight * 0.36, 24, '#ff9a7a', 800, 6); if (c.turbo > 0) { g.fillStyle = '#ff8a2c'; g.beginPath(); g.roundRect(x - w / 2, y + 37, w * (c.turbo / TURBO.dura), 4, 2); g.fill(); }
  }
  /** Linha da pista no minimapa. */
  mapinha(g, P) { const id = this.c?.id || this.sala?.id; if (!id) return; const p = tracado(id); g.beginPath(); p.l.forEach(([x, z], i) => { if (i % 2) return; const q = P(x, z); if (i) g.lineTo(...q); else g.moveTo(...q); }); g.closePath(); g.lineWidth = 6; g.strokeStyle = '#ffb14a'; g.lineJoin = 'round'; g.stroke(); for (const b of this.bichos) { const q = P(b.e.x, b.e.z); g.beginPath(); g.arc(q[0], q[1], 7, 0, 7); g.fillStyle = b.r.d.ap[3]; g.fill(); } }
}
