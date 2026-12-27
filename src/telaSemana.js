// Cartaz da semana: quem esta na roda, o que doi nele, quanto falta para trocar e o album dos dez cartazes. As contas ficam em semanal.js.
import { ELEMENTOS, INIMIGOS } from './dados.js';
import { criarInimigo } from './criaturas.js';
import { icone } from './icones.js';
import { fotoDe } from './retrato.js';
import { CARTAZES, N, ORDEM_CARTAZ, cartazDa, cartazesVencidos, fimDaSemana, jaVenceu, semanaAgora } from './semanal.js';

export const fotoChefe = (k) => fotoDe(`bicho|${k}`, () => { const b = criarInimigo(k); for (let i = 0; i < 6; i++) b.animar(0.05, { vel: 0 }); return b.grupo; });
const falta = (ms) => { const h = Math.max(1, Math.ceil(ms / 36e5)); return h >= 48 ? `${Math.floor(h / 24)} dias` : h > 1 ? `${h} horas` : 'menos de 1 hora'; };
export const PAINEL_SEMANA = {
  html: (ui, j) => {
    const h = j.heroi, s = semanaAgora(), k = cartazDa(s), d = INIMIGOS[k], c = CARTAZES[k], ja = jaVenceu(h, s), prox = cartazDa(s + 1), dor = (l) => l.map((e) => `<span style="color:${ELEMENTOS[e]?.cor || '#ffe0b0'}">${ELEMENTOS[e]?.nome || e}</span>`).join(' e ');
    return `<div class="imovel cartaz"><img src="${fotoChefe(k)}" alt=""><div><b>${d.nome}</b><p>“${c.frase}”</p><ul><li>Dói mais com ${dor(d.fraco)}</li>${d.forte ? `<li class="sub">Quase não sente ${dor(d.forte)}</li>` : ''}<li class="sub">${c.dica}</li></ul></div></div>
      <div class="tenhos"><span class="tenho">${icone('Trophy')}${cartazesVencidos(h)} de ${N} cartazes</span><span class="tenho">${icone('Hourglass')}Troca em ${falta(fimDaSemana() - Date.now())}</span></div>
      <p class="nota">${ja ? 'O prêmio grande desta semana já é seu. Dá para lutar de novo, por gosto.' : 'Toque o gongo para chamar. A primeira vitória da semana dá um item épico, uma pedra, ouro e pontos no ranking.'} Quem estiver na roda luta junto e cada pessoa ganha o seu prêmio.</p>
      <h4>Álbum de cartazes</h4><div class="cardume">${ORDEM_CARTAZ.map((q) => { const n = h.arena.v[q] || 0; return `<div class="${n ? '' : 'falta'}"><img src="${fotoChefe(q)}" alt=""><small>${n || q === k || q === prox ? INIMIGOS[q].nome : '???'}</small>${n ? `<i>${n}×</i>` : q === k ? '<i>agora</i>' : q === prox ? '<i>depois</i>' : ''}</div>`; }).join('')}</div>`;
  },
};
