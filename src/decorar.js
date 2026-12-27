// Modo de decorar em 3D: a camera sobe, a pessoa arrasta os moveis e enfeites com o dedo ou o mouse, compra, gira, guarda e pinta. Vale para dentro e para fora de casa.
// As regras (onde cabe, quanto custa, quantas pecas) ficam em casas.js.
import * as THREE from 'three';
import { som } from './audio.js';
import { PARTES, TINTAS, TOPOS, cabeNaSala, cabeNoQuintal, encaixar, fichaDaCasa, naCasa, nivelDaCasa, noMapa, pecaDe, pedeDaPeca, quintalDe, salaDe } from './casas.js';
import { alturaDoMovel, avulso } from './cenaCasas.js';
import { JARDIM, MOVEIS } from './dados.js';
import { maxLeiras } from './horta.js';
import { icone } from './icones.js';
import { criarObjeto, matFosco, recorte } from './modelos.js';
import { interiorX } from './mundo.js';
import { fotoDe } from './retrato.js';
import { AGUA, altura, dentroDeCasa } from './terreno.js';

const { hypot, min, max, sin, cos, PI, round } = Math, limitar = (v, a, b) => max(a, min(b, v)), esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), num = (n) => round(n).toLocaleString('pt-BR');
const ouro = (n) => `<span class="ouro">${icone('Coins')}${num(n)}</span>`, nomeDe = (t) => (t.startsWith('topo_') ? TOPOS[t.slice(5)].nome : pecaDe(t).nome);
const PECA3D = (t) => (t.startsWith('topo_') ? t : `${Object.hasOwn(JARDIM, t) ? 'jardim' : 'movel'}_${t}`);
const fotoPeca = (t) => fotoDe(`peca|${t}`, () => criarObjeto(PECA3D(t), null, { material: matFosco }), { giro: 0.5, alto: 0.4 });

