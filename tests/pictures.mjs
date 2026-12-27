// Draws puzzles and checks, pixel by pixel, that every difference shows and that
// nothing else differs: node tests/pictures.mjs [how many of each level per scene] [first one, from 0]
import { createRequire } from 'node:module';
import { LEVELS, makePuzzle, side, sideSVG, sceneNames, latestEdition } from '../js/engine.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const each = +(process.argv[2] || 1), from = +(process.argv[3] || 0), jobs = [], bad = [];
for (const scene of sceneNames()) for (const { id: level } of LEVELS) for (let k = from; k < from + each; k++) jobs.push({ scene, level, seed: `look-${k}` });
const total = jobs.length, browser = await chromium.launch(), faint = {};
let count = 0;
const near = (p, at) => p.changes.map((c) => ({ c, d: Math.max(0, c.box[0] - at[2], at[0] - c.box[2]) + Math.max(0, c.box[1] - at[3], at[1] - c.box[3]) })).sort((a, b) => a.d - b.d).slice(0, 1).map(({ c }) => `${c.k} ${c.ink || c.part || c.name || c.t || ''} on ${c.i < 0 ? 'the scene' : p.pic.items[c.i].t} (${c.box.map(Math.round)})`).join('');
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await (await browser.newContext()).newPage();
  await page.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 800; c.height = 600;
    const x = c.getContext('2d', { willReadFrequently: true });
    const shot = async (svg) => { const i = new Image(); i.src = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 400 300">${svg}</svg>`)}`; await i.decode(); x.clearRect(0, 0, 800, 600); x.drawImage(i, 0, 0); return x.getImageData(0, 0, 800, 600).data; };
    window.compare = async (a, b, boxes) => {
      const p = await shot(a), q = await shot(b), got = boxes.map(() => 0);
      let stray = 0; const at = [999, 999, 0, 0];
      for (let i = 0; i < p.length; i += 4) {
        const d = Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]);
        if (d < 40) continue;
        const n = i / 4, px = (n % 800) / 2, py = Math.floor(n / 800) / 2, k = boxes.findIndex((o) => px >= o[0] - 4 && px <= o[2] + 4 && py >= o[1] - 4 && py <= o[3] + 4);
        if (k < 0) { stray++; at[0] = Math.min(at[0], px); at[1] = Math.min(at[1], py); at[2] = Math.max(at[2], px); at[3] = Math.max(at[3], py); } else got[k] += Math.min(1, d / 180);
      }
      return { got: got.map((g) => Math.round(g / 4)), stray, at };
    };
  });
  for (let j; (j = jobs.shift());) {
    const p = makePuzzle({ type: 'classic', ...j, ed: latestEdition() }), { got, stray, at } = await page.evaluate(([a, b, o]) => compare(a, b, o), [sideSVG(side(p, 0)), sideSVG(side(p, 1)), p.changes.map((c) => c.box)]);
    if (stray > 40) bad.push(`${j.scene} ${j.level} ${j.seed}: ${stray} stray pixels at ${at.map(Math.round)}, near ${near(p, at)}`);
    got.forEach((g, k) => { count++; (faint[j.level] ||= []).push(g); const c = p.changes[k]; if (g < 5) bad.push(`${j.scene} ${j.level} ${j.seed}: ${c.k} ${c.ink || c.part || c.name || ''} on ${c.i < 0 ? 'the scene' : p.pic.items[c.i].t} barely shows (${g})`); });
  }
}));
await browser.close();
for (const [l, g] of Object.entries(faint)) { g.sort((a, b) => a - b); console.log(`${l.padEnd(9)} smallest ${g[0]}, typical ${g[g.length >> 1]}, biggest ${g.at(-1)}`); }
console.log(`${count} differences in ${total} pictures. ${bad.length ? `${bad.length} problems:\n${bad.slice(0, 40).join('\n')}` : 'All of them show, and nothing else does.'}`);
process.exitCode = bad.length ? 1 : 0;
