// Deixa os GLB uns 4x menores sem mudar o desenho (meshopt).
// Uso: node ferramentas/modelos/comprimir.mjs entrada.glb saida.glb [entrada2 saida2 ...]
import { statSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, meshopt, prune } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const a = process.argv.slice(2);
for (let i = 0; i < a.length; i += 2) {
  const doc = await io.read(a[i]);
  await doc.transform(dedup(), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeColor: 8 }));
  await io.write(a[i + 1], doc);
  console.log(a[i + 1], Math.round(statSync(a[i]).size / 1024), '->', Math.round(statSync(a[i + 1]).size / 1024), 'kB');
}
