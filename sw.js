// Opens the app instantly and offline. Saved files are shown straight away and
// refreshed in the background, so an update shows up the next time you open the app.
const VERSION = 'sunrise-1.1';
const FILES = ['./', './index.html', './config.js', './sync.js', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './fonts/fraunces-650.woff2', './fonts/nunito-sans.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  // The sign-in library never changes for a version number, so keep it once downloaded.
  const sdk = url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/');
  if (!same && !sdk) return; // sign-in and sync traffic goes straight to the network
  e.respondWith(caches.match(req, { ignoreSearch: same }).then(hit => {
    const net = fetch(req).then(r => {
      if (r.ok && (same || !hit)) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
      return r;
    }).catch(() => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    if (hit && sdk) return hit;
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
