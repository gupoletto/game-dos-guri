// A historia dentro do mundo: gente, objetos, marcadores e o que acontece em cada etapa das missoes.
// As regras puras (o que esta aberto, quanto rende) ficam em missoes.js; aqui e so o que se ve e se faz.
import * as THREE from 'three';
import { som } from './audio.js';
import { Serpente, criarAnimal } from './criaturas.js';
import { EMOTES, INIMIGOS, LUGARES, MATERIAIS, porte } from './dados.js';
import { BONECOS, FAROIS_PICO, FUNDO, LAMPIOES, MARCOS, MESA, noFundo } from './historia/lugares.js';
import { matCenario } from './materiais.js';
import { PAPO, papoDe } from './historia/papo.js';
import { PESSOAS } from './historia/pessoas.js';
import { lembrarAtlas, marcasNovas, revelar } from './atlas.js';
import { MARE } from './historia/mar.js';
import { ALEM } from './historia/alem.js';
import { SUBSOLO_MISSOES } from './historia/porao.js';
import { soprar, zonaEm } from './zonas.js';
import { CAPITULOS, HISTORIA, PROLOGO } from './historia/principal.js';
import { PAGINAS } from './historia/tesouros.js';
import { somar } from './conquistas.js';
import { GARRAFAS, ILHAS, PORTO, noMar } from './ilhas.js';
import { MISSOES, LISTA, acontecer, alvosDe, andamento, jaTem, assuntos, ativas, avancar, capitulo, comecar, etapaDe, faltaLevar, lugarDe, lutaDe, noiteGrande, nomeDe, podeComecar, pontosDe, tocarPonto, total, velasAcesas, visivel } from './missoes.js';
import { criarObjeto } from './modelos.js';
import { PONTOS } from './pontos.js';
import { dizer, noIdioma } from './voz.js';
import { Boneco } from './personagem.js';
import { criarItem, xpPara } from './regras.js';
import { PORTAIS, altura, colidir, dentroDeCasa, mover, rampaDe } from './terreno.js';

const { sin, cos, atan2, hypot, min, max, PI, random } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
const gira = (de, para, k) => { const d = ((para - de + PI * 3) % (PI * 2)) - PI; return de + d * min(1, k); };
export const CORES = { principal: '#ffd24a', ligada: '#7cc0ff', estranho: '#cf95ff', tesouro: '#8fe0a0', resgate: '#ff9d6b' };
export const TIPOS = { principal: 'Missão da história', ligada: 'Missão ligada à história', estranho: 'Estranhos e doidos', tesouro: 'Caça ao tesouro', resgate: 'Pedido de socorro' };
const CHEFE_DE = Object.fromEntries([...HISTORIA, ...MARE, ...ALEM, ...SUBSOLO_MISSOES].flatMap((m) => m.etapas.filter((e) => e.t === 'chefe').map((e) => [e.alvo, { id: m.id, e }])));
const geoFeixe = new THREE.CylinderGeometry(0.1, 0.34, 9, 10, 1, true).translate(0, 4.5, 0);
const feixe = (cor) => new THREE.Mesh(geoFeixe, new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(1.5), transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
const fantasmas = new Map(), matFantasma = (cor) => { if (!fantasmas.has(cor)) fantasmas.set(cor, new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(cor).multiplyScalar(1.9), transparent: true, opacity: 0.62 })); return fantasmas.get(cor); };
const ACEITA = '\n> Pode deixar.\n> Agora não. ~\n';

/** Lugares que contam quando a pessoa chega pela primeira vez. `r`: de quao longe ja vale. */
export const DESCOBERTAS = [...MARCOS.filter((x) => x.nome).map((x) => ({ id: x.id || x.nome, nome: x.nome, x: x.x, z: x.z, r: 13 })), ...LUGARES.filter((x) => x.nivel).map((x) => ({ id: `l_${x.id}`, nome: x.nome, x: x.x, z: x.z, r: 30 })), { id: 'l_porto', nome: PORTO.nome, x: PORTO.x, z: PORTO.z, r: 30 }, ...ILHAS.map((i) => ({ id: `l_${i.id}`, nome: i.nome, x: i.x, z: i.z, r: i.raio * 1.3, ilha: i.id }))];
export class Aventura {
  constructor(jogo) {
    this.j = jogo; this.grupo = new THREE.Group(); jogo.cena.add(this.grupo); this.objs = []; this.fixos = []; this.soltos = {}; this.corrida = null; this.letras = 0;
    this.gente = Object.values(PESSOAS).filter((p) => p.x !== undefined).map((p) => ({ id: p.id, p, nome: p.nome, x: p.x, z: p.z, r: p.r || 0, b: null, aqui: false, alto: (p.ap && porte(p.ap)) || (p.especie ? 0.95 : p.animal ? 0.45 : 1), falou: -99 }));
    this.falas = [];   // baloes soltos no mundo
  }
  get h() { return this.j.heroi.hist; }
  achar(id) { return this.gente.find((n) => n.id === id && n.aqui); }

  // ================================================================ comecar e parar
  iniciar(novo) {
    this.j.marca = null; if (!this.j.heroi.atlas.m) { const h = this.j.heroi; lembrarAtlas(h.atlas, [{ x: 0, z: 0, r: 100 }, ...PORTAIS.filter((p) => h.portais.includes(p.id)), ...DESCOBERTAS.filter((d) => h.hist.achados.includes(d.id))]); }
    const h = this.h; this.corrida = null; this.letras = 0; this.falas = []; this.bicho = null; this.companhia = null; this.cavados = []; this.viva = null; this.fimT = null;
    for (const [id, a] of Object.entries(h.ativas)) { const e = etapaDe(h, id); if (e.t === 'corrida' || e.t === 'pegar') a.n = 0; }
    for (const n of this.gente) { const l = lugarDe(h, n.p); n.x = l.x; n.z = l.z; n.r = l.r || 0; } this._fixos(); this.sujo = true; this._estado(); this._gente(true);
    if (novo) { const n = this.achar('mestra'); this.j.ui.prologo(PROLOGO, () => this._comecar(MISSOES.get('c0_poco'), n)); }
  }
  parar() { this.j.palco.cancelar(); this._limpar(this.objs); this.objs = []; this._limpar(this.fixos); this.fixos = []; for (const n of this.gente) this._some(n); this.bicho?.b.grupo.removeFromParent(); this.bicho = null; this.fundo?.removeFromParent(); this.fundo = null; }
  _limpar(l) { for (const o of l) { o.o?.removeFromParent(); o.luz?.removeFromParent(); o.luz?.material.dispose(); } }

