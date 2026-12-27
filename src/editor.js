// Editor de aparencia: usado para criar o personagem e no guarda-roupa.
import { APARENCIA, PALETA, PECAS, RACAS, VOZES, racaDe } from './dados.js';
import { gritar } from './voz.js';
import { aparenciaAleatoria } from './personagem.js';
import { mudarRaca } from './raca.js';

const ABAS = { corpo: 'Corpo', rosto: 'Rosto', cabelo: 'Cabelo', roupa: 'Roupa', extras: 'Extras' };
const VISTE = { peito: 'Peito', pernas: 'Pernas', pes: 'Pés', cabeca: 'Cabeça', costas: 'Costas' }, TOM = ['Cor principal', 'Segunda cor', 'Detalhes'];
const fichas = (campo, lista, atual) => `<div class="fichas" role="group">${Object.entries(lista).map(([k, n]) => `<button data-a="ap" data-v="${campo}:${k}" aria-pressed="${k === atual || (Array.isArray(atual) && atual.includes(k))}">${n}</button>`).join('')}</div>`;
const cores = (campo, lista, atual, rotulo) => `<div class="linha"><span>${rotulo}</span><div class="cores">${lista.map((c) => `<button data-a="ap" data-v="${campo}:${c}" style="--c:${c}" aria-label="${rotulo} ${c}" aria-pressed="${c === atual}"></button>`).join('')}<label class="livre" style="--c:${/^#\w{6}$/.test(atual) ? atual : '#888888'}"><input type="color" data-a="ap" data-v="${campo}" value="${/^#\w{6}$/.test(atual) ? atual : '#888888'}" aria-label="${rotulo}: outra cor"></label></div></div>`;
const regua = (campo, v, a, b, rotulo) => `<label class="linha"><span>${rotulo}</span><input type="range" min="${a}" max="${b}" step="0.01" value="${v}" data-a="ap" data-v="${campo}"></label>`;

export function htmlEditor(ap, est) {
  const aba = est.aba || 'corpo', c = ap.cores || {}, slot = est.slot || 'peito', cs = c[slot] || c.peito || ['#3d5fa8', '#7a4a2c', '#d8c49a']; let h = '';
  if (aba === 'corpo') h = `<h4>Raça</h4>${fichas('raca', Object.fromEntries(Object.entries(RACAS).map(([k, r]) => [k, r.nome])), racaDe(ap))}<p class="nota">${RACAS[racaDe(ap)].vantagem}.</p>` + cores('pele', RACAS[racaDe(ap)].pele, ap.pele, 'Pele') + regua('altura', ap.altura || 1, 0.86, 1.14, 'Altura') + regua('largura', ap.largura || 1, 0.86, 1.2, 'Largura') + regua('cabeca', ap.cabeca || 1, 0.88, 1.14, 'Cabeça') + `<h4>Voz <small>toque para ouvir</small></h4>${fichas('voz', VOZES, ap.voz || 'h1')}`;
  if (aba === 'rosto') h = `<h4>Olhos</h4>${fichas('olhos', APARENCIA.olhos, ap.olhos)}${cores('corOlhos', PALETA.olhos, ap.corOlhos, 'Cor')}<h4>Sobrancelha</h4>${fichas('sobrancelha', APARENCIA.sobrancelha, ap.sobrancelha)}${racaDe(ap) === 'anao' ? '<p class="nota">O narigão já vem com a raça.</p>' : `<h4>Nariz</h4>${fichas('nariz', APARENCIA.nariz, ap.nariz)}`}<h4>Boca</h4>${fichas('boca', APARENCIA.boca, ap.boca)}<h4>No rosto</h4>${fichas('rosto', APARENCIA.rosto, ap.rosto)}`;
  if (aba === 'cabelo') h = `<h4>Cabelo</h4>${fichas('cabelo', APARENCIA.cabelo, ap.cabelo)}${cores('corCabelo', PALETA.cabelo, ap.corCabelo, 'Cor do cabelo')}<h4>Barba e bigode</h4>${fichas('barba', APARENCIA.barba, ap.barba)}${cores('corBarba', PALETA.cabelo, ap.corBarba || ap.corCabelo, 'Cor da barba')}`;
  if (aba === 'roupa') {
    const op = { '': 'Do equipamento', ...(slot === 'peito' || slot === 'pernas' ? {} : { nada: 'Nada' }), ...Object.fromEntries(Object.entries(PECAS[slot]).filter(([, v]) => !v.festa).map(([k, v]) => [k, v.nome])) };
    h = `<div class="abas dois">${Object.entries(VISTE).map(([k, n]) => `<button data-a="slot" data-v="${k}" aria-pressed="${k === slot}">${n}</button>`).join('')}</div>${fichas(`visual.${slot}`, op, ap.visual?.[slot] || '')}${TOM.map((n, i) => cores(`cores.${slot}.${i}`, PALETA.roupa, cs[i], n)).join('')}${slot === 'peito' ? `<h4>Estampa <small>em camiseta, moletom, polo e regata</small></h4>${fichas('estampa', APARENCIA.estampa, ap.estampa || 'nenhuma')}${ap.estampa && ap.estampa !== 'nenhuma' ? cores('corEstampa.0', PALETA.roupa, ap.corEstampa?.[0], 'Cor da estampa') + cores('corEstampa.1', PALETA.roupa, ap.corEstampa?.[1], 'Segunda cor') : ''}` : ''}<p class="nota">A roupa é só aparência: a proteção continua sendo a do equipamento. Para mostrar a armadura, use o botão na mochila.</p>`;
  }
  if (aba === 'extras') h = `<h4>Acessórios <small>pode juntar vários</small></h4>${fichas('extras', APARENCIA.extras, ap.extras || [])}`;
  return `<div class="abas">${Object.entries(ABAS).map(([k, n]) => `<button data-a="aba" data-v="${k}" aria-pressed="${k === aba}">${n}</button>`).join('')}</div><div class="editor">${h}</div>`;
}
/** Muda um campo da aparencia. `v` vem como "campo:valor", ou so o campo quando o valor vem de um controle. */
export function mudarAparencia(ap, v, valor) {
  const i = v.indexOf(':'), campo = i < 0 ? v : v.slice(0, i), x = i < 0 ? valor : v.slice(i + 1), p = campo.split('.');
  if (campo === 'raca') { mudarRaca(ap, x); return; }
  if (campo === 'extras') { const l = new Set(ap.extras || []); l.has(x) ? l.delete(x) : l.add(x); ap.extras = [...l]; return; }
  if (p[0] === 'visual') { ap.visual = { ...ap.visual, [p[1]]: x || undefined }; if (!x) delete ap.visual[p[1]]; ap.modo = Object.keys(ap.visual).length ? 'roupa' : 'armadura'; return; }
  if (p[0] === 'cores') { const c = (ap.cores = { ...ap.cores }), l = [...(c[p[1]] || c.peito || ['#3d5fa8', '#7a4a2c', '#d8c49a'])]; l[+p[2]] = x; c[p[1]] = l; return; }
  if (p[0] === 'corEstampa') { const l = [...(ap.corEstampa || ['#1f2027', '#cf4a3c'])]; l[+p[1]] = x; ap.corEstampa = l; return; }
  ap[campo] = ['altura', 'largura', 'cabeca'].includes(campo) ? +x : x;
  if (campo === 'corCabelo') { ap.corSobrancelha = null; } if (campo === 'voz') gritar(Math.random() < 0.5 ? 'ataque1' : 'ataque2', x, { espera: 0 });
}
export const sortearAparencia = () => ({ ...aparenciaAleatoria(), extras: [], visual: {} });
