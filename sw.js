/* Keel - keeps the app on the phone so it opens without internet.
   Change VERSION with every update, so phones fetch the new files. */
const VERSION = 'keel-1';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'logic.js', 'anim.js', 'app.js', 'pics.js', 'food.js', 'progress.js', 'peacock.js', 'settings.js', 'sync.js', 'phone.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'fonts/outfit-latin.woff2'];

self.addEventListener('install', ev => ev.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
/* Only Keel's own old copies are removed: other apps can share this address. */
self.addEventListener('activate', ev => ev.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith('keel-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
/* Keel's own files come from the phone first. Everything else (GitHub, YouTube) goes straight to the internet. */
self.addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET' || new URL(ev.request.url).origin !== location.origin) return;
  ev.respondWith(caches.open(VERSION).then(async c => {
    const page = ev.request.mode === 'navigate', kept = await c.match(page ? 'index.html' : ev.request, { ignoreSearch: true });
    if (kept) return kept;
    const res = await fetch(ev.request);
    if (res.ok) c.put(page ? 'index.html' : ev.request, res.clone());
    return res;
  }));
});