  /** Coisas que mudam com a historia mas nao sao de nenhuma missao: velas, lampioes, bonecos, paginas, mapas. */
  _fixos() {
    this._limpar(this.fixos); const h = this.h, l = (this.fixos = []), poe = (peca, x, z, y = altura(x, z), r = 0, cores, extra = {}) => { const o = criarObjeto(peca, cores); o.position.set(x, y, z); o.rotation.y = r; this.grupo.add(o); l.push({ o, x, z, ...extra }); return o; };
    const v = velasAcesas(h), y = altura(MESA.x, MESA.z); v.forEach((a, i) => { if (a) { const g = (i * 2 * PI) / 7 - PI / 2; poe('chama', MESA.x + cos(g) * 1.12, MESA.z - sin(g) * 1.12, y + 1.17, 0, null, { pisca: i }); } });
    if (h.feitas.c7_cadeira) { const g = (6 * 2 * PI) / 7 - PI / 2; poe('chama', MESA.x + cos(g) * 1.12, MESA.z - sin(g) * 1.12, y + 1.17, 0, null, { pisca: 6 }); }
    const LAS = ['#cf4a3c', '#3d74c4', '#ecc24a', '#8c2f2b', '#2f8f8a', '#d76a9a', '#e8863a']; BONECOS.forEach((b, i) => { const q = altura(b.x, b.z); if (b.rosto || h.feitas.c7_cadeira) poe('boneco_rosto', b.x, b.z, q, b.r); if (b.rosto || h.feitas.c4_yeti) poe('cachecol', b.x, b.z, q, b.r, { vermelho: LAS[i] }); });
    PAGINAS.forEach((p, i) => { if (!h.paginas.includes(i)) poe('pagina', p.x, p.z, undefined, i * 1.7, null, { pagina: i, brilha: '#ffe9b0' }); });
    for (const m of LISTA) if (m.acha && !h.feitas[m.id] && !h.ativas[m.id]) poe(m.acha.peca, m.acha.x, m.acha.z, undefined, 0.6, null, { acha: m, brilha: '#8fe0a0' });
    const luz = (id, a) => this.j.mundo.acender(id, a), c0 = h.ativas.c0_noite, c6 = h.ativas.c6_farois; LAMPIOES.forEach((_, i) => luz(`lampiao${i}`, !!h.feitas.c0_noite || (c0 && (c0.etapa > 0 || c0.ok.includes(i))))); FAROIS_PICO.forEach((_, i) => luz(`farol${i}`, !!h.feitas.c6_farois || (c6 && (c6.etapa > 0 || c6.ok.includes(i)))));
    const n = v.filter(Boolean).length, g = noiteGrande(h); this.j.mundo.noites = h.feitas.c7_fim ? 0 : n; this.j.mundo.noiteGrande = g;
  }
  /** Objetos das etapas em andamento. */
  _objetos() {
    this._limpar(this.objs); this.objs = []; const h = this.h, poe = (id, x, z, op = {}) => { const o = { id, x, z, r: op.r || 2.4, ...op }; const y = noFundo(x) ? 0 : altura(x, z); if (op.peca) { o.o = criarObjeto(op.peca, op.cores); o.o.position.set(x, y + (op.y || 0), z); o.o.rotation.y = op.giro ?? 0.5; this.grupo.add(o.o); } if (op.cor) { o.luz = feixe(op.cor); o.luz.position.set(x, y, z); this.grupo.add(o.luz); } this.objs.push(o); return o; };
    for (const m of ativas(h)) {
      const e = etapaDe(h, m.id), a = h.ativas[m.id], cor = CORES[m.tipo];
      if (e.t === 'mexer') for (const p of pontosDe(h, m.id)) poe(m.id, p.x, p.z, { r: p.r, peca: p.peca, cores: p.cores, cor: e.segredo || p.peca === 'cristal_gelo' ? null : cor, dica: p.dica, ponto: p.i, segredo: e.segredo });
      if (e.t === 'luta' && a.n < 1 && e.sobra?.antes) poe(m.id, e.x, e.z, { peca: e.sobra.peca, cores: e.sobra.cores }); if (e.t === 'guiar' && m.etapas[a.etapa + 1]?.sobra?.antes) poe(m.id, e.ate.x, e.ate.z, { peca: m.etapas[a.etapa + 1].sobra.peca });
      if (e.t === 'luta' && a.n >= 1 && e.sobra) poe(m.id, e.x, e.z, { r: 2.6, peca: e.sobra.peca, cores: e.sobra.cores, cor, dica: e.sobra.dica, sobra: true });
      if (e.t === 'cavar' && a.n >= 1) { poe(m.id, e.x, e.z, { r: 2.4, peca: 'movel_bau', cor: a.n >= 2 || !e.guarda ? cor : null, dica: 'Abrir o baú enterrado', bau: true }); poe(m.id, e.x, e.z, { peca: 'cova', y: -0.05 }); }
      if (e.t === 'ir' || e.t === 'emote') poe(m.id, e.x, e.z, { cor });
      if (e.t === 'seguir') poe(m.id, e.ate.x, e.ate.z, { cor });
      if (e.t === 'aros') e.aros.forEach(([x, z, y], i) => { if (i < a.n) return; const v = e.aros[i + 1] || e.aros[i - 1], o = poe(m.id, x, z, { peca: 'aro_voo', giro: atan2(v[0] - x, v[1] - z), anel: i, cores: i === a.n ? { pano4: '#ffe27a', pano: '#ffb03a' } : null }); o.o.position.y = y; if (i > a.n) o.o.scale.setScalar(i === a.n + 1 ? 0.85 : 0.6); });
      if (e.t === 'corrida') e.pontos.forEach(([x, z], i) => { if (i < a.n) return; const v = e.pontos[i + 1] || e.pontos[i - 1], g = atan2(v[0] - x, v[1] - z), o = poe(m.id, x, z, { peca: 'anel_corrida', giro: g, anel: i }); if (i === a.n) { o.luz = feixe('#ffd24a'); o.luz.position.set(x, altura(x, z), z); this.grupo.add(o.luz); } else o.o.scale.setScalar(i === a.n + 1 ? 0.8 : 0.55); });
    }
    const bi = ativas(h).find((m) => etapaDe(h, m.id).t === 'pegar'); if (bi && !this.bicho) { const e = etapaDe(h, bi.id), b = criarAnimal(e.bicho); this.grupo.add(b.grupo); this.bicho = { id: bi.id, e, b, x: e.x, z: e.z, r: 0, vel: 0, a: 0 }; } else if (!bi && this.bicho) { this.bicho.b.grupo.removeFromParent(); this.bicho = null; }
    const se = ativas(h).find((m) => ['seguir', 'guiar'].includes(etapaDe(h, m.id).t)), quem = se && etapaDe(h, se.id).quem; this.companhia = se ? { id: se.id, e: etapaDe(h, se.id), n: this.gente.find((n) => n.id === quem) } : null;
  }
  marcar() { this.sujo = true; }

