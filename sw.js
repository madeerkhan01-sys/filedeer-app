// Keeps the site working without a connection once a page has been used.
const C = 'filedeer-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== C).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/') || e.request.headers.has('range')) return;
  const keep = (r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then((s) => s.put(e.request, c))); } return r; };
  if (/\/(_astro|vendor)\//.test(u.pathname)) e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
