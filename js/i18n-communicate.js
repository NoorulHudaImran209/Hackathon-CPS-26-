// Extra strings for communicate.html, merged into the shared dictionary.
import { S } from "./i18n.js";
Object.assign(S.en, {
  cTitle: "Ishara Samjho", cLead: "Tap what you feel. Nothing reaches the doctor until you say Yes.",
  board: "What do you need?", where: "Where does it hurt?", backHint: "The separate shape is your back.",
  level: "How bad is the pain? (1 is mild, 5 is worst)", msg: "Message for the doctor",
  empty: "Nothing added yet. Tap a picture or the body.", show: "Show to doctor", clear: "Clear all",
  mean: "Did you mean:", yes: "Yes", no: "No", remove: "Remove", pain: "Pain", at: "Pain in", lvl: "Pain level",
  items: { pain: "Pain", water: "Water", medicine: "Medicine", toilet: "Toilet", dizzy: "Dizzy", vomit: "Vomiting", breath: "Breathless", cold: "Cold", fever: "Fever", help: "Help" },
  parts: { head: "Head", throat: "Throat", chest: "Chest", stomach: "Stomach", back: "Back", arm: "Arm", leg: "Leg" }
});
Object.assign(S.ur, {
  cTitle: "اشارہ سمجھو", cLead: "جو محسوس ہو رہا ہے اسے دبائیں۔ آپ کی ہاں کے بغیر ڈاکٹر کو کچھ نہیں دکھایا جائے گا۔",
  board: "آپ کو کیا چاہیے؟", where: "درد کہاں ہے؟", backHint: "الگ بنی ہوئی شکل آپ کی کمر ہے۔",
  level: "درد کتنا ہے؟ (1 ہلکا، 5 سب سے زیادہ)", msg: "ڈاکٹر کے لیے پیغام",
  empty: "ابھی کچھ شامل نہیں۔ تصویر یا جسم پر دبائیں۔", show: "ڈاکٹر کو دکھائیں", clear: "سب مٹائیں",
  mean: "کیا آپ کا مطلب ہے:", yes: "ہاں", no: "نہیں", remove: "ہٹائیں", pain: "درد", at: "درد کی جگہ", lvl: "درد کی شدت",
  items: { pain: "درد", water: "پانی", medicine: "دوا", toilet: "بیت الخلا", dizzy: "چکر", vomit: "قے", breath: "سانس میں مشکل", cold: "سردی", fever: "بخار", help: "مدد" },
  parts: { head: "سر", throat: "گلا", chest: "سینہ", stomach: "پیٹ", back: "کمر", arm: "بازو", leg: "ٹانگ" }
});
Object.assign(S.en, {
  camT: "Show with your hand", camWhy: "The camera reads your gesture on this device only. No video is saved or uploaded.",
  camOn: "Turn camera on", camOff: "Turn camera off", mAnswer: "Yes / No", mLevel: "Pain level", mPart: "Pain place",
  h_answer: "Thumbs up means Yes, thumbs down means No. Hold still.",
  h_level: "Show 1 to 5 fingers and hold still.",
  h_part: "Hold your hand on the painful place. Sit so your head and shoulders are visible. For your back, tap the body picture.",
  loading: "Starting the camera…", camDenied: "Camera is blocked. Allow it in browser settings, or use the pictures below.",
  camFail: "Gestures could not start. Use the pictures below."
});
Object.assign(S.ur, {
  camT: "ہاتھ سے بتائیں", camWhy: "کیمرہ آپ کا اشارہ صرف اسی ڈیوائس پر پڑھتا ہے۔ کوئی ویڈیو محفوظ یا اپ لوڈ نہیں ہوتی۔",
  camOn: "کیمرہ چلائیں", camOff: "کیمرہ بند کریں", mAnswer: "ہاں / نہیں", mLevel: "درد کی شدت", mPart: "درد کی جگہ",
  h_answer: "انگوٹھا اوپر یعنی ہاں، نیچے یعنی نہیں۔ ہاتھ ساکن رکھیں۔",
  h_level: "ایک سے پانچ انگلیاں دکھائیں اور ہاتھ ساکن رکھیں۔",
  h_part: "درد والی جگہ پر ہاتھ رکھیں۔ سر اور کندھے نظر آنے چاہئیں۔ کمر کے لیے جسم کی تصویر دبائیں۔",
  loading: "کیمرہ شروع ہو رہا ہے…", camDenied: "کیمرہ بند ہے۔ براؤزر کی ترتیبات میں اجازت دیں یا نیچے تصاویر استعمال کریں۔",
  camFail: "اشارے شروع نہیں ہو سکے۔ نیچے تصاویر استعمال کریں۔"
});
// TODO: a doctor or nurse and a fluent Urdu speaker must check these questions.
Object.assign(S.en, {
  tabP: "Patient to doctor", tabD: "Doctor to patient", dLead: "Tap a question to show it large to the patient.",
  customL: "Or type your own question", customB: "Show", speak: "🔊 Read aloud",
  qs: { where: "Where does it hurt?", bad: "How bad is the pain?", long: "How long has it hurt?", kind: "Is the pain sharp or dull?",
    dizzy: "Do you feel dizzy?", breathe: "Can you breathe easily?", vomit: "Have you vomited?", fever: "Do you have a fever?",
    allergy: "Do you have any allergies?", meds: "Are you taking any medicine?", before: "Has this happened before?", illness: "Do you have diabetes, blood pressure or heart disease?" },
  choices: { today: "Since today", days: "A few days", week: "A week or more", sharp: "Sharp", dull: "Dull", unsure: "Not sure" }
});
Object.assign(S.ur, {
  tabP: "مریض سے ڈاکٹر", tabD: "ڈاکٹر سے مریض", dLead: "سوال دبائیں تاکہ مریض کو بڑے حروف میں دکھایا جائے۔",
  customL: "یا اپنا سوال لکھیں", customB: "دکھائیں", speak: "🔊 سنائیں",
  qs: { where: "درد کہاں ہے؟", bad: "درد کتنا زیادہ ہے؟", long: "درد کب سے ہے؟", kind: "درد تیز ہے یا ہلکا ہلکا؟",
    dizzy: "کیا آپ کو چکر آ رہے ہیں؟", breathe: "کیا آپ آسانی سے سانس لے سکتے ہیں؟", vomit: "کیا آپ کو قے ہوئی ہے؟", fever: "کیا آپ کو بخار ہے؟",
    allergy: "کیا آپ کو کوئی الرجی ہے؟", meds: "کیا آپ کوئی دوا لے رہے ہیں؟", before: "کیا ایسا پہلے بھی ہوا ہے؟", illness: "کیا آپ کو شوگر، بلڈ پریشر یا دل کی بیماری ہے؟" },
  choices: { today: "آج سے", days: "چند دن سے", week: "ایک ہفتہ یا زیادہ", sharp: "تیز", dull: "ہلکا ہلکا", unsure: "معلوم نہیں" }
});
