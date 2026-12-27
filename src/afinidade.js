// O jeito de cada classe: magias que ela aprende mais facil e lanca mais forte, elementos que combinam com a arma dela e o embalo que a magia da.
export const JEITO = { arma: 1.2, preco: 0.75 };
export const DOM = {
  guerreiro: { armas: ['fogo', 'terra'] }, barbaro: { armas: ['terra', 'raio'] }, arqueiro: { armas: ['vento', 'raio'] }, ladino: { armas: ['veneno', 'sombra'] }, mago: { armas: ['fogo', 'gelo', 'raio'] }, clerigo: { armas: ['luz', 'gelo'] },
};
const POR_ATRIBUTO = { forca: 'guerreiro', destreza: 'ladino', inteligencia: 'mago', sabedoria: 'clerigo' };
/** Classe propria herda o jeito da classe que usa o mesmo atributo. */
export const jeitoDe = (h) => DOM[h?.classe] || DOM[POR_ATRIBUTO[h?.classePropria?.attr]] || DOM.guerreiro;
export const jeitoComArma = (h, el) => (jeitoDe(h).armas.includes(el) ? JEITO.arma : 1);
export const precoDoJeito = (h, el) => (jeitoDe(h).armas.includes(el) ? JEITO.preco : 1);
