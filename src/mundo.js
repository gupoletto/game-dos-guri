// Desenha o mundo: chao, agua, ceu, luz, arvores, predios, colheita, casas por dentro.
import * as THREE from 'three';
import { noFundo } from './historia/lugares.js';
import { AGUA, BAUS, CASAS, COLHEITA, CONSTRUCOES, ENFEITES, NATUREZA, altura, cinzaEm, dentroDeCasa, distEstrada, lavaEm, malha, neveEm, ruido } from './terreno.js';
import { ARENA, LAGO, LUGARES, VILA } from './dados.js';
import { ajustarTom } from './imagem.js';
import { FLORES, cartoes, flor, texturaFolhas, tufo } from './folhagem.js';
import { criarObjeto, geometrias, matCapim, matCenario, matChao, matFolhas, matLuz, matLuzCenario, matVento, tempo } from './modelos.js';
import { U, criarAgua, criarCeu } from './materiais.js';
import { limitar } from './regras.js';
import { Vida } from './vida.js';

export const QUALIDADES = {
  baixa: { nome: 'Leve', longe: 85, sombra: 0, capim: 420, neve: 250, pixel: 1, luzes: 1, imagem: 0, folhas: 0 },
  media: { nome: 'Média', longe: 125, sombra: 1024, capim: 2600, neve: 600, pixel: 1.35, luzes: 2, imagem: 1, folhas: 52 },
  alta: { nome: 'Alta', longe: 185, sombra: 2048, capim: 5600, neve: 1200, pixel: 1.75, luzes: 4, imagem: 2, folhas: 95 },
};
const cor = (h) => new THREE.Color(h);
const C = { grama: cor('#769a4a'), grama2: cor('#5c8a40'), mata: cor('#466c34'), terra: cor('#b08d5f'), praca: cor('#b9a484'), areia: cor('#d9c48f'), pedra: cor('#83837f'), neve: cor('#f1f6fb'), neve2: cor('#cfe1ee'), trilhaNeve: cor('#b3bfcb'), fundo: cor('#7d7a55'), cinza: cor('#4a4340'), lava: cor('#ff7a24') };
const suave = (a, b, v) => { const t = limitar((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const LUZ = [ // hora: ceu alto, horizonte, sol, forca do sol, forca do ambiente
  [0, '#0a1330', '#1c2f58', '#8fb0ff', 1.0, 0.55], [0.2, '#16244f', '#4b4a78', '#a9b6ff', 0.9, 0.6], [0.265, '#4a74bd', '#ffb27a', '#ffb06a', 3.0, 0.85], [0.36, '#2a86e0', '#b4e0f6', '#fff0cc', 5.0, 1.2],
  [0.64, '#2780dc', '#b8e0f4', '#ffeec6', 5.0, 1.2], [0.735, '#4a5cac', '#ff8d55', '#ff9a55', 3.3, 0.85], [0.8, '#182450', '#5a4a80', '#a9b6ff', 0.9, 0.6], [1, '#0a1330', '#1c2f58', '#8fb0ff', 1.0, 0.55],
].map(([h, a, b, s, f, m]) => ({ h, alto: cor(a), horizonte: cor(b), sol: cor(s), forca: f, amb: m }));
export const DIA_MS = 18 * 60e3;

export class Mundo {
  constructor(cena, renderer) {
    this.cena = cena; this.renderer = renderer; this.solM = U.uSolM.value; this.dentro = false; this.noite = 0;
    this.fora = new THREE.Group(); cena.add(this.fora);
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
    this._ultimoCapim = null;
  }
  *montar() {
    for (let j = 0; j < 8; j++) { for (let i = 0; i < 8; i++) this._pedaco(i, j); yield 0.1 + (j / 8) * 0.5; }
    const L = 2 * (LAGO.raio + 24), ga = new THREE.PlaneGeometry(L, L, 56, 56).rotateX(-Math.PI / 2), pa = ga.attributes.position, fundo = new Float32Array(pa.count);
    for (let i = 0; i < pa.count; i++) fundo[i] = AGUA - altura(LAGO.x + pa.getX(i), LAGO.z + pa.getZ(i));
    ga.setAttribute('fundo', new THREE.BufferAttribute(fundo, 1)); this.agua = criarAgua(ga); this.agua.position.set(LAGO.x, AGUA, LAGO.z); this.fora.add(this.agua);
    yield 0.65;
    this._natureza(); yield 0.85;
    this.predios = CONSTRUCOES.map((c) => {
      const o = criarObjeto(c.peca); o.position.set(c.x, altura(c.x, c.z), c.z); o.rotation.y = c.r || 0; o.scale.setScalar(c.esc || 1); this.fora.add(o); return o;
    }); this.porId = new Map(CONSTRUCOES.map((c, i) => [c.id, this.predios[i]]).filter(([k]) => k));
    this.casas = CASAS.map((c, i) => { const g = new THREE.Group(); g.position.set(c.x, 0, c.z); g.rotation.y = c.r; this.fora.add(g); this.predios.push(g); return { g, i }; });
    CASAS.forEach((_, i) => this.pintarCasa(i, null));
    this.objBaus = BAUS.map((b) => { const o = criarObjeto('movel_bau'); o.position.set(b.x, altura(b.x, b.z), b.z); o.rotation.y = b.r; this.fora.add(o); this.predios.push(o); return o; });
    this._perto(); this.vida = new Vida(this.fora); yield 1;
  }

  _pedaco(ci, cj) {
    const { CEL, N, LIM, alturas } = malha, T = N / 8, L = T + 1;
    const pos = new Float32Array(L * L * 3), nor = new Float32Array(L * L * 3), cores = new Float32Array(L * L * 3), piso = new Float32Array(L * L * 4), idx = [];
    const h = (i, j) => alturas[limitar(j, 0, N) * (N + 1) + limitar(i, 0, N)], c = new THREE.Color();
    for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
      const gi = ci * T + i, gj = cj * T + j, x = gi * CEL - LIM, z = gj * CEL - LIM, y = h(gi, gj), k = (j * L + i) * 3;
      const nx = h(gi - 1, gj) - h(gi + 1, gj), nz = h(gi, gj - 1) - h(gi, gj + 1), m = Math.hypot(nx, 2 * CEL, nz);
      pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; nor[k] = nx / m; nor[k + 1] = (2 * CEL) / m; nor[k + 2] = nz / m;
      corBase(c, x, z, y); pisoDe(piso, (j * L + i) * 4, x, z, y, nor[k + 1]);
      cores[k] = c.r; cores[k + 1] = c.g; cores[k + 2] = c.b;
      if (i < T && j < T) { const a = j * L + i; idx.push(a, a + L, a + 1, a + 1, a + L, a + L + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(cores, 3)); g.setAttribute('aPiso', new THREE.BufferAttribute(piso, 4)); g.setIndex(idx);
    const m = new THREE.Mesh(g, matChao); m.receiveShadow = true; this.fora.add(m);
  }

  _natureza() {
    const grupos = new Map(), P = 56, MIUDO = /samambaia|nenufar|junco|cogumelao|tronco_caido|vaso|canteiro|girassol/;
    for (const n of [...NATUREZA, ...ENFEITES]) { const k = `${n.peca}|${Math.floor(n.x / P)}|${Math.floor(n.z / P)}`; grupos.has(k) ? grupos.get(k).push(n) : grupos.set(k, [n]); }
    const geo = new Map(), o = new THREE.Object3D(); this.matas = []; matFolhas.map = texturaFolhas();
    for (const [k, lista] of grupos) {
      const peca = k.split('|')[0];
      if (!geo.has(peca)) geo.set(peca, { ...geometrias([{ peca }]), folhas: /arvore|arbusto/.test(peca) ? cartoes(peca) : null });
      const g = geo.get(peca), verde = /arvore|arbusto|samambaia|junco|girassol/.test(peca), miudo = MIUDO.test(peca);
      for (const [geom, mat] of [[g.fosco, verde ? matVento : matCenario], [g.luz, matLuz], [g.folhas, matFolhas]]) if (geom) {
        const im = new THREE.InstancedMesh(geom, mat, lista.length);
        lista.forEach((n, i) => { o.position.set(n.x, n.y, n.z); o.rotation.set(0, n.rot, 0); o.scale.setScalar(n.esc); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
        im.castShadow = mat !== matLuz && mat !== matFolhas; im.receiveShadow = mat !== matLuz; im.computeBoundingSphere(); im.userData.folhas = mat === matFolhas; im.userData.miudo = miudo; if (miudo && peca !== 'canteiro') im.castShadow = false;
        im.matrixAutoUpdate = false; this.fora.add(im); this.matas.push(im);
      }
    }
  }
  /** Capim, flores e colheita so existem perto do heroi. */
  _perto() {
    const cria = (peca, n, mat) => { const g = geometrias([{ peca }]); return [[g.fosco, mat], [g.luz, matLuz]].filter(([x]) => x).map(([geom, m]) => solto(geom, m, n)); };
    const solto = (geom, m, n, cores) => { const im = new THREE.InstancedMesh(geom, m, n); im.frustumCulled = false; im.count = 0; im.receiveShadow = m !== matLuz; if (cores) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); this.fora.add(im); return im; };
    this.capim = solto(tufo(), matCapim, 5600, true); this.flores = FLORES.map((_, i) => solto(flor(i), matVento, 90));
    this.ervas = {};
    for (const t of ['erva_vida', 'erva_mana', 'erva_vento', 'erva_gelida', 'cogumelo', 'erva_fogo', 'raiz_tita', 'minerio']) this.ervas[t] = cria(t, 60, t === 'minerio' ? matCenario : matVento);
  }
  _atualizarPerto(p) {
    const u = this._ultimoCapim;
    if (u && Math.hypot(p.x - u.x, p.z - u.z) < 5 && !this.colheitaMudou) return;
    this._ultimoCapim = { x: p.x, z: p.z }; this.colheitaMudou = false;
    const o = new THREE.Object3D(), cheio = this.q.capim, alcance = cheio > 4000 ? 27 : cheio > 1000 ? 21 : 13, cel = cheio > 4000 ? 0.62 : cheio > 1000 ? 0.7 : 1.1, cor = new THREE.Color(), piso = [0, 0, 0, 0], nf = FLORES.map(() => 0);
    let n = 0;
    for (let j = Math.floor((p.z - alcance) / cel); j < (p.z + alcance) / cel && n < cheio; j++) for (let i = Math.floor((p.x - alcance) / cel); i < (p.x + alcance) / cel && n < cheio; i++) {
      const s = ruido(i * 7.31 + 0.5, j * 5.17 + 0.5), s2 = ruido(i * 3.7, j * 9.1), x = i * cel + s * cel * 1.3, z = j * cel + s2 * cel * 1.3, d = Math.hypot(x - p.x, z - p.z); if (d > alcance) continue;
      const moita = ruido(x * 0.16 + 50, z * 0.16), dc = Math.hypot(x, z); if (s < 0.52 - moita * 0.7 || dc < 13 || neveEm(x, z) > 0.4 || cinzaEm(x, z) > 0.3) continue;
      const y = altura(x, z); if (y < AGUA + 0.75 || Math.hypot(x - ARENA.x, z - ARENA.z) < ARENA.raio) continue; const trilha = distEstrada(x, z); if (trilha < 2.1) continue;
      const some = Math.min(1, (alcance - d) / 5) * Math.min(1, (trilha - 1.7) / 1.4) * Math.min(1, (dc - 11.5) / 4), alto = (0.55 + s * 0.45 + moita * 0.75) * some; if (alto < 0.2) continue;
      o.position.set(x, y - 0.03, z); o.rotation.set(0, s * 50, 0); o.scale.set(0.95 + s * 0.5, alto, 0.95 + s * 0.5); o.updateMatrix();
      if (s2 > 0.8 && moita > 0.42) { const q = Math.floor(ruido(x * 0.07 + 9, z * 0.07) * 7.99) % FLORES.length; if (nf[q] < 90) { o.scale.setScalar(0.75 + s * 0.6 * some); o.updateMatrix(); this.flores[q].setMatrixAt(nf[q]++, o.matrix); } }
      corBase(cor, x, z, y); pisoDe(piso, 0, x, z, y, 1); cor.multiplyScalar(1.12 + (s2 - 0.5) * 0.4); cor.r *= 0.96 + moita * 0.22; this.capim.setMatrixAt(n, o.matrix); this.capim.setColorAt(n++, cor);
    }
    this.capim.count = n; this.capim.instanceMatrix.needsUpdate = this.capim.instanceColor.needsUpdate = true; this.flores.forEach((m, i) => { m.count = nf[i]; m.instanceMatrix.needsUpdate = true; });
    const agora = Date.now(), conta = {};
    this.colheitaPerto = COLHEITA.filter((c) => Math.abs(c.x - p.x) < 75 && Math.abs(c.z - p.z) < 75 && !((this.colhidos.get(c.id) || 0) > agora));
    for (const c of this.colheitaPerto) {
      const i = conta[c.tipo] || 0; if (i >= 60) continue; conta[c.tipo] = i + 1;
      o.position.set(c.x, c.y, c.z); o.rotation.set(0, c.id, 0); o.scale.setScalar(c.tipo === 'minerio' ? 0.9 : 1.25); o.updateMatrix();
      for (const m of this.ervas[c.tipo]) m.setMatrixAt(i, o.matrix);
    }
    for (const t in this.ervas) for (const m of this.ervas[t]) { m.count = conta[t] || 0; m.instanceMatrix.needsUpdate = true; }
  }
  colher(id, ms = 240e3) { this.colhidos.set(id, Date.now() + ms); this.colheitaMudou = true; setTimeout(() => { this.colheitaMudou = true; }, ms + 500); }

  // ---------------------------------------------------------------- casas
  pintarCasa(i, dono) {
    const g = this.casas[i].g; g.clear(); this.casas[i].dono = dono;
    g.add(criarObjeto('casa', dono ? { parede: dono.parede, telhado: dono.telhado } : { parede: '#b9ad95', telhado: '#7a7468' }));
  }
  abrirInterior(lote, casa) {
    this.fecharInterior();
    const g = (this.interior = new THREE.Group()); g.position.set(interiorX(lote), 0, 0);
    g.add(criarObjeto('sala', { parede: casa.parede }));
    for (const m of casa.moveis) { const o = criarObjeto(`movel_${m.t}`); o.position.set(m.x, m.t === 'tapete' ? 0.01 : 0, m.z); o.rotation.y = m.r; g.add(o); }
    this.cena.add(g);
  }
  fecharInterior() { this.interior?.removeFromParent(); this.interior = null; }

  // ---------------------------------------------------------------- ceu e luz
  _ceu() {
    this.uNoite = { value: 0 }; this.ceu = criarCeu(this.uNoite); this.cena.add(this.ceu);
    // Cena pequena so com ceu e chao: vira o reflexo dos metais e a luz que vem de todo lado.
    this.pmrem = new THREE.PMREMGenerator(this.renderer); this.cenaAmb = new THREE.Scene(); this.cenaAmb.add(criarCeu(this.uNoite));
    this.chaoAmb = new THREE.Mesh(new THREE.CircleGeometry(60, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#5a6a40' })); this.chaoAmb.position.y = -2; this.cenaAmb.add(this.chaoAmb); this._horaAmb = -9;
    // Neve caindo no norte; vaga-lumes na floresta a noite.
    const n = 1200, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.uNeve = { t: tempo, centro: { value: new THREE.Vector3() }, neve: { value: 0 }, noite: { value: 0 }, brasa: { value: 0 }, escala: { value: 400 } };
    this.particulas = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.uNeve,
      vertexShader: `uniform float t, neve, noite, brasa, escala; uniform vec3 centro; varying float a; varying vec3 c;
        void main(){ vec3 p = position; float vaga = max(step(position.x + position.y, 0.35) * noite * (1.0 - neve) * (1.0 - brasa), step(position.x, brasa * .8));
          vec3 cai = vec3(sin(t * 0.7 + p.z * 40.0) * 0.03 + t * 0.012, -t * (0.045 + p.x * 0.03), cos(t * 0.6 + p.x * 40.0) * 0.03);
          vec3 voa = vec3(sin(t * 0.4 + p.z * 30.0), sin(t * 0.6 + p.x * 30.0) * 0.3, cos(t * 0.35 + p.y * 30.0)) * 0.03 + vec3(.01, t * (.03 + p.z * .05), 0.) * brasa;
          vec3 caixa = mix(vec3(44.0, 5.0, 44.0), vec3(38.0, 22.0, 38.0), step(0.02, neve));
          p = fract(p + mix(voa, cai, step(0.02, neve)) - centro / caixa); vec3 w = centro + (p - vec3(0.5, step(neve, 0.02) * 0.1 + step(0.02, neve) * 0.4, 0.5)) * caixa;
          w.y += brasa * 2.; vec4 mv = viewMatrix * vec4(w, 1.0); gl_Position = projectionMatrix * mv;
          float pisca = 0.5 + 0.5 * sin(t * 2.0 + position.z * 60.0);
          a = max(step(position.y, neve) * step(0.02, neve) * 0.85, vaga * pisca); c = mix(mix(vec3(1.7, 1.5, 0.6), vec3(3.5, .9, .15), brasa), vec3(1.0), step(0.02, neve));
          gl_PointSize = a <= 0.0 ? 0.0 : escala * mix(0.09, 0.075, step(0.02, neve)) / max(1.0, -mv.z); }`,
      fragmentShader: 'varying float a; varying vec3 c; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(c, a * smoothstep(0.5, 0.2, d)); }',
    }));
    this.particulas.frustumCulled = false; this.fora.add(this.particulas);
  }
  _luzes() {
    this.amb = new THREE.HemisphereLight('#dfefff', '#6f6a4a', 1.5); this.cena.add(this.amb);
    const s = (this.sol = new THREE.DirectionalLight('#fff0d2', 2.4)); s.shadow.camera.left = s.shadow.camera.bottom = -32; s.shadow.camera.right = s.shadow.camera.top = 32;
    s.shadow.camera.near = 10; s.shadow.camera.far = 160; s.shadow.bias = -0.0004; s.shadow.normalBias = 0.045; s.shadow.radius = 2.2; this.cena.add(s, s.target);
    this.pontos = Array.from({ length: 4 }, () => { const p = new THREE.PointLight('#ffb65c', 0, 13, 1.6); this.cena.add(p); return p; });
    this.fontes = CONSTRUCOES.filter((c) => ['lampiao', 'fogueira', 'loja_ferreiro'].includes(c.peca)).map((c) => ({ id: c.id, x: c.x, z: c.z, y: altura(c.x, c.z) + (c.peca === 'fogueira' ? 1 : 2.3), c: '#ffb65c' }))
      .concat(LUGARES.map((l) => ({ x: l.portal.x, z: l.portal.z, y: altura(l.portal.x, l.portal.z) + 1.6, c: '#6fd8ff' })), [[0, 0], [9, 5], [-11, 8], [4, -13], [-6, -10], [15, 12]].map(([x, z]) => { const l = LUGARES.find((q) => q.id === 'brasa'); return { x: l.x + x * 2, z: l.z + z * 2, y: altura(l.x + x * 2, l.z + z * 2) + 1.2, c: '#ff6a24', sempre: true }; }));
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
    this.fora.visible = !dentro;
    let i = 0; while (LUZ[i + 1].h < hora) i++;
    const a = LUZ[i], b = LUZ[i + 1], t = (hora - a.h) / (b.h - a.h), alto = U.uCeuCor.value, horiz = U.uHoriz.value, solCor = U.uSolCor.value, leva = Math.min(1, dt * 0.8);
    this.neveLocal += ((dentro ? 0 : neveEm(p.x, p.z)) - this.neveLocal) * leva; this.brasaLocal = (this.brasaLocal || 0) + ((dentro ? 0 : cinzaEm(p.x, p.z)) - (this.brasaLocal || 0)) * leva;
    const neve = this.neveLocal, brasa = this.brasaLocal, noite = limitar(1 - (a.amb + (b.amb - a.amb) * t - 0.62) / 0.4, 0, 1); this.noite = this.uNoite.value = noite;
    alto.lerpColors(a.alto, b.alto, t); horiz.lerpColors(a.horizonte, b.horizonte, t); solCor.lerpColors(a.sol, b.sol, t);
    const cinza = _c.set('#cfdde8').multiplyScalar(0.16 + 0.84 * (1 - noite)); alto.lerp(cinza, neve * 0.4); horiz.lerp(cinza, neve * 0.6);
    _c.set('#5a2416').multiplyScalar(0.35 + 0.65 * (1 - noite)); alto.lerp(_c, brasa * 0.6); horiz.lerp(_c.multiplyScalar(1.7), brasa * 0.75);
    const ang = (hora - 0.25) * Math.PI * 2, lua = Math.sin(ang) < 0 ? Math.PI : 0;
    this.solM.set(Math.cos(ang + lua) * 0.85, Math.max(0.3, Math.sin(ang + lua)), 0.5).normalize();
    const luar = solCor; this.sol.color.copy(luar);
    if (dentro) {
      this.sol.intensity = 1.5; this.sol.color.set('#ffdcae'); this.amb.intensity = 1.0; this.amb.color.set('#ffe9cf'); this.amb.groundColor.set('#6b4a34'); this.cena.background = _fundo; this.ceu.visible = false; this.solM.set(0.35, 1, 0.55).normalize(); U.uSolCor.value.set('#ffdcae'); this.cena.environmentIntensity = 0.28; U.uContorno.value = 0.2;
      if (poco) { this.sol.intensity = 2.1; this.sol.color.set('#b7a2ff'); this.amb.intensity = 1.5; this.amb.color.set('#9a82d8'); this.amb.groundColor.set('#8a3a22'); this.cena.background = _poco; U.uSolCor.value.set('#ff8a4a'); U.uContorno.value = 0.75; this.solM.set(-0.3, 1, -0.45).normalize(); }
    } else {
      this.sol.intensity = (a.forca + (b.forca - a.forca) * t) * (1 - neve * 0.12 - brasa * 0.35); this.amb.intensity = (a.amb + (b.amb - a.amb) * t) * 0.62; this.amb.color.copy(alto).lerp(_b, 0.35); this.amb.groundColor.set(neve > 0.5 ? '#8fa0b4' : brasa > 0.5 ? '#7a2c14' : '#5f5a38').multiplyScalar(1 - noite * 0.6);
      this.cena.background = null; this.ceu.visible = true; this.cena.environmentIntensity = 0.5 + noite * 0.25; U.uContorno.value = 0.42 + noite * 0.25;
    }
    U.uSolV.value.copy(this.solM).transformDirection(camera.matrixWorldInverse);
    const longe = this.q.longe, manha = Math.max(0, 1 - Math.abs(hora - 0.29) * 11);
    U.uNevoa.value.set(longe * (0.5 - neve * 0.2), longe * (1 - neve * 0.1), dentro ? 0 : 0.06 + manha * 0.4 + noite * 0.12 + brasa * 0.25, dentro ? 1 : 0); U.uNuvem.value = 0.5 * (1 - noite) * (1 - brasa * 0.6);
    // Reflexo do ceu: refeito de tempos em tempos, porque custa um pouco.
    const passoAmb = this.q.imagem ? 0.012 : 0.06, chaveAmb = Math.round(hora / passoAmb) + Math.round(neve * 3) * 1000 + Math.round(brasa * 3) * 9000;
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
    const u = this.uNeve; u.centro.value.copy(camera.position); u.centro.value.y = p.y + 2; u.neve.value = neve > 0.05 ? neve : 0; u.noite.value = noite; u.brasa.value = brasa > 0.1 ? brasa : 0; u.escala.value = alturaTela;
    this._atualizarPerto(p); this.vida?.atualizar(dt, p, noite, neve, brasa, this.q.imagem);
    for (const o of this.predios) o.visible = Math.hypot(o.position.x - p.x, o.position.z - p.z) < longe;
    for (const m of this.matas) { const s = m.boundingSphere; m.visible = Math.hypot(s.center.x - p.x, s.center.z - p.z) - s.radius < (m.userData.folhas ? this.q.folhas : m.userData.miudo ? longe * 0.42 : longe); }
    U.uHeroi.value.set(p.x, p.y, p.z);
  }
}
const _c = new THREE.Color(), _b = new THREE.Color('#ffffff'), _fundo = new THREE.Color('#2a211c'), _poco = new THREE.Color('#0a0610');
export const interiorX = (lote) => 1100 + lote * 60;
export const loteDe = (x) => Math.round((x - 1100) / 60);

/** Cor de base do chao: grama, neve, areia ou cinza. Trilha, rocha e lava entram pelo pisoDe. */
export function corBase(c, x, z, y) {
  const neve = neveEm(x, z), r = ruido(x * 0.13, z * 0.13), r2 = ruido(x * 0.021 + 70, z * 0.021), d = Math.hypot(x, z);
  c.copy(C.grama).lerp(C.grama2, r).lerp(C.mata, limitar((r2 - 0.45) * 2, 0, 0.8) * (d > VILA.raio ? 1 : 0));
  c.lerp(C.cinza, cinzaEm(x, z) * 0.95);
  if (neve > 0) c.lerp(_n.copy(C.neve).lerp(C.neve2, r * 0.8), suave(0.3, 0.7, neve));
  if (Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.raio + 40) c.lerp(y < AGUA - 0.4 ? C.fundo : C.areia, 1 - suave(AGUA + 0.5, AGUA + 1.5, y));
  return c;
}
/** Quanto ha de trilha, neve, rocha e lava num ponto. */
export function pisoDe(v, k, x, z, y, ny) {
  const neve = neveEm(x, z), d = Math.hypot(x, z), r = ruido(x * 0.13, z * 0.13), da = Math.hypot(x - ARENA.x, z - ARENA.z);
  v[k] = Math.max(1 - suave(1.2, 3.4, distEstrada(x, z)), 1 - suave(8 + r * 3, 14 + r * 3, d), (1 - suave(ARENA.raio - 4, ARENA.raio + 3, da)) * 0.9);
  if (Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.raio + 40) v[k] *= suave(AGUA + 0.6, AGUA + 1.6, y);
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

/** Mapa visto de cima, usado no minimapa e no mapa grande. 1 pixel = 2 metros. */
export function desenharMapa() {
  const T = 420, cv = document.createElement('canvas'); cv.width = cv.height = T;
  const g = cv.getContext('2d'), img = g.createImageData(T, T), c = new THREE.Color();
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const x = i * 2 - 420 + 1, z = j * 2 - 420 + 1, y = altura(x, z), luz = 1 + limitar((altura(x - 2, z - 2) - y) * -0.12, -0.3, 0.3), k = (j * T + i) * 4;
    if (y < AGUA) c.set('#4f9fc4'); else { corDoChao(c, x, z, y); c.multiplyScalar(luz); }
    img.data[k] = 255 * c.r ** 0.4545; img.data[k + 1] = 255 * c.g ** 0.4545; img.data[k + 2] = 255 * c.b ** 0.4545; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  for (const n of NATUREZA) if (n.peca.startsWith('arvore')) { g.fillStyle = n.peca.includes('neve') ? '#5d8a80aa' : n.peca.includes('sombria') ? '#23503aaa' : '#3b7038aa'; g.beginPath(); g.arc(n.x / 2 + 210, n.z / 2 + 210, 0.9 * n.esc, 0, 7); g.fill(); }
  return cv;
}
