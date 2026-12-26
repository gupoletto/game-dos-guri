// Materiais do jogo: textura por material sem precisar de UV (projecao em tres planos),
// relevo, metal, luz de contorno, folhas translucidas, sombra de nuvem e neblina com sol.
import * as THREE from 'three';
import { LAGO } from './dados.js';
import { arquivo } from './arquivos.js';
import { insistir } from './baixar.js';

export const tempo = { value: 0 };
/** Alvo da camera: o que ficar entre ela e o heroi some em pontilhado. */
export const recorte = { dir: { value: new THREE.Vector3(0, 0, -1) }, dist: { value: 0 } };
const v3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), cor = (h) => ({ value: new THREE.Color(h) });
export const U = {
  uTempo: tempo, uDir: recorte.dir, uDist: recorte.dist,
  uSolM: v3(0, 1, 0), uSolV: v3(0, 1, 0), uSolCor: cor('#fff0d2'), uHoriz: cor('#cfe6f2'), uCeuCor: cor('#4a96dc'),
  uNevoa: { value: new THREE.Vector4(60, 140, 0.35, 0) },      // perto, longe, bruma baixa, dentro de casa
  uHeroi: v3(0, -99, 0), uNuvem: { value: 0.45 }, uContorno: { value: 0.35 },
  uMapa: { value: null }, uObjetos: { value: null }, uChao: { value: null }, uChaoN: { value: null }, uAurora: { value: 0 },
};

