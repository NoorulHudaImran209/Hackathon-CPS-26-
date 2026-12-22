// Medical records: photos + notes stored in IndexedDB on this device only. Nothing is uploaded.
import { S, t, getLang, setLang } from "./i18n.js";
import "./ui.js";
import { dbAll, dbPut, dbDel } from "./db.js";

const TYPES = { ultrasound: ["Ultrasound", "الٹراساؤنڈ"], xray: ["X-ray", "ایکسرے"], lab: ["Lab report", "لیب رپورٹ"], prescription: ["Prescription", "نسخہ"], other: ["Other", "دیگر"] };
Object.assign(S.en, { rcTitle: "Medical records", rcLead: "Photograph reports and prescriptions. They stay on this device, shown oldest to newest.", tTimeline: "Timeline", tAdd: "Add record", tDoctor: "Doctor view", photo: "📷 Take photo", file: "🖼️ Choose file", type: "Type", title: "Title", date: "Date", notes: "Notes", ocr: "Read text from photo", ocrHint: "Works on printed text. Handwriting is usually not read well. The app never interprets X-rays or scans.", text: "Text (you can edit)", save: "Save record", print: "Print", copy: "Copy as text", exp: "Export all", imp: "Import", warn: "Clearing your browser data deletes these records. Export a backup now and then.", all: "All types", search: "Search records", empty: "No records yet. Add your first one.", del: "Delete", close: "Close", sure: "Delete this record?", saved: "Saved.", needImg: "Add a photo or a title first.", reading: "Reading text…", done: "Text added. Please check it.", err: "Could not read the text.", used: "Storage used", copied: "Copied.", upd: "Save changes", badFile: "That file is not a Sehat Saathi backup." });
Object.assign(S.ur, { rcTitle: "طبی ریکارڈ", rcLead: "رپورٹس اور نسخوں کی تصویر لیں۔ یہ اسی ڈیوائس پر رہتی ہیں، پرانی سے نئی ترتیب میں۔", tTimeline: "ٹائم لائن", tAdd: "ریکارڈ شامل کریں", tDoctor: "ڈاکٹر کا منظر", photo: "📷 تصویر لیں", file: "🖼️ فائل چنیں", type: "قسم", title: "عنوان", date: "تاریخ", notes: "نوٹس", ocr: "تصویر سے متن پڑھیں", ocrHint: "چھپی ہوئی تحریر پر چلتا ہے۔ ہاتھ کی لکھائی عموماً ٹھیک نہیں پڑھی جاتی۔ ایپ ایکسرے یا اسکین کی تشریح کبھی نہیں کرتی۔", text: "متن (آپ درست کر سکتے ہیں)", save: "ریکارڈ محفوظ کریں", print: "پرنٹ", copy: "متن کاپی کریں", exp: "سب ایکسپورٹ کریں", imp: "امپورٹ", warn: "براؤزر کا ڈیٹا صاف کرنے سے یہ ریکارڈ مٹ جاتے ہیں۔ وقتاً فوقتاً بیک اپ ایکسپورٹ کریں۔", all: "تمام اقسام", search: "ریکارڈ تلاش کریں", empty: "ابھی کوئی ریکارڈ نہیں۔ پہلا شامل کریں۔", del: "حذف کریں", close: "بند کریں", sure: "یہ ریکارڈ حذف کریں؟", saved: "محفوظ ہو گیا۔", needImg: "پہلے تصویر یا عنوان شامل کریں۔", reading: "متن پڑھا جا رہا ہے…", done: "متن شامل ہو گیا۔ براہ کرم جانچ لیں۔", err: "متن نہیں پڑھا جا سکا۔", used: "استعمال شدہ جگہ", copied: "کاپی ہو گیا۔", upd: "تبدیلیاں محفوظ کریں", badFile: "یہ فائل صحت ساتھی کا بیک اپ نہیں ہے۔" });

