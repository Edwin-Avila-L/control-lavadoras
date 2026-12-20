const CACHE_NAME = "avilaexpress-v1";
const ARCHIVOS = [
  "./",
  "./index.html",
  "./logo.png",
  "./manifest.json"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ARCHIVOS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  // No interceptar peticiones a Google Apps Script ni mapas
  if (e.request.url.includes("script.google.com") || e.request.url.includes("openstreetmap.org")) {
    return;
  }
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});
