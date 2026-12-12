const CACHE = 'deltax-field-shell-v3';
const ASSETS = [
  './', './index.html', './style.css', './app.mjs', './engine.mjs',
  './parcels.html', './parcels.css', './parcel-candidates.mjs', './parcels-ui.mjs',
  './manifest.webmanifest', './icon-192.png', './icon-512.png',
];
const urls = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('deltax-field-shell-') && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !urls.has(event.request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(event.request) || fetch(event.request);
  })());
});
