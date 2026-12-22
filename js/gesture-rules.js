// Pure rules that turn MediaPipe landmarks into a suggestion. No camera code here, so it is easy to test.
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
// Distance from point p to the line segment a-b.
function toSegment(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return dist(p, mix(a, b, k));
}
// A finger is "up" when its tip is clearly farther from the wrist than its middle joint.
export function countFingers(h) {
  let n = [[8, 6], [12, 10], [16, 14], [20, 18]].filter(([tip, pip]) => dist(h[tip], h[0]) > dist(h[pip], h[0]) * 1.15).length;
  if (dist(h[4], h[17]) > dist(h[3], h[17]) * 1.12) n++; // thumb sticks out sideways
  return n;
}
// hand: 21 points, pose: 33 points, both already in pixels. Returns an area key or null.
// "back" is not here on purpose: one front camera cannot see a hand behind the body.
export function bodyArea(hand, pose) {
  const seen = i => pose[i] && (pose[i].visibility ?? 1) > 0.5;
  if (!seen(11) || !seen(12)) return null;
  const L = pose[11], R = pose[12], S = dist(L, R), mid = mix(L, R, 0.5), p = hand[9];
  const hips = seen(23) && seen(24) ? mix(pose[23], pose[24], 0.5) : { x: mid.x, y: mid.y + S * 1.4 };
  const up = k => ({ x: mid.x, y: mid.y - S * k });
  const found = [
    ["head", dist(p, pose[0] && seen(0) ? { x: pose[0].x, y: pose[0].y - S * 0.15 } : up(0.75))],
    ["throat", dist(p, up(0.15)) * 1.2],
    ["chest", dist(p, mix(mid, hips, 0.25))],
    ["stomach", dist(p, mix(mid, hips, 0.72))]
  ];
  // The hand's own arm is the one whose wrist is closest; only the OTHER arm can be pointed at.
  const own = dist(hand[0], pose[15]) < dist(hand[0], pose[16]) ? "L" : "R";
  const [s, e, w, key] = own === "L" ? [12, 14, 16, "armR"] : [11, 13, 15, "armL"];
  if (seen(e)) found.push([key, Math.min(toSegment(p, mix(pose[s], pose[e], 0.35), pose[e]), seen(w) ? toSegment(p, pose[e], pose[w]) : Infinity) * 1.3]);
  for (const [hip, knee, leg] of [[23, 25, "legL"], [24, 26, "legR"]]) if (seen(hip) && seen(knee)) found.push([leg, toSegment(p, mix(pose[hip], pose[knee], 0.25), pose[knee])]);
  found.sort((a, b) => a[1] - b[1]);
  return found[0][1] < S * 0.45 ? found[0][0] : null;
}
