// O Largo da Festa na cena (`jogo.festa`): enfeites da epoca, a chuva de prendas (sozinho ou com quem estiver na roda), fitinhas, foguetes e o espetaculo de hora em hora. Regras em estacoes.js; painel em telaFesta.js.
import * as THREE from 'three';
import { som } from './audio.js';
import { ALTO, Chuva, ESTACOES, LARGO, MASTROS, ORDEM_FESTAS, PALCO, acabou, diaDaFesta, festaDe, fitaDaLuta, foguetesDaRede, jogadasHoje, onde } from './estacoes.js';
import { LAMPIOES } from './historia/lugares.js';
import { criarObjeto } from './modelos.js';
import { altura, dentroDeCasa } from './terreno.js';

const { sin, cos, hypot, min, max, random, floor, round, PI } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z), LONGE = 95, VEL = 6.6, COR = { bom: '#ffffff', ouro: '#ffd23a', ruim: '#ff4a3a' }, CENTRO = { x: LARGO.x, z: LARGO.z };
const DISCO = new THREE.CircleGeometry(1, 20).rotateX(-PI / 2), ARO = new THREE.RingGeometry(0.88, 1, 26).rotateX(-PI / 2);
const cinza = (n) => { let s = n | 0; return () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; }; };
export class Festa {
  constructor(jogo) { this.j = jogo; this.grupo = new THREE.Group(); this.grupo.visible = false; jogo.cena.add(this.grupo); this.lacos = new THREE.Group(); jogo.cena.add(this.lacos); this.c = null; this.v = new Map(); this.placar = new Map(); this.fogos = []; }
  get id() { return this.forca || (this._id ||= festaDe()); }
  get ativa() { return !!this.c; }
  get perto25() { return dist(CENTRO, this.j.eu) < 25; }
  velocidade() { return this.c ? VEL : null; }
  perto(por) {
    const j = this.j; if (this.c || dentroDeCasa(j.eu.x) || dist(CENTRO, j.eu) > 16) return; const E = ESTACOES[this.id];
    por(CENTRO, LARGO.raio - 1, `Brincar: ${E.chuva}`, () => this.comecar(), 7); if (j.heroi.festa.fog) por(PALCO, 4.6, `Soltar foguete (${j.heroi.festa.fog})`, () => this.soltar(), 7);
  }
  impede() { const j = this.j, e = j.eu; return this.c ? 'A chuva já começou' : !e.vivo || j.emCena || j.social.duelo || j.voo.n || j.mar.abordo || e.nada || j.corre.ativa || j.decorar.ativo ? 'Agora não dá' : dist(CENTRO, e) > 16 ? 'Venha para o meio do largo' : null; }
  /** Comeca uma rodada. Sem `semente`, foi a pessoa que chamou e quem estiver na roda entra junto. */
  comecar(semente = null, id = this.id) {
    const j = this.j, nao = this.impede(); if (nao) { if (semente === null) { som('erro'); j.ui.aviso(nao, 'ruim'); } return false; } const chamou = semente === null; semente ??= floor(random() * 1e6); if (chamou) j.rede.enviar('fx', { k: 'fe', d: [ORDEM_FESTAS.indexOf(id), semente, -1] });
    j.ui.fechar(); j.desmontar(); j.pesca.parar(); this.placar.clear(); this.c = new Chuva(id, semente); this.semente = semente; this.mandou = 0; this.cam = { d: j.cam.dist, a: j.cam.alt, k: 0 }; document.body.classList.add('chovendo'); const E = ESTACOES[id]; j.ui.banner(E.chuva, E.dica); som('sino'); j.apos(0.4, () => som('torcida', 8)); return true;
  }
  sair(porque) { if (!this.c) return; this.c = null; if (this.cam) { this.j.cam.dist = this.cam.d; this.j.cam.alt = this.cam.a; this.cam = null; } this._limpa(); document.body.classList.remove('chovendo'); if (porque) this.j.ui.aviso(porque, 'ruim'); }
  _limpa() { for (const q of this.v.values()) { q.o.removeFromParent(); q.s.removeFromParent(); q.a.removeFromParent(); } this.v.clear(); }
  _nasce(g) {
    const E = ESTACOES[this.c.id], o = criarObjeto(`cai_${E[g.k]}`), mat = (this.mats ||= Object.fromEntries(Object.entries(COR).map(([k, cor]) => [k, [0.42, 0.95].map((opacity) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity, depthWrite: false }))]))), s = new THREE.Mesh(DISCO, mat[g.k][0]), a = new THREE.Mesh(ARO, mat[g.k][1]);
    o.scale.setScalar(g.k === 'ouro' ? 1.35 : 1.1); s.renderOrder = a.renderOrder = 3; this.grupo.add(o, s, a); this.v.set(g.n, { o, s, a, g, r: random() * 6 });
  }
  _tira(g) { const q = this.v.get(g.n); if (q) { q.o.removeFromParent(); q.s.removeFromParent(); q.a.removeFromParent(); this.v.delete(g.n); } }
  _joga(dt) {
    const j = this.j, e = j.eu, c = this.c, E = ESTACOES[c.id], p = { x: e.x - LARGO.x, z: e.z - LARGO.z }; if (!e.vivo || j.emCena || j.social.duelo) return this.sair(); if (hypot(p.x, p.z) > LARGO.raio + 8) return this.sair('Você saiu do largo');
    if (this.cam?.k < 1) { const k = (this.cam.k = min(1, this.cam.k + dt / 1.4)), s = k * k * (3 - 2 * k); j.cam.dist = this.cam.d + (12.5 - this.cam.d) * s; j.cam.alt = this.cam.a + (0.78 - this.cam.a) * s; }
    for (const v of c.passo(dt, p)) {
      if (v.e === 'nasceu') { this._nasce(v.g); continue; } if (v.e === 'fim') { this._fim(); return; } if (v.e === 'quica') { som('pulo', 4); continue; } this._tira(v.g); const x = LARGO.x + v.o.x, z = LARGO.z + v.o.z, y = altura(x, z) + min(1.6, v.o.y);
      if (v.e === 'caiu') { if (v.g.k !== 'ruim') j.ef.poeira(x, z, 4, 0.35, '#d8cbb0'); continue; } if (v.e === 'ruim') { som('erro'); som('impacto'); j.ef.tremer(0.35); e.baque = 1; j.ef.jato({ x, y, z, n: 18, cor: '#5a4a52', vel: 3, sobe: 2, vida: 0.7, tam: 0.22, brilho: false }); if (v.v) j.ui.numero(x, y + 0.9, z, `-${v.v}`, 'xp', '#ff7a5a'); continue; }
      som(v.e === 'ouro' ? 'raro' : 'nota', 0, v.e === 'ouro' ? undefined : { n: [0, 2, 4, 7, 9, 12, 14, 16][min(7, c.seguida % 8)] }); j.ui.numero(x, y + 0.9, z, `+${v.v}`, 'xp', v.e === 'ouro' ? '#ffd23a' : c.vezes > 1 ? '#ffb14a' : '#fff'); j.ef.jato({ x, y, z, n: v.e === 'ouro' ? 26 : 10, cor: v.e === 'ouro' ? '#ffd76a' : E.cores[v.g.n % 3], vel: 2.6, sobe: 2, vida: 0.7, tam: 0.18 });
    }
    for (const q of this.v.values()) {
      const o = onde(q.g, c.t), x = LARGO.x + o.x, z = LARGO.z + o.z, y = altura(x, z), k = min(1, o.y / ALTO); q.o.position.set(x, y + 0.55 + o.y, z); q.o.rotation.y = q.r + c.t * (q.g.k === 'ouro' ? 3 : 1.4); q.o.rotation.z = ESTACOES[c.id].cisma === 'vento' && q.g.k !== 'ruim' ? sin(c.t * 3 + q.r) * 0.7 : 0;
      q.s.position.set(x, y + 0.05, z); q.s.scale.setScalar(0.95 * (1 - k * 0.75)); q.a.position.set(x, y + 0.055, z); q.a.scale.setScalar(q.g.pulou ? 0.8 : 0.95 + k * 1.1); if (q.g.dx !== undefined && !q.trocou && (q.g.t - c.t) / q.g.q < 0.5) { q.trocou = true; som('esquiva', 5); j.ef.jato({ x, y: y + o.y, z, n: 9, cor: '#c9a8ff', vel: 2, vida: 0.5, tam: 0.25, grav: 0 }); }
    }
    if ((this.mandou += dt) > 1.5) { this.mandou = 0; j.rede.enviar('fx', { k: 'fe', d: [ORDEM_FESTAS.indexOf(c.id), this.semente, c.pontos] }); }
  }
  _fim() {
    const j = this.j, h = j.heroi, c = this.c, E = ESTACOES[c.id]; j.rede.enviar('fx', { k: 'fe', d: [ORDEM_FESTAS.indexOf(c.id), this.semente, c.pontos] }); const r = acabou(h, c.id, c.pontos, diaDaFesta()), l = [...this.placar].sort((a, b) => b[1] - a[1]), lugar = 1 + l.filter(([, p]) => p > c.pontos).length; this.sair();
    j.ui.banner(r.recorde ? `${c.pontos} pontos: recorde seu!` : `${c.pontos} pontos`, `${c.pegou} de ${c.total}${l.length ? ` · ${lugar}º lugar na roda` : ''}${r.fitas ? ` · +${r.fitas} fitinhas` : ''}`); som(r.recorde || (l.length && lugar === 1) ? 'missao' : 'moeda'); if (r.fitas) j.ui.ganho(`+${r.fitas} fitinhas`, '#7ac8ff');
    if (c.pontos > 0) { j.progresso('brincar', c.id); j.dar({ xp: round(c.pontos * (1 + h.nivel * 0.35)) }); j.pontuar(min(12, round(c.pontos / 10))); } if (r.recorde) for (let i = 0; i < 3; i++) j.apos(0.5 + i * 0.4, () => this.foguete(PALCO.x + (i - 1) * 7, PALCO.z - 26, floor(random() * 1e5), PALCO, 11)); if (jogadasHoje(h, diaDaFesta()) === 5) j.ui.aviso('A partir de agora a chuva rende menos fitinhas até amanhã', null); j.salvar(); j.ui.marcar();
  }
  /** Quem cai na briga larga fitinha. */
  venceu(d) { const f = this.j.heroi.festa, n = fitaDaLuta(d); if (!n) return; f.fitas = min(9999, f.fitas + n); this.j.ui.ganho(n > 1 ? `+${n} fitinhas` : '+1 fitinha', '#7ac8ff'); }

  // ---------------------------------------------------------------- foguetes
  soltar() { const j = this.j, h = j.heroi, e = j.eu; if (!h.festa.fog || dentroDeCasa(e.x) || j.social.duelo || !e.vivo) { som('erro'); return j.ui.aviso(h.festa.fog ? 'Foguete, só do lado de fora' : 'Compre foguetes na barraca da festa', 'ruim'); } h.festa.fog--; j._agir('beber', 0.5, () => { const a = j.cam.yaw + PI + (random() - 0.5) * 0.4, d = [+(e.x + sin(a) * 25).toFixed(1), +(e.z + cos(a) * 25).toFixed(1), floor(random() * 1e5)]; this.foguete(...d, e); this._olha(); j.rede.enviar('fx', { k: 'fs', d }); j.salvar(); }); }
  /** Estoura em cima de (x, z); sai de `de` ou do chao ali embaixo. A mesma semente da o mesmo foguete para todo mundo. */
  foguete(x, z, semente, de = null, alto = 0) { if (this.fogos.length > 14) return; const r = cinza(semente), o = criarObjeto('largo_foguete'), p = de ? { x: de.x, z: de.z } : { x: x + (r() - 0.5) * 5, z: z + (r() - 0.5) * 5 }, y = altura(p.x, p.z); r(); this.j.cena.add(o); o.rotation.z = -(x - p.x) * 0.02; o.rotation.x = (z - p.z) * 0.02; this.fogos.push({ o, x: p.x, z: p.z, y, t: 0, sobe: alto || 9 + r() * 4, dx: x - p.x, dz: z - p.z, r }); som('foguete', dist(p, this.j.eu) * 0.4); }
  /** Baixa a camera um instante para o ceu caber na tela. */
  _olha() { const c = this.j.cam; this.olho = { a: c.alt, k: 0 }; }
  _estoura(f) {
    const j = this.j, c = ESTACOES[this.id].cores, tipo = floor(f.r() * 3), x = f.x + f.dx, z = f.z + f.dz, y = f.y + f.sobe, cor = c[floor(f.r() * 3)], cor2 = c[floor(f.r() * 3)], d = dist({ x, z }, j.eu); som('estouro', d * 0.4); j.ef.piscar(x, y, z, cor, 60); const n = 54;
    for (let i = 0; i < n; i++) { const a = f.r() * PI * 2, b = Math.acos(2 * f.r() - 1), v = tipo === 1 ? 6.5 : 4 + f.r() * 4, vx = tipo === 2 ? cos(a) * v * 1.2 : sin(b) * cos(a) * v, vy = tipo === 2 ? (f.r() - 0.5) * 1.2 : cos(b) * v, vz = tipo === 2 ? sin(a) * v * 1.2 : sin(b) * sin(a) * v; const g = { x, y, z, vx, vy: vy + 1, vz, vida: 1.3 + f.r() * 0.7, ...this._cor(i % 3 ? cor : cor2), grav: 2.6, freio: 1.1 }; j.ef.solida.por({ ...g, tam: 0.46 }); if (i % 2) j.ef.luz.por({ ...g, tam: 0.7 }); }
  }
  _cor(c) { const q = (this.c3 ||= new THREE.Color()).set(c); return { r: q.r, g: q.g, b: q.b }; }
  _foguetes(dt) {
    if (this.olho) { const q = this.olho, c = this.j.cam; q.k += dt; if (this.c || q.k > 3.4) this.olho = null; else if (q.k < 0.7) c.alt += (0.09 - c.alt) * min(1, dt * 6); else if (q.k > 2.7) c.alt += (q.a - c.alt) * min(1, dt * 6); }
    for (const f of [...this.fogos]) { f.t += dt; const k = min(1, f.t / 1.1), s = 1 - (1 - k) ** 2; f.o.position.set(f.x + f.dx * s, f.y + 0.5 + f.sobe * s, f.z + f.dz * s); if (random() < dt * 40) this.j.ef.jato({ x: f.o.position.x, y: f.o.position.y - 0.5, z: f.o.position.z, n: 1, cor: '#ffc86a', vel: 0.4, sobe: -0.6, vida: 0.5, tam: 0.2, grav: 1 }); if (k >= 1) { f.o.removeFromParent(); this.fogos.splice(this.fogos.indexOf(f), 1); this._estoura(f); } }
    const q = new Date(), hora = q.getHours(), seg = q.getMinutes() * 60 + q.getSeconds(); if ((seg < 40 || this.show > this.j.t) && dist(CENTRO, this.j.eu) < 80 && !this.c) { if (this.avisou !== hora) { this.avisou = hora; if (seg < 40) this.j.ui.banner(ESTACOES[this.id].grito, 'De hora em hora tem foguetório no largo'); } const passo = floor(seg / 1.5); if (passo !== this.passo) { this.passo = passo; const r = cinza(hora * 977 + passo * 131); r(); this.foguete(PALCO.x + (r() - 0.5) * 34, PALCO.z - 28 - r() * 10, floor(r() * 1e5), { x: PALCO.x + (r() - 0.5) * 6, z: PALCO.z - 3 }, 9 + r() * 7); } }
  }
  remoto(m, o) {
    if (m.k === 'fs') { const d = foguetesDaRede(m.d); if (d && dist({ x: d[0], z: d[1] }, this.j.eu) < 120) this.foguete(...d); return; }
    const d = m.d; if (!Array.isArray(d) || !Number.isInteger(d[0]) || !ORDEM_FESTAS[d[0]] || !Number.isInteger(d[1]) || d[1] < 0 || d[1] > 1e6 || !Number.isInteger(d[2]) || d[2] < -1 || d[2] > 999) return; if (d[2] === -1) { if (!this.c && !this.j.ui.aberto && dist(CENTRO, this.j.eu) < LARGO.raio + 2) { if (this.comecar(d[1])) this.j.ui.aviso(`${o.info?.nome || 'Alguém'} chamou a chuva!`, 'bom'); } return; }
    if (this.c && this.semente === d[1] && this.placar.size < 9) this.placar.set(o.info?.nome || 'Alguém', d[2]);
  }

  // ---------------------------------------------------------------- enfeites
  _montar() {
    const id = this.id; if (this.feito === id) return; this.feito = id; for (const g of [this.enfeites, ...this.lacos.children]) g?.removeFromParent(); const g = (this.enfeites = new THREE.Group()), y = (p) => altura(p.x, p.z); this.grupo.add(g);
    const o = criarObjeto(`festa_${id}_grande`); o.position.set(PALCO.x, y(PALCO) + (['natal', 'folhas', 'junina', 'saci', 'flores'].includes(id) ? 0 : 0.36), PALCO.z); o.rotation.y = PALCO.r; g.add(o); this.grande = o;
    MASTROS.forEach((a, i) => { const b = MASTROS[(i + 1) % MASTROS.length], v = criarObjeto(`festa_${id}_varal`), dx = b.x - a.x, dz = b.z - a.z; v.position.set((a.x + b.x) / 2, (y(a) + y(b)) / 2, (a.z + b.z) / 2); v.rotation.y = -Math.atan2(dz, dx); g.add(v); });
    this.lacos.clear(); for (const l of LAMPIOES) { const q = criarObjeto(`festa_${id}_laco`); q.position.set(l.x, y(l) + 1.75, l.z); q.rotation.y = Math.atan2(-l.x, -l.z); this.lacos.add(q); }
  }
  /** O ar da epoca: neve de papel, confete, folha seca, faisca, petala, vaga-lume. */
  _ar(dt) {
    const j = this.j, d = dist(CENTRO, j.eu); if (d > 40) return; const id = this.id, n = { natal: 14, carnaval: 10, folhas: 7, junina: 8, flores: 8, saci: 7 }[id]; if (random() > dt * n) return; const a = random() * PI * 2, r = 12 * Math.sqrt(random()), c = ESTACOES[id].cores[floor(random() * 3)];
    if (id === 'junina') j.ef.jato({ x: PALCO.x + random() - 0.5, y: altura(PALCO.x, PALCO.z) + 2, z: PALCO.z + random() - 0.5, n: 1, cor: '#ffb05a', vel: 0.6, sobe: 1.6, vida: 1.8, tam: 0.14, grav: -0.8 }); else if (id === 'saci') j.ef.jato({ x: LARGO.x + sin(a) * r, y: altura(LARGO.x, LARGO.z) + 0.4 + random() * 2, z: LARGO.z + cos(a) * r, n: 1, cor: '#b8ff8a', vel: 0.3, sobe: 0.2, vida: 2.4, tam: 0.16, grav: -0.05 });
    else j.ef.jato({ x: LARGO.x + sin(a) * r, y: altura(LARGO.x, LARGO.z) + 6, z: LARGO.z + cos(a) * r, n: 1, cor: id === 'natal' ? '#ffffff' : c, vel: 0.5, sobe: -0.3, vida: 4.4, tam: id === 'natal' ? 0.13 : 0.2, grav: 0.35, brilho: id === 'natal' });
  }
  quadro(dt) {
    const j = this.j, d = dist(CENTRO, j.eu), fora = !dentroDeCasa(j.eu.x) && j.eu.x < 1000; if (j._q % 900 === 0) this._id = null; this.grupo.visible = fora && d < LONGE; this.lacos.visible = fora; if (j._q % 30 === 0 || this.c) this._montar();
    if (this.c) this._joga(dt); if (this.grupo.visible) { this._ar(dt); if (this.id === 'carnaval' && this.grande) { this.grande.rotation.y = sin(j.t * 1.6) * 0.5; this.grande.rotation.z = sin(j.t * 3.2) * 0.05; } } this._foguetes(dt);
  }
  parar() { this.sair(); for (const f of this.fogos) f.o.removeFromParent(); this.fogos = []; }
  /** Placar da rodada. */
  desenha(ui, T) {
    const c = this.c; if (!c) return; const deit = document.body.classList.contains('deitado') && ui.toque, y = deit ? 118 : 138, x = (deit ? 70 : 96) + (deit ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sf-l')) || 0 : 0), g = ui.g; T(`${c.pontos}`, x, y, deit ? 38 : 48, '#fff', 800, 7); T(c.vezes > 1 ? `×${c.vezes}` : 'pontos', x, y + 18, c.vezes > 1 ? 19 : 13.5, c.vezes > 1 ? '#ffb14a' : '#ffe9c0', 800, 5);
    const w = 96, k = c.falta / 45.2; g.fillStyle = 'rgba(20,14,10,.55)'; g.beginPath(); g.roundRect(x - w / 2, y + 27, w, 7, 3); g.fill(); g.fillStyle = k < 0.2 ? '#ff7a4a' : '#7ac8ff'; g.beginPath(); g.roundRect(x - w / 2, y + 27, max(7, w * min(1, k)), 7, 3); g.fill(); [...this.placar].sort((a, b) => b[1] - a[1]).slice(0, 5).forEach(([n, p], i) => T(`${n} ${p}`, x, y + 54 + i * 17, 13.5, '#ffe9c0', 700, 4)); if (c.t < 2.6) T(`${Math.ceil(2.8 - c.t)}`, innerWidth / 2, innerHeight * 0.4, 70, '#ffd23a', 800, 9);
  }
}
