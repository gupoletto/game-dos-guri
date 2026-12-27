// A briga na tela: impacto, coice da camera, guarda que quebra, sequencia de acertos e tudo o que o elemento da arma faz.
// As regras estao em combate.js e encantos.js; aqui elas viram golpe, luz e som.
import * as THREE from 'three';
import { jeitoComArma } from './afinidade.js';
import { som } from './audio.js';
import { faiscar, fantasma } from './brilhos.js';
import { Guarda, JANELA, MOMENTOS, Sequencia, abaloDoGolpe, bonusSequencia, presoNaQuebra } from './combate.js';
import { RARIDADES } from './dados.js';
import { VISUAIS } from './efeitos.js';
import { ENCANTOS, LAMINA, ORDEM_ENC, aoAcertar, encDe, estouroDe, grauQueVale, extraDe, marcar, marcaDe, morteDe } from './encantos.js';
import { multElemento } from './regras.js';
import { config, salvarConfig } from './save.js';
import { piso as altura } from './terreno.js';

const { sin, cos, PI, min, max, random, hypot, abs } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + random() * (b - a), dist = (a, b) => hypot(a.x - b.x, a.z - b.z), limitar = (v, a, b) => max(a, min(b, v));
const mola = (m, alvo, forca, freio, dt) => { m[1] += ((alvo - m[0]) * forca - m[1] * freio) * dt; m[0] += m[1] * dt; return m[0]; };
const G = {}, geo = (n, f) => (G[n] ||= f()), chapado = (cor, brilho = 0.35) => new THREE.MeshLambertMaterial({ color: cor, emissive: cor, emissiveIntensity: brilho, flatShading: true });
const gLasca = () => geo('lasca', () => new THREE.ConeGeometry(0.2, 1, 5).translate(0, 0.5, 0)), gPedra = () => geo('pedra', () => new THREE.DodecahedronGeometry(0.3, 0)), gBloco = () => geo('bloco', () => new THREE.IcosahedronGeometry(1, 0));

/** Lamina de vento: uma meia-lua que voa em pe. */
VISUAIS.lamina = {
  cria(g, cor, tam = 1) { const m = new THREE.Mesh(geo('lua', () => { const v = [], N = 9; for (let i = 0; i < N; i++) for (const [a, b] of [[i, i + 1]]) { const P = (k, r) => { const q = (k / N - 0.5) * 2.5, l = r ? 0.34 * cos((k / N - 0.5) * PI) : 0; return [sin(q) * 0.85, cos(q) * 0.85 - 0.6 - l * 1.2, 0]; }; const p = [P(a, 0), P(b, 0), P(b, 1), P(a, 1)]; for (const i2 of [0, 1, 2, 0, 2, 3]) v.push(p[i2][0], 0, p[i2][1]); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return q; }), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor || '#6fe8c0').multiplyScalar(1.9), side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false })); m.scale.setScalar(1.25 * tam); m.rotation.z = rnd(-0.6, 0.6); g.add(m); g.userData.mat = m.material; },
  anima(o, dt, ef) { const p = o.position; ef.jato({ x: p.x, y: p.y, z: p.z, n: 1, cor: '#effff9', vel: 0.8, vida: 0.3, tam: 0.1, grav: 0, espalha: 0.5 }); },
};

export class Briga {
  constructor(j) { this.j = j; this.ef = j.ef; this.seq = new Sequencia(); this.cam = { x: [0, 0], z: [0, 0], y: [0, 0], f: [0, 0] }; this.gelos = []; this.el = null; }
  parar() { this.seq.zerar(); for (const g of this.gelos) g.m.removeFromParent(); this.gelos = []; this.mostrar(); }
  /** Encanto da arma na mao: [elemento, grau]. No duelo ele so brilha. */
  get enc() { if (this.j.social.duelo) return null; const e = encDe(this.j.heroi.equip.arma), n = e ? grauQueVale(e[1], this.j.heroi.nivel) : 0; return n ? [e[0], n] : null; }
  /** Elemento que aparece: rastro, flecha e cor do golpe. */
  get visual() { return encDe(this.j.heroi.equip.arma); }
  cor() { const v = this.visual, i = this.j.heroi.equip.arma; return v ? ENCANTOS[v[0]].cor : i?.raridade ? RARIDADES[i.raridade].cor : '#dfe9ff'; }
  jeito(el) { return this.j.social.duelo ? 1 : jeitoComArma(this.j.heroi, el); }
  bonus() { return 1 + bonusSequencia(this.seq.viva(this.j.t) ? this.seq.n : 0); }
  tonto(i) { return !i.jogador && !!i.guarda?.aberta(this.j.t); }

