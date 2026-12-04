/* سرویس‌ورکر مترجم متن (PWA): سند اپ network-first می‌ماند تا نسخه‌های تازه
   هیچ‌وقت گیر نکنند؛ فونت‌ها و فایل‌های ثابت cache-first می‌شوند تا برنامه
   آفلاین هم باز شود و سریع‌تر لود شود. فراخوانی‌های ترجمه/API هرگز کش نمی‌شوند. */
const CACHE = "salam-tr-v2";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./logo.png"];
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com", "cdn.jsdelivr.net"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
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
  const url = new URL(req.url);

  // سند اپ: اول شبکه، اگر نبود نسخهٔ کش‌شده
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // فونت‌ها: اول کش (آفلاین هم کار کنند)، نبود → شبکه و ذخیره
  if (FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
            return res;
          })
      )
    );
    return;
  }

  // فایل‌های ثابت هم‌مبدأ (لوگو، مانیفست): اول کش، در پس‌زمینه تازه‌سازی
  if (url.origin === self.location.origin && /\.(png|webmanifest)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req)
          .then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
            return res;
          })
          .catch(() => hit);
        return hit || net;
      })
    );
  }
});
