// Shared header, theme switch, SOS buttons, footer and service worker. Every page imports this.
import { t, setLang, getLang } from "./i18n.js";
const I = {
  logo: '<svg viewBox="0 0 48 48"><path d="M24 42S6 31 6 18a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 13-18 24-18 24z" fill="#ff2d75"/><path d="M8 24h9l3-6 5 12 3-6h12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 17v3a2 2 0 0 1-2.2 2A19 19 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.800.7A2 2 0 0 1 22 17z"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4.5a3.500 3.500 0 0 1 0 7M22 21c0-3-1.500-4.800-4-5.600"/></svg>'
};
export const icons = I;
const applyTheme = th => { document.documentElement.dataset.theme = th; try { localStorage.setItem("theme", th); } catch (e) {} };
const saved = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light");
document.documentElement.dataset.theme = saved; // stored only when the user flips the switch

document.body.insertAdjacentHTML("afterbegin", `<div class="bg-glow"></div>
<header class="top"><a class="logo" href="index.html">${I.logo}<span data-i="name"></span></a>
<div class="tools"><button class="switch" id="theme" role="switch"><span class="sun">${I.sun}</span><span class="moon">${I.moon}</span><span class="knob"></span></button><button class="chip" id="lang"></button></div></header>`);
document.body.insertAdjacentHTML("beforeend", `<footer data-i="note"></footer>
<div class="sos"><button class="fam" id="famBtn">${I.users}<span class="txt" data-i="fam"></span></button>
<a class="call" href="tel:1122">${I.phone}<span data-i="call"></span></a></div>
<dialog id="famDlg"><h3 data-i="famT"></h3><p data-i="famH"></p><div id="famList"></div>
<p class="numbers" data-i="others"></p><div style="display:flex;gap:8px"><button class="chip" id="famSave" data-i="uiSave"></button><button class="chip" id="famClose" data-i="uiClose"></button></div></dialog>`);

const themeBtn = document.getElementById("theme");
const paintTheme = () => { const dark = document.documentElement.dataset.theme === "dark"; themeBtn.setAttribute("aria-checked", dark); themeBtn.setAttribute("aria-label", t("dark")); };
themeBtn.onclick = () => { applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); paintTheme(); };
document.getElementById("lang").onclick = () => setLang(getLang() === "en" ? "ur" : "en");

// Family numbers: stored only on this device.
const dlg = document.getElementById("famDlg");
const nums = () => { try { return JSON.parse(localStorage.getItem("family")) || ["", "", ""]; } catch (e) { return ["", "", ""]; } };
function paintFam() {
  document.getElementById("famList").innerHTML = nums().map((n, i) =>
    `<input type="tel" inputmode="tel" aria-label="${t("num")} ${i + 1}" placeholder="${t("num")}" value="${n}">` + (n ? `<a class="chip" href="tel:${n}" style="margin:-4px 0 12px">${I.phone}${n}</a>` : "")).join("");
}
document.getElementById("famBtn").onclick = () => { paintFam(); dlg.showModal(); };
document.getElementById("famClose").onclick = () => dlg.close();
document.getElementById("famSave").onclick = () => {
  const v = [...document.querySelectorAll("#famList input")].map(i => i.value.trim().replace(/[^\d+]/g, ""));
  try { localStorage.setItem("family", JSON.stringify(v)); } catch (e) {} paintFam();
};
document.addEventListener("langchange", () => { document.getElementById("lang").textContent = t("lang"); paintTheme(); });
setLang(getLang()); paintTheme();
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  // Ask the worker to finish saving the camera and text-reading files for offline use.
  navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage("save-heavy"));
}
