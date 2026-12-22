// Compares a captured sign with the reference signs. Pure maths, no camera, so it can be tested alone.
// A frame is { p: [shoulderL, shoulderR, elbowL, elbowR, wristL, wristR], l: 21 hand points|null, r: ... }
const STEPS = 24, SHAPE = [4, 6, 8, 10, 12, 14, 16, 18, 20];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = v => Math.hypot(v[0], v[1], v[2] * 0.3); // depth from one camera is noisy, so it counts less

// Make a frame independent of body size and position: arms relative to the shoulders,
// fingers relative to the wrist and divided by the palm size.
export function features(f) {
  const [sl, sr] = f.p, mid = sl.map((v, i) => (v + sr[i]) / 2), width = len(sub(sl, sr)) || 1;
  const arm = f.p.slice(2).map(q => sub(q, mid).map(v => v / width));
  const hand = h => h && (palm => SHAPE.map(i => sub(h[i], h[0]).map(v => v / palm)))(len(sub(h[9], h[0])) || 1);
  return { arm, l: hand(f.l), r: hand(f.r) };
}
// A frame is "active" when a hand is seen or a wrist is lifted above the waist.
const active = x => x.l || x.r || x.arm[2][1] < 1.1 || x.arm[3][1] < 1.1;
// Cut the still parts at both ends, then stretch to a fixed number of steps.
export function prepare(frames) {
  const all = frames.map(features), a = all.findIndex(active);
  if (a < 0) return null;
  let b = all.length - 1; while (!active(all[b])) b--;
  const cut = all.slice(a, b + 1);
  return cut.length < 4 ? null : Array.from({ length: STEPS }, (_, i) => cut[Math.round(i * (cut.length - 1) / (STEPS - 1))]);
}
const mean = (a, b) => a.reduce((s, p, i) => s + len(sub(p, b[i])), 0) / a.length;
function frameDistance(a, b) {
  let d = mean(a.arm, b.arm);
  for (const k of ["l", "r"]) d += a[k] && b[k] ? 0.6 * mean(a[k], b[k]) : a[k] || b[k] ? 0.6 : 0;
  return d;
}
// Dynamic Time Warping: allows the same sign to be done a bit faster or slower.
export function dtw(a, b, window = 6) {
  const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, () => Array(m + 1).fill(Infinity));
  D[0][0] = 0;
  for (let i = 1; i <= n; i++) for (let j = Math.max(1, i - window); j <= Math.min(m, i + window); j++)
    D[i][j] = frameDistance(a[i - 1], b[j - 1]) + Math.min(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1]);
  return D[n][m] / (n + m) * 2;
}
// Left-handed signers: also try the mirror image of each reference.
const flip = q => [-q[0], q[1], q[2]];
const mirror = f => ({ p: [1, 0, 3, 2, 5, 4].map(i => flip(f.p[i])), l: f.r && f.r.map(flip), r: f.l && f.l.map(flip) });
export function loadReferences(data) {
  return Object.entries(data).map(([key, frames]) => ({ key, versions: [prepare(frames), prepare(frames.map(mirror))] }));
}
// Returns every sign, best first: [{ key, distance, level }]. Returns [] if nothing moved.
export function rank(frames, refs) {
  const seq = prepare(frames);
  if (!seq || !frames.some(f => f.l || f.r)) return [];
  return refs.map(r => ({ key: r.key, distance: Math.min(...r.versions.map(v => dtw(seq, v))) }))
    .sort((x, y) => x.distance - y.distance)
    .map(x => ({ ...x, level: x.distance < 0.6 ? "good" : x.distance < 1 ? "maybe" : "weak" }));
}