  // ================================================================ gente
  _some(n) { if (n.b) { n.b.limpar(); n.b.grupo.removeFromParent(); n.b = null; } n.aqui = false; }
  _monta(n) {
    const p = n.p, b = p.animal ? criarAnimal(p.animal) : new Boneco(); if (!p.animal) b.montar(p.ap || null, p.v, p.especie || null); if (p.fantasma) b.grupo.traverse((m) => { if (m.isMesh) { m.material = matFantasma(p.fantasma); m.castShadow = false; } });
    b.grupo.rotation.y = n.r; n.b = b; this.grupo.add(b.grupo);
  }
  _gente(ja = false) {
    const e = this.j.eu, h = this.h; for (const n of this.gente) {
      const l = lugarDe(h, n.p), ve = visivel(h, n.p), perto = dist(n, e) < 75, seg = this.companhia?.n === n; n.casa = l; n.deitado = l.deitado ?? n.p.deitado ?? 0; n.escala = l.escala || 1; n.nome = nomeDe(h, n.id);
      n.fica = !!n.p.resgate && !ja && !!n.b && dist(n, l) > 60 && dist(n, e) < 45; // depois do resgate, so vai embora quando voce se afasta
      if (!seg && !n.fica && dist(n, l) > 0.3 && (ja || !perto || !n.b || dist(n, l) > 60)) { n.x = l.x; n.z = l.z; n.r = l.r || 0; } if (!ve || dist(n, e) > 85) { if (n.b) this._some(n); n.aqui = false; continue; } n.aqui = true; if (!n.b && perto) this._monta(n);
    }
  }
  _moverGente(dt) {
    const j = this.j, e = j.eu; for (const n of this.gente) {
      if (!n.b) continue; const d = dist(n, e); if (d > 60) { n.b.grupo.visible = d < 75; continue; } n.b.grupo.visible = true; let vel = 0, alvo = n.casa?.r ?? n.r; const seg = this.companhia?.n === n && this.companhia;
      if (seg && seg.e.t === 'guiar') [vel, alvo] = this._guia(n, seg.e, dt);
      else if (seg) { const df = dist(n, e); if (df > 2.6 && df < 26) { vel = min(6.6, df * 1.7); alvo = atan2(e.x - n.x, e.z - n.z); mover(n, n.x + sin(alvo) * vel * dt, n.z + cos(alvo) * vel * dt, 0.3); } else alvo = atan2(e.x - n.x, e.z - n.z); }
      else if (n.casa && !n.fica && dist(n, n.casa) > 0.25) { vel = n.p.resgate ? min(6.4, 3 + dist(n, n.casa) * 0.5) : 3.2; alvo = atan2(n.casa.x - n.x, n.casa.z - n.z); n.x += sin(alvo) * vel * dt; n.z += cos(alvo) * vel * dt; colidir(n, 0.3); if (dist(n, n.casa) < 0.6) { n.x = n.casa.x; n.z = n.casa.z; } }
      else if (d < 7 && !n.deitado) alvo = atan2(e.x - n.x, e.z - n.z);
      n.r = gira(n.r, alvo, dt * 5); n.y = noFundo(n.x) ? 0 : altura(n.x, n.z) + (n.casa?.y || 0); const g = n.b.grupo; g.position.set(n.x, n.y + (n.deitado || 0) + (n.p.fantasma ? 0.12 + sin(j.t * 1.6) * 0.06 : 0), n.z); g.rotation.set(n.deitado ? -PI / 2 : 0, n.r, 0, 'YXZ'); g.scale.setScalar(n.escala || 1);
      const vira = atan2(e.x - n.x, e.z - n.z) - n.r, fala = j.palco.falaDe(n.id) || (n.fala && n.fala.ate > j.t && !j.palco.ativa); if (n.fala?.v && !n.fala.v.fim) { if (d > 15 || j.palco.ativa) n.fala.v.parar(); else n.fala.v.volume(min(1, 1.25 - d / 12)); } n.b.animar(dt, { vel, falando: fala && !n.fala?.v?.fim, fala: j.palco.volume(n.id) || (n.fala?.som ? n.fala.som() : 0), olha: d < 9 && !n.deitado && Math.abs(atan2(sin(vira), cos(vira))) < 1.8 ? [atan2(sin(vira), cos(vira)), (n.p.animal ? 0 : -(e.y - n.y) / Math.max(1, d))] : null, rampa: n.deitado || noFundo(n.x) ? null : rampaDe(n.x, n.z, n.r), emote: vel ? null : n.casa?.pose && !seg && !j.palco.falaDe(n.id) ? n.casa.pose : n.festa > j.t ? n.gesto || 'acenar' : n.id === 'grubnaldo' && d < 14 ? 'dancar' : null }); if (n.p.fantasma && j._q % 6 === 0) j.ef.jato({ x: n.x, y: n.y + 0.5, z: n.z, n: 1, cor: n.p.fantasma, vel: 0.4, vida: 1.1, tam: 0.12, grav: -0.7, espalha: 0.4 });
      const longe = n.p.socorro && !this.h.feitas[n.p.socorro] && !this.h.ativas[n.p.socorro] ? 19 : 7;
      if (d < longe && !n.perto) { n.perto = true; if (!this.h.achados.includes(`p_${n.id}`)) { this.h.achados.push(`p_${n.id}`); j.ui.marcar(); } if (n.falou < j.t - 45 && !j.palco.ativa && !dentroDeCasa(e.x)) { n.festa = j.t + 2; n.gesto = 'acenar'; this._papo(n); } } else if (d > longe + 5) n.perto = false;
    }
  }
  /** Pessoa mais perto, para o heroi virar a cabeca. */
  maisPerto(p, raio) { let m = null, r = raio; for (const n of this.gente) if (n.b && n.aqui) { const d = dist(n, p); if (d < r) { r = d; m = n; } } return m; }
  /** Vai na frente mostrando o caminho, contorna o que atrapalha e espera quem ficou para tras. */
  _guia(n, et, dt) {
    const j = this.j, e = j.eu, g = (n.guia ||= { t: 0, x: n.x, z: n.z, desvio: 0, ate: 0, vezes: 0 }), falta = dist(n, et.ate), d = dist(n, e); if (d > 11 || falta < et.para) { if (d > 11 && !(this.esperaT > j.t) && !j.palco.ativa) { this.esperaT = j.t + 8; n.festa = j.t + 2; n.gesto = 'acenar'; n.fala = { t: 'Por aqui!', ate: j.t + 2.6 }; } g.t = 0; g.x = n.x; g.z = n.z; return [0, atan2(e.x - n.x, e.z - n.z)]; }
    g.t += dt; if (g.t > 0.6) { if (hypot(n.x - g.x, n.z - g.z) < 0.9) { g.desvio = (++g.vezes % 2 ? 1 : -1) * 1.25; g.ate = j.t + 0.9; } g.t = 0; g.x = n.x; g.z = n.z; }
    const alvo = atan2(et.ate.x - n.x, et.ate.z - n.z) + (g.ate > j.t ? g.desvio : 0), vel = min(5.4, 3.4 + max(0, 7 - d) * 0.45), x = n.x + sin(alvo) * vel * dt, z = n.z + cos(alvo) * vel * dt; if (g.vezes > 8) { n.x = x; n.z = z; if (g.vezes++ > 60) g.vezes = 0; } else mover(n, x, z, 0.3); return [vel, alvo];
  }
  _papo(n) { const t = n.p.socorro && !this.h.feitas[n.p.socorro] ? (this.h.ativas[n.p.socorro] ? null : PAPO[n.id].socorro[0]) : n.p.resgate && !this.h.feitas[n.p.resgate] ? null : papoDe(n.id, capitulo(this.h)); n.falou = this.j.t; if (!t) return; const v = this.j.palco.ativa ? null : dizer(n.id, t, null, { rua: true }); n.fala = { t: noIdioma(n.id, t), v, ate: this.j.t + Math.max(3.5 + t.length * 0.05, v ? v.dur + 0.6 : 0), som: v ? v.nivel : null }; }
  /** Simbolo em cima da cabeca: exclamacao para missao nova, interrogacao para entrega. */
  sinal(n) {
    const l = assuntos(this.j.heroi, n.id); if (!l.length) return null; const e = l.find((a) => a.tipo === 'entrega' && !a.falta.length); if (e) return { s: '?', cor: CORES[e.m.tipo] }; const v = l.find((a) => a.tipo === 'nova' && !a.cedo); if (v) return { s: '!', cor: CORES[v.m.tipo] };
    if (l.some((a) => a.tipo === 'entrega')) return { s: '?', cor: '#b8b2a6' }; return { s: '!', cor: '#9a948a' };
  }

