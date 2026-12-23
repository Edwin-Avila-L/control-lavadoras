const CACHE_NAME = "avilaexpress-v2";
const ARCHIVOS = [
  "./",
  "./index.html",
  "./logo.png",
  "./manifest.json",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
  "https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js"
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
  // No cachear Google Apps Script ni los cuadros del mapa
  if (e.request.url.includes("script.google.com") || e.request.url.includes("openstreetmap.org")) {
    return;
  }

  // Si está abriendo la app (navegación), intenta internet y si falla devuelve el index guardado
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const copia = res.clone();
          caches.open(CACHE_NAME).then(c => c.put("./index.html", copia));
          return res;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Para archivos estáticos (logo, librerías): usa caché primero para abrir instantáneo
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
