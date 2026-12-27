// Magia no jogo: a tela de desenhar a runa, o que cada feitico faz com os inimigos e as pedras que ensinam.
// Desenhou com o dedo ou o mouse, a magia sai na hora. O tempo quase para enquanto se desenha (so fora de sala).
import { som } from './audio.js';
import { etiqueta, teclasDe, toque } from './controles.js';
import { Feiticos, fitaRuna } from './feitico.js';
import { PEDRAS, noFundo } from './historia/lugares.js';
import { icone } from './icones.js';
import { jeitoComMagia, jeitoDe } from './afinidade.js';
import { MAGIAS, conhecidas, danoDoJeito, elogio, forcaMagia, grauDe, manaDaMagia, nivelDaMagia, recargaMagia, runaSvg, sabe } from './magias.js';
import { RUNAS, comprimento, reconhecer, repartir } from './runas.js';
import { config, salvarConfig } from './save.js';
import { altura, dentroDeCasa } from './terreno.js';

const { sin, cos, atan2, hypot, min, max, PI, random } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z), r2 = (v) => +v.toFixed(2);
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };

export class Magia {
  constructor(jogo) { this.j = jogo; this.fe = new Feiticos(jogo); this.vivas = []; this.vagos = []; this.pedras = []; this.traco = []; this.faiscas = []; this.aberta = false; this.aprende = null; }
  /** Monta a tela. Chamado uma vez, quando a interface nasce. */
  ligar(raiz) {
    const t = (this.tela = el(`<div id="magia" hidden role="dialog" aria-label="Desenhar magia"><canvas></canvas><div class="runas"></div><p class="diz" role="status"></p><button class="fecha" aria-label="Fechar">${icone('X')}</button></div>`)); raiz.append(t); this.cv = t.querySelector('canvas'); this.g = this.cv.getContext('2d'); this.diz = t.querySelector('.diz'); this.lista = t.querySelector('.runas');
    t.querySelector('.fecha').addEventListener('click', () => this.fechar()); this.lista.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) this.rapida(b.dataset.m); });
    const c = this.cv, onde = (e) => [e.clientX, e.clientY]; c.addEventListener('contextmenu', (e) => e.preventDefault());
    c.addEventListener('pointerdown', (e) => { if (this.dedo !== null && this.dedo !== undefined || this.sai) return; e.preventDefault(); this.dedo = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch { /* sem captura tambem desenha */ } this.traco = [onde(e)]; this.nasceu = performance.now(); });
    c.addEventListener('pointermove', (e) => { if (e.pointerId !== this.dedo) return; for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = onde(x), u = this.traco[this.traco.length - 1]; if (hypot(p[0] - u[0], p[1] - u[1]) > 2.5) { this.traco.push(p); if (random() < 0.5) this._faisca(p); } } });
    const solta = (e) => { if (e.pointerId !== this.dedo) return; this.dedo = null; this._terminou(); }; c.addEventListener('pointerup', solta); c.addEventListener('pointercancel', () => { this.dedo = null; this.traco = []; });
    this.j.ctl.magia = (c2) => this._tecla(c2);
  }
  get h() { return this.j.heroi; }

  // ================================================================ abrir, desenhar, fechar
  /** Pode conjurar agora? Devolve o motivo quando nao pode. */
  _nao() { const j = this.j, e = j.eu; if (!e.vivo || j.ui.aberto || j.emCena) return ' '; if (j.social.duelo) return 'No duelo só valem as habilidades da classe'; if (dentroDeCasa(e.x)) return 'Magia dentro de casa? Vai queimar o tapete'; return null; }
  alternar() { if (this.aberta) return this.fechar(); if (!conhecidas(this.h).length) return this.j.ui.aviso('Você ainda não sabe nenhuma magia. Fale com a Dona Zulmira, na tenda a noroeste da vila', 'ruim'); this.abrir(); }
  abrir(aprende = null) {
    const n = this._nao(); if (n) { if (n.trim()) this.j.ui.aviso(n, 'ruim'); return; } const j = this.j; j._paraColeta(); j.ctl.soltarTudo(); j.ctl.destravar(); this.aprende = aprende; this.aberta = true; this.sai = 0; this.traco = []; this.faiscas = []; this.erros = 0; this.dedo = null; this.t = 0; this.tela.hidden = false; this.tela.classList.toggle('aprende', !!aprende); document.body.classList.add('desenhando'); som('magia'); this._tamanho();
    this.lista.innerHTML = aprende ? '' : conhecidas(this.h).map((id, i) => `<button data-m="${id}" class="${jeitoComMagia(this.h, id) ? 'gosta' : ''}" style="--cor:${MAGIAS[id].cor}" aria-label="${MAGIAS[id].nome}">${runaSvg(id)}<span>${MAGIAS[id].nome}</span><u></u>${toque ? '' : `<kbd>${i + 1}</kbd>`}</button>`).join('');
    this._diga(aprende ? `Copie a ${MAGIAS[aprende].runa} num traço só, seguindo a luz` : toque ? 'Desenhe a runa com o dedo' : 'Segure o botão do mouse e desenhe a runa'); this._chips();
  }
  fechar() { if (!this.aberta) return; this.aberta = false; this.aprende = null; this.tela.hidden = true; document.body.classList.remove('desenhando'); this.j.ctl.soltarTudo(); if (config.travarMouse && this.j.ctl.livre()) this.j.ctl.prender(); }
  _diga(t, tipo = '') { this.diz.textContent = t; this.diz.className = `diz ${tipo}`; }
  _tecla(c) { if (!this.aberta) return false; if (c === 'Escape' || teclasDe('magia').includes(c)) { this.fechar(); return true; } const m = /^(?:Digit|Numpad)([1-9])$/.exec(c); if (m) { const id = conhecidas(this.h)[+m[1] - 1]; if (id && !this.aprende) this.rapida(id); return true; } return false; }
  _tamanho() { const r = min(2, devicePixelRatio || 1); if (this.cv.width !== Math.round(innerWidth * r) || this.cv.height !== Math.round(innerHeight * r)) { this.cv.width = Math.round(innerWidth * r); this.cv.height = Math.round(innerHeight * r); } this.esc = r; }
  /** Atalho sem desenho: sai com a forca normal, sem o bonus do capricho. */
  rapida(id) { if (this.sai || this.aprende) return; if (this.lancar(id, null)) { this.fechar(); } }
  /** Repete a ultima magia (ou lanca a runa pedida) sem abrir a tela. */
  repetir(qual) { const id = qual && sabe(this.h, qual) ? qual : this.ultima && sabe(this.h, this.ultima) ? this.ultima : conhecidas(this.h)[0]; if (!id) return this.alternar(); const n = this._nao(); if (n) { if (n.trim()) this.j.ui.aviso(n, 'ruim'); return; } this.lancar(id, null); }
  /** Onde o desenho de guia fica na tela, e de que tamanho. */
  _guia() { const t = min(innerHeight * 0.62, innerWidth * 0.52, 420); return { t, x: innerWidth / 2 - t / 2, y: innerHeight * 0.5 - t * 0.46 }; }
  _terminou() {
    const p = this.traco; if (p.length < 4 || comprimento(p) < 60) { this.traco = []; return; } const r = reconhecer(p), ap = this.aprende;
    if (ap) { const leva = jeitoComMagia(this.h, ap), ok = (r.id === ap && r.nota > (leva ? 0 : 0.15)) || (this.erros >= (leva ? 1 : 2) && (r.id === ap || r.perto === ap)) || this.erros >= (leva ? 3 : 5); if (!ok) { this.erros++; som('erro'); this._some(false); return this._diga(['Quase! Siga a bolinha de luz do começo ao fim', 'De novo, sem tirar o dedo no meio', 'Com calma: a pedra tem trezentos anos de paciência'][this.erros % 3], 'ruim'); } this._some(true, ap); this._diga(elogio(r.id === ap ? r.nota : 0), 'bom'); return this._aprendeu(ap); }
    if (!r.id) { som('erro'); this._some(false); return this._diga('Não reconheci esse desenho. Tente de novo, num traço só', 'ruim'); }
    if (!sabe(this.h, r.id)) { som('erro'); this._some(false); return this._diga(`Essa é a ${MAGIAS[r.id].runa}. Ache a pedra dela para aprender`, 'ruim'); }
    if (!this.lancar(r.id, r.nota)) return this._some(false); this._some(true, r.id); this._diga(`${MAGIAS[r.id].nome}: ${elogio(r.nota)}`, 'bom'); this.sai = performance.now() + (this.j.rede.online ? 180 : 320);
  }
  _some(ok, id = null) { this.fim = { p: this.traco, t: performance.now(), ok, cor: ok ? MAGIAS[id].cor : '#ff6a5a' }; if (ok) for (let i = 0; i < 26; i++) this._faisca(this.traco[Math.floor(random() * this.traco.length)], 3, MAGIAS[id].cor); this.traco = []; }
  _faisca(p, v = 1, cor = '#ffffff') { this.faiscas.push({ x: p[0], y: p[1], vx: (random() - 0.5) * 90 * v, vy: (random() - 0.7) * 90 * v, t: 0, d: 0.35 + random() * 0.4, cor }); if (this.faiscas.length > 90) this.faiscas.shift(); }
  _risca(p, cor, a, f = 1) { const g = this.g; if (p.length < 2) return; g.lineCap = g.lineJoin = 'round'; for (const [l, al, c] of [[26 * f, 0.16, cor], [13 * f, 0.4, cor], [5 * f, 1, '#fff']]) { g.globalAlpha = a * al; g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(p[p.length - 1][0], p[p.length - 1][1]); g.stroke(); } g.globalAlpha = 1; }
  _desenha(dt) {
    this._tamanho(); const g = this.g, W = innerWidth, H = innerHeight, agora = performance.now(); g.setTransform(this.esc, 0, 0, this.esc, 0, 0); g.clearRect(0, 0, W, H); this.t += dt;
    if (this.aprende) { // pontilhado e a bolinha que mostra por onde ir
      const q = this._guia(), p = RUNAS[this.aprende].map(([x, y]) => [q.x + x * q.t, q.y + y * q.t]), cor = MAGIAS[this.aprende].cor, l = repartir(p, 64); g.setLineDash([2, 15]); g.lineCap = 'round'; g.lineWidth = 7; g.strokeStyle = cor; g.globalAlpha = 0.85; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      if (this.dedo == null) { const k = (this.t / 2.6) % 1.25, i = min(63, Math.floor(k * 64)); if (k < 1.1) { for (let n = 0; n < 9; n++) { const o = l[max(0, i - n)]; g.globalAlpha = 0.9 - n * 0.1; g.fillStyle = n ? cor : '#fff'; g.beginPath(); g.arc(o[0], o[1], 13 - n, 0, 7); g.fill(); } g.globalAlpha = 1; } const c = l[0]; g.lineWidth = 3; g.strokeStyle = '#fff'; g.globalAlpha = 0.5 + 0.4 * sin(this.t * 5); g.beginPath(); g.arc(c[0], c[1], 20 + 3 * sin(this.t * 5), 0, 7); g.stroke(); g.globalAlpha = 1; }
    }
    if (this.fim) { const k = (agora - this.fim.t) / (this.fim.ok ? 380 : 420); if (k >= 1) this.fim = null; else this._risca(this.fim.p, this.fim.cor, 1 - k, this.fim.ok ? 1 + k * 1.2 : 1 - k * 0.4); } if (this.traco.length) this._risca(this.traco, this.aprende ? MAGIAS[this.aprende].cor : '#ffd98a', 1);
    this.faiscas = this.faiscas.filter((f) => (f.t += dt) < f.d); for (const f of this.faiscas) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; const k = 1 - f.t / f.d; g.globalAlpha = k; g.fillStyle = f.cor; g.beginPath(); g.arc(f.x, f.y, 3.4 * k, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  _chips() { const j = this.j; for (const b of this.lista.children) { const id = b.dataset.m, r = (j.eu.recargas[`m_${id}`] || 0) - j.t, tot = recargaMagia(id, grauDe(this.h, id)); b.style.setProperty('--cd', r > 0 ? r / tot : 0); b.querySelector('u').textContent = r > 0 ? Math.ceil(r) : ''; b.classList.toggle('semmana', j.eu.mana < manaDaMagia(this.h, id)); } }

  // ================================================================ aprender nas pedras
  /** O que da para fazer perto de uma pedra. */
  perto(por) { for (const p of Object.values(PEDRAS)) por({ x: p.x + sin(p.r) * 1.6, z: p.z + cos(p.r) * 1.6 }, 2.8, sabe(this.h, p.id) ? `Rever a ${MAGIAS[p.id].runa}` : `Copiar a ${MAGIAS[p.id].runa}`, () => this.tocar(p.id)); }
  tocar(id) { const M = MAGIAS[id], j = this.j; if (this.h.nivel < nivelDaMagia(this.h, id)) { som('erro'); return j.ui.aviso(`A ${M.runa} ainda dorme. Volte no nível ${nivelDaMagia(this.h, id)}`, 'ruim'); } if (sabe(this.h, id)) { this.pedras.find((p) => p.id === id).brilho = 1; som('runa'); return j.ui.abrir('habilidades', { aba: 'magias' }); } const p = PEDRAS[id]; j.eu.r = p.r + PI; j.cam.yaw = p.r + 0.35; this.abrir(id); }
  _aprendeu(id) {
    const j = this.j, p = PEDRAS[id], M = MAGIAS[id]; (this.h.magias ||= {})[id] = 0; this.ultima = id; this.sai = performance.now() + 420; j.apos(0.12, () => { this.fe.aprende(p, id, j.eu); som('raro'); j._agir('magiaG', 1.1, () => {}, { cor: M.cor }); }); j.apos(2, () => { som('nivel'); j.ui.banner(M.nome, `${M.runa} aprendida`); }); j.ui.marcar(); j.salvar(); j.apos(0.3, () => j.aventura.evento('aprender', id)); // ja conta: quem sair lancando na hora nao perde o lancamento
    j.apos(3.6, () => { if (!config.sabeMagia) j.ui.aviso(toque ? 'Toque no botão da runa e desenhe para lançar' : `Aperte ${etiqueta('magia') || 'a tecla de magia'} e desenhe a runa para lançar`, 'bom'); });
  }

  // ================================================================ lancar
  lancar(id, nota = null) {
    const j = this.j, e = j.eu, M = MAGIAS[id], g = grauDe(this.h, id), n = this._nao(), nega = (t) => { som('erro'); if (this.aberta) this._diga(t, 'ruim'); else j.ui.aviso(t, 'ruim'); return false; }; if (!g || (n && n !== ' ') || !e.vivo || e.dash || e.rola) return n && n !== ' ' ? nega(n) : false;
    const espera = (e.recargas[`m_${id}`] || 0) - j.t; if (espera > 0) return nega(`${M.nome}: espere ${Math.ceil(espera)} s`); const mana = manaDaMagia(this.h, id); if (e.mana < mana) return nega(`Mana insuficiente: ${M.nome} pede ${mana}`);
    j._paraColeta(); if (!(j.ficha.poderes.has('eco') && random() < 0.2)) e.mana -= mana; e.recargas[`m_${id}`] = j.t + recargaMagia(id, g); this.ultima = id;
    const m = forcaMagia(g, nota) * danoDoJeito(this.h, id), dir = j.cam.yaw + PI, al = j._melhorAlvo(M.alcance || 12, dir), f = 1 + 0.07 * (g - 1); if (al) j.alvo = al; e.r = al ? atan2(al.x - e.x, al.z - e.z) : dir; som('runa'); this.fe.circulo(e, id, 0.95, 1.5 * f); if (j.rede.online) j.rede.enviar('fx', { k: 'mg', d: { m: 'circulo', id } });
    let feito = false; j._agir(M.puxa || id === 'estrela' || id === 'luz' ? 'magiaG' : 'magia2', 0.72, () => { if (!feito) { feito = true; this[`_${id}`](m, f, g, al && !al.morto ? al : null); } }, { cor: M.cor }); j._quebraFurtivo();
    const antes = g; this.h.magias[id]++; const agora = grauDe(this.h, id); if (agora > antes) j.apos(1.2, () => { som('nivel'); j.ui.banner(`${M.nome} ${'●'.repeat(agora)}`, 'Sua magia ficou mais forte'); }); if (nota >= 0.92) j.pontuar(1); if (!config.sabeMagia) { config.sabeMagia = true; } j.ui.marcar(); j.aventura.evento('magia', id); if (jeitoComMagia(this.h, id)) j.apos(0.4, () => this._embalo()); return true;
  }
  /** A magia preferida da classe deixa quem lancou embalado: dano no guerreiro, critico no ladino, cura na turma do clerigo. */
  _embalo() {
    const j = this.j, e = j.eu, E = jeitoDe(this.h).embalo; if (!e.vivo || j.social.duelo) return; const novo = !e.ativos.some((a) => a.nome === E.nome), d = { nome: E.nome, bonus: E.bonus, dura: E.dura, cor: E.cor, icone: E.icone, raio: E.raio, escudo: E.escudo ? j.ficha.curaBase * E.escudo : 0 };
    j._receberApoio(d); if (E.grupo && j.rede.online) j.rede.enviar('apoio', d); j._ver('apoio', { x: e.x, z: e.z, r: E.grupo ? 5 : 2.2, cor: E.cor }); if (novo) { som('posto', 0, 6); j.ui.numero(e.x, e.y + 2.3, e.z, `${E.nome}!`, 'frase', E.cor); }
  }
  _ver(d) { this.j.magia.fe.ver(d); if (this.j.rede.online) this.j.rede.enviar('fx', { k: 'mg', d }); return d; }
  /** Fere todos no raio. Devolve quantos. */
  _area(c, r, mult, op) { let n = 0; for (const i of this.j._alvos()) if (dist(i, c) < r + i.raio) { this.j.ferir(i, mult, op); n++; } return n; }
  _mira(M, al, padrao = 8) { const e = this.j.eu; return al ? { x: al.x, z: al.z } : { x: e.x + sin(e.r) * padrao, z: e.z + cos(e.r) * padrao }; }
  _luz(m, f, g) {
    const M = MAGIAS.luz, e = this.j.eu, n = M.n + (g >= 3) + (g >= 5); this._apagaVagos((v) => v.meu); this._acende(e, n, M.dura, true, m); this.j.ativar({ nome: M.nome, bonus: { regen: 1.5 }, dura: M.dura, cor: M.cor, icone: 'Sparkles' }); if (this.j.rede.online) this.j.rede.enviar('fx', { k: 'mg', d: { m: 'luz', n, t: M.dura } }); som('cura');
  }
  _raio(m, f, g, al) {
    const M = MAGIAS.raio, j = this.j, lista = [al || this._mira(M, null)]; if (al && g >= 3) lista.push(...j._alvos().filter((i) => i !== al && dist(i, al) < 12).sort((a, b) => a.vida - b.vida).slice(0, g >= 5 ? 2 : 1));
    lista.forEach((q, i) => j.apos(i * 0.22, () => { const c = { x: q.x, z: q.z }; this._ver({ m: 'raio', x: r2(c.x), z: r2(c.z), r: M.raio, f }); j.apos(0.1, () => { this._area(c, M.raio, M.mult * m * (i ? 0.6 : 1), { efeito: M.efeito, pesado: true, elem: 'raio', cor: M.cor }); if (!i && al && !al.morto) j._saltar(al, { salta: M.salta, cor: M.cor }, M.mult * m * 0.45, [al]); }); }));
  }
  _vento(m, f, g, al) {
    const M = MAGIAS.vento, e = this.j.eu, d = { m: 'vento', x: r2(e.x + sin(e.r) * 2.5), z: r2(e.z + cos(e.r) * 2.5), a: r2(e.r), t: M.dura, f }, s = this.fe.ver(d); if (this.j.rede.online) this.j.rede.enviar('fx', { k: 'mg', d }); let prox = 0.25, n = M.golpes;
    this.vivas.push((dt) => { prox -= dt; if (prox <= 0 && n > 0) { n--; prox += M.dura / M.golpes; for (const i of this.j._alvos()) if (dist(i, s) < M.raio * f + i.raio) { const q = dist(i, s) || 1; this.j.ferir(i, M.mult * m, { elem: 'pancada', marca: 'vento', cor: M.cor, silencio: n % 2 === 0, dx: (s.x - i.x) / q, dz: (s.z - i.z) / q, efeito: { empurra: this._puxao(i, s, M.puxa), lento: 0.8 } }); } } return n > 0 && !s.fim; });
  }
  /** `empurra` conta a partir de quem lanca: para puxar ate outro ponto, vale so a parte que aponta para la. */
  _puxao(i, c, forca) { const e = this.j.eu, a = dist(i, e) || 1, b = dist(i, c) || 1, k = ((i.x - e.x) / a) * ((c.x - i.x) / b) + ((i.z - e.z) / a) * ((c.z - i.z) / b); return r2(k * min(forca, b)); }
  _agua(m, f) {
    const M = MAGIAS.agua, j = this.j, e = j.eu, v = 12, d = { m: 'agua', x: r2(e.x), z: r2(e.z), a: r2(e.r), v, t: r2((M.alcance * f) / v), l: M.largura * f, f }; this._ver(d); const ja = new Set(); let t = 0; const cura = { cor: M.cor, cura: j.ficha.curaBase * M.cura * m }; j._receberApoio(cura); e.status = {}; if (j.rede.online) j.rede.enviar('apoio', { ...cura, raio: 12 });
    this.vivas.push((dt) => { t += dt; const p = 0.8 + v * t; for (const i of j._alvos()) { if (ja.has(i)) continue; const x = i.x - d.x, z = i.z - d.z, ao = x * sin(d.a) + z * cos(d.a), la = Math.abs(x * cos(d.a) - z * sin(d.a)); if (ao > -0.5 && ao < p + 0.9 && la < d.l / 2 + i.raio) { ja.add(i); j.ferir(i, M.mult * m, { efeito: M.efeito, pesado: true, elem: 'gelo', cor: M.cor }); } } return t < d.t; });
  }
  _fogo(m, f, g, al) { const M = MAGIAS.fogo, j = this.j, e = j.eu, p = j._boca(); p.y += 0.35; som('fogo'); j._lancar({ visual: 'fenix', cor: M.cor, n: g >= 4 ? 3 : 1, abre: 30, vel: 17, alcance: M.alcance, fura: 99, larga: M.raio * f, tam: f * (g >= 4 ? 0.9 : 1), explode: M.explode, mult: g >= 4 ? 0.62 : 1, efeito: M.efeito }, M.mult * m, al ? atan2(al.x - p.x, al.z - p.z) : e.r, null, 'eu', p, { hab: true, elem: 'fogo' }); }
  _vazio(m, f, g, al) {
    const M = MAGIAS.vazio, j = this.j, c = this._mira(M, al), R = M.raio * f; this._ver({ m: 'vazio', x: r2(c.x), z: r2(c.z), r: r2(R), t: M.dura, f }); let t = 0, prox = 0.2;
    this.vivas.push((dt) => { t += dt; if (t >= M.dura) { this._area(c, R, M.mult * m, { pesado: true, elem: 'sombra', cor: M.cor, efeito: { atordoa: 0.6 } }); return false; } if ((prox -= dt) <= 0) { prox = 0.3; for (const i of j._alvos()) if (dist(i, c) < R + i.raio) j.ferir(i, M.gota * m, { silencio: true, elem: 'sombra', cor: M.cor, efeito: { empurra: this._puxao(i, c, M.puxa), lento: 0.7 } }); } return true; });
  }
  _terra(m, f) { const M = MAGIAS.terra, j = this.j, e = j.eu, R = M.raio * f; this._ver({ m: 'terra', x: r2(e.x), z: r2(e.z), r: r2(R), f }); this._area(e, R, M.mult * m, { efeito: M.efeito, pesado: true, elem: 'pancada', marca: 'terra', cor: M.cor }); j._receberApoio({ cor: M.cor, escudo: j.ficha.curaBase * M.escudo * m, dura: M.dura }); }
  _gelo(m, f) {
    const M = MAGIAS.gelo, j = this.j, e = j.eu, d = { m: 'gelo', x: r2(e.x), z: r2(e.z), a: r2(e.r), ab: r2((M.arco * PI) / 180), s: 1 + Math.floor(random() * 9999), f }; this._ver(d);
    for (const i of j._alvos()) { const q = dist(i, e), a = Math.abs(atan2(sin(atan2(i.x - e.x, i.z - e.z) - e.r), cos(atan2(i.x - e.x, i.z - e.z) - e.r))); if (q < M.alcance + i.raio && (a < d.ab / 2 + 0.15 || q < 1.6)) j.apos(min(0.4, q * 0.032), () => { if (!i.morto) j.ferir(i, M.mult * m, { efeito: M.efeito, pesado: true, elem: 'gelo', cor: M.cor }); }); }
  }
  _estrela(m, f, g, al) {
    const M = MAGIAS.estrela, j = this.j, c = this._mira(M, al), p = [], n = M.n + g; for (let i = 0; i < n; i++) { const ult = i === n - 1, vivos = j._alvos().filter((x) => dist(x, c) < M.raio + x.raio), q = ult ? c : i % 3 && vivos.length ? vivos[Math.floor(random() * vivos.length)] : null, a = random() * 6.28, r = Math.sqrt(random()) * M.raio; p.push(r2(q ? q.x : c.x + sin(a) * r), r2(q ? q.z : c.z + cos(a) * r), r2(0.62 + (ult ? M.dura + 0.35 : (i / n) * M.dura))); }
    this._ver({ m: 'estrela', x: r2(c.x), z: r2(c.z), f, p }); for (let i = 0; i < n; i++) { const ult = i === n - 1; j.apos(p[i * 3 + 2], () => this._area({ x: p[i * 3], z: p[i * 3 + 1] }, ult ? 5 : M.cai, (ult ? M.final : M.mult) * m, { elem: 'luz', cor: M.cor, pesado: ult, silencio: !ult, efeito: ult ? { atordoa: 1 } : null })); }
  }

  // ================================================================ vaga-lumes
  _acende(dono, n, dura, meu, m = 1) { for (let i = 0; i < n; i++) { const o = this.j.ef.projetil('luz', MAGIAS.luz.cor, 0.62); this.vagos.push({ o, dono, meu, m, i, n, ate: this.j.t + dura, a: (i / n) * 6.28, r: 1.15 + (i % 3) * 0.22, x: dono.x, y: (dono.y || 0) + 1, z: dono.z }); } }
  _apagaVagos(f) { this.vagos = this.vagos.filter((v) => { if (!f(v)) return true; this.j.ef.jato({ x: v.x, y: v.y, z: v.z, n: 6, cor: MAGIAS.luz.cor, vel: 1.2, vida: 0.5, tam: 0.12, grav: 0 }); this.j.ef.soltar(v.o); return false; }); }
  /** Perto da lente eles encolhem, para nao tapar a conversa. */
  _voam(dt) {
    const j = this.j, M = MAGIAS.luz, t = j.t; this._apagaVagos((v) => t > v.ate || v.dono.vivo === false || (v.dono !== j.eu && !j.outros.has(v.dono.id))); let meus = 0; const alvo = this.vagos.some((v) => v.meu) && t > (this.proxVago || 0) && j.eu.vivo && !j.emCena ? this.perseguido(j.eu, M.alcance, (i) => i.jogador || i.bravo) : null;
    for (const v of this.vagos) { v.a += dt * (1.9 + (v.i % 2) * 0.5); const h = (v.dono.y || 0) + 1.15 + sin(t * 2.3 + v.i * 1.7) * 0.42, x = v.dono.x + sin(v.a) * v.r, z = v.dono.z + cos(v.a) * v.r, k = 1 - Math.exp(-dt * 6); v.x += (x - v.x) * k; v.y += (h - v.y) * k; v.z += (z - v.z) * k; v.o.position.set(v.x, v.y, v.z); v.o.scale.setScalar((0.85 + 0.35 * sin(t * 7 + v.i * 2)) * max(0.02, min(1, (hypot(v.x - j.camera.position.x, v.y - j.camera.position.y, v.z - j.camera.position.z) - 1.6) / 3))); if (random() < dt * 14) j.ef.jato({ x: v.x, y: v.y, z: v.z, n: 1, cor: M.claro, vel: 0.2, vida: 0.7, tam: 0.12, grav: 0.4, espalha: 0.03 }); if (v.meu) meus++; }
    if (alvo) { const v = this.vagos.find((x) => x.meu); this.proxVago = t + 0.75; this.vagos.splice(this.vagos.indexOf(v), 1); j.ef.soltar(v.o); j._lancar({ visual: 'luz', cor: M.cor, n: 1, vel: 15, alcance: 20, tam: 0.8, persegue: true, mult: 1 }, M.mult * v.m, atan2(alvo.x - v.x, alvo.z - v.z), alvo, 'eu', { x: v.x, y: v.y, z: v.z }, { hab: true, elem: 'luz' }); som('magia'); }
    const e = j.eu, f = meus ? min(1, (this.vagos.find((x) => x.meu).ate - t) / 2) : 0; this.vela = (this.vela || 0) + ((meus ? 10 + meus * 3 : 0) * f - (this.vela || 0)) * (1 - Math.exp(-dt * 4)); j.ef.vela = this.vela > 0.4 ? { x: e.x, y: (e.y || 0) + 2, z: e.z, cor: M.cor, f: this.vela } : null;
  }
  /** Inimigo vivo mais perto de um ponto. */
  perseguido(p, r, vale = null) { let m = null, d = r; for (const i of this.j._alvos()) { const q = dist(i, p) - i.raio; if (q < d && (!vale || vale(i))) { d = q; m = i; } } return m; }

  // ================================================================ cada quadro
  iniciar() {
    this.parar(); this.ultima = null; const conta = () => { const h = this.h; if (!this.j.ligado || config.viuMagia || conhecidas(h).length || h.nivel < 3) return; if (this.j.emCena || this.j.ui.aberto || this.j.mascotes.fase) return this.j.apos(5, conta); config.viuMagia = true; salvarConfig(); this.j.ui.banner('Magia!', 'Dona Zulmira, na tenda a noroeste da vila, ensina a desenhar runas'); }; this.j.apos(9, conta); for (const p of Object.values(PEDRAS)) { const o = fitaRuna(p.id, 0.95, 1.7, 0.085), y = altura(p.x, p.z); o.position.set(p.x + sin(p.r) * 0.5, y + 1.42, p.z + cos(p.r) * 0.5); o.rotation.order = 'YXZ'; o.rotation.set(-0.06, p.r, 0); this.j.cena.add(o); this.pedras.push({ ...p, o, y, brilho: 0 }); }
  }
  parar() { this.fechar(); this.vivas = []; for (const v of this.vagos) this.j.ef.soltar(v.o); this.vagos = []; for (const p of this.pedras) { p.o.removeFromParent(); p.o.material.dispose(); } this.pedras = []; this.j.ef.vela = null; }
  quadro(dt, real) {
    const j = this.j; if (this.aberta) { if (!j.rede.online) j.lentaAte = performance.now() + 60; this._desenha(real); if (this.sai && performance.now() > this.sai) { this.sai = 0; this.fechar(); } else if (!j.eu.vivo || j.ui.aberto || j.emCena || j.social.duelo) this.fechar(); else if ((this._q = (this._q || 0) + 1) % 8 === 0) this._chips(); }
    this.vivas = this.vivas.filter((f) => f(dt) !== false); if (this.vagos.length || this.vela > 0) this._voam(dt);
    if (noFundo(j.eu.x)) return; for (const p of this.pedras) { const d = dist(p, j.eu); p.o.visible = d < 90; if (d > 60) continue; const s = sabe(this.h, p.id), pode = this.h.nivel >= nivelDaMagia(this.h, p.id); p.brilho = max(0, p.brilho - dt); p.o.material.opacity = (s ? 0.85 : pode ? 0.6 + 0.4 * sin(j.t * 2.6) : 0.16) + p.brilho * 0.15; if (pode && random() < dt * (s ? 3 : 9)) { const a = random() * 6.28; j.ef.jato({ x: p.x + sin(a) * 1.7, y: p.y + 0.2, z: p.z + cos(a) * 1.7, n: 1, cor: MAGIAS[p.id].cor, vel: 0.3, sobe: 3, vida: 1.6, tam: 0.15, grav: -0.9, freio: 0.2 }); } }
  }
  /** Magia de outro jogador: so imagem, com numeros conferidos. */
  remoto(d, o) {
    if (!d || typeof d !== 'object') return; const n = (v, a, b, p) => (Number.isFinite(+v) ? max(a, min(b, +v)) : p); if (d.m === 'circulo') { if (Object.hasOwn(MAGIAS, d.id)) this.fe.circulo(o, d.id); return; } if (d.m === 'luz') { if (this.vagos.length < 40) { this._apagaVagos((v) => v.dono === o); this._acende(o, Math.round(n(d.n, 1, 7, 5)), n(d.t, 1, 20, 18), false); } return; }
    if (!Object.hasOwn(MAGIAS, d.m) || dist({ x: n(d.x, -450, 2100, 0), z: n(d.z, -450, 450, 0) }, o) > 45) return; const s = { m: d.m, x: +d.x, z: +d.z, a: n(d.a, -10, 10, 0), r: n(d.r, 1, 9, 4), t: n(d.t, 0.4, 7, 2), f: n(d.f, 0.8, 1.6, 1), v: 12, l: n(d.l, 3, 14, 9), ab: n(d.ab, 0.2, 2, 1), s: Math.round(n(d.s, 1, 99999, 1)), p: Array.isArray(d.p) ? d.p.slice(0, 75).map((x) => n(x, -450, 2100, 0)) : [] }; if (d.m === 'estrela') s.p = s.p.slice(0, Math.floor(s.p.length / 3) * 3).map((x, i) => (i % 3 === 2 ? min(6, max(0, x)) : x)); this.fe.ver(s);
  }
}
