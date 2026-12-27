// As festas do ano no Largo da Festa: calendario, a chuva de prendas, fitinhas, lojinha e o que vem de fora. Sem tela; festa.js poe na cena e telaFesta.js e o painel.
const { PI, abs, floor, hypot, max, min, round, sin, cos } = Math, TAU = PI * 2;
/** O largo fica ao norte da vila, no comeco do Pinheiral. `raio` e o da roda onde a chuva cai; o terreno e aplainado em volta (`calcular` em terreno.js). */
export const LARGO = { x: 52.5, z: -95, raio: 7.5 }, BARRACA = { x: LARGO.x + 12.5, z: LARGO.z - 4.1, r: -1.257 }, PALCO = { x: LARGO.x, z: LARGO.z - 11.4, r: 0 }, MASTROS = Array.from({ length: 10 }, (_, i) => { const a = (i + 0.5) * TAU / 10; return { x: LARGO.x + sin(a) * 10.4, z: LARGO.z + cos(a) * 10.4, a }; });
export const foraDoLargo = (x, z) => hypot(x - LARGO.x, z - LARGO.z);
/** `ate` e o primeiro dia que ja nao e dela: [mes, dia]. Uma festa comeca quando a outra acaba. */
const E = (nome, de, ate, cisma, x) => ({ nome, de, ate, cisma, ...x });
export const ESTACOES = {
  natal: E('Natal dos Guris', [12, 1], [1, 7], 'calmo', { grito: 'Feliz Natal!', chuva: 'Chuva de Presentes', dica: 'Os presentes descem devagar, de paraquedas. Aro vermelho é carvão: fuja!', bom: 'presente', ouro: 'estrela', ruim: 'carvao', chapeu: 'gorro_natal', enfeite: 'pinheirinho', cores: ['#e04a3c', '#3fae5a', '#ffd76a'] }),
  carnaval: E('Carnaval dos Guris', [1, 7], [3, 16], 'par', { grito: 'Olha o bloco!', chuva: 'Chuva de Serpentina', dica: 'Tudo cai em par: fique no meio e pegue os dois. Aro vermelho é balde de água: fuja!', bom: 'serpentina', ouro: 'pandeiro', ruim: 'balde', chapeu: 'coroa_folia', enfeite: 'bonecao', cores: ['#ff4f9a', '#ffcf3a', '#3ac0ff'] }),
  folhas: E('Festa das Folhas', [3, 16], [6, 1], 'vento', { grito: 'Lá vem o vento!', chuva: 'Chuva de Folhas', dica: 'O vento empurra: siga a sombra até ela parar. Aro vermelho é noz, e noz dói.', bom: 'folha', ouro: 'maca', ruim: 'noz', chapeu: 'chapeu_folhas', enfeite: 'monte_folhas', cores: ['#e8862e', '#c8402e', '#f2c040'] }),
  junina: E('São João dos Guris', [6, 1], [9, 1], 'pipoca', { grito: 'Olha a cobra! É mentira!', chuva: 'Chuva de Pipoca', dica: 'Se a pipoca cair no chão, ela pula mais uma vez. Aro vermelho é busca-pé: fuja!', bom: 'pipoca', ouro: 'milho_ouro', ruim: 'buscape', chapeu: 'chapeu_palha', enfeite: 'fogueira_junina', cores: ['#e8503a', '#f6c53a', '#3a8fd8'] }),
  flores: E('Festa das Flores', [9, 1], [10, 16], 'zigue', { grito: 'Abriu tudo!', chuva: 'Chuva de Flores', dica: 'As flores descem dançando de um lado para o outro. Aro vermelho é abelha: fuja!', bom: 'flor', ouro: 'girassol', ruim: 'abelha', chapeu: 'coroa_primavera', enfeite: 'arco_flores', cores: ['#ff8ab8', '#ffe06a', '#8ad05a'] }),
  saci: E('Festa do Saci', [10, 16], [12, 1], 'troca', { grito: 'Sumiu!', chuva: 'Chuva de Travessura', dica: 'No meio do caminho o Saci troca tudo de lugar. Aro vermelho é meia fedida: fuja!', bom: 'doce', ouro: 'gorro_saci', ruim: 'meia', chapeu: 'chapeu_abobora', enfeite: 'abobora_risonha', cores: ['#ff7a2a', '#8a4fd0', '#7ae05a'] }),
};
export const ORDEM_FESTAS = Object.keys(ESTACOES), N_FESTAS = ORDEM_FESTAS.length;
const num = (m, d) => m * 100 + d;
/** A festa de hoje, no relogio da pessoa. */
export function festaDe(quando = new Date()) { const n = num(quando.getMonth() + 1, quando.getDate()); return ORDEM_FESTAS.find((id) => { const a = num(...ESTACOES[id].de), b = num(...ESTACOES[id].ate); return a < b ? n >= a && n < b : n >= a || n < b; }); }
export function diasQueFaltam(id, quando = new Date()) { const [m, d] = ESTACOES[id].ate, y = quando.getFullYear(), hoje = new Date(y, quando.getMonth(), quando.getDate()); let f = new Date(y, m - 1, d); if (f <= hoje) f = new Date(y + 1, m - 1, d); return round((f - hoje) / 864e5); }
/** O ultimo dia da festa: [mes, dia]. */
export function ultimoDia(id) { const [m, d] = ESTACOES[id].ate, q = new Date(2027, m - 1, d - 1); return [q.getMonth() + 1, q.getDate()]; }
export const proxima = (id) => ORDEM_FESTAS[(ORDEM_FESTAS.indexOf(id) + 1) % N_FESTAS];

