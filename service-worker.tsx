// service-worker.tsx
const CACHE_NAME = 'mai-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/index.tsx', // This will be handled by the build system
  'https://iili.io/Kj2dlmG.png', // Logo
  'https://iili.io/KjJFkmb.jpg', // Light mode background
  'https://iili.io/KjSxR0G.jpg', // Dark mode background
  'https://aistudiocdn.com/@google/genai@^1.22.0',
  'https://aistudiocdn.com/react@^19.2.0',
  'https://aistudiocdn.com/react-dom@^19.2.0',
  'https://cdn.tailwindcss.com'
];

self.addEventListener('install', (event: any) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        const requests = urlsToCache.map(url => new Request(url, { mode: 'no-cors' }));
        return cache.addAll(requests);
      })
  );
});

self.addEventListener('activate', (event: any) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

self.addEventListener('fetch', (event: any) => {
  // Exclude third-party scripts like Chatbase from caching
  if (event.request.method !== 'GET' || event.request.url.includes('chatbase.co')) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }

        return fetch(event.request).then(
          (networkResponse) => {
            if (networkResponse && (networkResponse.status === 200 || networkResponse.status === 0)) {
               const responseToCache = networkResponse.clone();
               caches.open(CACHE_NAME)
                .then((cache) => {
                  cache.put(event.request, responseToCache);
                });
            }
            return networkResponse;
          }
        );
      })
  );
});
