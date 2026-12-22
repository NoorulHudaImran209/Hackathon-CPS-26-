// Ishara Samjho: picture board, body map and camera gestures -> confirm -> message for the doctor.
import { S, t, getLang, setLang } from "./i18n.js";
import "./ui.js";
import { ITEMS, AREAS, LEVELS } from "./pictos.js";
import { drawBody } from "./bodymap.js";
import { startCamera, stopCamera } from "./gestures.js";
import { initSigns, paintSigns, stopSigns } from "./signs.js";

Object.assign(S.en, { cmTitle: "Ishara Samjho", cmLead: "Tap a picture, touch the body, or show your hand. Nothing is sent to the doctor until you say Yes.", tBoard: "Pictures", tBody: "Body map", tCam: "Camera", level: "How bad is the pain?",
  camWhy: "The camera is used only to see your hand gestures. Video stays on this device and is not recorded.", camOn: "Turn on camera", camOff: "Turn off camera", loading: "Starting the camera…",
  camDenied: "Camera permission was not given. Use Pictures or Body map, or allow the camera in your browser's site settings.", camFail: "The camera could not start. Check that no other app is using it, or use Pictures.",
  mYesno: "Yes / No", mLevel: "Pain level", mArea: "Where it hurts", hYesno: "Show thumbs up for Yes, thumbs down for No. Hold still.", hLevel: "Show 1 to 5 fingers. Hold still.", hArea: "Hold your hand on the place that hurts, with your shoulders in view. For back pain use the Body map.",
  msgT: "Message for the doctor", none: "Nothing yet. Items appear here after you confirm them.", show: "Show to doctor", clear: "Clear all", mean: "Did you mean:", yes: "Yes", no: "No", back: "Go back", remove: "Remove",
  painAt: "Pain in", pain: "Pain level", answer: "Answer", at: "Confirmed at", urgent: "If this is sudden or severe, call 1122 now.", toBack: "Show back", toFront: "Show front", left: "Left", right: "Right" });
Object.assign(S.ur, { cmTitle: "اشارہ سمجھو", cmLead: "تصویر دبائیں، جسم پر جگہ چھوئیں، یا ہاتھ دکھائیں۔ جب تک آپ ہاں نہ کہیں، ڈاکٹر کو کچھ نہیں دکھایا جاتا۔", tBoard: "تصاویر", tBody: "جسم کا نقشہ", tCam: "کیمرہ", level: "درد کتنا ہے؟",
  camWhy: "کیمرہ صرف آپ کے ہاتھ کے اشارے دیکھنے کے لیے استعمال ہوتا ہے۔ ویڈیو اسی ڈیوائس پر رہتی ہے اور ریکارڈ نہیں ہوتی۔", camOn: "کیمرہ چلائیں", camOff: "کیمرہ بند کریں", loading: "کیمرہ شروع ہو رہا ہے…",
  camDenied: "کیمرے کی اجازت نہیں ملی۔ تصاویر یا جسم کا نقشہ استعمال کریں، یا براؤزر کی سیٹنگ میں کیمرے کی اجازت دیں۔", camFail: "کیمرہ شروع نہیں ہو سکا۔ دیکھیں کہ کوئی اور ایپ اسے استعمال نہ کر رہی ہو، یا تصاویر استعمال کریں۔",
  mYesno: "ہاں / نہیں", mLevel: "درد کی شدت", mArea: "درد کہاں ہے", hYesno: "ہاں کے لیے انگوٹھا اوپر، نہیں کے لیے نیچے۔ ہاتھ ساکت رکھیں۔", hLevel: "1 سے 5 انگلیاں دکھائیں۔ ہاتھ ساکت رکھیں۔", hArea: "درد والی جگہ پر ہاتھ رکھیں اور کندھے نظر آنے دیں۔ کمر کے درد کے لیے جسم کا نقشہ استعمال کریں۔",
  msgT: "ڈاکٹر کے لیے پیغام", none: "ابھی کچھ نہیں۔ تصدیق کے بعد چیزیں یہاں آئیں گی۔", show: "ڈاکٹر کو دکھائیں", clear: "سب مٹائیں", mean: "کیا آپ کا مطلب ہے:", yes: "ہاں", no: "نہیں", back: "واپس", remove: "ہٹائیں",
  painAt: "درد کی جگہ", pain: "درد کی شدت", answer: "جواب", at: "تصدیق کا وقت", urgent: "اگر یہ اچانک یا شدید ہے تو ابھی 1122 پر کال کریں۔", toBack: "پیچھے سے دیکھیں", toFront: "سامنے سے دیکھیں", left: "بایاں", right: "دایاں" });

const $ = id => document.getElementById(id), lg = () => getLang();
const ix = l => (l === "ur" ? 1 : 0);
// Confirmed items only. The ONLY place that adds to this list is the Yes button below.
let message = [];
try { message = JSON.parse(sessionStorage.getItem("docMsg")) || []; } catch (e) {}
let pending = null, mode = "yesno";

