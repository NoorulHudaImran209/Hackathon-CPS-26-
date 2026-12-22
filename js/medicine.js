// Medicine check: warns about shared active ingredients and same-family NSAIDs.
// Informational only: never suggests doses and never claims a combination is safe.
import { S, t, getLang, setLang } from "./i18n.js";
import "./ui.js";

Object.assign(S.en, {
  mdPageTitle: "Medicine check | Sehat Saathi",
  mdTitle: "Medicine check",
  mdLead: "Select or search the medicines you are taking (two or more).",
  mdInfo: "Informational only. This app never suggests doses. Always verify active ingredients against the real pack.",
  mdAdd: "Add",
  ph: "Medicine name",
  mdQuick: "Common medicines (tap to select):",
  mdPicked: "Selected medicines:",
  mdRemove: "Remove",
  mdLoadErr: "Could not load the medicine list. Please reload the page when you are online so it can be saved offline.",
  mdSuggest: "Matches this ingredient — tap a brand to add it:",
  same: "These contain the same active ingredient. Ask a doctor or pharmacist before taking both.",
  family: "These are the same family of painkiller (NSAID). Ask a doctor or pharmacist before taking both.",
  none: "No shared ingredient found among the listed medicines checked. This does not mean they are safe together. Ask a pharmacist.",
  nonePartial: "No shared ingredient found among the listed medicines checked. Medicines marked 'Not in our list' were NOT checked. Ask a pharmacist.",
  unknown: "Not in our list. Ask a pharmacist.",
  mdReal: "Is the medicine genuine?",
  mdRealHow: "This app cannot check authenticity itself. Open DRAP's official Mehfooz Dawa app and scan the barcode on the medicine pack.",
  mdSite: "Open DRAP's Mehfooz Dawa portal",
  mdPlay: "Get Mehfooz Dawa (Google Play)"
});

Object.assign(S.ur, {
  mdPageTitle: "دوا کی جانچ | صحت ساتھی",
  mdTitle: "دوا کی جانچ",
  mdLead: "جو دوائیں آپ لے رہے ہیں انہیں منتخب کریں یا تلاش کریں (دو یا زیادہ)۔",
  mdInfo: "صرف معلومات کے لیے۔ یہ ایپ کبھی خوراک نہیں بتاتی۔ اصلی ڈبے پر اجزاء ضرور چیک کریں۔",
  mdAdd: "شامل کریں",
  ph: "دوا کا نام",
  mdQuick: "عام دوائیں (منتخب کرنے کے لیے دبائیں):",
  mdPicked: "منتخب کردہ دوائیں:",
  mdRemove: "ہٹائیں",
  mdLoadErr: "دواؤں کی فہرست لوڈ نہیں ہو سکی۔ براہِ کرم انٹرنیٹ ہونے پر صفحہ دوبارہ لوڈ کریں تاکہ یہ آف لائن محفوظ ہو جائے۔",
  mdSuggest: "اس جز سے ملتی جلتی دوائیں — شامل کرنے کے لیے برانڈ دبائیں:",
  same: "ان میں ایک ہی جز ہے۔ دونوں لینے سے پہلے ڈاکٹر یا فارماسسٹ سے پوچھیں۔",
  family: "یہ ایک ہی قسم کی درد کی دوائیں (NSAID) ہیں۔ دونوں لینے سے پہلے ڈاکٹر یا فارماسسٹ سے پوچھیں۔",
  none: "ہماری فہرست میں شامل دواؤں میں کوئی مشترک جز نہیں ملا۔ اس کا مطلب یہ نہیں کہ یہ ساتھ لینا محفوظ ہے۔ فارماسسٹ سے پوچھیں۔",
  nonePartial: "فہرست میں شامل دواؤں میں مشترک جز نہیں ملا۔ جن پر 'ہماری فہرست میں نہیں' لکھا ہے ان کی جانچ نہیں ہوئی۔ فارماسسٹ سے پوچھیں۔",
  unknown: "ہماری فہرست میں نہیں۔ فارماسسٹ سے پوچھیں۔",
  mdReal: "کیا دوا اصلی ہے؟",
  mdRealHow: "یہ ایپ اصلی یا نقلی دوا نہیں جانچ سکتی۔ ڈریپ کی سرکاری محفوظ دوا ایپ کھولیں اور ڈبے کا بارکوڈ اسکین کریں۔",
  mdSite: "ڈریپ محفوظ دوا پورٹل کھولیں",
  mdPlay: "محفوظ دوا ایپ (گوگل پلے)"
});

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ltr = s => `<bdi dir="ltr">${esc(s)}</bdi>`;

let meds = [];
let picked = [];
let loadFailed = false;

const find = name => meds.find(m => m.brand.toLowerCase() === name.toLowerCase());
const hasPicked = name => picked.some(p => p.toLowerCase() === name.toLowerCase());
const isNsaid = med => /\bnsaid\b/i.test(med.cls);

const noteBox = (cls, head, text) =>
  `<div class="note ${cls}"><strong>${head}</strong><p>${text}</p></div>`;