const $ = id => document.getElementById(id), esc = s => (s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const L = () => (getLang() === "ur" ? 1 : 0), tn = k => TYPES[k][L()];
let recs = [], img = null;

// Local date (toISOString is UTC and gives yesterday just after midnight in Pakistan).
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const sorted = () => [...recs].sort((a, b) => (a.date + a.id).toString().localeCompare((b.date + b.id).toString(), undefined, { numeric: true }));
const msg = (k, bad) => { $("msg").textContent = t(k); $("msg").style.color = bad ? "var(--neon2)" : "var(--accent)"; };

// Shrink photos to about 1600 px so many records fit on the device.
function shrink(file) {
  return new Promise((res, rej) => {
    const im = new Image(), u = URL.createObjectURL(file);
    im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u); c.toBlob(b => (b ? res(b) : rej()), "image/jpeg", 0.85); };
    im.onerror = rej; im.src = u;
  });
}
async function pickImage(e) {
  const f = e.target.files[0]; if (!f) return;
  img = await shrink(f); $("prev").src = URL.createObjectURL(img); $("prev").hidden = false;
}
// Text reading runs fully on this device with Tesseract.js (files are in /vendor).
const loadScript = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
async function readText(blob, target, btn) {
  btn.disabled = true; btn.textContent = t("reading");
  try {
    if (!window.Tesseract) await loadScript("vendor/tesseract/tesseract.min.js");
    const base = new URL("vendor/tesseract/", location.href).href;
    const w = await Tesseract.createWorker(["eng", "urd"], 1, { workerPath: base + "worker.min.js", corePath: base, langPath: base + "lang", gzip: true,
      logger: m => { if (m.status === "recognizing text") btn.textContent = t("reading") + " " + Math.round(m.progress * 100) + "%"; } });
    const r = await w.recognize(blob); await w.terminate();
    target.value = (target.value ? target.value + "\n" : "") + r.data.text.trim();
    msg("done");
  } catch (e) { msg("err", true); }
  btn.disabled = false; btn.textContent = t("ocr");
}

async function load() { recs = await dbAll("records"); paint(); usage(); }
async function usage() {
  const e = navigator.storage && (await navigator.storage.estimate());
  $("usage").textContent = e ? `${t("used")}: ${(e.usage / 1048576).toFixed(1)} MB` : "";
}
function paintFilters() {
  const cur = $("fType").value, chosen = $("type").value;
  $("fType").innerHTML = `<option value="">${t("all")}</option>` + Object.keys(TYPES).map(k => `<option value="${k}">${tn(k)}</option>`).join("");
  $("fType").value = cur; $("type").innerHTML = Object.keys(TYPES).map(k => `<option value="${k}">${tn(k)}</option>`).join("");
  if (chosen) $("type").value = chosen;
  $("fSearch").placeholder = t("search");
}
function paintList() {
  const q = $("fSearch").value.toLowerCase(), ty = $("fType").value;
  const rows = sorted().filter(r => (!ty || r.type === ty) && (!q || (r.title + r.notes + r.text).toLowerCase().includes(q)));
  $("list").innerHTML = rows.length ? "" : `<p class="lede">${t("empty")}</p>`;
  rows.forEach(r => {
    const b = document.createElement("button"); b.className = "card rec";
    b.innerHTML = `${r.img ? `<img alt="" src="${URL.createObjectURL(r.img)}">` : ""}<div><span class="tag">${tn(r.type)}</span><small>${esc(r.date)}</small><h3>${esc(r.title)}</h3></div>`;
    b.onclick = () => detail(r); $("list").append(b);
  });
}
function paintDoctor() {
  $("dview").innerHTML = sorted().map(r => `<div class="drec"><strong>${esc(r.date)} · ${tn(r.type)} · ${esc(r.title)}</strong>${r.notes ? `<p>${esc(r.notes)}</p>` : ""}${r.text ? `<pre>${esc(r.text)}</pre>` : ""}</div>`).join("") || `<p class="lede">${t("empty")}</p>`;
}
const paint = () => { paintFilters(); paintList(); paintDoctor(); };

