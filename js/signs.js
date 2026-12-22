// PSL sign beta: record about 3 seconds, compare with 5 reference signs, patient picks one, then confirms.
import { S, t, getLang } from "./i18n.js";
import { ITEMS } from "./pictos.js";
import { loadModels } from "./gestures.js";
import { loadReferences, rank } from "./sign-match.js";

Object.assign(S.en, { tSign: "Sign language (Beta)", sgLead: "Beta: 5 Pakistan Sign Language signs. It can be wrong, so you choose the answer yourself.", sgWatch: "Watch how to sign", sgRec: "Record my sign", sgOn: "Turn on camera",
  sgWhy: "The camera is used only to read your sign. A few seconds are checked on this device and then thrown away.", sgReady: "Get ready…", sgNow: "Sign now", sgThink: "Reading your sign…", sgPick: "Which one did you sign?", sgNone: "None of these",
  sgNoHand: "No hands were seen. Sit back so your head, shoulders and hands are in view, then try again.", good: "Close match", maybe: "Possible match", weak: "Weak match", sgThirst: "The water button uses the sign for “thirsty”." });
Object.assign(S.ur, { tSign: "اشاروں کی زبان (بیٹا)", sgLead: "بیٹا: پاکستان سائن لینگویج کے 5 اشارے۔ یہ غلط ہو سکتا ہے، اس لیے جواب آپ خود چنتے ہیں۔", sgWatch: "اشارہ کرنے کا طریقہ دیکھیں", sgRec: "میرا اشارہ ریکارڈ کریں", sgOn: "کیمرہ چلائیں",
  sgWhy: "کیمرہ صرف آپ کا اشارہ پڑھنے کے لیے ہے۔ چند سیکنڈ اسی ڈیوائس پر جانچے جاتے ہیں اور پھر مٹا دیے جاتے ہیں۔", sgReady: "تیار ہو جائیں…", sgNow: "اب اشارہ کریں", sgThink: "اشارہ پڑھا جا رہا ہے…", sgPick: "آپ نے کون سا اشارہ کیا؟", sgNone: "ان میں سے کوئی نہیں",
  sgNoHand: "ہاتھ نظر نہیں آئے۔ ذرا پیچھے بیٹھیں تاکہ سر، کندھے اور ہاتھ نظر آئیں، پھر کوشش کریں۔", good: "قریبی مماثلت", maybe: "ممکنہ مماثلت", weak: "کمزور مماثلت", sgThirst: "پانی کے لیے ’پیاس‘ والا اشارہ استعمال ہوتا ہے۔" });

const $ = id => document.getElementById(id), SIGNS = ["pain", "water", "doctor", "medicine", "help"];
const wait = ms => new Promise(r => setTimeout(r, ms));
let refs, stream, run = 0, results = null, statusKey = "", choose;

const status = (key, extra = "") => { statusKey = key; $("sgStatus").textContent = key ? `${t(key)} ${extra}` : ""; };
export function stopSigns() {
  run++; stream?.getTracks().forEach(tr => tr.stop()); stream = null;
  $("sgLive").hidden = true; $("sgAsk").hidden = false; results = null; status(""); paintResults();
}
async function turnOn() {
  stopSigns(); const mine = run;
  $("sgAsk").hidden = true; $("sgLive").hidden = false; $("sgRec").disabled = true; status("loading");
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" } });
    if (mine !== run) return s.getTracks().forEach(tr => tr.stop());
    stream = s; $("sgVideo").srcObject = s; await $("sgVideo").play();
    refs ||= loadReferences(await (await fetch("data/signs.json")).json());
    await loadModels(2);
    if (mine === run) { $("sgRec").disabled = false; status(""); }
  } catch (e) {
    console.warn(e);
    if (mine === run) { stopSigns(); status(e.name === "NotAllowedError" ? "camDenied" : "camFail"); }
  }
}
// Turn one picture into the same kind of frame as the reference data.
function toFrame(models, image, time) {
  const pose = models.poser.detectForVideo(image, time);
  if (!pose.worldLandmarks[0]) return null;
  const img = pose.landmarks[0], arr = q => [q.x, q.y, q.z];
  const frame = { p: pose.worldLandmarks[0].slice(11, 17).map(arr), l: null, r: null };
  const hands = models.recognizer.recognizeForVideo(image, time);
  hands.landmarks.forEach((h, i) => { // a hand belongs to whichever wrist it is closest to
    const d = w => Math.hypot(h[0].x - img[w].x, h[0].y - img[w].y);
    frame[d(15) < d(16) ? "l" : "r"] = hands.worldLandmarks[i].map(arr);
  });
  return frame;
}
async function record() {
  const mine = run, video = $("sgVideo");
  $("sgRec").disabled = true; results = null; paintResults();
  for (let n = 3; n > 0; n--) { status("sgReady", n); await wait(800); if (mine !== run) return; }
  status("sgNow");
  // Grab pictures first and read them afterwards, so slow laptops do not miss parts of the sign.
  const shots = [];
  for (let i = 0; i < 36; i++) { shots.push(await createImageBitmap(video)); await wait(80); if (mine !== run) return; }
  status("sgThink"); await wait(30);
  const models = await loadModels(2), frames = [];
  for (const shot of shots) {
    const f = toFrame(models, shot, performance.now()); shot.close();
    if (f) frames.push(f);
    await wait(0);
    if (mine !== run) return;
  }
  results = rank(frames, refs).slice(0, 3);
  status(results.length ? "" : "sgNoHand"); $("sgRec").disabled = false; paintResults();
}
function paintResults() {
  $("sgOut").innerHTML = results?.length ? `<h2>${t("sgPick")}</h2><div class="pictos">${results.map(r => {
    const it = ITEMS[r.key];
    return `<button class="picto" style="--tone:${it.tone}" data-k="${r.key}">${it.svg}<span>${it[getLang()]}</span><small class="${r.level}">${t(r.level)}</small></button>`;
  }).join("")}</div><button class="chip" id="sgNo">${t("sgNone")}</button>` : "";
  $("sgOut").querySelectorAll("[data-k]").forEach(b => (b.onclick = () => choose("item", b.dataset.k))); // still needs Yes
  $("sgNo") && ($("sgNo").onclick = () => { results = null; paintResults(); });
}
export function paintSigns() {
  $("sgRefs").innerHTML = SIGNS.map(k => `<button class="chip" data-v="${k}">▶ ${ITEMS[k][getLang()]}</button>`).join("");
  $("sgRefs").querySelectorAll("[data-v]").forEach(b => (b.onclick = () => { const v = $("sgDemo"); v.hidden = false; v.src = `assets/signs/${b.dataset.v}.mp4`; v.play().catch(() => {}); }));
  if (statusKey) status(statusKey);
  paintResults();
}
export function initSigns(ask) { choose = ask; $("sgStart").onclick = turnOn; $("sgStop").onclick = stopSigns; $("sgRec").onclick = record; }