  // ================================================================ conversar
  falar(n) {
    const j = this.j, h = this.h, l = assuntos(j.heroi, n.id); n.fala = null; const pronta = l.find((a) => a.tipo === 'entrega' && !a.falta.length), nova = l.find((a) => a.tipo === 'nova' && !a.cedo);
    if (pronta) { const e = etapaDe(h, pronta.m.id); return j.palco.tocar(e.d, { quem: n, fim: (saiu) => { if (!saiu) this.passar(pronta.m.id); } }); } if (nova) return this._comecar(nova.m, n);
    const falta = l.find((a) => a.tipo === 'entrega'), cedo = l.find((a) => a.cedo); if (falta) j.ui.aviso(`Ainda falta: ${falta.falta.map(([k, q]) => `${q} ${MATERIAIS[k].nome}`).join(', ')}`); else if (cedo) j.ui.aviso(`${n.nome} tem algo para você a partir do nível ${cedo.m.minimo}`); this._papo(n); som('clique'); n.b && (n.festa = j.t + 1.6); if (n.p.painel) j.ui.abrir(n.p.painel);
  }
  _comecar(m, n = null) { const aviso = m.nivel > this.j.heroi.nivel + 1 ? `\n: Recomendado para o nível ${m.nivel}. Você está no ${this.j.heroi.nivel}.` : ''; this.j.palco.tocar((m.abre || '') + (m.tipo === 'estranho' ? aviso + ACEITA : ''), { quem: n, fim: (saiu) => { if (saiu) return; this.iniciarMissao(m); } }); }
  iniciarMissao(m) {
    const j = this.j; if (!podeComecar(j.heroi, m)) return; const nova = m.tipo === 'principal' && !HISTORIA.some((x) => x.cap === m.cap && x !== m && x.tipo === 'principal' && (this.h.feitas[x.id] || this.h.ativas[x.id])); comecar(j.heroi, m.id); som('missao');
    if (nova) j.ui.capitulo(CAPITULOS[m.cap]); else j.ui.banner(m.nome, TIPOS[m.tipo]); this._entrou(m.id); j.salvar();
  }
  _entrou(id) {
    const e = etapaDe(this.h, id); this.sujo = true; this.soltos[id] = {}; this._fixos(); this.j.ui.marcar(); if (!e) return; if (e.t === 'cavar') { som('papel'); this.j.ui.aviso(`Mapa novo no diário: ${e.titulo}`, 'bom'); } if (e.t === 'falar' && e.fundo) this.j.apos(2.6, () => this._falaFundo(id)); if (jaTem(this.j.heroi, e) >= 0 && (this.h.ativas[id].n = jaTem(this.j.heroi, e)) >= total(e)) this.j.apos(1.2, () => { if (etapaDe(this.h, id) === e) this.terminarEtapa(id); });
  }
  _falaFundo(id) { const e = etapaDe(this.h, id); if (!e?.fundo || !noFundo(this.j.eu.x) || this.j.palco.ativa || !this.j.eu.vivo) return; if (e.final) this._pequena(); this.j.palco.tocar(e.d, { quem: e.final ? { x: FUNDO.x, z: FUNDO.z + 10, y: 0, alto: 0.72 } : { x: FUNDO.x, z: FUNDO.z - 5, y: 0, alto: 1.1 }, fim: (saiu) => { if (!saiu) this.passar(id); } }); }
  /** Depois da luta: a cobra do tamanho que ela sempre teve, e a Tuca do lado. */
  _pequena() {
    const j = this.j, x = FUNDO.x, z = FUNDO.z + 10; for (const s of j.saques) { if (s.tipo === 'item' && j.heroi.mochila.length >= 48) j.heroi.casa.bau.push(s.item); else j._pegar(s); s.o.removeFromParent(); } j.saques = []; j.irPara(x, z + 2.6); j.eu.r = PI; j.eu.emote = null; if (this.mansa) return;
    const s = new Serpente('mboitata'), p = PESSOAS.tuca, t = new Boneco().montar(p.ap, p.v, null, null); s.grupo.scale.setScalar(0.3); s.grupo.position.set(x, 0, z); t.grupo.position.set(x - 1.5, 0, z + 0.5); t.grupo.rotation.y = 1.1; j.cena.add(s.grupo, t.grupo); this.mansa = { s, t };
  }
  /** A etapa acabou: mostra o que tiver para mostrar e segue. */
  terminarEtapa(id, quem = null) { const e = etapaDe(this.h, id); if (!e || this.soltos[id]?.fim) return; (this.soltos[id] ||= {}).fim = true; const vai = () => this.passar(id); e.depois ? this.j.palco.tocar(e.depois, { quem, fim: vai }) : vai(); }
  passar(id) {
    const j = this.j, m = MISSOES.get(id), r = avancar(j.heroi, id); if (!r) return; j.ui.marcar();
    if (!r.acabou) { som('pegar'); this._entrou(id); j.salvar(); return; }
    const { xp, ouro, item, gemas } = r.premio, ganho = Math.round(xp * j.ficha.xp); som(item ? 'raro' : 'missao'); j.ui.premio({ nome: m.nome, tipo: TIPOS[m.tipo], cor: CORES[m.tipo], xp: ganho, ouro, item, fim: m.fim }); if (item && j.heroi.mochila.length >= 48) j.heroi.casa.bau.push(item), j.ui.aviso(`Mochila cheia: ${item.nome} foi para o baú de casa`, 'bom'); else if (item) j.heroi.mochila.push(item); for (const g of gemas) j.pegouGema(g);
    j.dar({ xp: ganho, ouro }); j.pontuar(PONTOS.missao(m)); j.mundao.conta('missao'); j.mundao.capitulo(capitulo(this.h)); j.heroi.guilda.xp += 15 + m.nivel * 3; this._fixos(); this.sujo = true; j.salvar(); if (id === 'c7_fim') this._final(); if (id === 'c7_dia') j.apos(5.5, () => j.ui.creditos()); this.autoT = j.t + 3;
  }

