/* کانال‌یاب PC — سرویس‌ورکر: پوسته کش می‌شود، دادهٔ سنگین تازه نگه داشته می‌شود */
const SHELL = 'kanalyab-shell-v3';
const DATA = 'kanalyab-data-v3';
const SHELL_FILES = [
  './pc.html', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png',
  './people.html', './mine.html', './life.html', './khaterat.html', './found.html', './fresh.html'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(SHELL).then(c => Promise.allSettled(SHELL_FILES.map(f => c.add(new Request(f, {cache:'reload'})))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== SHELL && k !== DATA).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (/\/data\.js$/.test(url.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(DATA);
      const hit = await cache.match(req);
      const net = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })());
    return;
  }

  e.respondWith((async () => {
    const cache = await caches.open(SHELL);
    const hit = await cache.match(req, {ignoreSearch: true});
    if (hit) {
      fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); }).catch(() => {});
      return hit;
    }
    try {
      const res = await fetch(req);
      if (res.ok && (req.destination === 'document' || /\.(html|js|css|png|webmanifest)$/.test(url.pathname))) {
        cache.put(req, res.clone());
      }
      return res;
    } catch (err) {
      const fallback = await cache.match('./pc.html');
      if (fallback) return fallback;
      throw err;
    }
  })());
});
