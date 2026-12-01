// Service worker: la app abre aunque no haya internet
const CACHE = 'cb2027-v3';
const ARCHIVOS = ['./', './index.html', './manifest.json', './icono-192.png', './icono-512.png', './favicon.ico'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.includes('firebaseio.com') || u.hostname.includes('googleapis.com')) return;
  // la página: primero red (para recibir actualizaciones), si falla, la copia guardada
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).then(r => { caches.open(CACHE).then(c => c.put('./index.html', r.clone())); return r; }).catch(() => caches.match('./index.html'))); return; }
  // librerías e íconos: copia guardada primero
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok && (u.hostname.includes('gstatic.com') || u.hostname.includes('cdnjs') || u.origin === location.origin)) { const cl = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cl)); } return res; })));
});
