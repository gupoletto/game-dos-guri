// Painel da Dona Marola, no porto: comprar o proximo casco, melhorar, pintar e dar nome ao barco. As contas ficam em barcos.js.
import { som } from './audio.js';
import { BARCOS, OBRAS_BARCO, PINTURAS, TOPO_OBRA, comprarBarco, faltaDoBarco, fichaBarco, melhorarBarco, nomeLimpoDeBarco } from './barcos.js';
import { Barco } from './cascos.js';
import { MATERIAIS } from './dados.js';
import { icone } from './icones.js';
import { SEM_MAR } from './historia/mar.js';
import { ilhasDe } from './missoes.js';
import { ILHAS } from './ilhas.js';
import { fotoDe } from './retrato.js';
import { esc, num } from './ui.js';

const foto = (d, cores) => fotoDe(`barco|${d.id}|${cores.join('')}`, () => { const b = new Barco(d.id, cores); b.animar(0.03, { vel: 3 }); return b.grupo; }, { giro: 2.3, alto: 0.2 });
const teto = BARCOS.map((b) => fichaBarco(b, { casco: TOPO_OBRA, velas: TOPO_OBRA, canhoes: TOPO_OBRA })), MAIOR = { vel: Math.max(...teto.map((f) => f.vel)), vida: Math.max(...teto.map((f) => f.vida)), tiro: Math.max(...teto.map((f, i) => f.dano * BARCOS[i].bocas.length)) };
const barra = (nome, v, m) => `<span class="medida"><small>${nome}</small><s><i style="width:${Math.min(100, (v / m) * 100).toFixed(0)}%"></i></s></span>`;
const medidas = (d, b) => { const f = fichaBarco(d, b); return `<div class="medidas">${barra('Velocidade', f.vel, MAIOR.vel)}${barra('Casco', f.vida, MAIOR.vida)}${barra('Tiro', f.dano * d.bocas.length, MAIOR.tiro)}</div>`; };
const NOMES = { vela: 'Vela', vela2: 'Listra', pintura: 'Casco' }, LINHO = 45, mostrar = ['madeira', 'linho', 'minerio', 'dobrao', 'pena', 'perola'];
const sabeNavio = (h) => !!h.hist.feitas[SEM_MAR];
/** Depois de mudar o barco: o que estava ancorado com a cara antiga vai embora, e os amigos ficam sabendo. */
const mudou = (j) => { if (!j.mar.abordo) j.mar.largar(); j.mudou(); j.salvar(); j.rede.anunciar(); };

