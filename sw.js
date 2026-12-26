// Сайт открывается и без интернета: сначала берём свежую версию, а если сети нет или она еле дышит, сохранённую.
const CACHE = 'classmates-2';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.json', 'icon.svg'])).catch(() => {}));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('classmates-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || !q.url.startsWith('http') || q.url.includes('api.open-meteo.com')) return;
  const fresh = fetch(q).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(q, copy)).catch(() => {}); }
    return r;
  });
  const saved = () => caches.match(q, { ignoreSearch: true }).then(r => r || (q.mode === 'navigate' ? caches.match('./') : undefined));
  const slow = new Promise(ok => setTimeout(() => saved().then(r => { if (r) ok(r); }), 3500));
  e.respondWith(Promise.race([fresh, slow]).catch(() => saved().then(r => r || Response.error())));
  e.waitUntil(fresh.catch(() => {}));
});