/* سرویس‌ورکر سبک مترجم متن: فقط سند اپ را network-first کش می‌کند
   تا خود اپ و داده‌های localStorage آن بدون اینترنت هم باز شوند. */
const CACHE = "salam-tr-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  // فقط ناوبری‌ها (سند اپ): اول شبکه، و اگر نبود نسخهٔ کش‌شده
  if (req.mode !== "navigate") return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
