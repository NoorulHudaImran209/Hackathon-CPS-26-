// Offline cache. Bump VERSION whenever any cached file changes.
const VERSION = "sehat-v4";
const MP = "vendor/mediapipe/";
const FILES = [
  "./",
  "index.html",
  "emergency.html",
  "records.html",
  "communicate.html",
  "medicine.html",
  "card.html",
  "manifest.json",
  "assets/icon.svg",
  "css/style.css",
  "css/emergency.css",
  "css/records.css",
  "css/communicate.css",
  "css/tools.css",
  "js/i18n.js",
  "js/ui.js",
  "js/emergency.js",
  "js/records.js",
  "js/db.js",
  "js/communicate.js",
  "js/i18n-communicate.js",
  "js/gestures.js",
  "js/doctor.js",
  "js/medicine.js",
  "js/card.js",
  "data/emergencies.json",
  "data/medicines.json",
  "vendor/qrcode.js",
  "vendor/fonts/display.woff2",
  "vendor/fonts/body-400.woff2",
  "vendor/fonts/body-700.woff2",
  "vendor/fonts/urdu.woff2",
  MP + "vision_bundle.mjs",
  MP + "wasm/vision_wasm_internal.js",
  MP + "wasm/vision_wasm_internal.wasm",
  MP + "gesture_recognizer.task",
  MP + "pose_landmarker_lite.task"
];

// One missing file must not stop everything else from being cached.
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(VERSION)
      .then(c => Promise.allSettled(
        FILES.map(f => c.add(new Request(f, { cache: "reload" })).catch(err => {
          console.warn("Not cached:", f);
          throw err;
        }))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(name => name !== VERSION).map(name => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;

  // Only cache same-origin requests so external links and browser extensions are untouched.
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(e.request).then(res => {
        // Cache only full 200 OK responses (206 partial media responses throw in cache.put).
        if (res.ok && res.status === 200) {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      }).catch(() => (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()));
    })
  );
});
