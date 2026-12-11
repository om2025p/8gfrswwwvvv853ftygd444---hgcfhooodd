/* کانال‌یاب — سرویس‌ورکر v6: داده stale-while-revalidate (سریع)، HTML شبکه-اول */
const SHELL = 'kanalyab-shell-v6';
const DATA = 'kanalyab-data-v6';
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

  const isHtml = req.destination === 'document' || /\.html$/.test(url.pathname);
  if (/\/data\.js$/.test(url.pathname) || /\/found-\d+\.js$/.test(url.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(DATA);
      const hit = await cache.match(req, {ignoreSearch: true});
      const net = fetch(req, {cache: 'no-store'}).then(res => {
        if (res.ok) cache.put(req, res.clone());
        return res;
      }).catch(() => null);
      return hit || (await net) || Response.error();
    })());
    return;
  }

  if (isHtml) {
    e.respondWith((async () => {
      const cache = await caches.open(SHELL);
      try {
        const res = await fetch(req, {cache: 'no-store'});
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch {
        return (await cache.match(req, {ignoreSearch: true})) || Response.error();
      }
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
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const fallback = await cache.match('./pc.html');
      if (fallback) return fallback;
      throw err;
    }
  })());
});
