/**
 * Service Worker - Minimal (No Cache, No Updates)
 * Sadece background sync için
 */

// Install - Hemen aktif et, cache yok
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

// Activate - Eski cache'leri temizle
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch - Cache kullanma, direkt network
self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});

// Message - Skip waiting
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