function addName(raw) {
  const clean = raw.trim();
  if (!clean) return;
  const match = find(clean);
  const name = match ? match.brand : clean;
  if (!hasPicked(name)) picked.push(name);
  $("name").value = "";
  paint();
}

function toggleBrand(brand) {
  const idx = picked.findIndex(p => p.toLowerCase() === brand.toLowerCase());
  if (idx >= 0) picked.splice(idx, 1);
  else picked.push(brand);
  paint();
}

function renderSuggestions() {
  const q = $("name").value.trim().toLowerCase();
  if (!q || !meds.length || find(q)) {
    $("suggestions").innerHTML = "";
    return;
  }
  const matches = meds.filter(m =>
    m.brand.toLowerCase().includes(q) ||
    m.ing.some(ing => ing.toLowerCase().includes(q))
  );
  if (!matches.length) {
    $("suggestions").innerHTML = "";
    return;
  }
  const chips = matches
    .map(m => `<button type="button" class="chip" data-brand="${esc(m.brand)}">${ltr(m.brand)} (${ltr(m.ing.join(" + "))})</button>`)
    .join("");
  $("suggestions").innerHTML = `<p class="med-list-label">${esc(t("mdSuggest"))}</p><div class="row">${chips}</div>`;
}

function paint() {
  document.title = t("mdPageTitle");
  $("name").placeholder = t("ph");
  $("name").setAttribute("aria-label", t("ph"));
  $("load-err").textContent = loadFailed ? t("mdLoadErr") : "";

  // Canonicalize names if user typed something before medicines.json finished loading
  if (meds.length) {
    picked = picked.map(n => find(n)?.brand || n);
  }

  $("quick").innerHTML = meds.map(m => {
    const active = hasPicked(m.brand);
    return `<button type="button" class="chip${active ? " selected" : ""}" data-brand="${esc(m.brand)}" aria-pressed="${active}">` +
      `${active ? "✓ " : ""}${ltr(m.brand)}</button>`;
  }).join("");

  $("picked-label").hidden = picked.length === 0;
  $("picked").innerHTML = picked.map((n, i) => {
    const med = find(n);
    const meta = med ? `<span class="picked-meta">${ltr(med.ing.join(" + "))} · ${ltr(med.cls)}</span>` : "";
    return `<button type="button" class="chip chip-picked" data-i2="${i}" aria-label="${esc(t("mdRemove"))}: ${esc(n)}">` +
      `<span class="picked-top">${ltr(n)} <span aria-hidden="true">✕</span></span>${meta}</button>`;
  }).join("");

  const unknownNames = picked.filter(n => !find(n));
  const known = picked.map(find).filter(Boolean);

  // Unknown medicines are never treated as safe
  let out = unknownNames.map(n => noteBox("bad", ltr(n), esc(t("unknown")))).join("");
  let hit = false;

  for (let i = 0; i < known.length; i++) {
    for (let j = i + 1; j < known.length; j++) {
      const a = known[i];
      const b = known[j];
      const bIngLower = b.ing.map(x => x.toLowerCase());
      const shared = a.ing.filter(x => bIngLower.includes(x.toLowerCase()));
      const bothNsaid = isNsaid(a) && isNsaid(b);

      if (shared.length || bothNsaid) {
        hit = true;
        const heading = `⚠️ ${ltr(a.brand)} + ${ltr(b.brand)}` +
          (shared.length ? `: ${ltr(shared.join(", "))}` : "");
        out += noteBox("bad", heading, esc(t(shared.length ? "same" : "family")));
      }
    }
  }

  // Only show "no shared ingredient" when at least two KNOWN medicines were compared
  if (known.length >= 2 && !hit) {
    out += noteBox("", "ℹ️", esc(t(unknownNames.length ? "nonePartial" : "none")));
  }

  $("result").innerHTML = out;
  renderSuggestions();
}

$("add").addEventListener("click", () => addName($("name").value));
$("name").addEventListener("keydown", e => {
  if (e.key === "Enter") {
    e.preventDefault();
    addName($("name").value);
  }
});
$("name").addEventListener("input", renderSuggestions);

$("quick").addEventListener("click", e => {
  const b = e.target.closest("[data-brand]");
  if (b) toggleBrand(b.dataset.brand);
});

$("suggestions").addEventListener("click", e => {
  const b = e.target.closest("[data-brand]");
  if (b) addName(b.dataset.brand);
});

$("picked").addEventListener("click", e => {
  const b = e.target.closest("[data-i2]");
  if (b) {
    picked.splice(Number(b.dataset.i2), 1);
    paint();
  }
});

document.addEventListener("langchange", paint);
setLang(getLang());
paint();

fetch("data/medicines.json")
  .then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  })
  .then(list => {
    if (!Array.isArray(list)) throw new Error("Invalid medicines.json format");
    meds = list;
    $("brands").innerHTML = list
      .map(m => `<option value="${esc(m.brand)}">${esc(m.ing.join(" + "))} — ${esc(m.cls)}</option>`)
      .join("");
    paint();
  })
  .catch(err => {
    console.error("Failed to load medicines.json:", err);
    loadFailed = true;
    paint();
  });
