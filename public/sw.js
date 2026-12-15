/* ABT Academy — service worker
   - páginas: rede primeiro, cópia em cache como recurso offline
   - estáticos: cache primeiro
   - vídeos guardados pelo jovem: cache "abt-videos" (explícito, nunca automático, para poupar dados) */
const STATIC = 'abt-static-v1';
const PAGES = 'abt-pages-v2'; // v2: apaga as cópias antigas, que podiam incluir páginas privadas
// Páginas que nunca ficam guardadas no aparelho (dados pessoais, códigos, áreas da equipa)
const PRIVATE = /^\/(admin|formador|perfil|codigo-recuperacao|registo|entrar|recuperar|autorizacao|api|certificados|v\/)/;
const VIDEOS = 'abt-videos';
const OFFLINE = '/offline';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(STATIC).then((c) => c.addAll([OFFLINE, '/brand/abt-academy_light.svg', '/manifest.webmanifest'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => ![STATIC, PAGES, VIDEOS].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // vídeos: servir da cache se o jovem os guardou (inclui pedidos Range)
  if (/\.(mp4|webm)$/i.test(url.pathname) || url.searchParams.has('abtvideo')) {
    e.respondWith(
      caches.open(VIDEOS).then(async (c) => {
        const hit = await c.match(req.url, { ignoreSearch: false });
        if (!hit) return fetch(req);
        const range = req.headers.get('range');
        if (!range) return hit;
        const buf = await hit.arrayBuffer();
        const [s, en] = range.replace(/bytes=/, '').split('-');
        const start = Number(s), end = en ? Number(en) : buf.byteLength - 1;
        return new Response(buf.slice(start, end + 1), {
          status: 206,
          headers: { 'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes' },
        });
      }),
    );
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/_next/static') || url.pathname.startsWith('/brand') || url.pathname.startsWith('/icons')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { const cp = r.clone(); caches.open(STATIC).then((c) => c.put(req, cp)); return r; })));
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((r) => {
          const noStore = /no-store/.test(r.headers.get('cache-control') || '');
          if (r.ok && !noStore && !PRIVATE.test(url.pathname)) { const cp = r.clone(); caches.open(PAGES).then((c) => c.put(req, cp)); }
          return r;
        })
        .catch(async () => (await caches.match(req)) || caches.match(OFFLINE)),
    );
  }
});

self.addEventListener('message', async (e) => {
  const { type, url } = e.data || {};
  // Ao sair da conta: apagar as páginas guardadas (aparelhos partilhados)
  if (type === 'logout') { await caches.delete(PAGES); return; }
  const c = await caches.open(VIDEOS);
  if (type === 'save-video') {
    try {
      const r = await fetch(url, { mode: 'cors' });
      if (!r.ok) throw new Error(String(r.status));
      await c.put(url, r);
      e.source && e.source.postMessage({ type: 'video-saved', url });
    } catch (err) {
      e.source && e.source.postMessage({ type: 'video-error', url, message: String(err) });
    }
  }
  if (type === 'remove-video') { await c.delete(url); e.source && e.source.postMessage({ type: 'video-removed', url }); }
});
