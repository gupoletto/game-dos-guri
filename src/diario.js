// O diario: historia, estranhos, mapas do tesouro, guilda, caderno rasgado e bestiario. E os marcadores do mapa.
import { CORES, TIPOS } from './aventura.js';
import { criarInimigo } from './criaturas.js';
import { ELEMENTOS, INIMIGOS, TIPO_ARMA } from './dados.js';
import { MARCOS } from './historia/lugares.js';
import { zonaEm } from './zonas.js';
import { MASCOTES, temMascote } from './mascotes.js';
import { ESTRANHOS } from './historia/estranhos.js';
import { RESGATES } from './historia/resgates.js';
import { CAPITULOS, HISTORIA, VELAS } from './historia/principal.js';
import { PAGINAS, TESOUROS } from './historia/tesouros.js';
import { icone } from './icones.js';
import { MISSOES, andamento, ativas, capitulo, etapaDe, liberada, lugarDe, nomeDe, podeComecar, velasAcesas, visivel, xpDaMissao } from './missoes.js';
import { PESSOAS } from './historia/pessoas.js';
import { xpPara } from './regras.js';
import { fotoDe } from './retrato.js';
import { nomeDoLugar } from './terreno.js';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), num = (n) => Math.round(n).toLocaleString('pt-BR');
const ABAS = { historia: 'História', resgates: 'Resgates', estranhos: 'Estranhos', tesouros: 'Tesouros', guilda: 'Guilda', caderno: 'Caderno', bestiario: 'Bestiário' };
/** O que falta para a historia andar, em uma frase. */
export function proximoPasso(h) {
  const m = HISTORIA.find((x) => x.tipo === 'principal' && h.hist.ativas[x.id]) || null; if (m) return null; const l = HISTORIA.filter((x) => liberada(h.hist, x)).sort((a, b) => a.minimo - b.minimo || (a.tipo === 'principal' ? -1 : 1)), v = l.find((x) => h.nivel >= x.minimo);
  if (v) return { m: v, texto: v.de ? `Fale com ${nomeDe(h.hist, v.de)}` : v.nome }; return l[0] ? { m: l[0], texto: `Chegue ao nível ${l[0].minimo} para continuar a história`, cedo: true } : null;
}
function ativa(j, m) {
  const h = j.heroi, a = andamento(h, m.id), et = h.hist.ativas[m.id].etapa, seg = h.hist.segue === m.id, xp = xpDaMissao(m, h.nivel);
  return `<div class="missao agora" style="--cor:${CORES[m.tipo]}"><header><b>${esc(m.nome)}</b><small>nível ${m.nivel} · ${num(xp)} xp · ${num(m.ouro)} de ouro${m.item || m.itens ? ' · item próprio' : ''}</small></header><ol>${m.etapas.slice(0, et).filter((e) => e.o || e.titulo).map((e) => `<li class="feita">${esc(e.o || e.titulo)}</li>`).join('')}<li class="agora">${esc(a.texto)}${a.conta ? ` <b>${a.conta}</b>` : ''}</li></ol>${etapaDe(h.hist, m.id).t === 'cavar' ? '<button class="bt" data-a="vermapa">Abrir o mapa do tesouro</button>' : `<button class="bt ${seg ? 'forte' : ''}" data-a="seguir" data-v="${m.id}" aria-pressed="${seg}">${icone('Compass')}${seg ? 'Seguindo' : 'Seguir'}</button>`}</div>`;
}
const feita = (m) => `<details class="missao feita" style="--cor:${CORES[m.tipo]}"><summary>${icone('Check')}${esc(m.nome)}</summary><p>${esc(m.fim || m.sobre || 'Feito.')}</p></details>`;
const aberta = (j, m) => { const h = j.heroi, ok = h.nivel >= m.minimo; return `<div class="missao ${ok ? '' : 'cedo'}" style="--cor:${CORES[m.tipo]}"><header><b>${esc(m.nome)}</b><small>${ok ? `${m.de ? `Fale com ${esc(nomeDe(h.hist, m.de))} · ` : ''}nível ${m.nivel} · ${num(xpDaMissao(m, h.nivel))} xp` : `a partir do nível ${m.minimo}`}</small></header>${ok && m.de ? `<button class="bt" data-a="seguir" data-v="${m.id}" aria-pressed="${h.hist.segue === m.id}">${icone('Compass')}${h.hist.segue === m.id ? 'Seguindo' : 'Mostrar onde'}</button>` : ''}</div>`; };

