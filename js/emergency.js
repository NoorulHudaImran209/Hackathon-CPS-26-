// Emergency guide: reads data/emergencies.json (cached for offline) and shows steps in the chosen language.
import { S, t, getLang, setLang } from "./i18n.js";
import "./ui.js";
// Page-specific text
Object.assign(S.en, { emTitle: "Emergency guide", emLead: "Tap what is happening. In a life-threatening emergency, call 1122 first.", offline: "Works offline", read: "Read aloud", stop: "Stop", sign: "Signs", src: "Source", rev: "Reviewed by", noVoice: "No voice for this language on this device. Please read the text.", late: "Information only. Not a substitute for a doctor or trained first aider.", failed: "Could not load the guide. Check your connection once, then reload." });
Object.assign(S.ur, { emTitle: "ایمرجنسی گائیڈ", emLead: "جو ہو رہا ہے اسے دبائیں۔ جان کو خطرہ ہو تو پہلے 1122 پر کال کریں۔", offline: "آف لائن بھی چلتا ہے", read: "سنیں", stop: "رکیں", sign: "علامات", src: "ماخذ", rev: "جانچنے والا", noVoice: "اس ڈیوائس پر اس زبان کی آواز موجود نہیں۔ براہ کرم تحریر پڑھیں۔", late: "صرف معلومات کے لیے۔ ڈاکٹر یا تربیت یافتہ فرسٹ ایڈر کا متبادل نہیں۔", failed: "گائیڈ لوڈ نہیں ہو سکی۔ ایک بار انٹرنیٹ چیک کر کے دوبارہ کھولیں۔" });
setLang(getLang());

let data = [], open = null;
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

function paintTopics() {
  const l = getLang();
  $("topics").innerHTML = data.map(d => `<button class="topic" data-id="${d.id}" aria-pressed="${open === d.id}"><span class="e" aria-hidden="true">${d.icon}</span>${esc(d.title[l])}</button>`).join("");
  $("topics").querySelectorAll(".topic").forEach(b => b.onclick = () => { open = b.dataset.id; paint(); $("panel").scrollIntoView({ behavior: "smooth", block: "start" }); });
}
function paintPanel() {
  const d = data.find(x => x.id === open), p = $("panel");
  if (!d) { p.hidden = true; return; }
  const l = getLang();
  p.hidden = false;
  p.innerHTML = `<h2>${d.icon} ${esc(d.title[l])}</h2><p class="sign"><strong>${t("sign")}:</strong> ${esc(d.sign[l])}</p>
  <div class="bar"><a class="c" href="tel:1122">📞 ${t("call")}</a><button class="r" id="say">🔊 ${t("read")}</button></div>
  <p class="msg" id="vmsg" hidden>${t("noVoice")}</p>
  <ol class="steps">${d.steps[l].map((s, i) => `<li class="${i === 0 && d.call ? "big" : ""}">${esc(s)}</li>`).join("")}</ol>
  <p class="meta">${t("src")}: ${esc(d.src)} · ${t("rev")}: ________<br>${t("late")}</p>`;
  $("say").onclick = () => speak(d, l);
}
// Read aloud with the browser's built-in voices. Text stays on screen either way.
function speak(d, l) {
  const synth = window.speechSynthesis;
  if (!synth) { $("vmsg").hidden = false; return; }
  if (synth.speaking) { synth.cancel(); return; }
  const code = l === "ur" ? "ur" : "en";
  if (!synth.getVoices().length && !speak.waited) { speak.waited = true; synth.addEventListener("voiceschanged", () => speak(d, l), { once: true }); setTimeout(() => { if (!synth.getVoices().length) $("vmsg") && ($("vmsg").hidden = false); }, 1500); return; }
  const voice = synth.getVoices().find(v => v.lang.toLowerCase().startsWith(code));
  if (!voice) { $("vmsg").hidden = false; return; }
  $("vmsg").hidden = true;
  const u = new SpeechSynthesisUtterance(d.title[l] + ". " + d.steps[l].join(" "));
  u.voice = voice; u.lang = voice.lang; synth.speak(u);
}
function paint() { paintTopics(); paintPanel(); }
document.addEventListener("langchange", () => { window.speechSynthesis && speechSynthesis.cancel(); paint(); });
fetch("data/emergencies.json").then(r => r.json()).then(j => { data = j; paint(); })
  .catch(() => { $("topics").innerHTML = `<p class="msg">${t("failed")}</p>`; });