  // ================================================================ acontecimentos
  evento(tipo, alvo, n = 1) { this.j.mundao.conta(tipo, alvo, n); if (tipo === 'defender') somar(this.j.heroi, 'defesas'); for (const x of acontecer(this.j.heroi, tipo, alvo, n)) if (x.pronta) this.terminarEtapa(x.id); else this.j.ui.marcar(); }
  /** Avisos que vem da simulacao. */
  luta(d) {
    const j = this.j, [id, et] = d.k.split(':'), a = this.h.ativas[id], minha = a && a.etapa === +et, def = lutaDe(id, +et); if (!def) return; const perto = dist(def, j.eu) < def.raio + 30;
    if (d.fase === 'onda') { this.viva = { k: d.k, ate: j.t + 3 }; if (perto) { if (d.de > 1) j.ui.aviso(d.onda === d.de ? 'Última onda!' : `Onda ${d.onda} de ${d.de}`, 'ruim'); som(def.fundo ? 'rugido' : 'grito'); if (def.ondas[d.onda - 1].some((x) => /^sem_/.test(x))) som('sussurro'); } }
    if (d.fase === 'fugiu') { this.viva = null; if (minha && j.eu.vivo) j.ui.aviso('Eles sumiram no mato. Volte lá para tentar de novo.', 'ruim'); }
    if (d.fase === 'venceu') { this.viva = null; if (!minha || a.n >= (def === etapaDe(this.h, id) || !etapaDe(this.h, id).guarda ? 1 : 2) || !d.quem.includes(j.eu.id)) return; const e = etapaDe(this.h, id); a.n = e.t === 'cavar' ? 2 : 1; this.sujo = true; som('missao'); if (e.t === 'luta' && !e.sobra) j.apos(1.3, () => this.terminarEtapa(id)); else if (e.t !== 'seguir') j.ui.aviso(e.t === 'cavar' ? 'Caminho livre. Abra o baú!' : `Caminho livre: ${e.sobra.dica.toLowerCase()}`, 'bom'); j.ui.marcar(); }
  }
  morreu(d) { const l = /^q:(\w+):(\d+):/.exec(d.id); if (!l) return; const e = lutaDe(l[1], +l[2]); if (e?.vozes) this.dizer(d.x, altura(d.x, d.z) + 1.7, d.z, e.vozes[(this._voz = (this._voz || 0) + 1) % e.vozes.length], 3.4); }
  dizer(x, y, z, t, dura = 3) { this.falas.push({ x, y, z, t, ate: this.j.t + dura }); if (this.falas.length > 4) this.falas.shift(); }
  chamado(d) {
    const j = this.j, i = j.inimigos.get(d.id), c = i && CHEFE_DE[i.tipo]; if (!i) return; const q = d.quem === j.eu.id ? j.eu : j.outros.get(d.quem), nome = i.d.rig === 'serpente' ? 'Olha pra mim!' : `${c?.e.chama || 'Ei'}!`; if (q) this.dizer(q.x, (q.y || 0) + 1.9, q.z, nome, 2.6);
    j.apos(0.9, () => { const t = i.d.rig === 'serpente' ? (d.vez ? 'Fala... de novo. Fala comigo de novo.' : 'Você... ainda sabe quem é?') : d.vez ? 'Eu lembro. Eu lembro...' : c?.e.resposta; if (t && !i.morto) this.dizer(i.x, i.y + i.topo * 0.95, i.z, t, 5); }); j.ef.anel(i.x, i.z, 7, '#ffe9a0', 0.9); j.ef.pilar(i.x, i.z, 1.6, '#ffe9a0', 1.4); som('cura'); som('sussurro'); if (dist(i, j.eu) < 40) j.ui.aviso('Ele parou para escutar. Bata agora!', 'bom');
  }
  /** Os seis seguram a corda: na ultima parte da luta final, eles ajudam. */
  ajuda() {
    const j = this.j, e = j.eu; if (!noFundo(e.x)) return; ['juca', 'damiao', 'rosa', 'nino', 'bras', 'aurora'].forEach((id, i) => j.apos(i * 0.35, () => { const a = (i / 6) * 2 * PI, x = FUNDO.x + sin(a) * 17, z = FUNDO.z + cos(a) * 17, p = PESSOAS[id]; j.ef.pilar(x, z, 1.3, p.fantasma, 2.4); j.ef.anel(x, z, 4, p.fantasma, 0.8); this.dizer(x, 2, z, ['Come, que sara!', 'Seis... sete. Estamos todos.', 'Respira, {nome}.', 'Achei você primeiro!', 'Eu seguro. Vai.', 'Agora, guris!'][i].replace('{nome}', j.heroi.nome), 3.6); som('cura'); }));
    j.apos(1.8, () => { this.letras = 0; j.curar(j.ficha.vidaMax * 0.45); e.mana = j.ficha.manaMax; j.ativar({ nome: 'Os seis seguram a corda', bonus: { dano: 25, defesa: 40, regen: 1 }, dura: 45, cor: '#ffe9a0', icone: 'Users' }); j.ui.banner('Os seis seguram a corda', 'Mais dano, mais defesa e vida de volta'); });
  }
  /** Cada mordida da cobra come uma letra do nome. */
  mordida() { const n = this.j.heroi.nome.length; this.letras = min(n, this.letras + 1); this.j.ui.marcar(); if (this.letras >= n) { this.letras = Math.floor(n / 2); this.j.eu.status.gelo = { ate: this.j.t + 2.5, dps: 0 }; this.j.ui.aviso('Quem... quem é você mesmo?', 'ruim'); som('sussurro'); } }
  beberam(efeitos) { for (const k in efeitos) this.evento('beber', k); }

