// Desenha o mundo: chao, agua, ceu, luz, arvores, predios, colheita, casas por dentro.
import * as THREE from 'three';
import { noFundo } from './historia/lugares.js';
import { LISTA_ZONAS, SUBSOLO, zonaEm } from './zonas.js';
import { AGUAS, BREJO, IDS, REGIOES, SOLOS, regiaoEm } from './regioes.js';
import { imovelDoLote } from './casas.js';
import { CenaMar } from './cenaMar.js';
import { LEITO, TAMPO, ilhaEm, noMar, noPier } from './ilhas.js';
import { AGUA, BAUS, CASAS, COLHEITA, CONSTRUCOES, ENFEITES, NATUREZA, PORTAIS, altura, cinzaEm, dentroDeCasa, distEstrada, lavaEm, malha, neveEm, prepararIlha, ruido } from './terreno.js';
import { ARENA, COLETA, LAGO, LUGARES, VILA, ehPlanta } from './dados.js';
import { RODA } from './semanal.js';
import { foraDoLargo } from './estacoes.js';
import { ajustarTom } from './imagem.js';
import { FLORES, MIUDEZAS, flor, miudeza, tufo } from './folhagem.js';
import { criarObjeto, geometrias, matCapim, matCenario, matChao, matLuz, matLuzCenario, matVento, tempo } from './modelos.js';
import { aliviar } from './leve.js';
import { U, criarAgua, criarCeu, mapaDeLugar } from './materiais.js';
import { limitar } from './regras.js';
import { Vida } from './vida.js';