export class Decorar {
  constructor(jogo) { this.j = jogo; this.ativo = null; this.fila = []; this.raio = new THREE.Raycaster(); this.plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); this.v = new THREE.Vector3(); this.p2 = new THREE.Vector2(); }

  // ---------------------------------------------------------------- tela
  ligar(raiz) {
    const t = (this.tela = document.createElement('div')); t.id = 'decorar'; t.hidden = true; t.setAttribute('role', 'dialog'); t.setAttribute('aria-label', 'Decorar a casa');
    t.innerHTML = `<div class="palma"></div><div class="alto"><div class="conta-p"><b></b><span></span></div><button class="bt forte" data-d="pronto">${icone('Check')}Pronto</button></div><div class="gaveta"><div class="escolhida" hidden></div><div class="abas"></div><div class="fita"></div></div>`; raiz.append(t);
    this.mesa = t.querySelector('.palma'); this.alto = t.querySelector('.conta-p'); this.barra = t.querySelector('.escolhida'); this.abas = t.querySelector('.abas'); this.fita = t.querySelector('.fita');
    t.addEventListener('contextmenu', (e) => e.preventDefault());
    t.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b && !b.disabled) this._acao(b.dataset.d, b.dataset.v); });
    this.fita.addEventListener('input', (e) => { if (e.target.dataset.cor) this._pinta(e.target.dataset.cor, e.target.value, true); }); this.fita.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { this.fita.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    const d = (this.dedos = new Map()), m = this.mesa;
    m.addEventListener('pointerdown', (e) => { if (e.button > 0 && e.button !== 2) return; e.preventDefault(); try { m.setPointerCapture(e.pointerId); } catch { /* sem captura tambem da */ } d.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (d.size === 2) { this._solta(false); const [a, b] = [...d.values()]; this.pinca = hypot(a.x - b.x, a.y - b.y); } else if (d.size === 1) this._pega(e); });
    m.addEventListener('pointermove', (e) => { const a = d.get(e.pointerId); if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; a.x = e.clientX; a.y = e.clientY; const A = this.ativo; if (!A) return; if (d.size >= 2) { const [p, q] = [...d.values()], n = hypot(p.x - q.x, p.y - q.y); if (this.pinca) this._zoom(this.pinca / max(1, n)); this.pinca = n; return; } if (this.mao) this._arrasta(e); else { this.andou += hypot(dx, dy); A.yaw -= dx * 0.0062; A.alt = limitar(A.alt + dy * 0.005, A.fora ? 0.28 : 0.42, 1.42); if (!A.fora) A.yaw = limitar(A.yaw, -0.95, 0.95); } });
    const fim = (e) => { if (!d.delete(e.pointerId)) return; this.pinca = 0; if (this.mao) this._solta(e.type === 'pointerup'); else if (e.type === 'pointerup' && this.andou < 7 && !d.size) this._escolhe(null); }; m.addEventListener('pointerup', fim); m.addEventListener('pointercancel', fim);
    m.addEventListener('wheel', (e) => { e.preventDefault(); this._zoom(1 + limitar(e.deltaY, -120, 120) * 0.0012); }, { passive: false });
    this.j.ctl.decorar = (c, repete) => { if (!this.ativo) return false; if (c === 'Escape') { if (!repete) { if (this.sel) this._escolhe(null); else this.fechar(); } } else if (c === 'Delete' || c === 'Backspace') { if (!repete) this._acao('guardar'); } else if (c === 'ArrowLeft' || c === 'ArrowRight') this._acao('girar', c === 'ArrowLeft' ? 1 : -1); return true; };
  }
  _zoom(k) { const A = this.ativo; if (A) A.dist = limitar(A.dist * k, A.fora ? 7 : 4.5, A.fora ? 26 : A.s.l * 1.25); }

  // ---------------------------------------------------------------- abrir e fechar
  abrir(lote, fora) {
    const j = this.j, d = j.lar.dono(lote); if (!d?.minha || this.ativo) return; const c = d.casa, m = d.imovel || null, f = fichaDaCasa(c, m), s = salaDe(c, m), l = j.lar.lugar(lote);
    j.ctl.soltarTudo(); j.ctl.destravar(); j.desmontar(true); const g = new THREE.Group(); if (fora) { g.position.set(l.x, altura(l.x, l.z), l.z); g.rotation.y = l.r; } else g.position.set(interiorX(lote), 0, 0); g.updateMatrixWorld(true); j.cena.add(g);
    const q = quintalDe(m, nivelDaCasa(c, m)), A = (this.ativo = { lote, m, c, d, fora, s, l, q, g, f, novos: new Set(), itens: [], lista: fora ? c.fora : c.moveis, teto: fora ? f.fora : f.moveis, tabela: fora ? JARDIM : MOVEIS, yaw: fora ? l.r + 0.35 : 0, alt: fora ? 0.72 : 0.85, dist: fora ? (m ? 22 : 18) : s.l * 0.98, aba: 'pecas', dentro: dentroDeCasa(j.eu.x) });
    A.alvo = { x: g.position.x, z: g.position.z, y: g.position.y };
    if (fora) { // risca o limite do quintal no chao, em tracinhos
      const cerca = [[-q.x, q.z0], [q.x, q.z0], [q.x, q.z1], [-q.x, q.z1], [-q.x, q.z0]], pt = []; for (let i = 0; i < 4; i++) { const a = cerca[i], b = cerca[i + 1], n = round(hypot(b[0] - a[0], b[1] - a[1]) / 0.5), lx = b[1] === a[1] ? 0 : 0.06, lz = 0.06 - lx, p = (k, s) => { const x = a[0] + ((b[0] - a[0]) * k) / n + lx * s, z = a[1] + ((b[1] - a[1]) * k) / n + lz * s; return [x, this._chao(x, z) + 0.07, z]; }; for (let k = 0; k < n; k++) { const u = p(k, -1), v = p(k + 0.6, -1), w = p(k + 0.6, 1), y = p(k, 1); pt.push(...u, ...v, ...w, ...u, ...w, ...y); } }
      A.linha = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pt, 3)), new THREE.MeshBasicMaterial({ color: '#ffe9a8', side: THREE.DoubleSide, transparent: true, opacity: 0.9 })); g.add(A.linha);
    }
    A.aro = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.85, depthTest: false })); A.aro.renderOrder = 5; A.aro.visible = false; g.add(A.aro);
    if (fora) j.lar.pintar(lote); else j.lar.desenhar(lote, true); for (const it of A.lista) this._poe(it); this.sel = null; this.mao = null; this.tela.hidden = false; document.body.classList.add('decorando'); this._abas(); this._conta(); this._barra(); som('abre');
  }
  fechar() {
    const A = this.ativo, j = this.j; if (!A) return; this._solta(false); this.ativo = null; this.sel = null; this.fila = []; this.dedos.clear(); this.tela.hidden = true; document.body.classList.remove('decorando'); A.g.removeFromParent(); A.linha?.geometry.dispose(); j.camera.clearViewOffset(); this.vista = '';
    j.lar.pintar(-1); if (A.dentro) j.lar.desenhar(A.lote); else j.mundo.fecharInterior(); if (!A.dentro && A.fora) j.eu.y = altura(j.eu.x, j.eu.z); j.salvar(); j.rede.anunciar(); j.ui.marcar(); som('porta');
  }

  // ---------------------------------------------------------------- pecas
  _chao(x, z) { const A = this.ativo; if (!A.fora) return 0; const p = noMapa(A.l, x, z); return altura(p.x, p.z) - A.g.position.y; }
  _poe(it) { const A = this.ativo, o = avulso(it.t, A.fora, A.d), i = { it, o, bom: { x: it.x, z: it.z, r: it.r } }; o.userData.item = i; A.g.add(o); A.itens.push(i); this._assenta(i); return i; }
  _assenta(i) { const { it, o } = i, A = this.ativo; o.position.set(it.x, A.fora ? this._chao(it.x, it.z) : alturaDoMovel(it.t), it.z); o.rotation.y = it.r; }
  /** A peca pode ficar onde esta? */
  _serve(it) { const A = this.ativo; if (!A.fora) return cabeNaSala(A.s, it); const p = noMapa(A.l, it.x, it.z); return cabeNoQuintal(A.q, it.x, it.z, min(0.8, JARDIM[it.t].raio)) && altura(p.x, p.z) > AGUA + 0.1; }
  /** Ponto do chao (ou da altura do quadro) debaixo do dedo, no rumo da casa. */
  _ponto(e, alto = 0) {
    const A = this.ativo, j = this.j; this.p2.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); this.raio.setFromCamera(this.p2, j.camera); this.plano.constant = -(A.g.position.y + alto); if (!this.raio.ray.intersectPlane(this.plano, this.v)) return null; return A.fora ? naCasa(A.l, this.v.x, this.v.z) : { x: this.v.x - A.g.position.x, z: this.v.z };
  }
  _pega(e) {
    const A = this.ativo; this.andou = 0; this.mao = null; if (!A) return; this.p2.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); this.raio.setFromCamera(this.p2, this.j.camera);
    const h = this.raio.intersectObjects(A.itens.map((i) => i.o), true)[0]; if (!h) return; let o = h.object; while (o && !o.userData.item) o = o.parent; const i = o?.userData.item; if (!i) return; const alto = A.fora ? this._chao(i.it.x, i.it.z) : alturaDoMovel(i.it.t), p = this._ponto(e, alto); if (!p) return;
    this.mao = { i, dx: i.it.x - p.x, dz: i.it.z - p.z, alto, mexeu: false, sx: e.clientX, sy: e.clientY }; this._escolhe(i);
  }
  _arrasta(e) {
    const m = this.mao, A = this.ativo; if (!m.mexeu && hypot(e.clientX - m.sx, e.clientY - m.sy) < 5) return; m.mexeu = true; const p = this._ponto(e, m.alto); if (!p) return; const it = m.i.it, g = (v) => round(v * 10) / 10; it.x = g(p.x + m.dx); it.z = g(p.z + m.dz);
    if (A.fora) { it.x = limitar(it.x, -A.q.x, A.q.x); it.z = limitar(it.z, A.q.z0, A.q.z1); } else encaixar(A.s, it); this._assenta(m.i); m.serve = this._serve(it); if (m.serve) m.i.bom = { x: it.x, z: it.z, r: it.r }; A.aro.material.color.set(m.serve ? '#9be07a' : '#ff6a5c');
  }
  _solta(vale) { const m = this.mao, A = this.ativo; this.mao = null; if (!m || !A) return; if (m.mexeu) { if (!vale || !this._serve(m.i.it)) { Object.assign(m.i.it, m.i.bom); this._assenta(m.i); if (vale) { som('erro'); this.j.ui.aviso(A.fora ? 'Aí não cabe: deixe o caminho e a casa livres' : 'A porta precisa ficar livre', 'ruim'); } } else som('passo'); } A.aro.material.color.set('#ffe08a'); }
  _escolhe(i) { this.sel = i; const A = this.ativo; if (A) { A.aro.visible = !!i; if (i) { const r = max(0.55, A.tabela[i.it.t].raio + 0.25); A.aro.scale.set(r, 1, r); } } this._barra(); }
  /** Um lugar livre perto do meio, para a peca nova nao nascer dentro de outra. */
  _livre(t) {
    const A = this.ativo, r = A.tabela[t].raio || 0.4; let melhor = null; for (let n = 0; n < 160; n++) {
      const a = n * 2.399, d = Math.sqrt(n) * 0.62, it = { t, x: round(d * cos(a) * 10) / 10, z: round(((A.fora ? A.q.z1 - 2.2 : -0.4) + d * sin(a)) * 10) / 10, r: A.fora ? 0 : 0 }; if (A.fora && (Math.abs(it.x) > A.q.x || it.z < A.q.z0 || it.z > A.q.z1)) continue; if (!A.fora) encaixar(A.s, it); if (!this._serve(it)) continue; melhor ||= it;
      if (A.lista.every((q) => hypot(q.x - it.x, q.z - it.z) > r + (A.tabela[q.t].raio || 0.4) + 0.1)) return it;
    } return melhor;
  }

  // ---------------------------------------------------------------- acoes
  _acao(a, v) {
    const A = this.ativo, j = this.j, h = j.heroi, i = this.sel; if (!A) return;
    if (a === 'pronto') return this.fechar(); if (a === 'aba') { A.aba = v; this.fita.scrollLeft = 0; som('clique'); return this._abas(); }
    if (a === 'por') {
      if (A.lista.length >= A.teto) { som('erro'); return j.ui.aviso(`Cabem ${A.teto} peças aqui. Aumente a casa para caber mais`, 'ruim'); } if (v === 'leira') { const t = maxLeiras(nivelDaCasa(A.c, A.m), !!A.m); if (A.lista.filter((q) => q.t === 'leira').length >= t) { som('erro'); return j.ui.aviso(`Cabem ${t} canteiros neste quintal. Aumente a casa para caber mais`, 'ruim'); } } const def = pecaDe(v); if (def?.festa && !h.deposito[v]) { som('erro'); return j.ui.aviso('Só na lojinha da festa', 'ruim'); } const pede = pedeDaPeca(h, def), tem = h.deposito[v] || 0; if (!tem && pede) { som('erro'); return j.ui.aviso(pede, 'ruim'); } if (!tem && h.ouro < def.preco) { som('erro'); return j.ui.aviso('Falta ouro', 'ruim'); }
      const it = this._livre(v); if (!it) { som('erro'); return j.ui.aviso('Não sobrou espaço livre', 'ruim'); } if (tem) { if (tem > 1) h.deposito[v]--; else delete h.deposito[v]; } else h.ouro -= def.preco; A.lista.push(it); const n = this._poe(it); if (!tem) A.novos.add(it); n.surge = 0.001; this._escolhe(n); som(tem ? 'pegar' : 'moeda'); j.aventura.evento('decorar', v); return this._mudou();
    }
    if (a === 'cor') return this._pinta(v.slice(0, v.indexOf('|')), v.slice(v.indexOf('|') + 1));
    if (a === 'topo') { const atual = A.c.topo || 'nenhum'; if (v === atual) return; const k = `topo_${v}`; if (v !== 'nenhum') { if (h.deposito[k]) { if (h.deposito[k] > 1) h.deposito[k]--; else delete h.deposito[k]; } else if (h.ouro < TOPOS[v].preco) { som('erro'); return j.ui.aviso('Falta ouro', 'ruim'); } else h.ouro -= TOPOS[v].preco; } if (atual !== 'nenhum') h.deposito[`topo_${atual}`] = (h.deposito[`topo_${atual}`] || 0) + 1; if (v === 'nenhum') delete A.c.topo; else A.c.topo = v; som('pegar'); j.lar.pintar(A.lote); return this._mudou(); }
    if (!i) return; const it = i.it;
    if (a === 'girar') { if (A.tabela[it.t].parede) return som('erro'); it.r = (it.r + (+v || 1) * (PI / 8) + PI * 2) % (PI * 2); i.bom.r = it.r; this._assenta(i); return som('passo'); }
    const tira = () => { A.lista.splice(A.lista.indexOf(it), 1); A.itens.splice(A.itens.indexOf(i), 1); i.o.removeFromParent(); this._escolhe(null); };
    if (it.p && (a === 'guardar' || a === 'vender')) j.roca.tirar(it); if (a === 'guardar') { h.deposito[it.t] = min(99, (h.deposito[it.t] || 0) + 1); tira(); som('pegar'); return this._mudou(); }
    if (a === 'vender') { h.ouro += this._valor(it); tira(); som('moeda'); return this._mudou(); }
  }
  /** Quem acabou de comprar e se arrependeu recebe tudo de volta. */
  _valor(it) { const p = pecaDe(it.t).preco; return this.ativo.novos.has(it) ? p : Math.floor(p / 2); }
  _pinta(parte, cor, solto) { const A = this.ativo; if (!A || !/^#[0-9a-f]{6}$/i.test(cor) || !Object.hasOwn(PARTES, parte)) return; A.c[parte] = cor; clearTimeout(this.tinta); this.tinta = setTimeout(() => { if (!this.ativo) return; if (A.fora) this.j.lar.pintar(A.lote); else { this.j.lar.pintar(-1); this.j.lar.desenhar(A.lote, true); } }, solto ? 90 : 0); if (!solto) { som('pegar'); this._abas(); } this.salvaDepois(); }
  salvaDepois() { clearTimeout(this.guardaT); this.guardaT = setTimeout(() => this.j.salvar(), 700); }
  _mudou() { this._conta(); this._abas(); this.salvaDepois(); }

  // ---------------------------------------------------------------- gaveta de baixo
  _conta() { const A = this.ativo; this.alto.querySelector('b').textContent = A.fora ? 'Por fora' : 'Por dentro'; this.alto.querySelector('span').innerHTML = `${A.lista.length} de ${A.teto} peças · ${ouro(this.j.heroi.ouro)}`; }
  _barra() { const i = this.sel, A = this.ativo; this.barra.hidden = !i; if (!i) return; const def = A.tabela[i.it.t]; this.barra.innerHTML = `<b>${esc(def.nome)}</b>${def.parede ? '' : `<button class="bt" data-d="girar" data-v="1" aria-label="Girar para a esquerda" style="scale:-1 1">${icone('RotateCw')}</button><button class="bt" data-d="girar" data-v="-1" aria-label="Girar para a direita">${icone('RotateCw')}</button>`}<button class="bt" data-d="guardar">${icone('PackageOpen')}Guardar</button><button class="bt" data-d="vender">${icone('Coins')}+${num(this._valor(i.it))}</button>`; }
  _abas() {
    const A = this.ativo, h = this.j.heroi, guardadas = Object.keys(h.deposito).filter((k) => (A.fora ? Object.hasOwn(JARDIM, k) || k.startsWith('topo_') : Object.hasOwn(MOVEIS, k)) && !k.startsWith('topo_')), L = { pecas: [A.fora ? 'Quintal' : 'Móveis', A.fora ? 'Trees' : 'Sofa'], ...(guardadas.length ? { guardadas: [`Guardados (${guardadas.reduce((n, k) => n + h.deposito[k], 0)})`, 'PackageOpen'] } : {}), cores: ['Cores', 'Paintbrush'], ...(A.fora ? { topo: ['Telhado', 'House'] } : {}) }; if (!L[A.aba]) A.aba = 'pecas';
    this.abas.innerHTML = Object.entries(L).map(([k, [n, i]]) => `<button data-d="aba" data-v="${k}" aria-pressed="${k === A.aba}">${icone(i)}<span>${n}</span></button>`).join(''); const rola = this.fita.scrollLeft; let html = '';
    const carta = (t, def, n, extra) => { const pede = !n && pedeDaPeca(h, def); return `<button class="peca ${pede || (!n && h.ouro < def.preco) ? 'sem' : ''}" data-d="${extra || 'por'}" data-v="${extra ? t.slice(5) : t}" title="${esc(def.nome)}">${t === 'topo_nenhum' ? `<span class="nada">${icone('X')}</span>` : `<img alt="" data-foto="${t}">`}<b>${esc(def.nome)}</b><small>${pede ? `${icone('Lock')}${esc(pede)}` : n ? `tem ${n}` : def.preco ? ouro(def.preco) : 'grátis'}</small></button>`; };
    if (A.aba === 'pecas') html = Object.entries(A.tabela).filter(([t, d]) => !d.festa || h.deposito[t]).sort((a, b) => !!pedeDaPeca(h, a[1]) - !!pedeDaPeca(h, b[1])).map(([t, d]) => carta(t, d, h.deposito[t] || 0)).join('');
    else if (A.aba === 'guardadas') html = guardadas.map((t) => carta(t, A.tabela[t], h.deposito[t])).join('');
    else if (A.aba === 'topo') html = Object.entries(TOPOS).map(([t, d]) => carta(`topo_${t}`, d, (A.c.topo || 'nenhum') === t ? 1 : h.deposito[`topo_${t}`] || 0, 'topo')).join('');
    else html = (A.fora ? ['parede', 'telhado', ...(A.m ? [] : ['porta']), 'madeira'] : ['parede', 'piso', 'madeira']).map((p) => `<div class="tintas"><b>${PARTES[p]}</b><div class="cores">${TINTAS[p].map((c) => `<button data-d="cor" data-v="${p}|${c}" style="--c:${c}" aria-label="${PARTES[p]} ${c}" aria-pressed="${A.c[p] === c}"></button>`).join('')}<label class="livre" aria-label="${PARTES[p]}: outra cor">${icone('Palette')}<input type="color" data-cor="${p}" value="${A.c[p] || TINTAS[p][0]}"></label></div></div>`).join('');
    this.fita.innerHTML = html; this.fita.scrollLeft = rola; this.fita.classList.toggle('tinta', A.aba === 'cores'); this.fila = [...this.fita.querySelectorAll('[data-foto]')];
  }

  // ---------------------------------------------------------------- a cada quadro
  quadro(dt) {
    const A = this.ativo, j = this.j; if (!A) return; if (!j.eu.vivo || j.social.duelo || j.palco.ativa) return this.fechar(); j.eu.invul = max(j.eu.invul || 0, j.t + 0.5);
    for (let k = 0; k < 3 && this.fila.length; k++) { const im = this.fila.shift(); if (im.isConnected) im.src = fotoPeca(im.dataset.foto); }
    for (const i of A.itens) if (i.surge) { i.surge = min(1, i.surge + dt * 3.4); const k = i.surge, e = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; i.o.scale.setScalar(max(0.01, e)); if (k >= 1) i.surge = 0; }
    if (this.sel) { const { it, o } = this.sel, y = A.fora ? this._chao(it.x, it.z) : A.tabela[it.t].parede ? 0.02 : 0; A.aro.position.set(it.x, y + 0.05, it.z); A.aro.material.opacity = 0.65 + 0.25 * sin(j.t * 6); if (this.mao?.mexeu) o.position.y += (y + (A.tabela[it.t].parede || 0) + 0.12 - o.position.y) * 0.4; }
  }
  camera(cam, dt) {
    const A = this.ativo, j = this.j, k = 1 - Math.exp(-dt * 12), c = (A.cam ||= { yaw: A.yaw, alt: A.alt + 0.25, dist: A.dist * 1.25 }); for (const n of ['yaw', 'alt', 'dist']) c[n] += (A[n] - c[n]) * k;
    { const a = c.yaw - (A.fora ? A.l.r : 0), s = sin(a), z = cos(a), t = A.fora ? { x: s * A.q.x * 0.45, z: (A.q.z0 + A.q.z1) / 2 + z * (A.q.z1 - A.q.z0) * 0.3 } : { x: s * 0.8, z: 0.5 }, p = A.fora ? noMapa(A.l, t.x, t.z) : { x: A.g.position.x + t.x, z: t.z }; A.alvo.x = p.x; A.alvo.z = p.z; } // olha sempre para o lado do quintal que esta de frente
    const h = cos(c.alt) * c.dist, chave = `${innerWidth}x${innerHeight}`; if (this.vista !== chave) { this.vista = chave; cam.setViewOffset(innerWidth, innerHeight, 0, round(this.tela.querySelector('.gaveta').offsetHeight * 0.5), innerWidth, innerHeight); }
    const x = A.alvo.x + sin(c.yaw) * h, z = A.alvo.z + cos(c.yaw) * h; let y = A.alvo.y + 0.6 + sin(c.alt) * c.dist; if (A.fora) y = max(y, altura(x, z) + 1); cam.position.set(x, y, z); cam.lookAt(A.alvo.x, A.alvo.y + 0.6, A.alvo.z); cam.updateMatrixWorld(); recorte.dist.value = 0; j.mundo.atualizar(dt, A.alvo, cam, j.renderer.domElement.height); j.ef.escala = j.renderer.domElement.height * 0.9;
  }
}
