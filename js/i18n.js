// All visible text lives here. Add new strings for each page below.
export const S = {
  en: {
    name: "Sehat Saathi", tag: "Say it without speaking. Get help fast. Keep your records.",
    h1a: "A voice for", h1b: "those who can't speak",
    lead: "Show a gesture, get understood. Learn first aid offline. Keep every report in one timeline.",
    call: "Call 1122", fam: "Family", famT: "Call family", famH: "Save up to 3 numbers on this device. Nothing is uploaded.",
    uiSave: "Save", uiClose: "Close", num: "Phone number",
    note: "Calls need a mobile signal. Sehat Saathi supports communication and first aid. It does not diagnose and does not replace a doctor.",
    soon: "Coming next", ready: "Open", dark: "Dark mode", others: "Other numbers (please verify): Edhi 115", lang: "اردو",
    f: [["Sign Detection", "Gestures and signs become text and pictures. You confirm first."],
        ["Emergency guide", "Step-by-step first aid in text and voice, offline."],
        ["Medical records", "Photos of reports in one timeline, oldest to newest."],
        ["Doctor to patient", "Ready questions in large text and pictures."],
        ["Medicine check", "Warns when two medicines share an ingredient."],
        ["Physiotherapy", "Camera counts reps for gentle arm exercises."],
        ["Medical card", "A QR with blood group and allergies."]]
  },
  ur: {
    name: "صحت ساتھی", tag: "بولے بغیر بات کہیں۔ فوری مدد لیں۔ اپنا ریکارڈ ساتھ رکھیں۔",
    h1a: "ان کی آواز", h1b: "جو بول نہیں سکتے",
    lead: "اشارہ دکھائیں، بات سمجھی جائے۔ ابتدائی طبی امداد آف لائن سیکھیں۔ ہر رپورٹ ایک جگہ رکھیں۔",
    call: "1122 کال کریں", fam: "گھر والے", famT: "گھر والوں کو کال", famH: "اس ڈیوائس پر 3 نمبر تک محفوظ کریں۔ کچھ اپ لوڈ نہیں ہوتا۔",
    uiSave: "محفوظ کریں", uiClose: "بند کریں", num: "فون نمبر",
    note: "کال کے لیے موبائل سگنل ضروری ہے۔ صحت ساتھی بات چیت اور ابتدائی طبی امداد میں مدد دیتی ہے۔ یہ تشخیص نہیں کرتی اور ڈاکٹر کا متبادل نہیں۔",
    soon: "اگلا مرحلہ", ready: "کھولیں", dark: "ڈارک موڈ", others: "دیگر نمبر (تصدیق کر لیں): ایدھی 115", lang: "English",
    f: [["اشارہ سمجھو", "اشارے اور سائن متن اور تصاویر بنتے ہیں۔ پہلے آپ تصدیق کرتے ہیں۔"],
        ["ایمرجنسی گائیڈ", "قدم بہ قدم ابتدائی طبی امداد، تحریر اور آواز میں، آف لائن۔"],
        ["طبی ریکارڈ", "رپورٹس کی تصاویر ایک ٹائم لائن میں، پرانی سے نئی۔"],
        ["ڈاکٹر سے مریض", "تیار سوالات بڑے متن اور تصاویر میں۔"],
        ["دوا کی جانچ", "دو دواؤں میں ایک جیسا جز ہو تو خبردار کرتی ہے۔"],
        ["فزیوتھراپی", "کیمرہ بازو کی نرم ورزش کی گنتی کرتا ہے۔"],
        ["میڈیکل کارڈ", "خون کے گروپ اور الرجی کا QR۔"]]
  }
};
let lang = localStorage.getItem("lang") || "en";
export const getLang = () => lang;
export const t = k => S[lang][k];
export function setLang(l) {
  lang = l; try { localStorage.setItem("lang", l); } catch (e) {}
  document.documentElement.lang = l; document.documentElement.dir = l === "ur" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i]").forEach(e => { const v = S[l][e.dataset.i]; if (v !== undefined) e.textContent = v; });
  document.dispatchEvent(new Event("langchange"));
}