const VER = {
  historia(j) {
    const h = j.heroi, hi = h.hist, c = Math.min(7, capitulo(hi)), v = velasAcesas(hi), p = proximoPasso(h); let t = `<div class="velas" aria-label="Velas acesas na mesa: ${v.filter(Boolean).length} de 7">${[...VELAS, ['', '']].map(([, n], i) => `<span class="${(i < 6 ? v[i] : hi.feitas.c7_cadeira) ? 'acesa' : ''}" title="${(i < 6 ? v[i] : hi.feitas.c7_cadeira) ? esc(n || h.nome) : '???'}">${icone('Flame')}</span>`).join('')}</div>`;
    if (p?.cedo) t += `<p class="nota">${esc(p.texto)}. Estranhos, tesouros, hordas e as missões da guilda ajudam a chegar lá.</p>`;
    for (let k = c; k >= 0; k--) { const l = HISTORIA.filter((m) => m.cap === k), at = l.filter((m) => hi.ativas[m.id]), ab = l.filter((m) => liberada(hi, m)), fe = l.filter((m) => hi.feitas[m.id]); if (!at.length && !ab.length && !fe.length) continue; t += `<h4><small>${CAPITULOS[k].sub}</small>${esc(CAPITULOS[k].nome)}</h4>${at.map((m) => ativa(j, m)).join('')}${ab.map((m) => aberta(j, m)).join('')}${fe.reverse().map(feita).join('')}`; }
    return `${t}<p class="nota"><i class="pt" style="--c:${CORES.principal}"></i>história <i class="pt" style="--c:${CORES.ligada}"></i>ligada à história: também é preciso fazer</p>`;
  },
  resgates(j) {
    const hi = j.heroi.hist, at = RESGATES.filter((m) => hi.ativas[m.id]), fe = RESGATES.filter((m) => hi.feitas[m.id]), ab = RESGATES.filter((m) => liberada(hi, m) && hi.achados.includes(`p_${m.de}`));
    return `<p class="nota">Gente em perigo na beira do caminho. Se alguém gritar por socorro, pare para ouvir: eles mostram onde é, você resolve e a gratidão vem com ouro e equipamento.</p><p class="pontos">${fe.length} de ${RESGATES.length} pessoas salvas</p>${at.map((m) => ativa(j, m)).join('')}${ab.map((m) => aberta(j, m)).join('')}${fe.reverse().map(feita).join('') || (at.length || ab.length ? '' : '<p class="vazio">Ninguém pediu ajuda ainda. Ande pelas estradas e fique de ouvido.</p>')}`;
  },
  estranhos(j) {
    const hi = j.heroi.hist, at = ESTRANHOS.filter((m) => hi.ativas[m.id]), fe = ESTRANHOS.filter((m) => hi.feitas[m.id]), arcos = [...new Set(ESTRANHOS.map((m) => m.arco))], fechados = arcos.filter((a) => ESTRANHOS.filter((m) => m.arco === a).every((m) => hi.feitas[m.id])).length, ab = ESTRANHOS.filter((m) => liberada(hi, m) && hi.achados.includes(`p_${m.de}`));
    return `<p class="nota">Gente esquisita espalhada pelo mundo. Não tem nada a ver com a história: é só XP, ouro e vergonha alheia. Procure o <b style="color:${CORES.estranho}">?</b> roxo no mapa.</p><p class="pontos">${fe.length} de ${ESTRANHOS.length} missões · ${fechados} de ${arcos.length} histórias completas</p>${at.map((m) => ativa(j, m)).join('')}${ab.map((m) => aberta(j, m)).join('')}${fe.map(feita).join('')}`;
  },
  tesouros(j, e) {
    const hi = j.heroi.hist, at = TESOUROS.filter((m) => hi.ativas[m.id]), bo = TESOUROS.filter((m) => m.boato && !hi.ativas[m.id] && !hi.feitas[m.id]), fe = TESOUROS.filter((m) => hi.feitas[m.id]);
    return `${at.map((m) => { const et = etapaDe(hi, m.id); if (et.t !== 'cavar') return ativa(j, m); return `<div class="pergaminho"><h3>${esc(et.titulo)}</h3><canvas width="520" height="400" data-mapa="${m.id}"></canvas><p>${et.verso.map(esc).join('<br>')}</p></div><p class="sub">${esc(m.nome)}, parte ${hi.ativas[m.id].etapa + 1} de ${m.etapas.length}. O lugar não aparece no mapa do jogo: compare o desenho com o mundo, chegue perto e cave.</p>`; }).join('')}${bo.length ? `<h4>Boatos</h4>${bo.map((m) => `<div class="cart"><span class="quad" style="--cor:${CORES.tesouro}">${icone('CircleQuestionMark')}</span><div><p>${esc(m.boato)}</p><small>nível ${m.nivel}</small></div></div>`).join('')}` : ''}${fe.length ? `<h4>Achados</h4>${fe.map(feita).join('')}` : ''}`;
  },
  guilda(j) {
    const h = j.heroi; return `${h.missoes.map((m) => `<div class="cart ${m.feito >= m.n ? 'pronta' : ''}"><div><b>${esc(m.texto)}</b><div class="barra"><i style="width:${(m.feito / m.n) * 100}%"></i></div></div><span>${m.feito}/${m.n}</span></div>`).join('') || '<p class="vazio">Nenhuma. Pegue missões no mural, em frente à guilda.</p>'}<h4>Suas marcas</h4><dl class="nums"><dt>Inimigos derrotados</dt><dd>${num(h.abates)}</dd><dt>Quedas</dt><dd>${num(h.mortes)}</dd><dt>Melhor horda</dt><dd>onda ${h.recordeHorda}</dd><dt>Chefes vencidos</dt><dd>${Object.values(h.chefes).reduce((a, b) => a + b, 0)}</dd><dt>Lugares descobertos</dt><dd>${h.hist.achados.filter((x) => !x.startsWith('p_')).length}</dd></dl>`;
  },
  caderno(j) {
    const p = j.heroi.hist.paginas; return `<p class="nota">Alguém rasgou um caderno e o vento espalhou as folhas. Elas brilham de longe. Quem lê entende melhor o fim da história.</p><p class="pontos">${p.length} de ${PAGINAS.length} folhas</p>${PAGINAS.map((x, i) => (p.includes(i) ? `<details class="folha"><summary>${esc(x.titulo)}</summary><p>${esc(x.texto)}</p></details>` : `<div class="folha rasgada"><small>Folha ${i + 1} · viram voando perto de: ${esc(nomeDoLugar(x.x, x.z))}</small></div>`)).join('')}`;
  },
  bestiario(j) {
    const b = j.heroi.bestiario, l = Object.entries(INIMIGOS).filter(([k]) => b[k]), chip = (e, t) => `<span class="chip ${t}" style="--cor:${ELEMENTOS[e].cor}">${ELEMENTOS[e].nome}</span>`;
    return `<p class="nota">Bater com o que dói causa 40% a mais; com o que não dói, 35% a menos. Cada ficha se completa quando você acerta com o tipo certo ou derrota 8 deles.</p><div class="lista dupla">${l.map(([k, d]) => { const tudo = b[k].n >= (d.chefe ? 1 : 8), f = (d.fraco || []).filter((e) => tudo || b[k].d?.[e]), r = (d.forte || []).filter((e) => tudo || b[k].d?.[e]); return `<div class="cart bicho"><img alt="" data-bicho="${k}"><div><b>${esc(d.nome)}</b><small>${num(b[k].n)} ${b[k].n === 1 ? 'derrotado' : 'derrotados'}</small><p>${f.length ? `<small>Fraco contra</small> ${f.map((e) => chip(e, '')).join('')}` : ''}${r.length ? ` <small>Resiste a</small> ${r.map((e) => chip(e, 'nao')).join('')}` : ''}${!tudo && (f.length < (d.fraco || []).length || r.length < (d.forte || []).length) ? ' <small>ainda falta descobrir</small>' : ''}</p></div></div>`; }).join('') || '<p class="vazio">Lute com alguma coisa primeiro.</p>'}</div>`;
  },
};
export const DIARIO = {
  html(ui, j, e) { const n = (k) => ativas(j.heroi.hist).filter((m) => (k === 'historia' ? ['principal', 'ligada'].includes(m.tipo) : k === 'estranhos' ? m.tipo === 'estranho' : k === 'resgates' ? m.tipo === 'resgate' : m.tipo === 'tesouro')).length, ab = (e.aba ||= 'historia'); return `<div class="abas seis">${Object.entries(ABAS).map(([k, t]) => `<button data-a="aba" data-v="${k}" aria-pressed="${k === ab}">${t}${['historia', 'estranhos', 'tesouros'].includes(k) && n(k) ? `<em>${n(k)}</em>` : ''}</button>`).join('')}</div>${VER[ab](j, e)}`; },
  depois(ui, j, e, c) {
    for (const cv of c.querySelectorAll('[data-mapa]')) desenharTesouro(cv, ui.mapa, etapaDe(j.heroi.hist, cv.dataset.mapa));
    const l = [...c.querySelectorAll('[data-bicho]')], passo = () => { const i = l.shift(); if (!i?.isConnected) return; i.src = fotoDe(`bicho|${i.dataset.bicho}`, () => { const b = criarInimigo(i.dataset.bicho); for (let k = 0; k < 6; k++) b.animar(0.05, { vel: 0 }); return b.grupo; }, { lado: 128, giro: 0.55 }); setTimeout(passo, 0); }; passo();
  },
  acoes: { aba: (ui, j, e, v) => { e.aba = v; ui.corpo.scrollTop = 0; }, seguir: (ui, j, e, v) => { const h = j.heroi.hist; h.segue = h.segue === v ? null : v; ui.sujo = true; }, vermapa: (ui, j, e) => { e.aba = 'tesouros'; } },
};
/** O mapa rasgado: um pedaco do mundo passado a lapis, com um X. Nao diz onde fica: quem conhece a regiao reconhece. */
function desenharTesouro(cv, mapa, e) {
  if (!mapa || !e) return; const g = cv.getContext('2d'), W = cv.width, H = cv.height, esc2 = 4.2, sx = Math.sin(e.x * 3.7) * 22, sz = Math.cos(e.z * 2.3) * 16, cx = e.x + sx, cz = e.z + sz, w = W / esc2, h = H / esc2, P = (x, z) => [W / 2 + (x - cx) * esc2 * 0.5 * 2 / 2, H / 2 + (z - cz) * esc2 * 0.5];
  g.fillStyle = '#e4cf9f'; g.fillRect(0, 0, W, H); g.drawImage(mapa, cx / 2 + 210 - w / 2, cz / 2 + 210 - h / 2, w, h, 0, 0, W, H); const img = g.getImageData(0, 0, W, H), d = img.data, L = new Float32Array(W * H); for (let i = 0; i < W * H; i++) L[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, b = x > 1 && y > 1 ? Math.abs(L[i] - L[i - 2]) + Math.abs(L[i] - L[i - 2 * W]) : 0, borda = Math.min(1, Math.min(x, y, W - x, H - y) / 46), gr = ((x * 7 + y * 13) % 11) - 5, k = 0.82 + (L[i] / 255) * 0.24 - Math.min(0.4, b / 55); d[i * 4] = Math.min(255, (228 + gr) * k * (0.72 + 0.28 * borda)); d[i * 4 + 1] = (207 + gr) * k * (0.66 + 0.34 * borda); d[i * 4 + 2] = (160 + gr) * k * (0.6 + 0.4 * borda); } g.putImageData(img, 0, 0);
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#5a3a1e'; g.fillStyle = '#5a3a1e'; g.lineWidth = 3;
  for (const m of MARCOS) { if (Math.abs(m.x - cx) > w || Math.abs(m.z - cz) > h) continue; const [x, y] = P(m.x, m.z); if (x < 14 || y < 14 || x > W - 14 || y > H - 14) continue; RABISCO[m.peca]?.(g, x, y); }
  const [x, y] = P(e.x, e.z); g.strokeStyle = '#a3241c'; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 12, y - 11); g.lineTo(x + 12, y + 12); g.moveTo(x + 13, y - 12); g.lineTo(x - 12, y + 11); g.stroke();
}
const traco = (g, ...ps) => { g.beginPath(); ps.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }, volta = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
const RABISCO = {
  pedra_runa: (g, x, y) => { traco(g, [x - 8, y + 15], [x - 6, y - 12], [x + 1, y - 18], [x + 7, y - 9], [x + 8, y + 15], [x - 8, y + 15]); traco(g, [x + 3, y - 9], [x - 3, y - 1], [x + 3, y - 2], [x - 2, y + 7]); },
  espantalho: (g, x, y) => { traco(g, [x, y + 16], [x, y - 8]); traco(g, [x - 14, y - 2], [x + 14, y - 2]); volta(g, x, y - 13, 6); traco(g, [x - 10, y - 18], [x + 10, y - 18]); }, moinho: (g, x, y) => { traco(g, [x - 9, y + 18], [x - 6, y - 6], [x + 6, y - 6], [x + 9, y + 18], [x - 9, y + 18]); traco(g, [x - 16, y - 22], [x + 16, y + 10]); traco(g, [x + 16, y - 22], [x - 16, y + 10]); },
  arvore_oca: (g, x, y) => { traco(g, [x - 10, y + 16], [x - 7, y - 6], [x + 7, y - 6], [x + 10, y + 16]); volta(g, x, y - 14, 13); volta(g, x, y + 7, 4); }, estatua_guris: (g, x, y) => { for (let i = -3; i < 4; i++) { volta(g, x + i * 9, y - 4, 3.4); traco(g, [x + i * 9, y], [x + i * 9, y + 11]); } }, totem_cobra: (g, x, y) => { g.beginPath(); g.moveTo(x, y + 16); g.bezierCurveTo(x - 18, y + 6, x + 18, y - 2, x, y - 10); g.stroke(); volta(g, x + 2, y - 14, 5); },
  arco_pedra: (g, x, y) => { g.beginPath(); g.moveTo(x - 15, y + 15); g.lineTo(x - 15, y); g.arc(x, y, 15, Math.PI, 0); g.lineTo(x + 15, y + 15); g.stroke(); }, boneco_neve: (g, x, y) => { volta(g, x, y, 4); volta(g, x, y - 6, 2.6); }, navio: (g, x, y) => { traco(g, [x - 22, y], [x - 14, y + 13], [x + 14, y + 13], [x + 24, y - 4], [x - 22, y]); traco(g, [x, y], [x, y - 24], [x + 13, y - 11], [x, y - 7]); }, farol: (g, x, y) => { traco(g, [x - 8, y + 18], [x - 5, y - 14], [x + 5, y - 14], [x + 8, y + 18], [x - 8, y + 18]); volta(g, x, y - 18, 4); traco(g, [x + 8, y - 18], [x + 22, y - 23]); },
  barco: (g, x, y) => traco(g, [x - 14, y], [x - 8, y + 9], [x + 8, y + 9], [x + 14, y], [x - 14, y]), fogueira: (g, x, y) => { traco(g, [x - 8, y + 8], [x + 8, y + 3]); traco(g, [x + 8, y + 8], [x - 8, y + 3]); traco(g, [x - 5, y], [x, y - 12], [x + 5, y]); }, tenda_vidente: (g, x, y) => traco(g, [x - 13, y + 10], [x, y - 13], [x + 13, y + 10], [x - 13, y + 10]), mesa_sete: (g, x, y) => volta(g, x, y, 9), palco: (g, x, y) => { g.strokeRect(x - 14, y - 6, 28, 13); }, casa: (g, x, y) => { g.strokeRect(x - 9, y - 4, 18, 14); traco(g, [x - 13, y - 3], [x, y - 15], [x + 13, y - 3]); },
};