  // ---------------------------------------------------------------- acertou
  /** Antes de mandar o golpe: soma o dano do elemento e junta os efeitos dele em `ef`. Devolve { extra, r } */
  encantar(i, dano, mult, ef) {
    const e = this.enc; if (!e) return null; const [el, n] = e, E = ENCANTOS[el], j = this.j, vs = multElemento(i.tipo, E.elem), jeito = this.jeito(el), r = aoAcertar(el, n, (i.encanto ||= {}), { t: j.t, dano: j.ficha.dano * vs, jeito, forca: mult }), f = r.efeito;
    if (vs !== 1) j.descobriu(i, E.elem, vs); if (f.dps && !(ef.dps > f.dps)) { ef.dps = Math.max(1, Math.round(f.dps)); ef.cor = f.cor; i.corDot = f.cor; } for (const k of ['lento', 'atordoa']) if (f[k]) ef[k] = max(ef[k] || 0, f[k]); if (f.empurra) ef.empurra = (ef.empurra || 0) + f.empurra;
    return { el, n, r, extra: Math.max(1, Math.round(dano * extraDe(el, n, jeito) * vs)) };
  }
  /** Depois do golpe: conta, abala a guarda e mostra. */
  acertou(i, { dano, mult, critico, pesado, arma, dx, dz, elem, marca, x, cor, silencio }) {
    const j = this.j, e = j.eu, y = i.y + min(2.2, i.topo * 0.52), px = i.x - dx * i.raio * 0.6, pz = i.z - dz * i.raio * 0.6, fim = !!arma?.fim, forte = critico || pesado || fim;
    if (!silencio) {
      const p = this.seq.bater(j.t); if (p) this.subiu(p); this.mostrar();
      if (!i.jogador && !i.morto && i.vida > 0 && i.d.rig !== 'navio' && !this.j.mar.abordo) { const M = arma?.quando ? MOMENTOS[arma.quando].abalo : pesado ? 0.05 : 0; if (arma?.quando === 'executa') { if (arma.ultima) i.guarda?.fechar(j.t); } else { const g = (i.guarda ||= new Guarda()); if (g.somar(abaloDoGolpe(mult, j.ficha.arma.cad, { chefe: !!i.d.chefe, elite: i.elite, critico, extra: M, terra: x?.r.abalo || 1 }), j.t)) this.quebrou(i); } }
      const E = x && ENCANTOS[x.el], c = E ? E.cor : cor || '#ffe9b0', giro = rnd(-0.75, 0.75), t = min(1.5, 0.75 + i.raio * 0.35);
      this.ef.placas.por('estrela', px, y, pz, { cor: c, tam: t * (critico ? 1.35 : forte ? 1.1 : 0.72), giro: random() * 6, dura: forte ? 0.2 : 0.14, pontas: critico ? 8 : 5 }); if (arma) this.ef.placas.por('risco', px, y, pz, { cor: c, tam: forte ? 0.15 : 0.09, largo: (t * (forte ? 2.2 : 1.5)) / (forte ? 0.15 : 0.09), giro, dura: 0.17 });
      this.ef.jato({ x: px, y, z: pz, n: forte ? 12 : 5, cor: E ? E.claro : '#fff1c4', vel: 2.6, dx: dx * (forte ? 7 : 4.5), dz: dz * (forte ? 7 : 4.5), vida: 0.26, tam: 0.1, grav: 9, freio: 2 });
      j.congela = max(j.congela, arma?.quando === 'executa' && arma.ultima ? 0.16 : fim ? 0.075 : critico ? 0.055 : 0.026); if (forte) this.coice(dx, dz, critico || fim ? 0.13 : 0.07, fim ? 2.2 : 1);
    }
    this.empurrao(i, dx, dz, silencio ? 0.35 : forte ? 1.5 : 0.85);
    if (x) this._elemento(i, x, arma, px, y, pz, dx, dz, mult); const m = x ? x.el : marca || marcaDe(elem); if (m && !i.jogador && i.vida > 0) this._marca(i, m);
    if (arma && x) i.porArma = { t: j.t, el: x.el, n: x.n };
    if (arma?.quando === 'executa' && arma.ultima && !arma.gritou) { arma.gritou = true; som('finaliza'); j.camaraLenta(0.4); this.zoom(7); this.ef.placas.por('cruz', i.x, y, i.z, { cor: x ? ENCANTOS[x.el].cor : '#ffd24a', tam: 2.4, dura: 0.3 }); j.ui.numero(i.x, i.y + i.topo + 0.5, i.z, 'Finalização!', 'frase', '#ffd24a'); }
  }
  /** O que cada elemento faz a mais, visto e sentido. */
  _elemento(i, { el, n, r }, arma, x, y, z, dx, dz) {
    const j = this.j, e = j.eu, E = ENCANTOS[el]; this.respingo(el, n, x, y, z, dx, dz); if (r.mostra === 'congela') { this.gelar(i, r.efeito.atordoa * (i.d?.chefe ? 0.3 : 1)); som('gelo', dist(i, e)); }
    if (r.salta) j._saltar(i, { salta: r.salta, cor: E.claro }, r.saltaMult / 0.85, [i]); if (r.rouba) j.curar((j.ficha.dano * r.rouba) / 100, false); if (r.cura) { j.curar((j.ficha.vidaMax * r.cura) / 100); e.mana = min(j.ficha.manaMax, e.mana + (j.ficha.manaMax * r.mana) / 100); this.ef.placas.por('cruz', i.x, y, i.z, { cor: E.cor, tam: 1.5, dura: 0.25 }); som('cura', 4); }
    if (r.ceifa) j.apos(0.12, () => { if (i.morto) return; som('sombra', dist(i, e)); this.ef.placas.por('risco', i.x, i.y + i.topo * 0.55, i.z, { cor: E.cor, tam: 0.2, largo: 11, giro: 0.8, dura: 0.26 }); this.ef.placas.por('risco', i.x, i.y + i.topo * 0.55, i.z, { cor: E.claro, tam: 0.14, largo: 14, giro: -0.8, dura: 0.26 }); j.ferir(i, r.ceifa, { silencio: true, elem: E.elem, cor: E.cor }); }); if (r.laminas) this.laminas(1, n);
    if (arma?.fim && arma.ultima && !arma.estourou) { arma.estourou = true; const b = estouroDe(el, n, this.jeito(el)); if (b) this.estourar(b, n, i); }
  }
  laminas(q, n, ang = this.j.eu.r) { this.j._lancar({ visual: 'lamina', n: q, abre: q > 1 ? 44 : 0, vel: LAMINA.vel, alcance: LAMINA.alcance, tam: 0.85 + n * 0.1, fura: 99, larga: 0.7, cor: ENCANTOS.vento.cor }, LAMINA.mult, ang, null, 'eu', this.j._boca(), { elem: 'pancada', marca: 'vento', silencio: true }); som('esquiva'); }
  /** Estouro do elemento em volta de um ponto: o ultimo golpe do combo, ou a queda de quem levou o golpe. */
  estourar(b, n, c) {
    const j = this.j, E = ENCANTOS[b.el], e = j.eu; if (b.laminas) this.laminas(b.laminas, n); if (b.cura) { const cura = (j.ficha.vidaMax * b.cura) / 100; j.curar(cura); if (b.grupo && j.rede.online) j.rede.enviar('apoio', { cura, nome: E.nome, cor: E.cor, raio: 7 }); } if (b.escudo) { const q = (j.ficha.vidaMax * b.escudo) / 100; e.escudo = min(j.ficha.vidaMax * 0.16, max(0, e.escudo) + q); e.escudoAte = j.t + 8; }
    if (!b.raio) return; j._ver('enc', { el: ORDEM_ENC.indexOf(b.el), x: c.x, z: c.z, r: b.raio, m: b.morte ? 1 : 0 }); const p = { x: c.x, z: c.z, y: c.y, topo: c.topo, raio: c.raio };
    j.apos(0.06, () => { for (const o of j._alvos()) if (!o.jogador && dist(o, p) < b.raio + o.raio) j.ferir(o, b.mult, { silencio: true, elem: E.elem, marca: b.el, efeito: b.efeito, cor: E.cor }); if (b.salta) j._saltar(p, { salta: b.salta, cor: E.claro }, b.mult * 0.8, [c]); });
  }
  /** Um inimigo caiu: a arma no grau 5 ainda faz estrago. */
  caiu(i) { const a = i.porArma, e = this.enc; if (!a || !e || this.j.t - a.t > 0.5 || a.el !== e[0]) return; const b = morteDe(e[0], e[1], this.jeito(e[0])); if (b) this.estourar(b, e[1], i); }
  /** Um elemento em cima do outro. */
  _marca(i, el, minha = true) {
    const j = this.j, m = (i.marca ||= {}), r = marcar(m, el, j.t); if (minha && j.rede.online && !(m.avisei > j.t)) { m.avisei = j.t + 0.7; j.rede.enviar('mk', [i.id, ORDEM_ENC.indexOf(el)]); }
    if (!r || !minha) return; const y = i.y + i.topo * 0.5; j.ui.numero(i.x, i.y + i.topo + 0.3, i.z, r.nome, 'frase', r.cor); this.ef.explosao(i.x, y, i.z, r.raio, r.cor); this.ef.placas.por('onda', i.x, y, i.z, { cor: r.cor, tam: r.raio, dura: 0.32 }); som('mistura', dist(i, j.eu)); if (r.cura) j.curar((j.ficha.vidaMax * r.cura) / 100);
    j.apos(0.05, () => { for (const o of j._alvos()) if (!o.jogador && dist(o, i) < r.raio + o.raio) j.ferir(o, r.mult, { silencio: true, efeito: r.efeito, cor: r.cor, dx: (o.x - i.x) / 3, dz: (o.z - i.z) / 3 }); });
  }
  marcaDaRede(d) { if (!Array.isArray(d)) return; const i = this.j.inimigos.get(String(d[0]).slice(0, 24)), el = ORDEM_ENC[d[1] | 0]; if (i && el && !i.morto) this._marca(i, el, false); }

