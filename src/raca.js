// Troca de raca do heroi, sem tela. Os numeros de cada raca estao em RACAS (dados.js); a forma, nas pecas raca_* de personagens.py.
import { RACAS, racaDe } from './dados.js';

/** Troca a raca. A pele so muda se a de agora nao existe na raca nova, e a de antes volta quando a pessoa desiste. */
export function mudarRaca(ap, x) {
  if (!Object.hasOwn(RACAS, x) || x === racaDe(ap)) return; const de = racaDe(ap), i = RACAS[de].pele.indexOf(ap.pele), nova = RACAS[x].pele;
  if (x === 'orc') { ap.peleAntes = ap.pele; if (!nova.includes(ap.pele)) ap.pele = nova[1]; } else if (de === 'orc') ap.pele = ap.peleAntes || nova[Math.max(0, Math.min(i, 5))]; else if (i > 4 && !nova.includes(ap.pele) && de !== 'humano') ap.pele = nova[2];
  if (x === 'anao' && ap.barba === 'nenhum') ap.barba = 'trancada'; else if (de === 'anao' && ap.barba === 'trancada') ap.barba = 'nenhum';
  ap.raca = x;
}
