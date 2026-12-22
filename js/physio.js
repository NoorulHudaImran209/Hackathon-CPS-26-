// Physiotherapy: counts assisted arm movements with the camera. Targets are set by a physiotherapist or caregiver.
// Pose model runs locally (vendor/mediapipe, downloaded by get_mediapipe.py). Video is never saved or sent anywhere.
import { S, t, getLang, setLang } from "./i18n.js";
import "./ui.js";
import { dbAll, dbPut, dbClear } from "./db.js";
import { angle3, elevation, progress, smoother, makeCounter } from "./rep.js";

// metric: elbow = 3D angle at the elbow (shoulder-elbow-wrist); raise = arm elevation from straight down (frontal view).
const EX = { elbow: { metric: "elbow", from: 160, to: 70 }, raise: { metric: "raise", from: 20, to: 90 } };
Object.assign(S.en, { pyTitle: "Physiotherapy", pyLead: "Gentle seated arm exercises. The camera counts repetitions and guides the movement, with or without a helper moving the arm.", pyWarn: "Stop if there is pain, dizziness or anything unusual. The settings should come from the patient's physiotherapist.", setH: "Settings", setHint: "A physiotherapist or caregiver sets these. The app gives no medical advice.", exL: "Exercise", ex_elbow: "Elbow bend and straighten", ex_raise: "Arm raise to the side", left: "Left arm", right: "Right arm", fromE: "Rest angle (arm straight)", toE: "Target angle (arm bent)", fromR: "Rest angle (arm down)", toR: "Target angle (arm raised)", goalL: "Repetitions", voiceL: "Spoken prompts", tipsH: "For best results", tip1: "Sit facing the camera in good light, with shoulder, elbow and wrist in view.", tip2: "Use a plain background. Short sleeves or a close-fitting top help.", tip3: "Move slowly. For the arm raise, lift the arm out to the side.", tip4: "Not sure of the numbers? Press Measure range and move the arm as far as is comfortable.", liveH: "Live", camWhy: "The camera is used only to see your arm. Video stays on this device and is not saved.", camOn: "Start camera", camOff: "Close camera", angleL: "Angle", repsL: "Repetitions", count: "Start counting", measure: "Measure range", stop: "Stop and save", logH: "Session log", clearLog: "Clear log", loading: "Loading camera tools…", camErr: "Camera or tools not available. Check camera permission and that vendor/mediapipe has the model files.", noLog: "No sessions yet.", reps: "reps",
  p_ready: "Camera is ready. Press Start counting.", p_lost: "I cannot see the arm clearly. Sit back a little so shoulder, elbow and wrist are in view.", p_start: "Move slowly towards the target.", p_reached: "Good. Now return slowly.", p_rep: "Repetition counted.", p_partial: "Not counted. Try to reach the target next time.", p_stall: "A little more.", p_done: "Well done! Set complete.", p_measure: "Move the arm slowly through its full comfortable range.", p_measured: "Range saved in the settings.", p_small: "The movement was too small to measure. Try again or ask the physiotherapist.", p_saved: "Session saved." });
