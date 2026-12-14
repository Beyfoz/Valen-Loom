/* Build replaces these tokens with the exact packaged asset list and content hash. */
const CACHE_PREFIX = 'vaelen-offline-';
const CACHE = CACHE_PREFIX + __VAELEN_REVISION__;
const FILES = __VAELEN_FILES__;
const KNOWN_PATHS = new Set(FILES);

self.addEventListener('install', event => {
  // A partial install is invalid: keep the previous good build on failure.
  event.waitUntil(caches.open(CACHE).then(async cache => {
    await cache.addAll(FILES.map(url => new Request(url, { cache: 'reload' })));
  }));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name !== CACHE && (
        name.startsWith(CACHE_PREFIX) ||
        /^(vaelen-shell|vaelen-assets|vaelen-images)-v/.test(name)
      )) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate') {
    // Serve the shell matching this worker's assets. A worker update supplies
    // the next shell atomically when old game tabs are closed.
    event.respondWith(caches.open(CACHE).then(async cache =>
      await cache.match('/index.html') || await fetch(request)
    ));
    return;
  }
  if (!KNOWN_PATHS.has(url.pathname)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    if (url.pathname === '/scenes/manifest.json' || url.pathname.startsWith('/scenes/')) {
      try {
        const response = await fetch(request);
        if (response.ok || response.status === 404) return response;
      } catch { /* use packaged art offline */ }
    }
    return await cache.match(url.pathname) || await fetch(request);
  }));
});
