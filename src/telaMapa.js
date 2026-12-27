// O mapa: arrasta com o dedo ou o mouse, aproxima com pinca, roda ou botao. Terra, mar, ilhas e a nevoa do que ainda nao foi visto (atlas.js).
import { POLEIROS, TOTAL_PENAS, penasDe } from './alto.js';
import { MARCAS, N, boatos, explorado, quadros, visto } from './atlas.js';
import { IMOVEIS, temCasa } from './casas.js';
import { ARENA, LUGARES } from './dados.js';
import { marcadores } from './diario.js';
import { MARCOS, noFundo } from './historia/lugares.js';
import { LISTA_ZONAS, zonaEm } from './zonas.js';
import { icone } from './icones.js';
import { GARRAFAS, ILHAS, MAR, PEDRAS_MAR, PORTO, RONDAS, noMar } from './ilhas.js';
import { ilhasDe } from './missoes.js';
import { desenharIlha } from './mundo.js';
import { REGIOES } from './regioes.js';
import { limitar } from './regras.js';
import { CASAS, dentroDeCasa } from './terreno.js';

const BORDA = MAR + 40, FONTE = '"Baloo 2 Variable", sans-serif', MARES = [['Mar do Poente', -690, 80], ['Mar do Nascente', 640, -90], ['Mar Gelado', 40, -560], ['Mar Quente', 60, 520]];
const nevoa = document.createElement('canvas'); nevoa.width = nevoa.height = N; let pintada = null;
/** Uma quadricula por pixel: na hora de esticar, o proprio navegador amacia a beira da nevoa. */
function pintarNevoa(a) {
  if (pintada === a.m) return nevoa; pintada = a.m; const g = nevoa.getContext('2d'), im = g.createImageData(N, N), v = quadros(a), meio = N / 2;
  for (let k = 0; k < v.length; k++) { const i = k % N, j = Math.floor(k / N), terra = Math.max(Math.abs(i + 0.5 - meio), Math.abs(j + 0.5 - meio)) < 8; im.data.set([19, 28, 43, v[k] ? 0 : terra ? 132 : 236], k * 4); } g.putImageData(im, 0, 0); return nevoa;
}
const onde = (j) => (noFundo(j.eu.x) ? { x: 0, z: 0 } : dentroDeCasa(j.eu.x) ? j.foraDaCasa() : zonaEm(j.eu.x)?.porta || j.eu);
const pct = (v) => `${v > 0 && v < 0.01 ? '<1' : Math.floor(v * 100 + 1e-6)}%`;