Object.assign(S.ur, { pyTitle: "فزیوتھراپی", pyLead: "بیٹھ کر بازو کی نرم ورزشیں۔ کیمرہ گنتی کرتا ہے اور حرکت میں رہنمائی دیتا ہے، چاہے مددگار بازو ہلائے یا خود۔", pyWarn: "درد، چکر یا کوئی غیر معمولی بات ہو تو رک جائیں۔ سیٹنگز مریض کے فزیوتھراپسٹ سے لی جائیں۔", setH: "سیٹنگز", setHint: "یہ فزیوتھراپسٹ یا نگہبان طے کرے۔ ایپ طبی مشورہ نہیں دیتی۔", exL: "ورزش", ex_elbow: "کہنی موڑنا اور سیدھا کرنا", ex_raise: "بازو سائیڈ میں اٹھانا", left: "بایاں بازو", right: "دایاں بازو", fromE: "شروعاتی زاویہ (بازو سیدھا)", toE: "ہدف کا زاویہ (بازو مڑا ہوا)", fromR: "شروعاتی زاویہ (بازو نیچے)", toR: "ہدف کا زاویہ (بازو اٹھا ہوا)", goalL: "تکرار", voiceL: "بولنے والی ہدایات", tipsH: "بہتر نتیجے کے لیے", tip1: "اچھی روشنی میں کیمرے کی طرف منہ کر کے بیٹھیں، کندھا، کہنی اور کلائی نظر آئیں۔", tip2: "سادہ پس منظر رکھیں۔ چھوٹی آستین یا جسم سے لگتی قمیض بہتر ہے۔", tip3: "آہستہ حرکت کریں۔ بازو اٹھانے میں اسے سائیڈ میں اوپر لے جائیں۔", tip4: "نمبروں کا پتا نہیں؟ رینج ناپیں دبائیں اور بازو کو آرام دہ حد تک ہلائیں۔", liveH: "لائیو", camWhy: "کیمرہ صرف آپ کا بازو دیکھنے کے لیے ہے۔ ویڈیو اسی ڈیوائس پر رہتی ہے اور محفوظ نہیں ہوتی۔", camOn: "کیمرہ شروع کریں", camOff: "کیمرہ بند کریں", angleL: "زاویہ", repsL: "تکرار", count: "گنتی شروع کریں", measure: "رینج ناپیں", stop: "رکیں اور محفوظ کریں", logH: "سیشن کا ریکارڈ", clearLog: "ریکارڈ صاف کریں", loading: "کیمرے کے ٹولز لوڈ ہو رہے ہیں…", camErr: "کیمرہ یا ٹولز دستیاب نہیں۔ کیمرے کی اجازت دیکھیں اور یہ بھی کہ vendor/mediapipe میں ماڈل فائلیں موجود ہیں۔", noLog: "ابھی کوئی سیشن نہیں۔", reps: "تکرار",
  p_ready: "کیمرہ تیار ہے۔ گنتی شروع کریں دبائیں۔", p_lost: "بازو صاف نظر نہیں آ رہا۔ تھوڑا پیچھے بیٹھیں تاکہ کندھا، کہنی اور کلائی نظر آئیں۔", p_start: "آہستہ ہدف کی طرف جائیں۔", p_reached: "بہت خوب۔ اب آہستہ واپس آئیں۔", p_rep: "تکرار گن لی گئی۔", p_partial: "گنتی نہیں ہوئی۔ اگلی بار ہدف تک پہنچنے کی کوشش کریں۔", p_stall: "تھوڑا اور۔", p_done: "شاباش! سیٹ مکمل۔", p_measure: "بازو کو آہستہ آہستہ پوری آرام دہ حد تک ہلائیں۔", p_measured: "رینج سیٹنگز میں محفوظ ہو گئی۔", p_small: "حرکت ناپنے کے لیے بہت کم تھی۔ دوبارہ کوشش کریں یا فزیوتھراپسٹ سے پوچھیں۔", p_saved: "سیشن محفوظ ہو گیا۔" });

const $ = id => document.getElementById(id);
const base = new URL("../vendor/mediapipe/", import.meta.url).href;
let pose, stream, raf, session = 0, mode = "idle", side = "left", lastT = -1, lost = 0, startedAt = 0, promptKey = "", lastSpoken = 0;
let smooth = smoother(0.4), counter = makeCounter(), range = { min: 999, max: -999, until: 0 };
const cfg = () => ({ ex: $("ex").value, from: +$("from").value, to: +$("to").value, goal: Math.max(1, +$("goal").value || 10) });

