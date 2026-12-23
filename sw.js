const SHELL_CACHE = "nihao-shell-v39";
const MEDIA_CACHE = "nihao-media-v2";

const CORE_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./hsk2-data.js",
  "./hsk3-data.js",
  "./hanzi-intel.js",
  "./stories-data.js",
  "./characters.js",
  "./tones.js",
  "./hsk.js",
  "./canvas.js",
  "./roguelike.js",
  "./manifest.json",
  "./assets/offline-manifest.js",
  "./assets/precache-list.json"
];

const CORE_MEDIA = [
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/art/mascot.webp",
  "./assets/art/mascot-cheer.webp",
  "./assets/art/tones-hero.webp",
  "./assets/art/badge-master.webp",
  "./assets/art/path-hero.webp",
  "./assets/art/boss-hsk1.webp",
  "./assets/art/boss-hsk2.webp",
  "./assets/art/boss-hsk3.webp",
  "./assets/art/enemy-tone-mimic.webp",
  "./assets/art/enemy-sandhi-specter.webp",
  "./assets/art/enemy-minimal-shade.webp",
  "./assets/art/enemy-char-twin.webp",
  "./assets/art/enemy-measure-golem.webp",
  "./assets/art/enemy-syntax-weaver.webp",
  "./assets/art/room-dialogue.webp",
  "./assets/art/room-shrine.webp",
  "./assets/art/room-peddler.webp",
  "./assets/art/room-pact.webp",
  "./assets/art/map-hsk1.webp",
  "./assets/art/map-hsk2.webp",
  "./assets/art/map-hsk3.webp",
  "./assets/fonts/nunito-600.woff2",
  "./assets/fonts/nunito-700.woff2",
  "./assets/fonts/nunito-800.woff2",
  "./assets/fonts/nunito-900.woff2"
];

function isMediaPath(pathname) {
  return (
    pathname.includes("/assets/audio/") ||
    pathname.includes("/assets/strokes/") ||
    pathname.includes("/assets/art/") ||
    pathname.includes("/assets/fonts/") ||
    /\/assets\/icon-\d+\.png$/i.test(pathname) ||
    /\.(mp3|webp|png|woff2)$/i.test(pathname)
  );
}

// Safari <audio playsinline> sends HTTP Range requests (e.g. bytes=0-1 probe then bytes=0-N).
// Serve RFC-compliant 206 Partial Content from cached full audio responses so offline iOS playback never stalls.
async function buildRangeResponse(fullResponse, rangeHeader) {
  const buf = await fullResponse.arrayBuffer();
  const total = buf.byteLength;
  const contentType = fullResponse.headers.get("Content-Type") || "audio/mpeg";
  const match = /^bytes=(\d*)-(\d*)$/i.exec(String(rangeHeader || "").trim());

  if (!match || (match[1] === "" && match[2] === "")) {
    return new Response(buf, {
      status: 200,
      statusText: "OK",
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(total),
        "Accept-Ranges": "bytes"
      }
    });
  }

  let start;
  let end;
  if (match[1] === "") {
    const suffix = parseInt(match[2], 10);
    if (isNaN(suffix) || suffix <= 0) {
      return new Response(null, {
        status: 416,
        statusText: "Range Not Satisfiable",
        headers: { "Content-Range": `bytes */${total}` }
      });
    }
    start = Math.max(0, total - suffix);
    end = total - 1;
  } else {
    start = parseInt(match[1], 10);
    end = match[2] === "" ? total - 1 : parseInt(match[2], 10);
  }

  if (isNaN(start) || isNaN(end) || start < 0 || start >= total || end < start) {
    return new Response(null, {
      status: 416,
      statusText: "Range Not Satisfiable",
      headers: { "Content-Range": `bytes */${total}` }
    });
  }

  end = Math.min(end, total - 1);
  const sliced = buf.slice(start, end + 1);
  return new Response(sliced, {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": contentType,
      "Content-Range": `bytes ${start}-${end}/${total}`,
      "Accept-Ranges": "bytes",
      "Content-Length": String(sliced.byteLength)
    }
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(SHELL_CACHE).then((cache) => cache.addAll(CORE_SHELL)),
      caches.open(MEDIA_CACHE).then((cache) =>
        Promise.all(
          CORE_MEDIA.map((u) =>
            u.endsWith(".webp")
              ? cache.add(u).catch(() => {})
              : cache.match(u).then((hit) => (hit ? hit : cache.add(u)))
          )
        )
      )
    ]).then(() => self.skipWaiting())
  );
});

