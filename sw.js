// Offline support. App files: network first, so new uploads show without any manual reset.
// Big library files in /vendor: cache first. Change VENDOR only when a vendor file changes.
const APP = "sehat-app-v6", VENDOR = "sehat-vendor-v1";
const PAGES = ["./", "index.html", "emergency.html", "records.html", "communicate.html", "physio.html", "css/physio.css", "js/physio.js", "js/physio-rules.js", "manifest.json", "assets/icon.svg",
  "css/style.css", "css/emergency.css", "css/records.css", "css/communicate.css", "data/emergencies.json", "data/signs.json", "js/signs.js", "js/sign-match.js",
  "js/i18n.js", "js/ui.js", "js/art.js", "js/emergency.js", "js/records.js", "js/db.js",
  "js/communicate.js", "js/pictos.js", "js/bodymap.js", "js/gestures.js", "js/gesture-rules.js"];
const FONTS = ["unbounded-latin-600-normal", "unbounded-latin-800-normal", "readex-pro-latin-wght-normal", "gulzar-arabic-400-normal", "urdu"].map(n => `vendor/fonts/${n}.woff2`);
const HEAVY = ["vendor/mediapipe/vision_bundle.mjs", "vendor/mediapipe/wasm/vision_wasm_internal.js", "vendor/mediapipe/wasm/vision_wasm_internal.wasm",
  "vendor/mediapipe/models/gesture_recognizer.task", "vendor/mediapipe/models/pose_landmarker_lite.task",
  "vendor/tesseract/tesseract.min.js", "vendor/tesseract/worker.min.js", "vendor/tesseract/tesseract-core-simd-lstm.wasm.js",
  "vendor/tesseract/lang/eng.traineddata.gz", "vendor/tesseract/lang/urd.traineddata.gz",
  ...["pain", "water", "doctor", "medicine", "help"].map(n => `assets/signs/${n}.mp4`)];

self.addEventListener("install", e => e.waitUntil((async () => {
  await (await caches.open(APP)).addAll(PAGES);
  const v = await caches.open(VENDOR);
  await v.addAll(FONTS);
  self.skipWaiting();
})()));
// Big files are saved after activation, one by one, so a slow connection never blocks the app.
const saveHeavy = async () => { const v = await caches.open(VENDOR); for (const f of HEAVY) { if (!(await v.match(f))) await v.add(f).catch(() => {}); } };
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n !== APP && n !== VENDOR).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener("message", e => e.data === "save-heavy" && e.waitUntil(saveHeavy()));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const vendor = url.pathname.includes("/vendor/") || url.pathname.includes("/assets/signs/"), name = vendor ? VENDOR : APP;
  const net = () => fetch(e.request).then(res => {
    if (res.status === 200) { const copy = res.clone(); caches.open(name).then(c => c.put(e.request, copy)); }
    return res;
  });
  const cached = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(vendor
    ? cached().then(hit => hit || net())
    : net().catch(async () => (await cached()) || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error())));
});
