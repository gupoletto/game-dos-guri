// Painel da corrida: a pista escolhida, os rivais, as medalhas e a sala de largada com os amigos. Regras em corrida.js; a prova em correr.js.
import { som } from './audio.js';
import { LARGADAS, MEDALHAS, ORDEM_PISTAS, PISTAS, RIVAIS, dizTempo, pista, tracado } from './corrida.js';
import { icone } from './icones.js';
import { esc } from './ui.js';

const COR = ['#7a6a58', '#ffcf3a', '#dfe6ee', '#d98a4a'];
const desenho = (id) => { const p = tracado(id), xs = p.l.map((q) => q[0]), zs = p.l.map((q) => q[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), t = Math.max(Math.max(...xs) - x0, Math.max(...zs) - z0), f = ([x, z]) => `${(8 + ((x - x0) / t) * 84).toFixed(1)},${(8 + ((z - z0) / t) * 84).toFixed(1)}`, a = f(p.l[0]).split(','); return `<svg viewBox="0 0 100 100" class="risco" aria-hidden="true"><polygon points="${p.l.filter((_, i) => i % 2 === 0).map(f).join(' ')}"/><circle cx="${a[0]}" cy="${a[1]}" r="5"/></svg>`; };
const medalha = (m) => `<span class="medalha-c" style="--cor:${COR[m || 0]}" title="${m ? `Medalha de ${MEDALHAS[m]}` : 'Sem medalha'}">${icone('Medal')}</span>`;
export const painelCorrida = ({ bt }) => ({
  html: (ui, j, e) => {
    const h = j.heroi, c = h.corridas, S = j.corre.sala, id = S?.id || (pista(e.pista) ? e.pista : null), D = id && PISTAS[id], la = id && j.corre.naLargada(id), n = j.outros.size;
    const topo = D ? `<div class="imovel corrida">${desenho(id)}<div><b>${D.nome}</b><p>${D.frase}</p><p class="sub">${Math.round(tracado(id).comp * D.voltas)} metros · ${D.voltas > 1 ? `${D.voltas} voltas` : 'uma volta'}${c.t[id] ? ` · seu tempo: <b>${dizTempo(c.t[id])}</b>` : ''}</p>${S ? `<p>Na largada: ${S.gente.map((k) => `<b>${esc(j.corre.nome(k))}</b>`).join(', ')}</p>${S.dono === j.eu.id ? bt('valendo', '', S.gente.length > 1 ? 'Largar!' : 'Esperando alguém entrar', { c: 'forte', d: S.gente.length < 2 }) : '<p class="sub">Quem chamou dá a largada.</p>'} ${bt('desiste', '', 'Cancelar', {})}`
      : `<p class="sub">Contra ${D.rivais.map((r) => RIVAIS[r].nome).join(', ')}</p>${la ? `${bt('larga', id, 'Correr', { c: 'forte' })} ${n ? bt('chama', id, 'Chamar os amigos', {}) : ''}` : '<p class="sub">Vá até o arco xadrez para correr.</p>'}`}</div></div>` : '';
    return `${topo}<p class="nota">Na pista toda montaria corre igual. Pule as cercas, pegue as cenouras e desvie da lama. Quem não tem bicho corre com um emprestado. Ouro nas cinco pistas dá a sela dourada.</p>
      <div class="lista">${ORDEM_PISTAS.map((k) => { const q = PISTAS[k], l = LARGADAS.find((x) => x.id === k); return `<div class="cart pistas" data-a="ver" data-v="${k}">${medalha(c.m[k])}<div><b>${q.nome}</b><p class="sub">${c.t[k] ? `${dizTempo(c.t[k])} · ` : ''}bom a partir do nível ${q.nivel} · ${rumo(l)}</p></div></div>`; }).join('')}</div>${c.sela ? '<p class="nota">A sela dourada é sua e já está no seu bicho.</p>' : ''}`;
  },
  acoes: { ver: (ui, j, e, id) => { if (j.corre.sala) return false; e.pista = id; som('clique'); }, larga: (ui, j, e, id) => { if (j.corre.naLargada(id)) j.corre.largar(id); return false; }, chama: (ui, j, e, id) => { if (j.corre.naLargada(id)) j.corre.chamar(id); }, valendo: (ui, j) => { j.corre.valendo(); return false; }, desiste: (ui, j) => { j.corre.desistir(); } },
});
function rumo({ x, z }) { const d = Math.hypot(x, z), a = Math.atan2(x, -z), n = ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'][(Math.round(a / (Math.PI / 4)) + 8) % 8]; return `${Math.round(d / 10) * 10} m a ${n} da vila`; }
