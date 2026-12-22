// Physiotherapy: counts gentle, assisted arm movements using the pose model. Video never leaves the device.
import { S, t, getLang, setLang } from "./i18n.js";
import "./ui.js";
import { dbAll, dbPut } from "./db.js";
import { EXERCISES, angleAt, makeCounter } from "./physio-rules.js";

Object.assign(S.en, { phTitle: "Physiotherapy", viewTip: "The angle is measured in the picture. Move the arm out to the side, or sit side-on, so the camera sees the whole bend.", phLead: "Gentle seated arm movements. A caregiver may help move the arm.", safety: "Stop if there is pain, dizziness or unusual symptoms.",
  elbow: "Bend and straighten the elbow", raise: "Raise the arm to shoulder height", fromPhysio: "Settings should come from the patient’s physiotherapist. The numbers shown are only examples.",
  side: "Which arm (patient’s own side)", left: "Left", right: "Right", from: "Start angle (degrees)", to: "Target angle (degrees)", reps: "Number of repetitions", voice: "Speak the prompts",
  camWhy: "The camera is used only to see the arm movement. Video stays on this device and is not recorded.", start: "Turn on camera and start", stopBtn: "STOP", repsDone: "repetitions", angle: "angle",
  loading: "Starting the camera…", badRange: "Start and target angle must be at least 20 degrees apart.", denied: "Camera permission was not given. Allow the camera in your browser’s site settings, then try again.", failed: "The camera could not start. Check that no other app is using it, then try again.",
  noBody_elbow: "Sit so your shoulder, elbow and hand are all in view.", noBody_raise: "Sit back so your hip, shoulder and elbow are all in view.",
  go_start_elbow: "Straighten the arm to begin", go_up_elbow: "Bend a little more", go_down_elbow: "Good, straighten slowly",
  go_start_raise: "Lower the arm to begin", go_up_raise: "Raise a little more", go_down_raise: "Good, lower slowly",
  finished: "All repetitions done. Well done.", logT: "Session log", noLog: "No sessions yet.", of: "of" });
Object.assign(S.ur, { phTitle: "فزیوتھراپی", viewTip: "زاویہ تصویر میں ناپا جاتا ہے۔ بازو کو پہلو کی طرف ہلائیں یا ایک طرف منہ کر کے بیٹھیں تاکہ کیمرہ پوری حرکت دیکھ سکے۔", phLead: "بیٹھ کر بازو کی نرم ورزش۔ دیکھ بھال کرنے والا بازو ہلانے میں مدد کر سکتا ہے۔", safety: "درد، چکر یا کوئی غیر معمولی علامت ہو تو رک جائیں۔",
  elbow: "کہنی موڑنا اور سیدھا کرنا", raise: "بازو کندھے کی اونچائی تک اٹھانا", fromPhysio: "یہ سیٹنگ مریض کے فزیوتھراپسٹ سے لیں۔ دکھائے گئے نمبر صرف مثال ہیں۔",
  side: "کون سا بازو (مریض کا اپنا)", left: "بایاں", right: "دایاں", from: "ابتدائی زاویہ (ڈگری)", to: "ہدف کا زاویہ (ڈگری)", reps: "کتنی بار", voice: "ہدایات بول کر سنائیں",
  camWhy: "کیمرہ صرف بازو کی حرکت دیکھنے کے لیے استعمال ہوتا ہے۔ ویڈیو اسی ڈیوائس پر رہتی ہے اور ریکارڈ نہیں ہوتی۔", start: "کیمرہ چلا کر شروع کریں", stopBtn: "رکیں", repsDone: "بار", angle: "زاویہ",
  loading: "کیمرہ شروع ہو رہا ہے…", badRange: "ابتدائی اور ہدف کے زاویے میں کم از کم 20 ڈگری کا فرق ہو۔", denied: "کیمرے کی اجازت نہیں ملی۔ براؤزر کی سیٹنگ میں اجازت دے کر دوبارہ کوشش کریں۔", failed: "کیمرہ شروع نہیں ہو سکا۔ دیکھیں کہ کوئی اور ایپ اسے استعمال نہ کر رہی ہو۔",
  noBody_elbow: "ایسے بیٹھیں کہ کندھا، کہنی اور ہاتھ نظر آئیں۔", noBody_raise: "ذرا پیچھے بیٹھیں تاکہ کولہا، کندھا اور کہنی نظر آئیں۔",
  go_start_elbow: "شروع کرنے کے لیے بازو سیدھا کریں", go_up_elbow: "تھوڑا اور موڑیں", go_down_elbow: "شاباش، آہستہ سیدھا کریں",
  go_start_raise: "شروع کرنے کے لیے بازو نیچے کریں", go_up_raise: "تھوڑا اور اٹھائیں", go_down_raise: "شاباش، آہستہ نیچے کریں",
  finished: "تمام ورزش مکمل۔ شاباش۔", logT: "ورزش کا ریکارڈ", noLog: "ابھی کوئی ورزش نہیں۔", of: "میں سے" });

