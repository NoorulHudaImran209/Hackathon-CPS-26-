// Medical card: encodes plain text in a local QR code so any phone can scan it offline.
// The user chooses which fields to include. Data stays in localStorage on this device.
import { S, t, setLang, getLang } from "./i18n.js";
import "./ui.js";

Object.assign(S.en, {
  cdPageTitle: "Medical card | Sehat Saathi",
  cdTitle: "Medical card",
  cdWarn: "Anyone who scans this QR code can read it. Use the checkboxes to choose only what you want to share.",
  cdInclude: "Include in QR",
  cdMake: "Make my QR",
  cdPrint: "Print card",
  cdClear: "Clear saved card",
  cdEmpty: "Fill in at least one box to make your card.",
  cdNoneChecked: "Tick 'Include in QR' for at least one filled box.",
  cdLong: "Too much text for a QR code. Please shorten it.",
  cdLibErr: "The QR code library could not load. Please reload the page when online.",
  cdDense: "This QR code has a lot of text. Keeping it shorter makes it easier to scan when printed.",
  cdCardTitle: "Sehat Saathi — Medical Card",
  cdCardNote: "Emergency information entered by the patient. Anyone who scans this code can read it.",
  cdQrTitle: "Medical card QR code",
  cdCleared: "Saved card cleared from this device.",
  fName: "Name (optional)",
  fBlood: "Blood group",
  fAllergy: "Allergies",
  fCond: "Long-term conditions (optional)",
  fContact: "Emergency contacts"
});

Object.assign(S.ur, {
  cdPageTitle: "میڈیکل کارڈ | صحت ساتھی",
  cdTitle: "میڈیکل کارڈ",
  cdWarn: "جو بھی یہ QR کوڈ اسکین کرے گا وہ اسے پڑھ سکتا ہے۔ صرف وہی خانے منتخب کریں جو آپ بتانا چاہتے ہیں۔",
  cdInclude: "QR میں شامل کریں",
  cdMake: "میرا QR بنائیں",
  cdPrint: "کارڈ پرنٹ کریں",
  cdClear: "محفوظ کارڈ صاف کریں",
  cdEmpty: "کارڈ بنانے کے لیے کم از کم ایک خانہ بھریں۔",
  cdNoneChecked: "کم از کم ایک بھرے ہوئے خانے پر 'QR میں شامل کریں' کا نشان لگائیں۔",
  cdLong: "QR کوڈ کے لیے تحریر بہت لمبی ہے۔ براہِ کرم مختصر کریں۔",
  cdLibErr: "QR لائبریری لوڈ نہیں ہو سکی۔ انٹرنیٹ ہونے پر صفحہ دوبارہ لوڈ کریں۔",
  cdDense: "اس QR کوڈ میں کافی زیادہ تحریر ہے۔ مختصر تحریر پرنٹ ہونے پر آسانی سے اسکین ہوتی ہے۔",
  cdCardTitle: "صحت ساتھی — میڈیکل کارڈ",
  cdCardNote: "مریض کی درج کردہ ہنگامی معلومات۔ جو بھی یہ کوڈ اسکین کرے گا وہ اسے پڑھ سکتا ہے۔",
  cdQrTitle: "میڈیکل کارڈ QR کوڈ",
  cdCleared: "محفوظ کارڈ اس ڈیوائس سے ہٹا دیا گیا ہے۔",
  fName: "نام (اختیاری)",
  fBlood: "خون کا گروپ",
  fAllergy: "الرجی",
  fCond: "پرانی بیماریاں (اختیاری)",
  fContact: "ہنگامی رابطے"
});

const STORAGE_KEY = "card";
const DENSE_BYTES_LIMIT = 400;
const $ = id => document.getElementById(id);

// [fieldId, plain-text label inside QR payload, input type]
const FIELDS = [
  ["fName", "Name", "textarea"],
  ["fBlood", "Blood group", "blood"],
  ["fAllergy", "Allergies", "textarea"],
  ["fCond", "Conditions", "textarea"],
  ["fContact", "Emergency contacts", "textarea"]
];

let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
} catch (e) {
  saved = {};
}
const savedInclude = saved.include || {};