// ---------- settings ----------
function paintSettings() {
  const cur = $("ex").value || "elbow";
  $("ex").innerHTML = Object.keys(EX).map(k => `<option value="${k}">${t("ex_" + k)}</option>`).join(""); $("ex").value = cur;
  $("sideL").textContent = t("left"); $("sideR").textContent = t("right");
  const e = $("ex").value === "elbow"; $("fromL").textContent = t(e ? "fromE" : "fromR"); $("toL").textContent = t(e ? "toE" : "toR");
  $("tips").innerHTML = [1, 2, 3, 4].map(n => `<li>${t("tip" + n)}</li>`).join("");
}
function defaults() { const d = EX[$("ex").value]; $("from").value = d.from; $("to").value = d.to; }
const say = k => { promptKey = k; $("prompt").textContent = k ? t(k) : ""; };
function speak(k) {
  if (!$("voice").checked || !window.speechSynthesis || Date.now() - lastSpoken < 1500) return;
  const code = getLang() === "ur" ? "ur" : "en", v = speechSynthesis.getVoices().find(x => x.lang.toLowerCase().startsWith(code));
  if (!v) return; lastSpoken = Date.now(); speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t(k)); u.voice = v; u.lang = v.lang; speechSynthesis.speak(u);
}
const prompt = (k, voice = true) => { say(k); if (voice) speak(k); };

// ---------- camera and pose ----------
async function loadPose() {
  if (pose) return;
  const mp = await import(base + "vision_bundle.mjs"), files = await mp.FilesetResolver.forVisionTasks(base + "wasm");
  pose = await mp.PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: base + "pose_landmarker_lite.task" }, runningMode: "VIDEO", numPoses: 1,
    minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
}
async function startCam() {
  const mine = ++session; $("camOn").hidden = true; $("camMsg").textContent = t("loading");
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } });
    if (mine !== session) return s.getTracks().forEach(x => x.stop());
    stream = s; $("video").srcObject = s; await $("video").play(); await loadPose();
    if (mine !== session) return;
    $("camMsg").textContent = ""; $("camBox").hidden = false; $("camOff").hidden = false; mode = "idle"; lost = 0; smooth.reset(); prompt("p_ready", false); frame();
  } catch (e) { console.warn(e); if (mine === session) { stopCam(); $("camMsg").textContent = t("camErr"); } }
}
function stopCam() {
  session++; cancelAnimationFrame(raf); stream && stream.getTracks().forEach(x => x.stop()); stream = null; mode = "idle";
  $("camBox").hidden = $("camOff").hidden = true; $("camOn").hidden = false; say("");
}
// The three landmarks needed for this exercise, or null if they are not clearly visible.
function measure(c, lm, wl) {
  const [s, e, w] = side === "left" ? [11, 13, 15] : [12, 14, 16], vis = i => (lm[i].visibility ?? 1) > 0.5;
  if (!vis(s) || !vis(e)) return null;
  if (EX[c.ex].metric === "elbow") return vis(w) ? angle3(wl[s], wl[e], wl[w]) : null;
  const v = $("video"), px = i => ({ x: lm[i].x * v.videoWidth, y: lm[i].y * v.videoHeight });
  return elevation(px(s), px(e));
}
function draw(lm, good) {
  const cv = $("cv"), v = $("video"); cv.width = v.videoWidth; cv.height = v.videoHeight;
  const g = cv.getContext("2d"); g.clearRect(0, 0, cv.width, cv.height);
  if (!lm) return;
  const ids = side === "left" ? [11, 13, 15] : [12, 14, 16], pts = ids.map(i => [lm[i].x * cv.width, lm[i].y * cv.height]);
  g.lineWidth = 6; g.lineCap = "round"; g.strokeStyle = good ? "#2dffc4" : "#ff3d8b"; g.fillStyle = "#fff";
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke();
  pts.forEach(p => { g.beginPath(); g.arc(p[0], p[1], 8, 0, 7); g.fill(); });
}
function frame() {
  raf = requestAnimationFrame(frame);
  const v = $("video"); if (v.readyState < 2 || v.currentTime === lastT) return; lastT = v.currentTime;
  const res = pose.detectForVideo(v, performance.now()), lm = res.landmarks && res.landmarks[0], wl = res.worldLandmarks && res.worldLandmarks[0], c = cfg();
  const a = lm && wl ? measure(c, lm, wl) : null;
  if (a === null || !isFinite(a)) { draw(null); if (++lost > 20 && promptKey !== "p_lost") prompt("p_lost", false); if (lost > 45) smooth.reset(); return; }
  if (lost > 20) say(mode === "counting" ? "p_start" : mode === "measuring" ? "p_measure" : "p_ready");
  lost = 0;
  const ang = smooth(a), p = progress(ang, c.from, c.to), now = performance.now();
  $("angle").textContent = Math.round(ang) + "°";
  $("fill").style.width = Math.max(0, Math.min(1, p)) * 100 + "%"; $("fill").classList.toggle("ok", p >= 0.9);
  draw(lm, p >= 0.9);
  if (mode === "measuring") {
    range.min = Math.min(range.min, ang); range.max = Math.max(range.max, ang);
    if (now > range.until) finishMeasure(c);
  } else if (mode === "counting") {
    const ev = counter.update(p, now);
    if (ev) { $("reps").textContent = counter.reps; if (ev === "rep" && counter.reps >= c.goal) complete(); else prompt("p_" + ev, ev !== "start"); }
  }
}
function finishMeasure(c) {
  mode = "idle"; const span = range.max - range.min;
  if (span < 20) return prompt("p_small", false);
  // Rest is the end of the range where this exercise starts, target is the other end, each pulled in slightly so it is reachable.
  const r = x => Math.round(x), pad = span * 0.05;
  if (c.ex === "elbow") { $("from").value = r(range.max - pad); $("to").value = r(range.min + pad); }
  else { $("from").value = r(range.min + pad); $("to").value = r(range.max - pad); }
  prompt("p_measured", false);
}

