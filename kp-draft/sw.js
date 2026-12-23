// Service worker для офлайн-работы приложения «Замер + КП».
// Версию меняем при каждом деплое, чтобы клиенты подхватили новые файлы.
const CACHE = 'studioglass-kp-v1';
const ASSETS = [
  './',
  './index.html',
  './brands.js',
  './kp_build.js',
  './fonts.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './lib/jspdf.umd.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.all(ASSETS.map(url => c.add(url).catch(() => {})))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const req = e.request;

  // Навигация: сначала сеть, при отсутствии сети — сохранённый index.html.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }

  // Остальные файлы: сначала кэш, затем сеть (и кладём в кэш).
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      if (cached) return cached;
      return fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      });
    })
  );
});