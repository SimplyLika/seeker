// Network first, so updates arrive; cached copy when offline.
const CACHE = 'seeker-v27';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'star-joy.webp', 'star-lilac-joy.webp', 'star-lilac-smile.webp', 'star-lilac-wink.webp', 'star-lilac-wow.webp', 'book-joy.webp', 'book-smile.webp', 'book-wink.webp', 'book-wow.webp', 'pad-joy.webp', 'pad-smile.webp', 'pad-wink.webp', 'pad-wow.webp', 'bell-joy.webp', 'bell-smile.webp', 'bell-wink.webp', 'bell-wow.webp', 'note-joy.webp', 'note-smile.webp', 'note-wink.webp', 'note-wow.webp', 'popcorn-joy.webp', 'popcorn-smile.webp', 'popcorn-wink.webp', 'popcorn-wow.webp', 'tv-joy.webp', 'tv-smile.webp', 'tv-wink.webp', 'tv-wow.webp', 'pot-joy.webp', 'pot-smile.webp', 'pot-wink.webp', 'pot-wow.webp', 'ticket-joy.webp', 'ticket-smile.webp', 'ticket-wink.webp', 'ticket-wow.webp', 'yarn-joy.webp', 'yarn-smile.webp', 'yarn-wink.webp', 'yarn-wow.webp', 'flame-joy.webp', 'flame-smile.webp', 'flame-wink.webp', 'flame-wow.webp', 'yarn-blue-joy.webp', 'yarn-blue-smile.webp', 'yarn-blue-wink.webp', 'yarn-blue-wow.webp', 'ticket-lilac-joy.webp', 'ticket-lilac-smile.webp', 'ticket-lilac-wink.webp', 'ticket-lilac-wow.webp', 'star-smile.webp', 'star-wink.webp', 'star-wow.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || (new URL(e.request.url).origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(new URL(e.request.url).hostname))) return;
  e.respondWith(
    fetch(e.request, { cache:'no-cache' })
      .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch:true }))
  );
});