// ---------------------------------------------------------------- a chuva
export const DURA = 44, PEGA = 1.05, ALTO = 11, COMBO = 6, MAX_X = 3, VALE = { bom: 1, ouro: 5, ruim: -3 };
const CISMA = { calmo: { q: 2.5, ritmo: 1 }, par: { q: 1.9, ritmo: 1.14 }, vento: { q: 2.4, ritmo: 1.05 }, pipoca: { q: 1.8, ritmo: 1.2 }, zigue: { q: 2.4, ritmo: 1.08 }, troca: { q: 2.5, ritmo: 1.16 } };
const sorte = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Tudo o que cai numa rodada, igual para todo mundo que usa a mesma semente: { n, t (hora de tocar o chao), q (quanto demora caindo), x, z, k }. */
export function roteiro(id, semente) {
  const C = CISMA[ESTACOES[id].cisma], cisma = ESTACOES[id].cisma, r = sorte(semente), l = [], R = LARGO.raio - 0.9; let x = 0, z = 0, t = 3.2, i = 0;
  const cabe = (px, pz) => hypot(px, pz) <= R, poe = (k, t, x, z, extra) => { l.push({ n: l.length, k, t, x, z, q: C.q * (1 - 0.25 * (t / DURA)), ...extra }); };
  while (t < DURA) {
    const passo = (1.12 - 0.44 * (t / DURA)) * C.ritmo, vai = passo * (2.9 + r() * 2.9); let a = r() * TAU, nx, nz, v = 0; do { nx = x + sin(a) * vai; nz = z + cos(a) * vai; a += 0.7; } while (!cabe(nx, nz) && v++ < 12); if (!cabe(nx, nz)) { nx *= 0.4; nz *= 0.4; }
    const k = i % 9 === 8 ? 'ouro' : 'bom', giro = r() * TAU, extra = cisma === 'vento' ? { a: r() * TAU, f: 2.2 + r() * 1.6 } : cisma === 'zigue' ? { a: giro, f: 1.5 + r() * 0.7 } : cisma === 'troca' ? { dx: sin(giro) * 2.6, dz: cos(giro) * 2.6 } : cisma === 'pipoca' ? { px: sin(giro) * 1.7, pz: cos(giro) * 1.7 } : {};
    poe(k, t, nx, nz, extra); if (cisma === 'par') poe('bom', t, nx + sin(giro) * 1.5, nz + cos(giro) * 1.5, {});
    if (t > 7 && r() < 0.22 + 0.4 * (t / DURA)) { const b = r() * TAU, d = 2.7 + r() * 1.5; poe('ruim', t - 0.25 + r() * 0.5, nx + sin(b) * d, nz + cos(b) * d, {}); } x = nx; z = nz; t += passo; i++;
  }
  return l;
}
/** Onde a coisa esta agora, contado do meio do largo: { x, z, y }. A sombra fica embaixo dela. */
export function onde(g, t) {
  if (g.pulou) { const k = min(1, (t - g.t) / 0.85); return { x: g.x + g.px * k, z: g.z + g.pz * k, y: 4 * 1.9 * k * (1 - k) }; }
  const k = max(0, min(1, 1 - (g.t - t) / g.q)), falta = 1 - k; let x = g.x, z = g.z; if (g.f && g.dx === undefined) { const o = sin(falta * PI * 2.2) * g.f * min(1, falta * 2.4) * 0.8 + (g.vento ?? 0); x += sin(g.a) * o; z += cos(g.a) * o; } if (g.dx !== undefined && k < 0.5) { x += g.dx; z += g.dz; } return { x, z, y: ALTO * falta };
}
/** Uma rodada, do ponto de vista de uma pessoa. `passo` recebe onde ela esta, contado do meio do largo. */
export class Chuva {
  constructor(id, semente) { this.id = id; this.t = 0; this.l = roteiro(id, semente); this.total = this.l.filter((g) => g.k !== 'ruim').length; this.pontos = 0; this.seguida = 0; this.pegou = 0; this.levou = 0; this.i = 0; this.vivos = []; this.fim = false; }
  get vezes() { return min(MAX_X, 1 + floor(this.seguida / COMBO)); }
  get falta() { return max(0, DURA + 1.2 - this.t); }
  passo(dt, p) {
    const e = []; if (this.fim) return e; this.t += dt; while (this.i < this.l.length && this.l[this.i].t - this.l[this.i].q <= this.t) { this.vivos.push(this.l[this.i++]); e.push({ e: 'nasceu', g: this.vivos.at(-1) }); }
    for (const g of [...this.vivos]) {
      const o = onde(g, this.t); if (p && o.y < 1.7 && hypot(o.x - p.x, o.z - p.z) < PEGA) { this._sai(g); if (g.k === 'ruim') { this.levou++; this.seguida = 0; const v = min(3, this.pontos); this.pontos -= v; e.push({ e: 'ruim', g, v, o }); } else { this.pegou++; this.seguida++; const v = VALE[g.k] * this.vezes; this.pontos += v; e.push({ e: g.k, g, v, o }); } continue; }
      if (this.t < g.t) continue; if (g.px !== undefined && g.k !== 'ruim' && !g.pulou) { g.pulou = true; e.push({ e: 'quica', g, o }); continue; } if (g.pulou && this.t < g.t + 0.85) continue;
      this._sai(g); if (g.k !== 'ruim') this.seguida = floor(this.seguida / 2); e.push({ e: 'caiu', g, o });
    }
    if (this.t >= DURA + 1.2 && !this.vivos.length) { this.fim = true; e.push({ e: 'fim' }); } return e;
  }
  _sai(g) { this.vivos.splice(this.vivos.indexOf(g), 1); }
}

