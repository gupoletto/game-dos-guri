// Materiais do jogo: textura por material sem precisar de UV (projecao em tres planos),
// relevo, metal, luz de contorno, folhas translucidas, sombra de nuvem e neblina com sol.
import * as THREE from 'three';
import { LAGO } from './dados.js';
import { arquivo } from './arquivos.js';
import { insistir } from './baixar.js';
import { ONDAS } from './ilhas.js';

export const tempo = { value: 0 };
/** Alvo da camera: o que ficar entre ela e o heroi some em pontilhado. */
export const recorte = { dir: { value: new THREE.Vector3(0, 0, -1) }, dist: { value: 0 } };
const v3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), cor = (h) => ({ value: new THREE.Color(h) });
export const U = {
  uTempo: tempo, uDir: recorte.dir, uDist: recorte.dist,
  uSolM: v3(0, 1, 0), uSolV: v3(0, 1, 0), uSolCor: cor('#fff0d2'), uHoriz: cor('#cfe6f2'), uCeuCor: cor('#4a96dc'),
  uNevoa: { value: new THREE.Vector4(60, 140, 0.35, 0) },      // perto, longe, bruma baixa, dentro de casa
  uHeroi: v3(0, -99, 0), uNuvem: { value: 0.45 }, uContorno: { value: 0.35 },
  uMapa: { value: null }, uAurora: { value: 0 },
};

// Que tipo de coisa e (o numero que o sombreador le), aspereza e metal. A cor vem do modelo.
const MAT = {
  malha: [24, 0.55, 0.3], macio: [12, 0.32, 0],   liso: [0, 0.72, 0], pele: [12, 0.55, 0], cabelo: [13, 0.5, 0], tecido: [1, 0.9, 0], couro: [2, 0.55, 0], metal: [3, 0.38, 0.45], madeira: [4, 0.75, 0], casca: [5, 0.95, 0],
  folhas: [6, 0.75, 0], rocha: [7, 0.9, 0], pelo: [8, 0.85, 0], telha: [9, 0.8, 0], reboco: [10, 0.92, 0], pedras: [11, 0.9, 0], escama: [14, 0.42, 0.15], gelo: [15, 0.12, 0.05],
  gosma: [0, 0.08, 0], olho: [0, 0.15, 0], neve: [0, 0.8, 0], osso: [0, 0.6, 0], casca_lisa: [16, 0.9, 0], casca_palma: [17, 0.95, 0], pedra_musgo: [18, 0.95, 0], gelo_azul: [19, 0.16, 0],
  bambu: [20, 0.45, 0], folhona: [21, 0.5, 0], estrato: [22, 0.95, 0], cristal: [23, 0.07, 0],
};
const DO_NOME = {
  malha: 'malha', branco: 'macio', boca: 'macio', boca2: 'macio', lingua: 'macio', grama: 'folhas', pinho2: 'folhas',
  pele: 'pele', pele2: 'pele', sombra: 'pele', cabelo: 'cabelo', roupa1: 'tecido', roupa2: 'tecido', roupa3: 'tecido', couro: 'couro', metal: 'metal', metal2: 'metal', ouro: 'metal', madeira: 'madeira', madeira2: 'madeira', olho: 'olho', preto: 'olho',
  osso: 'osso', pelo: 'pelo', pelo2: 'pelo', escuro: 'pelo', gosma: 'gosma', gelo: 'gelo', gelo2: 'gelo', pedra: 'rocha', pedra2: 'rocha', tronco: 'casca', tronco2: 'casca_lisa', tronco3: 'casca_lisa', tronco4: 'casca', casca_palma: 'casca_palma', folha: 'folhas', folha2: 'folhas', pinho: 'folhas', verde: 'folhas', neve: 'neve',
  palha: 'pelo', parede: 'reboco', telhado: 'telha', tecido: 'tecido', tecido2: 'tecido', terra: 'rocha', lente: 'olho', escama: 'escama', escama2: 'escama',
  palma: 'folhona', palma2: 'folhona', bambu: 'bambu', bambu2: 'bambu', cipo: 'folhas', musgo: 'folhas', pedra3: 'rocha', barro: 'rocha', estrato: 'estrato', glaciar: 'gelo_azul', glaciar2: 'gelo_azul', lilas: 'cristal', aqua: 'cristal',
};
/** `troca` deixa uma especie usar outra textura no mesmo nome: dragao com escama no lugar de pelo. */
export function dadosDoMaterial(nome, troca) {
  const m = MAT[troca?.[nome] || DO_NOME[nome] || (/^(folha|florada|pinho)/.test(nome) ? 'folhas' : 'liso')];
  return m;
}

