// Pure maths for physiotherapy: angles, smoothing and the rep counter. No camera code here, so it can be tested.
const deg = r => (r * 180) / Math.PI;
// Angle at point b between a-b and c-b, in degrees. Works with {x,y} or {x,y,z}.
export function angle3(a, b, c) {
  const u = [a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)], v = [c.x - b.x, c.y - b.y, (c.z || 0) - (b.z || 0)];
  const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], m = Math.hypot(...u) * Math.hypot(...v);
  return m ? deg(Math.acos(Math.max(-1, Math.min(1, dot / m)))) : null;
}
// Arm elevation from the shoulder: 0 = hanging down, 90 = level with the shoulder, 180 = straight up.
export const elevation = (s, e) => deg(Math.atan2(Math.hypot(e.x - s.x, 0), e.y - s.y));
// Progress 0 = rest position, 1 = target. Works whether the angle grows or shrinks towards the target.
export const progress = (a, from, to) => (a - from) / (to - from);
export const smoother = (k = 0.4) => { let v = null; const f = x => (v = v === null ? x : v + k * (x - v)); f.reset = () => (v = null); return f; };

// Rep states: rest -> out -> reached -> back to rest = 1 rep. Returns an event name when something changes.
export function makeCounter() {
  let state = "rest", peak = 0, reps = 0, lastP = 0, lastMove = 0, stalled = false;
  return {
    get reps() { return reps; }, get state() { return state; },
    reset() { state = "rest"; peak = 0; reps = 0; stalled = false; },
    update(p, now) {
      if (state === "rest") {
        if (p < 0.25) return null;
        state = "out"; peak = lastP = p; lastMove = now; stalled = false; return "start";
      }
      if (state === "out") {
        peak = Math.max(peak, p);
        if (Math.abs(p - lastP) > 0.03) { lastP = p; lastMove = now; stalled = false; }
        if (p >= 0.9) { state = "reached"; return "reached"; }
        if (p < 0.15) { state = "rest"; return peak >= 0.4 ? "partial" : null; }
        if (!stalled && now - lastMove > 1500) { stalled = true; return "stall"; }
        return null;
      }
      if (p < 0.15) { state = "rest"; reps++; return "rep"; } // state "reached"
      return null;
    }
  };
}
