// Offline cache. Bump VERSION whenever any cached file changes.
// Each file is cached on its own, so a file that does not exist yet never breaks the install.
const VERSION = "sehat-v7";
const FILES = ["./", "index.html", "emergency.html", "records.html", "communicate.html", "physio.html", "medicine.html", "card.html", "manifest.json", "assets/icon.svg",
  "css/style.css", "css/emergency.css", "css/records.css", "css/communicate.css", "css/physio.css", "css/tools.css",
  "js/i18n.js", "js/i18n-communicate.js", "js/ui.js", "js/db.js", "js/emergency.js", "js/records.js", "js/communicate.js", "js/doctor.js", "js/gestures.js", "js/physio.js", "js/rep.js", "js/medicine.js", "js/card.js",
  "data/emergencies.json", "data/medicines.json", "vendor/fonts/display.woff2", "vendor/fonts/body-400.woff2", "vendor/fonts/body-700.woff2", "vendor/fonts/urdu.woff2", "vendor/qrcode/qrcode.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match("index.html"))));
});
