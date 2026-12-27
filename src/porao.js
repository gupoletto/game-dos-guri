// O Subsolo na tela: monta o andar sorteado, faz as salas subirem do chao quando alguem chega, cuida das grades, dos espinhos, do jogo das luzes, dos baus e do elevador.
// Planta, numeros e estado ficam em masmorra.js. `jogo.porao`.
import * as THREE from 'three';
import { som } from './audio.js';
import { INIMIGOS } from './dados.js';
import { acordada } from './encantos.js';
import { CENAS_PORAO } from './historia/porao.js';
import { ANDAR_MAX, CISMAS, LANCHES, Memoria, N, PORAO, T, TEMAS, agora, dono, espeta, espinho, estadoValido, faltamFusiveis, gerar, lancheDe, noPorao, paradas, portasFechadas, precoDoLanche, premioDoAndar, salaEm, solidosDaPlanta, xDe, zDe, ESPINHO } from './masmorra.js';
import { U, matFosco, matObra, matSolo } from './materiais.js';
import { criarObjeto, geometrias } from './modelos.js';
import { criarItem, sortear, sortearRaridade, xpPara } from './regras.js';
import { solidos } from './terreno.js';
import { ELEVADOR } from './zonas.js';

const { sin, cos, hypot, min, max, abs, PI, random, round, floor } = Math, cor = (c) => new THREE.Color(c), dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
const ALTO = 2.3, LUZES = ['#ff5243', '#3f97ff', '#4fe06a', '#ffd53a'], _m = new THREE.Matrix4(), _f = cor('#000');
/** Junta quadrados soltos numa malha so, com cor em cada um. */
class Quadros {
  constructor() { this.p = []; this.c = []; this.i = []; }
  q(a, b, c, d, k) { const n = this.p.length / 3; for (const v of [a, b, c, d]) { this.p.push(...v); this.c.push(k.r, k.g, k.b); } this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  pronta(material, asp = 0.95) { const g = new THREE.BufferGeometry(), n = this.p.length / 3, m = new Float32Array(n * 3); for (let i = 0; i < n; i++) { m[i * 3] = 7; m[i * 3 + 1] = asp; } g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(m, 3)); g.setIndex(this.i); g.computeVertexNormals(); const o = new THREE.Mesh(g, material); o.receiveShadow = true; return o; }
}
const VIZ = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** Chao e paredes de uma sala ou corredor. So a face de dentro da parede existe: de fora se ve a sala inteira, como numa casinha de boneca. */
function casca(p, id) {
  const D = TEMAS[p.tema], q = new Quadros(), w = new Quadros(), sala = id < p.salas.length, cc = D.chao.map(cor), cp = D.parede.map(cor), topo = cor(D.topo), rod = cor(D.rodape), h = T / 2, em = (i, j) => (i < 0 || j < 0 || i >= N || j >= N ? -1 : p.mapa[j * N + i]), feitas = new Set();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if (em(i, j) !== id) continue; const x = xDe(i), z = zDe(j), k = sala ? cc[(i + j) & 1] : _f.copy(cc[1]).multiplyScalar(0.9); q.q([x - h, 0, z + h], [x + h, 0, z + h], [x + h, 0, z - h], [x - h, 0, z - h], k);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (em(i + a, j + b) >= 0 || feitas.has((j + b) * N + i + a)) continue; feitas.add((j + b) * N + i + a);
      const X = xDe(i + a), Z = zDe(j + b); w.q([X - h, ALTO, Z + h], [X + h, ALTO, Z + h], [X + h, ALTO, Z - h], [X - h, ALTO, Z - h], topo);
      for (const [u, v] of VIZ) { if (em(i + a + u, j + b + v) < 0) continue; const ex = X + u * h, ez = Z + v * h, tx = v * h, tz = -u * h, face = (y0, y1, c, s = 0) => w.q([ex - tx + u * s, y0, ez - tz + v * s], [ex + tx + u * s, y0, ez + tz + v * s], [ex + tx + u * s, y1, ez + tz + v * s], [ex - tx + u * s, y1, ez - tz + v * s], c); face(0, ALTO, cp[(i + a + j + b) & 1]); face(0, 0.3, rod, 0.05); face(ALTO - 0.26, ALTO, topo, 0.05); }
    }
  }
  const g = new THREE.Group(), c = q.pronta(matSolo), t = w.pronta(matObra, 0.9); t.castShadow = true; g.add(c, t); return g;
}
const sobeBem = (k) => (k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2);

