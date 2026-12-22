// Pure maths for the physiotherapy page. No camera code, so it can be tested on its own.
// Landmark numbers from MediaPipe Pose: the patient's own left/right.
export const EXERCISES = {
  elbow: { left: [11, 13, 15], right: [12, 14, 16], from: 160, to: 70 }, // shoulder, elbow, wrist
  raise: { left: [23, 11, 13], right: [24, 12, 14], from: 25, to: 85 }   // hip, shoulder, elbow
};
// Angle at point b, in degrees (0 to 180).
export function angleAt(a, b, c) {
  const d = Math.abs(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)) * 180 / Math.PI;
  return d > 180 ? 360 - d : d;
}
// A rep counts only after: start position -> reach the target -> come back to the start.
export function makeCounter(from, to) {
  let stage = "start", count = 0; // start | up | down
  return angle => {
    const progress = Math.max(0, Math.min(1, (angle - from) / (to - from)));
    let done = false;
    if (stage === "start" && progress <= 0.15) stage = "up";
    else if (stage === "up" && progress >= 1) stage = "down";
    else if (stage === "down" && progress <= 0.15) { stage = "up"; count++; done = true; }
    return { progress, stage, count, done };
  };
}
