// Opens Nightreel without a connection: newest files when online, the last saved copy when not.
const CACHE = 'nightreel-1', SHELL = ['./', 'index.html', 'style.css', 'app.js', 'library.js', 'lyrics.js', 'online.js', 'lib/jszip.min.js', 'lib/jsmediatags.min.js', 'manifest.webmanifest', 'icons/192.png', 'fonts/cormorant-sc-latin-ext.woff2', 'fonts/cormorant-sc-cyrillic.woff2', 'fonts/cormorant-sc-cyrillic-ext.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('nightreel-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), own = u.origin === location.origin, font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (!own && !font) || u.pathname.includes('/music/')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(e.request, { ignoreSearch: own });
    if (font && old) return old;
    try { const r = await fetch(e.request); if (r.ok || (font && r.type === 'opaque')) c.put(e.request, r.clone()); return r; } catch (err) { if (old) return old; throw err; }
  })());
});