  // ---------------------------------------------------------------- guarda, sequencia, camera
  quebrou(i) {
    const j = this.j, y = i.y + i.topo * 0.6; j._golpear({ id: i.id, d: 0, e: { atordoa: presoNaQuebra(!!i.d.chefe) } }); som('quebra', dist(i, j.eu)); this.ef.placas.por('onda', i.x, y, i.z, { cor: '#ffe28a', tam: 1.4 + i.raio, dura: 0.35 }); this.ef.jato({ x: i.x, y, z: i.z, n: 22, cor: '#ffe9a0', vel: 5, vida: 0.5, tam: 0.14, grav: 9 }); j.ui.numero(i.x, i.y + i.topo + 0.4, i.z, 'Guarda quebrada!', 'frase', '#ffe28a'); this.coice(0, 0, 0.1, 2); this.empurrao(i, i.x - j.eu.x, i.z - j.eu.z, 2);
    if ((config.viuQuebra || 0) < 3) { config.viuQuebra = (config.viuQuebra || 0) + 1; salvarConfig(); j.ui.aviso('Guarda quebrada! Chegue perto e ataque para finalizar', 'bom'); }
  }
  subiu([, nome, cor]) { const j = this.j; som('posto', 0, this.seq.n); if (this.el) { this.el.classList.remove('sobe'); void this.el.offsetWidth; this.el.classList.add('sobe'); } j.ui.numero(j.eu.x, j.eu.y + 2.3, j.eu.z, nome, 'frase', cor); j.eu.mana = min(j.ficha.manaMax, j.eu.mana + j.ficha.manaMax * 0.05); }
  /** Apanhou sem defender: o corpo cede para o lado do golpe e a sequencia cai pela metade. */
  apanhei(x, z, f = 1) { const e = this.j.eu, m = hypot(e.x - x, e.z - z) || 1, dx = (e.x - x) / m, dz = (e.z - z) / m; e.b.levar((dx * sin(e.r) + dz * cos(e.r)) * f, (dx * cos(e.r) - dz * sin(e.r)) * -f); this.seq.apanhar(this.j.t); this.coice(dx, dz, 0.12, 0.6); this.mostrar(); }
  coice(dx, dz, f, zoom = 0) { if (!config.tremor) return; const c = this.cam; c.x[1] += dx * f * 26; c.z[1] += dz * f * 26; c.y[1] -= f * 9; c.f[1] += zoom * 26; }
  zoom(f) { if (config.tremor) this.cam.f[1] += f * 26; }
  /** Desvio da camera neste quadro: { x, y, z, f } (f fecha o campo de visao). */
  camera(dt) { const c = this.cam, d = min(dt, 0.04); return { x: mola(c.x, 0, 240, 22, d), y: mola(c.y, 0, 240, 22, d), z: mola(c.z, 0, 240, 22, d), f: limitar(mola(c.f, 0, 170, 20, d), -4, 12) }; }
  /** O inimigo entorta para tras com a pancada e volta balancando. */
  empurrao(i, dx, dz, f) { if (i.jogador) { const o = i.jogador, m = hypot(dx, dz) || 1; o.b?.levar?.(((dx * sin(o.r) + dz * cos(o.r)) / m) * f * 0.6, ((dx * cos(o.r) - dz * sin(o.r)) / m) * -f * 0.6); return; } const m = hypot(dx, dz) || 1, p = f * (i.d?.chefe ? 0.45 : i.elite ? 0.7 : 1); const s = (i.torto ||= { x: [0, 0], z: [0, 0] }); s.x[1] += (dx / m) * p * 5.5; s.z[1] += (dz / m) * p * 5.5; }
  /** Inclina o corpo do inimigo no quadro. */
  entortar(i, g, dt) { const s = i.torto; if (!s) return; const d = min(dt, 0.04), x = limitar(mola(s.x, 0, 190, 12, d), -0.6, 0.6), z = limitar(mola(s.z, 0, 190, 12, d), -0.6, 0.6), tonto = this.tonto(i) ? sin(this.j.t * 5) * 0.13 : 0; g.rotation.order = 'YXZ'; g.rotation.x = x * sin(i.r) + z * cos(i.r) + abs(tonto) * 0.6; g.rotation.z = -(x * cos(i.r) - z * sin(i.r)) + tonto; }

