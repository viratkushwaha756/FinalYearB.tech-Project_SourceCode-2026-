const CACHE_NAME = 'intellihost-v1';

// Cache only STATIC assets (never index.html)
const STATIC_ASSETS = [
  '/manifest.json'
];

// Install: cache static assets
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // 🟢 Always fetch latest HTML (fixes title & favicon issue)
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request));
    return;
  }

  // 🟡 Cache-first for static assets
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;

      return fetch(request).then((response) => {
        // Cache only successful GET requests
        if (
          request.method === 'GET' &&
          response.status === 200 &&
          request.url.startsWith(self.location.origin)
        ) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
        }
        return response;
      });
    })
  );
});
