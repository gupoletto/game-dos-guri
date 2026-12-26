// Endereco dos arquivos de public/. A versao publicada leva o resumo do conteudo no fim (?v=...): pode ficar guardada para sempre, porque arquivo novo tem endereco novo.
/* global __VERSOES__ */
const V = typeof __VERSOES__ === 'undefined' ? {} : __VERSOES__;
export const arquivo = (c) => `${import.meta.env?.BASE_URL || '/'}${c}${V[c] ? `?v=${V[c]}` : ''}`;
