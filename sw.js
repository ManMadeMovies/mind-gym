// Offline cache so the app works without a connection once it has been opened (when hosted over https).
const CACHE = 'mindgym-v2';
const FILES = [
  './', 'index.html', 'css/style.css', 'icon.svg', 'manifest.webmanifest',
  'js/store.js', 'js/adaptive.js', 'js/ui.js', 'js/charts.js', 'js/screens.js', 'js/app.js',
  'js/exercises/flanker.js', 'js/exercises/gonogo.js', 'js/exercises/stroop.js', 'js/exercises/symbols.js',
  'js/exercises/flash.js', 'js/exercises/nback.js', 'js/exercises/span.js', 'js/exercises/tables.js',
  'js/data/reading.js', 'js/exercises/pacedreading.js', 'js/exercises/wordflash.js',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// Network first (so updates show up), cache as the fallback when offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => {
    const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
