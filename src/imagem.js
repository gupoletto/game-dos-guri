// Acabamento da imagem: oclusao de ambiente, brilho nas luzes, raios de sol, tom e vinheta.
// No nivel leve nada disso roda: a cena vai direto para a tela.
import * as THREE from 'three';

const VERT = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const passe = (uniforms, frag, extra) => new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: `varying vec2 u;\n${frag}`, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
const T = (v = null) => ({ value: v });

const CURVA = 'vec3 b = c * .62, a = b * (2.51 * b + .03) / (b * (2.43 * b + .59) + .14); return mix(a, 1. - exp(-c * 1.12), .4);';
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) { vec3 c = color * toneMappingExposure; ${CURVA} }`);
/** No nivel leve quem aplica a curva de tom e o proprio material; nos outros, o ultimo passe. */
export function ajustarTom(renderer, nivel) { renderer.toneMapping = nivel ? THREE.NoToneMapping : THREE.CustomToneMapping; }

export class Imagem {
  constructor(renderer) {
    this.r = renderer; this.nivel = 1; this.tri = new THREE.Mesh(new THREE.BufferGeometry()); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.tri.frustumCulled = false;
    this.tri.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.tri.geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    this.efeito = { dor: T(0), fogo: T(0), gelo: T(0), foco: T(0), neve: T(0), noite: T(0) };
    this.desce = passe({ t: T(), px: T(new THREE.Vector2()), corte: T(0) }, `uniform sampler2D t; uniform vec2 px; uniform float corte;
      vec3 s(vec2 o){ vec3 c = min(texture2D(t, u + o * px).rgb, vec3(24.)); if (corte > 0.) { float m = max(c.r, max(c.g, c.b)); c *= smoothstep(corte, corte + .9, m) * (1. / (1. + m * .06)); } return c; }
      void main(){ vec3 c = s(vec2(0.)) * .25; c += (s(vec2(-1., -1.)) + s(vec2(1., -1.)) + s(vec2(-1., 1.)) + s(vec2(1., 1.))) * .125; c += (s(vec2(-2., 0.)) + s(vec2(2., 0.)) + s(vec2(0., 2.)) + s(vec2(0., -2.))) * .0625; gl_FragColor = vec4(c, 1.); }`);
    this.sobe = passe({ t: T(), px: T(new THREE.Vector2()), f: T(1) }, `uniform sampler2D t; uniform vec2 px; uniform float f;
      void main(){ vec3 c = texture2D(t, u).rgb * 4.; c += (texture2D(t, u + px * vec2(1., 0.)).rgb + texture2D(t, u - px * vec2(1., 0.)).rgb + texture2D(t, u + px * vec2(0., 1.)).rgb + texture2D(t, u - px * vec2(0., 1.)).rgb) * 2.;
      c += texture2D(t, u + px).rgb + texture2D(t, u - px).rgb + texture2D(t, u + px * vec2(1., -1.)).rgb + texture2D(t, u + px * vec2(-1., 1.)).rgb; gl_FragColor = vec4(c / 16. * f, 1.); }`, { blending: THREE.AdditiveBlending, transparent: true });
    this.ao = passe({ z: T(), proj: T(new THREE.Matrix4()), inv: T(new THREE.Matrix4()), px: T(new THREE.Vector2()) }, `uniform sampler2D z; uniform mat4 proj, inv; uniform vec2 px;
      vec3 pos(vec2 q){ vec4 p = inv * vec4(vec3(q, texture2D(z, q).r) * 2. - 1., 1.); return p.xyz / p.w; }
      void main(){ vec2 c = (floor(u / px) + .5) * px; float d = texture2D(z, c).r; if (d >= .99999) { gl_FragColor = vec4(1.); return; } vec3 p = pos(c);
        vec3 a = pos(c + vec2(px.x, 0.)) - p, a2 = p - pos(c - vec2(px.x, 0.)), b = pos(c + vec2(0., px.y)) - p, b2 = p - pos(c - vec2(0., px.y)); a = abs(a.z) < abs(a2.z) ? a : a2; b = abs(b.z) < abs(b2.z) ? b : b2; vec3 n = normalize(cross(a, b));
        float raio = .75, giro = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.283, o = 0.; vec2 esc = vec2(proj[0][0], proj[1][1]) * raio / max(-p.z, .5) * .5; esc = min(esc, vec2(.16));
        for (int i = 0; i < 12; i++) { float f = (float(i) + .5) / 12., t = giro + float(i) * 2.399963; vec3 q = pos((floor((c + vec2(cos(t), sin(t)) * esc * f) / px) + .5) * px) - p; float l2 = dot(q, q); o += max(dot(q, n) - .012 * -p.z * .12 - .02, 0.) / (l2 + .012) * max(1. - l2 / (raio * raio), 0.); }
        float r = clamp(1. - o * .30 / 1.3, 0., 1.); gl_FragColor = vec4(vec3(mix(r, 1., smoothstep(45., 80., -p.z))), 1.); }`);
    this.borraAO = passe({ t: T(), px: T(new THREE.Vector2()) }, 'uniform sampler2D t; uniform vec2 px; void main(){ float c = 0.; for (int i = -2; i < 2; i++) for (int j = -2; j < 2; j++) c += texture2D(t, u + (vec2(i, j) + .5) * px).r; gl_FragColor = vec4(vec3(c / 16.), 1.); }');
    this.raios = passe({ t: T(), z: T(), sol: T(new THREE.Vector2()), f: T(0) }, `uniform sampler2D t, z; uniform vec2 sol; uniform float f;
      void main(){ vec2 d = (sol - u) / 22.; vec2 q = u + d * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00583)))); vec3 c = vec3(0.); float p = 1.; for (int i = 0; i < 22; i++) { q += d; float ceu = step(.99999, texture2D(z, clamp(q, 0., 1.)).r); c += min(texture2D(t, q).rgb, vec3(3.)) * ceu * p; p *= .94; } gl_FragColor = vec4(c / 22. * f * smoothstep(1.1, .1, distance(sol, u)), 1.); }`);
    this.fim = passe({ t: T(), brilho: T(), ao: T(), raios: T(), usaAO: T(0), usaR: T(0), fb: T(0.55), exposicao: T(1.08), tempo: T(0), ...this.efeito }, `uniform sampler2D t, brilho, ao, raios; uniform float usaAO, usaR, fb, exposicao, tempo, dor, fogo, gelo, foco, neve, noite;
      vec3 tom(vec3 c){ c *= exposicao; ${CURVA} }
      void main(){ vec2 m = u - .5; float r = dot(m, m); vec3 c;
        if (dor + foco > .001) { vec2 d = m * r * (dor * .02 + foco * .014); c = vec3(texture2D(t, u + d).r, texture2D(t, u).g, texture2D(t, u - d).b); } else c = texture2D(t, u).rgb;
        if (usaAO > .5) c *= mix(vec3(texture2D(ao, u).r), vec3(1.), .12); c += texture2D(brilho, u).rgb * fb; if (usaR > .5) c += texture2D(raios, u).rgb;
        c = clamp(tom(c), 0., 1.); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.08 - noite * .06); c = mix(c * mix(vec3(.90, .97, 1.10), vec3(1.05, 1.01, .95), smoothstep(.05, .75, l)), c, .75); c = mix(c, c * c * (3. - 2. * c), .10); c = mix(c, c * vec3(.95, 1., 1.06), neve * .6);
        c *= 1. - r * .16; c = mix(c, vec3(.55, .02, .02), clamp(dor * smoothstep(.08, .55, r) * 1.15, 0., .85)); c = mix(c, vec3(1., .42, .08), clamp(fogo * smoothstep(.10, .6, r + .04 * sin(tempo * 9. + u.x * 30.)), 0., .6)); c = mix(c, vec3(.72, .9, 1.), clamp(gelo * smoothstep(.10, .5, r), 0., .65));
        c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.; gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`, { toneMapped: false });
  }
  definir(nivel) { this.nivel = nivel; this.tamanho(); }
  tamanho() {
    for (const a of this.alvos || []) { a.depthTexture?.dispose(); a.dispose(); } this.alvos = [];
    if (!this.nivel) return;
    const s = this.r.getDrawingBufferSize(new THREE.Vector2()), novo = (w, h, o) => { const a = new THREE.WebGLRenderTarget(Math.max(2, Math.floor(w)), Math.max(2, Math.floor(h)), { type: THREE.HalfFloatType, depthBuffer: false, ...o }); this.alvos.push(a); return a; };
    this.cena = novo(s.x, s.y, { samples: 4, depthBuffer: true, depthTexture: new THREE.DepthTexture(s.x, s.y, THREE.UnsignedIntType) });
    this.b = []; for (let i = 0, w = s.x / 2, h = s.y / 2; i < 5 && h > 8; i++, w /= 2, h /= 2) this.b.push(novo(w, h));
    if (this.nivel > 1) { this.a1 = novo(s.x / 2, s.y / 2, { type: THREE.UnsignedByteType }); this.a2 = novo(s.x / 2, s.y / 2, { type: THREE.UnsignedByteType }); this.rs = novo(s.x / 4, s.y / 4); }
  }
  _faz(mat, alvo, limpa = true) { this.tri.material = mat; this.r.setRenderTarget(alvo); const a = this.r.autoClear; this.r.autoClear = limpa; this.r.render(this.tri, this.cam); this.r.autoClear = a; }
  desenhar(cena, camera, mundo) {
    const { r, fim } = this;
    if (!this.nivel) { r.setRenderTarget(null); r.render(cena, camera); return; }
    r.setRenderTarget(this.cena); r.render(cena, camera);
    const sombraAuto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    if (this.nivel > 1) {
      const a = this.ao.uniforms; a.z.value = this.cena.depthTexture; a.proj.value = camera.projectionMatrix; a.inv.value = camera.projectionMatrixInverse; a.px.value.set(1 / this.cena.width, 1 / this.cena.height); this._faz(this.ao, this.a1);
      this.borraAO.uniforms.t.value = this.a1.texture; this.borraAO.uniforms.px.value.set(1 / this.a1.width, 1 / this.a1.height); this._faz(this.borraAO, this.a2); fim.uniforms.ao.value = this.a2.texture;
      const p = _p.copy(mundo.solM).multiplyScalar(100).add(camera.position).project(camera), dentro = p.z < 1 && Math.abs(p.x) < 1.6 && Math.abs(p.y) < 1.6 && !mundo.dentro;
      fim.uniforms.usaR.value = dentro ? 1 : 0;
      if (dentro) { const u = this.raios.uniforms; u.t.value = this.cena.texture; u.z.value = this.cena.depthTexture; u.sol.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5); u.f.value = 0.42 * (1 - mundo.noite * 0.8) * (1 - Math.max(0, Math.max(Math.abs(p.x), Math.abs(p.y)) - 1) / 0.6); this._faz(this.raios, this.rs); fim.uniforms.raios.value = this.rs.texture; }
    }
    fim.uniforms.usaAO.value = this.nivel > 1 ? 1 : 0;
    let fonte = this.cena; this.desce.uniforms.corte.value = 1.05;
    for (const b of this.b) { this.desce.uniforms.t.value = fonte.texture; this.desce.uniforms.px.value.set(1 / fonte.width, 1 / fonte.height); this._faz(this.desce, b); fonte = b; this.desce.uniforms.corte.value = 0; }
    for (let i = this.b.length - 1; i > 0; i--) { const u = this.sobe.uniforms; u.t.value = this.b[i].texture; u.px.value.set(1 / this.b[i].width, 1 / this.b[i].height); u.f.value = 0.85; this._faz(this.sobe, this.b[i - 1], false); }
    fim.uniforms.t.value = this.cena.texture; fim.uniforms.brilho.value = this.b[0].texture; fim.uniforms.tempo.value = performance.now() / 1000; fim.uniforms.neve.value = mundo.neveLocal; fim.uniforms.noite.value = mundo.noite;
    this._faz(fim, null); r.shadowMap.autoUpdate = sombraAuto;
  }
}
const _p = new THREE.Vector3();
