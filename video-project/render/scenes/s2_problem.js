'use strict';
// SCENE 2 - PROBLEM (global 4.0-10.0s). Weekday column drifts down with progressive
// blur (0px top -> 6px bottom), monochrome. Lime deliberately withheld.
const { P, txt, fadeUp, clamp01 } = require('../lib');

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const SP = 260; // vertical spacing, design px

function render(t) {
  let out = '';
  let defs = '<defs>';
  const drift = t * 40;              // ~40px/sec downward
  const off = drift % SP;
  const base = Math.floor(drift / SP);
  for (let j = 0; j < 9; j++) {
    const y = -340 + j * SP + off;
    const day = DAYS[(j + base) % 7];
    const yn = clamp01(y / 1920);
    const sd = yn * 6;               // progressive blur top->bottom
    defs += `<filter id="b${j}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${sd.toFixed(2)}"/></filter>`;
    const fadeIn = clamp01((y + 340) / 260);          // duplicates fade in at top
    const op = Math.max(0.3, 1 - 0.7 * yn) * fadeIn;  // draft opacity floor 0.3
    out += `<g filter="url(#b${j})" opacity="${op.toFixed(3)}">` +
      txt(540, y, day, { size: 62, font: 'Inter', weight: 500, ls: 12, fill: P.ash }) +
      '</g>';
  }
  defs += '</defs>';
  // caption at global 8.0s = local 4.0s, bottom third
  const c = fadeUp(t, 4.0, 0.4, 20);
  if (c.o > 0) out += txt(540, 1670, 'Every session blurs into the last.', { size: 46, font: 'Inter', weight: 500, ls: 1, op: c.o, dy: c.dy });
  return defs + out;
}

module.exports = { render };