// Poe a versao de cada modelo no endereco e escreve a lista que o public/sw.js usa para limpar o que ficou velho.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const resumo = (b) => createHash('sha256').update(b).digest('hex').slice(0, 10), versoes = {};
for (const n of readdirSync(new URL('public/modelos', import.meta.url))) versoes[`modelos/${n}`] = resumo(readFileSync(new URL(`public/modelos/${n}`, import.meta.url)));

export default ({ command }) => ({
  server: { proxy: { '/api': process.env.CONTAS || 'http://localhost:8789' } }, preview: { proxy: { '/api': process.env.CONTAS || 'http://localhost:8789' } },   // contas de teste: node testes/contas.mjs
  define: { __VERSOES__: JSON.stringify(command === 'build' ? versoes : {}) },
  plugins: [{
    name: 'lista-de-arquivos', apply: 'build',
    generateBundle(_, partes) {
      const arquivos = [...Object.keys(partes).filter((n) => n.startsWith('assets/')).map((n) => `/${n}`), ...Object.entries(versoes).map(([c, v]) => `/${c}?v=${v}`)].sort();
      this.emitFile({ type: 'asset', fileName: 'lista.json', source: JSON.stringify({ versao: resumo(arquivos.join('\n')), arquivos }) });
    },
  }],
});
