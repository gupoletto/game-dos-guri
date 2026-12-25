// Arquivos do jogo pela internet: uma falha passageira nao pode derrubar tudo.
/** Tenta `f` ate 5 vezes, esperando cada vez mais (uns 9 s no total). Se todas falharem, passa o ultimo erro adiante. */
export async function insistir(f, vezes = 5, espera = 600) {
  for (let i = 1; ; i++) try { return await f(); } catch (e) { if (i >= vezes) throw e; await new Promise((r) => setTimeout(r, espera * 2 ** (i - 1) * (0.8 + Math.random() * 0.4))); }
}
/** Como o fetch, mas resposta de erro (403, 500...) tambem conta como falha. */
export const baixar = (url, tipo) => fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} em ${url}`); return r[tipo](); });