function detail(r) {
  $("dbody").innerHTML = `${r.img ? `<img alt="" src="${URL.createObjectURL(r.img)}">` : ""}
  <div class="form"><label>${t("title")}<input id="eT" value="${esc(r.title)}"></label><label>${t("date")}<input id="eD" type="date" value="${esc(r.date)}"></label>
  <label>${t("notes")}<textarea id="eN" rows="2">${esc(r.notes)}</textarea></label><label>${t("text")}<textarea id="eX" rows="6">${esc(r.text)}</textarea></label>
  <div class="bar"><button class="chip main" id="eS">${t("upd")}</button><button class="chip" id="eDel">${t("del")}</button><button class="chip" id="eC">${t("close")}</button></div></div>`;
  $("dlg").showModal();
  $("eC").onclick = () => $("dlg").close();
  $("eS").onclick = async () => { Object.assign(r, { title: $("eT").value, date: $("eD").value || r.date, notes: $("eN").value, text: $("eX").value }); await dbPut("records", r); $("dlg").close(); load(); };
  $("eDel").onclick = async () => { if (confirm(t("sure"))) { await dbDel("records", r.id); $("dlg").close(); load(); } };
}
async function save() {
  if (!img && !$("title").value.trim()) return msg("needImg", true);
  await dbPut("records", { type: $("type").value, title: $("title").value.trim() || tn($("type").value), date: $("date").value || today(), notes: $("notes").value, text: $("text").value, img, created: Date.now() });
  img = null; ["title", "notes", "text"].forEach(i => ($(i).value = "")); $("prev").hidden = true; $("date").value = today();
  msg("saved"); await load(); show("timeline");
}
const blobToUrl = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
async function exportAll() {
  const out = await Promise.all(recs.map(async r => ({ ...r, id: undefined, img: r.img ? await blobToUrl(r.img) : null })));
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: "application/json" })); a.download = "sehat-records.json"; a.click();
}
async function importAll(e) {
  const f = e.target.files[0]; if (!f) return;
  try {
    const list = JSON.parse(await f.text());
    if (!Array.isArray(list)) throw new Error("not a backup");
    for (const r of list) {
      // Copy only known fields, so a damaged or edited file cannot break the page.
      const img = typeof r.img === "string" && r.img.startsWith("data:image/") ? await (await fetch(r.img)).blob() : null;
      await dbPut("records", { type: TYPES[r.type] ? r.type : "other", title: String(r.title || ""), date: String(r.date || today()), notes: String(r.notes || ""), text: String(r.text || ""), img, created: Number(r.created) || Date.now() });
    }
  } catch (err) { alert(t("badFile")); }
  e.target.value = ""; load();
}
function show(id) {
  document.querySelectorAll(".view").forEach(v => (v.hidden = v.id !== id));
  document.querySelectorAll(".tabs .chip").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === id));
  if (id === "doctor") paintDoctor();
}
document.querySelectorAll(".tabs .chip").forEach(b => (b.onclick = () => show(b.dataset.tab)));
$("cam").onchange = $("pic").onchange = pickImage;
$("ocr").onclick = () => (img ? readText(img, $("text"), $("ocr")) : msg("needImg", true));
$("save").onclick = save; $("exp").onclick = exportAll; $("imp").onchange = importAll;
$("fType").onchange = $("fSearch").oninput = paintList;
$("print").onclick = () => window.print();
$("copy").onclick = () => navigator.clipboard.writeText(sorted().map(r => `${r.date} | ${tn(r.type)} | ${r.title}\n${r.notes || ""}\n${r.text || ""}`).join("\n\n")).then(() => msg("copied"));
document.addEventListener("langchange", paint);
$("date").value = today(); setLang(getLang()); show("timeline"); load();