// Clean up stale shell caches ONLY — NEVER delete persistent MEDIA_CACHE on shell upgrades!
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== SHELL_CACHE && k !== MEDIA_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// Network-First for HTML/JS/CSS/manifest -> SHELL_CACHE
// Cache-First for audio/strokes/art/fonts/icons -> persistent MEDIA_CACHE (with 206 Range support for iOS Safari)
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isMedia = event.request.mode !== "navigate" && isMediaPath(url.pathname);

  if (!isMedia) {
    const skipShellPut = /^\/(tts|strokes)$/i.test(url.pathname);
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && !skipShellPut) {
            const clone = res.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() =>
          caches.open(SHELL_CACHE).then((cache) =>
            cache.match(event.request).then((c) =>
              c || (event.request.mode === "navigate" ? cache.match("./index.html") : Response.error())
            )
          )
        )
    );
    return;
  }

  const rangeHeader = event.request.headers.get("range");
  event.respondWith((async () => {
    const mediaCache = await caches.open(MEDIA_CACHE);
    const cached = await mediaCache.match(url.href) || await mediaCache.match(event.request);
    if (cached) {
      if (rangeHeader && /\.mp3$/i.test(url.pathname)) {
        return buildRangeResponse(cached, rangeHeader);
      }
      return cached;
    }

    try {
      if (rangeHeader && /\.mp3$/i.test(url.pathname)) {
        const fullRes = await fetch(url.href);
        if (fullRes && fullRes.status === 200) {
          await mediaCache.put(url.href, fullRes.clone());
          return buildRangeResponse(fullRes, rangeHeader);
        }
        return fetch(event.request);
      }
      const res = await fetch(event.request);
      if (res && res.status === 200) {
        mediaCache.put(url.href, res.clone());
      }
      return res;
    } catch (_) {
      return Response.error();
    }
  })());
});

// Allows the UI's "Save Offline" button to precache ALL bundled MP3s & stroke JSONs into persistent MEDIA_CACHE
// and shell assets into SHELL_CACHE with live progress
self.addEventListener("message", (event) => {
  if (!event.data || event.data.type !== "PRECACHE_ALL") return;
  event.waitUntil((async () => {
    const notifyAll = async (payload) => {
      const clients = await self.clients.matchAll();
      clients.forEach((c) => c.postMessage(payload));
    };
    try {
      const [shellCache, mediaCache] = await Promise.all([
        caches.open(SHELL_CACHE),
        caches.open(MEDIA_CACHE)
      ]);
      const res = await fetch("./assets/precache-list.json", { cache: "no-cache" })
        .catch(() => shellCache.match("./assets/precache-list.json"));
      if (!res || !res.ok) throw new Error("precache-list fetch failed");
      await shellCache.put("./assets/precache-list.json", res.clone());
      const urls = await res.json();
      let done = 0;
      let failed = 0;
      const total = urls.length;

      const BATCH = 12;
      for (let i = 0; i < urls.length; i += BATCH) {
        const slice = urls.slice(i, i + BATCH);
        await Promise.all(slice.map(async (u) => {
          try {
            const resolved = new URL(u, self.location.href);
            const targetCache = isMediaPath(resolved.pathname) ? mediaCache : shellCache;
            const hit = await targetCache.match(resolved.href) || await targetCache.match(u);
            if (!hit) {
              const assetRes = await fetch(resolved.href);
              if (!assetRes || !assetRes.ok) throw new Error("HTTP " + (assetRes ? assetRes.status : 0));
              await targetCache.put(resolved.href, assetRes);
            }
            done++;
          } catch (_) {
            failed++;
          }
        }));
        await notifyAll({ type: "PRECACHE_PROGRESS", done, failed, total, finished: false, cacheName: MEDIA_CACHE });
      }
      await notifyAll({ type: "PRECACHE_PROGRESS", done, failed, total, finished: true, cacheName: MEDIA_CACHE });
    } catch (_) {
      await notifyAll({ type: "PRECACHE_PROGRESS", done: 0, failed: 1, total: 0, finished: true, error: true, cacheName: MEDIA_CACHE });
    }
  })());
});
