// Keeps a copy of the app so it opens without internet. Uses the newest version when online.
const CACHE = "plant-doctor-1";
const FILES = ["./", "index.html", "settings.js", "rules.js", "app.js", "manifest.webmanifest", "icon-180.png", "icon-512.png", "lib/font.woff2", "lib/tf.min.js", "lib/teachablemachine-image.min.js"];
const MODEL = ["model/model.json", "model/metadata.json", "model/weights.bin"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(FILES);
  await Promise.all(MODEL.map(f => c.add(f).catch(() => {}))); // no model folder yet is fine
}).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith("http")) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