export const COMUM = /* glsl */`
  uniform float uTempo, uNuvem, uContorno, uDist; uniform vec3 uDir, uSolM, uSolV, uSolCor, uHoriz, uCeuCor; uniform vec4 uNevoa;
  varying vec3 vPosM;
  float azar(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float onda(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }
  /** Rumo da face inteira, medido na tela: cada triangulo recebe uma luz so. */
  vec3 faceM(){ return normalize(cross(dFdx(vPosM), dFdy(vPosM))); }
  /** Pedacos de ladrilho: x = distancia ate a emenda, y = numero do pedaco. */
  vec2 cacos(vec2 p){ vec2 i = floor(p), f = fract(p), id = vec2(0.); float a = 9., b = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)), o = g + .15 + .7 * vec2(azar(i + g), azar(i + g + 57.)) - f; float d = dot(o, o); if (d < a) { b = a; a = d; id = i + g; } else if (d < b) b = d; } return vec2(sqrt(b) - sqrt(a), azar(id + 3.)); }
  float sombraNuvem(vec3 p){ if (uNevoa.w > .5) return 1.; vec2 q = (p.xz + uSolM.xz / max(uSolM.y, .3) * -p.y) * .014 + uTempo * vec2(.011, .006); float n = onda(q) * .65 + onda(q * 2.7) * .35; return 1. - uNuvem * smoothstep(.46, .68, n); }
  vec3 nevoar(vec3 c, float prof){ if (uNevoa.w > .5) return c;
    vec3 d = normalize(vPosM - cameraPosition); float sol = pow(max(dot(d, uSolM), 0.), 5.);
    vec3 n = mix(uHoriz, uSolCor, sol * .42); float a = smoothstep(uNevoa.x, uNevoa.y, prof); a = max(a, uNevoa.z * (1. - exp(-prof * .018)) * exp(-max(vPosM.y + 1.5, 0.) * .22));
    return mix(c, n, a); }
`;
/** opcoes: vento, recorta, chao, contorno (0..1), folha */
export function preparar(mat, { vento = false, recorta = false, chao = false, contorno = 0.5, luz = false, capim = false, limpo = false } = {}) {
  const cobre = recorta && !capim && !luz && !limpo;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uForcaContorno: { value: contorno } });
    s.vertexShader = `uniform float uTempo; uniform vec3 uHeroi; attribute vec3 aMat; varying vec3 vMat, vPosO, vPosM; varying float vAltura, vTom;
      ${chao ? 'attribute vec4 aPiso, aSoloA, aSoloB; varying vec4 vPiso, vSoloA, vSoloB;' : 'varying mat3 vGira;'} ${cobre ? 'uniform sampler2D uMapa; varying vec2 vCobre;' : ''}\n${s.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vPosO = position; vMat = aMat; vAltura = 1.; vTom = 1.;
        ${chao ? 'vPiso = aPiso; vSoloA = aSoloA; vSoloB = aSoloB;' : ''}
        #ifdef USE_INSTANCING
          float fase = instanceMatrix[3].x * .35 + instanceMatrix[3].z * .27;
          vTom = fract(sin(fase * 91.7) * 437.5); vAltura = smoothstep(-.1, .55, position.y);
          ${vento ? `float forca = min(position.y * position.y * .012, .16) + min(max(position.y, 0.), .5) * .07;
          float rajada = .6 + .4 * sin(uTempo * .5 + fase * .3);
          transformed.x += (sin(uTempo * 1.6 + fase) + sin(uTempo * 3.7 + fase * 2.1 + position.y * 2.) * .35) * forca * rajada;
          transformed.z += cos(uTempo * 1.25 + fase) * forca * .6 * rajada;
          // o mato abre para quem passa
          vec2 foge = instanceMatrix[3].xz - uHeroi.xz; float df = length(foge), abre = smoothstep(1.15, .15, df) * smoothstep(1.4, .3, abs(instanceMatrix[3].y - uHeroi.y)) * min(position.y, .5) * 1.25;
          vec3 fora = transpose(mat3(instanceMatrix)) * vec3(foge.x, 0., foge.y); transformed.xz += normalize(fora.xz + 1e-4) * abre; transformed.y -= abre * .55;` : ''}
        #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 pm = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          pm = instanceMatrix * pm;
        #endif
        vPosM = (modelMatrix * pm).xyz;
        ${cobre ? 'vCobre = max(abs(vPosM.x), abs(vPosM.z)) < 420. ? texture2D(uMapa, vPosM.xz / 840. + .5).rg : vec2(0.);' : ''}
        ${chao ? '' : `mat3 gi = mat3(modelViewMatrix);
        #ifdef USE_INSTANCING
          gi = gi * mat3(instanceMatrix);
        #endif
        vGira = mat3(normalize(gi[0]), normalize(gi[1]), normalize(gi[2]));`}`);
    let f = `uniform float uForcaContorno;
      varying vec3 vMat, vPosO; varying float vAltura, vTom; ${chao ? 'varying vec4 vPiso, vSoloA, vSoloB;' : 'varying mat3 vGira;'} ${cobre ? 'varying vec2 vCobre;' : ''}\n${COMUM}\n${s.fragmentShader}`;
    if (recorta) f = f.replace('#include <clipping_planes_fragment>', `
        { vec3 pv = (viewMatrix * vec4(vPosM, 1.)).xyz; float prof = dot(pv, uDir);
          if (prof > 0. && prof < uDist - .7) { // some o que tampa o heroi e tambem galho e folha colados na camera
            float some = max(.97 - .97 * smoothstep(.8, 1.8, length(pv - uDir * prof)), 1.01 - 1.01 * smoothstep(uDist * .4, uDist * .68, length(pv)));
            if (some > fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))))) discard; } }`);
    if (!luz) {
      f = f.replace('#include <color_fragment>', `#include <color_fragment>
        float brilhoNeve = 0.;
        ${chao ? CHAO : capim ? 'float translucido = .7, desenho = .5;' : OBJETO + (cobre ? COBRE : '')}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = ${capim ? 'normalize(vNormal)' : chao ? 'normalize((viewMatrix * vec4(nFace, 0.)).xyz)' : '(vMat.x > 11.5 && vMat.x < 12.5) || vMat.y < .2 && vMat.z < .1 ? normal : normalize((viewMatrix * vec4(nFace, 0.)).xyz)'};`)
        .replace('#include <roughnessmap_fragment>', chao ? 'float roughnessFactor = asperoChao;' : 'float roughnessFactor = clamp(vMat.y + (.5 - desenho) * .35, .06, 1.);')
        .replace('#include <metalnessmap_fragment>', chao ? 'float metalnessFactor = 0.;' : 'float metalnessFactor = vMat.z;')
        .replace('#include <lights_fragment_begin>', LUZES)
        .replace('#include <opaque_fragment>', `
        { vec3 vv = normalize(vViewPosition); float beira = pow(1. - saturate(dot(normal, vv)), 3.);
          float cimaV = saturate(dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)) * .6 + .5);
          vec3 corBeira = mix(uCeuCor, uSolCor, saturate(dot(normal, uSolV) * .5 + .5)) * (uNevoa.w > .5 ? .35 : 1.);
          outgoingLight += beira * cimaV * corBeira * uForcaContorno * uContorno * (.35 + diffuseColor.rgb);
          outgoingLight += brilhoNeve * uSolCor; }
        #include <opaque_fragment>`);
    }
    s.fragmentShader = f.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = nevoar(gl_FragColor.rgb, length(vPosM - cameraPosition));\n#include <tonemapping_fragment>').replace('#include <fog_fragment>', '');
  };
  mat.fog = false;
  mat.customProgramCacheKey = () => `${vento}${recorta}${chao}${luz}${capim}${cobre}`;
  return mat;
}
// Luz direta com sombra de nuvem, transicao mais macia e folhas que deixam a luz passar.
const LUZES = /* glsl */`
  float nuvemAqui = sombraNuvem(vPosM);
  #include <lights_fragment_begin>
  reflectedLight.directDiffuse *= mix(1., nuvemAqui, .9); reflectedLight.directSpecular *= nuvemAqui;
  { float contra = saturate(dot(normal, uSolV) * -.6 + .45) * translucido; vec3 vv = normalize(vViewPosition);
    reflectedLight.directDiffuse += diffuseColor.rgb * uSolCor * contra * nuvemAqui * (.5 + 1.2 * pow(saturate(dot(vv, -uSolV)), 3.)) * .55; }
`;
// Cor chapada: o desenho vem das faces, nao de textura. Cada face muda um tico de tom.
const OBJETO = /* glsl */`
  float translucido = 0., desenho = .5; vec3 nFace = faceM();
  { int cam = int(vMat.x + .5); vec3 nr = floor(nFace * 5. + .5); float tom = azar(nr.xy + nr.z * 7.3);
    if (cam != 12 && cam != 0) diffuseColor.rgb *= .94 + .12 * tom;
    #ifdef USE_INSTANCING
      if (cam != 15 && cam != 19 && cam != 23) { diffuseColor.rgb *= mix(.80, 1., vAltura) * (.93 + vTom * .14); diffuseColor.r *= .95 + fract(vTom * 7.3) * .12; }
    #endif
    if (cam == 24) { // cota de malha: fileiras de aneis, some de longe
      vec2 q = vec2(abs(vPosO.x) > abs(vPosO.z) ? vPosO.z : vPosO.x, vPosO.y) * 46.; float li = floor(q.y), perto = 1. - smoothstep(.25, .7, max(fwidth(q.x), fwidth(q.y))); q.x += mod(li, 2.) * .5;
      diffuseColor.rgb *= 1. - .34 * perto * step(.27, distance(fract(q), vec2(.5))) + .08 * perto; }
    if (cam == 6 || cam == 21) translucido = .45;
    if (cam == 15 || cam == 19 || cam == 23) { // gelo: a luz entra e acende na beirada
      float beiraG = pow(1. - saturate(dot(nFace, normalize(cameraPosition - vPosM))), 2.);
      translucido = .8; diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.74, .9, 1.), diffuseColor.rgb * 1.08 + .05, saturate(beiraG + tom * .5));
      totalEmissiveRadiance += diffuseColor.rgb * uHoriz * (cam == 23 ? .20 + .5 * beiraG : .08 + .2 * beiraG); }
  }`;