export const PAINEL_MAPA = {
  html(ui, j) {
    const h = j.heroi, x = explorado(h.atlas), prox = MARCAS[h.atlas.p], bt = (a, v, t, i = '') => `<button class="bt" data-a="${a}" data-v="${v}" ${i ? `aria-label="${t}" title="${t}"` : ''}>${i ? icone(i) : t}</button>`, linha = (n, v) => `<span class="medida"><small>${n} <b>${pct(v)}</b></small><s><i style="width:${(v * 100).toFixed(1)}%"></i></s></span>`;
    return `<div class="mapa-j"><canvas class="mapao" aria-label="Mapa do mundo"></canvas><div class="mapa-z">${bt('mapaZoom', 1.6, 'Aproximar', 'Plus')}${bt('mapaZoom', 0.625, 'Afastar', 'Minus')}</div></div><div class="mapa-l"><div class="bts">${bt('mapaVer', 'eu', 'Você')}${bt('mapaVer', 'terra', 'Terra')}${bt('mapaVer', 'mar', 'Tudo')}</div><div class="medidas">${linha('Terra', x.terra)}${linha('Mar', x.mar)}${linha('Ilhas', ilhasDe(h.hist).length / ILHAS.length)}${linha('Penas', penasDe(h.alto) / TOTAL_PENAS)}</div><p class="nota">${prox ? `Você já viu <b>${pct(x.tudo)}</b> do mundo. Prêmio em <b>${prox}%</b>.` : 'Você já viu o mundo inteiro!'} Toque no mapa para fincar uma bandeira e seguir até lá.</p><p class="nota legenda"><span><i class="pt" style="--c:#6fd8ff"></i>Portal ativo</span> <span><i class="pt" style="--c:#e0485c"></i>Chefe</span> <span><i class="pt" style="--c:#c98a3a"></i>Arena</span> <span><i class="pt" style="--c:#8fe08a"></i>Sua casa</span> <span><i class="pt" style="--c:#ffd24a"></i>Objetivo</span> <span><b style="color:#ff7ab0">⚑</b> sua bandeira</span> <span><b style="color:#fff">?</b> boato de ilha</span> <span><b style="color:#ffd24a">!</b> história</span> <span><b style="color:#7cc0ff">!</b> ligada à história</span> <span><b style="color:#cf95ff">?</b> estranhos e doidos</span> <span><b style="color:#ff9ad0">♥</b> bicho para domar</span> <span><b style="color:#ffcf4a">◆</b> pena dourada</span> <span><b style="color:#d8432f">◆</b> poleiro</span></p></div>`;
  },
  acoes: {
    mapaVer: (ui, j, e, v) => { const q = onde(j); Object.assign(e, v === 'eu' ? { x: q.x, z: q.z, k: null } : v === 'terra' ? { x: 0, z: 0, k: 'terra' } : { x: 0, z: 0, k: 'mar' }); e.pinta?.(); return false; },
    mapaZoom: (ui, j, e, v) => { e.zoom?.(+v); return false; },
  },
  depois(ui, j, e, c) {
    const cv = c.querySelector('.mapao'), cx = cv.parentElement, dpr = Math.min(2, devicePixelRatio || 1), h = j.heroi, eu = onde(j); if (e.x === undefined) { e.x = eu.x; e.z = eu.z; }
    let w = 0, a = 0, pedido = 0; const menor = () => Math.min(w, a), kMin = () => menor() / (BORDA * 2);
    const ajusta = () => { if (typeof e.k !== 'number') e.k = e.k === 'terra' ? menor() / 860 : e.k === 'mar' ? kMin() : menor() / (noMar(eu.x, eu.z) ? 760 : 520); e.k = limitar(e.k, kMin(), 2.6); const mx = Math.max(0, BORDA - w / 2 / e.k), mz = Math.max(0, BORDA - a / 2 / e.k); e.x = limitar(e.x, -mx, mx); e.z = limitar(e.z, -mz, mz); };
    const pinta = () => { pedido = 0; if (!cv.isConnected) return; if (cx.clientWidth !== w || cx.clientHeight !== a) { w = cx.clientWidth; a = cx.clientHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(a * dpr); } if (!w || !a) return; ajusta(); if (desenhar(cv.getContext('2d'), ui, j, e, w, a, dpr)) pede(); }, pede = () => { pedido ||= requestAnimationFrame(pinta); };
    e.pinta = pede; e.zoom = (f, px = w / 2, py = a / 2) => { const k0 = e.k; e.k = limitar(k0 * f, kMin(), 2.6); e.x += (px - w / 2) * (1 / k0 - 1 / e.k); e.z += (py - a / 2) * (1 / k0 - 1 / e.k); pede(); };
    const dedos = new Map(); let andou = 0, em = 0, antes = 0; const lugar = (v) => { const r = cv.getBoundingClientRect(); return [v.clientX - r.left, v.clientY - r.top]; }, vao = () => { const [p, q] = [...dedos.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]); };
    cv.addEventListener('pointerdown', (v) => { try { cv.setPointerCapture(v.pointerId); } catch { /* evento de teste */ } if (!dedos.size) { andou = 0; em = performance.now(); } else andou = 99; dedos.set(v.pointerId, lugar(v)); if (dedos.size === 2) antes = vao(); v.preventDefault(); });
    cv.addEventListener('pointermove', (v) => { const d = dedos.get(v.pointerId); if (!d) return; const [x, y] = lugar(v), dx = x - d[0], dy = y - d[1]; andou += Math.abs(dx) + Math.abs(dy); dedos.set(v.pointerId, [x, y]); if (dedos.size === 1 && andou < 6) return; e.x -= dx / e.k / dedos.size; e.z -= dy / e.k / dedos.size; if (dedos.size === 2) { const n = vao(), [p, q] = [...dedos.values()]; if (antes > 8) e.zoom(n / antes, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); antes = n; } pede(); });
    const solta = (v) => { const d = dedos.get(v.pointerId); if (!d) return; dedos.delete(v.pointerId); if (v.type === 'pointerup' && !dedos.size && andou < 9 && performance.now() - em < 500) { const x = e.x + (d[0] - w / 2) / e.k, z = e.z + (d[1] - a / 2) / e.k; j.aventura.bandeira(j.marca && Math.hypot(j.marca.x - x, j.marca.z - z) * e.k < 22 ? null : { x, z }); pede(); } };
    cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta); cv.addEventListener('wheel', (v) => { v.preventDefault(); const [x, y] = lugar(v); e.zoom(Math.exp(-limitar(v.deltaY, -240, 240) * 0.0022), x, y); }, { passive: false }); pinta();
  },
};

