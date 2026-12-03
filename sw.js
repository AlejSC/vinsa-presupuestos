// Cache para usar la app sin internet. index y datos: primero la red (para tener precios nuevos); el resto: primero la cache.
const C = 'vinsa-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const red = u.origin === location.origin && (u.pathname.endsWith('/') || /index\.html$|datos\.bin$|manifest\.webmanifest$/.test(u.pathname));
  if (red) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); }
    return r;
  })));
});