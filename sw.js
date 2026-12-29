/* AutoCyberLab Service Worker: network-first for code so HTML/CSS/JS stay in sync */
const CACHE_NAME = "autocyberlab-v11";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=11",
  "./data.js?v=11",
  "./library.js?v=11",
  "./app.js?v=11",
  "./manifest.webmanifest",
  "./icon.svg?v=11",
  "./icon-192.png?v=11",
  "./icon-512.png?v=11",
  "./icon-512-maskable.png?v=11",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isCode = req.mode === "navigate" || /\.(html|css|js|webmanifest)$/.test(url.pathname);
  if (isCode) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((m) => m || (req.mode === "navigate" ? caches.match("./index.html") : undefined)))
    );
    return;
  }

  // Icons & static media: cache-first
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