// O que olha para cima ganha a cor do lugar: grama no alto das pedras, neve no norte.
const COBRE = /* glsl */`
  { float camO = vMat.x; bool rocha = (camO > 6.5 && camO < 7.5) || (camO > 17.5 && camO < 18.5) || (camO > 21.5 && camO < 22.5);
    if (rocha && vCobre.y > .02) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.33, .56, .10) * (.92 + .16 * desenho), step(.80 - vCobre.y * .12, nFace.y));
    float nv = smoothstep(.45, .6, vCobre.x) * step(camO > 5.5 && camO < 6.5 ? .30 : .62, nFace.y) * (camO > 14.5 && camO < 15.5 ? .4 : 1.);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .79, .87), nv); }`;
const CHAO = /* glsl */`
  float translucido = 0., asperoChao = 1.; vec3 nFace = faceM();
  { vec2 q = vPosM.xz; float g1 = onda(q * .045), borda = (onda(q * .42) - .5) * .42 + (onda(q * 1.5 + 9.) - .5) * .12; vec3 c = vColor.rgb;
    #define CORTA(w) smoothstep(.475, .525, (w) + borda * smoothstep(0., .25, w) * smoothstep(1., .75, w))
    #define MANCHA(w, k, cor) if (w > .03) c = mix(c, cor, smoothstep(.0, .035, (w) * .82 - onda(q * .11 + k) * .9 + borda * .16));
    MANCHA(vSoloB.w, 7., c * vec3(1.10, 1.09, .92)) MANCHA(vSoloA.y, 23., c * vec3(.80, .92, .72)) MANCHA(vSoloA.x, 41., vec3(.62, .27, .075)) MANCHA(vSoloA.z, 63., c * vec3(.84, .80, .74))
    if (vSoloA.w > .03) { float m = smoothstep(.0, .04, vSoloA.w * .72 - onda(q * .16 + 80.) * .8 + borda * .14); c = mix(c, vec3(.20, .135, .052), m); asperoChao = mix(1., .62, m); }
    float pn = CORTA(vPiso.y), pt = CORTA(vPiso.x), nevada = pn;
    if (pn > .01) { c = mix(c, vColor.rgb, pn);
      MANCHA(vSoloB.z * pn, 5., c * vec3(.86, .93, 1.))
      if (vSoloB.x > .03) { float m = pn * smoothstep(.0, .04, vSoloB.x - onda(q * .09 + 12.) * .8 + borda * .2); c = mix(c, vec3(.055, .06, .075), m * step(.5, vSoloB.x)); c = mix(c, vec3(.40, .45, .52), m * step(vSoloB.x, .5)); nevada *= 1. - m; }
      if (vSoloB.y > .03) { float m = pn * smoothstep(.0, .04, vSoloB.y - onda(q * .06 + 33.) * .72 + borda * .2) * (1. - pt * .8); if (m > .01) { vec2 k = cacos(q * .16); c = mix(c, mix(vec3(.24, .52, .78), vec3(.36, .66, .86), k.y) + .16 * (1. - smoothstep(.03, .05, k.x)), m); asperoChao = mix(asperoChao, .22, m); nevada *= 1. - m; } } }
    c = mix(c, mix(mix(vec3(.56, .37, .18), vec3(.64, .44, .23), g1), vec3(.42, .55, .70), pn), pt);
    { // morro ingreme vira paredao: marrom num canto, cinza no outro
      float pr = max(1. - smoothstep(.795, .805, nFace.y), CORTA(vPiso.z) * step(nFace.y, .93)); vec3 nr = floor(nFace * 6. + .5);
      vec3 pedra = mix(vec3(.40, .20, .125), vec3(.42, .45, .50), smoothstep(.47, .53, onda(q * .011 + 5.))); pedra = mix(pedra, mix(vec3(.36, .43, .53), vec3(.25, .53, .74), smoothstep(.3, .7, vSoloB.y)), pn); pedra = mix(vec3(.085, .066, .068), pedra, smoothstep(.09, .20, dot(vColor.rgb, vec3(.3, .6, .1))));
      c = mix(c, pedra * (.86 + .28 * azar(nr.xy + nr.z * 3.7)), pr); nevada *= 1. - pr; }
    float cal = pt * (1. - smoothstep(24., 31., length(q) + borda * 6.)) * (1. - pn); if (cal > .01) { vec2 k = cacos(q * .85); c = mix(c, mix(vec3(.40, .37, .32), vec3(.56, .52, .45), k.y) * (.62 + .38 * smoothstep(.05, .10, k.x)), smoothstep(.45, .55, cal)); }
    float ar = step(vPosM.y + borda * .5, .22) * step(distance(q, vec2(LAGOX, LAGOZ)), LAGOR) * (1. - pn); c = mix(c, mix(vec3(.80, .62, .34), vec3(.36, .33, .20), smoothstep(-.9, -1.5, vPosM.y)), ar);
    diffuseColor.rgb = c * (.985 + .03 * g1) * mix(vec3(1.), vec3(.70, .755, .82), nevada);
    if (vPiso.w > .01) { float pl = CORTA(vPiso.w); vec2 k = cacos(q * .55 + vec2(uTempo * .02, 0.)); float br = 1. - smoothstep(.05, .22, k.x); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.055, .035, .035) * (.8 + .5 * k.y), pl); totalEmissiveRadiance += pl * br * vec3(3., .62, .06) * (.8 + .3 * sin(uTempo * 1.3 + k.y * 20.)); }
    if (nevada > .3) { vec2 ce = floor(q * 22.); float a = azar(ce); vec3 rn = normalize(vec3(a - .5, .9, azar(ce + 7.) - .5)); brilhoNeve = step(.93, azar(ce + 3.)) * pow(max(dot(reflect(-uSolM, rn), normalize(cameraPosition - vPosM)), 0.), 60.) * 3. * nevada * smoothstep(24., 6., distance(cameraPosition, vPosM)); }
  }`.replace('LAGOX', LAGO.x.toFixed(1)).replace('LAGOZ', LAGO.z.toFixed(1)).replace('LAGOR', (LAGO.raio + 34).toFixed(1));

