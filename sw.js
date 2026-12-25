/* Service Worker — caché offline básica para la experiencia navideña */
const CACHE_NAME = 'navidad-v10';
const APP_SHELL = [
  './',
  './index.html',
  './tailwind.css',
  './style.css',
  './manifest.json',
  './icon.svg',
  './og-image.png',
  './navidad.mp3',
  './js/utils.js',
  './js/audio.js',
  './js/fx.js',
  './js/clock.js',
  './js/scene3d.js',
  './js/movie.js',
  './js/transitions.js',
  './js/gift.js',
  './js/main.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Navegaciones: red primero, con fallback al index en caché
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Recursos estáticos (propios y CDN): caché primero, luego red y se guarda
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
