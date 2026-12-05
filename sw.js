// Guarda la "cáscara" de la app para que abra rápido. El checador en sí siempre se carga de Google.
var CACHE = 'checador-v1';
var ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'logo.png', 'icono-192.png', 'icono-512.png', 'favicon.png', 'apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return; // lo de Google pasa directo
  // Primero la red (para recibir cambios), y si no hay señal, lo guardado
  e.respondWith(fetch(e.request).then(function (r) {
    var copia = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copia); }); return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