let lastErrKey = "";
let lastStatusKey = "";
let lastDense = false;
let lastQrObj = null;

function buildForm() {
  $("fields").innerHTML = FIELDS.map(([k, , kind]) => {
    const inputHtml = kind === "blood"
      ? `<input id="${k}" type="text" list="blood-groups" maxlength="40" autocomplete="off" dir="auto">`
      : `<textarea id="${k}" rows="${k === "fContact" ? 3 : 1}" maxlength="200" dir="auto"></textarea>`;
    return `<div class="field-group">` +
      `<div class="field-head">` +
      `<label for="${k}" data-i="${k}"></label>` +
      `<label class="include-toggle"><input type="checkbox" id="inc-${k}" checked><span data-i="cdInclude"></span></label>` +
      `</div>` +
      inputHtml +
      `</div>`;
  }).join("");

  FIELDS.forEach(([k]) => {
    $(k).value = typeof saved[k] === "string" ? saved[k] : "";
    $(`inc-${k}`).checked = savedInclude[k] !== false;
  });
}

function readState() {
  const data = {};
  const include = {};
  FIELDS.forEach(([k]) => {
    data[k] = $(k).value.trim();
    include[k] = $(`inc-${k}`).checked;
  });
  return { ...data, include };
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Could not save medical card to localStorage:", e);
  }
}

function renderQrSvg() {
  if (!lastQrObj) return;
  $("qr").innerHTML = lastQrObj.createSvgTag({
    cellSize: 5,
    margin: 20, // 4-module quiet zone for reliable scanning
    scalable: true,
    title: t("cdQrTitle"),
    alt: t("cdQrTitle")
  });
}

function syncLang() {
  document.title = t("cdPageTitle");
  $("err").textContent = lastErrKey ? t(lastErrKey) : "";
  $("status").hidden = !lastStatusKey;
  $("status").textContent = lastStatusKey ? t(lastStatusKey) : "";
  $("density-warn").hidden = !lastDense;
  $("density-warn").textContent = lastDense ? t("cdDense") : "";
  renderQrSvg();
}

function makeCard() {
  const state = readState();
  const anyFilled = FIELDS.some(([k]) => state[k]);
  const lines = FIELDS
    .filter(([k]) => state.include[k] && state[k])
    .map(([k, label]) => `${label}: ${state[k]}`);

  lastErrKey = "";
  lastStatusKey = "";
  lastDense = false;
  lastQrObj = null;
  $("out").hidden = true;
  $("print").hidden = true;
  $("qr").innerHTML = "";

  if (!anyFilled) {
    lastErrKey = "cdEmpty";
    syncLang();
    return;
  }

  saveState(state);

  if (!lines.length) {
    lastErrKey = "cdNoneChecked";
    syncLang();
    return;
  }

  // Guard against missing/failed vendor/qrcode.js so users get the right error message
  if (typeof qrcode !== "function") {
    lastErrKey = "cdLibErr";
    syncLang();
    return;
  }

  // Keep payload plain text with consistent labels so any phone camera can read it offline
  const text = "MEDICAL CARD\n" + lines.join("\n");

  try {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"]; // required for Urdu
    const byteLen = qrcode.stringToBytes(text).length;
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();

    lastQrObj = qr;
    lastDense = byteLen > DENSE_BYTES_LIMIT;
    $("text").textContent = text;
    $("out").hidden = false;
    $("print").hidden = false;
    syncLang();
  } catch (err) {
    console.error("QR generation failed:", err);
    lastErrKey = "cdLong";
    syncLang();
  }
}

function clearCard() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
  FIELDS.forEach(([k]) => {
    $(k).value = "";
    $(`inc-${k}`).checked = true;
  });
  lastQrObj = null;
  lastDense = false;
  lastErrKey = "";
  lastStatusKey = "cdCleared";
  $("out").hidden = true;
  $("print").hidden = true;
  $("qr").innerHTML = "";
  $("text").textContent = "";
  syncLang();
}

buildForm();
document.addEventListener("langchange", syncLang);
setLang(getLang());
syncLang();

$("make").addEventListener("click", makeCard);
$("print").addEventListener("click", () => window.print());
$("clear").addEventListener("click", clearCard);