  // ---------------------------------------------------------------- golpe saindo
  /** O golpe de momento comecou: sombra, poeira e som proprios. */
  comecou(q) {
    const j = this.j, e = j.eu, c = this.cor(); if (!q.quando) return; const leve = config.qualidade === 'baixa'; { const v = (config.viuMomento ||= {}); if (q.quando !== 'executa' && (v[q.quando] || 0) < 5) { v[q.quando] = (v[q.quando] || 0) + 1; salvarConfig(); j.ui.falaHab(MOMENTOS[q.quando].nome); } } som(q.quando === 'mergulho' ? 'pesado' : 'perfeita'); if (!leve) for (const t of q.quando === 'arranco' ? [0, 0.06, 0.12] : q.quando === 'contra' ? [0, 0.09] : q.quando === 'executa' ? [0.05, 0.3] : []) j.apos(t, () => { if (e.acao) fantasma(this.ef, e.b, c); });
    if (q.quando === 'arranco') { this.ef.poeira(e.x, e.z, 8, 0.5); this.ef.jato({ x: e.x, y: e.y + 0.5, z: e.z, n: 10, cor: c, vel: 1.2, dx: -sin(e.r) * 4, dz: -cos(e.r) * 4, vida: 0.35, tam: 0.14, grav: 0 }); } if (q.quando === 'contra') this.ef.anel(e.x, e.z, 2.6, c, 0.35);
  }

