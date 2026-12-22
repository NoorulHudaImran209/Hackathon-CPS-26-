// Offline cache. Bump VERSION whenever any cached file changes.
const VERSION = "sehat-v4";
const FILES = ["./", "index.html", "emergency.html", "records.html", "css/records.css", "js/records.js", "js/db.js", "data/emergencies.json", "css/emergency.css", "js/emergency.js", "manifest.json", "assets/icon.svg", "css/style.css", "js/i18n.js", "js/ui.js",
  "vendor/fonts/display.woff2", "vendor/fonts/body-400.woff2", "vendor/fonts/body-700.woff2", "vendor/fonts/urdu.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match("index.html"))));
});