// ---------------------------------------------------------------- fitinhas e lojinha
export const CHEIAS = 5, TETO_FITAS = 9999;
/** Quantas fitinhas a rodada rende; `n` e quantas ja jogou hoje. */
export const fitasDe = (pontos, n = 0) => { const v = min(22, floor(pontos / 5)); return v < 1 ? 0 : n < CHEIAS ? v + (n === 0 ? 6 : 0) : max(1, round(v / 4)); };
export const LOJA = {
  chapeu: { preco: 90, unico: true }, enfeite: { preco: 45, max: 6 }, foguetes: { preco: 8, n: 5 }, caixa: { preco: 25 },
};
export const festaNova = () => ({ fitas: 0, fog: 0, foi: {}, rec: {}, tem: {}, dia: { d: 0, n: 0 } });
export const diaDaFesta = (quando = new Date()) => num(quando.getMonth() + 1, quando.getDate());
export function jogadasHoje(h, dia) { const d = h.festa.dia; if (d.d !== dia) { d.d = dia; d.n = 0; } return d.n; }
/** Fecha a rodada: guarda recorde e fitinhas. Devolve { fitas, recorde }. */
export function acabou(h, id, pontos, dia) { const f = h.festa, fitas = fitasDe(pontos, jogadasHoje(h, dia)), recorde = pontos > (f.rec[id] || 0); if (pontos < 1) return { fitas: 0, recorde: false }; f.dia.n++; f.foi[id] = min(999, (f.foi[id] || 0) + 1); if (recorde) f.rec[id] = pontos; f.fitas = min(TETO_FITAS, f.fitas + fitas); return { fitas, recorde }; }
export const temNaLoja = (h, id, o) => (o === 'chapeu' ? !!h.festa.tem[id] : o === 'enfeite' ? (h.festa.tem[`e_${id}`] || 0) >= LOJA.enfeite.max : false);
/** Paga na lojinha. Devolve true se deu; quem entrega e o painel. */
export function pagar(h, id, o) { const l = Object.hasOwn(LOJA, o) && LOJA[o], f = h.festa; if (!l || !Object.hasOwn(ESTACOES, id) || f.fitas < l.preco || temNaLoja(h, id, o)) return false; f.fitas -= l.preco; if (o === 'chapeu') f.tem[id] = 1; if (o === 'enfeite') f.tem[`e_${id}`] = (f.tem[`e_${id}`] || 0) + 1; if (o === 'foguetes') f.fog = min(999, f.fog + l.n); return true; }
/** Quem cai deixa fitinha: comum de vez em quando, forte sempre. */
export const fitaDaLuta = (d, rnd = Math.random) => (d.chefe ? 4 : d.elite ? 1 : rnd() < 0.09 ? 1 : 0);
export function festaValida(v) {
  const n = (x, m) => (Number.isFinite(x) ? max(0, min(m, floor(x))) : 0), r = festaNova(), o = (x) => (x && typeof x === 'object' ? x : {}); if (!v || typeof v !== 'object') return r; r.fitas = n(v.fitas, TETO_FITAS); r.fog = n(v.fog, 999);
  for (const id of ORDEM_FESTAS) { const a = n(o(v.foi)[id], 999), b = n(o(v.rec)[id], 999), c = n(o(v.tem)[id], 1), e = n(o(v.tem)[`e_${id}`], LOJA.enfeite.max); if (a) r.foi[id] = a; if (b) r.rec[id] = b; if (c) r.tem[id] = 1; if (e) r.tem[`e_${id}`] = e; }
  r.dia = { d: n(o(v.dia).d, 1231), n: n(o(v.dia).n, 999) }; return r;
}
export const foguetesDaRede = (d) => (Array.isArray(d) && d.length === 3 && d.every(Number.isFinite) && abs(d[0]) < 5000 && abs(d[1]) < 5000 && d[2] >= 0 && d[2] < 1e6 ? [d[0], d[1], floor(d[2])] : null);
