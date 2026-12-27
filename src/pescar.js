// A pescaria na cena: arremesso, boia, sombra, linha, briga e o peixe na mao. Quem decide e pesca.js. Aqui tambem aparece a pescaria dos outros.
import * as THREE from 'three';
import { som } from './audio.js';
import { etiqueta } from './controles.js';
import { MATERIAIS } from './dados.js';
import { criarObjeto, matFosco, temPeca } from './modelos.js';
import { ORDEM_PEIXES, PEIXES, Pescaria, TRALHAS, aguaEm, especies, estrelasDo, faltaPara, forcaDo, guardar, lanceEm, parteDoDia, xpDoPeixe } from './pesca.js';
import { PESSOAS } from './historia/pessoas.js';
import { ativas, etapaDe } from './missoes.js';
import { AGUA, altura, dentroDeCasa } from './terreno.js';

const { min, max, sin, cos, hypot, atan2, PI, random, exp } = Math, limitar = (v, a, b) => max(a, min(b, v)), VOA = 0.62, PONTOS = 16;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _f1 = new THREE.Vector3(), _f2 = new THREE.Vector3(), _f3 = new THREE.Vector3();
const SOMBRA = new THREE.CircleGeometry(1, 14).rotateX(-PI / 2);

/** A linha: uma fita fina virada para a camera, que pende quando esta frouxa. */
class Fio {
  constructor(pai) { const g = new THREE.BufferGeometry(), i = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PONTOS * 6), 3)); for (let k = 0; k < PONTOS - 1; k++) i.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); g.setIndex(i); this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#fffbe8', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })); this.m.frustumCulled = false; pai.add(this.m); }
  por(de, ate, folga, cam, cor) {
    const p = this.m.geometry.attributes.position; for (let k = 0; k < PONTOS; k++) { const t = k / (PONTOS - 1); _f1.lerpVectors(de, ate, t); _f1.y -= folga * 4 * t * (1 - t); _f2.subVectors(ate, de); _f3.subVectors(cam, _f1); _f2.cross(_f3).normalize().multiplyScalar(0.005 + _f3.length() * 0.0011); p.setXYZ(k * 2, _f1.x + _f2.x, _f1.y + _f2.y, _f1.z + _f2.z); p.setXYZ(k * 2 + 1, _f1.x - _f2.x, _f1.y - _f2.y, _f1.z - _f2.z); }
    p.needsUpdate = true; if (cor) this.m.material.color.set(cor); this.m.visible = true;
  }
  tirar() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); }
}
/** Boia, linha e sombra de uma pessoa pescando: eu ou um amigo. */
class Linha {
  constructor(jogo, dono, l) {
    this.j = jogo; this.dono = dono; this.l = l; this.t = 0; this.pai = jogo.mundo.pai(l.x); this.fio = new Fio(this.pai); this.boia = criarObjeto('boia', null, { material: matFosco }); this.boia.scale.setScalar(1.15); this.pai.add(this.boia); this.fundo = 0; this.salta = 0; this.verga = 0;
    this.sombra = new THREE.Mesh(SOMBRA, new THREE.MeshBasicMaterial({ color: '#0b1c28', transparent: true, opacity: 0, depthWrite: false })); this.sombra.visible = false; this.pai.add(this.sombra); this.ponta(_d); this.x = _d.x; this.y = _d.y; this.z = _d.z;
  }
  /** Nivel de cada agua. No ceu, a boia fica pendurada no vazio. */
  nivel(x, z) { const a = this.l.agua; return a === 'ceu' ? this.dono.y - 2.1 + sin(this.t * 1.3) * 0.14 : a === 'fogo' ? altura(x, z) + 0.12 : a === 'mar' || a === 'ilhas' || a === 'gelo' ? this.j.mar.tona(x, z) : AGUA + sin(this.t * 2.1 + x) * 0.03; }
  ponta(v) { const m = this.dono.b.malhasF?.[0]; if (m) { m.updateWorldMatrix(true, false); return v.set(0, ((this.dono.b.vara || 1) === 4 ? 1.85 : 1.75) - this.verga ** 2 * 0.35, this.verga).applyMatrix4(m.matrixWorld); } return v.set(this.dono.x + sin(this.dono.r) * 1.2, this.dono.y + 1.6, this.dono.z + cos(this.dono.r) * 1.2); }
  quadro(dt, { fase, dist = 1, tensao = 30, briga = 0, lado = 0, cor = null, chega = 0, peixe = 0 }) {
    const l = this.l, d = this.dono; this.t += dt; this.ponta(_d); let x = l.x, z = l.z; const n = this.nivel(x, z);
    if (fase === 'voa') { const k = limitar((this.t - 0.34) / (VOA - 0.34), 0, 1); if (!k) { x = _d.x; z = _d.z; this.y = _d.y - 0.5; } else { x = _d.x + (l.x - _d.x) * k; z = _d.z + (l.z - _d.z) * k; this.y = _d.y + (n - _d.y) * k + sin(k * PI) * 1.4; } }
    else if (fase === 'luta') { const q = 0.16 + 0.84 * limitar(dist, 0, 1.15), dx = l.x - d.x, dz = l.z - d.z, m = hypot(dx, dz) || 1; this.lado = (this.lado || 0) + (lado - (this.lado || 0)) * min(1, dt * 4); x = d.x + dx * q + (-dz / m) * this.lado; z = d.z + dz * q + (dx / m) * this.lado; if (l.agua !== 'ceu' && !aguaEm(x, z)) { const b = max(q, 2.2 / m); x = d.x + dx * b; z = d.z + dz * b; } this.fundo += ((briga > 0 ? 0.22 : 0.1) - this.fundo) * min(1, dt * 8); this.y = this.nivel(x, z) - this.fundo + sin(this.t * 21) * 0.03 * (briga > 0 ? 2 : 1); }
    else { this.fundo += ((fase === 'fisga' ? 0.34 : 0) + this.salta - this.fundo) * min(1, dt * 14); this.salta *= exp(-dt * 7); this.y = n - this.fundo; }
    this.x = x; this.z = z; this.boia.position.set(x, this.y, z); this.boia.rotation.set(fase === 'luta' ? 0.7 : sin(this.t * 1.7) * 0.13, 0, fase === 'luta' ? 0 : cos(this.t * 1.4) * 0.12); this.boia.visible = fase !== 'fisga' || this.t % 0.16 < 0.1; _c.set(x, this.y + 0.13, z); this.fio.por(_d, _c, fase === 'luta' ? max(0, 0.5 - tensao / 110) : fase === 'voa' ? 0.25 : 0.55, this.j.camera.position, cor || '#fffbe8');
    // a sombra rodeia a boia e chega perto na hora de morder; o tamanho conta quem e
    const s = this.sombra, aparece = fase === 'luta' ? 0.42 : fase === 'fisga' ? 0.5 : chega > 0 ? 0.4 * chega : 0; s.visible = aparece > 0.02 && l.agua !== 'ceu'; if (s.visible) { const r = fase === 'espera' ? 0.25 + (1 - chega) * 2.3 : 0, a = this.t * 1.5, t = 0.2 + peixe * 0.13; s.position.set(x + sin(a) * r, this.nivel(x, z) + 0.03, z + cos(a) * r); s.rotation.y = fase === 'espera' ? a + PI : atan2(d.x - x, d.z - z) - PI / 2; s.scale.set(t * 1.9, 1, t * 0.8); s.material.opacity = aparece; }
  }
  tirar() { this.fio.tirar(); this.boia.removeFromParent(); this.sombra.removeFromParent(); this.sombra.material.dispose(); }
}

