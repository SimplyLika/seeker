// Network first, so updates arrive; cached copy when offline.
const CACHE = 'seeker-v12';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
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