/** Devolve true quando ainda falta desenhar alguma ilha (uma por quadro, para nao travar). */
function desenhar(g, ui, j, e, w, a, dpr) {
  const h = j.heroi, k = e.k, X = (x) => (x - e.x) * k + w / 2, Z = (z) => (z - e.z) * k + a / 2, cabe = (x, z, m = 60) => { const p = X(x), q = Z(z); return p > -m && q > -m && p < w + m && q < a + m; }, perto = k > 0.42, F = limitar(0.78 + k * 0.26, 0.82, 1.2); let falta = false;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = true; g.fillStyle = '#131c2b'; g.fillRect(0, 0, w, a); g.fillStyle = '#2c6a92'; g.fillRect(X(-MAR), Z(-MAR), MAR * 2 * k, MAR * 2 * k);
  g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1; g.beginPath(); for (let q = -MAR; q <= MAR; q += 190) { g.moveTo(X(q), Z(-MAR)); g.lineTo(X(q), Z(MAR)); g.moveTo(X(-MAR), Z(q)); g.lineTo(X(MAR), Z(q)); } g.stroke();
  if (ui.mapa) g.drawImage(ui.mapa, X(-420), Z(-420), 840 * k, 840 * k); g.fillStyle = '#6f7480'; for (const p of PEDRAS_MAR) if (cabe(p.x, p.z)) { g.beginPath(); g.arc(X(p.x), Z(p.z), Math.max(1, p.raio * p.esc * k), 0, 7); g.fill(); }
  const achadas = new Set(ilhasDe(h.hist).map((i) => i.id)); for (const i of ILHAS) if (cabe(i.x, i.z, i.ext * k) && (achadas.has(i.id) || visto(h.atlas, i.x, i.z) || visto(h.atlas, i.x + i.raio, i.z) || visto(h.atlas, i.x - i.raio, i.z) || visto(h.atlas, i.x, i.z + i.raio) || visto(h.atlas, i.x, i.z - i.raio))) { if (!i.desenho && falta) continue; if (!i.desenho) falta = true; const d = desenharIlha(i); g.drawImage(d, X(i.x - i.ext), Z(i.z - i.ext), i.ext * 2 * k, i.ext * 2 * k); }
  g.drawImage(pintarNevoa(h.atlas), X(-MAR), Z(-MAR), N * 50 * k, N * 50 * k); g.strokeStyle = 'rgba(240,220,184,.35)'; g.lineWidth = 2; g.strokeRect(X(-MAR), Z(-MAR), MAR * 2 * k, MAR * 2 * k);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const T = (t, x, y, cor, tam = 14, peso = 700) => { tam *= F; g.font = `${peso} ${tam}px ${FONTE}`; g.lineWidth = tam * 0.28; g.strokeStyle = 'rgba(20,14,10,.8)'; g.strokeText(t, x, y); g.fillStyle = cor; g.fillText(t, x, y); }, B = (x, z, r, cor) => { g.beginPath(); g.arc(X(x), Z(z), r * F, 0, 7); g.fillStyle = cor; g.fill(); g.lineWidth = 2; g.strokeStyle = '#1b1613'; g.stroke(); };
  if (k < 0.75) for (const [t, x, z] of MARES) if (cabe(x, z, 120)) { g.save(); g.globalAlpha = 0.6; T(t, X(x), Z(z), '#a9d8f0', 15); g.restore(); }
  if (perto) for (const r of Object.values(REGIOES)) { if (r.ilha || !r.mapa || !cabe(...r.mapa)) continue; g.save(); g.globalAlpha = 0.8; r.nome.split(/ (?=\S+$)/).forEach((t, i) => T(t, X(r.mapa[0]), Z(r.mapa[1]) + i * 13 * F, r.neve ? '#dff1ff' : '#f0f7d2', 12)); g.restore(); }
  if (k > 0.3) for (const p of POLEIROS) { if (!cabe(p.x, p.z, 8) || !visto(h.atlas, p.x, p.z)) continue; const tem = !p.pena || h.alto.penas.includes(p.id), x = X(p.x), y = Z(p.z), s = (tem ? 3 : 4.4) * F; g.globalAlpha = tem ? 0.55 : 1; g.beginPath(); g.moveTo(x, y - s * 1.5); g.lineTo(x + s, y); g.lineTo(x, y + s * 1.1); g.lineTo(x - s, y); g.closePath(); g.fillStyle = tem ? '#d8432f' : '#ffcf4a'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#1b1613'; g.stroke(); g.globalAlpha = 1; }
  const portal = (x, z, id) => B(x, z, 5.5, h.portais.includes(id) ? '#6fd8ff' : '#7a8794'), nivel = (n, x, y) => T(`nível ${n}`, x, y, n > h.nivel + 3 ? '#ff9a8a' : '#c8f0a8', 12);
  for (const l of LUGARES) { if (!cabe(l.x, l.z)) continue; if (l.chefe) B(l.x, l.z, 6.5, '#e0485c'); portal(l.portal.x, l.portal.z, l.id); const baixo = ['ruinas', 'goblins', 'brasa'].includes(l.id), x = X(l.x), y = Z(l.z); if (k > 0.26) T(l.nome, x, y + (baixo ? 21 : -13) * F, '#fff', 14.5); if (l.nivel && perto) nivel(l.nivel, x, y + (baixo ? 35 : 21) * F); }
  portal(PORTO.portal.x, PORTO.portal.z, 'porto'); if (k > 0.26) T(PORTO.nome, X(PORTO.x), Z(PORTO.z) - 13 * F, '#fff', 14.5);
  for (const i of ILHAS) if (achadas.has(i.id) && cabe(i.x, i.z, 120)) { portal(i.px, i.pz, i.id); T(i.nome, X(i.x), Z(i.z) + (k > 0.3 ? 0 : 16 * F), '#fff', k > 0.3 ? 14.5 : 12); if (k > 0.3) nivel(i.nivel, X(i.x), Z(i.z) + 15 * F); }
  for (const q of LISTA_ZONAS) if (h.hist.achados.includes(`l_${q.id}`)) { const p = q.porta; portal(p.x, p.z, q.id); if (k > 0.26) T(q.nome, X(p.x), Z(p.z) - 13 * F, q.voa ? '#e6f3ff' : '#a9f0ea', 13.5); if (k > 0.5) nivel(q.nivel, X(p.x), Z(p.z) + 20 * F); }
  for (const i of boatos(h, GARRAFAS)) if (cabe(i.x, i.z)) { T('?', X(i.x), Z(i.z) + 9, '#fff', 27, 800); if (k > 0.22) T('dizem que tem ilha', X(i.x), Z(i.z) + 25 * F, '#cfe6f5', 11.5, 600); }
  for (const q of RONDAS) if (q[6] && visto(h.atlas, q[0], q[1])) B(q[0], q[1], 6.5, '#e0485c');
  B(ARENA.x, ARENA.z, 6, '#c98a3a'); if (perto) T('Arena', X(ARENA.x), Z(ARENA.z) - 10 * F, '#ffdca0', 12.5); const c = CASAS[j.eu.lote]; B(c.x, c.z, 5, '#8fe08a'); for (const m of IMOVEIS) if (temCasa(h, m.id)) B(m.x, m.z, 5.5, '#8fe08a');
  for (const m of MARCOS) if (m.nome && h.hist.achados.includes(m.id) && k > 0.3) { const x = X(m.x), y = Z(m.z); g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = '#e8d6ae'; g.strokeStyle = '#1b1613'; g.lineWidth = 2; g.fillRect(-3.5, -3.5, 7, 7); g.strokeRect(-3.5, -3.5, 7, 7); g.restore(); if (k > 0.85) T(m.nome, x, y + 13 * F, '#e8d6ae', 11.5); }
  for (const m of marcadores(j)) { const x = X(m.x), y = Z(m.z); if (!cabe(m.x, m.z, 200)) continue; if (m.r) { g.beginPath(); g.arc(x, y, Math.max(9, m.r * k), 0, 7); g.fillStyle = `${m.cor}40`; g.fill(); g.lineWidth = 2; g.strokeStyle = m.cor; g.stroke(); } if (m.s) T(m.s, x, y + (m.marca ? 2 : 7), m.cor, m.marca ? 24 : 20, 800); else B(m.x, m.z, m.fraco ? 4.5 : 7, m.cor); }
  for (const o of j.outros.values()) if (!dentroDeCasa(o.x)) { const p = zonaEm(o.x)?.porta || o; B(p.x, p.z, 6, '#ffe08a'); T(o.info?.nome || '', X(p.x), Z(p.z) - 10 * F, '#ffe08a', 13); }
  const q = onde(j); g.save(); g.translate(X(q.x), Z(q.z)); g.rotate(Math.PI - j.eu.r); g.scale(0.85, 0.85); g.beginPath(); g.moveTo(0, -15); g.lineTo(10, 11); g.lineTo(0, 5); g.lineTo(-10, 11); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#1b1613'; g.stroke(); g.restore(); return falta;
}
