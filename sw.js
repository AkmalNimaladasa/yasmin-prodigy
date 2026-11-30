// Offline: shell network-first, dictionary + fonts cache-first
const V = 'yp-v4';
const SHELL = ['./', 'index.html', 'css/style.css?v=4', 'js/engine.js?v=4', 'js/drills.js?v=4', 'js/core.js?v=4', 'js/game.js?v=4', 'js/learn.js?v=4', 'js/coach.js?v=4', 'js/views.js?v=4', 'data/dict.bin?v=4', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'yp-cdn').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.hostname === 'cdn.jsdelivr.net') { e.respondWith(caches.open('yp-cdn').then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; })))); return; }
  if (u.origin !== location.origin) return;
  if (u.pathname.endsWith('dict.bin')) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cl = res.clone(); caches.open(V).then(c => c.put(e.request, cl)); return res; }))); return; }
  e.respondWith(fetch(e.request).then(res => { if (res.ok) { const cl = res.clone(); caches.open(V).then(c => c.put(e.request, cl)); } return res; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
