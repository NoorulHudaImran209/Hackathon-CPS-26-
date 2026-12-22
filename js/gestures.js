// Camera gestures with MediaPipe, running fully on this device (files are in /vendor).
// The camera only SUGGESTS: after a steady hold it calls onFound, and the patient must confirm.
import { countFingers, bodyArea } from "./gesture-rules.js";
const HOLD = 1400; // ms the same gesture must stay steady
const base = new URL("../vendor/mediapipe/", import.meta.url).href;
let recognizer, poser, stream, raf = 0, run = 0;

export async function loadModels(numHands = 1) {
  if (recognizer && poser) { await recognizer.setOptions({ numHands }); return { recognizer, poser }; }
  const mp = await import(base + "vision_bundle.mjs");
  const files = await mp.FilesetResolver.forVisionTasks(base + "wasm");
  const opts = name => ({ baseOptions: { modelAssetPath: base + "models/" + name }, runningMode: "VIDEO" });
  recognizer = await mp.GestureRecognizer.createFromOptions(files, { ...opts("gesture_recognizer.task"), numHands });
  poser = await mp.PoseLandmarker.createFromOptions(files, opts("pose_landmarker_lite.task"));
  return { recognizer, poser };
}
export function stopCamera() {
  run++; cancelAnimationFrame(raf);
  stream?.getTracks().forEach(tr => tr.stop()); stream = null;
}
// ui: { video, canvas, mode(), paused(), onSeen(value, progress), onFound(mode, value) }
export async function startCamera(ui) {
  stopCamera(); const mine = run;
  const s = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" } });
  if (mine !== run) return s.getTracks().forEach(tr => tr.stop()); // user left while the prompt was open
  stream = s; ui.video.srcObject = s; await ui.video.play();
  await loadModels();
  if (mine !== run) return;
  const ctx = ui.canvas.getContext("2d");
  let last = null, since = 0, lastRun = 0, blocked = null;
  const tick = now => {
    if (mine !== run) return;
    raf = requestAnimationFrame(tick);
    if (now - lastRun < 90 || ui.video.readyState < 2) return; // about 11 checks a second is enough
    lastRun = now;
    if (ui.paused()) { last = null; return; }
    const w = ui.video.videoWidth, h = ui.video.videoHeight, mode = ui.mode();
    if (ui.canvas.width !== w) { ui.canvas.width = w; ui.canvas.height = h; }
    const r = recognizer.recognizeForVideo(ui.video, now);
    const px = list => list.map(p => ({ ...p, x: p.x * w, y: p.y * h }));
    const hand = r.landmarks[0] && px(r.landmarks[0]);
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = "#2dffc4";
    hand?.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fill(); });
    let value = null;
    if (hand && mode === "yesno") {
      const g = r.gestures[0]?.[0];
      if (g && g.score > 0.55) value = g.categoryName === "Thumb_Up" ? "yes" : g.categoryName === "Thumb_Down" ? "no" : null;
    } else if (hand && mode === "level") value = countFingers(hand) || null;
    else if (hand && mode === "area") {
      const pose = poser.detectForVideo(ui.video, now).landmarks[0];
      if (pose) value = bodyArea(hand, px(pose));
    }
    if (value !== blocked) blocked = null; // the same gesture cannot ask twice until it changes
    if (value !== last) { last = value; since = now; }
    const progress = value && !blocked ? Math.min(1, (now - since) / HOLD) : 0;
    ui.onSeen(blocked ? null : value, progress);
    if (progress === 1) { blocked = value; ui.onFound(mode, value); }
  };
  raf = requestAnimationFrame(tick);
}
