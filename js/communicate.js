// Picture board, body map, pain scale and the mandatory confirmation step.
import { S, t, getLang } from "./i18n.js";
import "./i18n-communicate.js"; // must load before ui.js paints the text
import "./ui.js";

const $ = id => document.getElementById(id);
const ICONS = { pain: "😣", water: "💧", medicine: "💊", toilet: "🚻", dizzy: "😵‍💫", vomit: "🤮", breath: "😮‍💨", cold: "🥶", fever: "🤒", help: "🆘" };
// Items are saved as {type, key, time}, so they re-translate when the language changes.
let list = [];
try { list = JSON.parse(sessionStorage.getItem("message")) || []; } catch (e) {}
let pending = null;

export const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const question = (i, l = getLang()) => i.qid ? (S[l].qs[i.qid] || esc(i.qtext)) : "";
const label = (i, l = getLang()) =>
  i.type === "choice" ? S[l].choices[i.key] : i.type === "item" ? S[l].items[i.key] : i.type === "part" ? `${S[l].at}: ${S[l].parts[i.key]}` : i.type === "answer" ? S[l][i.key] : `${S[l].lvl}: ${i.key}/5`;
const icon = i => i.type === "choice" ? "💬" : i.type === "item" ? ICONS[i.key] : i.type === "part" ? "📍" : i.type === "answer" ? (i.key === "yes" ? "👍" : "👎") : "📊";

// Nothing is added here: it only asks. Also usable by gestures (Stage 4B).
export function ask(type, key, extra = {}) {
  pending = { type, key, ...extra };
  $("preview").innerHTML = `<span>${icon(pending)}</span><small>${question(pending)}</small><strong>${label(pending)}</strong>`;
  $("confirm").showModal();
}
$("yes").onclick = () => {
  // A new answer replaces the old one for the same question; patient taps are not repeated.
  list = list.filter(i => pending.qid ? i.qid !== pending.qid
    : i.qid || !(i.type === pending.type && (i.type === "level" || i.type === "answer" || i.key === pending.key)));
  list.push({ ...pending, time: Date.now() });
  $("confirm").close(); save();
  document.dispatchEvent(new Event("added"));
};
$("no").onclick = () => $("confirm").close();

function save() {
  try { sessionStorage.setItem("message", JSON.stringify(list)); } catch (e) {}
  render();
}
const clock = ms => new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function render() {
  $("board").innerHTML = Object.keys(ICONS).map(k =>
    `<button class="tile" data-item="${k}"><span aria-hidden="true">${ICONS[k]}</span>${t("items")[k]}</button>`).join("");
  $("levels").innerHTML = [1, 2, 3, 4, 5].map(n =>
    `<button class="lv lv${n}" data-level="${n}" aria-label="${t("lvl")} ${n}"><span aria-hidden="true">${["🙂", "😐", "🙁", "😣", "😫"][n - 1]}</span>${n}</button>`).join("");
  $("message").innerHTML = list.length ? "<ul>" + list.map((i, n) =>
    `<li><span>${icon(i)}</span><div><small>${question(i)}</small>${label(i)}<small>${clock(i.time)}</small></div><button class="chip" data-del="${n}" aria-label="${t("remove")}: ${label(i)}">✕</button></li>`).join("") + "</ul>"
    : `<p class="empty">${t("empty")}</p>`;
  $("show").disabled = $("clear").disabled = !list.length;
  document.querySelectorAll("#body g").forEach(g => {
    g.setAttribute("role", "button"); g.setAttribute("tabindex", "0");
    g.setAttribute("aria-label", t("parts")[g.dataset.part]);
    g.innerHTML = g.innerHTML.replace(/<title>.*<\/title>/, "") + `<title>${t("parts")[g.dataset.part]}</title>`;
    g.classList.toggle("on", list.some(i => i.type === "part" && i.key === g.dataset.part));
  });
}

document.addEventListener("click", e => {
  const el = e.target.closest("[data-item],[data-level],[data-part],[data-del]");
  if (!el) return;
  const d = el.dataset;
  if (d.item) ask("item", d.item);
  else if (d.level) ask("level", d.level);
  else if (d.part) ask("part", d.part);
  else { list.splice(+d.del, 1); save(); }
});
$("body").addEventListener("keydown", e => {
  const g = e.target.closest("[data-part]");
  if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); ask("part", g.dataset.part); }
});
$("clear").onclick = () => { list = []; save(); };
// The doctor view shows both languages, whichever one the patient uses.
$("show").onclick = () => {
  $("fullBody").innerHTML = list.map(i =>
    `<div class="line"><span>${icon(i)}</span><div><small lang="en" dir="ltr">${question(i, "en")}</small><b lang="en" dir="ltr">${label(i, "en")}</b><small lang="ur" dir="rtl">${question(i, "ur")}</small><b lang="ur" dir="rtl">${label(i, "ur")}</b><small>${clock(i.time)}</small></div></div>`).join("");
  $("full").showModal();
};
$("fullClose").onclick = () => $("full").close();
document.addEventListener("langchange", render);
render();
