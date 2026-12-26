// Guarda o jogo no aparelho para abrir rapido e sem internet. Arquivo com a versao no endereco vem do que ja esta guardado; a pagina vem sempre da internet, se houver.
const FIXO = 'guri-fixo', PAGINA = 'guri-pagina', ESPERA = 4000;
const fixo = (u) => u.origin === location.origin && (u.pathname.startsWith('/assets/') || (/^\/(modelos|texturas)\//.test(u.pathname) && u.searchParams.has('v')));
const solta = (u) => u.origin === location.origin && (/^\/vozes\/\w+\.json$/.test(u.pathname) || /^\/(icone|app-)[\w-]*\.(svg|png)$/.test(u.pathname) || u.pathname === '/app.webmanifest');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || q.headers.has('range')) return;
  if (q.mode === 'navigate' && u.origin === location.origin && u.pathname === '/') e.respondWith(daInternet(q, '/', PAGINA));
  else if (fixo(u)) e.respondWith(doAparelho(q)); else if (solta(u)) e.respondWith(daInternet(q, u.pathname, PAGINA));
});
async function doAparelho(q) {
  const c = await caches.open(FIXO), tem = await c.match(q.url); if (tem) return tem; const r = await fetch(q); if (r.ok && r.status === 200) c.put(q.url, r.clone()).catch(() => {}); return r;
}
/** Internet primeiro; se demorar ou falhar, a ultima copia boa. */
async function daInternet(q, chave, nome) {
  const c = await caches.open(nome), rede = fetch(q).then((r) => { if (r.ok && !r.redirected) c.put(chave, r.clone()).catch(() => {}); return r; });
  const tem = await c.match(chave); if (!tem) return rede; rede.catch(() => {}); return Promise.race([rede.then((r) => (r.ok ? r : tem)).catch(() => tem), new Promise((ok) => setTimeout(ok, ESPERA, tem))]);
}
// O jogo avisa o que usou (para guardar na primeira visita, quando este arquivo ainda nao cuidava dela) e o que vale na versao de agora.
self.addEventListener('message', (e) => { if (e.data?.tipo === 'guarda') e.waitUntil(arruma(e.data)); });
async function arruma({ usados = [], valem = [] }) {
  const c = await caches.open(FIXO), vale = new Set(valem.map((x) => new URL(x, location.origin).href));
  if (vale.size) for (const k of await c.keys()) if (!vale.has(k.url)) await c.delete(k);
  for (const x of usados) { const u = new URL(x); if (fixo(u) && vale.has(u.href) && !(await c.match(u.href))) await c.add(u.href).catch(() => {}); }
  const p = await caches.open(PAGINA); if (!(await p.match('/'))) await p.add('/').catch(() => {}); for (const x of usados) { const u = new URL(x); if (solta(u) && !(await p.match(u.pathname))) await p.add(u.pathname).catch(() => {}); }
}
