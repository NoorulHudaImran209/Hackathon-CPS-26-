// Original drawings for the home cards. currentColor = text colour, so they work in light and dark.
const wrap = (tone, d) => ({ tone, svg: `<svg class="art-sm" viewBox="0 0 200 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d}</svg>` });
export const ART = [
  // waving hand with a speech bubble
  wrap("var(--neon)", '<g class="move"><path d="M62 70V34a6 6 0 0 1 12 0v18V24a6 6 0 0 1 12 0v28V30a6 6 0 0 1 12 0v26V42a6 6 0 0 1 12 0v22c0 18-10 28-26 28S60 84 48 68a6 6 0 0 1 9-8z" fill="var(--bg2)"/></g><path d="M126 16h50a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-30l-14 12v-12h-6a8 8 0 0 1-8-8V24a8 8 0 0 1 8-8z" stroke="var(--neon)"/><path d="M134 30h34M134 40h22" stroke="var(--neon)"/>'),
  // first aid kit
  wrap("var(--neon2)", '<g class="move"><rect x="60" y="28" width="80" height="56" rx="10" fill="var(--bg2)"/><path d="M84 28v-8a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v8"/><path d="M100 42v28M86 56h28" stroke="var(--neon2)" stroke-width="10"/></g><path d="M16 56h24l7-16 8 28M146 56h12l6-12 7 22 4-10h12" stroke="var(--neon2)"/>'),
  // report sheets in a timeline
  wrap("var(--violet)", '<path d="M14 84h172" stroke="var(--violet)"/><circle cx="50" cy="84" r="5" fill="var(--violet)"/><circle cx="100" cy="84" r="5" fill="var(--violet)"/><circle cx="150" cy="84" r="5" fill="var(--violet)"/><rect x="32" y="26" width="36" height="46" rx="5" fill="var(--bg2)"/><path d="M40 40h20M40 50h20M40 60h12"/><g class="move"><rect x="82" y="14" width="36" height="58" rx="5" fill="var(--bg2)"/><path d="M90 30h6l4-9 5 18 4-9h3M90 52h20M90 60h14"/></g><rect x="132" y="26" width="36" height="46" rx="5" fill="var(--bg2)"/><circle cx="150" cy="44" r="9"/><path d="M140 62h20"/>'),
  // doctor with a question
  wrap("var(--amber)", '<circle cx="62" cy="34" r="18" fill="var(--bg2)"/><path d="M30 92c2-24 16-34 32-34s30 10 32 34" fill="var(--bg2)"/><path d="M50 62v12a12 12 0 0 0 24 0V62" stroke="var(--amber)"/><g class="move"><circle cx="142" cy="44" r="30" stroke="var(--amber)"/><path d="M132 36a10 10 0 1 1 14 10c-3 2-4 4-4 8M142 64h.1" stroke="var(--amber)" stroke-width="5"/></g>'),
  // two medicines
  wrap("var(--neon)", '<g class="move"><g transform="rotate(-35 72 50)"><rect x="42" y="36" width="60" height="28" rx="14" fill="var(--bg2)"/><path d="M42 50a14 14 0 0 1 14-14h16v28H56a14 14 0 0 1-14-14z" fill="var(--neon2)"/></g></g><circle cx="140" cy="50" r="28" fill="var(--bg2)"/><path d="M121 69l38-38" stroke="var(--neon)"/>'),
  // seated arm raise
  wrap("var(--violet)", '<circle cx="92" cy="22" r="11" fill="var(--bg2)"/><path d="M92 34v34h28v24M92 68l-4 24M72 92h40M74 40v52"/><g class="move"><path d="M92 42l26 8 22-18" stroke="var(--violet)" stroke-width="7"/></g><path d="M148 58q18-16 6-38M148 24l6-6 6 8" stroke="var(--violet)"/>'),
  // medical card with QR
  wrap("var(--neon2)", '<rect x="36" y="16" width="128" height="70" rx="10" fill="var(--bg2)"/><path d="M62 34s-12 15-12 23a12 12 0 0 0 24 0c0-8-12-23-12-23z" fill="var(--neon2)" stroke="none"/><path d="M84 40h24M84 52h18M84 64h24"/><g class="move"><path d="M122 34h12v12h-12zM142 34h12v12h-12zM122 54h12v12h-12zM142 56h4M154 54v12h-8"/></g>')
];
