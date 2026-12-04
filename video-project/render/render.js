'use strict';
// Frame orchestrator: per-frame SVG -> PNG via sharp (librsvg). Draft: 450 frames,
// 540x960 @ 15fps. Design space 1080x1920 via viewBox scaling.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const scenes = [
  { s: 0, e: 4, m: require('./scenes/s1_hook') },
  { s: 4, e: 10, m: require('./scenes/s2_problem') },
  { s: 10, e: 18, m: require('./scenes/s3_revelation') },
  { s: 18, e: 25, m: require('./scenes/s4_solution') },
  { s: 25, e: 30.001, m: require('./scenes/s5_ending') },
];

const W = 540, H = 960, DW = 1080, DH = 1920, FPS = 15, N = 450;
const GRAIN = path.join(__dirname, 'grain');
const OUT = path.join(__dirname, '..', 'frames', 'draft');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const t0 = Date.now();
  for (let batch = 0; batch < N; batch += 12) {
    const idxs = [];
    for (let k = 0; k < 12 && batch + k < N; k++) idxs.push(batch + k);
    await Promise.all(idxs.map(async (i) => {
      const t = i / FPS;
      const sc = scenes.find((s) => t >= s.s && t < s.e) || scenes[4];
      const inner = sc.m.render(t - sc.s, t);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${DW} ${DH}">` +
        `<rect width="${DW}" height="${DH}" fill="#090A0B"/>` + inner + `</svg>`;
      const png = await sharp(Buffer.from(svg)).png().toBuffer();
      const grain = path.join(GRAIN, 'grain' + (i % 4) + '.png');
      await sharp(png).composite([{ input: grain, blend: 'over' }]).png()
        .toFile(path.join(OUT, String(i).padStart(4, '0') + '.png'));
    }));
    if ((batch / 12) % 4 === 0) console.log(`frames ${batch}/${N}  (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  }
  console.log(`done: ${N} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
})().catch((e) => { console.error(e); process.exit(1); });