// Tudo que e do aparelho: zoom da pagina, tela cheia, tela sempre acesa, instalar como aplicativo e funcionar sem internet.
import { icone } from './icones.js';
import { config, exportar, herois, importar, salvarConfig } from './save.js';

const nav = globalThis.navigator || {}, combina = (q) => !!globalThis.matchMedia?.(q).matches;
export const iphone = /iP(hone|ad|od)/.test(nav.userAgent || '') || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
/** Aberto pelo icone da tela de inicio? */
const APP = nav.standalone === true || combina('(display-mode: standalone)') || combina('(display-mode: fullscreen)'); export const noAplicativo = () => APP; // visto so ao abrir: tela cheia no navegador tambem conta como 'fullscreen'
/** Navegador de dentro de outro aplicativo (Instagram, Facebook…): ali nao da para instalar. */
export const embutido = /Instagram|FBAN|FBAV|Line\/|; wv\)/.test(nav.userAgent || '');

// ------------------------------------------------------------------ zoom da pagina
/** O iPhone ignora o user-scalable=no: dois dedos em botoes diferentes viram pinca e a pagina fica ampliada, sem volta. */
export function segurarZoom() {
  const nao = (e) => { if (e.cancelable) e.preventDefault(); };
  for (const t of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(t, nao, { passive: false });
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || (e.scale !== undefined && e.scale !== 1)) nao(e); }, { passive: false });
  const v = globalThis.visualViewport, m = document.querySelector('meta[name=viewport]'); if (!v || !m) return; const certo = m.content; let t = 0;
  // se mesmo assim ampliar (acessibilidade, campo de texto), volta sozinho quando a pessoa termina de escrever
  const volta = () => { clearTimeout(t); if (v.scale < 1.02) return; t = setTimeout(() => { if (v.scale < 1.02 || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return; m.content = certo.replace('initial-scale=1', 'initial-scale=1.001'); requestAnimationFrame(() => { m.content = certo; scrollTo(0, 0); }); }, 250); };
  v.addEventListener('resize', volta); document.addEventListener('focusout', volta);
}

// ------------------------------------------------------------------ tela
/** Tela cheia e deitada, onde o navegador deixa (Android). Precisa vir de um toque. */
export async function telaCheia() {
  const d = document, r = d.documentElement; if (noAplicativo() && !d.fullscreenElement) { try { await screen.orientation?.lock?.('landscape'); } catch { /* o aparelho decide */ } return; }
  try { if (!d.fullscreenElement && r.requestFullscreen) await r.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { /* iPhone nao tem: la o caminho e o aplicativo */ }
}
export const temTelaCheia = () => !!document.fullscreenEnabled && !noAplicativo();
let trava = null, querAcesa = false;
/** Nao deixa a tela apagar no meio do jogo. */
export async function telaAcesa(liga = querAcesa) { querAcesa = liga; try { if (!liga) { await trava?.release(); trava = null; } else if (!document.hidden && (!trava || trava.released)) trava = await nav.wakeLock?.request('screen'); } catch { trava = null; } }
if (globalThis.document) document.addEventListener('visibilitychange', () => { if (!document.hidden && querAcesa) telaAcesa(true); });

// ------------------------------------------------------------------ instalar
let convite = null; const ouvintes = new Set();
export const aoPoderInstalar = (f) => { ouvintes.add(f); };
if (globalThis.addEventListener) {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); convite = e; for (const f of ouvintes) f(); });
  addEventListener('appinstalled', () => { convite = null; for (const f of ouvintes) f('pronto'); });
}
/** 'direto' (o navegador tem o botao), 'iphone' (passo a passo), 'menu' (outros celulares) ou null (ja esta no aplicativo ou e computador sem suporte). */
export const jeitoDeInstalar = (toque) => (noAplicativo() ? null : convite ? 'direto' : iphone ? 'iphone' : toque ? 'menu' : null);
export async function instalarDireto() { const c = convite; if (!c) return false; convite = null; await c.prompt(); return (await c.userChoice).outcome === 'accepted'; }