  // ================================================================ o que da para fazer aqui
  perto(por) {
    const j = this.j, e = j.eu, h = this.h; if (this.fimT) return;
    for (const n of this.gente) if (n.aqui && n.b && this.companhia?.n !== n && !(n.p.resgate && h.ativas[n.p.resgate] && !this.sinal(n))) por(n, n.deitado ? 3.2 : 2.9, `Falar com ${n.nome}`, () => this.falar(n), this.sinal(n) ? 1.8 : 0.9);
    for (const o of this.objs) { if (!o.dica) continue; if (o.bau && etapaDe(h, o.id).guarda && h.ativas[o.id].n < 2) continue; por(o, o.r, o.dica, () => (o.bau ? this._abrirBau(o) : o.sobra ? this._sobra(o) : this._mexer(o)), 1.6); }
    for (const f of this.fixos) { if (f.pagina !== undefined) por(f, 2, 'Pegar a folha do caderno', () => this._pagina(f)); if (f.acha) por(f, 2.4, f.acha.acha.dica, () => { if (j.heroi.nivel < f.acha.minimo) return j.ui.aviso(`Volte aqui a partir do nível ${f.acha.minimo}`, 'ruim'); som('papel'); this._comecar(f.acha); }); }
    for (const m of ativas(h)) { const et = etapaDe(h, m.id); if (et.t === 'cavar' && h.ativas[m.id].n < 1 && dist(et, e) < 11) por({ x: e.x, z: e.z + 1.2 }, 9, 'Cavar aqui', () => this._cavar(m.id, et), -3); }
    this.chefePerto(por);
    const f = h.ativas.c7_fim, amigo = [...j.outros.values()].some((o) => noFundo(o.x)); if (((f && f.etapa > 0) || amigo) && !noFundo(e.x)) por({ x: 0, z: 0 }, 2.8, f ? 'Descer pelo poço' : 'Descer para ajudar', () => this._descer(), 3); if (noFundo(e.x) && !this.viva) por({ x: FUNDO.x + 22, z: FUNDO.z }, 3.4, 'Subir pela corda', () => j.ui.cortina('#000', () => { this._subir(); }));
  }
  /** Chefe enfraquecido por perto: da para chamar pelo nome, tambem de dentro do barco. */
  chefePerto(por) { const j = this.j, e = j.eu, i = [...j.inimigos.values()].find((x) => x.d.chefe && !x.morto && dist(x, e) < 28 && this._podeChamar(x)); if (i) por({ x: e.x, z: e.z }, 9, i.d.rig === 'serpente' ? 'Olhar nos olhos dela' : `Chamar pelo nome: ${CHEFE_DE[i.tipo].e.chama}`, () => { if (j.mando) j.sim.chamar(e.id, i.id); else j.rede.enviar('ch', i.id, j.rede.anfitriao); i.chamou = (i.chamou || 0) + 1; }, 9); }
  _podeChamar(i) { const c = CHEFE_DE[i.tipo], a = c && this.h.ativas[c.id]; if (i.d.rig !== 'serpente' && !(c && (this.h.feitas[c.id] || (a && MISSOES.get(c.id).etapas[a.etapa] === c.e)))) return false; const k = i.vida / i.vidaMax, n = i.chamou || 0; return (n === 0 && k < 0.6) || (n === 1 && k < 0.28); }
  _mexer(o) {
    const j = this.j, h = this.h, e = etapaDe(h, o.id); if (e?.t !== 'mexer') return; const p = e.pontos[o.ponto]; som(e.som || (o.peca === 'pagina' ? 'papel' : e.segredo ? 'risada' : 'pegar')); j.eu.emote = null; if (!e.senta && !e.desce) j._agir('colher', 0.6, () => {}); if (p.raio) { j.ef.raio({ x: o.x + 1, y: altura(o.x, o.z) + 26, z: o.z - 2 }, { x: o.x, y: altura(o.x, o.z) + 1, z: o.z }, '#fff2a8', 0.16, 0.35); j.ef.tremer(0.25); som('raio'); } if (p.gira) j.alem.fecha = 4; if (e.som === 'fogo') { j.ef.explosao(o.x, altura(o.x, o.z) + 1.4, o.z, 1.2, '#ffb65c'); }
    if (e.desce) return this._descer(); const fim = tocarPonto(h, o.id, o.ponto); this._fixos(); this.sujo = true; j.ui.marcar(); const vai = () => { if (fim) this.terminarEtapa(o.id); else if (total(e) > 1) j.ui.aviso(`${andamento(j.heroi, o.id).conta}`, 'bom'); };
    if (e.senta) { const s = MESA; j.irPara(s.x, s.z + 2.35); j.eu.r = PI; j.eu.emote = 'sentar'; } p.fala ? j.palco.tocar(p.fala, { fim: vai }) : e.depois && fim ? j.apos(0.55, vai) : vai();
  }
  _sobra(o) { const e = etapaDe(this.h, o.id); som(e.sobra.peca === 'pagina' ? 'papel' : 'pegar'); this.j._agir('colher', 0.6, () => {}); this.j.palco.tocar(e.sobra.fala, { fim: () => this.terminarEtapa(o.id) }); }
  _pagina(f) {
    const j = this.j, h = this.h, i = f.pagina, p = PAGINAS[i]; if (h.paginas.includes(i)) return; h.paginas.push(i); som('papel'); this._fixos(); const xp = Math.round(xpPara(j.heroi.nivel) * 0.09);
    j.palco.tocar(`: Folha arrancada de um caderno. "${p.titulo}".\n: ${p.texto}`, { fim: () => { j.dar({ xp }); j.ui.aviso(`Página ${h.paginas.length} de ${PAGINAS.length} · +${xp} xp`, 'bom'); j.salvar(); } });
  }
  _cavar(id, e) {
    const j = this.j, eu = j.eu, d = dist(e, eu), s = (this.soltos[id] ||= {}); if (s.cava > j.t) return; s.cava = j.t + 1; j._agir('colher', 0.9, () => {}); som('cavar'); j.apos(0.45, () => { som('cavar'); j.ef.poeira(eu.x + sin(eu.r) * 0.7, eu.z + cos(eu.r) * 0.7, 9, 0.5, '#6b4c33'); });
    j.apos(0.95, () => { const a = this.h.ativas[id]; if (!a || a.n) return; if (d < 2.3) { a.n = 1; this.sujo = true; som('raro'); j.ef.explosao(e.x, altura(e.x, e.z) + 0.5, e.z, 1.6, '#ffd24a'); if (e.guarda) { j.ui.banner('Achou!', 'Mas não era só você que procurava'); } else j.ui.banner('Achou!', 'Tem uma caixa aqui'); j.ui.marcar(); } else { const frio = s.ultimo && d > s.ultimo + 0.3 ? ' Está esfriando.' : s.ultimo && d < s.ultimo - 0.3 ? ' Está esquentando!' : ''; j.ui.aviso(`${d < 4 ? 'Terra fofa! É bem aqui do lado.' : d < 6.5 ? 'Só pedra. Mas a terra foi mexida faz tempo.' : 'Nada além de minhoca.'}${frio}`); s.ultimo = d; } });
  }
  _abrirBau(o) { const j = this.j, e = etapaDe(this.h, o.id); if (this.soltos[o.id]?.abriu) return; (this.soltos[o.id] ||= {}).abriu = true; som('porta'); som('raro'); j.ef.explosao(o.x, altura(o.x, o.z) + 0.7, o.z, 1.6, '#ffd24a'); const nv = MISSOES.get(o.id).nivel; j._soltar({ tipo: 'ouro', n: Math.round(12 + nv * 6) }, o.x, o.z); j._soltar({ tipo: 'mat', id: ['trevo', 'essencia', 'minerio', 'mel'][nv % 4], n: 2 }, o.x, o.z); j.apos(0.8, () => j.palco.tocar(e.achou, { fim: () => this.terminarEtapa(o.id) })); }