const P = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: 1, ...o });
export const matFosco = preparar(P(), { contorno: 1 });
export const matLuz = preparar(new THREE.MeshBasicMaterial({ vertexColors: true }), { luz: true });
/** Obra nova: recorta como o cenario, mas sem musgo por cima. */
export const matObra = preparar(P(), { recorta: true, contorno: 0.35, limpo: true });
export const matCenario = preparar(P(), { recorta: true, contorno: 0.35 });
/** Chao das zonas: nao abre buraco na frente da camera. */
export const matSolo = preparar(P(), { contorno: 0.3 });
export const matLuzCenario = preparar(new THREE.MeshBasicMaterial({ vertexColors: true }), { recorta: true, luz: true });
export const matVento = preparar(P({ side: THREE.DoubleSide }), { vento: true, recorta: true, contorno: 0.45 });
export const matCapim = preparar(P({ side: THREE.DoubleSide }), { vento: true, recorta: true, contorno: 0.2, capim: true });
export const matChao = preparar(P(), { chao: true, contorno: 0.12 });
matLuz.color.setScalar(1.9); matLuzCenario.color.setScalar(1.7);

/** Mapa pequeno do mundo que os objetos consultam: vermelho = neve, verde = musgo. */
export function mapaDeLugar(f, lado = 210) {
  const d = new Uint8Array(lado * lado * 4); for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) { const [a, b] = f((i + 0.5) / lado * 840 - 420, (j + 0.5) / lado * 840 - 420), k = (j * lado + i) * 4; d[k] = a * 255; d[k + 1] = b * 255; d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, lado, lado); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
