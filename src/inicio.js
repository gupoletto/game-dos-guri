// Tela inicial: escolher heroi, criar um novo (os guris ja vem prontos) e decidir se joga so ou em grupo.
import { AMIGOS } from './amigos.js';
import { som } from './audio.js';
import { ARMAS, ATRIBUTOS, CLASSES, HABILIDADES } from './dados.js';
import { htmlEditor, mudarAparencia, sortearAparencia } from './editor.js';
import { icone } from './icones.js';
import { aparenciaPadrao, visualDe } from './personagem.js';
import { PONTOS_CLASSE, classeDe, montarClasse, novoHeroi } from './regras.js';
import { codigoNovo } from './rede.js';
import { retrato } from './retrato.js';
import { apagar, herois, importar, salvar } from './save.js';
import { esc } from './ui.js';

const copia = (x) => JSON.parse(JSON.stringify(x)), $ = (s, r) => r.querySelector(s);
export class Inicio {
  constructor(raiz, { mostrar, jogar, ajustes }) {
    Object.assign(this, { mostrar, jogar, ajustes }); this.el = document.createElement('section'); this.el.id = 'inicio'; this.el.hidden = true; raiz.append(this.el); this.sala = new URLSearchParams(location.search).get('sala')?.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12) || '';
    this.el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && b.tagName !== 'INPUT' && b.tagName !== 'SELECT' && !b.disabled) this._acao(b.dataset.a, b.dataset.v, b); });
    this.el.addEventListener('input', (e) => { const d = e.target.dataset; if (d.a) this._acao(d.a, d.v, e.target, e.target.value, e.type); }); this.el.addEventListener('change', (e) => { if (e.target.dataset.a === 'ap' || e.target.tagName === 'SELECT') this.desenhar(); });
  }
  abrir() { this.el.hidden = false; this.tela = herois().length ? 'lista' : 'criar'; if (this.tela === 'criar') this._novo(); else this._escolhe(herois().sort((a, b) => (b.salvo || 0) - (a.salvo || 0))[0]); this.desenhar(); }
  fechar() { this.el.hidden = true; }
  _escolhe(h) { this.heroi = h; if (h) this.mostrar(h.aparencia, visualDe(h)); }
  _novo() { this.n = { guri: null, nome: '', classe: 'guerreiro', aba: 'guri', ed: {}, prop: { nome: '', attr: 'forca', atributos: { forca: 5, destreza: 5, inteligencia: 5, sabedoria: 5, vitalidade: 5 }, arma: 'espada', habs: ['giro', 'tiro_triplo', 'bola_fogo', 'luz'] } }; this._guri(AMIGOS[0]); }
  _guri(g) { const n = this.n; n.guri = g?.id || null; if (g) { n.ap = copia(g.ap); n.classe = g.classe; if (!n.nome.trim() || AMIGOS.some((x) => x.apelido === n.nome)) n.nome = g.apelido; } this._ver(); }
  _classe() { const n = this.n; return n.classe === 'propria' ? montarClasse({ ...n.prop, nome: n.prop.nome || 'Aventureiro' }) : CLASSES[n.classe]; }
  _ver() { const n = this.n, c = this._classe(), eq = { arma: c.arma, mao2: ARMAS[c.arma].duas ? null : c.mao2, peito: c.peito, pernas: 'calca', pes: 'botas', cabeca: c.cabeca, costas: c.costas }; for (const [k, v] of Object.entries(n.ap.visual || {})) if (v) eq[k] = v === 'nada' ? null : v; this.mostrar(n.ap, eq, n.aba === 'aparencia' && ['rosto', 'cabelo', 'extras'].includes(n.ed.aba) ? 'rosto' : 'corpo'); }

  _acao(a, v, el, x, ev) {
    const n = this.n; if (a !== 'nome' && a !== 'ap' && a !== 'pnome' && a !== 'sala') som('clique');
    const A = {
      escolher: () => this._escolhe(herois().find((h) => h.id === v)), novo: () => { this.tela = 'criar'; this._novo(); }, voltar: () => { this.tela = 'lista'; this._escolhe(this.heroi && herois().find((h) => h.id === this.heroi.id) || herois()[0]); },
      apagar: () => { if (this.certeza !== v) { this.certeza = v; return; } apagar(v); this.certeza = null; const l = herois(); if (l.length) this._escolhe(l[0]); else { this.tela = 'criar'; this._novo(); } },
      so: () => this._vai(null), criarsala: () => this._vai(codigoNovo()), entrar: () => { const c = $('[data-a=sala]', this.el)?.value.trim(); if (!c || c.length < 3) { this.erro = 'Digite o código que seu amigo te mandou.'; return; } this._vai(c); }, sala: () => { this.sala = x; return false; }, ajustes: () => { this.ajustes(); return false; },
      importar: () => { this.colar = !this.colar; }, colado: () => { const h = importar($('textarea', this.el).value); if (h) { this.colar = false; this.erro = ''; this._escolhe(h); } else this.erro = 'Esse código não é de um personagem.'; },
      guri: () => this._guri(AMIGOS.find((g) => g.id === v)), zero: () => { n.guri = 'zero'; n.ap = { ...aparenciaPadrao(CLASSES[n.classe]?.cores), extras: [], visual: {} }; n.aba = 'aparencia'; this._ver(); }, sorte: () => { n.guri = 'sorte'; n.ap = sortearAparencia(); this._ver(); },
      passo: () => { n.aba = v; this._ver(); }, classe: () => { n.classe = v; this._ver(); }, nome: () => { n.nome = x; const b = $('[data-a=criar]', this.el); if (b) b.disabled = !x.trim(); return false; }, aba: () => { n.ed.aba = v; this._ver(); }, slot: () => { n.ed.slot = v; }, ap: () => { mudarAparencia(n.ap, v, x); this._ver(); if (x !== undefined) return false; },
      pnome: () => { n.prop.nome = x; return false; }, pattr: () => { n.prop.attr = v; }, mais: () => { const p = n.prop.atributos; if (Object.values(p).reduce((q, w) => q + w, 0) < PONTOS_CLASSE) p[v]++; }, menos: () => { if (n.prop.atributos[v] > 1) n.prop.atributos[v]--; }, parma: () => { n.prop.arma = x; n.prop.attr = ARMAS[x].attr; this._ver(); return false; }, phab: () => { const h = n.prop.habs, i = h.indexOf(v); if (i >= 0) h.splice(i, 1); else if (h.length < 4) h.push(v); },
      criar: () => { const nome = n.nome.trim().slice(0, 18); if (!nome) return; if (n.classe === 'propria' && n.prop.habs.length < 4) { this.erro = 'Escolha 4 habilidades para a sua classe.'; n.aba = 'classe'; return; } const h = novoHeroi({ nome, classe: n.classe, classePropria: n.classe === 'propria' ? this._classe() : null, aparencia: copia(n.ap) }); salvar(h); som('nivel'); this.tela = 'lista'; this._escolhe(h); },
    };
    if (a !== 'apagar') this.certeza = null; if (!['criar', 'entrar', 'colado', 'nome', 'pnome'].includes(a)) this.erro = ''; if (A[a]?.() !== false) this.desenhar();
  }
  async _vai(codigo) { if (!this.heroi || this.indo) return; this.indo = codigo ? 'Conectando…' : 'Entrando…'; this.desenhar(); try { await this.jogar(this.heroi, codigo); this.fechar(); } catch (e) { console.warn(e); this.erro = 'Não consegui conectar. Confira a internet e o código, ou jogue sozinho.'; } this.indo = null; if (!this.el.hidden) this.desenhar(); }

  desenhar() {
    const y = $('.rolar', this.el)?.scrollTop || 0, f = document.activeElement?.dataset?.a; this.el.innerHTML = this.tela === 'criar' ? this._criar() : this._lista(); const r = $('.rolar', this.el); if (r && this._u === this.tela + (this.n?.aba || '') + (this.n?.ed.aba || '')) r.scrollTop = y; this._u = this.tela + (this.n?.aba || '') + (this.n?.ed.aba || ''); if (f === 'nome') $('[data-a=nome]', this.el)?.focus();
  }
  _lista() {
    const l = herois().sort((a, b) => (b.salvo || 0) - (a.salvo || 0)), h = this.heroi; return `<h1>Game dos Guri</h1><div class="cx"><div class="rolar"><div class="herois">${l.map((x) => `<div class="heroi-l ${x.id === h?.id ? 'sel' : ''}"><button data-a="escolher" data-v="${x.id}"><img src="${retrato(x.aparencia, { ...visualDe(x), arma: null, mao2: null })}" alt=""><b>${esc(x.nome)}</b><small>${esc(classeDe(x).nome)} nível ${x.nivel}</small></button><button class="del" data-a="apagar" data-v="${x.id}" aria-label="Apagar ${esc(x.nome)}">${this.certeza === x.id ? 'Apagar de vez?' : icone('Trash')}</button></div>`).join('')}<button class="novo" data-a="novo">${icone('Plus')}Novo personagem</button></div>
      ${this.colar ? `<label class="cola"><span>Cole o código do personagem</span><textarea rows="3"></textarea></label><button class="bt" data-a="colado">Importar</button>` : ''}${this.erro ? `<p class="erro" role="alert">${this.erro}</p>` : ''}</div>
      <div class="jogar"><button class="bt forte grande" data-a="so" ${this.indo || !h ? 'disabled' : ''}>${icone('Play')}${this.indo || 'Jogar sozinho'}</button><div class="grupo"><button class="bt" data-a="criarsala" ${this.indo ? 'disabled' : ''}>${icone('UserPlus')}Criar sala</button><span class="entrar"><input data-a="sala" value="${esc(this.sala)}" maxlength="12" placeholder="Código" aria-label="Código da sala" autocomplete="off" autocapitalize="characters"><button class="bt ${this.sala ? 'forte' : ''}" data-a="entrar" ${this.indo ? 'disabled' : ''}>Entrar</button></span></div><p class="pe"><button class="texto" data-a="ajustes">Ajustes</button><button class="texto" data-a="importar">Importar</button></p></div></div>`;
  }
  _criar() {
    const n = this.n, c = this._classe(), soma = Object.values(n.prop.atributos).reduce((a, b) => a + b, 0); let d = '';
    if (n.aba === 'guri') d = `<div class="guris">${AMIGOS.map((g) => `<button data-a="guri" data-v="${g.id}" aria-pressed="${n.guri === g.id}"><img src="${retrato(g.ap, { ...g.ap.visual, cabeca: null, costas: null })}" alt=""><b>${g.apelido}</b></button>`).join('')}<button data-a="zero" class="outro" aria-pressed="${n.guri === 'zero'}">${icone('Palette')}<b>Criar do zero</b></button><button data-a="sorte" class="outro" aria-pressed="${n.guri === 'sorte'}">${icone('Dices')}<b>Sortear</b></button></div><p class="nota">Escolha o seu guri. Nome, roupa, cabelo e classe podem mudar.</p>`;
    if (n.aba === 'classe') d = `<div class="classes">${Object.entries(CLASSES).map(([k, x]) => `<button data-a="classe" data-v="${k}" aria-pressed="${n.classe === k}"><b>${x.nome}</b><small>${x.desc}</small></button>`).join('')}<button data-a="classe" data-v="propria" aria-pressed="${n.classe === 'propria'}"><b>Criar a minha</b><small>Você escolhe atributos, arma e habilidades.</small></button></div>${n.classe === 'propria' ? `<label class="linha"><span>Nome da classe</span><input type="text" maxlength="18" value="${esc(n.prop.nome)}" placeholder="Aventureiro" data-a="pnome"></label><h4>Atributos <small>${PONTOS_CLASSE - soma} pontos livres</small></h4>${Object.entries(ATRIBUTOS).map(([k, a]) => `<div class="linha attr"><span>${a.nome}<small>${a.desc}</small></span><button data-a="menos" data-v="${k}" aria-label="Menos ${a.nome}">${icone('Minus')}</button><b>${n.prop.atributos[k]}</b><button data-a="mais" data-v="${k}" aria-label="Mais ${a.nome}" ${soma >= PONTOS_CLASSE ? 'disabled' : ''}>${icone('Plus')}</button></div>`).join('')}<label class="linha"><span>Arma inicial</span><select data-a="parma">${Object.entries(ARMAS).map(([k, a]) => `<option value="${k}" ${k === n.prop.arma ? 'selected' : ''}>${a.nome} (${ATRIBUTOS[a.attr].nome})</option>`).join('')}</select></label><h4>Habilidades <small>${n.prop.habs.length} de 4, na ordem em que liberam</small></h4><div class="fichas">${Object.entries(HABILIDADES).map(([k, h]) => { const i = n.prop.habs.indexOf(k); return `<button data-a="phab" data-v="${k}" aria-pressed="${i >= 0}" title="${h.desc}">${i >= 0 ? `${i + 1}. ` : ''}${h.nome}</button>`; }).join('')}</div>` : `<h4>Habilidades</h4><ul class="habs-c">${c.habs.map((k) => `<li>${icone(HABILIDADES[k].icone)}<div><b>${HABILIDADES[k].nome}</b><small>${HABILIDADES[k].desc}</small></div></li>`).join('')}</ul>`}`;
    if (n.aba === 'aparencia') d = htmlEditor(n.ap, n.ed);
    return `<h1 class="peq">Novo personagem</h1><div class="cx"><div class="abas passos">${Object.entries({ guri: 'Guri', classe: 'Classe', aparencia: 'Aparência' }).map(([k, t]) => `<button data-a="passo" data-v="${k}" aria-pressed="${n.aba === k}">${t}</button>`).join('')}</div><div class="rolar">${d}</div>${this.erro ? `<p class="erro" role="alert">${this.erro}</p>` : ''}<div class="criar">${herois().length ? `<button class="bt" data-a="voltar" aria-label="Voltar">${icone('ChevronLeft')}</button>` : ''}<input data-a="nome" maxlength="18" placeholder="Nome do personagem" aria-label="Nome do personagem" value="${esc(n.nome)}" autocomplete="off"><button class="bt forte" data-a="criar" ${n.nome.trim() ? '' : 'disabled'}>Criar</button></div></div>`;
  }
}