/** Tudo que o mapa mostra da historia: [{ x, z, cor, s, r, borda }]. */
export function marcadores(j, perto = 1e9) {
  const h = j.heroi, hi = h.hist, l = [], e = j.eu; if (perto < 1e6 && zonaEm(e.x)?.porao) return j.porao.marcas(); for (const m of ativas(hi)) if (m.id !== hi.segue) for (const a of j.aventura.alvos(m.id)) l.push({ ...a, cor: CORES[m.tipo], s: '', fraco: true, nome: m.nome });
  for (const n of j.aventura.gente) { if (!visivel(hi, n.p)) continue; const s = j.aventura.sinal(n); if (!s) continue; const p = lugarDe(hi, n.p); if (Math.hypot(p.x - e.x, p.z - e.z) > perto) continue; const roxo = s.cor === CORES.estranho && !hi.achados.includes(`p_${n.id}`); l.push({ x: p.x, z: p.z, cor: s.cor, s: roxo ? '?' : s.s, nome: roxo ? '' : n.nome, gente: true }); }
  if (hi.feitas.m_doma1 || hi.ativas.m_doma1) for (const m of MASCOTES) if (h.nivel >= m.nivel && !temMascote(h, m.id) && Math.hypot(m.x - e.x, m.z - e.z) <= perto) l.push({ x: m.x, z: m.z, cor: m.cor, s: '♥\uFE0E' });
  for (const a of j.aventura.alvos()) l.push({ ...a, cor: CORES[MISSOES.get(hi.segue)?.tipo] || CORES.principal, s: '', borda: true, alvo: true }); if (j.marca && !zonaEm(e.x)) l.push({ x: j.marca.x, z: j.marca.z, cor: '#ff7ab0', s: '⚑\uFE0E', borda: true, marca: true, nome: 'Sua bandeira' }); return l;
}
export const tipoDano = (base) => (TIPO_ARMA[base] ? ELEMENTOS[TIPO_ARMA[base]] : null);
export { TIPOS, PESSOAS, podeComecar, xpPara };
