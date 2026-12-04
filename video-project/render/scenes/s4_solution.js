'use strict';
// SCENE 4 - SOLUTION (global 18.0-25.0s). REAL user-supplied screenshots in a graphite
// device frame with lime border. Sub-beat A: workout log (18-21.5). Sub-beat B: lift tab
// lifetime counter (21.5-25) with lime number sweep. No fabricated UI.
const path = require('path');
const { P, txt, fadeUp, fade, eis, lerp, pushIn, closeG, dataUri } = require('../lib');

const ASSETS = path.join(__dirname, '..', '..', 'assets');
const LOG = path.join(ASSETS, 'app-workout-log.png');
const TAB = path.join(ASSETS, 'app-lift-tab.png');

// device geometry (design px)
const FX = 190, FY = 260, FW = 700, FH = 1400;      // frame outer
const IX = 200, IY = 270, IW = 680, IH = 1380;      // inner window
const SRC_W = 1080, SRC_H = 2400;
const SCALE = IW / SRC_W;                            // 0.6296 cover scale (width-limited)
const H = SRC_H * SCALE;                             // 1511.1
const OVER = H - IH;                                 // 131.1 vertical overflow

function shot(file, bias, opacity) {
  const offY = bias * OVER;
  const clip = `clip${file.includes('workout') ? 'A' : 'B'}`;
  return `<g opacity="${opacity.toFixed(3)}">` +
    `<clipPath id="${clip}"><rect x="${IX}" y="${IY}" width="${IW}" height="${IH}" rx="36"/></clipPath>` +
    `<g clip-path="url(#${clip})">` +
    `<image href="${dataUri(file)}" x="${IX}" y="${(IY - offY).toFixed(1)}" width="${IW}" height="${H.toFixed(1)}" preserveAspectRatio="none"/>` +
    '</g></g>';
}

// lime highlight sweep over the three lifetime numbers in the lift-tab capture.
// src-space approximations (known issue #3 - fine-tune against pixels for final).
const SWEEP_SRC = [
  { x: 205, y: 1944, w: 150 },
  { x: 540, y: 1944, w: 150 },
  { x: 875, y: 1944, w: 280 },
];

function render(t) {
  const sc = lerp(1.02, 1.06, eis(t / 7));
  let out = pushIn(sc);
  const aOp = 1 - fade(t, 3.5, 0.17);   // cross-dissolve 5 frames @30fps
  const bOp = fade(t, 3.5, 0.17);
  if (aOp > 0) out += shot(LOG, 0.35, aOp);
  if (bOp > 0) out += shot(TAB, 0.8, bOp);
  // frame + lime border on top
  out += `<rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" rx="44" fill="none" stroke="${P.lime}" stroke-width="2.5"/>`;
  // captions: first one clears as the dissolve begins
  const c1 = fadeUp(t, 0.3, 0.4, 18);
  const c1o = c1.o * (1 - fade(t, 3.4, 0.2));
  if (c1o > 0) out += txt(540, 1780, 'Log the set.', { size: 50, font: 'Inter', weight: 500, ls: 1, op: c1o, dy: c1.dy });
  const c2 = fadeUp(t, 4.5, 0.4, 18);
  if (c2.o > 0) out += txt(540, 1780, 'See the number climb.', { size: 50, font: 'Inter', weight: 500, ls: 1, op: c2.o, dy: c2.dy });
  // lime number sweep at global 22.0s = local 4.0s, staggered 0.2s, 0.33s each
  const offY = 0.8 * OVER;
  SWEEP_SRC.forEach((s, k) => {
    const st = 4.0 + 0.2 * k;
    const u = (t - st) / 0.33;
    if (u <= 0 || u >= 1) return;
    const o = Math.sin(Math.PI * u);
    const cx = IX + s.x * SCALE;
    const cy = IY + (s.y * SCALE - offY);
    out += `<rect x="${(cx - s.w * SCALE / 2).toFixed(1)}" y="${(cy - 46).toFixed(1)}" width="${(s.w * SCALE).toFixed(1)}" height="92" rx="14" fill="${P.lime}" opacity="${(0.12 * o).toFixed(3)}" stroke="${P.lime}" stroke-width="2.5" stroke-opacity="${o.toFixed(3)}"/>`;
  });
  return out + closeG;
}

module.exports = { render };