// ---------- session control ----------
function startCounting() { counter.reset(); $("reps").textContent = 0; startedAt = Date.now(); mode = "counting"; prompt("p_start", false); }
function startMeasure() { range = { min: 999, max: -999, until: performance.now() + 7000 }; mode = "measuring"; prompt("p_measure", false); }
async function save() {
  if (counter.reps < 1) return;
  const c = cfg();
  await dbPut("sessions", { date: new Date().toISOString(), exercise: c.ex, side, reps: counter.reps, goal: c.goal, seconds: Math.round((Date.now() - startedAt) / 1000) });
  counter.reset(); await paintLog();
}
async function complete() { mode = "idle"; prompt("p_done"); await save(); }
async function stopAndSave() { mode === "counting" && (await save()); stopCam(); }
async function paintLog() {
  const rows = (await dbAll("sessions")).sort((a, b) => b.date.localeCompare(a.date));
  $("log").innerHTML = rows.length ? rows.map(r => `<div class="row"><b>${new Date(r.date).toLocaleString()}</b> · ${t("ex_" + r.exercise)} · ${t(r.side)} · ${r.reps}/${r.goal} ${t("reps")}</div>`).join("") : `<p class="hint">${t("noLog")}</p>`;
}

$("camOn").onclick = startCam; $("camOff").onclick = stopCam; $("count").onclick = startCounting; $("measure").onclick = startMeasure; $("stop").onclick = stopAndSave;
$("ex").onchange = () => { defaults(); paintSettings(); smooth.reset(); };
document.querySelectorAll("[data-side]").forEach(b => (b.onclick = () => { side = b.dataset.side; document.querySelectorAll("[data-side]").forEach(x => x.setAttribute("aria-pressed", x === b)); smooth.reset(); }));
$("clearLog").onclick = async () => { await dbClear("sessions"); paintLog(); };
document.addEventListener("visibilitychange", () => document.hidden && stream && stopCam());
document.addEventListener("langchange", () => { paintSettings(); paintLog(); promptKey && say(promptKey); });
$("ex").innerHTML = `<option value="elbow"></option>`; defaults(); setLang(getLang()); paintSettings(); paintLog();