const $ = id => document.getElementById(id);
const base = new URL("../vendor/mediapipe/", import.meta.url).href;
let exercise = "elbow", poser, stream, raf = 0, run = 0, session = null, promptKey = "";

// Animated stick figure for each exercise.
const figure = k => `<svg viewBox="0 0 200 160" aria-hidden="true" direction="ltr" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="70" cy="34" r="16"/><path d="M70 56v56h44v38M70 112l-6 38M48 62v62h40" />
  ${k === "elbow" ? '<path d="M70 62l46 20" stroke="var(--violet)"/><path class="arm elbow" d="M116 82l44 19" stroke="var(--neon2)"/>' : '<path class="arm raise" d="M70 62l14 40 8 30" stroke="var(--neon2)"/>'}</svg>`;

// Caregiver settings are remembered per exercise on this device.
const saved = k => { try { return JSON.parse(localStorage.getItem("physio-" + k)) || {}; } catch (e) { return {}; } };
function fillForm() {
  const v = { side: "left", from: EXERCISES[exercise].from, to: EXERCISES[exercise].to, reps: 5, voice: false, ...saved(exercise) };
  ["side", "from", "to", "reps"].forEach(i => ($(i).value = v[i])); $("voice").checked = v.voice;
}
function paintExercises() {
  $("exercises").innerHTML = Object.keys(EXERCISES).map(k => `<button type="button" class="ex" role="radio" aria-checked="${k === exercise}" data-k="${k}">${figure(k)}<span>${t(k)}</span></button>`).join("");
  $("exercises").querySelectorAll(".ex").forEach(b => (b.onclick = () => { exercise = b.dataset.k; paintExercises(); fillForm(); }));
}
function say(key) {
  if (key === promptKey) return;
  promptKey = key; $("prompt").textContent = t(key);
  const synth = window.speechSynthesis;
  if (!session?.voice || !synth) return;
  const voice = synth.getVoices().find(v => v.lang.toLowerCase().startsWith(getLang()));
  if (!voice) return; // text stays on screen
  synth.cancel(); const u = new SpeechSynthesisUtterance(t(key)); u.voice = voice; u.lang = voice.lang; synth.speak(u);
}
function stopCamera() {
  run++; cancelAnimationFrame(raf);
  stream?.getTracks().forEach(tr => tr.stop()); stream = null;
  window.speechSynthesis?.cancel();
}
async function finish(message = "") {
  stopCamera();
  const s = session; session = null;
  $("live").hidden = true; $("setup").hidden = false; $("err").textContent = message;
  if (s?.count) { await dbPut("sessions", { date: new Date().toISOString(), exercise: s.exercise, side: s.side, reps: s.count, target: s.reps }); paintLog(); }
}
async function start(e) {
  e.preventDefault();
  const set = { side: $("side").value, from: +$("from").value, to: +$("to").value, reps: +$("reps").value, voice: $("voice").checked };
  // Elbow bends (angle gets smaller), arm raise lifts (angle gets bigger). The numbers must go the right way.
  const gap = (set.to - set.from) * Math.sign(EXERCISES[exercise].to - EXERCISES[exercise].from);
  if (gap < 20) { $("err").textContent = t("badRange"); return; }
  try { localStorage.setItem("physio-" + exercise, JSON.stringify(set)); } catch (x) {}
  stopCamera(); const mine = run;
  $("setup").hidden = true; $("live").hidden = false; $("err").textContent = "";
  $("count").textContent = "0"; $("angle").textContent = "–"; $("fill").style.width = "0"; promptKey = ""; say("loading");
  session = { ...set, exercise, count: 0 };
  $("live").scrollIntoView(); // the STOP button must be on screen
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" } });
    if (mine !== run) return s.getTracks().forEach(tr => tr.stop());
    stream = s; $("video").srcObject = s; await $("video").play();
    if (!poser) {
      const mp = await import(base + "vision_bundle.mjs");
      const files = await mp.FilesetResolver.forVisionTasks(base + "wasm");
      poser = await mp.PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: base + "models/pose_landmarker_lite.task" }, runningMode: "VIDEO" });
    }
    if (mine !== run) return;
    track(mine);
  } catch (err) {
    console.warn(err);
    if (mine === run) finish(t(err.name === "NotAllowedError" ? "denied" : "failed"));
  }
}
function track(mine) {
  const video = $("video"), canvas = $("overlay"), ctx = canvas.getContext("2d");
  const step = makeCounter(session.from, session.to), ids = EXERCISES[session.exercise][session.side];
  let last = 0, smooth = null;
  const tick = now => {
    if (mine !== run) return;
    raf = requestAnimationFrame(tick);
    if (now - last < 80 || video.readyState < 2) return;
    last = now;
    const w = video.videoWidth, h = video.videoHeight;
    if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
    ctx.clearRect(0, 0, w, h);
    const pose = poser.detectForVideo(video, now).landmarks[0];
    const pts = pose && ids.map(i => pose[i]);
    if (!pts || pts.some(p => (p.visibility ?? 1) < 0.5)) { smooth = null; $("angle").textContent = "–"; return say("noBody_" + session.exercise); }
    const [a, b, c] = pts.map(p => ({ x: p.x * w, y: p.y * h }));
    ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.strokeStyle = "#2dffc4"; ctx.fillStyle = "#ff3d8b";
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.stroke();
    [a, b, c].forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, 7); ctx.fill(); });
    const raw = angleAt(a, b, c);
    smooth = smooth === null ? raw : smooth * 0.6 + raw * 0.4; // removes camera jitter
    const r = step(smooth);
    $("angle").textContent = Math.round(smooth) + "°";
    $("fill").style.width = r.progress * 100 + "%"; $("pbar").setAttribute("aria-valuenow", Math.round(r.progress * 100));
    if (r.done) {
      session.count = r.count; $("count").textContent = r.count;
      $("count").classList.remove("bump"); void $("count").offsetWidth; $("count").classList.add("bump");
      if (r.count >= session.reps) return finish(t("finished"));
    }
    say(`go_${r.stage}_${session.exercise}`);
  };
  raf = requestAnimationFrame(tick);
}
async function paintLog() {
  const rows = (await dbAll("sessions")).reverse();
  $("log").innerHTML = rows.length
    ? `<ul>${rows.map(r => `<li><strong>${new Date(r.date).toLocaleString(getLang() === "ur" ? "ur-PK" : "en-GB")}</strong><br>${t(r.exercise)} (${t(r.side)}): ${r.reps} ${t("of")} ${r.target}</li>`).join("")}</ul>`
    : `<p class="hint">${t("noLog")}</p>`;
}
$("form").onsubmit = start;
$("stop").onclick = () => finish();
document.addEventListener("visibilitychange", () => document.hidden && session && finish());
document.addEventListener("langchange", () => { paintExercises(); paintLog(); if (promptKey) $("prompt").textContent = t(promptKey); });
setLang(getLang()); fillForm();
