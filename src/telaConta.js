// Telas da conta, dentro da tela inicial: entrar, criar, codigo de resgate, trocar senha, versoes guardadas e apagar.
import { som } from './audio.js';
import { conta } from './conta.js';
import { icone } from './icones.js';
import { herois, soltos } from './save.js';
import { esc } from './ui.js';

const $ = (s, r) => r.querySelector(s), campo = (nome, rotulo, extra) => `<label class="campo"><span>${rotulo}</span><input name="${nome}" ${extra}></label>`;
const senha = (nome, rotulo, nova) => campo(nome, rotulo, `type="password" autocomplete="${nova ? 'new' : 'current'}-password" maxlength="100" required ${nova ? 'minlength="6"' : ''}`);
const apelido = () => campo('nome', 'Apelido da conta', `type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="20" required value="${esc(conta.nome)}"`);
const ha = (t) => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} dia${m < 2160 ? '' : 's'}`; };
export const situacao = () => (conta.estado === 'fora' ? 'Sem conta' : conta.estado === 'entrar' ? 'Entre de novo' : conta._indo ? 'Salvando…' : conta.estado === 'sem' ? 'Sem contato: salvo só aqui' : conta.d.quando ? `Salvo ${ha(conta.d.quando)}` : 'Conectada');

/** Faixa que aparece em cima dos personagens. */
export const faixa = () => (conta.d ? `<button class="conta ${conta.estado}" data-a="conta">${icone(conta.estado === 'ok' ? 'Cloud' : 'CloudOff')}<span><b>${esc(conta.nome)}</b><small>${situacao()}</small></span></button>` : `<button class="conta" data-a="conta">${icone('UserRound')}<span><b>Entrar ou criar conta</b><small>O mesmo personagem no celular e no computador</small></span></button>`);

const LEVA = () => { const n = soltos().length; return n && !conta.dentro ? `<label class="linha leva"><input type="checkbox" name="levar" checked><span>Levar para a conta ${n === 1 ? 'o personagem' : `os ${n} personagens`} deste aparelho</span></label>` : ''; };
const ERRO = '<p class="erro" role="alert"></p>', MOSTRA = '<label class="linha leva"><input type="checkbox" data-mostra><span>Mostrar a senha</span></label>', volta = (v = '', t = 'Voltar') => `<button type="button" class="bt" data-a="ct" data-v="${v}">${t}</button>`;
const TELAS = {
  entrar: () => `<form data-f="entrar">${apelido()}${senha('senha', 'Senha')}${MOSTRA}${LEVA()}${ERRO}<div class="bts"><button class="bt forte" type="submit">Entrar</button><button type="button" class="texto" data-a="ct" data-v="resgate">Esqueci a senha</button>${volta('fechar')}</div></form>`,
  criar: () => `<form data-f="criar">${apelido()}${senha('senha', 'Senha, com pelo menos 6 letras ou números', true)}${MOSTRA}${LEVA()}<p class="nota">Não pedimos e-mail nem telefone. Invente uma senha só para o jogo, diferente da do seu e-mail e do banco.</p>${ERRO}<div class="bts"><button class="bt forte" type="submit">Criar conta</button>${volta('fechar')}</div></form>`,
  resgate: () => `<form data-f="resgate"><p class="nota">Use o código de resgate que apareceu quando a conta foi criada. Se a conta ainda estiver aberta em outro aparelho, seu progresso continua lá.</p>${apelido()}${campo('resgate', 'Código de resgate', 'type="text" autocomplete="off" autocapitalize="characters" maxlength="20" required placeholder="ABCD-EFGH-JKMN"')}${senha('nova', 'Senha nova', true)}${MOSTRA}${LEVA()}${ERRO}<div class="bts"><button class="bt forte" type="submit">Trocar e entrar</button>${volta('entrar')}</div></form>`,
  codigo: (t) => `<div class="resgate"><p>Conta pronta! Guarde este código. Se você esquecer a senha, <b>só ele</b> abre a conta.</p><output>${esc(t.codigo)}</output><p class="nota">Tire um print ou copie para um lugar seguro. Ele não aparece de novo.</p><div class="bts"><button class="bt" data-a="ct" data-v="copiar">${icone('Copy')}<span>Copiar</span></button><button class="bt forte" data-a="ct" data-v="pronto">Já guardei</button></div></div>`,
  painel: () => `<p class="situ">${icone(conta.estado === 'ok' ? 'Cloud' : 'CloudOff')} ${situacao()}</p><p class="nota">Entre com esta conta em outro celular ou computador e seus personagens aparecem lá. O jogo salva na conta sozinho.</p>${ERRO}<div class="bts"><button class="bt forte" data-a="ct" data-v="agora">Salvar agora</button><button class="bt" data-a="ct" data-v="senha">Trocar senha</button><button class="bt" data-a="ct" data-v="sair">Sair da conta</button>${volta('fechar')}</div>
    ${conta.d.guardados?.length ? `<h3>Versões guardadas</h3><p class="nota">Quando o mesmo personagem avança em dois aparelhos sem internet, fica o mais adiantado. O outro vem para cá.</p><div class="lista">${conta.d.guardados.map((g) => `<div class="cart"><span class="quad" style="--cor:#6fd8ff">${icone('History')}</span><div><b>${esc(g.nome)}</b><small>nível ${+g.nivel || 1} · ${new Date(g.em).toLocaleDateString('pt-BR')}</small></div><button class="bt" data-a="ct" data-v="recuperar:${esc(g.h)}">Recuperar</button></div>`).join('')}</div>` : ''}<p><button class="texto" data-a="ct" data-v="apagar">Apagar a conta</button></p>`,
  senha: () => `<form data-f="senha"><input type="text" name="nome" autocomplete="username" value="${esc(conta.nome)}" hidden>${senha('senha', 'Senha de agora')}${senha('nova', 'Senha nova', true)}${MOSTRA}${ERRO}<div class="bts"><button class="bt forte" type="submit">Trocar senha</button>${volta('painel')}</div></form>`,
  apagar: () => `<form data-f="apagar"><p>Isso apaga a conta <b>${esc(conta.nome)}</b> da internet. Os personagens que estão neste aparelho continuam nele.</p>${senha('senha', 'Confirme com a senha')}${ERRO}<div class="bts"><button class="bt ruim" type="submit">Apagar a conta</button>${volta('painel')}</div></form>`,
  saiu: () => `<p>${icone('Check')} Você saiu da conta. Para voltar, entre com o apelido e a senha.</p><div class="bts">${volta('fechar', 'Continuar')}</div>`,
};
export const abrirConta = (t) => { t.modo = !conta.d ? 'criar' : conta.dentro ? 'painel' : 'entrar'; };
export function htmlConta(t) {
  const m = t.modo, dois = m === 'entrar' || m === 'criar'; return `<h1 class="peq">${m === 'codigo' ? 'Código de resgate' : m === 'painel' ? esc(conta.nome) : 'Sua conta'}</h1><div class="cx">${dois ? `<div class="abas passos">${[['criar', 'Criar conta'], ['entrar', 'Já tenho conta']].map(([k, n]) => `<button data-a="ct" data-v="${k}" aria-pressed="${m === k}">${n}</button>`).join('')}</div>` : ''}<div class="rolar ct">${(TELAS[m] || TELAS.criar)(t)}</div></div>`;
}
/** Botoes. Devolve false quando a tela nao precisa ser refeita. */
export function acaoConta(ini, v, el) {
  const t = ini.ct, erro = (x) => { const e = $('.erro', ini.el); if (e) e.textContent = x; }, fecha = () => { ini.ct = null; ini.voltarDaConta(); };
  if (v === 'fechar') return fecha(); if (v === 'pronto') { t.codigo = null; return fecha(); }
  if (v === 'copiar') { navigator.clipboard?.writeText(t.codigo).then(() => { $('span', el).textContent = 'Copiado!'; }, () => { $('span', el).textContent = 'Não deu: tire um print'; }); return false; }
  if (v === 'agora') { conta.juntar().then((ok) => { if (ok) som('pegar'); else ini.desenhar(); }); return true; }
  if (v === 'sair') { el.disabled = true; el.textContent = 'Saindo…'; conta.sair().then((ok) => { t.modo = 'saiu'; if (!ok) ini.recado = 'Sem internet para salvar tudo. O que faltou continua neste aparelho e vai para a conta quando você entrar de novo.'; ini.desenhar(); }); return false; }
  if (v.startsWith('recuperar:')) { el.disabled = true; conta.recuperar(v.slice(10)).then((h) => { som('nivel'); ini.recado = `${h.nome} voltou para a sua lista.`; ini.ct = null; ini.voltarDaConta(h); ini.desenhar(); }, (e) => { el.disabled = false; erro(e.message); }); return false; }
  t.modo = v; return true;
}
export async function enviarConta(ini, f) {
  const d = Object.fromEntries(new FormData(f)), b = $('[type=submit]', f), e = $('.erro', f), antes = b.textContent, t = ini.ct; if (b.disabled) return; e.textContent = ''; b.disabled = true; b.textContent = 'Um instante…';
  try {
    if (f.dataset.f === 'criar') { const r = await conta.criar(d.nome, d.senha, !!d.levar); t.codigo = r.resgate; t.modo = 'codigo'; }
    if (f.dataset.f === 'entrar') { await conta.entrar(d.nome, d.senha, !!d.levar); ini.ct = null; ini.recado = herois().length ? '' : 'Conta aberta! Ela ainda não tem personagens: crie o primeiro.'; ini.voltarDaConta(); }
    if (f.dataset.f === 'resgate') { const r = await conta.resgatar(d.nome, d.resgate, d.nova, !!d.levar); t.codigo = r.resgate; t.modo = 'codigo'; }
    if (f.dataset.f === 'senha') { await conta.trocarSenha(d.senha, d.nova); t.modo = 'painel'; ini.recado = 'Senha trocada. Nos outros aparelhos, entre de novo.'; }
    if (f.dataset.f === 'apagar') { await conta.apagarConta(d.senha); ini.ct = null; ini.recado = 'Conta apagada. Seus personagens continuam neste aparelho.'; ini.voltarDaConta(); }
    som('nivel'); ini.desenhar();
  } catch (x) { som('erro'); e.textContent = x.message; b.disabled = false; b.textContent = antes; if (x.codigo === 'existe') { const n = d.nome; t.modo = 'entrar'; ini.desenhar(); $('[name=nome]', ini.el).value = n; $('.erro', ini.el).textContent = x.message; } }
}