// How one entry looks in a given language: picture + words.
function view({ kind, value }, l = lg()) {
  if (kind === "item") return [ITEMS[value].svg, ITEMS[value][l]];
  if (kind === "area") return [ITEMS.pain.svg, `${S[l].painAt}: ${AREAS[value][ix(l)]}`];
  if (kind === "level") return [`<span class="n">${value}</span>`, `${S[l].pain}: ${value}/5 (${LEVELS[value - 1][l]})`];
  return [`<span class="n">${value === "yes" ? "✓" : "✕"}</span>`, `${S[l].answer}: ${S[l][value]}`];
}
function ask(kind, value) {
  if ($("confirm").open) return;
  pending = { kind, value };
  const [pic, words] = view(pending);
  $("cWhat").innerHTML = `${pic}<div>${words}</div>`;
  $("confirm").showModal();
  $("cNo").focus(); // a stray Enter key must not confirm anything
}
$("cYes").onclick = () => {
  if (!pending) return;
  // One pain level and one yes/no answer at a time; the same picture or area is not listed twice.
  message = message.filter(m => !(m.kind === pending.kind && (pending.kind === "level" || pending.kind === "answer" || m.value === pending.value)));
  message.push({ ...pending, time: Date.now() });
  $("confirm").close(); paintMessage(); paintBody();
};
$("cNo").onclick = () => $("confirm").close();
$("confirm").onclose = () => (pending = null);

const clock = ms => new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const urgent = () => message.some(m => (m.kind === "area" && m.value === "chest") || (m.kind === "item" && ["breathless", "help"].includes(m.value)));
function paintMessage() {
  try { sessionStorage.setItem("docMsg", JSON.stringify(message)); } catch (e) {}
  const warn = urgent() ? `<a class="urgent" href="tel:1122">📞 ${t("urgent")}</a>` : "";
  $("msgBody").innerHTML = message.length
    ? `<ul>${message.map((m, i) => { const [p, w] = view(m); return `<li>${p}<span class="t">${w}</span><button class="x" data-i-rm="${i}" aria-label="${t("remove")}: ${w}">×</button></li>`; }).join("")}</ul>${warn}<small>${t("at")} ${clock(message.at(-1).time)}</small>`
    : `<p class="hint">${t("none")}</p>`;
  $("show").disabled = !message.length;
  $("msgBody").querySelectorAll("[data-i-rm]").forEach(b => (b.onclick = () => { message.splice(+b.dataset.iRm, 1); paintMessage(); paintBody(); }));
}
// Full screen for the doctor: the chosen language large, the other one underneath.
$("show").onclick = () => {
  const l = lg(), other = l === "en" ? "ur" : "en";
  $("dvBody").innerHTML = `<h2>${t("msgT")}</h2><ul>${message.map(m => { const [p, w] = view(m); return `<li>${p}<div>${w}<small lang="${other}" dir="auto">${view(m, other)[1]}</small></div></li>`; }).join("")}</ul><p>${t("at")} ${clock(message.at(-1).time)}</p>`;
  $("doctorView").showModal();
};
$("dvClose").onclick = () => $("doctorView").close();
$("clear").onclick = () => { message = []; paintMessage(); paintBody(); };

function paintBoard() {
  $("pictos").innerHTML = Object.entries(ITEMS).map(([k, v]) => `<button class="picto" style="--tone:${v.tone}" data-k="${k}">${v.svg}<span>${v[lg()]}</span></button>`).join("");
  $("pictos").querySelectorAll("button").forEach(b => (b.onclick = () => ask("item", b.dataset.k)));
}
function paintBody() {
  drawBody($("bodymap"), a => ask("area", a), message.filter(m => m.kind === "area").map(m => m.value));
  $("scale").innerHTML = LEVELS.map((v, i) => `<button style="--tone:${v.tone}" data-n="${i + 1}" aria-label="${i + 1}: ${v[lg()]}">${v.svg}${i + 1}</button>`).join("");
  $("scale").querySelectorAll("button").forEach(b => (b.onclick = () => ask("level", +b.dataset.n)));
}
function paintModes() {
  $("modes").innerHTML = [["yesno", "mYesno"], ["level", "mLevel"], ["area", "mArea"]].map(([m, k]) => `<button class="chip" data-m="${m}" aria-pressed="${m === mode}">${t(k)}</button>`).join("");
  $("modes").querySelectorAll("button").forEach(b => (b.onclick = () => { mode = b.dataset.m; paintModes(); }));
  $("modeHint").textContent = t({ yesno: "hYesno", level: "hLevel", area: "hArea" }[mode]);
}

function camOff(msgKey = "") {
  stopCamera(); $("camLive").hidden = true; $("camAsk").hidden = false; $("seen").hidden = true;
  $("camMsg").textContent = msgKey ? t(msgKey) : "";
}
$("camStart").onclick = async () => {
  $("camAsk").hidden = true; $("camLive").hidden = false; $("camMsg").textContent = t("loading");
  try {
    await startCamera({
      video: $("video"), canvas: $("overlay"), mode: () => mode, paused: () => $("confirm").open || $("doctorView").open,
      onSeen(value, p) {
        $("seen").hidden = !value;
        if (value) $("seen").innerHTML = `${view({ kind: mode === "yesno" ? "answer" : mode, value })[1]}<i style="width:${p * 100}%"></i>`;
      },
      onFound: (m, value) => ask(m === "yesno" ? "answer" : m, value)
    });
    $("camMsg").textContent = "";
  } catch (e) { console.warn(e); camOff(e.name === "NotAllowedError" ? "camDenied" : "camFail"); }
};
$("camStop").onclick = () => camOff();

function show(id) {
  if (id !== "cam") camOff();
  if (id !== "sign") stopSigns();
  document.querySelectorAll(".view").forEach(v => (v.hidden = v.id !== id));
  document.querySelectorAll(".tabs .chip").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === id));
}
document.querySelectorAll(".tabs .chip").forEach(b => (b.onclick = () => show(b.dataset.tab)));
document.addEventListener("visibilitychange", () => document.hidden && (camOff(), stopSigns()));

function paint() { paintBoard(); paintBody(); paintModes(); paintSigns(); paintMessage(); }
document.addEventListener("langchange", paint);
initSigns(ask); setLang(getLang()); show("board"); paint();
