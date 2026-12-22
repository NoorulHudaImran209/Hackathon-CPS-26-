// Webcam gestures. MediaPipe runs locally and is loaded only when the camera is turned on.
import { t } from "./i18n.js";
import { ask } from "./communicate.js";

const $ = id => document.getElementById(id);
const HOLD = 1200; // ms a gesture must stay the same, so passing movements are ignored
let mode = "answer", stream, hands, pose, frame, key = null, since = 0, asked = null, msgKey = "", session = 0;

const say = k => { msgKey = k; $("camMsg").textContent = k ? t(k) : ""; };
function paint() {
  $("hint").textContent = t("h_" + mode);
  say(msgKey);
  document.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === mode));
}
$("modes").onclick = e => { const b = e.target.closest("[data-mode]"); if (b) { mode = b.dataset.mode; key = asked = null; paint(); } };

async function load() {
  if (hands) return;
  const base = new URL("../vendor/mediapipe/", import.meta.url).href;
  const mp = await import(base + "vision_bundle.mjs");
  const files = await mp.FilesetResolver.forVisionTasks(base + "wasm");
  const opts = file => ({ baseOptions: { modelAssetPath: base + file }, runningMode: "VIDEO" });
  pose = await mp.PoseLandmarker.createFromOptions(files, opts("pose_landmarker_lite.task"));
  // The gesture recognizer also returns hand landmarks, so no separate hand model is needed.
  hands = await mp.GestureRecognizer.createFromOptions(files, opts("gesture_recognizer.task"));
}

function stop() {
  session++; cancelAnimationFrame(frame);
  stream?.getTracks().forEach(x => x.stop()); stream = null;
  $("camBox").hidden = $("camOff").hidden = true; $("camOn").hidden = false; say("");
}

async function start() {
  const mine = ++session;
  $("camOn").hidden = true; $("camOff").hidden = false; say("loading");
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
    if (mine !== session) return s.getTracks().forEach(x => x.stop());
    stream = s;
    $("video").srcObject = stream; await $("video").play();
    await load();
    if (mine !== session) return;
    $("camBox").hidden = false; say(""); loop();
  } catch (e) {
    console.warn(e);
    if (mine !== session) return;
    stop(); say(e.name === "NotAllowedError" ? "camDenied" : "camFail");
  }
}

// A finger is open when its tip is clearly farther from the base point than its middle joint.
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function fingers(h) {
  let n = [8, 12, 16, 20].filter(i => dist(h[i], h[0]) > dist(h[i - 2], h[0]) * 1.15).length;
  if (dist(h[4], h[17]) > dist(h[3], h[17]) * 1.15) n++;
  return n;
}

// Which body area is the palm closest to? Distances are measured in shoulder widths.
function place(hand, body) {
  const v = $("video"), ratio = v.videoHeight / v.videoWidth;
  const fix = p => ({ x: p.x, y: p.y * ratio, v: p.visibility ?? 1 });
  const p = body.map(fix), palm = fix(hand[9]);
  const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
  const width = dist(p[11], p[12]), top = mix(p[11], p[12], .5);
  // Seated patients often have hips out of view, so estimate them.
  const hips = p[23].v > .5 && p[24].v > .5 ? mix(p[23], p[24], .5) : { x: top.x, y: top.y + width * 1.4 };
  const spots = [["head", p[0]], ["throat", mix(mix(p[9], p[10], .5), top, .6)],
    ["chest", mix(top, hips, .3)], ["stomach", mix(top, hips, .75)]];
  // Only the opposite arm counts: a hand is always close to its own arm.
  const [sh, el] = dist(palm, p[15]) < dist(palm, p[16]) ? [12, 14] : [11, 13];
  spots.push(["arm", p[el]], ["arm", mix(p[sh], p[el], .5)]);
  [25, 26].forEach(i => { if (p[i].v > .5) spots.push(["leg", p[i]]); });
  const best = spots.map(([name, q]) => [name, dist(palm, q) / width]).sort((a, b) => a[1] - b[1])[0];
  return best[1] < .5 ? best[0] : null;
}

function read(now) {
  const r = hands.recognizeForVideo($("video"), now), hand = r.landmarks[0];
  if (!hand) return null;
  if (mode === "answer") {
    const g = r.gestures[0]?.[0];
    if (!g || g.score < .6) return null;
    return g.categoryName === "Thumb_Up" ? "yes" : g.categoryName === "Thumb_Down" ? "no" : null;
  }
  if (mode === "level") return fingers(hand) || null;
  const body = pose.detectForVideo($("video"), now).landmarks[0];
  return body ? place(hand, body) : null;
}

function loop() {
  const now = performance.now();
  if (!$("confirm").open && !$("full").open) {
    const found = read(now);
    if (found !== key) { key = found; since = now; }
    if (!found) asked = null;
    const part = found && found !== asked ? Math.min((now - since) / HOLD, 1) : 0;
    $("hold").value = part;
    // Gestures only open the question. The patient still has to tap Yes.
    if (part === 1) { asked = found; ask(mode, found); }
  } else since = now;
  frame = requestAnimationFrame(loop);
}

$("camOn").onclick = start;
$("camOff").onclick = stop;
document.addEventListener("visibilitychange", () => { if (document.hidden && stream) stop(); });
document.addEventListener("langchange", paint);
paint();
