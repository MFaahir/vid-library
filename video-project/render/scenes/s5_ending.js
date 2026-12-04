'use strict';
// SCENE 5 - ENDING (global 25.0-30.0s). Quiet Frame 0.5s, icon+wordmark fade-up,
// gentle scale-down, CTA + lime underline. Holds static to the final frame.
const path = require('path');
const { P, txt, fadeUp, fade, eoc, eis, drawLine, lerp, dataUri } = require('../lib');

const ICON = path.join(__dirname, '..', '..', 'assets', 'app-icon.png');
const ICON_S = 200;

function render(t) {
  if (t < 0.5) return ''; // Quiet Frame: pure obsidian
  let out = '';
  // icon + wordmark fade-up at 25.5 (local 0.5), 0.4s
  const f = fadeUp(t, 0.5, 0.4, 26);
  // scale-down + shift at 27.0 (local 2.0), 0.3s
  const u = eis(fade(t, 2.0, 0.3));
  const sc = lerp(1.0, 0.85, u);
  const dy = -60 * u;
  out += `<g transform="translate(540 ${(820 + dy).toFixed(1)}) scale(${sc.toFixed(4)}) translate(-540 -820)" opacity="${f.o.toFixed(3)}">`;
  out += `<clipPath id="iconClip"><rect x="${540 - ICON_S / 2}" y="${640}" width="${ICON_S}" height="${ICON_S}" rx="40"/></clipPath>`;
  out += `<g clip-path="url(#iconClip)"><image href="${dataUri(ICON)}" x="${540 - ICON_S / 2}" y="640" width="${ICON_S}" height="${ICON_S}" preserveAspectRatio="xMidYMid slice"/></g>`;
  out += txt(540, 950, 'MINIMAL LIFT', { size: 64, ls: 14, op: f.o });
  out += '</g>';
  // CTA
  const c1 = fadeUp(t, 2.3, 0.5, 22);
  if (c1.o > 0) {
    out += txt(540, 1250, 'LOG THE SET.', { size: 76, ls: 6, op: c1.o, dy: c1.dy });
    out += txt(540, 1345, 'NOTHING ELSE.', { size: 44, font: 'Inter', weight: 500, ls: 8, fill: P.ash, op: c1.o, dy: c1.dy });
  }
  // lime underline under LOG THE SET., local 2.7 -> 3.1
  const p = eoc(fade(t, 2.7, 0.4));
  if (p > 0) out += drawLine(540 - 210, 1292, 540 + 210, 1292, p, { w: 4 });
  return out;
}

module.exports = { render };