export const QUALIDADES = {
  baixa: { nome: 'Leve', longe: 85, sombra: 0, capim: 160, neve: 250, pixel: 1, luzes: 1, imagem: 0, perto: 0, ralo: 0.55, miudo: 90 },
  media: { nome: 'Média', longe: 125, sombra: 1024, capim: 520, neve: 600, pixel: 1.35, luzes: 2, imagem: 1, perto: 18, miudo: 380 },
  alta: { nome: 'Alta', longe: 185, sombra: 2048, capim: 1100, neve: 1200, pixel: 1.75, luzes: 4, imagem: 2, perto: 50, miudo: 800 },
};
const cor = (h) => new THREE.Color(h);
const C = { grama: cor('#4a9c56'), grama2: cor('#439450'), mata: cor('#3b8449'), terra: cor('#b08d5f'), praca: cor('#b9a484'), areia: cor('#ecd79c'), pedra: cor('#83837f'), neve: cor('#f1f6fb'), neve2: cor('#cfe1ee'), trilhaNeve: cor('#b3bfcb'), fundo: cor('#7d7a55'), fundoMar: cor('#4d7f7c'), cinza: cor('#4a4340'), lava: cor('#ff7a24') };
const suave = (a, b, v) => { const t = limitar((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const LUZ = [ // hora: ceu alto, horizonte, sol, forca do sol, forca do ambiente
  [0, '#0a1330', '#1c2f58', '#8fb0ff', 1.0, 0.55], [0.2, '#16244f', '#4b4a78', '#a9b6ff', 0.9, 0.6], [0.265, '#4a7ed0', '#ffbf8c', '#ffbd80', 3.1, 1.0], [0.36, '#2f9be8', '#a6e4fb', '#fff6e2', 4.4, 1.55],
  [0.64, '#2c96e6', '#aae4fa', '#fff4dc', 4.4, 1.55], [0.735, '#4f66bc', '#ff9d68', '#ffa968', 3.3, 1.0], [0.8, '#182450', '#5a4a80', '#a9b6ff', 0.9, 0.6], [1, '#0a1330', '#1c2f58', '#8fb0ff', 1.0, 0.55],
].map(([h, a, b, s, f, m]) => ({ h, alto: cor(a).multiplyScalar(1 + m * 0.10), horizonte: cor(b).multiplyScalar(1 + Math.max(0, m - 0.8) * 0.34), sol: cor(s), forca: f, amb: m }));
export const DIA_MS = 18 * 60e3;
const TAMANHO = { minerio: 0.95, pedra: 0.95, madeira: 1, cristal: 0.9, raiz_tita: 1.1, cogumelo: 1.15 };

/** Roda um gerador ate o fim, de uma vez. */
export const ate = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
/** Um quadrado de chao de T casas, a partir da casa (i0, j0) de uma malha de alturas com o meio em (ox, oz). Cede a vez a cada poucas linhas. */
export function* pintarChao({ CEL, N, LIM, alturas }, ox, oz, i0, j0, T) {
  const L = T + 1, pos = new Float32Array(L * L * 3), nor = new Float32Array(L * L * 3), cores = new Float32Array(L * L * 3), piso = new Float32Array(L * L * 4), sa = new Uint8Array(L * L * 4), sb = new Uint8Array(L * L * 4), idx = [], h = (i, j) => alturas[limitar(j, 0, N) * (N + 1) + limitar(i, 0, N)], c = new THREE.Color();
  for (let j = 0; j < L; j++) {
    for (let i = 0; i < L; i++) {
      const gi = i0 + i, gj = j0 + j, x = ox + gi * CEL - LIM, z = oz + gj * CEL - LIM, y = h(gi, gj), k = (j * L + i) * 3, nx = h(gi - 1, gj) - h(gi + 1, gj), nz = h(gi, gj - 1) - h(gi, gj + 1), m = Math.hypot(nx, 2 * CEL, nz);
      pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; nor[k] = nx / m; nor[k + 1] = (2 * CEL) / m; nor[k + 2] = nz / m;
      corBase(c, x, z, y); pisoDe(piso, (j * L + i) * 4, x, z, y, nor[k + 1]); soloDe(sa, sb, (j * L + i) * 4, x, z); cores[k] = c.r; cores[k + 1] = c.g; cores[k + 2] = c.b;
      if (i < T && j < T && !(ox && y <= LEITO && h(gi + 1, gj) <= LEITO && h(gi, gj + 1) <= LEITO && h(gi + 1, gj + 1) <= LEITO)) { const a = j * L + i; idx.push(a, a + L, a + 1, a + 1, a + L, a + L + 1); }
    }
    if (j % 6 === 5) yield;
  }
  const g = new THREE.BufferGeometry(), por = (n, v, q, u) => g.setAttribute(n, new THREE.BufferAttribute(v, q, u)); por('position', pos, 3); por('normal', nor, 3); por('color', cores, 3); por('aPiso', piso, 4); por('aSoloA', sa, 4, true); por('aSoloB', sb, 4, true); g.setIndex(idx); return g;
}

export class Mundo {
  constructor(cena, renderer) {
    this.cena = cena; this.renderer = renderer; this.solM = U.uSolM.value; this.dentro = false; this.noite = 0;
    this.fora = new THREE.Group(); cena.add(this.fora); this.alem = Object.fromEntries([...LISTA_ZONAS, SUBSOLO].map((q) => { const g = new THREE.Group(); g.visible = false; cena.add(g); return [q.id, g]; }));
    this.neveLocal = 0;
    this.colhidos = new Map();     // id -> quando volta
    this.bausAbertos = new Map();
    this._ceu(); this._luzes();
  }
  definirQualidade(id) {
    this.q = QUALIDADES[id] || QUALIDADES.media;
    this.sol.castShadow = this.q.sombra > 0;
    if (this.q.sombra) { this.sol.shadow.mapSize.setScalar(this.q.sombra); this.sol.shadow.map?.dispose(); this.sol.shadow.map = null; }
    ajustarTom(this.renderer, this.q.imagem);
    this.pontos.forEach((p, i) => { p.visible = i < this.q.luzes; });
    this.particulas.geometry.setDrawRange(0, this.q.neve);
    this._ultimoCapim = null; for (const m of this.matas || []) if (m.userData.n) m.count = Math.ceil(m.userData.n * (this.q.ralo || 1));
  }
  *montar() {
    for (let j = 0; j < 8; j++) { for (let i = 0; i < 8; i++) this._pedaco(i, j); yield 0.1 + (j / 8) * 0.5; }
    this.aguas = AGUAS.map((l) => {
      const L = 2 * (l.raio + l.folga), ga = new THREE.PlaneGeometry(L, L, 60, 60).rotateX(-Math.PI / 2), pa = ga.attributes.position, fundo = new Float32Array(pa.count);
      for (let i = 0; i < pa.count; i++) fundo[i] = AGUA - altura(l.x + pa.getX(i), l.z + pa.getZ(i));
      ga.setAttribute('fundo', new THREE.BufferAttribute(fundo, 1)); const a = criarAgua(ga, l.tipo); a.position.set(l.x, AGUA, l.z); a.userData.raio = L * 0.71; this.fora.add(a); return a;
    }); U.uMapa.value = mapaDeLugar((x, z) => { const n = neveEm(x, z), g = regiaoEm(x, z, 0); return [n, (1 - n) * (REGIOES[g.a].musgo * g.k + REGIOES[g.b].musgo * (1 - g.k)) * (1 - cinzaEm(x, z))]; });
    yield 0.65;
    this._natureza(); this.definirQualidade(Object.keys(QUALIDADES).find((k) => QUALIDADES[k] === this.q)); yield 0.85;
    this.predios = CONSTRUCOES.map((c) => this.erguer(c)); this.porId = new Map(CONSTRUCOES.map((c, i) => [c.id, this.predios[i]]).filter(([k]) => k));
    this.casas = CASAS.map((c, i) => { const g = new THREE.Group(); g.position.set(c.x, 0, c.z); g.rotation.y = c.r; this.fora.add(g); this.predios.push(g); return { g, i }; });
    CASAS.forEach((c, i) => this.casas[i].g.add(...criarObjeto('casa_n1', { parede: '#b9ad95', telhado: '#7a7468' }).children.map((q) => { q.userData.guarda = true; return q; })));
    this.objBaus = BAUS.map((b) => (b.ilha || b.zona ? null : this.porBau(b)));
    this._perto(); this.vida = new Vida(this.fora); this.mar = new CenaMar(this); yield 1;
  }

  /** O grupo da cena onde fica o que esta neste x: o mundo de sempre ou uma zona. */
  pai(x) { const q = zonaEm(x); return q ? this.alem[q.id] : this.fora; }
  porBau(b, pai) { return this.erguer({ peca: 'movel_bau', x: b.x, z: b.z, r: b.r }, pai); }

  _pedaco(ci, cj) { const T = malha.N / 8, m = new THREE.Mesh(ate(pintarChao(malha, 0, 0, ci * T, cj * T, T)), matChao); m.receiveShadow = true; this.fora.add(m); }
  _natureza() { this.matas = []; ate(this.plantar([...NATUREZA, ...ENFEITES])); }
  /** Junta as pecas iguais de cada quadra numa malha so. Vai cedendo a vez, para dar para montar uma ilha no meio do jogo. */
  *plantar(lista_, P = 56, pai = this.fora, matas = this.matas) {
    const grupos = new Map(), MIUDO = /^samambaia$|^monte_neve|nenufar|vitoria|junco|cogumelao|tronco_caido|vaso|canteiro|girassol|planta_/;
    for (const n of lista_) { const k = `${n.peca}|${Math.floor(n.x / P)}|${Math.floor(n.z / P)}|${n.miudo ? 1 : 0}`; grupos.has(k) ? grupos.get(k).push(n) : grupos.set(k, [n]); }
    const geo = (this._geo ||= new Map()), o = new THREE.Object3D(), ralo = this.q?.ralo || 1;
    for (const [k, lista] of grupos) {
      const peca = k.split('|')[0];
      if (!geo.has(peca)) { const q = geometrias([{ peca }]), cheia = q.fosco; if (cheia) { q.fosco = aliviar(cheia, 0.5, 0.03); q.longe = aliviar(cheia, /bambu|cristal|palmeira|buriti|coqueiro/.test(peca) ? 0.38 : 0.22, 0.12); } geo.set(peca, { ...q }); yield; }
      const g = geo.get(peca), verde = /arvore|arbusto|samambaia|junco|girassol|planta_|bamb|palmeira|buriti|bananeira|vitoria|coqueiro|tufo_|dente_leao|alga|anemona|pinheiro_torto/.test(peca) && !/cristal|congelada|curvada/.test(peca), miudo = MIUDO.test(peca) || lista[0].miudo;
      for (const [geom, mat] of [[g.fosco, verde ? matVento : matCenario], [g.luz, matLuz]]) if (geom) {
        const im = new THREE.InstancedMesh(geom, mat, lista.length);
        lista.forEach((n, i) => { o.position.set(n.x, n.y, n.z); o.rotation.set(n.tomba || 0, n.rot, (n.tomba || 0) * 0.7); o.scale.set(n.esc, n.esc * (n.alto || 1), n.esc); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
        im.castShadow = mat !== matLuz; im.receiveShadow = mat !== matLuz; im.computeBoundingSphere(); im.userData.miudo = miudo; im.userData.n = lista[0].miudo ? lista.length : 0; if (miudo && peca !== 'canteiro') im.castShadow = false;
        if (im.userData.n) im.count = Math.ceil(im.userData.n * ralo); im.matrixAutoUpdate = false; pai.add(im); matas.push(im);
        if (geom === g.fosco && g.longe !== geom && !miudo) { const l = new THREE.InstancedMesh(g.longe, mat, 0); l.instanceMatrix = im.instanceMatrix; l.count = lista.length; l.boundingSphere = im.boundingSphere; l.castShadow = im.castShadow; l.receiveShadow = true; l.matrixAutoUpdate = l.visible = false; im.userData.longe = l; pai.add(l); }
      }
      yield;
    }
  }
  /** Um objeto solto no mapa. `y`: quanto sobe; `boia`: fica na agua; `tampo`: em cima do pier. */
  erguer(c, pai = this.fora) { const o = criarObjeto(c.peca); o.position.set(c.x, c.boia ? AGUA : c.noAr ? AGUA + c.y : c.tampo ? TAMPO : altura(c.x, c.z) + (c.y || 0), c.z); o.rotation.y = c.r || 0; o.scale.setScalar(c.esc || 1); if (c.boia) (this.boiando ||= []).push(o); pai.add(o); if (pai === this.fora) this.predios?.push(o); return o; }
  /** Capim, flores e colheita so existem perto do heroi. */
  _perto() {
    const cria = (peca, n, mat) => { const g = geometrias([{ peca }]); return [[g.fosco, mat], [g.luz, matLuz]].filter(([x]) => x).map(([geom, m]) => solto(geom, m, n)); };
    const solto = (geom, m, n, cores) => { const im = new THREE.InstancedMesh(geom, m, n); im.frustumCulled = false; im.count = 0; im.receiveShadow = m !== matLuz; if (cores) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); this.fora.add(im); return im; };
    this.capim = solto(tufo(), matCapim, 1100, true); this.flores = FLORES.map((_, i) => solto(flor(i), matVento, 70)); this.miudezas = Object.fromEntries(MIUDEZAS.map((t) => { const m = solto(miudeza(t), /seixo|caco|galho|pinha/.test(t) ? matCenario : matCapim, 1000, true); m.userData.max = 1000; return [t, m]; }));
    this.ervas = {};
    for (const t in COLETA) this.ervas[t] = cria(t, 60, ehPlanta(t) && t !== 'raiz_tita' ? matVento : matCenario); this.lugarErva = new Map();
  }
  _atualizarPerto(p) {
    const u = this._ultimoCapim;
    if (u && Math.hypot(p.x - u.x, p.z - u.z) < 5 && !this.colheitaMudou) return;
    this._ultimoCapim = { x: p.x, z: p.z }; this.colheitaMudou = false;
    const o = new THREE.Object3D(), cheio = this.q.capim, alcance = cheio > 1000 ? 30 : cheio > 400 ? 23 : 14, cel = cheio > 400 ? 0.95 : 1.3, cor = new THREE.Color(), nf = FLORES.map(() => 0), nm = {}, MI = this.miudezas; for (const t in MI) nm[t] = 0;
    let n = 0, soltos = 0; const teto = this.q.miudo;
    for (let j = Math.floor((p.z - alcance) / cel); j < (p.z + alcance) / cel && n < cheio; j++) for (let i = Math.floor((p.x - alcance) / cel); i < (p.x + alcance) / cel && n < cheio; i++) {
      const s = ruido(i * 7.31 + 0.5, j * 5.17 + 0.5), s2 = ruido(i * 3.7, j * 9.1), x = i * cel + s * cel * 1.3, z = j * cel + s2 * cel * 1.3, d = Math.hypot(x - p.x, z - p.z); if (d > alcance) continue;
      const moita = ruido(x * 0.16 + 50, z * 0.16), dc = Math.hypot(x, z); if (dc < 13) continue; const neve = neveEm(x, z); if (cinzaEm(x, z) > 0.3) continue;
      const y = altura(x, z); if (y < AGUA + 0.12 || noPier(x, z) || Math.hypot(x - ARENA.x, z - ARENA.z) < ARENA.raio || Math.hypot(x - RODA.x, z - RODA.z) < RODA.raio + 0.8 || foraDoLargo(x, z) < 9.2) continue; const trilha = distEstrada(x, z); if (trilha < 1.7) continue;
      const g = regiaoEm(x, z, neve), s3 = ruido(i * 5.9 + 40, j * 6.7 + 11), R = REGIOES[s3 < g.k ? g.a : g.b], some = Math.min(1, (alcance - d) / 5) * Math.min(1, (trilha - 1.5) / 1.2) * Math.min(1, (dc - 11.5) / 4);
      // miudezas do lugar: folhas caidas, pinhas, seixos, lascas de gelo
      const s4 = ruido(i * 9.7 + 7, j * 4.3 + 70), pertinho = Math.min(some, (alcance * 0.66 - d) / 3); if (R.chao && soltos < teto && pertinho > 0.1 && s4 > 0.62 - moita * 0.22 - (R.espalha ?? (neve > 0.5 ? moita * 0.36 - 0.36 : 0))) {
        const m = sortear(R.chao, (s4 * 17.3 + s3 * 5.1) % 1), im = MI[m[0]]; if (nm[m[0]] < im.userData.max) { const e = (m[0] === 'caco' ? 0.45 + s * s * 1.9 : 0.7 + s * 0.75) * pertinho, chato = m[0] === 'folhas'; o.position.set(x + (s3 - 0.5) * cel, 0, z + (s4 - 0.5) * cel); o.position.y = altura(o.position.x, o.position.z) + (chato ? 0.015 : -0.01); if (chato) inclinar(o, s4 * 40); else o.rotation.set(0, s4 * 40, 0); o.scale.setScalar(e); o.updateMatrix(); im.setMatrixAt(nm[m[0]], o.matrix); im.setColorAt(nm[m[0]]++, cor.set(m[2]).multiplyScalar(0.8 + s2 * 0.45)); soltos++; }
      }
      if (neve > 0.4 || !R.capim || y < AGUA + (g.a === 'brejo' ? 0.25 : 0.75)) continue; const [quanto, alt, tom] = R.capim; if (moita < 0.64 - quanto * 0.13 || s < 0.42 || s4 * 0.75 > quanto) continue;
      const alto = (0.85 + s * 0.5) * some * alt; if (alto < 0.2) continue;
      o.position.set(x, y - 0.03, z); o.rotation.set(0, s * 50, 0); o.scale.set(1.05 + s * 0.4, alto, 1.05 + s * 0.4); o.updateMatrix();
      if (s2 > 0.80 - (R.florido || 0) * 0.16) { const l = R.flores, q = l[Math.floor(ruido(x * 0.07 + 9, z * 0.07) * 7.99) % l.length]; if (nf[q] < 70) { o.scale.setScalar((1.1 + s * 0.6) * some); o.updateMatrix(); this.flores[q].setMatrixAt(nf[q]++, o.matrix); } }
      corBase(cor, x, z, y); cor.lerp(_n.set(tom || '#bcd878'), 0.86); cor.multiplyScalar(1.02 + (s2 - 0.5) * 0.22); this.capim.setMatrixAt(n, o.matrix); this.capim.setColorAt(n++, cor);
    }
    for (const t in MI) { MI[t].count = nm[t]; MI[t].instanceMatrix.needsUpdate = MI[t].instanceColor.needsUpdate = true; }
    this.capim.count = n; this.capim.instanceMatrix.needsUpdate = this.capim.instanceColor.needsUpdate = true; this.flores.forEach((m, i) => { m.count = nf[i]; m.instanceMatrix.needsUpdate = true; });
    const agora = Date.now(), conta = {}; this.lugarErva.clear();
    this.colheitaPerto = COLHEITA.filter((c) => Math.abs(c.x - p.x) < 75 && Math.abs(c.z - p.z) < 75 && !((this.colhidos.get(c.id) || 0) > agora));
    for (const c of this.colheitaPerto) {
      const i = conta[c.tipo] || 0; if (i >= 60) continue; conta[c.tipo] = i + 1; this.lugarErva.set(c.id, i);
      o.position.set(c.x, c.y, c.z); o.rotation.set(0, c.id, 0); o.scale.setScalar(TAMANHO[c.tipo] || 1.25); o.updateMatrix();
      for (const m of this.ervas[c.tipo]) m.setMatrixAt(i, o.matrix);
    }
    for (const t in this.ervas) for (const m of this.ervas[t]) { m.count = conta[t] || 0; m.instanceMatrix.needsUpdate = true; }
  }
  /** Mexe em um pe so: `treme` balanca, `sobe` levanta do chao e `k` encolhe. */
  mexerNo(c, treme = 0, sobe = 0, k = 1) {
    const i = this.lugarErva.get(c.id); if (i === undefined) return; const o = this._pe ||= new THREE.Object3D(), t = performance.now() * 0.05; o.position.set(c.x + Math.sin(t) * treme * 0.05, c.y + sobe, c.z); o.rotation.set(Math.sin(t * 1.3) * treme * 0.14, c.id, Math.cos(t) * treme * 0.14); o.scale.setScalar((TAMANHO[c.tipo] || 1.25) * k); o.updateMatrix();
    for (const m of this.ervas[c.tipo]) { m.setMatrixAt(i, o.matrix); m.instanceMatrix.needsUpdate = true; }
  }
  colher(id, ms = 240e3) { this.colhidos.set(id, Date.now() + ms); this.colheitaMudou = true; setTimeout(() => { this.colheitaMudou = true; }, ms + 500); }

  // ---------------------------------------------------------------- casas
  /** Placa na frente de uma casa a venda. O desenho das casas fica em cenaCasas.js. */
  placaDeVenda(g, m) { const p = criarObjeto('placa_venda'), l = m.id === 'arvore' ? 1.7 : 2.2, f = m.id === 'lago' ? 4.6 : 3.9; p.traverse((o) => { o.userData.guarda = true; }); p.position.set(-l, altura(m.x + Math.sin(m.r) * f - Math.cos(m.r) * l, m.z + Math.cos(m.r) * f + Math.sin(m.r) * l) - altura(m.x, m.z), f); p.rotation.y = 0.25; g.add(p); }
  /** `pinta` enche o grupo com a sala e os moveis. */
  abrirInterior(lote, pinta) { this.fecharInterior(); const g = (this.interior = new THREE.Group()); g.position.set(interiorX(lote), 0, 0); pinta(g); this.cena.add(g); }
  fecharInterior() { if (!this.interior) return; this.interior.traverse((m) => { if (m.isMesh && !m.userData.guarda) m.geometry.dispose(); }); this.interior.removeFromParent(); this.interior = null; }

  // ---------------------------------------------------------------- ceu e luz
  _ceu() {
    this.uNoite = { value: 0 }; this.ceu = criarCeu(this.uNoite); this.cena.add(this.ceu);
    // Cena pequena so com ceu e chao: vira o reflexo dos metais e a luz que vem de todo lado.
    this.pmrem = new THREE.PMREMGenerator(this.renderer); this.cenaAmb = new THREE.Scene(); this.cenaAmb.add(criarCeu(this.uNoite));
    this.chaoAmb = new THREE.Mesh(new THREE.CircleGeometry(60, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#5a6a40' })); this.chaoAmb.position.y = -2; this.cenaAmb.add(this.chaoAmb); this._horaAmb = -9;
    // Neve caindo no norte; vaga-lumes na floresta a noite.
    const n = 1200, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.uNeve = { t: tempo, centro: { value: new THREE.Vector3() }, neve: { value: 0 }, noite: { value: 0 }, brasa: { value: 0 }, sopro: { value: 0 }, vento: { value: 0 }, escala: { value: 400 } };
    this.particulas = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.uNeve,
      vertexShader: `uniform float t, neve, noite, brasa, sopro, vento, escala; uniform vec3 centro; varying float a; varying vec3 c;
        void main(){ vec3 p = position; float vaga = max(step(position.x + position.y, 0.35) * noite * (1.0 - neve) * (1.0 - brasa), step(position.x, brasa * .8));
          vec3 cai = vec3(sin(t * 0.7 + p.z * 40.0) * 0.03 + t * 0.012 + sopro * (.7 + p.y * .6), -t * (0.045 + p.x * 0.03), cos(t * 0.6 + p.x * 40.0) * 0.03);
          vec3 voa = vec3(sin(t * 0.4 + p.z * 30.0), sin(t * 0.6 + p.x * 30.0) * 0.3, cos(t * 0.35 + p.y * 30.0)) * 0.03 + vec3(.01, t * (.03 + p.z * .05), 0.) * brasa;
          vec3 caixa = mix(vec3(44.0, 5.0, 44.0), vec3(38.0, 22.0, 38.0), step(0.02, neve));
          p = fract(p + mix(voa, cai, step(0.02, neve)) - centro / caixa); vec3 w = centro + (p - vec3(0.5, step(neve, 0.02) * 0.1 + step(0.02, neve) * 0.4, 0.5)) * caixa;
          w.y += brasa * 2.; vec4 mv = viewMatrix * vec4(w, 1.0); gl_Position = projectionMatrix * mv;
          float pisca = 0.5 + 0.5 * sin(t * 2.0 + position.z * 60.0);
          a = max(step(position.y, neve) * step(0.02, neve) * 0.85, vaga * pisca); c = mix(mix(vec3(1.7, 1.5, 0.6), vec3(3.5, .9, .15), brasa), vec3(1.0), step(0.02, neve));
          gl_PointSize = a <= 0.0 ? 0.0 : escala * mix(0.09, 0.075 * (.6 + position.z * .9 + vento * .4), step(0.02, neve)) / max(1.0, -mv.z); }`,
      fragmentShader: 'varying float a; varying vec3 c; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(c, a * smoothstep(0.5, 0.2, d)); }',
    }));
    this.particulas.frustumCulled = false; this.fora.add(this.particulas);
  }
  _luzes() {
    this.amb = new THREE.HemisphereLight('#dfefff', '#6f6a4a', 1.5); this.cena.add(this.amb);
    const s = (this.sol = new THREE.DirectionalLight('#fff0d2', 2.4)); s.shadow.camera.left = s.shadow.camera.bottom = -32; s.shadow.camera.right = s.shadow.camera.top = 32;
    s.shadow.camera.near = 10; s.shadow.camera.far = 160; s.shadow.bias = -0.0004; s.shadow.normalBias = 0.045; s.shadow.radius = 2.2; this.cena.add(s, s.target);
    this.pontos = Array.from({ length: 4 }, () => { const p = new THREE.PointLight('#ffb65c', 0, 13, 1.6); this.cena.add(p); return p; });
    this.fontes = CONSTRUCOES.filter((c) => ['lampiao', 'fogueira', 'loja_ferreiro'].includes(c.peca)).map((c) => ({ id: c.id, x: c.x, z: c.z, y: (c.tampo ? TAMPO : altura(c.x, c.z)) + (c.peca === 'fogueira' ? 1 : 2.3), c: '#ffb65c' }))
      .concat(PORTAIS.filter((l) => !l.ilha).map((l) => ({ x: l.x, z: l.z, y: altura(l.x, l.z) + 1.6, c: '#6fd8ff' })), [[0, 0], [9, 5], [-11, 8], [4, -13], [-6, -10], [15, 12]].map(([x, z]) => { const l = LUGARES.find((q) => q.id === 'brasa'); return { x: l.x + x * 2, z: l.z + z * 2, y: altura(l.x + x * 2, l.z + z * 2) + 1.2, c: '#ff6a24', sempre: true }; }));
  }
  /** So na tela inicial e jogando sozinho. Na sala o relogio e o mesmo para todos. */
  irParaHora(h) { this.ajusteHora = h == null ? 0 : (h - ((Date.now() / DIA_MS) % 1) + 1) % 1; }
  /** Cada vela acesa na historia estica a noite; na Noite Grande o sol nao nasce para esse heroi. */
  hora() {
    if (this.noiteGrande) return (1 + Math.sin(Date.now() / 90000) * 0.035) % 1; const u = ((Date.now() / DIA_MS) + (this.ajusteHora || 0)) % 1, n = this.noites || 0; if (!n) return u;
    const d = 0.5 - 0.045 * n, a = 0.5 - d / 2; return u < a ? (u / a) * 0.25 : u > 1 - a ? 0.75 + ((u - 1 + a) / a) * 0.25 : 0.25 + ((u - a) / d) * 0.5;
  }
  /** Lampioes e fogueiras da historia: apagados ate alguem acender. */
  acender(id, ligado) { const f = this.fontes.find((q) => q.id === id); if (!f || f.apagada === !ligado) return; f.apagada = !ligado; this.porId?.get(id)?.traverse((m) => { if (m.material === matLuzCenario) m.visible = ligado; }); }

  atualizar(dt, p, camera, alturaTela) {
    tempo.value = (tempo.value + dt) % 3600;
    const poco = noFundo(p.x), dentro = (this.dentro = dentroDeCasa(p.x) || poco), hora = this.hora();
    const zona = zonaEm(p.x); this.fora.visible = !dentro && !zona; for (const id in this.alem) this.alem[id].visible = zona?.id === id;
    let i = 0; while (LUZ[i + 1].h < hora) i++;
    const a = LUZ[i], b = LUZ[i + 1], t = (hora - a.h) / (b.h - a.h), alto = U.uCeuCor.value, horiz = U.uHoriz.value, solCor = U.uSolCor.value, leva = Math.min(1, dt * 0.8);
    this.neveLocal += ((dentro ? 0 : neveEm(p.x, p.z)) - this.neveLocal) * leva; this.brasaLocal = (this.brasaLocal || 0) + ((dentro ? 0 : cinzaEm(p.x, p.z)) - (this.brasaLocal || 0)) * leva;
    const neve = this.neveLocal, brasa = this.brasaLocal, noite = limitar(1 - (a.amb + (b.amb - a.amb) * t - 0.62) / 0.4, 0, 1); this.noite = this.uNoite.value = noite;
    alto.lerpColors(a.alto, b.alto, t); horiz.lerpColors(a.horizonte, b.horizonte, t); solCor.lerpColors(a.sol, b.sol, t);
    const cinza = _c.set('#cfdde8').multiplyScalar(0.16 + 0.84 * (1 - noite)); alto.lerp(cinza, neve * 0.4); horiz.lerp(cinza, neve * 0.6);
    _c.set('#5a2416').multiplyScalar(0.35 + 0.65 * (1 - noite)); alto.lerp(_c, brasa * 0.6); horiz.lerp(_c.multiplyScalar(1.7), brasa * 0.75);
    { // cada regiao tem o seu ar: cor do horizonte, bruma, petalas e esporos
      const g = dentro || zona ? null : regiaoEm(p.x, p.z, neveEm(p.x, p.z)), R = g && REGIOES[g.a], ar = (R?.ar && [_r.set(R.ar[0]), R.ar[1], R.ar[2]]) || [_r.set('#ffffff'), 0, 0]; this.regiao = g?.a; this.ar ||= { cor: new THREE.Color('#ffffff'), q: 0, bruma: 0, sopro: 0, poros: 0 };
      const f = this.ar, l = Math.min(1, dt * 0.6); f.cor.lerp(ar[0], l); f.q += (ar[1] - f.q) * l; f.bruma += (ar[2] - f.bruma) * l; f.sopro += ((R?.ventania || 0) - f.sopro) * l; f.poros += ((R?.poros || 0) - f.poros) * l;
      _c.copy(f.cor).multiplyScalar(0.12 + 0.88 * (1 - noite)); horiz.lerp(_c, f.q * (1 - brasa)); alto.lerp(_c, f.q * 0.22 * (1 - brasa)); U.uAurora.value = dentro ? 0 : neve * noite;
    }
    const ang = (hora - 0.25) * Math.PI * 2, lua = Math.sin(ang) < 0 ? Math.PI : 0;
    this.solM.set(Math.cos(ang + lua) * 0.85, Math.max(0.3, Math.sin(ang + lua)), 0.5).normalize();
    const luar = solCor; this.sol.color.copy(luar);
    if (dentro) {
      this.sol.intensity = 1.5; this.sol.color.set('#ffdcae'); this.amb.intensity = 1.0; this.amb.color.set('#ffe9cf'); this.amb.groundColor.set('#6b4a34'); this.cena.background = _fundo; this.ceu.visible = false; this.solM.set(0.35, 1, 0.55).normalize(); U.uSolCor.value.set('#ffdcae'); this.cena.environmentIntensity = 0.28; U.uContorno.value = 0.2;
      if (poco) { this.sol.intensity = 2.1; this.sol.color.set('#b7a2ff'); this.amb.intensity = 1.5; this.amb.color.set('#9a82d8'); this.amb.groundColor.set('#8a3a22'); this.cena.background = _poco; U.uSolCor.value.set('#ff8a4a'); U.uContorno.value = 0.75; this.solM.set(-0.3, 1, -0.45).normalize(); }
    } else {
      this.sol.intensity = (a.forca + (b.forca - a.forca) * t) * (1 - neve * 0.12 - brasa * 0.35); this.amb.intensity = (a.amb + (b.amb - a.amb) * t) * 0.62; this.amb.color.copy(alto).lerp(_b, 0.35); this.amb.groundColor.set(neve > 0.5 ? '#8fa0b4' : brasa > 0.5 ? '#7a2c14' : '#8c9a6c').multiplyScalar(1 - noite * 0.6);
      this.cena.background = null; this.ceu.visible = true; this.cena.environmentIntensity = 0.5 + noite * 0.25; U.uContorno.value = 0.42 + noite * 0.25;
    }
    U.uSolV.value.copy(this.solM).transformDirection(camera.matrixWorldInverse);
    this.mar?.olhar(dt, p, dentro || !!zona); const longe = this.q.longe * (1 + (this.mar?.amplo || 0) * 0.8), manha = Math.max(0, 1 - Math.abs(hora - 0.29) * 11);
    U.uNevoa.value.set(longe * (0.5 - neve * 0.2), longe * (1 - neve * 0.1), dentro ? 0 : 0.06 + manha * 0.4 + noite * 0.12 + brasa * 0.25 + this.ar.bruma, dentro ? 1 : 0); U.uNuvem.value = 0.5 * (1 - noite) * (1 - brasa * 0.6);
    if (zona && this.ambiente) { this.ambiente(zona, this, noite); U.uSolV.value.copy(this.solM).transformDirection(camera.matrixWorldInverse); }
    // Reflexo do ceu: refeito de tempos em tempos, porque custa um pouco.
    const passoAmb = this.q.imagem ? 0.012 : 0.06, chaveAmb = Math.round(hora / passoAmb) + Math.round(neve * 3) * 1000 + Math.round(brasa * 3) * 9000 + (zona ? (zona.porao ? 130000 : zona.fundo ? 90000 : 50000) : 0);
    if (!dentro && chaveAmb !== this._horaAmb) { this._horaAmb = chaveAmb; this.chaoAmb.material.color.copy(this.amb.groundColor).multiplyScalar(0.9); const novo = this.pmrem.fromScene(this.cenaAmb, 0.03, 0.1, 100); this.ambAtual?.dispose(); this.ambAtual = novo; this.cena.environment = novo.texture; }
    const passo = 64 / (this.q.sombra || 1024);
    this.sol.target.position.set(Math.round(p.x / passo) * passo, p.y, Math.round(p.z / passo) * passo); this.sol.position.copy(this.sol.target.position).addScaledVector(this.solM, 80);
    if (this.q.luzes) {
      const lista = poco ? [0, 2.1, 4.2].map((g) => ({ x: 2000 + Math.sin(g + tempo.value * 0.1) * 14, z: Math.cos(g + tempo.value * 0.1) * 14, y: 3, c: '#ff6a24' })) : dentro ? [{ x: p.x, z: 0, y: 2.6, c: '#ffb868' }] : this.fontes.filter((f) => !f.apagada).map((f) => [Math.hypot(f.x - p.x, f.z - p.z), f]).filter(([x]) => x < 45).sort((x, y) => x[0] - y[0]).slice(0, this.q.luzes).map(([, f]) => f);
      const treme = 1 + Math.sin(tempo.value * 11) * 0.05 + Math.sin(tempo.value * 17.3) * 0.04;
      this.pontos.forEach((l, k) => { const f = lista[k]; l.intensity = f && k < this.q.luzes ? (poco ? 60 : dentro ? 16 : f.sempre ? 30 : 46 * noite) * treme : 0; if (f) { l.position.set(f.x, f.y, f.z); l.color.set(f.c); } });
    }
    matLuzCenario.color.setScalar(dentro ? 1.3 : 0.95 + noite * 1.05);
    if (dentro) return;
    if (zona) { this.uNeve.centro.value.set(p.x, -200, p.z); U.uHeroi.value.set(p.x, p.y, p.z); return; }
    const u = this.uNeve; u.centro.value.copy(camera.position); u.centro.value.y = p.y + 2; u.neve.value = neve > 0.05 ? neve : 0; u.noite.value = Math.max(noite, this.ar.poros * 0.75); u.sopro.value = (u.sopro.value + dt * this.ar.sopro * 0.22) % 100; u.vento.value = this.ar.sopro; u.brasa.value = brasa > 0.1 ? brasa : 0; u.escala.value = alturaTela;
    this.mar?.atualizar(dt, p, noite); this._atualizarPerto(p); this.vida?.atualizar(dt, p, noite, neve, brasa, this.q.imagem, this.regiao); for (const a of this.aguas) a.visible = Math.hypot(a.position.x - p.x, a.position.z - p.z) < longe + a.userData.raio;
    for (const o of this.predios) o.visible = !o.userData.some && Math.hypot(o.position.x - p.x, o.position.z - p.z) < longe;
    this.podar(this.matas, p, longe);
    U.uHeroi.value.set(p.x, p.y, p.z);
  }
  /** Esconde o que esta longe e troca pela versao leve o que esta no meio do caminho. */
  podar(matas, p, longe) {
    for (const m of matas) { const s = m.boundingSphere, d = Math.hypot(s.center.x - p.x, s.center.z - p.z) - s.radius, u = m.userData; m.visible = d < (u.miudo ? longe * 0.42 : longe); if (u.longe) { const l = m.visible && d > this.q.perto; u.longe.visible = l; if (l) m.visible = false; } }
  }
}
const _r = new THREE.Color(), _c = new THREE.Color(), _b = new THREE.Color('#ffffff'), _fundo = new THREE.Color('#2a211c'), _poco = new THREE.Color('#0a0610');
export const interiorX = (lote) => 1100 + lote * 60;
export const loteDe = (x) => Math.round((x - 1100) / 60);

const PRAIAS = Object.fromEntries(IDS.filter((id) => REGIOES[id].praia).map((id) => [id, cor(REGIOES[id].praia)]));
const TONS = Object.fromEntries(IDS.map((id) => [id, { a: cor(REGIOES[id].cor[0]), b: cor(REGIOES[id].cor[1]), petalas: REGIOES[id].petalas?.map(cor) }]));
const sortear = (l, v) => { let t = 0; for (const q of l) t += q[1]; v *= t; for (const q of l) if ((v -= q[1]) <= 0) return q; return l[l.length - 1]; };
/** Deita um objeto no chao, acompanhando a ladeira. */
const inclinar = (o, giro) => { const { x, z } = o.position, e = 0.35; _v.set(altura(x - e, z) - altura(x + e, z), 2 * e, altura(x, z - e) - altura(x, z + e)).normalize(); o.quaternion.setFromUnitVectors(_cima, _v).multiply(_q.setFromAxisAngle(_cima, giro)); };
const _v = new THREE.Vector3(), _cima = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion();
function tomDe(saida, id, x, z, r) { const t = TONS[id]; saida.copy(t.a).lerp(t.b, r); if (t.petalas) { const p = ruido(x * 0.085 + 14, z * 0.085), q = suave(0.55, 0.72, p) * 0.55; if (q > 0) saida.lerp(t.petalas[ruido(x * 0.03, z * 0.03 + 8) > 0.5 ? 1 : 0], q); } return saida; }
/** Cor de base do chao: o tom da regiao, areia ou cinza. Trilha, rocha e lava entram pelo pisoDe. */
/** Onde uma regiao encosta na outra a cor muda em poucos passos, em vez de esfumar. */
const divisa = (k) => 0.5 + 0.5 * suave(0.5, 0.6, k);
export function corBase(c, x, z, y) {
  const neve = neveEm(x, z), r = ruido(x * 0.13, z * 0.13), r2 = ruido(x * 0.021 + 70, z * 0.021), d = Math.hypot(x, z), mescla = limitar(r * 0.65 + (r2 - 0.3) * 0.7, 0, 1);
  if (neve < 0.7) { const g = regiaoEm(x, z, 0), { a, b } = g, k = divisa(g.k); tomDe(c, a, x, z, mescla); if (k < 0.995) c.lerp(tomDe(_m, b, x, z, mescla), 1 - k); if (d < VILA.raio + 12) c.lerp(_m.copy(C.grama).lerp(C.grama2, r), 1 - suave(VILA.raio - 6, VILA.raio + 12, d)); c.lerp(C.cinza, cinzaEm(x, z) * 0.95); }
  if (neve > 0.3) { const g = regiaoEm(x, z, 1), { a, b } = g, k = divisa(g.k); tomDe(_n, a, x, z, r * 0.8); if (k < 0.995) _n.lerp(tomDe(_m, b, x, z, r * 0.8), 1 - k); const nc = neveSolta(a, k, x, z); if (nc > 0) _n.lerp(C.neve, nc); if (neve >= 0.7) c.copy(_n); else c.lerp(_n, suave(0.3, 0.7, neve)); }
  if (Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.raio + 40) c.lerp(y < AGUA - 0.4 ? C.fundo : C.areia, 1 - suave(AGUA + 0.5, AGUA + 1.5, y));
  if (Math.abs(x) > 366 || Math.abs(z) > 366) { // beira do mar
    const i = noMar(x, z) ? PRAIAS[ilhaEm(x, z)?.id || 'mar'] : neve > 0.5 ? null : C.areia; if (i) c.lerp(y < AGUA - 0.5 ? _m.copy(i).lerp(C.fundoMar, 0.55) : i, 1 - suave(AGUA + 0.7, AGUA + 1.7 + r * 0.5, y)); }
  return c;
}
/** Manchas de neve sobre a areia preta. */
const neveSolta = (id, k, x, z) => (REGIOES[id].neveNoChao || 0) && suave(0.5, 0.64, ruido(x * 0.034 + 5, z * 0.034) * 0.62 + ruido(x * 0.09, z * 0.09 + 7) * 0.38 + (0.9 - k) * 0.25);
/** Pesos das oito camadas de chao das regioes (a ordem esta em SOLOS), de 0 a 255. */
export function soloDe(a, b, i, x, z) {
  const neve = neveEm(x, z); _s.fill(0); const soma = (g, q) => { for (const [id, k] of [[g.a, g.k], [g.b, 1 - g.k]]) { const l = REGIOES[id].solo; for (const t in l) _s[SOLOS.indexOf(t)] += l[t] * k * q; } };
  const v = 1 - cinzaEm(x, z), n = suave(0.3, 0.7, neve); if (n < 1) soma(regiaoEm(x, z, 0), (1 - n) * v * suave(VILA.raio - 14, VILA.raio + 8, Math.hypot(x, z))); if (n > 0) { const g = regiaoEm(x, z, 1), solta = neveSolta(g.a, g.k, x, z); soma(g, 1); if (solta) _s[4] *= 1 - solta; }
  for (let q = 0; q < 4; q++) { a[i + q] = Math.round(limitar(_s[q], 0, 1) * 255); b[i + q] = Math.round(limitar(_s[q + 4], 0, 1) * 255); }
}
const _s = new Float32Array(8), _m = new THREE.Color();
/** Quanto ha de trilha, neve, rocha e lava num ponto. */
export function pisoDe(v, k, x, z, y, ny) {
  const neve = neveEm(x, z), d = Math.hypot(x, z), r = ruido(x * 0.13, z * 0.13), da = Math.hypot(x - ARENA.x, z - ARENA.z);
  v[k] = Math.max(1 - suave(1.2, 3.4, distEstrada(x, z)), 1 - suave(8 + r * 3, 14 + r * 3, d), (1 - suave(ARENA.raio - 4, ARENA.raio + 3, da)) * 0.9, 1 - suave(9.5 + r * 2, 12.5 + r * 2, foraDoLargo(x, z)));
  if (Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.raio + 40) v[k] *= suave(AGUA + 0.6, AGUA + 1.6, y);
  if (Math.hypot(x - BREJO.x, z - BREJO.z) < BREJO.raio + 30) v[k] *= suave(AGUA - 0.1, AGUA + 0.4, y);
  v[k + 1] = suave(0.3, 0.7, neve); v[k + 2] = Math.max(1 - suave(0.7, 0.86, ny), cinzaEm(x, z) * (0.35 + r * 0.5)); v[k + 3] = lavaEm(x, z);
}
/** Cor final aproximada, so para o mapa. */
export function corDoChao(c, x, z, y, ny = 1) {
  corBase(c, x, z, y); pisoDe(_p, 0, x, z, y, ny);
  c.lerp(_p[1] > 0.5 ? C.trilhaNeve : C.terra, _p[0] * 0.9).lerp(C.pedra, _p[2] * 0.6).lerp(C.lava, _p[3]);
  return c.multiplyScalar(0.94 + ruido(x * 0.7, z * 0.7) * 0.12);
}
const _p = [0, 0, 0, 0];
const _n = new THREE.Color();

const MAPA_AGUA = [cor('#4f9fc4'), cor('#5fb0d8'), cor('#6b7447')];
const NO_MAPA = { arvore_pinheiro: '#2f5f3c', arvore_pinheiro2: '#2f5f3c', arvore_pinheiro3: '#3d6236', arvore_pinheiro_neve: '#5d8a80', arvore_pinheiro_neve2: '#5d8a80', arvore_pinheiro_neve3: '#6a9488', arvore_sombria: '#23503a', arvore_sombria2: '#1f4632', arvore_outono: '#d9822e', arvore_outono2: '#b5432c', arvore_ouro: '#dcb03a', arvore_ipe: '#f2c627', arvore_ipe_rosa: '#ec86b6', arvore_ipe_roxo: '#ad74d8', arvore_cristal: '#a98be8', cristal_torre: '#8fd8e0', cristal_lilas: '#b79cf2', bambu: '#93a94a', bambu2: '#93a94a', palmeira: '#5b9a3b', palmeira2: '#4c8a36', bananeira: '#67a63f', arvore_cerrado: '#8f9c3f', arvore_cerrado2: '#a39a3f', arvore_gigante: '#2b6034', arvore_gigante2: '#336a38', arvore_congelada: '#9cc4d8', arvore_curvada: '#8a96a0', serac: '#6fb8e0', serac_muro: '#6fb8e0', bloco_gelo: '#a4d6ee', iceberg_pico: '#ffffff', iceberg_mesa: '#ffffff', iceberg_arco: '#ffffff', iceberg_liso: '#8ecbea', espinho_gelo: '#6f9ccc', coluna_basalto: '#343842', diamante: '#8fdcd8', penitentes: '#ffffff', hoodoo_neve: '#e9eef4' };
/** Mapa visto de cima, usado no minimapa e no mapa grande. 1 pixel = 2 metros. */
export function desenharMapa() {
  const T = 420, cv = document.createElement('canvas'); cv.width = cv.height = T;
  const g = cv.getContext('2d'), img = g.createImageData(T, T), c = new THREE.Color();
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const x = i * 2 - 420 + 1, z = j * 2 - 420 + 1, y = altura(x, z), luz = 1 + limitar((altura(x - 2, z - 2) - y) * -0.12, -0.3, 0.3), k = (j * T + i) * 4;
    const fundo = limitar((AGUA - y) / 4, 0, 1); if (y < AGUA && !dentroDeCasa(x)) c.copy(MAPA_AGUA[z < -150 ? 1 : Math.hypot(x - BREJO.x, z - BREJO.z) < BREJO.raio + 24 ? 2 : 0]).multiplyScalar(1 - fundo * 0.45); else { corDoChao(c, x, z, y); c.multiplyScalar(luz); }
    img.data[k] = 255 * c.r ** 0.4545; img.data[k + 1] = 255 * c.g ** 0.4545; img.data[k + 2] = 255 * c.b ** 0.4545; img.data[k + 3] = y < AGUA && Math.max(Math.abs(x), Math.abs(z)) > 368 ? 255 * (1 - suave(0.2, 5, AGUA - y)) : 255;
  }
  g.putImageData(img, 0, 0);
  for (const n of NATUREZA) if (NO_MAPA[n.peca] || n.peca.startsWith('arvore')) { g.fillStyle = `${NO_MAPA[n.peca] || '#3b7038'}b0`; g.beginPath(); g.arc(n.x / 2 + 210, n.z / 2 + 210, (n.boia ? 1.9 : /gigante/.test(n.peca) ? 1.7 : 0.9) * n.esc, 0, 7); g.fill(); }
  return cv;
}
/** Desenho de uma ilha para o mapa, com o mar transparente em volta. So e feito uma vez. */
export function desenharIlha(i) {
  if (i.desenho) return i.desenho; const T = Math.round(i.ext), cv = (i.desenho = document.createElement('canvas')); cv.width = cv.height = T; const g = cv.getContext('2d'), img = g.createImageData(T, T), c = new THREE.Color(), e = (i.ext * 2) / T; if (!i.pronta) prepararIlha(i);
  for (let j = 0; j < T; j++) for (let q = 0; q < T; q++) {
    const x = i.x - i.ext + (q + 0.5) * e, z = i.z - i.ext + (j + 0.5) * e, y = altura(x, z), k = (j * T + q) * 4; let a = 1; if (y < AGUA) { c.copy(MAPA_AGUA[neveEm(x, z) > 0.4 ? 1 : 0]).multiplyScalar(1.05); a = 0.85 * (1 - suave(0.4, 5, AGUA - y)); } else { corDoChao(c, x, z, y); c.multiplyScalar(1 + limitar((altura(x - e, z - e) - y) * -0.12, -0.3, 0.3)); }
    img.data[k] = 255 * Math.min(1, c.r) ** 0.4545; img.data[k + 1] = 255 * Math.min(1, c.g) ** 0.4545; img.data[k + 2] = 255 * Math.min(1, c.b) ** 0.4545; img.data[k + 3] = 255 * a;
  }
  g.putImageData(img, 0, 0); for (const n of i.natureza) if (n.raio < 2) { g.fillStyle = `${NO_MAPA[n.peca] || '#3b7038'}b0`; g.beginPath(); g.arc((n.x - i.x + i.ext) / e, (n.z - i.z + i.ext) / e, 0.9 * n.esc, 0, 7); g.fill(); } return cv;
}
