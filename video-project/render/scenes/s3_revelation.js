'use strict';
// SCENE 3 - REVELATION (global 10.0-18.0s). Mechanical Set Counter (weight/reps plates),
// lime tick flashes, Progress Line drawing into a sparkline, slow push-in.
const { P, txt, fadeUp, fade, eoc, eis, drawLine, drawPolyline, lerp, pushIn, closeG } = require('../lib');

const SNAP = [0.4, 2.0, 3.6, 5.2];        // local snap times (global 10.4/12.0/13.6/15.2)
const WKG = [60, 65, 70, 75];
const RPS = [5, 6, 7, 8];
const ROLL = 0.15;                        // digit roll duration

// snap k reveals vals[k]; before the first snap the plate is blank
function snapIndex(t) {
  let k = -1;
  for (let i = 0; i < SNAP.length; i++) if (t >= SNAP[i]) k = i;
  return k;
}

function plate(x, label, vals, t) {
  let s = `<rect x="${x}" y="560" width="430" height="520" rx="28" fill="${P.surf}" stroke="${P.line}" stroke-width="2"/>`;
  s += txt(x + 215, 668, label, { size: 30, font: 'Inter', weight: 500, ls: 8, fill: P.ash });
  const k = snapIndex(t);
  const cx = x + 215;
  if (k >= 0) {
    const rolling = k > 0 && t < SNAP[k] + ROLL;
    if (rolling) {
      const u = (t - SNAP[k]) / ROLL;
      s += txt(cx, 930, String(vals[k - 1]), { size: 190, op: 1 - u, dy: -34 * u });
      s += txt(cx, 930, String(vals[k]), { size: 190, op: u, dy: 34 * (1 - u) });
    } else {
      s += txt(cx, 930, String(vals[k]), { size: 190, op: k === 0 ? eoc(fade(t, SNAP[0], 0.2)) : 1 });
    }
  }
  // lime tick flash, 0.2s per snap
  for (let i = 0; i < SNAP.length; i++) {
    if (t >= SNAP[i] && t < SNAP[i] + 0.2) {
      const o = Math.sin(Math.PI * (t - SNAP[i]) / 0.2);
      s += `<rect x="${x + 392}" y="860" width="10" height="110" rx="5" fill="${P.lime}" opacity="${o.toFixed(3)}"/>`;
    }
  }
  return s;
}

function render(t) {
  const sc = lerp(1.0, 1.06, eis(t / 8));
  let out = pushIn(sc);
  out += plate(75, 'WEIGHT · KG', WKG, t);
  out += plate(575, 'REPS', RPS, t);
  // Progress Line: main draw local 1->5, then sparkline resolves 5->6.5
  const p1 = eoc(fade(t, 1.0, 4.0));
  if (p1 > 0) out += drawLine(140, 1240, 680, 1240, p1, { w: 4 });
  const p2 = eoc(fade(t, 5.0, 1.5));
  if (p2 > 0) out += drawPolyline([[680, 1240], [760, 1195], [820, 1212], [880, 1150], [940, 1118]], p2, { w: 4 });
  // caption at global 15.0s = local 5.0s
  const c = fadeUp(t, 5.0, 0.5, 20);
  if (c.o > 0) out += txt(540, 1420, 'You never wrote it down.', { size: 46, font: 'Inter', weight: 500, ls: 1, op: c.o, dy: c.dy });
  return out + closeG;
}

module.exports = { render };