export class Pescar {
  constructor(jogo) { this.j = jogo; this.p = null; this.linha = null; this.naMao = null; this.festa = 0; this.dedo = false; }
  get h() { return this.j.heroi; }
  get ativa() { return !!this.p; }
  /** Peixe que alguma missao esta pedindo agora, nesta agua. */
  _pedido(agua, hora) { for (const m of ativas(this.h.hist)) { const e = etapaDe(this.h.hist, m.id); if (e?.t === 'pescar' && PEIXES[e.alvo] && PEIXES[e.alvo].agua === agua && (!PEIXES[e.alvo].hora || PEIXES[e.alvo].hora === hora)) return e.alvo; } return null; }
  _lance() { const e = this.j.eu, q = this.j._q; if (this._em !== undefined && q - this._em < 9 && this._ex === e.x && this._er === e.r) return this._l; this._em = q; this._ex = e.x; this._er = e.r; return (this._l = lanceEm(e.x, e.z, e.r)); }
  fogo() { const e = this.j.eu; return !dentroDeCasa(e.x) && this.j.mundo.fontes.find((q) => q.c === '#ffb65c' && !q.apagada && hypot(q.x - e.x, q.z - e.z) < 3.2 && q.y - e.y < 1.5) || null; }
  /** Perto de algum fogo que serve para cozinhar? */
  pertoDoFogo() { const e = this.j.eu, p = PESSOAS.pipoca; return !!this.fogo() || (!dentroDeCasa(e.x) && hypot(p.x - e.x, p.z - e.z) < 6) || (dentroDeCasa(e.x) && !!this.j.lar.temFogao?.()); }
  noLorota() { const p = PESSOAS.lorota, e = this.j.eu; return hypot(p.x - e.x, p.z - e.z) < 7; }
  perto(por) {
    const j = this.j, e = j.eu, p = this.h.pesca; if (!p.vara || this.p || this.festa > j.t || e.nada || e.monta || j.voo.n) return;
    const l = this._lance(); if (l) por({ x: e.x, z: e.z }, 1, faltaPara(p, l.agua) && l.agua === 'fogo' ? 'Pescar na lava' : 'Pescar', () => this.comecar(l), -1.2); const f = this.fogo(); if (f && (Object.keys(p.cesto).length || Object.keys(p.pratos).length)) por(f, 3.2, 'Cozinhar', () => j.ui.abrir('pesca', { aba: 'cozinha', fogo: true }), -0.6);
  }
  comecar(l = this._lance()) {
    const j = this.j, e = j.eu, h = this.h, p = h.pesca; if (!l || this.p || !e.vivo || e.acao || e.dash || e.rola || e.salta || j.social.duelo) return; const f = faltaPara(p, l.agua); if (f) { som('erro'); return j.ui.aviso(f, 'ruim'); }
    const hora = parteDoDia(j.mundo.hora() * 24); this.parar(true); j.desmontar(); e.b.vara = p.vara; e.r = l.r; e.ex = e.ez = 0; this.vira = 1.1; this.p = new Pescaria({ agua: l.agua, vara: p.vara, sorte: j.ficha.sorte, hora, livro: p.livro, alvo: this._pedido(l.agua, hora) }); this.ce = { x: e.x, z: e.z }; this.anda = 0; this.solto = true; this.seg = false; this.manda([+l.x.toFixed(1), +l.z.toFixed(1), 1]); j._agir('lancar', 0.8, () => som('corte')); som('arremesso'); this.linha = new Linha(j, e, l); this._dica();
  }
  manda(d) { this.j.rede.enviar('fx', { k: 'pq', d: [...d, this.h.pesca.vara] }); }
  dica() { const p = this.p; return p ? { voa: 'Lançando…', espera: 'Espere a boia afundar', fisga: 'Fisgar!', luta: 'Segurar para puxar' }[p.fase] || null : null; }
  _dica() { this.j.ui.dica(this.dica()); }
  /** Apertou o botao (atacar, interagir ou o aviso da tela). */
  aperta() {
    const p = this.p, j = this.j; if (!p) return; const r = p.aperta(); if (r === 'fisgou') { const L = this.linha; som('fisga'); j._agir('fisgar', 0.42, () => {}); this._agua(L.x, L.z, 16, 1.1); navigator.vibrate?.(35); this.troca = j.t + 0.4; this.primeira = this.primeira || 0; this._dica(); }
    else if (r === 'cedo') { som('erro'); this._agua(this.linha.x, this.linha.z, 5, 0.6); j.ui.numero(this.linha.x, this.linha.y + 0.8, this.linha.z, 'Cedo demais', 'xp', '#ffb0a0'); }
  }
  segurando() { const c = this.j.ctl; return c.ataque || this.dedo || c.segura('interagir'); }
  _agua(x, z, n, f) { const L = this.linha, j = this.j, c = L?.l.agua === 'fogo' ? '#ff9a3c' : L?.l.agua === 'ceu' ? '#ffffff' : '#e9f8ff'; j.ef.jato({ x, y: (L ? L.nivel(x, z) : AGUA) + 0.08, z, n, cor: c, vel: 1.5 * f, sobe: 2.2, vida: 0.65, tam: 0.13, grav: L?.l.agua === 'ceu' ? 1 : 8, brilho: L?.l.agua === 'fogo', espalha: 0.22 * f }); }
  parar(quieto = false) { const j = this.j; if (!this.p) return; this.p = null; this.linha?.tirar(); this.linha = null; if (/^(lancar|pescar|fisgar|recolher)$/.test(j.eu.acao?.anim || '')) { j.eu.acao = null; j.rede.enviar('para', 1); } this.manda([0, 0, 0]); this._verga(0); if (!quieto) j.ui.dica(null); }
  /** Anda no tempo; devolve verdadeiro enquanto a pessoa esta presa a linha. */
  passo(dt, andou) {
    const j = this.j, e = j.eu, p = this.p; if (!p) return false; this.anda = andou ? this.anda + dt : 0;
    if (!e.vivo || e.dash || e.rola || e.salta || e.nada || j.ui.aberto || j.emCena || j.social.duelo || (e.acao && !/^(lancar|pescar|fisgar|recolher)$/.test(e.acao.anim)) || hypot(e.x - this.ce.x, e.z - this.ce.z) > 1.2 || this.anda > (p.fase === 'luta' ? 0.55 : 0.16)) { this.parar(); return false; }
    const L = this.linha, seg = p.fase === 'luta' && this.segurando(); if (!this.seg && seg) som('carretel'); this.seg = seg; const ev = p.passo(dt, seg); this._evento(ev); if (this.p !== p) return !!this.p;
    e.r = atan2(L.x - e.x, L.z - e.z); if (this.vira > 0 && p.total > 0.15) { this.vira -= dt; const q = atan2(sin(L.l.r + PI - 0.32 - j.cam.yaw), cos(L.l.r + PI - 0.32 - j.cam.yaw)); j.cam.yaw += q * min(1, dt * 4); }
    if (!e.acao || (this.troca < j.t && e.acao.anim !== (seg ? 'recolher' : 'pescar') && !/^(lancar|fisgar)$/.test(e.acao.anim))) { this.troca = j.t + 0.35; j._agir(seg ? 'recolher' : 'pescar', seg ? 1 : 6, () => {}); }
    const luta = p.fase === 'luta', f = forcaDo(p.quem?.peixe), quente = luta ? limitar((p.tensao - 55) / 40, 0, 1) : 0; L.quadro(dt, { fase: p.fase, dist: p.dist, tensao: p.tensao, briga: p.briga, lado: luta ? sin(p.t * (p.briga > 0 ? 3.4 : 1.2)) * (p.briga > 0 ? 1.7 : 0.5) : 0, cor: luta ? _cor(quente) : null, chega: p.fase === 'espera' ? limitar(1 - (p.morde - p.t) / 2.4, 0, 1) : 0, peixe: p.fase === 'espera' || p.fase === 'fisga' || luta ? f : 0 }); this._verga(luta ? 0.12 + p.tensao / 160 : p.fase === 'voa' ? 0 : 0.03);
    if (luta) { if (j._q % (p.briga > 0 ? 3 : 9) === 0) this._agua(L.x, L.z, p.briga > 0 ? 5 : 2, p.briga > 0 ? 1.2 : 0.5); if (seg && p.t - (this.tique || 0) > 0.13) { this.tique = p.t; som('tique', 0, 0.7 + p.tensao / 140); } if (p.tensao > 88) { if (!(this.trem > j.t)) { this.trem = j.t + 0.12; navigator.vibrate?.(12); } } } return true;
  }
  /** Verga a vara para a frente: so a minha, vertice por vertice (sao poucos). */
  _verga(k) { if (this.linha) this.linha.verga = k; const m = this.j.eu.b.malhasF?.[0]; if (!m || (k === 0 && !this.vergada)) return; const p = m.geometry.attributes.position; if (this.reta?.m !== m) this.reta = { m, z: Float32Array.from({ length: p.count }, (_, i) => p.getZ(i)), y: Float32Array.from({ length: p.count }, (_, i) => p.getY(i)) }; const R = this.reta; for (let i = 0; i < p.count; i++) { const t = max(0, (R.y[i] - 0.35) / 1.4); p.setZ(i, R.z[i] + k * t * t); p.setY(i, R.y[i] - k * k * 0.35 * t * t); } p.needsUpdate = true; this.vergada = k; }
  _evento(ev) {
    if (!ev) return; const j = this.j, L = this.linha, p = this.p, x = L.x, z = L.z;
    if (ev === 'caiu') { som('gota'); this._agua(L.l.x, L.l.z, 9, 0.8); j.ef.anel(L.l.x, L.l.z, 0.8, '#ffffff', 0.5, L.nivel(x, z) + 0.05); this._dica(); }
    else if (ev === 'belisca') { L.salta = 0.14; som('gota'); j.ef.anel(x, z, 0.45, '#ffffff', 0.35, L.nivel(x, z) + 0.05); }
    else if (ev === 'fisga') { som('fisgada'); navigator.vibrate?.([30, 40, 30]); this._agua(x, z, 14, 1); j.ef.anel(x, z, 1.1, '#ffe07a', 0.4, L.nivel(x, z) + 0.05); j.ui.numero(x, L.y + 1.1, z, '!', 'critico', '#ffe07a'); this.manda([+L.l.x.toFixed(1), +L.l.z.toFixed(1), 2]); this._dica(); }
    else if (ev === 'perdeu') { j.ui.numero(x, L.y + 0.8, z, 'Ele levou a isca', 'xp', '#d8cfc0'); this._dica(); }
    else if (ev === 'arranca') { som('mergulho'); this._agua(x, z, 16, 1.3); navigator.vibrate?.(25); }
    else if (ev === 'pegou') this._pegou();
    else if (ev === 'arrebentou') { som('arrebenta'); this._agua(x, z, 12, 1); j.ui.aviso(p.gasto >= 1 ? 'A linha não aguentou: este peixe pede uma vara melhor' : 'A linha arrebentou! Solte quando ela ficar vermelha', 'ruim'); this.parar(); }
    else if (ev === 'escapou') { som('erro'); j.ui.aviso('A linha ficou bamba e ele escapou', 'ruim'); this.parar(); }
    else if (ev === 'nada') { j.ui.aviso('Os peixes acabaram com a isca. Lance de novo!', ''); this.parar(); }
  }
  _pegou() {
    const j = this.j, h = this.h, e = j.eu, q = this.p.quem, L = this.linha, x = L.x, z = L.z, y = L.nivel(x, z); this._agua(x, z, 26, 1.5); som('mergulho'); this.parar(); this.festa = j.t + 1.15; const id = q.peixe, nome = id ? `peixe_${id}` : `tralha_${q.tralha}`;
    this._mostra(nome, id ? limitar(0.42 + q.tam / 130, 0.5, 1.75) : 0.9, x, y, z); j._agir('exibir', 1.9, () => {}); e.r = atan2(j.camera.position.x - e.x, j.camera.position.z - e.z);
    if (!id) { const t = TRALHAS[q.tralha]; j.apos(0.45, () => { som('pegar'); j.ui.banner(t.nome, t.frase); if (t.ouro) { const n = Math.round(t.ouro * (1 + h.nivel / 14)); j.dar({ ouro: n }); } else { h.materiais[t.mat] = (h.materiais[t.mat] || 0) + 1; j.ui.ganho(`${MATERIAIS[t.mat].nome} ×1`, MATERIAIS[t.mat].cor, t.mat); } }); j.progresso('pescar', q.tralha); return; }
    const f = PEIXES[id], r = guardar(h, id, q.tam), s = f.unico ? 3 : estrelasDo(q.k), cm = q.tam >= 100 ? `${(q.tam / 100).toFixed(2).replace('.', ',')} m` : `${String(q.tam).replace('.', ',')} cm`;
    j.apos(0.45, () => { som(r.novo || f.raro > 2 ? 'raro' : 'pegar'); j.ui.banner(f.nome, `${cm} ${'★'.repeat(s)}${r.novo ? ` · Espécie nova! ${especies(h.pesca)} de ${ORDEM_PEIXES.length}` : r.recorde ? ' · Seu recorde!' : ''}`); if (r.novo || f.raro > 2) j.ef.curar(e.x, e.y, e.z, f.cor); j.dar({ xp: xpDoPeixe(id, h.nivel, r.novo) }); }); j.progresso('pescar', id); j.ui.marcar(); j.salvar();
  }
  /** O peixe pula da agua para as maos e fica de exibicao. */
  _mostra(nome, tam, x, y, z) { if (!temPeca(nome)) return; this._some(); const o = criarObjeto(nome, null, { material: matFosco }); o.scale.setScalar(tam); this.j.mundo.pai(x).add(o); this.naMao = { o, t: 0, x, y, z, tam }; this.manda([x, z, 3, nome, +tam.toFixed(2)]); }
  _some() { if (!this.naMao) return; this.naMao.o.removeFromParent(); this.naMao = null; }
  quadro(dt) {
    const m = this.naMao, j = this.j; if (m) this._exibe(m, j.eu, dt) || this._some();
    for (const o of j.outros.values()) { const l = o.pescando; if (l) { if (!o.vivo || j.t > o.pescaAte) { l.tirar(); o.pescando = null; } else { l.fase2 = l.t < VOA ? 'voa' : o.pescaF === 2 ? 'luta' : 'espera'; l.quadro(dt, { fase: l.fase2, dist: 0.7 + sin(l.t * 0.8) * 0.2, tensao: 60, lado: sin(l.t * 1.6), peixe: 2 }); } } if (o.trofeu && !this._exibe(o.trofeu, o, dt)) { o.trofeu.o.removeFromParent(); o.trofeu = null; } }
  }
  _exibe(m, e, dt) { m.t += dt; if (m.t > 1.95 || !e.vivo) return false; const k = min(1, m.t / 0.42), q = k * k * (3 - 2 * k), b = e.b, a = b.j?.maoD, c = b.j?.maoE; if (a && c) { a.getWorldPosition(_a); c.getWorldPosition(_b); _c.addVectors(_a, _b).multiplyScalar(0.5); _c.y += 0.3 + m.tam * 0.16; } else _c.set(e.x, e.y + 1.7, e.z); m.o.position.set(m.x + (_c.x - m.x) * q, m.y + (_c.y - m.y) * q + sin(k * PI) * 1.5, m.z + (_c.z - m.z) * q); m.o.rotation.set(0, e.r + (1 - q) * 9, (1 - q) * 3 + (k === 1 ? sin(m.t * 26) * 0.12 * max(0, 1.4 - m.t) : 0)); if (m.t > 1.7) m.o.scale.setScalar(m.tam * max(0.01, (1.95 - m.t) / 0.25)); return true; }
  /** Pescaria de outro jogador: [x, z, fase, vara] ou [x, z, 3, modelo, tamanho, vara]. */
  remoto(d, o) {
    if (!Array.isArray(d)) return; const [x, z, f] = d; if (!Number.isFinite(x) || !Number.isFinite(z)) return; const v = d[d.length - 1]; if (Number.isInteger(v) && v >= 1 && v <= 4) o.b.vara = v; if (f !== 2) { o.pescando?.tirar(); o.pescando = null; } if (!f || hypot(x - o.x, z - o.z) > 16) return;
    if (f === 3) { const nome = d[3], t = d[4]; if (typeof nome !== 'string' || !/^(peixe|tralha)_[a-z]{2,12}$/.test(nome) || !temPeca(nome) || !Number.isFinite(t)) return; const tam = limitar(t, 0.3, 1.8), m = criarObjeto(nome, null, { material: matFosco }); m.scale.setScalar(tam); o.trofeu?.o.removeFromParent(); this.j.mundo.pai(x).add(m); o.trofeu = { o: m, t: 0, x, y: AGUA, z, tam }; return; }
    const agua = aguaEm(x, z); if (!agua) return; o.pescaAte = this.j.t + 60; o.pescaF = f; if (f === 1) o.pescando = new Linha(this.j, o, { x, z, agua, r: atan2(x - o.x, z - o.z) });
  }
  saiu(o) { o.pescando?.tirar(); o.trofeu?.o.removeFromParent(); o.pescando = o.trofeu = null; }
  /** O medidor: a linha em cima (o peixe vem da direita para a pessoa) e a tensao embaixo. */
  desenha(ui, T) {
    const p = this.p; if (!p || p.fase !== 'luta') return; const g = ui.g, deit = document.body.classList.contains('deitado'), apertado = ui.toque && deit, W = apertado ? innerWidth * 0.235 : min(270, innerWidth * 0.42), meio = innerWidth * (apertado ? 0.38 : 0.5), x = meio - W / 2, y = innerHeight - (ui.toque ? (deit ? 122 : 330) : 206), k = p.tensao / 100, cor = _cor(limitar((p.tensao - 55) / 40, 0, 1)), arr = p.briga > 0, treme = p.tensao > 86 ? sin(p.t * 60) * 2 : 0;
    const faixa = (yy, h, fill, w = W, xx = x) => { g.beginPath(); g.roundRect(xx, yy, max(h, w), h, h / 2); g.fillStyle = fill; g.fill(); }; faixa(y - 6, 52, 'rgba(20,14,10,.62)', W + 24, x - 12);
    faixa(y + 9, 5, 'rgba(255,250,235,.28)'); const fx = x + 12 + (W - 24) * limitar(p.dist / 1.15, 0, 1), s = arr ? 1.25 : 1, b = arr ? sin(p.t * 34) * 2 : 0; g.save(); g.translate(fx, y + 11 + b); g.scale(-s, s); g.fillStyle = arr ? '#ffb04a' : '#8fd8ff'; g.strokeStyle = '#2a1c14'; g.lineWidth = 2; g.beginPath(); g.moveTo(13, 0); g.quadraticCurveTo(4, -10, -7, -1.5); g.lineTo(-14, -7); g.lineTo(-11.5, 0); g.lineTo(-14, 7); g.lineTo(-7, 1.5); g.quadraticCurveTo(4, 10, 13, 0); g.closePath(); g.stroke(); g.fill(); g.fillStyle = '#2a1c14'; g.beginPath(); g.arc(6, -2, 1.7, 0, 7); g.fill(); g.restore(); g.beginPath(); g.arc(x + 4, y + 11, 6, 0, 7); g.fillStyle = '#ffe7b0'; g.fill();
    faixa(y + 27, 13, 'rgba(255,250,235,.16)', W, x + treme); g.beginPath(); g.roundRect(x + treme + W * 0.86, y + 27, W * 0.14, 13, 6); g.fillStyle = 'rgba(255,80,60,.4)'; g.fill(); if (k > 0.02) faixa(y + 27, 13, cor, W * k, x + treme); if (p.gasto > 0.12) faixa(y + 42, 3, p.gasto > 0.7 ? '#ff7a5a' : '#d8cfc0', W * p.gasto);
    const total = especies(this.h.pesca); T(arr ? 'Solte!' : p.tensao < 12 ? 'Puxe!' : total < 4 ? 'Segure para puxar, solte no vermelho' : '', meio, y - 18, arr ? 20 : 15, arr ? '#ffb04a' : '#ffe7b0', 800, 4);
  }
}
const _verde = new THREE.Color('#7fcf6a'), _ouro = new THREE.Color('#ffcf4a'), _verm = new THREE.Color('#ff5a3c'), _m = new THREE.Color();
const _cor = (k) => `#${(k < 0.5 ? _m.copy(_verde).lerp(_ouro, k * 2) : _m.copy(_ouro).lerp(_verm, k * 2 - 1)).getHexString()}`;