const CAM = 24, SOLO = 16; // quantos quadros ha em objetos.webp e em chao.webp
// Camada da textura, quantas vezes ela se repete por metro, forca do desenho, forca do relevo, aspereza, metal.
const MAT = {
  liso: [0, 1.5, 0.5, 0.3, 0.72, 0], pele: [12, 4, 0.7, 0.35, 0.55, 0], cabelo: [13, 3.2, 1, 1.1, 0.5, 0], tecido: [1, 2.6, 0.9, 0.8, 0.9, 0], couro: [2, 1.8, 0.75, 1, 0.55, 0],
  metal: [3, 1.6, 0.9, 0.35, 0.3, 0.9], madeira: [4, 1.0, 0.75, 1, 0.75, 0], casca: [5, 0.75, 0.85, 1.4, 0.95, 0], folhas: [6, 0.62, 1, 1.5, 0.75, 0], rocha: [7, 0.45, 0.8, 1.2, 0.9, 0],
  pelo: [8, 1.6, 1, 1.4, 0.85, 0], telha: [9, 0.42, 0.9, 1.6, 0.8, 0], reboco: [10, 0.4, 0.75, 0.9, 0.92, 0], pedras: [11, 0.5, 0.95, 1.5, 0.9, 0], escama: [14, 1.5, 1, 1.4, 0.42, 0.15], gelo: [15, 0.8, 0.8, 0.8, 0.12, 0.05],
  gosma: [0, 1, 0.3, 0.4, 0.08, 0], olho: [0, 1, 0, 0, 0.15, 0], neve: [0, 1.2, 0.5, 0.6, 0.8, 0], osso: [0, 3, 0.8, 0.8, 0.6, 0],
  casca_lisa: [16, 0.8, 0.8, 1, 0.9, 0], casca_palma: [17, 0.9, 0.9, 1.4, 0.95, 0], pedra_musgo: [18, 0.4, 0.9, 1, 0.95, 0], gelo_azul: [19, 0.17, 0.8, 0.9, 0.16, 0], bambu: [20, 1.6, 0.6, 0.6, 0.45, 0], folhona: [21, 1.3, 0.35, 0.4, 0.5, 0], estrato: [22, 0.28, 0.9, 1.3, 0.95, 0], cristal: [23, 0.7, 0.6, 0.5, 0.07, 0],
};
const DO_NOME = {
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
export const uTabela = { value: null };
{ // tabela [camada] -> escala, desenho, relevo
  const t = new Float32Array(CAM * 4);
  for (const [c, e, d, r] of Object.values(MAT).reverse()) t.set([e, d, r, 0], c * 4);
  uTabela.value = Array.from({ length: CAM }, (_, i) => new THREE.Vector4(...t.slice(i * 4, i * 4 + 4)));
}

async function emCamadas(url, quadros, lado, espacoCor, anis = 4) {
  const img = await insistir(() => new THREE.ImageLoader().loadAsync(url)), cv = document.createElement('canvas');
  cv.width = cv.height = lado;
  const g = cv.getContext('2d', { willReadFrequently: true }), dados = new Uint8Array(lado * lado * 4 * quadros);
  for (let i = 0; i < quadros; i++) { const q = img.width / 4; g.drawImage(img, (i % 4) * q, Math.floor(i / 4) * q, q, q, 0, 0, lado, lado); dados.set(g.getImageData(0, 0, lado, lado).data, i * lado * lado * 4); }
  const t = new THREE.DataArrayTexture(dados, lado, lado, quadros);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = anis; t.colorSpace = espacoCor || THREE.NoColorSpace; t.needsUpdate = true;
  return t;
}
export async function carregarTexturas(lado = 512) {
  const g = lado >= 512; // no computador o chao vem com o dobro de detalhe
  [U.uObjetos.value, U.uChao.value, U.uChaoN.value] = await Promise.all([emCamadas(arquivo('texturas/objetos.webp'), CAM, lado), emCamadas(arquivo(`texturas/chao${g ? '_g' : ''}.webp`), SOLO, g ? 1024 : lado, null, g ? 8 : 4), emCamadas(arquivo(`texturas/chao_${g ? 'g' : ''}n.webp`), SOLO, g ? 1024 : lado, null, g ? 8 : 4)]);
}

const COMUM = /* glsl */`
  uniform float uTempo, uNuvem, uContorno, uDist; uniform vec3 uDir, uSolM, uSolV, uSolCor, uHoriz, uCeuCor; uniform vec4 uNevoa;
  varying vec3 vPosM;
  float azar(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float onda(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }
  float sombraNuvem(vec3 p){ if (uNevoa.w > .5) return 1.; vec2 q = (p.xz + uSolM.xz / max(uSolM.y, .3) * -p.y) * .014 + uTempo * vec2(.011, .006); float n = onda(q) * .65 + onda(q * 2.7) * .35; return 1. - uNuvem * smoothstep(.46, .68, n); }
  vec3 nevoar(vec3 c, float prof){ if (uNevoa.w > .5) return c;
    vec3 d = normalize(vPosM - cameraPosition); float sol = pow(max(dot(d, uSolM), 0.), 5.);
    vec3 n = mix(uHoriz, uSolCor, sol * .42); float a = smoothstep(uNevoa.x, uNevoa.y, prof); a = max(a, uNevoa.z * (1. - exp(-prof * .018)) * exp(-max(vPosM.y + 1.5, 0.) * .22));
    return mix(c, n, a); }
`;
/** opcoes: vento, recorta, chao, contorno (0..1), folha */
export function preparar(mat, { vento = false, recorta = false, chao = false, contorno = 0.5, luz = false, cartao = false, capim = false } = {}) {
  const cobre = recorta && !cartao && !capim && !luz;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uTabela, uForcaContorno: { value: contorno } });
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
          ${cartao ? 'transformed += normal * sin(uTempo * 3.1 + position.x * 5. + position.z * 4. + fase) * .035 * rajada;' : `// o mato abre para quem passa
          vec2 foge = instanceMatrix[3].xz - uHeroi.xz; float df = length(foge), abre = smoothstep(1.15, .15, df) * smoothstep(1.4, .3, abs(instanceMatrix[3].y - uHeroi.y)) * min(position.y, .5) * 1.25;
          vec3 fora = transpose(mat3(instanceMatrix)) * vec3(foge.x, 0., foge.y); transformed.xz += normalize(fora.xz + 1e-4) * abre; transformed.y -= abre * .55;`}` : ''}
        #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 pm = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          pm = instanceMatrix * pm;
        #endif
        vPosM = (modelMatrix * pm).xyz;
        ${cobre ? 'vCobre = abs(vPosM.x) < 420. ? texture2D(uMapa, vPosM.xz / 840. + .5).rg : vec2(0.);' : ''}
        ${chao ? '' : `mat3 gi = mat3(modelViewMatrix);
        #ifdef USE_INSTANCING
          gi = gi * mat3(instanceMatrix);
        #endif
        vGira = mat3(normalize(gi[0]), normalize(gi[1]), normalize(gi[2]));`}`);
    let f = `precision highp sampler2DArray; uniform sampler2DArray uObjetos, uChao, uChaoN; uniform vec4 uTabela[${CAM}]; uniform float uForcaContorno;
      varying vec3 vMat, vPosO; varying float vAltura, vTom; ${chao ? 'varying vec4 vPiso, vSoloA, vSoloB;' : 'varying mat3 vGira;'} ${cobre ? 'varying vec2 vCobre;' : ''}\n${COMUM}\n${s.fragmentShader}`;
    if (recorta) f = f.replace('#include <clipping_planes_fragment>', `
        { vec3 pv = (viewMatrix * vec4(vPosM, 1.)).xyz; float prof = dot(pv, uDir);
          if (prof > 0. && prof < uDist - .7) { // some o que tampa o heroi e tambem galho e folha colados na camera
            float some = max(.97 - .97 * smoothstep(.8, 1.8, length(pv - uDir * prof)), 1.01 - 1.01 * smoothstep(uDist * .4, uDist * .68, length(pv)));
            if (some > fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))))) discard; } }`);
    if (!luz) {
      f = f.replace('#include <color_fragment>', `#include <color_fragment>
        vec3 relevoV = vec3(0.); float brilhoNeve = 0.;
        ${chao ? CHAO : capim ? 'float translucido = .7, desenho = .5;' : cartao ? 'float translucido = 1., desenho = .5; diffuseColor.rgb *= (.86 + vTom * .28); diffuseColor.r *= .92 + fract(vTom * 7.3) * .2;' : OBJETO + (cobre ? COBRE : '')}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = ${cartao || capim ? 'normalize(vNormal)' : 'normalize(normal + relevoV)'};`)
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
  mat.customProgramCacheKey = () => `${vento}${recorta}${chao}${luz}${cartao}${capim}${cobre}`;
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
const OBJETO = /* glsl */`
  float translucido = 0., desenho = .5;
  { int cam = int(vMat.x + .5); vec4 tb = uTabela[cam]; vec3 nO = normalize(transpose(vGira) * normalize(vNormal));
    vec3 bl = pow(abs(nO), vec3(5.)); bl /= bl.x + bl.y + bl.z; vec3 p = vPosO * tb.x; float c = float(cam); vec3 a = vec3(.5), b = a, d = a;
    if (bl.x > .02) a = texture(uObjetos, vec3(vec2(p.z, -p.y), c)).rgb;
    if (bl.y > .02) b = texture(uObjetos, vec3(p.xz, c)).rgb;
    if (bl.z > .02) d = texture(uObjetos, vec3(vec2(p.x, -p.y), c)).rgb;
    desenho = a.r * bl.x + b.r * bl.y + d.r * bl.z;
    diffuseColor.rgb *= mix(1., desenho * 2., tb.y);
    vec3 dn = vec3(0., a.b - .5, a.g - .5) * bl.x + vec3(b.g - .5, 0., .5 - b.b) * bl.y + vec3(d.g - .5, d.b - .5, 0.) * bl.z;
    relevoV = vGira * dn * 2. * tb.z;
    #ifdef USE_INSTANCING
      if (cam < 15 || (cam > 15 && cam < 19) || cam == 20 || cam == 21 || cam == 22) { diffuseColor.rgb *= mix(.62, 1., vAltura) * (.86 + vTom * .28); diffuseColor.r *= .92 + fract(vTom * 7.3) * .2; }
    #endif
    if (cam == 6 || cam == 21) translucido = 1.;
    if (cam == 15 || cam == 19 || cam == 23) { // gelo: a luz entra, fica azul no miolo e acende na beirada
      float beiraG = pow(1. - saturate(dot(normalize(vNormal + relevoV * .4), normalize(vViewPosition))), 2.);
      translucido = .8; diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.62, .86, 1.), diffuseColor.rgb * 1.08 + .05, saturate(beiraG + (desenho - .5) * .8));
      totalEmissiveRadiance += diffuseColor.rgb * uHoriz * (cam == 23 ? .22 + .55 * beiraG : .08 + .22 * beiraG); }
  }`;
// Neve por cima de tudo no norte e musgo nas matas umidas: nenhuma pedra ou tronco fica igual em dois lugares.
const COBRE = /* glsl */`
  { float cimaM = (vec4(normalize(vNormal), 0.) * viewMatrix).y, camO = vMat.x, risco = onda(vPosM.xz * 2.3 + vPosM.y * 1.7) - .5;
    float mg = vCobre.y * smoothstep(.15, .8, cimaM + risco * .9 + (desenho - .5) * .5) * ((camO > 4.5 && camO < 5.5) || (camO > 6.5 && camO < 7.5) || (camO > 10.5 && camO < 11.5) || (camO > 15.5 && camO < 16.5) || (camO > 21.5 && camO < 22.5) ? 1. : 0.);
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.10, .17, .035), vec3(.23, .32, .07), desenho), mg * .9);
    float nv = smoothstep(.45, .75, vCobre.x) * smoothstep(.45, .8, cimaM + risco * .5 + (desenho - .5) * .3) * (camO > 14.5 && camO < 15.5 ? .4 : 1.);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .91, .97), nv); relevoV *= 1. - nv * .75; }`;
const CHAO = /* glsl */`
  float translucido = 0., asperoChao = .95;
  { vec2 q = vPosM.xz; vec3 nM = normalize((vec4(normalize(vNormal), 0.) * viewMatrix).xyz), olha = normalize(cameraPosition - vPosM);
    float g1 = onda(q * .09), g2 = onda(q * .7 + 9.), borda = (onda(q * 1.9) - .5) * .5 + (onda(q * 5.3) - .5) * .3;
    // a textura muda de pedaco conforme o lugar: nunca da para ver o quadro se repetindo
    float troca = onda(q * .06 + 31.) * 7. + g2 * .6, ft = smoothstep(.25, .75, fract(troca)); vec2 oa = sin(vec2(3., 7.) * floor(troca)) * .5, ob = sin(vec2(3., 7.) * (floor(troca) + 1.)) * .5;
    vec2 u = q * .19, dx = dFdx(u), dy = dFdy(u);
    #define LE(s, c, e) mix(textureGrad(s, vec3((u) * e + oa, c), dx * e, dy * e).rgb, textureGrad(s, vec3((u) * e + ob, c), dx * e, dy * e).rgb, ft)
    #define CAMADA(c) LE(uChao, c, 1.)
    #define NORMAL(c) LE(uChaoN, c, 1.)
    #define REGIAO(w, c, e) if (w > .03) { vec3 nn = LE(uChaoN, c, e); float m = smoothstep(.30, .60, w + (g1 - .5) * .55 * w + borda * smoothstep(0., .3, w) * .8 + (nn.b - .5) * .55); t = mix(t, LE(uChao, c, e), m); n = mix(n, nn, m); }
    float mata = smoothstep(.45, .75, g1 + borda * .5) * .8;
    vec3 t = mix(CAMADA(0.), CAMADA(1.), mata), n = mix(NORMAL(0.), NORMAL(1.), mata);
    vec3 corBase = vColor.rgb;
    REGIAO(vSoloB.w, 15., 1.1) REGIAO(vSoloA.y, 9., 1.) REGIAO(vSoloA.x, 8., 1.15) REGIAO(vSoloA.z, 10., 1.2)
    if (vSoloA.w > .03) { REGIAO(vSoloA.w, 11., .9) float molha = smoothstep(.35, .7, vSoloA.w) * smoothstep(.62, .30, n.b + borda * .3); asperoChao = mix(asperoChao, .16, molha); corBase *= 1. - molha * .45; n = mix(n, vec3(.5, .5, n.b), molha * .8); }
    float pt = smoothstep(.36, .62, vPiso.x + borda * smoothstep(0., .3, vPiso.x) + (n.b - .5) * -.35);
    float pn = smoothstep(.36, .60, vPiso.y + borda * smoothstep(0., .3, vPiso.y)), pr = smoothstep(.38, .60, vPiso.z + borda * .6 * smoothstep(0., .3, vPiso.z)), pg = 0., nevada = pn;
    if (pn > .01) { t = mix(t, CAMADA(3.), pn); n = mix(n, NORMAL(3.), pn); asperoChao = mix(asperoChao, .62, pn);
      REGIAO(vSoloB.z, 14., .62)
      if (vSoloB.x > .03) { vec3 nn = LE(uChaoN, 12., 1.3); float m = pn * smoothstep(.30, .6, vSoloB.x + (g1 - .5) * .8 + borda * .7 + (nn.b - .5) * .4); t = mix(t, LE(uChao, 12., 1.3), m); n = mix(n, nn, m); nevada *= 1. - m; corBase = mix(vec3(.80, .86, .93), corBase, m); asperoChao = mix(asperoChao, .5, m); }
      if (vSoloB.y > .03) { // gelo de verdade: rachaduras por cima, outras mais fundas que se mexem com a camera, e neve soprada em cima
        vec3 nn = LE(uChaoN, 13., .5); pg = pn * smoothstep(.28, .55, vSoloB.y + (g1 - .5) * .9 + borda * .5 - g2 * .12) * (1. - pt * .8);
        vec2 us = u; u -= olha.xz / max(olha.y, .3) * .09; vec3 fundo = LE(uChao, 13., .5); u -= olha.xz / max(olha.y, .3) * .16; vec3 fundo2 = LE(uChao, 13., .27); u = us;
        vec3 gl = LE(uChao, 13., .5) * .46 + fundo * .24 + fundo2 * .16; t = mix(t, gl, pg); n = mix(n, nn, pg); nevada *= 1. - pg * .85; asperoChao = mix(asperoChao, .13 + g2 * .16, pg);
        corBase = mix(corBase, mix(vec3(.13, .38, .58), vec3(.36, .64, .80), onda(q * .05 + 4.)), pg * .88); } }
    if (pt > .01) { t = mix(t, CAMADA(2.), pt * (1. - pn * .45)); n = mix(n, NORMAL(2.), pt * (1. - pn * .3)); corBase = mix(corBase, mix(mix(vec3(.40, .265, .15), corBase, .22), vec3(.45, .53, .62), pn), pt * .92); }
    if (pr > .01) { vec2 w = abs(nM.x) > abs(nM.z) ? vPosM.zy : vPosM.xy; vec3 r1 = texture(uChao, vec3(w * .13, 4.)).rgb, r2 = CAMADA(4.); float ing = smoothstep(.55, .85, nM.y), azul = pn * smoothstep(.25, .7, vSoloB.y);
      t = mix(t, mix(r1, r2, ing), pr); n = mix(n, mix(texture(uChaoN, vec3(w * .13, 4.)).rgb, NORMAL(4.), ing), pr); asperoChao = mix(asperoChao, mix(.95, .22, azul), pr); nevada *= 1. - pr;
      corBase = mix(corBase, mix(mix(vec3(.26, .25, .235), vColor.rgb * .55, .35), mix(vec3(.30, .34, .40), vec3(.24, .56, .78), azul), pn), pr * .95); }
    { // praca e ruas da vila calcadas de pedra; areia na beira do lago
      float cal = pt * (1. - smoothstep(24., 31., length(q) + borda * 6.)) * (1. - pn); if (cal > .01) { vec3 uc = vec3(q * .30, 6.); vec3 nc = texture(uChaoN, uc).rgb; float junta = smoothstep(.0, .5, cal * 1.5 - .5 + (nc.b - .45) * 1.1); t = mix(t, texture(uChao, uc).rgb, junta); n = mix(n, nc, junta); corBase = mix(corBase, vec3(.36, .335, .30), junta * .95); }
      float ar = (1. - smoothstep(-.35, .45, vPosM.y + borda * .5)) * step(distance(q, vec2(${LAGO.x.toFixed(1)}, ${LAGO.z.toFixed(1)})), ${(LAGO.raio + 34).toFixed(1)}) * (1. - pn); if (ar > .01) { float sx = smoothstep(.52, .66, onda(q * .13 + 2.) + borda * .4); t = mix(t, mix(LE(uChao, 7., .85), LE(uChao, 12., 1.2), sx), ar); n = mix(n, mix(LE(uChaoN, 7., .85), LE(uChaoN, 12., 1.2), sx), ar); corBase = mix(corBase, mix(mix(vec3(.60, .47, .29), vec3(.42, .39, .34), sx), vec3(.34, .27, .17), smoothstep(-1.05, -1.5, vPosM.y)), ar); } }
    float macro = .80 + .28 * onda(q * .021 + 3.) + .12 * onda(q * .11 + 40.);
    diffuseColor.rgb = corBase * t * 2. * macro;
    relevoV = (viewMatrix * vec4(n.x - .5, 0., .5 - n.y, 0.)).xyz * mix(1.7, 2.1, pt) * (1. - pg * .5); diffuseColor.rgb *= mix(1., smoothstep(-.1, .55, n.b), .55 * (1. - pg));
    if (vPiso.w > .01) { float pl = smoothstep(.3, .6, vPiso.w + borda * .7); vec3 lv = texture(uChao, vec3(u * .8 + vec2(uTempo * .004, 0.), 5.)).rgb; float br = smoothstep(.28, .75, lv.r - lv.b * .6);
      diffuseColor.rgb = mix(diffuseColor.rgb, lv * lv * vec3(.5, .42, .42), pl); brilhoNeve = 0.; totalEmissiveRadiance += pl * br * vec3(3.2, .62, .06) * (.75 + .35 * sin(uTempo * 1.3 + g1 * 20.)); }
    // cristais que faiscam conforme a camera anda
    if (nevada > .3) { vec2 ce = floor(q * 26.); float a = azar(ce); vec3 rn = normalize(vec3(a - .5, .9, azar(ce + 7.) - .5)); brilhoNeve = step(.90, azar(ce + 3.)) * pow(max(dot(reflect(-uSolM, rn), olha), 0.), 60.) * 5. * nevada * (1. - pt) * smoothstep(26., 6., distance(cameraPosition, vPosM)); }
  }`;

const P = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: 1, ...o });
export const matFosco = preparar(P(), { contorno: 1 });
export const matLuz = preparar(new THREE.MeshBasicMaterial({ vertexColors: true }), { luz: true });
export const matCenario = preparar(P(), { recorta: true, contorno: 0.35 });
export const matLuzCenario = preparar(new THREE.MeshBasicMaterial({ vertexColors: true }), { recorta: true, luz: true });
export const matVento = preparar(P({ side: THREE.DoubleSide }), { vento: true, recorta: true, contorno: 0.45 });
export const matCapim = preparar(P({ side: THREE.DoubleSide }), { vento: true, recorta: true, contorno: 0.2, capim: true });
export const matFolhas = preparar(P({ side: THREE.DoubleSide, alphaTest: 0.4 }), { vento: true, recorta: true, contorno: 0.3, cartao: true });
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
      void main(){ vec2 q = vPosM.xz; float e = .12, h = mar(q), kz = 1.1 / e * .22 * uJeito.z; vec3 n = normalize(vec3((h - mar(q + vec2(e, 0.))) * kz, 1., (h - mar(q + vec2(0., e))) * kz));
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
        if (d.y > .015) { vec2 p = d.xz / (d.y + .16) * 1.15 + uTempo * vec2(.006, .003); float n = fbm(p), n2 = fbm(p + uSolM.xz * .16); float cob = smoothstep(.47, .72, n);
          vec3 cl = mix(vec3(.62, .68, .78), vec3(1.12, 1.08, 1.0), clamp((n - n2) * 5. + .62, 0., 1.)) * mix(vec3(1.), uSolCor * 1.1, .55); cl = mix(cl, uCeuCor * 1.3 + .03, noite * .85); cl += uSolCor * pow(max(s, 0.), 12.) * .4 * (1. - cob) * (1. - noite);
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
