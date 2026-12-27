// Aba "Golpes" do painel de habilidades: a sequencia da arma na mao, os golpes de momento, a guarda e as misturas de elemento.
import { NOME_DO_GOLPE } from './combate.js';
import { etiqueta, toque } from './controles.js';
import { ARMAS } from './dados.js';
import { ENCANTOS, MISTURAS, encDe, nomeDoEnc } from './encantos.js';
import { icone } from './icones.js';

const k = (a, botao) => (toque ? `o botão ${botao}` : etiqueta(a) ? `<kbd>${etiqueta(a)}</kbd>` : botao), carta = (ic, cor, nome, txt) => `<div class="cart hab" style="--cor:${cor}"><span class="quad">${icone(ic)}</span><div><b>${nome}</b><p>${txt}</p></div></div>`;
const bola = (el) => `<i style="--cor:${ENCANTOS[el].cor}">${icone(ENCANTOS[el].icone)}</i>`;
export function htmlGolpes(h) {
  const i = h.equip.arma, a = i && ARMAS[i.base], e = encDe(i), atq = k('atacar', 'de atacar');
  return `${a ? `<h4>Sequência da sua arma: ${a.nome}</h4><p class="nota">Ataque sem parar para emendar os golpes. O último é o mais forte${e && e[1] > 2 ? ` e, com ${nomeDoEnc(e)}, ainda solta um estouro` : ''}.</p><ol class="combo">${a.combo.map((n, q) => `<li class="${q === a.combo.length - 1 ? 'fim' : ''}">${NOME_DO_GOLPE[n] || 'Golpe'}</li>`).join('')}</ol>` : ''}
  <h4>Golpes de momento</h4><div class="lista dupla">${carta('Wind', '#8fd8ff', 'Arranco', `Role e ataque logo em seguida. Role com ${k('esquivar', 'de rolar')}.`)}${carta('ArrowDownToLine', '#ffb84a', 'Mergulho', `Pule com ${k('pular', 'de pular')} e ataque no ar.`)}${carta('Shield', '#b9a4ff', 'Contra-ataque', `Bloqueie com ${k('bloquear', 'do escudo')} na hora exata, ou escape rolando por um triz, e ataque.`)}${carta('Skull', '#ff7a5a', 'Finalização', `Quebre a guarda do inimigo e use ${atq} de perto. Sempre acerta crítico.`)}</div>
  <h4>Guarda do inimigo</h4><p class="nota">A barrinha dourada enche conforme você bate. Cheia, a guarda quebra e o inimigo fica tonto por alguns segundos. Golpe pesado, crítico, contra-ataque e o elemento Terra enchem mais.</p>
  <h4>Sequência de acertos</h4><p class="nota">Acertar sem demorar soma golpes e dá até 12% a mais de dano. Apanhar sem defender corta o contador pela metade.</p>
  <h4>Misturas de elemento</h4><p class="nota">Acerte o mesmo inimigo com dois elementos diferentes em poucos segundos. Vale arma, magia, habilidade, mascote e golpe de amigo.</p><div class="misturas">${Object.entries(MISTURAS).map(([p, m]) => { const [x, y] = p.split('+'); return `<div>${bola(x)}${bola(y)}<b style="color:${m.cor}">${m.nome.replace('!', '')}</b></div>`; }).join('')}</div>`;
}