export class Porao {
  constructor(j) { this.j = j; this.p = null; this.k = ''; this.bruto = null; this.estados = []; this.regioes = []; this.fontes = []; this.pago = new Set(); this.feito = new Set(); this.indo = false; this.quer = null; this.mem = new Map(); this.disse = {}; }
  get e() { return this.j.eu; } get h() { return this.j.heroi; } get dentro() { return noPorao(this.e.x); } get g() { return this.j.mundo.alem.porao; }
  _diz(k, t, tom, cada = 30) { if ((this.disse[k] || -99) + cada > this.j.t) return; this.disse[k] = this.j.t; this.j.ui.aviso(t, tom); }
  parar() { this._larga(); this.bruto = this.quer = null; this.indo = false; this.pago.clear(); this.feito.clear(); }
  _pede(d) { const j = this.j; if (j.mando) j.sim?.porao.pedir(j.eu.id, d); else j.rede.enviar('pi', d, j.rede.anfitriao); }
  /** Quem da sala esta la embaixo agora. */
  gente() { return [...this.j.outros.values()].filter((o) => noPorao(o.x)); }

  // ------------------------------------------------------------------ o que chega de quem manda na sala
  receber(d) {
    this.bruto = d || null; const e = estadoValido(d); if (!e) { if (this.p && !this.dentro && !this.indo) this._larga(); return; }
    const k = `${e.semente}:${e.andar}`; if (k !== this.k) { if (this.indo) return; const p = this.j.mando ? this.j.sim.porao.v?.p || gerar(e.semente, e.andar) : gerar(e.semente, e.andar); if (p.salas.length !== e.salas.length) return; if (this.dentro || this.quer) return this._chegar(p, k, e.salas); this._montar(p, k, e.salas); return; }
    if (e.salas.length === this.estados.length) this._mudou(e.salas); const s = e.prazo; if (s && s !== this.prazo && this.dentro) { if (!this.prazo) som('ferro'); this.j.ui.aviso(`O elevador desce em ${s}`, s < 3 ? 'ruim' : 'bom'); som('clique'); } this.prazo = s;
  }
  /** Porta do elevador fecha, o andar troca, porta abre. */
  _chegar(p, k, salas) {
    const j = this.j, e = this.e, desceu = this.dentro; this.quer = null; if (!e.vivo) return this._montar(p, k, salas); this.indo = true; som('porta'); som('ferro'); j.ui.cortina('#140f10', () => {
      this.indo = false; this._montar(p, k, salas); const c = p.salas[0], lado = (random() - 0.5) * 2, w = c.cabine.r; j.irPara(c.frente.x + cos(w) * lado, c.frente.z - sin(w) * lado); e.r = c.cabine.r; j.cam.yaw = c.cabine.r + PI; e.invul = j.t + 3; this._ver(true); som('porta'); if (desceu) som('missao'); this.desde = j.t;
      const C = CISMAS[p.cisma]; j.apos(1.1, () => this.p === p && j.ui.banner(`${p.andar}º andar`, `${TEMAS[p.tema].nome} · ${C ? `${C.nome.toLowerCase()}: ${C.dica.toLowerCase()}` : p.chefe ? 'tem alguém importante aqui' : `acenda ${p.fusiveis} ${p.fusiveis > 1 ? 'fusíveis' : 'fusível'}`}`));
    });
  }
  _larga() { if (!this.p) return; for (const r of this.regioes) { r.g.removeFromParent(); r.solta.forEach((x) => x.dispose()); r.g.children[0].geometry.dispose(); r.g.children[1].geometry.dispose(); } for (const q of this.portas || []) q.o.removeFromParent(); this.regioes = []; this.portas = []; this.p = agora.p = null; agora.versao++; this.k = ''; this.estados = []; solidos('porao', []); solidos('grades', []); const M = this.j.mundo; M.fontes = M.fontes.filter((f) => !f.porao); this.mem.clear(); this.prazo = 0; }

