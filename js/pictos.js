// Picture board: original pictograms. Add a new item here and it appears on the board.
const svg = d => `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const face = '<circle cx="32" cy="34" r="22"/>';
export const ITEMS = {
  pain: { en: "Pain", ur: "درد", tone: "var(--neon2)", svg: svg(face + '<path d="M22 28l8 4M42 28l-8 4M22 46q10-9 20 0"/><path class="move" d="M50 4l-7 12h9l-6 11" stroke="var(--neon2)" stroke-width="4"/>') },
  water: { en: "Water", ur: "پانی", tone: "#2bb8ff", svg: svg('<path d="M16 10h32l-5 46H21z"/><path class="move" d="M19 30q7-6 13 0t13 0l-3 24H22z" fill="#2bb8ff" stroke="none"/>') },
  medicine: { en: "Medicine", ur: "دوا", tone: "var(--neon)", svg: svg('<g class="move"><g transform="rotate(-40 32 32)"><rect x="8" y="21" width="48" height="22" rx="11"/><path d="M32 21H19a11 11 0 0 0 0 22h13z" fill="var(--neon)"/></g></g>') },
  toilet: { en: "Toilet", ur: "بیت الخلا", tone: "var(--violet)", svg: svg('<path d="M16 8h10v22M12 30h42c0 12-8 18-18 18h-4c-10 0-18-6-20-18zM26 48l-3 10h20l-3-10"/><path class="move" d="M36 12q4 6 0 12M46 10q5 8 0 16" stroke="var(--violet)"/>') },
  dizzy: { en: "Dizzy", ur: "چکر", tone: "var(--amber)", svg: svg(face + '<path d="M21 26l8 8M29 26l-8 8M35 26l8 8M43 26l-8 8M22 46q5-5 10 0t10 0"/><ellipse class="move" cx="32" cy="8" rx="18" ry="5" stroke="var(--amber)"/>') },
  vomiting: { en: "Vomiting", ur: "قے", tone: "#7ed321", svg: svg('<circle cx="28" cy="28" r="20"/><path d="M18 22l7 3-7 3M38 22l-7 3 7 3"/><path class="move" d="M28 38c10-2 22 4 22 20h-10c0-10-6-12-12-13z" fill="#7ed321" stroke="#7ed321"/>') },
  breathless: { en: "Breathless", ur: "سانس میں تکلیف", tone: "var(--neon2)", svg: svg('<path d="M32 8v24M32 32l-8 6M32 32l8 6"/><g class="move"><path d="M24 20C12 24 8 38 8 52c0 6 16 4 16-4zM40 20c12 4 16 18 16 32 0 6-16 4-16-4z" fill="color-mix(in srgb,var(--neon2) 35%,transparent)"/></g>') },
  cold: { en: "Feeling cold", ur: "سردی لگ رہی ہے", tone: "#2bb8ff", svg: svg('<g class="move" stroke="#2bb8ff"><path d="M32 6v52M10 19l44 26M10 45l44-26M25 9l7 7 7-7M25 55l7-7 7 7M9 29l9-3-2-9M55 35l-9 3 2 9M16 47l2-9-9-3M48 17l-2 9 9 3"/></g>') },
  fever: { en: "Fever", ur: "بخار", tone: "var(--amber)", svg: svg('<path d="M24 38V14a8 8 0 0 1 16 0v24a13 13 0 1 1-16 0z"/><circle cx="32" cy="48" r="7" fill="var(--neon2)" stroke="none"/><path class="move" d="M32 48V20" stroke="var(--neon2)" stroke-width="6"/><path d="M48 14h8M48 24h8" stroke="var(--amber)"/>') },
  doctor: { en: "Doctor", ur: "ڈاکٹر", tone: "var(--violet)", svg: svg('<circle cx="32" cy="18" r="11"/><path d="M12 58c1-17 9-24 20-24s19 7 20 24"/><path d="M24 36v8a8 8 0 0 0 16 0v-8" stroke="var(--violet)"/><g class="move" stroke="var(--neon2)" stroke-width="5"><path d="M52 6v14M45 13h14"/></g>') },
  help: { en: "Help me", ur: "میری مدد کریں", tone: "var(--neon2)", svg: svg('<g class="move"><path d="M22 40V18a4 4 0 0 1 8 0v12-18a4 4 0 0 1 8 0v18-14a4 4 0 0 1 8 0v18-8a4 4 0 0 1 8 0v16c0 12-7 18-17 18-9 0-13-5-20-16a4 4 0 0 1 6-5z"/></g><path d="M12 8l5 6M8 22h7" stroke="var(--neon2)"/>') }
};
export const AREAS = {
  head: ["Head", "سر"], throat: ["Throat", "گلا"], chest: ["Chest", "سینہ"], stomach: ["Stomach", "پیٹ"], back: ["Back", "کمر"],
  armL: ["Left arm", "بایاں بازو"], armR: ["Right arm", "دایاں بازو"], legL: ["Left leg", "بائیں ٹانگ"], legR: ["Right leg", "دائیں ٹانگ"]
};
// Faces for the 1–5 pain scale: the mouth bends further down as the number goes up.
export const LEVELS = [
  ["Very mild", "بہت ہلکا", "#00c878", "M20 40q12 12 24 0"], ["Mild", "ہلکا", "#7ed321", "M21 41q11 6 22 0"],
  ["Medium", "درمیانہ", "#e6a700", "M22 43h20"], ["Strong", "شدید", "#ff7a1a", "M21 46q11-8 22 0"], ["Very strong", "بہت شدید", "#ff3d5a", "M20 49q12-15 24 0"]
].map(([en, ur, tone, m]) => ({ en, ur, tone, svg: svg(`<circle cx="32" cy="32" r="27"/><path d="M23 25h.1M41 25h.1" stroke-width="5"/><path d="${m}"/>`) }));
