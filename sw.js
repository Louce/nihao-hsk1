const CACHE_NAME = "nihao-hsk1-offline-v10";
const CORE_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./tones.js",
  "./hsk2-data.js",
  "./hsk.js",
  "./canvas.js",
  "./manifest.json",
  "./assets/offline-manifest.js",
  "./assets/precache-list.json",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/art/mascot.webp",
  "./assets/art/mascot-cheer.webp",
  "./assets/art/tones-hero.webp",
  "./assets/art/badge-master.webp",
  "./assets/art/path-hero.webp",
  "./assets/fonts/nunito-600.woff2",
  "./assets/fonts/nunito-700.woff2",
  "./assets/fonts/nunito-800.woff2",
  "./assets/fonts/nunito-900.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Cache-first for offline speed; falls back to network and stores dynamically
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() => {
          if (event.request.mode === "navigate") {
            return caches.match("./index.html").then((res) => res || Response.error());
          }
          return Response.error();
        });
    })
  );
});

// Allows the UI's "Save Offline" button to precache ALL bundled MP3s & stroke JSONs with live progress
self.addEventListener("message", (event) => {
  if (!event.data || event.data.type !== "PRECACHE_ALL") return;
  event.waitUntil((async () => {
    const notifyAll = async (payload) => {
      const clients = await self.clients.matchAll();
      clients.forEach((c) => c.postMessage(payload));
    };
    try {
      const cache = await caches.open(CACHE_NAME);
      const res = await fetch("./assets/precache-list.json");
      if (!res || !res.ok) throw new Error("precache-list fetch failed");
      const urls = await res.json();
      let done = 0;
      let failed = 0;
      const total = urls.length;

      const BATCH = 12;
      for (let i = 0; i < urls.length; i += BATCH) {
        const slice = urls.slice(i, i + BATCH);
        await Promise.all(slice.map(async (u) => {
          try {
            const hit = await cache.match(u);
            if (!hit) await cache.add(u);
            done++;
          } catch (_) {
            failed++;
          }
        }));
        await notifyAll({ type: "PRECACHE_PROGRESS", done, failed, total, finished: false, cacheName: CACHE_NAME });
      }
      await notifyAll({ type: "PRECACHE_PROGRESS", done, failed, total, finished: true, cacheName: CACHE_NAME });
    } catch (_) {
      await notifyAll({ type: "PRECACHE_PROGRESS", done: 0, failed: 1, total: 0, finished: true, error: true, cacheName: CACHE_NAME });
    }
  })());
});