  // ------------------------------------------------------------------ montar
  _montar(p, k, salas) {
    this._larga(); const j = this.j, M = j.mundo, D = TEMAS[p.tema]; this.p = agora.p = p; agora.versao++; this.k = k; this.estados = salas.slice(); this.feito.clear(); this.pronto = !faltamFusiveis(p, salas); this.mapaSujo = true; solidos('porao', solidosDaPlanta(p)); solidos('grades', portasFechadas(p, salas)); M.ambiente = (...a) => j.alem.ambiente(...a); this.desde = j.t;
    for (let id = 0; id < p.salas.length + p.corredores.length; id++) { const s = p.salas[id], g = casca(p, id); g.visible = false; this.g.add(g); this.regioes.push({ id, s, c: s ? null : p.corredores[id - p.salas.length], g, k: 0, visto: false, x: s ? s.x : p.corredores[id - p.salas.length].x, z: s ? s.z : p.corredores[id - p.salas.length].z, viz: s ? p.corredores.filter((c) => c.de === id || c.para === id).map((c) => c.id) : [p.corredores[id - p.salas.length].de, p.corredores[id - p.salas.length].para], solta: [] }); }
    const poe = (id, peca, x, y, z, r = 0, cores = null, esc = 1) => { const o = criarObjeto(peca, cores); o.position.set(x, y, z); o.rotation.y = r; o.scale.setScalar(esc); this.regioes[id].g.add(o); return o; };
    for (const o of p.coisas) if (o.peca) poe(o.sala, o.peca, o.x, 0, o.z, o.r);
    for (const r of this.regioes) {
      const s = r.s, esp = s ? s.espinhos : r.c.espinhos; if (esp?.length) { r.esp = esp; const { fosco: b } = geometrias([{ peca: 'espinho_base' }]), { fosco: t } = geometrias([{ peca: 'espinho_ponta' }]), B = new THREE.InstancedMesh(b, matSolo, esp.length); r.pontas = new THREE.InstancedMesh(t, matFosco, esp.length); r.pontas.frustumCulled = B.frustumCulled = false; r.pontas.castShadow = true; esp.forEach((q, i) => B.setMatrixAt(i, _m.makeTranslation(q.x, 0.01, q.z))); r.g.add(B, r.pontas); r.solta.push(b, t, B, r.pontas); this._espinhos(r, 0, true); }
      if (!s) continue; if (s.tipo === 'espinhos') { r.cabo = poe(r.id, 'alavanca_cabo', s.x, 0.8, s.z); r.cabo.rotation.x = -0.7; }
      if (s.tipo === 'memoria') { r.luzes = s.placas.map((q, i) => { poe(r.id, 'placa_luz', q.x, 0, q.z, PI / 8); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.05, 8), new THREE.MeshBasicMaterial({ color: LUZES[i] })); m.position.set(q.x, 0.16, q.z); m.rotation.y = PI / 8; r.g.add(m); r.solta.push(m.geometry, m.material); return { m, a: 0, c: cor(LUZES[i]) }; }); }
      if (s.tipo === 'tesouro' || s.tipo === 'mimico') { r.bau = poe(r.id, 'bau_porao', s.x, 0, s.z); r.tampa = criarObjeto('bau_porao_tampa'); r.tampa.position.set(0, 0.5, -0.33); r.bau.add(r.tampa); r.abre = 0; }
      if (s.tipo === 'estranha') for (const [peca, dx, dz, rr = 0, e = 1] of CENAS_PORAO[s.cena].pecas) poe(r.id, peca, s.x + dx, 0, s.z + dz, rr, null, e);
      if (s.i === p.fim) { const f = (r.fus = []), c = s.cabine; for (let i = 0; i < p.fusiveis; i++) { const x = (i - (p.fusiveis - 1) / 2) * 0.62, o = new THREE.Group(), a = criarObjeto('fusivel', { luz: '#4a4652', vidro: '#7b8794' }), b = criarObjeto('fusivel', { luz: '#fff1a8', vidro: '#ffe27a' }); o.add(a, b); o.position.set(c.x + cos(c.r) * x + sin(c.r) * 1.3, 2.2, c.z - sin(c.r) * x + cos(c.r) * 1.3); o.rotation.y = c.r; o.scale.setScalar(1.15); r.g.add(o); f.push({ o, a, b }); } }
      M.fontes.push({ x: s.x, z: s.z, y: 3.4, c: s.tipo === 'fonte' ? '#8fe6ff' : D.luz, sempre: true, porao: true });
    }
    this.portas = p.corredores.flatMap((c) => c.portas.map((d) => { const o = criarObjeto('grade_porta'); o.position.set(d.x, -3, d.z); o.rotation.y = d.r; o.visible = false; this.g.add(o); return { o, d, k: 0 }; })); this._acende();
  }
  _espinhos(r, t, parado) { r.esp.forEach((q, i) => { const a = parado ? 0 : espinho(q.fase, t); r.pontas.setMatrixAt(i, _m.makeTranslation(q.x, -0.92 + a * 0.95, q.z)); }); r.pontas.instanceMatrix.needsUpdate = true; }
  _acende() { const r = this.regioes[this.p.fim], n = this.p.fusiveis - faltamFusiveis(this.p, this.estados); r.fus?.forEach((f, i) => { f.a.visible = i >= n; f.b.visible = i < n; }); }

  // ------------------------------------------------------------------ o andar mudou
  _mudou(novo) {
    const j = this.j, p = this.p; let mexeu = false; novo.forEach((v, i) => {
      const a = this.estados[i]; if (a === v) return; mexeu = true; this.estados[i] = v; const s = p.salas[i], r = this.regioes[i], perto = this.dentro && dist(s, this.e) < 26, aqui = this.dentro && dono(this.e.x, this.e.z) === i;
      if (v === 1) { if (perto) { som('ferro'); som('porta'); j.ef.tremer(0.3); } if (aqui) j.ui.aviso(s.tipo === 'mimico' ? 'O baú tem dentes!' : s.tipo === 'chefe' ? 'A grade desceu. Reunião começando!' : 'A grade desceu!', 'ruim'); if (r.bau) r.bau.visible = false; }
      if (v === 0 && r.bau) r.bau.visible = true; if (v !== 2) return; if (r.bau) { r.bau.visible = true; j.ef.poeira(s.x, s.z, 14, 0.7); }
      if (perto) { som('missao'); j.ef.anel(s.x, s.z, s.raio, '#ffe27a', 0.9); } if (r.luzes) { this.mem.delete(i); for (const l of r.luzes) l.a = 1; } if (s.fusivel && this.dentro) { const f = faltamFusiveis(p, novo); j.ui.aviso(f ? `Fusível aceso! ${f > 1 ? `Faltam ${f}` : 'Falta 1'}` : 'Todos os fusíveis acesos!', 'bom'); som('raio'); }
    });
    if (!mexeu) return; this.mapaSujo = true; solidos('grades', portasFechadas(p, this.estados)); this._acende(); const pronto = !faltamFusiveis(p, this.estados); if (pronto && !this.pronto && this.dentro && this.e.vivo) this._concluir(); this.pronto = pronto;
  }
  /** Andar terminado: premio de cada um, uma vez por andar. */
  _concluir() {
    const j = this.j, h = this.h, p = this.p, s = h.porao; if (this.pago.has(this.k)) return; this.pago.add(this.k); const g = premioDoAndar(p, j.t - this.desde, h.nivel), xp = round(xpPara(h.nivel) * g.xp * j.ficha.xp); s.fundo = max(s.fundo, p.andar); s.fichas = min(99999, s.fichas + g.fichas); s.andares++;
    j.dar({ xp, ouro: round(g.ouro * j.ficha.ouro) }); j.pontuar(p.chefe ? 8 : 3); som('missao'); j.ui.banner(`${p.andar}º andar concluído`, `+${xp} xp · +${g.fichas} ${g.fichas > 1 ? 'fichas' : 'ficha'} do elevador${g.rapido ? ' (em dobro pela pressa!)' : ''}`); j.aventura.evento('andar', p.andar); j.salvar(); if (p.chefe) this._diz('atalho', `Atalho novo: agora o elevador começa também no ${p.andar + 1}º andar`, 'bom', 5);
  }
  luta(d) { const m = /^porao:(\d+)$/.exec(d.k); if (!m || !this.p || !this.dentro) return !!m; const s = this.p.salas[m[1]]; if (!s || dist(s, this.e) > 30) return true; if (d.fase === 'onda' && d.de > 1 && d.onda > 1) { this.j.ui.aviso(d.onda === d.de ? 'Última onda!' : `Onda ${d.onda} de ${d.de}`, 'ruim'); som('grito'); } if (d.fase === 'fugiu') this.j.ui.aviso('A sala se arrumou sozinha. Dá para tentar de novo.', 'ruim'); return true; }

  // ------------------------------------------------------------------ entrar, descer e subir
  entrar(andar) { const e = this.e; if (!e.vivo || this.indo) return; this.j.ui.fechar(); this.quer = { ate: this.j.t + 6 }; this._pede(['entra', andar]); som('clique'); if (this.p && this.gente().length) { const p = this.p, k = this.k, s = this.estados; this._chegar(p, k, s); } }
  descer() { this.j.ui.fechar(); this._pede(['desce']); som('clique'); }
  sair() { const j = this.j; if (this.indo) return; this.indo = true; j.ui.fechar(); som('passo'); j.ui.cortina('#140f10', () => { this.indo = false; const q = ELEVADOR; j.irPara(q.x + sin(q.r) * 3.6, q.z + cos(q.r) * 3.6); this.e.r = q.r; j.cam.yaw = q.r + PI; som('porta'); this._diz('escada', 'Trezentos degraus depois…', 'bom', 60); j.salvar(); }); }

  perto(por) {
    const j = this.j, e = this.e; if (!this.dentro) { const q = ELEVADOR; por({ x: q.x + sin(q.r) * 1.7, z: q.z + cos(q.r) * 1.7 }, 2.3, 'Entrar no elevador', () => j.ui.abrir('porao')); return; }
    const p = this.p; if (!p || this.indo) return; const id = dono(e.x, e.z), s = p.salas[id], fim = p.salas[p.fim]; if (id === 0) por(p.salas[0].frente, 1.9, 'Voltar pela escada de serviço', () => this.sair(), -0.4);
    if (id === p.fim && this.estados[id] !== 1) { const f = faltamFusiveis(p, this.estados); por(fim.frente, 2.2, f ? `Elevador parado: ${f > 1 ? `faltam ${f} fusíveis` : 'falta 1 fusível'}` : 'Usar o elevador', () => { if (f) { som('erro'); this._diz('fus', 'Cada sala com o raio no mapa acende um fusível', 'ruim', 4); } else j.ui.abrir('porao'); }); }
    for (const q of this.portas) if (this.estados[q.d.sala] === 1) por(q.d, 2.1, 'Passar pela fresta', () => { const l = ((e.x - q.d.x) * q.d.sx + (e.z - q.d.z) * q.d.sz) > 0 ? -1 : 1; e.x = q.d.x + q.d.sx * 1.5 * l; e.z = q.d.z + q.d.sz * 1.5 * l; e.invul = max(e.invul || 0, j.t + 1); som('esquiva'); j.ef.poeira(e.x, e.z, 8, 0.5); }, 0.5);
    if (!s) return; const v = this.estados[id], u = `${this.k}:${id}`, ja = this.feito.has(u);
    if (s.tipo === 'espinhos' && v === 0) por(s, 1.9, 'Puxar a alavanca', () => { this._pede(['feito', id]); som('ferro'); this.regioes[id].puxou = true; });
    if (s.tipo === 'memoria' && v === 0) { const m = this._mem(id); if (m.fase !== 'mostra') por(s, 1.9, m.fase === 'vez' ? 'Ver as luzes de novo' : 'Ver a ordem das luzes', () => { m.mostrar(); som('clique'); this._diz('mem', 'Preste atenção na ordem e depois pise nas placas', 'bom', 20); }); }
    if ((s.tipo === 'tesouro' || (s.tipo === 'mimico' && v === 2)) && !ja) por(s, 2, 'Abrir o baú', () => this._abrir(id, s)); if (s.tipo === 'mimico' && v === 0) por(s, 2, 'Abrir o baú', () => { this._pede(['sala', id]); som('rugido'); });
    if (s.tipo === 'fonte' && !ja) por(s, 1.9, 'Beber água gelada', () => { this.feito.add(u); this.mapaSujo = true; j._agir('beber', 0.7, () => {}, { cor: '#8fe6ff' }); j.curar(j.ficha.vidaMax * 0.6); e.mana = min(j.ficha.manaMax, e.mana + j.ficha.manaMax * 0.6); e.status = {}; som('agua'); som('cura'); j.ef.jato({ x: s.x, y: 1.1, z: s.z, n: 26, cor: '#bff2ff', vel: 2, vida: 0.8, tam: 0.14 }); });
    if (s.tipo === 'maquina' && !ja) { const l = lancheDe(p, id), n = precoDoLanche(p); por(s, 2.1, `Comprar ${l.nome} · ${n} de ouro`, () => { if (this.h.ouro < n) { som('erro'); return j.ui.aviso('A máquina engole a moeda e devolve: falta ouro', 'ruim'); } this.h.ouro -= n; this.feito.add(u); som('moeda'); som('porta'); if (l.cura) j.curar(j.ficha.vidaMax * l.cura); else j.ativar({ nome: l.nome, bonus: l.bonus, dura: l.dura, cor: '#ffb35a', icone: 'Sandwich' }); j._agir('beber', 0.7, () => {}, { cor: '#ffb35a' }); j.ui.aviso(`${l.nome}: ${l.dica.toLowerCase()}`, 'bom'); j.mudou(); }); }
    if (s.tipo === 'estranha') { const c = CENAS_PORAO[s.cena]; por(s, 2.6, c.dica, () => this._estranha(id, s, c), -0.3); }
  }
  _mem(id) { if (!this.mem.has(id)) this.mem.set(id, new Memoria(this.p.salas[id].ordem)); return this.mem.get(id); }
  _abrir(id, s) {
    const j = this.j, p = this.p, h = this.h, nv = min(50, p.nivel, h.nivel + 3), chefe = s.tipo === 'mimico'; this.feito.add(`${this.k}:${id}`); this.mapaSujo = true; som('porta'); som('raro'); j.ef.explosao(s.x, 0.8, s.z, 1.5, '#ffd24a'); this.regioes[id].abre = 0.001;
    j._soltar({ tipo: 'ouro', n: round((18 + nv * 8) * j.ficha.ouro * (p.cisma === 'ouro' ? 2 : 1)) }, s.x, s.z + 0.8); for (let k = 0; k < (chefe ? 2 : 1); k++) j._soltar({ tipo: 'item', item: acordada(criarItem({ nivel: nv, raridade: sortearRaridade(j.ficha.sorte + 30 + p.andar * 3, random, 1) })) }, s.x, s.z + 0.8); j._soltar({ tipo: 'mat', id: sortear(['essencia', 'cristal', 'minerio', 'po_sombra', 'mel']), n: 2 }, s.x, s.z + 0.8);
  }
  _estranha(id, s, c) { const j = this.j, h = this.h, a = `e_${s.cena}`, u = `${this.k}:${id}`; j.palco.tocar(c.d, { quem: { x: s.x, z: s.z, y: 0, alto: 1 }, fim: (saiu) => { if (saiu || this.feito.has(u)) return; this.feito.add(u); this.mapaSujo = true; const nova = !h.hist.achados.includes(a); if (nova) { h.hist.achados.push(a); h.porao.fichas += 2; j.dar({ xp: round(xpPara(h.nivel) * 0.06) }); j.ui.aviso('Coisa estranha vista: +2 fichas do elevador', 'bom'); som('missao'); } else j.dar({ ouro: 10 + this.p.nivel * 2 }); j.salvar(); } }); }

  // ------------------------------------------------------------------ cada quadro
  pulo() { return this.p?.cisma === 'lua' ? { alto: 3.4, dura: 1.35 } : null; }
  /** O que aparece embaixo do minimapa no lugar das horas. */
  rotulo() { const p = this.p; if (!p || !this.dentro) return ''; const n = p.fusiveis - faltamFusiveis(p, this.estados), C = CISMAS[p.cisma], r = C?.tempo && !this.pronto ? max(0, C.tempo - (this.j.t - this.desde)) : 0; return `${p.andar}º · ${n}/${p.fusiveis} ⚡\uFE0E${r ? ` · ${floor(r / 60)}:${String(floor(r % 60)).padStart(2, '0')}` : ''}`; }
  _ver(ja) {
    const j = this.j, t = [this.e, ...this.gente()]; for (const q of t) { const id = dono(q.x, q.z), r = this.regioes[id]; if (!r) continue; for (const i of [id, ...r.viz]) { const a = this.regioes[i]; if (a.visto) continue; a.visto = true; a.k = ja || i === id ? 1 : 0; this.mapaSujo = true; if (!a.k) { som('tabua', dist(a, this.e)); j.ef.poeira(a.x, a.z, 10, 0.8, TEMAS[this.p.tema].chao[1]); } } }
  }
  quadro(dt) {
    const j = this.j, e = this.e, p = this.p; if (this.quer && this.quer.ate < j.t) { this.quer = null; j.ui.aviso('O elevador não respondeu. Tente de novo.', 'ruim'); } if (!this.dentro) return;
    if (!p) { if (this.indo) return; this.vago = (this.vago || 0) + dt; if (this.vago > 2.5) { this.vago = -3; this.quer = { ate: j.t + 6 }; this._pede(['entra', this.ultimo || 1]); } return; } this.vago = 0; this.ultimo = p.andar; const id = dono(e.x, e.z), s = p.salas[id];
    if (j._q % 4 === 0) this._ver(false); for (const r of this.regioes) { if (!r.visto) continue; if (r.k < 1) r.k = min(1, r.k + dt * 1.7); r.g.visible = dist(r, e) < (p.cisma === 'escuro' ? 24 : 58); r.g.position.y = r.k < 1 ? -7 * (1 - sobeBem(r.k)) : 0; if (r.g.visible) this._vida(r, dt); }
    for (const q of this.portas) { const f = this.estados[q.d.sala] === 1; if (!f && !q.k) continue; q.k = limita(q.k + (f ? dt * 4 : -dt * 2.4)); q.o.visible = q.k > 0; q.o.position.y = -3 * (1 - q.k) ** 2; }
    this._ar(dt, p); if (!e.vivo || this.indo || j.emCena || j.palco.ativa) return;
    // entrou numa sala de briga
    if (s?.luta && s.tipo !== 'mimico' && this.estados[id] === 0 && !(this.pediu > j.t) && this.portas.every((q) => q.d.sala !== id || dist(q.d, e) > 2.4)) { this.pediu = j.t + 1.2; this._pede(['sala', id]); }
    // espinhos: quem esta no alto ou rolando passa
    const r = this.regioes[id]; if (r?.esp && !(r.s && this.estados[id] === 2) && (e.pulo || 0) < 0.55 && !e.rola && !(this.furou > j.t) && !(e.invul > j.t) && espeta(r.esp, e.x, e.z, j.t)) { this.furou = j.t + 1.1; som('dor'); e.dor = 1; j.ef.sangue(e.x, e.y + 0.4, e.z, '#a3121c', 0, 0, 0.7); j.ef.tremer(0.3); navigator.vibrate?.(30); j._perder(j.ficha.vidaMax * ESPINHO.dano, ''); }
    if (s?.tipo === 'memoria' && this.estados[id] === 0) this._pisa(id, s);
  }
  /** Placas coloridas: pisar conta so quando o pe chega nela. */
  _pisa(id, s) {
    const j = this.j, e = this.e, m = this._mem(id), i = s.placas.findIndex((q) => hypot(q.x - e.x, q.z - e.z) < 1.02); if ((e.pulo || 0) > 0.3) return; if (i === this.pe) return; this.pe = i; if (i < 0) return; const r = m.pisar(i); if (!r) return; this.regioes[id].luzes[i].a = 1; som(`luz${i}`); if (r === 'errou') { som('erro'); j.ui.aviso('Ordem errada! Veja as luzes de novo.', 'ruim'); for (const l of this.regioes[id].luzes) l.a = 0.7; } if (r === 'certo') this._pede(['feito', id]);
  }
  _vida(r, dt) {
    const j = this.j, s = r.s, v = s ? this.estados[r.id] : 0; if (r.esp) this._espinhos(r, j.t, !!s && v === 2); if (r.cabo) r.cabo.rotation.x += ((v === 2 || r.puxou ? 0.75 : -0.7) - r.cabo.rotation.x) * min(1, dt * 9);
    if (r.luzes) { const m = this.mem.get(r.id); if (m) { const a = m.passo(dt); if (a >= 0 && a !== r.acesa) { som(`luz${a}`, dist(s, this.e)); r.luzes[a].a = 1; } if (a >= 0) r.luzes[a].a = max(r.luzes[a].a, 0.9); r.acesa = a; } r.luzes.forEach((l, i) => { l.a = v === 2 ? 0.75 + sin(j.t * 3 + i) * 0.2 : max(0, l.a - dt * 1.9); l.m.material.color.copy(l.c).multiplyScalar(0.3 + l.a * 1.5); l.m.position.y = 0.16 - l.a * 0.03; }); }
    if (r.tampa) { if (r.abre) r.abre = min(1, r.abre + dt * 2.6); r.tampa.rotation.x = -sobeBem(r.abre || 0) * 1.9 * (r.abre ? 1 : 0); if (s.tipo === 'mimico' && v === 0) r.bau.rotation.z = max(0, sin(j.t * 1.1 + s.i)) ** 24 * 0.06; }
    if (r.fus) r.fus.forEach((f, i) => { f.o.position.y = 2.2 + sin(j.t * 2 + i) * 0.03; });
  }
  /** Poeira, esporo, neve, brasa e papel: cada andar tem o seu ar. */
  _ar(dt, p) {
    const j = this.j, e = this.e; if (random() > dt * 9) return; const x = e.x + (random() - 0.5) * 18, z = e.z + (random() - 0.5) * 18; if (dono(x, z) < 0) return; const J = (o) => j.ef.jato({ x, z, n: 1, espalha: 0.3, ...o });
    if (p.tema === 'frio') J({ y: 4.2, cor: '#ffffff', vel: 0.3, sobe: -0.7, vida: 3.4, tam: 0.09, grav: 0.1 }); else if (p.tema === 'caldeira') J({ y: 0.2, cor: '#ff8a3c', vel: 0.4, sobe: 1.2, vida: 2, tam: 0.09, grav: -0.8 }); else if (p.tema === 'raizes') J({ y: 0.6 + random() * 1.6, cor: '#baff7a', vel: 0.3, sobe: 0.2, vida: 3, tam: 0.1, grav: -0.12 }); else if (p.tema === 'arquivo') J({ y: 3.6, cor: '#fff6e0', vel: 0.7, sobe: -0.3, vida: 3.2, tam: 0.15, grav: 0.12, brilho: false }); else J({ y: 1 + random() * 1.8, cor: '#ffe2a8', vel: 0.2, sobe: 0.1, vida: 3, tam: 0.07, grav: 0.02 });
  }
  ambiente(m) {
    const D = TEMAS[this.p?.tema || 'deposito'], L = (this._l ||= {}), k = this.p?.tema || 'deposito', escuro = this.p?.cisma === 'escuro', t = (L[k] ||= { vazio: cor(D.vazio), luz: cor(D.luz), sol: cor(D.luz).lerp(cor('#ffffff'), 0.55), chao: cor(D.chao[1]) });
    U.uCeuCor.value.copy(t.vazio).lerp(t.luz, 0.16); const h = U.uHoriz.value.copy(t.vazio); U.uSolCor.value.copy(t.sol); U.uAurora.value = 0; m.sol.color.copy(t.sol); m.sol.intensity = escuro ? 0.5 : 1.9 * (D.brilho || 1); m.solM.set(0.34, 1, 0.42).normalize(); m.amb.intensity = escuro ? 0.42 : 1.35 * (D.brilho || 1); m.amb.color.copy(t.sol).lerp(_f.set('#ffffff'), 0.3); m.amb.groundColor.copy(t.chao).multiplyScalar(0.6); m.ceu.visible = false; m.cena.background = (this._b ||= cor('#000')).copy(h); m.cena.environmentIntensity = 0.35; U.uContorno.value = 0.5; U.uNuvem.value = 0; if (escuro) U.uNevoa.value.set(5, 15, 0, 0); else U.uNevoa.value.set(22, 58, 0, 0);
  }

  // ------------------------------------------------------------------ minimapa
  mapa() {
    const p = this.p; if (!p) return null; if (!this.cv) { this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = N * 4; } if (!this.mapaSujo) return this.cv; this.mapaSujo = false; const g = this.cv.getContext('2d'), D = TEMAS[p.tema]; g.clearRect(0, 0, N * 4, N * 4);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = p.mapa[j * N + i]; if (d < 0 || !this.regioes[d].visto) continue; const s = p.salas[d], v = s && this.estados[d]; g.fillStyle = !s ? D.chao[1] : v === 1 ? '#e0705a' : s.fusivel && v === 2 ? '#9fd88a' : D.chao[0]; g.fillRect(i * 4, j * 4, 4, 4); } return this.cv;
  }
  /** Marcas do minimapa: elevador, fusiveis que faltam, bau e fonte do que ja foi visto. */
  marcas() {
    const p = this.p, l = []; if (!p) return l; for (const s of p.salas) { if (!this.regioes[s.i].visto) continue; const ja = this.feito.has(`${this.k}:${s.i}`), v = this.estados[s.i], m = (t, c) => l.push({ x: s.x, z: s.z, cor: c, s: t }); if (s.i === p.fim) l.push({ x: s.cabine.x, z: s.cabine.z, cor: faltamFusiveis(p, this.estados) ? '#c9b8a0' : '#ffd24a', s: '▼', borda: true }); if (s.fusivel && v !== 2) m('⚡\uFE0E', '#ffe27a'); else if ((s.tipo === 'tesouro' || s.tipo === 'mimico') && !ja) m('■', '#ffb84a'); else if (s.tipo === 'fonte' && !ja) m('♥', '#8fe6ff'); else if (s.tipo === 'maquina' && !ja) m('●', '#ff8fb0'); else if (s.tipo === 'estranha' && !ja) m('?', '#d9b8ff'); } return l;
  }
}
const limita = (v) => max(0, min(1, v));
