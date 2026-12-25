// Carrega os GLB e monta geometrias coloridas a partir das pecas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pecas = new Map();   // nome -> [{ geo, material, cor }]
export const temPeca = (nome) => pecas.has(nome);
export const tempo = { value: 0 };

export async function carregarModelos(aoAvancar) {
  const arquivos = ['personagens', 'criaturas', 'mundo'];
  let prontos = 0;
  await Promise.all(arquivos.map(async (a) => {
    const { scene } = await new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}modelos/${a}.glb`);
    for (const filho of scene.children) {
      const partes = [];
      filho.traverse((o) => { if (o.isMesh) partes.push({ geo: o.geometry, material: o.material.name, cor: o.material.color }); });
      pecas.set(filho.name, partes);
    }
    aoAvancar?.(++prontos / arquivos.length);
  }));
}

export const matFosco = new THREE.MeshLambertMaterial({ vertexColors: true });
export const matLuz = new THREE.MeshBasicMaterial({ vertexColors: true });
/** Copas e capim balancam de leve com o vento. */
export const matVento = new THREE.MeshLambertMaterial({ vertexColors: true });
matVento.onBeforeCompile = (s) => {
  s.uniforms.uTempo = tempo;
  s.vertexShader = `uniform float uTempo;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
      float fase = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.27;
      float forca = min(position.y * position.y * 0.012, 0.16) + min(position.y, 0.5) * 0.04;
      transformed.x += sin(uTempo * 1.3 + fase) * forca;
      transformed.z += cos(uTempo * 1.05 + fase) * forca * 0.6;
    #endif`);
};

const FOLHAGEM = new Set(['folha', 'folha2', 'pinho', 'neve']);
const LUMINOSO = new Set(['brilho', 'fogo', 'vidro']);
const cacheCor = new Map();
const corDe = (hex) => { if (!cacheCor.has(hex)) cacheCor.set(hex, new THREE.Color(hex)); return cacheCor.get(hex); };

function pintada({ geo, material, cor }, cores) {
  const c = cores?.[material] ? corDe(cores[material]) : cor;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', geo.attributes.position);
  g.setAttribute('normal', geo.attributes.normal);
  g.setIndex(geo.index);
  const n = geo.attributes.position.count, a = new Float32Array(n * 3), pos = geo.attributes.position;
  geo.boundingBox || geo.computeBoundingBox();
  const { min, max } = geo.boundingBox, folha = FOLHAGEM.has(material);
  for (let i = 0; i < n; i++) {
    const f = folha ? 0.7 + 0.42 * ((pos.getY(i) - min.y) / (max.y - min.y || 1)) : 1;  // copa mais clara no alto
    a[i * 3] = c.r * f; a[i * 3 + 1] = c.g * f; a[i * 3 + 2] = c.b * f;
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
/** lista: [{ peca, cores }]. Devolve um grupo com ate dois desenhos: fosco e luminoso. */
export function geometrias(lista) {
  const fosco = [], luz = [];
  for (const { peca, cores } of lista) for (const p of pecas.get(peca) || []) (LUMINOSO.has(p.material) ? luz : fosco).push(pintada(p, cores));
  return { fosco: fosco.length ? mergeGeometries(fosco) : null, luz: luz.length ? mergeGeometries(luz) : null };
}
const cacheObj = new Map();
export function criarObjeto(peca, cores, sombra = true) {
  const chave = peca + (cores ? JSON.stringify(cores) : '');
  if (!cacheObj.has(chave)) cacheObj.set(chave, geometrias([{ peca, cores }]));
  const { fosco, luz } = cacheObj.get(chave), g = new THREE.Group();
  if (fosco) { const m = new THREE.Mesh(fosco, matFosco); m.castShadow = sombra; m.receiveShadow = true; g.add(m); }
  if (luz) g.add(new THREE.Mesh(luz, matLuz));
  return g;
}
