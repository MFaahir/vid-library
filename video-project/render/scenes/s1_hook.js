'use strict';
// SCENE 1 - HOOK (global 0.0-4.0s). Three phrases, hard cuts, lime underline last 0.6s.
const { P, txt, fadeUp, fade, eoc, drawLine } = require('../lib');

const PHR = ['SAME WEIGHT.', 'SAME REPS.', 'SAME FEELING.'];
const W = 4 / 3; // each phrase window

function render(t) {
  let out = '';
  const i = Math.min(2, Math.floor(t / W));
  const local = t - i * W;
  // fade-up 6 frames @30fps = 0.2s, then hold; hard cut at window end
  const f = fadeUp(local, 0, 0.2, 26);
  out += txt(540, 950, PHR[i], { size: 92, ls: 8, op: f.o, dy: f.dy });
  if (i === 2) {
    // lime underline draws beneath FEELING, 3.2s -> 3.8s (global == local here)
    const p = eoc(fade(t, 3.2, 0.6));
    if (p > 0) out += drawLine(540 - 250, 1012, 540 + 250, 1012, p, { w: 5 });
  }
  return out;
}

module.exports = { render };