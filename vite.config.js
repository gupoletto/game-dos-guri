// Poe a versao de cada modelo e textura no endereco e escreve a lista que o public/sw.js usa para limpar o que ficou velho.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const resumo = (b) => createHash('sha256').update(b).digest('hex').slice(0, 10), versoes = {};
for (const p of ['modelos', 'texturas']) for (const n of readdirSync(new URL(`public/${p}`, import.meta.url))) versoes[`${p}/${n}`] = resumo(readFileSync(new URL(`public/${p}/${n}`, import.meta.url)));

export default ({ command }) => ({
  define: { __VERSOES__: JSON.stringify(command === 'build' ? versoes : {}) },
  plugins: [{
    name: 'lista-de-arquivos', apply: 'build',
    generateBundle(_, partes) {
      const arquivos = [...Object.keys(partes).filter((n) => n.startsWith('assets/')).map((n) => `/${n}`), ...Object.entries(versoes).map(([c, v]) => `/${c}?v=${v}`)].sort();
      this.emitFile({ type: 'asset', fileName: 'lista.json', source: JSON.stringify({ versao: resumo(arquivos.join('\n')), arquivos }) });
    },
  }],
});
