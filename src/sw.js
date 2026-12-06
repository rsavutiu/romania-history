/* Offline cache for return visits (registered by the page, written beside it by the build).
   - The page itself and the other files without a version: from the network first, so a published change shows at once;
     the cached copy only when the network fails (offline).
   - Pictures, sounds, terrain tiles and data under files/, whose address ends in ?v=<hash of the content>: from the cache
     first, since a given address never changes; an older version of the same file is dropped when a new one is stored. */
const CACHE = "rbr-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  /* Requests for part of a file (audio) go to the network as they are. */
  if (req.method !== "GET" || url.origin !== location.origin || req.headers.has("range")) return;
  const versioned = url.pathname.includes("/files/") && url.searchParams.has("v");
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (versioned) {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) {
        const copy = res.clone();
        e.waitUntil((async () => {
          for (const old of await cache.keys()) { const u = new URL(old.url); if (u.pathname === url.pathname && u.search !== url.search) await cache.delete(old); }
          await cache.put(req, copy);
        })());
      }
      return res;
    }
    try {
      const res = await fetch(req);
      if (res.ok) e.waitUntil(cache.put(req, res.clone()));
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: req.mode === "navigate" });
      if (hit) return hit;
      throw err;
    }
  })());
});