export const painelBarco = ({ bt, custo, gota }) => ({
  html: (ui, j) => {
    const h = j.heroi, b = h.barco, tenho = `<div class="tenhos"><span class="tenho">${icone('Coins')}${num(h.ouro)}</span>${mostrar.filter((k) => h.materiais[k] || k === 'madeira' || k === 'linho').map((k) => `<span class="tenho">${gota(k)}${num(h.materiais[k] || 0)} ${MATERIAIS[k].nome}</span>`).join('')}</div>`;
    const topo = b.tem ? `<label class="linha nomebarco"><span>Nome do barco</span><input type="text" maxlength="18" value="${esc(b.nome)}" placeholder="${esc(BARCOS[b.usa - 1].nome)}" data-a="nomeBarco" aria-label="Nome do barco"></label>` : '<p class="nota">Você ainda não tem barco. A Dona Marola ajuda com o primeiro: fale com ela e aceite a missão <b>Gente que boia</b>.</p>';
    const cartas = BARCOS.map((d, i) => {
      const n = i + 1, tem = b.tem >= n, usa = tem && b.usa === n, vez = b.tem === i, nao = vez && d.custo ? (h.nivel < d.nivel ? `Libera no nível ${d.nivel}` : d.id === 'navio' && !sabeNavio(h) ? 'Peça à Dona Marola a missão O navio sem mar' : faltaDoBarco(h, d.custo)) : '';
      return `<div class="imovel barco ${usa ? 'usa' : ''} ${tem || vez ? '' : 'longe'}"><img src="${foto(d, b.cores)}" alt=""><div><b>${d.nome}</b><small>nível ${d.nivel} · leva ${d.lugares.length + 1} ${d.lugares.length ? 'pessoas' : 'pessoa'} · ${d.bocas.length > 1 ? `${d.bocas.length} tiros de cada lado` : 'arpão'}</small><p>${d.fala}</p>${medidas(d, b)}${usa ? '<span class="sua">No porto, pronto para sair</span>' : tem ? bt('usarBarco', n, 'Usar este') : vez && d.custo ? `<div class="preco">${custo(d.custo)}</div>${bt('comprarBarco', d.id, nao || `Construir ${d.nome}`, { c: 'forte', d: !!nao, i: 'Hammer' })}` : vez ? '<small>A Dona Marola dá de presente na primeira missão</small>' : `<small>Primeiro construa: ${BARCOS[i - 1].nome}</small>`}</div></div>`;
    }).join('');
    const obras = b.tem ? `<h4>Melhorias <small>valem para todos os seus barcos</small></h4><div class="lista">${Object.entries(OBRAS_BARCO).map(([k, o]) => {
      const n = b[k], cheio = n >= TOPO_OBRA, c = cheio ? null : o.de(n + 1), nao = cheio ? '' : n >= b.tem + 1 ? `Pede um barco maior que ${BARCOS[b.tem - 1].nome.toLowerCase()}` : faltaDoBarco(h, c);
      return `<div class="cart obrabarco"><span class="quad">${icone(o.icone)}</span><div><b>${o.nome}</b><span class="rank" aria-label="Nível ${n} de ${TOPO_OBRA}">${'■'.repeat(n)}<s>${'■'.repeat(TOPO_OBRA - n)}</s></span><p>${o.dica} por nível</p>${cheio ? '<small>No máximo</small>' : `<div class="preco">${custo(c)}</div>`}</div>${cheio ? '' : bt('melhorarBarco', k, nao || 'Melhorar', { c: 'forte', d: !!nao })}</div>`;
    }).join('')}</div><h4>Pintura</h4><div class="tintas">${Object.entries(PINTURAS).map(([k, l], q) => `<div><small>${NOMES[k]}</small><div class="pelos">${l.map((c, i) => `<button data-a="tinta" data-v="${q}.${i}" aria-pressed="${b.cores[q] === i}" aria-label="${NOMES[k]}: cor ${i + 1}" style="--c:${c}"></button>`).join('')}</div></div>`).join('')}</div>` : '';
    return `${tenho}${topo}${cartas}${obras}<h4>Armazém</h4><div class="cart"><span class="quad">${gota('linho')}</span><div><b>${MATERIAIS.linho.nome}</b><p>Também cai dos piratas e vem na carga que boia</p></div>${bt('linho', 1, `Comprar por ${LINHO}`, { d: h.ouro < LINHO })}</div><p class="nota">Ilhas descobertas: <b>${ilhasDe(h.hist).length} de ${ILHAS.length}</b>. Para chamar o barco, entre na água ou vá até a ponta do píer.</p>`;
  },
  acoes: {
    comprarBarco: (ui, j) => { const r = comprarBarco(j.heroi, sabeNavio(j.heroi)); if (r) { som('erro'); ui.aviso(r, 'ruim'); return; } const d = BARCOS[j.heroi.barco.tem - 1]; som('raro'); som('vela'); ui.banner(d.nome, 'Seu barco novo está na água!'); j.pontuar(8); mudou(j); j.aventura.evento('barco', d.id); },
    usarBarco: (ui, j, e, v) => { const b = j.heroi.barco; if (+v >= 1 && +v <= b.tem) { b.usa = +v; som('vela'); mudou(j); } },
    melhorarBarco: (ui, j, e, v) => { const r = melhorarBarco(j.heroi, v); if (r) { som('erro'); ui.aviso(r, 'ruim'); return; } som('ferro'); som('tabua'); ui.aviso(`${OBRAS_BARCO[v].nome}: nível ${j.heroi.barco[v]}`, 'bom'); mudou(j); },
    tinta: (ui, j, e, v) => { const [q, i] = v.split('.').map(Number), k = Object.keys(PINTURAS)[q]; if (!PINTURAS[k]?.[i]) return; j.heroi.barco.cores[q] = i; som('pegar'); mudou(j); },
    linho: (ui, j) => { const h = j.heroi; if (h.ouro < LINHO) { som('erro'); return; } h.ouro -= LINHO; h.materiais.linho = (h.materiais.linho || 0) + 1; som('moeda'); j.salvar(); },
    nomeBarco: (ui, j, e, v, el, x) => { j.heroi.barco.nome = nomeLimpoDeBarco(x); clearTimeout(ui._tb); ui._tb = setTimeout(() => { j.salvar(); j.rede.anunciar(); }, 700); return false; },
  },
});
