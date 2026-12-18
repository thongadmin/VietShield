// Lưu sẵn các tệp của VietShield để mở được khi không có mạng.
// Trang chính lấy từ mạng trước (để luôn nhận bản mới), mất mạng mới dùng bản đã lưu.
const BO_NHO = "vietshield-iphone-v1.4.1";
const TEP = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(BO_NHO).then(c => c.addAll(TEP.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== BO_NHO).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request, { cache: "no-store" })
        .then(r => { const ban = r.clone(); caches.open(BO_NHO).then(c => c.put("./index.html", ban)); return r; })
        .catch(() => caches.match("./index.html").then(r => r || caches.match("./")))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
