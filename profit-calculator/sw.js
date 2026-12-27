const CACHE_NAME = 'profit-calculator-v176';
const CACHE_NAME = 'profit-calculator-v174';
=======
const CACHE_NAME = 'profit-calculator-v175';
>>>>>>> 3843eee (feat(calc2): بازهٔ تاریخ خورشیدی در یادداشت افق صفحهٔ مجموع (v175))
const ASSETS = [
  'index.html',
  'calc1.html',
  'calc2.html',
  'calc3.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'icon-192-maskable.png',
  'icon-512-maskable.png',
  'apple-touch-icon.png',
  'favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