/** No iPhone o aplicativo tem memoria separada do Safari. O personagem vai no endereco, depois do #, que nunca sai do aparelho. */
const para64 = (b) => btoa(Array.from(b, (c) => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), de64 = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const passa = async (b, s) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
export const apertar = async (t) => para64(await passa(new TextEncoder().encode(t), new CompressionStream('deflate-raw')));
export const soltar = async (t) => new TextDecoder().decode(await passa(de64(t), new DecompressionStream('deflate-raw')));
export async function levarNoEndereco(h) { try { history.replaceState(null, '', `/#guri=${await apertar(exportar(h))}`); return true; } catch { return false; } }
export const limparEndereco = () => { if (location.hash.startsWith('#guri=')) history.replaceState(null, '', '/'); };
/** Primeira vez no aplicativo: traz o personagem que veio no endereco. Depois disso, quem vale e o que esta guardado aqui. */
export async function trazerDoEndereco() {
  const c = location.hash.match(/^#guri=([\w-]{20,60000})$/)?.[1]; if (!c) return null; if (!noAplicativo()) { limparEndereco(); return null; } if (herois().length || localStorage.getItem('guri.trouxe')) return null;
  try { const h = importar(await soltar(c)); if (h) localStorage.setItem('guri.trouxe', '1'); return h; } catch { return null; }
}

const limpo = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), item = (i, t) => `<li>${icone(i)}<span>${t}</span></li>`;
/** Copia o personagem para levar a outro lugar. Devolve se deu certo. */
export async function copiarHeroi(h) { try { await nav.clipboard.writeText(exportar(h)); return true; } catch { return false; } }
/** Instala na hora quando o navegador deixa; senao mostra o passo a passo do aparelho. */
export async function instalar(h) {
  if (convite) return instalarDireto(); document.querySelector('.passos-app')?.remove(); const leva = iphone && h ? await levarNoEndereco(h) : false, d = document.createElement('div'); d.className = 'passos-app'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Instalar o jogo');
  const passos = embutido ? item('Ellipsis', 'Você está dentro de outro aplicativo, e aqui não dá para instalar. Abra este endereço no <b>Safari</b> ou no <b>Chrome</b> e toque em instalar de novo.')
    : iphone ? item('Share', 'Toque em <b>Compartilhar</b>. Nos iPhones mais novos ele fica dentro do botão <b>•••</b>, ao lado do endereço.') + item('SquarePlus', 'Desça a lista e toque em <b>Adicionar à Tela de Início</b>, depois em <b>Adicionar</b>.') + item('Smartphone', 'Abra pelo ícone novo, com o celular deitado. O jogo ocupa a tela toda, sem a barra do navegador.')
      : item('Menu', 'Abra o menu do navegador (<b>⋮</b>).') + item('SquarePlus', 'Toque em <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.') + item('Smartphone', 'Abra pelo ícone novo.');
  const nota = iphone && h && !embutido ? `<p class="nota">No iPhone, o aplicativo guarda os personagens separado do navegador. Se você tem conta, é só entrar nela por lá. ${leva ? `<b>${limpo(h.nome)}</b> vai junto. Se não aparecer lá` : 'Para levar o seu'}, toque em copiar aqui e em <b>Colar personagem</b> lá.</p>` : '';
  d.innerHTML = `<div><h2>Colocar o jogo na tela de início</h2><ol>${passos}</ol>${nota}<div class="bts">${nota ? '<button class="bt" data-c>Copiar personagem</button>' : ''}<button class="bt forte" data-f>Entendi</button></div></div>`;
  const fecha = () => { d.remove(); limparEndereco(); }; d.addEventListener('click', async (e) => { const b = e.target.closest('button'); if (b?.dataset.c !== undefined) { b.textContent = (await copiarHeroi(h)) ? 'Copiado!' : 'Não consegui copiar'; return; } if (b || e.target === d) fecha(); }); document.body.append(d); d.querySelector('[data-f]').focus({ preventScroll: true });
}

// ------------------------------------------------------------------ em pe ou deitado
const emPe = globalThis.matchMedia?.('(orientation: portrait) and (max-width: 760px)');
/** O aviso para virar o celular esta na tela? */
export const pedeVirar = () => !!emPe?.matches && document.body.classList.contains('toque') && !config.emPe;
export function avisoDeVirar() {
  document.body.classList.toggle('em-pe', !!config.emPe); const d = document.createElement('div'), gira = !iphone && document.fullscreenEnabled; d.id = 'vire'; d.innerHTML = `${icone('Smartphone')}<b>Vire o celular</b><p>O jogo foi feito para jogar deitado.</p><p class="nota">Se a tela não girar, desligue o bloqueio de rotação do aparelho.</p>${gira ? '<button class="bt forte" data-g>Virar agora</button>' : ''}<button class="texto" data-p>Jogar em pé mesmo assim</button>`;
  d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g !== undefined) return telaCheia(); config.emPe = true; salvarConfig(); document.body.classList.add('em-pe'); }); document.body.append(d);
}

// ------------------------------------------------------------------ sem internet e versoes novas
/** Liga o guardador de arquivos e entrega a ele o que o jogo acabou de baixar. */
export async function guardarNoAparelho() {
  if (!import.meta.env?.PROD || !nav.serviceWorker) return;
  try {
    await nav.serviceWorker.register('/sw.js'); const r = await nav.serviceWorker.ready, lista = await fetch('/lista.json', { cache: 'no-store' }).then((x) => x.json()); versao = lista.versao;
    const usados = performance.getEntriesByType('resource').map((x) => x.name).filter((u) => u.startsWith(location.origin)); r.active?.postMessage({ tipo: 'guarda', usados, valem: lista.arquivos }); nav.storage?.persist?.().catch(() => {});
  } catch { /* sem isso o jogo so nao abre desconectado */ }
}
let versao = null;
/** Saiu versao nova enquanto o jogo estava aberto? */
export async function temVersaoNova() { if (!versao) return false; try { return (await fetch('/lista.json', { cache: 'no-store' }).then((x) => x.json())).versao !== versao; } catch { return false; } }