  // ---------------------------------------------------------------- o que se ve de cada elemento
  /** Respingo pequeno, a cada pancada. */
  respingo(el, n, x, y, z, dx = 0, dz = 0) {
    const E = ENCANTOS[el], ef = this.ef, o = { x, y, z, dx: dx * 3, dz: dz * 3 }, q = 3 + n;
    if (el === 'fogo') { ef.jato({ ...o, n: q, cor: E.cor, vel: 2, sobe: 1.6, vida: 0.55, tam: 0.24, grav: -3.5 }); ef.jato({ ...o, n: n + 1, cor: E.claro, vel: 3.6, sobe: 1.5, vida: 0.6, tam: 0.08, grav: 5 }); }
    if (el === 'gelo') { ef.jato({ ...o, n: q, cor: E.claro, vel: 3.4, vida: 0.5, tam: 0.12, grav: 9, brilho: false }); ef.jato({ ...o, n: 3, cor: E.cor, vel: 1, vida: 0.6, tam: 0.3, grav: 0.4, alfa: 0.6 }); }
    if (el === 'raio') for (let k = 0; k < 2 + (n > 2); k++) ef.fio(V(x, y, z), V(x + rnd(-1, 1), y + rnd(-0.7, 0.9), z + rnd(-1, 1)), k ? E.cor : E.claro, 0.035, 0.15);
    if (el === 'veneno') { ef.jato({ ...o, n: q + 2, cor: E.cor, vel: 2.6, sobe: 1.3, vida: 0.6, tam: 0.13, grav: 10, brilho: false }); if (random() < 0.3) ef.mancha(x, z, '#6fae2c', 0.6); }
    if (el === 'sombra') { ef.jato({ ...o, n: q, cor: E.cor, vel: 1.4, vida: 0.7, tam: 0.3, grav: -0.8 }); const e = this.j.eu; for (let k = 0; k < 3; k++) { const c = new THREE.Color(E.claro); ef.luz.por({ x, y, z, vx: (e.x - x) * 2.2 + rnd(-1, 1), vy: rnd(0, 1.6), vz: (e.z - z) * 2.2 + rnd(-1, 1), r: c.r, g: c.g, b: c.b, vida: 0.42, tam: 0.12, grav: 0, freio: 0 }); } }
    if (el === 'luz') { ef.placas.por('cruz', x, y, z, { cor: E.cor, tam: 0.75 + n * 0.08, dura: 0.2 }); ef.jato({ ...o, n: q, cor: E.claro, vel: 2, vida: 0.6, tam: 0.09, grav: -1 }); }
    if (el === 'vento') { ef.jato({ ...o, dx: dx * 7, dz: dz * 7, n: q, cor: E.claro, vel: 2.4, vida: 0.3, tam: 0.09, grav: 0 }); ef.placas.por('onda', x, y, z, { cor: E.cor, tam: 0.8, dura: 0.2 }); }
    if (el === 'terra') { ef.jato({ ...o, n: q, cor: E.escuro, vel: 3.4, sobe: 1.5, vida: 0.7, tam: 0.15, grav: 14, brilho: false }); ef.poeira(x, z, 3, 0.5); }
  }
  /** Brota em volta: cristais ou pedras que sobem, seguram e somem. */
  _brota(d, n, g, cores, alto, dura) {
    const mats = cores.map((c) => chapado(c)), gr = new THREE.Group(), l = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + rnd(-0.2, 0.2), r = d.r * rnd(0.45, 0.95), m = new THREE.Mesh(g, mats[i % mats.length]), x = d.x + sin(a) * r, z = d.z + cos(a) * r; m.position.set(x, altura(x, z) - 0.08, z); m.rotation.set(cos(a) * 0.45, rnd(0, 6), -sin(a) * 0.45); m.scale.setScalar(0.001); gr.add(m); return { m, t: rnd(0, 0.1), h: alto * rnd(0.6, 1.2) }; });
    this.ef._por3d(gr, dura, (k) => { const t = k * dura; for (const q of l) { const u = limitar((t - q.t) / 0.13, 0, 1), s = limitar((dura - t) / 0.22, 0, 1), e = (1 - (1 - u) ** 3) * (1 + 0.25 * sin(u * PI)) * s; q.m.scale.set(q.h * e * 0.75 + 0.001, q.h * e + 0.001, q.h * e * 0.75 + 0.001); } }, () => mats.forEach((m) => m.dispose()));
  }
  /** O estouro, igual para quem bate e para quem assiste. Tudo o que chega da rede passa por aqui conferido. */
  verEstouro(d) {
    const el = ORDEM_ENC[d.el | 0], x = +d.x, z = +d.z, r = limitar(+d.r || 2.7, 1, 5); if (!el || !Number.isFinite(x) || !Number.isFinite(z)) return; const E = ENCANTOS[el], ef = this.ef, j = this.j, y = altura(x, z), q = { x, z, r }, lg = dist(q, j.eu); if (lg > 60) return; som(E.som, lg); ef.anel(x, z, r * 1.1, E.cor, 0.42); ef.piscar(x, y + 0.8, z, E.cor, 45); if (lg < 16) ef.tremer(0.14);
    if (el === 'fogo') { for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283, X = x + sin(a) * r * 0.85, Z = z + cos(a) * r * 0.85; ef.jato({ x: X, y: altura(X, Z) + 0.2, z: Z, n: 4, cor: k % 3 ? E.cor : E.claro, vel: 1.2, sobe: 3.4, vida: 0.75, tam: 0.42, grav: -5, espalha: 0.25 }); } ef.pilar(x, z, r * 0.45, E.cor, 0.5); ef.mancha(x, z, '#2a1a14', r * 0.55); }
    if (el === 'gelo') { this._brota(q, 11, gLasca(), [E.cor, '#e8f8ff', '#a8e2ff'], 1.5, 1.15); ef.jato({ x, y: y + 0.4, z, n: 22, cor: '#f0fbff', vel: 4, vida: 0.7, tam: 0.14, grav: 6, espalha: r * 0.4 }); }
    if (el === 'raio') { const c = V(x, y, z); j.magia.fe.relampago(V(x + rnd(-3, 3), y + 16, z + rnd(-3, 3)), c, E.cor, 0.14, 4); for (let k = 0; k < 5; k++) { const a = rnd(0, 6.28); ef.fio(c.clone().setY(y + 0.3), V(x + sin(a) * r, y + rnd(0.1, 1), z + cos(a) * r), E.claro, 0.05, 0.24); } ef.jato({ x, y: y + 0.4, z, n: 18, cor: E.claro, vel: 6, vida: 0.4, tam: 0.12, grav: 8 }); ef.piscar(x, y + 1, z, E.claro, 110); }
    if (el === 'veneno') { for (let k = 0; k < 4; k++) j.apos(k * 0.22, () => { for (let i = 0; i < 5; i++) { const a = rnd(0, 6.28), g = rnd(0, r); ef.jato({ x: x + sin(a) * g, y: y + rnd(0.2, 0.8), z: z + cos(a) * g, n: 1, cor: random() < 0.4 ? '#a8e85a' : '#5fa82c', vel: 0.5, sobe: 0.8, vida: 1.1, tam: 0.95, grav: -0.3, freio: 1.4, brilho: false, cresce: 0.7, alfa: 0.42 }); } }); ef.jato({ x, y: y + 0.4, z, n: 16, cor: E.claro, vel: 3.4, sobe: 1.6, vida: 0.7, tam: 0.12, grav: 9, brilho: false }); }
    if (el === 'sombra') { const c = new THREE.Color(E.cor), c2 = new THREE.Color(E.claro); for (let k = 0; k < 30; k++) { const a = rnd(0, 6.28), g = r * rnd(0.8, 1.3), q2 = random() < 0.3 ? c2 : c; ef.luz.por({ x: x + sin(a) * g, y: y + rnd(0.1, 1.8), z: z + cos(a) * g, vx: -sin(a) * g * 2.6 + cos(a) * 2, vy: rnd(-0.4, 0.6), vz: -cos(a) * g * 2.6 - sin(a) * 2, r: q2.r, g: q2.g, b: q2.b, vida: 0.42, tam: 0.26, grav: 0, freio: 0 }); } ef.placas.por('onda', x, y + 0.9, z, { cor: E.cor, tam: r * 0.8, dura: 0.4 }); }
    if (el === 'luz') { ef.pilar(x, z, r * 0.6, E.cor, 0.7); ef.placas.por('cruz', x, y + 1.1, z, { cor: E.cor, tam: r * 0.95, dura: 0.42 }); ef.curar(x, y + 0.2, z, E.claro); ef.curar(x + 0.5, y + 0.3, z - 0.4, E.cor); }
    if (el === 'vento') { for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.283, c = new THREE.Color(k % 3 ? E.cor : E.claro); ef.luz.por({ x: x + sin(a) * r * 0.4, y: y + rnd(0.1, 1.9), z: z + cos(a) * r * 0.4, vx: sin(a) * 4 + cos(a) * 8, vy: rnd(0.5, 2), vz: cos(a) * 4 - sin(a) * 8, r: c.r, g: c.g, b: c.b, vida: 0.5, tam: 0.14, grav: 0, freio: 2 }); } ef.poeira(x, z, 10, 0.7); }
    if (el === 'terra') { this._brota(q, 10, gPedra(), ['#a8927a', '#8a7460', '#c0a884'], 1.5, 0.95); ef.poeira(x, z, 16, 0.9); ef.jato({ x, y: y + 0.3, z, n: 18, cor: E.escuro, vel: 5, sobe: 1.6, vida: 0.8, tam: 0.18, grav: 14, brilho: false, espalha: r * 0.4 }); if (lg < 16) ef.tremer(0.3); }
  }
  /** Bloco de gelo em volta de quem congelou. */
  gelar(i, dura) { if (dura < 0.25) return; let g = this.gelos.find((q) => q.i === i); if (!g) { const m = new THREE.Mesh(gBloco(), new THREE.MeshLambertMaterial({ color: '#a8e4ff', emissive: '#4fb0e8', emissiveIntensity: 0.5, flatShading: true, transparent: true, opacity: 0.55, depthWrite: false })); m.rotation.y = random() * 6; m.renderOrder = 2; this.j.cena.add(m); g = { i, m, k: 0 }; this.gelos.push(g); } g.ate = this.j.t + dura; }
  _gelos(dt) { if (!this.gelos.length) return; this.gelos = this.gelos.filter((g) => { const i = g.i, fim = i.morto || this.j.t > g.ate || !this.j.inimigos.has(i.id); if (fim) { this.ef.jato({ x: i.x, y: i.y + i.topo * 0.5, z: i.z, n: 20, cor: '#dff6ff', vel: 4, vida: 0.6, tam: 0.18, grav: 10, brilho: false, espalha: i.raio * 0.7 }); g.m.removeFromParent(); g.m.material.dispose(); return false; } g.k = min(1, g.k + dt * 9); g.m.position.set(i.x, i.y + i.topo * 0.46, i.z); g.m.scale.set((i.raio + 0.38) * g.k, i.topo * 0.62 * g.k, (i.raio + 0.38) * g.k); return true; }); }

  // ---------------------------------------------------------------- cada quadro
  quadro(dt) {
    const j = this.j, e = j.eu; this._gelos(dt); if (e.b?.enc && e.vivo && !j.ficha.furtivo) faiscar(this.ef, e.b, e.b.enc, dt, false); for (const o of j.outros.values()) if (o.b?.enc && o.vivo && !o.sumido) faiscar(this.ef, o.b, o.b.enc, dt, dist(o, e) > 22);
    if (this.seq.n && !this.seq.viva(j.t)) { this.seq.zerar(); this.mostrar(); } if (this.el && this.seq.n > 2 && (this.q = (this.q || 0) + 1) % 3 === 0) this.el.style.setProperty('--resto', this.seq.resto(j.t).toFixed(2));
  }
  ligar(raiz) { this.el = document.createElement('div'); this.el.id = 'seq'; this.el.hidden = true; this.el.innerHTML = '<b></b><span></span><i></i>'; raiz.append(this.el); }
  mostrar() { const x = this.el, n = this.seq.n; if (!x) return; const some = n < 3; if (x.hidden !== some) x.hidden = some; if (some || this.visto === n) return; this.visto = n; const p = this.seq.posto, b = x.firstChild, q = Math.round(bonusSequencia(n) * 100); b.textContent = n; x.children[1].textContent = p ? `${p[1]}${q && !this.j.social.duelo ? ` +${q}%` : ''}` : 'golpes'; x.style.setProperty('--cor', p?.[2] || '#fff4dc'); b.animate?.([{ transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 150, easing: 'ease-out' }); }
  /** Barrinha da guarda e estrelas de quem esta tonto, na tela por cima do jogo. */
  desenha(P, T, barra) {
    const j = this.j; for (const i of j.inimigos.values()) {
      if (!i.guarda || i.morto) continue; const v = i.guarda.cair(j.t), tonto = i.guarda.aberta(j.t); if (!tonto && v < 0.04) continue; const p = P(i.x, i.y + i.topo + 0.35, i.z); if (!p || p[2] > 30) continue; if (!tonto) { if (!i.d.chefe) barra(p[0], p[1] + 10, i.elite ? 74 : 56, 3, v, '#ffe28a'); continue; }
      const k = (i.guarda.tonto - j.t) / JANELA.tonto; for (let q = 0; q < 3; q++) { const a = j.t * 4 + q * 2.09; T('★', p[0] + cos(a) * 26, p[1] + 14 + sin(a) * 7, 15 + sin(a) * 3, '#ffe28a', 800, 3); } T('Finalize!', p[0], p[1] - 26 - abs(sin(j.t * 7)) * 4, 17, k < 0.3 ? '#ff9a7a' : '#ffe28a', 800, 4);
    }
  }
}
export { fantasma };
