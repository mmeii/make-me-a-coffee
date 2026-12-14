// Fresh from the network when online, from the cache when not.
const CACHE = 'coffee-v4';
const FILES = [
  './',
  'style.css',
  'app.js',
  'barista.js',
  'cup.js',
  'drinks.js',
  'sky.js',
  'sounds.js',
  'steam.js',
  'weather.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

// Other projects share this origin, so only this app's old caches are removed.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('coffee-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // The weather request carries a rough location, so it is never cached.
  if (request.method !== 'GET' || request.url.startsWith('https://api.open-meteo.com/')) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => (await caches.match(request, { ignoreSearch: true })) ?? Response.error()),
  );
});
