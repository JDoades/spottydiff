// VERSION is stamped by scripts/stamp.mjs from the contents of every cached file.
const VERSION = '2c5790cbf63c';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'fonts/atkinson-next.woff2',
  'js/app.js', 'js/engine.js', 'js/draw.js', 'js/palette.js', 'js/board.js', 'js/store.js', 'js/content.js', 'js/version.js',
  'js/coach.js', 'js/effects.js', 'js/photo.js', 'js/rewards.js', 'js/boss.js', 'js/review.js', 'js/merge.js',
  // art
  'art/things/city.js', 'art/things/dogs.js', 'art/things/examples.js', 'art/things/fantasy.js', 'art/things/faraway.js', 'art/things/food.js', 'art/things/home.js', 'art/things/occasions.js', 'art/things/outdoors.js', 'art/things/sea.js',
  'art/scenes/city.js', 'art/scenes/examples.js', 'art/scenes/fantasy.js', 'art/scenes/faraway.js', 'art/scenes/food.js', 'art/scenes/home.js', 'art/scenes/occasions.js', 'art/scenes/outdoors.js', 'art/scenes/sea.js',
  // end art
  'art/index.js', 'art/measured.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
const CACHE = `spotty-${VERSION}`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('spotty-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    if (e.request.mode === 'navigate') { const page = await c.match('index.html'); if (page) return page; }
    // Phones can clear a cache to free space. Refill it as files are asked for.
    const res = await fetch(e.request);
    if (res.ok && !res.redirected) c.put(e.request, res.clone());
    return res;
  }));
});
