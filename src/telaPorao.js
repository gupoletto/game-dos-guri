// Painel do elevador: escolher por onde comecar, descer junto com quem ja esta la embaixo e gastar as fichas no balcao do Seu Valdemar. Contas em masmorra.js.
import { som } from './audio.js';
import { MATERIAIS, RARIDADES } from './dados.js';
import { acordada } from './encantos.js';
import { icone } from './icones.js';
import { ANDAR_MAX, BALCAO, TEMAS, nivelDoAndar, paradas } from './masmorra.js';
import { criarItem } from './regras.js';
import { esc, num } from './ui.js';

export const NIVEL_PORAO = 5;
export const painelPorao = ({ bt, gota }) => ({
  html: (ui, j) => {
    const h = j.heroi, s = h.porao, P = j.porao, p = P.p, topo = `<div class="tenhos"><span class="tenho">${icone('Ticket')}${num(s.fichas)} ${s.fichas === 1 ? 'ficha' : 'fichas'}</span><span class="tenho">${icone('ArrowDownToLine')}${s.fundo ? `Mais fundo: ${s.fundo}º andar` : 'Nenhum andar ainda'}</span></div>`;
    if (P.dentro) { const n = p ? p.andar + 1 : 0, fim = n > ANDAR_MAX; return `${topo}<div class="lista"><div class="cart"><span class="quad">${icone('ArrowDownToLine')}</span><div><b>${fim ? 'Fim da linha' : `${n}º andar`}</b><p>${fim ? 'O botão de baixo gastou. Nem o Seu Valdemar sabia que tinha fim.' : `Inimigos perto do nível ${nivelDoAndar(n)}${n % 3 ? '' : ' · tem alguém importante lá'}`}</p></div>${fim ? '' : bt('descer', 1, 'Descer', { c: 'forte' })}</div><div class="cart"><span class="quad">${icone('Footprints')}</span><div><b>Escada de serviço</b><p>Volta para a mata com tudo o que você juntou</p></div>${bt('subirEscada', 1, 'Subir')}</div></div><p class="nota">Quem estiver no andar desce junto.</p>`; }
    if (h.nivel < NIVEL_PORAO) return `<p class="nota">O botão está alto demais para você. Volte no nível ${NIVEL_PORAO}.</p>`;
    const la = P.gente(), por = la.length ? `<div class="cart"><span class="quad">${icone('Users')}</span><div><b>${la.map((o) => esc(o.info?.nome || 'Alguém')).join(', ')} no ${p?.andar || '?'}º andar</b><p>${p ? `${TEMAS[p.tema].nome} · inimigos perto do nível ${p.nivel}` : ''}</p></div>${bt('entrar', p?.andar || 1, 'Descer até lá', { c: 'forte' })}</div>`
      : paradas(s.fundo).reverse().map((n, i) => `<div class="cart"><span class="quad"><b>${n}º</b></span><div><b>${n === 1 ? 'Desde o começo' : `Direto para o ${n}º andar`}</b><p>Inimigos perto do nível ${nivelDoAndar(n)}</p></div>${bt('entrar', n, 'Descer', i ? {} : { c: 'forte' })}</div>`).join('');
    const loja = BALCAO.map((o) => { const c = o.material ? MATERIAIS[o.material[0]].cor : RARIDADES[o.raridade].cor; return `<div class="cart"><span class="quad" style="--cor:${c}">${o.material ? gota(o.material[0]) : icone(o.icone)}</span><div><b>${o.nome}</b><p>${o.material ? 'Direto do almoxarifado' : 'Vem um equipamento do seu nível'}</p></div>${bt('ficha', o.id, `${o.custo} fichas`, { d: s.fichas < o.custo })}</div>`; }).join('');
    return `${topo}<div class="lista">${por}</div><p class="nota">Cada visita sorteia salas novas. Acenda os fusíveis para o elevador descer mais, e a cada três andares o elevador ganha um atalho. Quem cai volta para cima sem perder nada.</p><h4>Balcão do Seu Valdemar</h4><div class="lista">${loja}</div>`;
  },
  acoes: {
    entrar: (ui, j, e, v) => j.porao.entrar(+v || 1), descer: (ui, j) => j.porao.descer(), subirEscada: (ui, j) => j.porao.sair(),
    ficha: (ui, j, e, v) => {
      const o = BALCAO.find((q) => q.id === v), h = j.heroi; if (!o || h.porao.fichas < o.custo) { som('erro'); return; } if (o.raridade && h.mochila.length >= 48) { som('erro'); return ui.aviso('Mochila cheia', 'ruim'); }
      h.porao.fichas -= o.custo; if (o.material) { h.materiais[o.material[0]] = (h.materiais[o.material[0]] || 0) + o.material[1]; ui.aviso(`+${o.material[1]} ${MATERIAIS[o.material[0]].nome}`, 'bom'); som('pegar'); } else { const i = acordada(criarItem({ nivel: Math.min(50, h.nivel), raridade: o.raridade })); h.mochila.push(i); ui.aviso(`Dentro do pacote: ${i.nome}`, 'bom'); som('raro'); } j.salvar(); ui.marcar();
    },
  },
});
