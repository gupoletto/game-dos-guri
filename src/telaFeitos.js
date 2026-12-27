// Aba de conquistas do painel do trofeu: o que ja foi feito, o que falta e o titulo que aparece embaixo do nome. As contas ficam em conquistas.js.
import { som } from './audio.js';
import { icone } from './icones.js';
import { FEITOS, GRUPOS_FEITOS, andou, ouroDoFeito, temFeito, tituloDe, titulosDe, usarTitulo } from './conquistas.js';
import { esc, num } from './ui.js';

export function htmlFeitos(j, e) {
  const h = j.heroi, feitos = FEITOS.filter((f) => temFeito(h, f.id)).length, tit = titulosDe(h), usa = tituloDe(h), g = (e.grupo ||= 'luta');
  const linha = (f) => { const ok = temFeito(h, f.id), n = ok ? f.de : andou(h, f); return `<div class="feito ${ok ? 'ok' : ''}"><span class="medalha">${icone(ok ? 'Trophy' : 'Lock')}</span><div><b>${esc(f.nome)}</b><small>${esc(f.texto)}</small>${ok ? '' : `<span class="barra"><i style="width:${(n / f.de) * 100}%"></i></span>`}</div><div class="paga">${f.titulo ? `<em>${esc(f.titulo)}</em>` : ''}<small>${ok ? 'feito' : `${f.de > 1 ? `${num(n)} de ${num(f.de)} · ` : ''}${num(ouroDoFeito(f, h.nivel))} de ouro`}</small></div></div>`; };
  const ordem = FEITOS.filter((f) => f.grupo === g).sort((a, b) => temFeito(h, a.id) - temFeito(h, b.id) || andou(h, b) / b.de - andou(h, a) / a.de);
  return `<div class="meu-rk" style="--cor:#f5b83d"><span class="escudo">${icone('Trophy')}</span><div><b>${feitos} de ${FEITOS.length} conquistas</b><small>${usa ? `Embaixo do seu nome: <em class="titulo">${esc(usa)}</em>` : tit.length ? 'Escolha um título para aparecer embaixo do nome' : 'Conquistas com nome dourado dão um título'}</small><span class="barra"><i style="width:${(feitos / FEITOS.length) * 100}%"></i></span></div></div>
    ${tit.length ? `<div class="titulos"><button data-a="titulo" data-v="" aria-pressed="${!usa}">Sem título</button>${tit.map((f) => `<button data-a="titulo" data-v="${f.id}" aria-pressed="${usa === f.titulo}">${esc(f.titulo)}</button>`).join('')}</div>` : ''}
    <div class="abas seis grupos">${Object.entries(GRUPOS_FEITOS).map(([k, [n]]) => `<button data-a="grupo" data-v="${k}" aria-pressed="${k === g}">${n}</button>`).join('')}</div><div class="feitos">${ordem.map(linha).join('')}</div>`;
}
export const ACOES_FEITOS = {
  grupo: (ui, j, e, v) => { e.grupo = v; },
  titulo: (ui, j, e, v) => { if (!usarTitulo(j.heroi, v)) return false; som('equipar'); j.salvar(); j.rede.anunciar(); },
};
