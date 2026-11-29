// Offline cache so the app works without a connection once it has been opened (when hosted over https).
// When you change any file, bump V here AND the ?v= numbers in index.html so browsers load the new set together.
const V = 2;
const CACHE = `mindgym-v${V}`;
const FILES = [
  './', 'index.html', 'icon.svg', 'manifest.webmanifest', `css/style.css?v=${V}`,
  ...['store', 'adaptive', 'ui', 'charts', 'data/reading', 'screens', 'app',
    'exercises/flanker', 'exercises/gonogo', 'exercises/stroop', 'exercises/symbols', 'exercises/flash',
    'exercises/nback', 'exercises/span', 'exercises/pacedreading', 'exercises/wordflash', 'exercises/tables',
  ].map((f) => `js/${f}.js?v=${V}`),
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// Network first (so updates show up), cache as the fallback when offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
    const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
