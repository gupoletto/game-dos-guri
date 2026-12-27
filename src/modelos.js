// Carrega os GLB e monta geometrias coloridas a partir das pecas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dadosDoMaterial, matCenario, matLuz, matLuzCenario, matObra } from './materiais.js';
import { arquivo } from './arquivos.js';
import { insistir } from './baixar.js';
import { imagemDe } from './desenhos.js';

export { matCapim, matCenario, matChao, matFosco, matLuz, matLuzCenario, matObra, matVento, recorte, tempo } from './materiais.js';

/** Figura de um material (o mesmo desenho dos paineis) virada sempre para a camera. */
const placas = {};
export function figura(id, tam = 0.5) {
  const m = (placas[id] ||= new THREE.SpriteMaterial({ map: Object.assign(new THREE.TextureLoader().load(imagemDe(id)), { colorSpace: THREE.SRGBColorSpace }), alphaTest: 0.4 })), s = new THREE.Sprite(m); s.scale.setScalar(tam); return s;
}

const pecas = new Map();   // nome -> [{ geo, material, cor }]
export const temPeca = (nome) => pecas.has(nome);
export const partesDe = (nome) => pecas.get(nome);

/** Os arquivos vem compactados: volta para numeros comuns, ja na medida certa. Copia antes: pedacos iguais de duas pecas chegam na mesma geometria. */
function abrir(o) {
  const g = o.geometry.clone(), solto = (a, n) => { const v = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) v[i * n + k] = a.getComponent(i, k); return new THREE.BufferAttribute(v, n); };
  for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3]]) if (g.attributes[k]) g.setAttribute(k, solto(g.attributes[k], n));
  o.updateWorldMatrix(true, false); g.applyMatrix4(o.matrixWorld); return g;
}
export async function carregarModelos(aoAvancar) {
  const arquivos = ['personagens', 'criaturas', 'mundo', 'natureza', 'historia', 'vila', 'casas', 'mar', 'alto', 'zonas', 'porao', 'itens', 'pesca', 'convivio', 'horta', 'festas'];
  let prontos = 0;
  const passo = () => aoAvancar?.(++prontos / arquivos.length);
  await Promise.all(arquivos.map(async (a) => {
    const { scene } = await insistir(() => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(arquivo(`modelos/${a}.glb`)));
    for (const filho of scene.children) {
      const partes = [];
      filho.traverse((o) => { if (o.isMesh) partes.push({ geo: abrir(o), material: o.material.name, cor: o.material.color }); });
      pecas.set(filho.name, partes);
    }
    passo();
  }));
}

/** Materiais de copa: clareiam no alto. */
export const ehCopa = (m) => /^(folha|florada|pinho)\d?$|^neve$/.test(m), ehGelo = (m) => /^(gelo2?|glaciar2?|lilas|aqua)$/.test(m);
const PELE = new Set(['pele', 'pele2', 'sombra', 'olho', 'branco', 'boca', 'estampa', 'estampa2']);
const LUMINOSO = new Set(['brilho', 'fogo', 'vidro']);
const cacheCor = new Map();
const corDe = (hex) => { if (!cacheCor.has(hex)) cacheCor.set(hex, new THREE.Color(hex)); return cacheCor.get(hex); };

function pintada({ geo, material, cor }, cores) {
  const c = cores?.[material] ? corDe(cores[material]) : cor;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', geo.attributes.position);
  g.setAttribute('normal', geo.attributes.normal);
  g.setIndex(geo.index);
  const n = geo.attributes.position.count, a = new Float32Array(n * 3), mt = new Float32Array(n * 3), pos = geo.attributes.position, sombra = geo.attributes.color;
  const [camada, aspero, metal] = dadosDoMaterial(material, cores?._texturas), luz = LUMINOSO.has(material);
  geo.boundingBox || geo.computeBoundingBox();
  const { min, max } = geo.boundingBox, folha = ehCopa(material), gelo = ehGelo(material);
  for (let i = 0; i < n; i++) {
    const f = (folha ? 0.7 + 0.42 * ((pos.getY(i) - min.y) / (max.y - min.y || 1)) : 1) * (sombra && !luz ? (PELE.has(material) ? 0.62 + 0.38 * sombra.getX(i) : sombra.getX(i)) : 1);  // copa clara no alto, frestas escuras
    mt[i * 3] = camada; mt[i * 3 + 1] = aspero; mt[i * 3 + 2] = metal;
    // na fresta o gelo nao escurece: fica mais azul
    a[i * 3] = c.r * (gelo ? f * f * f : f); a[i * 3 + 1] = c.g * (gelo ? 0.25 + 0.75 * f : f); a[i * 3 + 2] = c.b * (gelo ? 0.45 + 0.55 * f : f);
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(mt, 3));
  return g;
}
/** lista: [{ peca, cores, matriz? }]. A matriz poe cada peca no seu lugar, para um monte de coisa virar um desenho so. Devolve um grupo com ate dois desenhos: fosco e luminoso. */
export function geometrias(lista) {
  const fosco = [], luz = [];
  for (const { peca, cores, matriz } of lista) for (const p of pecas.get(peca) || []) {
    const g = pintada(p, cores); if (matriz) { g.setAttribute('position', g.attributes.position.clone()); g.setAttribute('normal', g.attributes.normal.clone()); g.applyMatrix4(matriz); } (LUMINOSO.has(p.material) ? luz : fosco).push(g);
  }
  return { fosco: fosco.length ? mergeGeometries(fosco) : null, luz: luz.length ? mergeGeometries(luz) : null };
}
const cacheObj = new Map();
export function criarObjeto(peca, cores, { sombra = true, material = matCenario } = {}) {
  const chave = peca + (cores ? JSON.stringify(cores) : '');
  if (!cacheObj.has(chave)) cacheObj.set(chave, geometrias([{ peca, cores }]));
  const { fosco, luz } = cacheObj.get(chave), g = new THREE.Group();
  if (fosco) { const m = new THREE.Mesh(fosco, material); m.castShadow = sombra; m.receiveShadow = true; g.add(m); }
  if (luz) g.add(new THREE.Mesh(luz, material === matCenario || material === matObra ? matLuzCenario : matLuz));
  return g;
}
