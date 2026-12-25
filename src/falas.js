// Endereco da gravacao de cada fala: o mesmo texto, dito pela mesma pessoa, da sempre a mesma chave.
export function chaveDaFala(quem, texto) {
  let a = 0x811c9dc5, b = 0x1b873593; const s = `${quem || 'narrador'}|${texto}`;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995); b ^= b >>> 13; }
  return (a >>> 0).toString(36).padStart(7, '0') + (b >>> 0).toString(36).padStart(7, '0');
}
