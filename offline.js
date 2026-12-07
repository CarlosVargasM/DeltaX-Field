const cacheName = 'deltax-field-app-v2';
const shell = ['./', './index.html', './style.css', './field.mjs', './torogoz.png'];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)));
});
self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        await caches.delete('deltax-field-app-v1');
        await self.clients.claim();
    })());
});
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    const allowed = shell.some(path => new URL(path, self.registration.scope).href === url.href);
    if (event.request.method !== 'GET' || !allowed) return;
    event.respondWith(caches.open(cacheName).then(async cache => {
        try {
            const response = await fetch(event.request);
            if (response.ok) await cache.put(event.request, response.clone());
            return response;
        } catch {
            return (await cache.match(event.request)) ?? Response.error();
        }
    }));
});
