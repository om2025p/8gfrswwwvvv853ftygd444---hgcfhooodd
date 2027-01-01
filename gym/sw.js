const CACHE_NAME = 'workout-app-v2';
const ASSETS = [
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'icon-192-maskable.png',
  'icon-512-maskable.png',
  'apple-touch-icon.png',
  'favicon.ico'
];

// نصب سرویس ورکر و کش کردن فایل‌ها
// cache: 'reload' تا نسخهٔ تازه از شبکه گرفته شود و کش قدیمی HTTP دوباره پر نشود
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        ASSETS.map((url) => fetch(new Request(url, { cache: 'reload' })).then((res) => {
          if (res && res.ok) return cache.put(url, res);
          throw new Error('precache failed: ' + url);
        }))
      );
    }).then(() => self.skipWaiting())
  );
});

// فعال‌سازی و حذف کش‌های قدیمی
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// استراتژی Cache First برای لود سریع و آفلاین
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});

// مدیریت اعلان‌ها
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow('index.html')
  );
});
