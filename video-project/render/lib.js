'use strict';
// The Discipline System palette + shared SVG helpers. Design space: 1080x1920.
const P = {
  bg: '#090A0B',      // obsidian background
  surf: '#17191C',    // graphite surface
  chalk: '#F2F2EF',   // chalk text
  ash: '#92969B',     // ash secondary text
  lime: '#C7F36B',    // signal lime accent
  red: '#FF554D',     // signal red (reserved, unused)
  line: '#2A2D31',    // hairline on graphite
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, u) => a + (b - a) * u;
const eoc = (u) => 1 - Math.pow(1 - clamp01(u), 3);            // easeOutCubic
const eis = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u)); // easeInOutSine
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// 0..1 ramp for a fade starting at `start`, lasting `dur`
const fade = (t, start, dur) => clamp01((t - start) / dur);

// fade-up: opacity + upward drift
function fadeUp(t, start, dur, dist = 24) {
  const u = eoc(fade(t, start, dur));
  return { o: u, dy: dist * (1 - u) };
}

function txt(x, y, s, o = {}) {
  const {
    size = 48, fill = P.chalk, font = 'Space Grotesk', weight = 700,
    anchor = 'middle', ls = 0, op = 1, dy = 0,
  } = o;
  return `<text x="${x}" y="${(y + dy).toFixed(1)}" font-family="${font}" font-weight="${weight}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}" opacity="${op.toFixed(3)}">${esc(s)}</text>`;
}

// centred push-in transform
function pushIn(scale, cx = 540, cy = 960) {
  return `<g transform="translate(${cx} ${cy}) scale(${scale.toFixed(4)}) translate(${-cx} ${-cy})">`;
}
const closeG = '</g>';

// This librsvg build only resolves embedded images: everything raster must be a data URI.
const _uriCache = new Map();
function dataUri(file) {
  if (!_uriCache.has(file)) {
    _uriCache.set(file, 'data:image/png;base64,' + require('fs').readFileSync(file).toString('base64'));
  }
  return _uriCache.get(file);
}

// line that "draws" left->right via dash offset; p in 0..1
function drawLine(x1, y1, x2, y2, p, o = {}) {
  const { stroke = P.lime, w = 4, op = 1 } = o;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const off = len * (1 - clamp01(p));
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" opacity="${op}" stroke-dasharray="${len.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>`;
}

// polyline that draws progressively; pts = [[x,y],...]; p in 0..1
function drawPolyline(pts, p, o = {}) {
  const { stroke = P.lime, w = 4, op = 1 } = o;
  let total = 0;
  const segs = [];
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push(l); total += l;
  }
  let remain = total * clamp01(p);
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const l = segs[i - 1];
    if (remain <= 0) break;
    const u = Math.min(1, remain / l);
    const x = lerp(pts[i - 1][0], pts[i][0], u);
    const y = lerp(pts[i - 1][1], pts[i][1], u);
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    remain -= l;
  }
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" opacity="${op}" stroke-linecap="round"/>`;
}

module.exports = { P, clamp01, lerp, eoc, eis, esc, txt, fade, fadeUp, pushIn, closeG, drawLine, drawPolyline, dataUri };