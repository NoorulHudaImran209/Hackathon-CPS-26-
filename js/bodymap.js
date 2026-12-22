// Tappable body map (front and back). Arm and leg sides are the PATIENT's left and right.
import { AREAS } from "./pictos.js";
import { t, getLang } from "./i18n.js";
let back = false;
const limbs = (a, b, c, d) => // order: the limbs drawn on the viewer's left, then on the viewer's right
  [[a, "M62 84q-20 4-26 40l-12 70q-2 12 9 13t13-10l13-62 8-22z"], [b, "M138 84q20 4 26 40l12 70q2 12-9 13t-13-10l-13-62-8-22z"],
   [c, "M68 210l30 1-4 90-4 76q-1 9-11 9t-10-9l-2-76z"], [d, "M132 210l-30 1 4 90 4 76q1 9 11 9t10-9l2-76z"]];
const HEAD = "M100 8a28 30 0 1 1-.1 0z";
function zones() {
  return back
    ? [["head", HEAD], ["throat", "M87 66h26v14H87z"], ["back", "M62 82h76l-8 68 2 58H68l2-58z"], ...limbs("armL", "armR", "legL", "legR")]
    : [["head", HEAD], ["throat", "M87 66h26v14H87z"], ["chest", "M62 82h76l-7 66H69z"], ["stomach", "M69 150h62l1 58H68z"], ...limbs("armR", "armL", "legR", "legL")];
}
export function drawBody(el, onPick, chosen) {
  const i = getLang() === "ur" ? 1 : 0;
  const [left, right] = back ? [t("left"), t("right")] : [t("right"), t("left")];
  el.innerHTML = `<div class="mapwrap"><button class="chip" id="flip">${t(back ? "toFront" : "toBack")}</button>
  <svg class="bodysvg" viewBox="0 0 200 400" direction="ltr">
    ${zones().map(([k, d]) => `<path class="zone${chosen.includes(k) ? " on" : ""}" data-a="${k}" d="${d}" tabindex="0" role="button" aria-label="${AREAS[k][i]}"/>`).join("")}
    <text class="side" x="8" y="60">${left}</text><text class="side" x="192" y="60" text-anchor="end">${right}</text>
  </svg>
  <div class="areas">${zones().map(([k]) => `<button class="chip" data-a="${k}">${AREAS[k][i]}</button>`).join("")}</div></div>`;
  el.querySelector("#flip").onclick = () => { back = !back; drawBody(el, onPick, chosen); el.querySelector("#flip").focus(); };
  el.querySelectorAll("[data-a]").forEach(z => {
    z.onclick = () => onPick(z.dataset.a);
    if (z.tagName !== "BUTTON") z.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(z.dataset.a); } };
  });
}