// raso, fundo, espuma, quanto reflete, tamanho das ondas
const TIPO_AGUA = { lago: [[0.10, 0.46, 0.44], [0.012, 0.11, 0.19], 1, 1, 1], gelo: [[0.07, 0.32, 0.42], [0.006, 0.075, 0.16], 0.35, 1.1, 0.7], brejo: [[0.16, 0.17, 0.06], [0.05, 0.065, 0.025], 0.12, 0.75, 0.35] };
export function criarAgua(geo, tipo = 'lago') {
  const [raso, fundo, espuma, brilho, onda] = TIPO_AGUA[tipo];
  return new THREE.Mesh(geo, new THREE.ShaderMaterial({
    transparent: true, uniforms: { ...U, uRaso: { value: new THREE.Vector3(...raso) }, uFundo: { value: new THREE.Vector3(...fundo) }, uJeito: { value: new THREE.Vector3(espuma, brilho, onda) } }, vertexShader: 'attribute float fundo; varying float vFundo; varying vec3 vPosM; void main(){ vFundo = fundo; vec4 p = modelMatrix * vec4(position, 1.); vPosM = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying float vFundo; uniform vec3 uRaso, uFundo, uJeito; ${COMUM}
      float mar(vec2 p){ float t = uTempo; return onda(p * .55 + t * vec2(.22, .13)) * .5 + onda(p * 1.3 - t * vec2(.17, .28)) * .3 + onda(p * 3.1 + t * vec2(.4, -.3)) * .2; }
      void main(){ vec2 q = vPosM.xz; if (max(abs(q.x), abs(q.y)) > 372.) discard; float e = .12, h = mar(q), kz = 1.1 / e * .22 * uJeito.z; vec3 n = normalize(vec3((h - mar(q + vec2(e, 0.))) * kz, 1., (h - mar(q + vec2(0., e))) * kz));
        vec3 v = normalize(cameraPosition - vPosM), r = reflect(-v, n); float fr = .04 + .96 * pow(1. - max(dot(n, v), 0.), 5.);
        vec3 ceu = mix(uHoriz, uCeuCor, pow(clamp(r.y * 1.4, 0., 1.), .7)); float f = clamp(vFundo, 0., 5.);
        float luz = clamp(dot(uSolCor, vec3(.33)) * (.35 + .65 * max(uSolM.y, 0.)), .08, 1.4) * sombraNuvem(vPosM);
        vec3 c = mix(uRaso, uFundo, smoothstep(.1, 3.2, f)) * luz; c = mix(c, ceu, min(1., fr * uJeito.y));
        float sp = pow(max(dot(r, uSolM), 0.), 420.) * 7. + pow(max(dot(r, uSolM), 0.), 40.) * .18; c += uSolCor * sp * sombraNuvem(vPosM);
        float linha = smoothstep(.50, .0, f + (onda(q * 2.2 + uTempo * .3) - .5) * .45 + sin(uTempo * 1.1 - f * 9.) * .06) * uJeito.x; linha = min(linha, 1.); c = mix(c, vec3(.93, .97, 1.) * luz, linha * .75);
        float a = clamp(mix(.38, .93, smoothstep(0., 1.8, f)) + fr * .5 + linha * .5, 0., 1.) * smoothstep(-.02, .05, f);
        gl_FragColor = vec4(nevoar(c, length(vPosM - cameraPosition)), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
}
/** Mar aberto: grade que anda com o heroi, com as mesmas ondas que balancam o barco (ONDAS, em ilhas.js). `cores`: [raso, fundo] que cenaMar.js vai mudando conforme a regiao. */
export function criarMar(geo) {
  const f = (v) => v.toFixed(4), subidas = ONDAS.map(([a, b, w, h]) => `sin(p.x * ${f(a)} + p.y * ${f(b)} + uTempo * ${f(w)}) * ${f(h)}`).join(' + ');
  const u = { ...U, uRaso: { value: new THREE.Vector3() }, uFundo: { value: new THREE.Vector3() }, uGelo: { value: 0 }, uRastro: { value: Array.from({ length: 14 }, () => new THREE.Vector4(0, 0, 0, 0)) } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    transparent: true, uniforms: u,
    vertexShader: `attribute float fundo; uniform float uTempo; varying float vFundo, vOnda; varying vec3 vPosM; float ondaMar(vec2 p){ return ${subidas}; }
      void main(){ vFundo = fundo; vec4 p = modelMatrix * vec4(position, 1.); float m = max(abs(p.x), abs(p.z)); vOnda = ondaMar(p.xz) * smoothstep(.4, 6., fundo) * (.12 + .88 * smoothstep(384., 462., m)); p.y += vOnda; vPosM = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `varying float vFundo, vOnda; uniform vec3 uRaso, uFundo; uniform float uGelo; uniform vec4 uRastro[14]; ${COMUM}
      void main(){ vec2 q = vPosM.xz; if (max(abs(q.x), abs(q.y)) < 372.) discard; float f = clamp(vFundo, 0., 9.), prof = length(vPosM - cameraPosition);
        vec3 nf = faceM(); if (nf.y < 0.) nf = -nf; vec2 desl = uTempo * vec2(.35, .22); float e = .5, h = onda(q * .42 + desl) + onda(q * .95 - desl * 1.4) * .5, hx = onda((q + vec2(e, 0.)) * .42 + desl) + onda((q + vec2(e, 0.)) * .95 - desl * 1.4) * .5, hz = onda((q + vec2(0., e)) * .42 + desl) + onda((q + vec2(0., e)) * .95 - desl * 1.4) * .5;
        float perto = 1. - smoothstep(40., 170., prof); vec3 n = normalize(vec3(nf.xz / nf.y * 2.6 + vec2(h - hx, h - hz) * .55 * perto, 1.).xzy);
        vec3 v = normalize(cameraPosition - vPosM), r = reflect(-v, n); float fr = .03 + .97 * pow(1. - max(dot(n, v), 0.), 5.), sn = sombraNuvem(vPosM);
        vec3 ceu = mix(uHoriz, uCeuCor, pow(clamp(r.y * 1.4, 0., 1.), .7)); float luz = clamp(dot(uSolCor, vec3(.33)) * (.35 + .65 * max(uSolM.y, 0.)), .08, 1.4) * sn;
        float faixa = floor(clamp(f / 6.5 + (onda(q * .06) - .5) * .28, 0., 1.) * 5. + .5) / 5.; vec3 c = mix(uRaso, uFundo, faixa) * luz * (1. + clamp(dot(nf.xz / nf.y, uSolM.xz) * 2.6, -.35, .45)); c += uRaso * luz * smoothstep(.05, .42, vOnda) * .35;
        c = mix(c, ceu, min(1., fr * .85)); c += uSolCor * (pow(max(dot(r, uSolM), 0.), 260.) * 5. + pow(max(dot(r, uSolM), 0.), 24.) * .12) * sn;
        // espuma: na beira, na crista das ondas e no rastro dos barcos
        float linha = smoothstep(.62, .0, f + (onda(q * 1.7 + uTempo * .3) - .5) * .5 + sin(uTempo * 1.1 - f * 7.) * .10), crista = smoothstep(.24, .34, vOnda + (onda(q * .55 + uTempo * .12) - .66) * .55) * step(.60, onda(q * 1.7 - uTempo * .2) * .7 + onda(q * 3.9 + uTempo * .3) * .3) * perto;
        float ras = 0.; for (int i = 0; i < 14; i++) { vec4 k = uRastro[i]; if (k.w <= 0.) continue; float d = distance(q, k.xy) / k.z; ras = max(ras, k.w * smoothstep(1., .35, d) * step(.40 + .3 * d, onda(q * 1.9 + uTempo * .5) + k.w * .28)); }
        float esp = max(max(linha * .85, crista * .8), ras * .85); vec3 branca = vec3(.93, .98, 1.) * clamp(luz * 1.5, .12, 1.2); c = mix(c, branca, clamp(esp, 0., 1.));
        if (uGelo > .02) { vec2 k = cacos(q * .11); float placa = step(1. - uGelo * .34, k.y) * step(.09, k.x) * step(1.2, f); c = mix(c, vec3(.74, .87, .95) * luz, placa * .92); esp = max(esp, placa); }
        float a = clamp(mix(.42, .97, smoothstep(0., 2.6, f)) + fr * .5 + esp * .5, 0., 1.) * smoothstep(-.02, .05, vFundo);
        gl_FragColor = vec4(nevoar(c, prof), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 1; m.userData.u = u; return m;
}
export function criarCeu(noite) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { ...U, noite },
    vertexShader: 'varying vec3 v; varying vec3 vPosM; void main(){ v = position; vPosM = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 v; uniform float noite; ${COMUM}
      uniform float uAurora; float fbm(vec2 p){ float r = 0., a = .5; for (int i = 0; i < 5; i++) { r += a * onda(p); p = mat2(.8, .6, -.6, .8) * p * 2.05; a *= .5; } return r; }
      void main(){ vec3 d = normalize(v); float t = pow(clamp(d.y * 1.5, 0., 1.), .62), s = dot(d, uSolM); vec3 c = mix(uHoriz, uCeuCor, t);
        c += uSolCor * (pow(max(s, 0.), 8.) * .14 + pow(max(s, 0.), 90.) * .45) * (1. - noite * .7);
        c += mix(vec3(7., 5.6, 3.8) * uSolCor, vec3(1.7, 1.8, 2.), noite) * smoothstep(mix(.99925, .9988, noite), mix(.9996, .9991, noite), s);
        vec3 g3 = d * 95., q = floor(g3), r3 = fract(g3) - .5; float e = azar(q.xy + q.z * 17.3); c += step(.991, e) * smoothstep(.34, .06, length(r3)) * 1.6 * noite * smoothstep(.02, .3, d.y) * (.6 + .9 * sin(uTempo * 2. + e * 900.) * .5 + .5);
        float nuvem = 0.;
        if (d.y > .015) { vec2 p = d.xz / (d.y + .20) * vec2(.62, 1.35) + uTempo * vec2(.005, .002); float n = fbm(p), n2 = fbm(p + uSolM.xz * .16); float cob = smoothstep(.55, .84, n) * .8;
          vec3 cl = mix(vec3(.80, .90, 1.02), vec3(1.10, 1.10, 1.08), clamp((n - n2) * 5. + .72, 0., 1.)) * mix(vec3(1.), uSolCor * 1.1, .55); cl = mix(cl, uCeuCor * 1.3 + .03, noite * .85); cl += uSolCor * pow(max(s, 0.), 12.) * .4 * (1. - cob) * (1. - noite);
          c = mix(c, cl, cob * .88 * smoothstep(.015, .2, d.y)); nuvem = cob; }
        if (uAurora > .02 && d.y > .04) { // aurora: cortinas de luz que ondulam no ceu do norte
          vec2 a = d.xz / (d.y + .22); vec3 luzes = vec3(0.); for (int i = 0; i < 3; i++) { float k = float(i), x = a.x * .9 + k * 2.3 + onda(a * .55 + uTempo * .018 + k) * 2.4, y = a.y + 1.1 - k * 1.25 + (onda(vec2(x * .9, uTempo * .05 + k * 7.)) - .5) * 1.9;
            float cortina = exp(-max(y, 0.) * 1.5) * smoothstep(-.10, .05, y) * (.45 + .55 * onda(vec2(x * 9., uTempo * .22 + k * 3.))); luzes += cortina * mix(vec3(.10, 1., .50), vec3(.50, .28, 1.), clamp(y * .8 + k * .18, 0., 1.)); }
          c += luzes * uAurora * (1.25 - nuvem * .8) * smoothstep(.04, .22, d.y); }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = -10;
  return m;
}
