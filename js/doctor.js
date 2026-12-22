// Doctor to patient: large questions. Every answer still goes through the patient's Yes/No check.
import { S, t, getLang } from "./i18n.js";
import { ask, esc } from "./communicate.js";

const $ = id => document.getElementById(id);
// id, icon, kind of answer (or the list of choices)
const Q = [["where", "📍", "body"], ["bad", "📊", "num"], ["long", "🗓️", ["today", "days", "week", "unsure"]],
  ["kind", "⚡", ["sharp", "dull", "unsure"]], ["dizzy", "😵‍💫"], ["breathe", "😮‍💨"], ["vomit", "🤮"],
  ["fever", "🌡️"], ["allergy", "🤧"], ["meds", "💊"], ["before", "🔁"], ["illness", "🫀"]];
let current = null;

function list() {
  $("questions").innerHTML = Q.map(([id, ic]) =>
    `<button class="tile" data-q="${id}"><span aria-hidden="true">${ic}</span><b lang="ur" dir="rtl">${S.ur.qs[id]}</b><small lang="en" dir="ltr">${S.en.qs[id]}</small></button>`).join("");
}

const button = (type, key, text) => `<button class="tile" data-type="${type}" data-key="${key}">${text}</button>`;
function open(q) {
  current = q;
  const [id, ic, kind] = q;
  $("qText").innerHTML = `<div class="qicon">${ic || "❓"}</div>` + (q.text
    ? `<h2 dir="auto">${esc(q.text)}</h2>`
    : `<h2 lang="ur" dir="rtl">${S.ur.qs[id]}</h2><h2 lang="en" dir="ltr">${S.en.qs[id]}</h2>`);
  const box = $("answers");
  box.className = kind === "body" ? "" : "board";
  if (kind === "body") {
    const map = $("body").cloneNode(true);
    map.removeAttribute("id");
    map.querySelectorAll(".on").forEach(g => g.classList.remove("on"));
    box.replaceChildren(map);
  } else if (kind === "num") box.innerHTML = [1, 2, 3, 4, 5].map(n => button("level", n, n)).join("");
  else if (kind) box.innerHTML = kind.map(k => button("choice", k, t("choices")[k])).join("");
  else box.innerHTML = button("answer", "yes", "👍 " + t("yes")) + button("answer", "no", "👎 " + t("no"));
  speech();
  if (!$("qDlg").open) $("qDlg").showModal();
}

// Read aloud only if the device has a suitable voice; the text is always shown.
function voice() {
  if (!window.speechSynthesis) return null;
  const voices = speechSynthesis.getVoices(), find = l => voices.find(v => v.lang.toLowerCase().startsWith(l));
  if (current?.text) {
    const l = /[\u0600-\u06FF]/.test(current.text) ? "ur" : "en";
    return find(l) && { v: find(l), text: current.text };
  }
  const l = getLang() === "ur" && find("ur") ? "ur" : "en";
  return find(l) && current && { v: find(l), text: S[l].qs[current[0]] };
}
function speech() { $("speak").hidden = !voice(); }
$("speak").onclick = () => {
  const x = voice(); if (!x) return;
  const u = new SpeechSynthesisUtterance(x.text); u.voice = x.v; u.lang = x.v.lang;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
};
window.speechSynthesis?.addEventListener("voiceschanged", speech);

function answer(e) {
  const el = e.target.closest("[data-part],[data-type]");
  if (!el) return;
  e.preventDefault(); e.stopPropagation(); // stops the page adding it a second time
  const extra = current.text ? { qid: "c:" + current.text, qtext: current.text } : { qid: current[0] };
  if (el.dataset.part) ask("part", el.dataset.part, extra);
  else ask(el.dataset.type, el.dataset.key, extra);
}
$("answers").addEventListener("click", answer);
$("answers").addEventListener("keydown", e => { if (e.target.dataset.part && (e.key === "Enter" || e.key === " ")) answer(e); });

$("questions").onclick = e => { const b = e.target.closest("[data-q]"); if (b) open(Q.find(q => q[0] === b.dataset.q)); };
$("customShow").onclick = () => {
  const text = $("custom").value.trim();
  if (!text) return $("custom").focus();
  const q = []; q.text = text; open(q);
};
$("qClose").onclick = () => $("qDlg").close();
$("qDlg").addEventListener("close", () => window.speechSynthesis?.cancel());
document.addEventListener("added", () => $("qDlg").close());
$("tabs").onclick = e => {
  const b = e.target.closest("[data-tab]"); if (!b) return;
  ["patient", "doctor"].forEach(id => { $(id).hidden = id !== b.dataset.tab; });
  document.querySelectorAll("[data-tab]").forEach(x => x.setAttribute("aria-pressed", x === b));
  if (b.dataset.tab === "doctor") $("camOff").click(); // gestures belong to the patient tab
};
list();