  // ================================================================ fundo do poco e fim
  _descer() {
    const j = this.j, a = this.h.ativas.c7_fim; som('porta'); j.ui.cortina('#000', () => { this._montarFundo(); j.irPara(FUNDO.x, FUNDO.z + 15); j.eu.r = PI; j.cam.yaw = 0; j.eu.vida = j.ficha.vidaMax; j.eu.mana = j.ficha.manaMax; if (a?.etapa === 0) { tocarPonto(this.h, 'c7_fim', 0); j.apos(0.8, () => this.terminarEtapa('c7_fim', { x: FUNDO.x, z: FUNDO.z - 4, y: 0, alto: 1.5 })); } else if (a?.etapa === 2) j.apos(1, () => this._falaFundo('c7_fim')); });
  }
  _montarFundo() {
    if (this.fundo) return; const g = (this.fundo = new THREE.Group()); g.position.set(FUNDO.x, 0, FUNDO.z); g.add(criarObjeto('fundo_poco')); const geo = new THREE.CircleGeometry(34, 48).rotateX(-PI / 2), n = geo.attributes.position.count, pe = [7, 0.95, 0], cor = new THREE.Color('#6d6276'); geo.setAttribute('color', new THREE.BufferAttribute(Float32Array.from({ length: n * 3 }, (_, i) => cor.toArray()[i % 3]), 3)); geo.setAttribute('aMat', new THREE.BufferAttribute(Float32Array.from({ length: n * 3 }, (_, i) => pe[i % 3]), 3)); const chao = new THREE.Mesh(geo, matCenario); chao.receiveShadow = true; g.add(chao);
    const lago = new THREE.Mesh(new THREE.CircleGeometry(7.5, 40).rotateX(-PI / 2).translate(0, 0.03, 0), new THREE.MeshStandardMaterial({ color: '#0a070c', roughness: 0.08, metalness: 0.6 })); g.add(lago); for (let i = 0; i < 7; i++) { const a = ((i + 0.5) / 7) * 2 * PI, o = criarObjeto('cadeira_pedra'); o.position.set(sin(a) * 21, 0, cos(a) * 21); o.rotation.y = a + PI; g.add(o); }
    const corda = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 18, 6).translate(0, 9, 0), new THREE.MeshStandardMaterial({ color: '#b08d5f' })); corda.position.set(22, 0, 0); g.add(corda); this.j.cena.add(g);
  }
  _subir() { const j = this.j; j.irPara(1.8, 3.4); j.eu.r = j.cam.yaw = 0; }
  sairFundo() {
    if (this.mansa) { const { s, t } = this.mansa; s.limpar(); s.grupo.removeFromParent(); t.grupo.removeFromParent(); t.limpar(); this.mansa = null; }
    this.fundo?.removeFromParent(); this.fundo = null; }
  _final() {
    const j = this.j, f = this.h.marcas.fim, cor = f === 'fogo' ? '#ff8a3c' : f === 'guarda' ? '#0b0d1c' : '#fff6e0'; this.fimT = j.t; som('fim'); j.apos(1.2, () => j.ui.cortina(cor, () => { this.fimT = null; this._fixos(); this._subir(); j.mundo.irParaHora(0.285); j.eu.invul = j.t + 4; this.sujo = true; j.ui.soIsto(() => j.ui.capitulo({ sub: { nome: 'Você deu um nome a quem não tinha', guarda: 'Sete seguram a corda', fogo: 'O fogo agora mora em você' }[f] || '', nome: 'O sol nasceu' })); }, 2.2));
  }

  // ================================================================ cada quadro
  _estado() { if (!this.sujo) return; this.sujo = false; this._objetos(); this._gente(); }
  quadro(dt) {
    const j = this.j, e = j.eu, h = this.h; this._estado(); if (j._q % 10 === 0) this._gente(); this._moverGente(dt); if (this.mansa) { this.mansa.s.animar(dt, { vel: 0, preso: true }); this.mansa.t.animar(dt, { vel: 0 }); } this.falas = this.falas.filter((f) => f.ate > j.t); const longe = j.mundo.q.longe;
    if (j._q % 8 === 0) { for (const l of [this.objs, this.fixos]) for (const o of l) { const d = dist(o, e); if (o.o) o.o.visible = d < longe; if (o.luz) o.luz.visible = d < longe && d > 1.5; if (o.brilha && d < 34 && j._q % 24 === 0) j.ef.jato({ x: o.x, y: altura(o.x, o.z) + 0.6, z: o.z, n: 2, cor: o.brilha, vel: 0.5, vida: 1.1, tam: 0.13, grav: -0.5, espalha: 0.35 }); if (o.segredo && d < 16 && j._q % 96 === 0) { som('risada', d); j.ef.jato({ x: o.x, y: altura(o.x, o.z) + 0.5, z: o.z, n: 5, cor: '#bfe9ff', vel: 1, vida: 1.2, tam: 0.14, grav: -0.8, espalha: 0.5 }); } } if (j._q % 32 === 0) this._descobrir(); }
    if (this.autoT < j.t || j._q % 90 === 0) { this.autoT = 1e12; this._autos(); } if (j._q % 12 === 0) this._velas(); if (!e.vivo || j.palco.ativa) { if (this.corrida && !e.vivo) this._perdeu(); return; }
    for (const m of ativas(h)) {
      const et = etapaDe(h, m.id), a = h.ativas[m.id], s = (this.soltos[m.id] ||= {}); if (s.fim) continue; const l = lutaDe(m.id, a.etapa);
      if (l && a.n < (et.t === 'cavar' ? 2 : 1) && !(et.t === 'cavar' && a.n < 1)) { const ali = et.t === 'seguir' ? this.companhia?.n && dist(this.companhia.n, l) < 11 : dist(e, l) < l.raio + (l.fundo ? 0 : l.cerco ? 13 : 6); if (ali && !(s.chamei > j.t) && this.viva?.k !== `${m.id}:${a.etapa}`) { s.chamei = j.t + 2; if (j.mando) j.sim.convocar(e.id, m.id, a.etapa); else j.rede.enviar('cv', [m.id, a.etapa], j.rede.anfitriao); } }
      if (et.t === 'ir' && dist(et, e) < et.raio) this.terminarEtapa(m.id);
      if (et.t === 'emote') { if (e.emote === et.e && dist(et, e) < et.raio) { s.t = (s.t || 0) + dt; if (s.t > (et.dura || 1.3)) { e.emote = null; this.terminarEtapa(m.id); } else if (et.dura && Math.floor(s.t) !== Math.floor(s.t - dt)) j.ui.aviso(`${Math.ceil(et.dura - s.t)}...`); } else s.t = 0; }
      if (et.t === 'aros') this._aros(m, et, a, dt); if (et.t === 'corrida') this._corrida(m, et, a, dt); if (et.t === 'seguir') this._seguir(m, et, a);
      if (et.t === 'guiar') { const n = this.companhia?.n; if (n && dist(n, et.ate) < et.para + 1.2 && dist(n, e) < 15) this.terminarEtapa(m.id, n); }
    }
    if (this.bicho) this._bicho(dt); if (this.viva && j._q % 60 === 0 && !j.sim?.lutas.has(this.viva.k) && j.mando) this.viva = null;
  }
  _autos() { const j = this.j; this.autoT = 1e12; if (j.palco.ativa || !j.eu.vivo) return; const m = LISTA.find((x) => x.auto && podeComecar(j.heroi, x)); if (m) { if (j.t - j.eu.ultimoCombate < 4) return; if (m.abre) this._comecar(m); else this.iniciarMissao(m); } }
  _velas() { for (const f of this.fixos) if (f.pisca !== undefined) { const k = 1 + sin(this.j.t * 9 + f.pisca * 2) * 0.08; f.o.scale.set(1.25, 1.25 * k, 1.25); } }
  _descobrir() {
    const j = this.j, e = j.eu, h = this.h; if (dentroDeCasa(e.x) || noFundo(e.x)) return; const q = zonaEm(e.x); if (q) { const id = `l_${q.id}`; if (h.achados.includes(id)) return; h.achados.push(id); const xp = Math.round(xpPara(j.heroi.nivel) * 0.15); j.apos(q.porao ? 6 : 0, () => { j.ui.aviso(`${q.nome}: lugar secreto descoberto · +${xp} xp`, 'bom'); som('missao'); }); j.dar({ xp }); j.pontuar(8); this.evento('chegar', q.id); return; } this._nevoa(e); for (const m of DESCOBERTAS) {
      const id = m.id; if (h.achados.includes(id) || dist(m, e) > m.r) continue; h.achados.push(id); const xp = Math.round(xpPara(j.heroi.nivel) * (m.ilha ? 0.12 : 0.05)); j.ui.lugar(m.nome, null, `${m.ilha ? 'Ilha descoberta' : 'Lugar descoberto'} · +${xp} xp`); som(m.ilha ? 'missao' : 'item'); j.dar({ xp }); if (m.ilha) { j.pontuar(6); this.evento('ilha', m.ilha); } break;
    }
  }
  /** Tira a nevoa do mapa por onde a pessoa passa e entrega o premio de cada parte. */
  _nevoa(e) {
    const j = this.j, a = j.heroi.atlas; if (j.marca && dist(j.marca, e) < 9) { j.marca = null; som('missao'); j.ui.aviso('Você chegou na sua bandeira', 'bom'); } if (!revelar(a, e.x, e.z, noMar(e.x, e.z) ? 115 : 78)) return; j.ui.marcar();
    for (const n of marcasNovas(a)) { const h = j.heroi, nv = Math.max(1, h.nivel), item = n > 10 ? criarItem({ nivel: nv, raridade: n >= 100 ? 4 : n >= 50 ? 3 : 2, ...(n >= 100 ? { slot: 'costas', base: 'capa' } : {}) }) : null; if (n >= 100) { item.nome = 'Capa de Quem Viu Tudo'; item.nomeProprio = true; } const xp = Math.round(xpPara(nv) * (0.08 + n * 0.0022)); j.ui.banner(`${n}% do mundo explorado!`, n >= 100 ? 'Não sobrou um canto sem pegada sua' : 'O mapa é seu'); som('raro'); j.dar({ xp, ouro: Math.round(20 * nv * (n / 25 + 0.6)), item }); j.pontuar(n >= 100 ? 40 : 8); j.salvar(); }
  }
  /** Bandeira da pessoa: finca, troca de lugar ou tira (null). */
  bandeira(q) { this.j.marca = q; som(q ? 'pegar' : 'papel'); this.j.ui.marcar(); }
  /** Bilhete de garrafa: le na hora (ou depois da briga) e deixa a ilha marcada no mapa. */
  garrafa(g) { const j = this.j, xp = Math.round(xpPara(j.heroi.nivel) * 0.06), le = () => { if (j.t - j.eu.ultimoCombate < 4 || j.emCena || j.ui.aberto) return j.apos(2, le); som('papel'); j.palco.tocar(`: Uma garrafa boiando, com um bilhete dentro.\n: ${g.texto}`, { fim: () => { this.evento('garrafa', g.id); j.dar({ xp }); j.ui.aviso(`Bilhete ${j.heroi.hist.achados.filter((i) => i.startsWith('g_')).length} de ${GARRAFAS.length} · um lugar novo no mapa · +${xp} xp`, 'bom'); j.salvar(); } }); }; j.apos(0.5, le); }
  _corrida(m, et, a, dt) {
    const j = this.j, e = j.eu, c = this.corrida, q = et.pontos[a.n]; if (c && c.id === m.id) { c.t -= dt; if (c.t <= 0) return this._perdeu(et.carga || 'O tempo acabou. Tente de novo!'); if (hypot(e.x - c.x, e.z - c.z) > 12) return this._perdeu('Assim não vale! Tem que ir a pé.'); } if (this.corrida) { this.corrida.x = e.x; this.corrida.z = e.z; }
    if (q && hypot(q[0] - e.x, q[1] - e.z) < 2.7) { if (a.n === 0) { this.corrida = { id: m.id, t: et.tempo, x: e.x, z: e.z }; j.ui.aviso('Valendo!', 'bom'); } a.n++; som('anelc'); j.ef.anel(q[0], q[1], 3, '#ffd24a', 0.4); this.sujo = true; j.ui.marcar(); if (a.n >= et.pontos.length) { const s = this.corrida.t; this.corrida = null; j.ui.banner('Conseguiu!', `Sobraram ${s.toFixed(1)} segundos`); this.terminarEtapa(m.id); } }
  }
  /** Prova de voo: passar por dentro dos aros sem pousar. Cada aro empurra para cima e para a frente. */
  _aros(m, et, a, dt) {
    const j = this.j, v = j.voo.n, c = this.corrida, voa = v && (v.modo === 'plana' || v.modo === 'cai'); if (a.n && c?.id !== m.id) { a.n = 0; this.sujo = true; return; }
    if (c) { c.t -= dt; if (!voa) return this._perdeu('Pousou no meio da prova! Recomece do primeiro aro.'); if (c.t <= 0) return this._perdeu('Demorou demais. Recomece do primeiro aro!'); }
    const q = et.aros[a.n]; if (!q || !voa || !j.alem.passouAro(q)) return; if (!a.n) { this.corrida = { id: m.id, t: et.tempo, ini: j.t }; j.ui.aviso('Valendo!', 'bom'); } this.corrida.t = et.tempo; a.n++; soprar(v, a.n - 1, j.t); som('anelc'); som('sopro'); for (let i = 0; i < 16; i++) { const g = i * 0.393; j.ef.jato({ x: q[0] + sin(g) * 1.6, y: q[2] + cos(g) * 1.6, z: q[1], n: 1, cor: '#ffe27a', vel: 1.4, vida: 0.7, tam: 0.18, grav: 0 }); } this.sujo = true; j.ui.marcar();
    if (a.n >= et.aros.length) { const s = j.t - this.corrida.ini; this.corrida = null; j.ui.banner('A volta inteira!', `Dez aros em ${s.toFixed(1)} segundos`); this.terminarEtapa(m.id); }
  }
  _perdeu(t) { const a = this.corrida && this.h.ativas[this.corrida.id]; if (a) a.n = 0; this.corrida = null; this.sujo = true; if (t) { this.j.ui.aviso(t, 'ruim'); som('erro'); } this.j.ui.marcar(); }
  _seguir(m, et, a) { const n = this.companhia?.n, j = this.j; if (!n) return; if (dist(n, j.eu) > 26 && !(this.esperaT > j.t)) { this.esperaT = j.t + 9; j.ui.aviso(`${n.nome} ficou para trás. Volte para buscar.`, 'ruim'); } if (dist(n, et.ate) < 5.5 && (!et.emboscada || a.n >= 1 || dist(n, et.emboscada) > 40)) this.terminarEtapa(m.id, n); }
  _bicho(dt) {
    const b = this.bicho, j = this.j, e = j.eu, d = dist(b, e), a = this.h.ativas[b.id]; let v = 0; b.susto = d < 6.5 ? 1 : max(0, (b.susto || 0) - dt);
    if (b.susto > 0) { v = 5.1; const f = atan2(b.x - e.x, b.z - e.z), dc = hypot(b.x - b.e.x, b.z - b.e.z); b.a = dc > b.e.raio - 3 ? atan2(b.e.x - b.x, b.e.z - b.z) + (b.lado ||= random() < 0.5 ? 1.1 : -1.1) : f + sin(j.t * 3.1) * 0.7; } else if (sin(j.t * 0.7) > 0.3) { v = 1; b.a += dt * sin(j.t * 1.3); b.lado = 0; } b.r = gira(b.r, b.a, dt * 9); mover(b, b.x + sin(b.r) * v * dt, b.z + cos(b.r) * v * dt, 0.2); b.b.grupo.position.set(b.x, altura(b.x, b.z) + (v > 3 ? Math.abs(sin(j.t * 14)) * 0.08 : 0), b.z); b.b.grupo.rotation.y = b.r; b.b.animar(dt, { vel: v });
    if (d < 1.15 && !(b.livre > j.t)) { const g = b.e.gritos?.[a.n]; a.n++; som('galinha'); j.ef.jato({ x: b.x, y: altura(b.x, b.z) + 0.5, z: b.z, n: 26, cor: '#f4efe4', vel: 3, vida: 0.9, tam: 0.14, grav: 3, brilho: false }); if (g) this.dizer(b.x, altura(b.x, b.z) + 1.1, b.z, g, 3.4); b.livre = j.t + 1.6; if (a.n >= b.e.n) return this.terminarEtapa(b.id); const f = random() * 6.28; b.x = b.e.x + sin(f) * (b.e.raio - 4); b.z = b.e.z + cos(f) * (b.e.raio - 4); colidir(b, 0.3); j.ui.marcar(); }
  }
  /** Para onde o jogador esta indo: usado no mapa, no minimapa e na seta da borda. */
  alvos(id = this.h.segue) { const e = this.j.eu; return id && MISSOES.has(id) ? alvosDe(this.j.heroi, id, dentroDeCasa(e.x) ? { x: 0, z: 0 } : e).map((a) => this._porOnde(a)) : []; }
  /** Alvo que fica do outro lado de uma porta: aponta para a porta. */
  _porOnde(a) { const la = zonaEm(a.x), ca = zonaEm(this.j.eu.x); if (la === ca || ca?.porao) return a; const p = ca ? ca.sobe || ca.beirada : la.porta; return { ...a, x: p.x, z: p.z, r: ca ? undefined : p.raio }; }
  nomeInimigo(i) { const c = CHEFE_DE[i.tipo]; return c && this.h.feitas[c.id] ? `Eco do ${i.d.nome}` : i.d.nome; }
}
