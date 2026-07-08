// Spark Estimator service worker
// Strategy:
//  - App shell (same-origin files): cache-first, refreshed in the background on every fetch.
//  - Third-party CDN assets (Tailwind, XLSX, JSZip, Tesseract.js + its worker/lang files,
//    Google Fonts): cache-as-you-go. The first successful load of any such request is stored;
//    every later request — online or offline — is served from that cache. This is what lets
//    the photo-OCR assist keep working offline after an agent has used it once on-site.

const SHELL_CACHE = 'spark-shell-v2';
const RUNTIME_CACHE = 'spark-runtime-v2';

const SHELL_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-192-maskable.png',
  './icon-512-maskable.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
      .catch((err) => console.warn('SW install: some shell files failed to precache', err))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== SHELL_CACHE && k !== RUNTIME_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return; // never intercept POST/etc.

  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;

  if (sameOrigin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const networkUpdate = fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(SHELL_CACHE).then((cache) => cache.put(req, copy));
            }
            return res;
          })
          .catch(() => cached);
        return cached || networkUpdate;
      })
    );
    return;
  }

  // Cross-origin (CDN) — cache-as-you-go.
  event.respondWith(
    caches.open(RUNTIME_CACHE).then((cache) =>
      cache.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req)
          .then((res) => {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          })
          .catch(() => cached);
      })
    )
  );
});
