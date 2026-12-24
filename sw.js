// Сайт открывается и без интернета: сначала берём свежую версию, а без сети показываем сохранённую.
const CACHE = 'classmates-1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.json', 'icon.svg'])).catch(() => {}));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || !q.url.startsWith('http')) return;
  e.respondWith(fetch(q).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(q, copy)).catch(() => {}); }
    return r;
  }).catch(() => caches.match(q, { ignoreSearch: true }).then(r => r || (q.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
