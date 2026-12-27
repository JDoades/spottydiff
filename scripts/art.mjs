// The art workshop. Checks every drawing, measures what can change in it, and
// lists it for the app.
//   npm run art                      after adding or changing any art
//   npm run art -- --look DIR        and save pictures of everything to DIR
//   npm run art -- --pack NAME DIR   only try out one pack, changing nothing else
// Needs Playwright with Chromium.
import { createRequire } from 'node:module';
import { readdirSync, writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { THINGS, SCENES, MEASURED, EDITIONS } from '../art/index.js';
import { parse, render, features } from '../js/draw.js';
import { colour, inks } from '../js/palette.js';
import { makePicture, sideSVG, sceneArt, stockFor, sits, makePuzzle, side, dice, W, H, LEVELS, dogsFor } from '../js/engine.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../', import.meta.url), args = process.argv.slice(2), flag = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
const pack = flag('--pack'), look = pack ? args[args.indexOf('--pack') + 2] : flag('--look');
if (look) mkdirSync(look, { recursive: true });
const problems = [], notes = [], say = (who, what) => problems.push(`${who}: ${what}`);

// ---- read the packs
const files = {}, owner = {};
const old = { things: MEASURED.things, scenes: MEASURED.scenes };
for (const all of [THINGS, SCENES]) for (const k of Object.keys(all)) delete all[k];
for (const [kind, all] of [['things', THINGS], ['scenes', SCENES]]) {
  files[kind] = readdirSync(new URL(`art/${kind}/`, root)).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).sort();
  for (const f of files[kind]) {
    let mod;
    try { mod = (await import(new URL(`art/${kind}/${f}.js`, root))).default; } catch (e) { if (!pack || f === pack) say(`${kind}/${f}.js`, e.message); continue; }
    for (const [name, def] of Object.entries(mod)) {
      if (all[name]) { if (!pack || f === pack || owner[`${kind}:${name}`] === pack) say(name, `is in both ${owner[`${kind}:${name}`]} and ${f}`); continue; }
      all[name] = def; owner[`${kind}:${name}`] = f;
    }
  }
}
const mine = (kind, name) => !pack || owner[`${kind}:${name}`] === pack;

// ---- check the markup
const ON = 'top floor wall ceiling ground lawn road sky sea seabed water space moon flat'.split(' ');
const TAGS = 'g path circle ellipse rect line polyline polygon'.split(' ');
function check(name, art, ink = {}, who) {
  let ok = true;
  const bad = (m) => { ok = false; if (who) say(name, m); };
  try {
    const walk = (n, inside) => {
      if (n.tag && !TAGS.includes(n.tag)) bad(`<${n.tag}> isn’t allowed. Use ${TAGS.join(', ')}`);
      if (/\b(id|class|style|filter|clip-path|mask|onclick|href)=/.test(n.attrs)) bad(`attribute not allowed: ${n.attrs.trim().slice(0, 60)}`);
      for (const [, , v] of n.attrs.matchAll(/\b(fill|stroke)="([^"]*)"/g)) {
        if (v === 'none') continue;
        const letter = /^([a-z])[-+]{0,2}$/.exec(v);
        if (letter ? !ink[letter[1]] : !colour(v)) bad(`unknown colour "${v}"`);
      }
      if (n.own && inside) bad(`${n.own}="${n.name}" is inside ${inside}. Special groups can’t be nested`);
      if ((n.own === 'any') && n.kids.length < 2) bad(`any="${n.name}" needs at least two children`);
      if (n.own === 'turn' && n.by.length < 2) bad(`turn="${n.name}" needs at least two angles`);
      n.kids.forEach((k) => walk(k, n.own ? `${n.own}="${n.name}"` : inside));
    };
    walk(parse(art), null);
    const f = features(art), names = [...f.parts.map((p) => p.name), ...Object.keys(f.any), ...Object.keys(f.turn)];
    if (new Set(names).size !== names.length) bad('two groups share a name');
    for (const [k, v] of Object.entries(ink)) { if (!/^[a-z]$/.test(k)) bad(`ink names are one letter, not "${k}"`); const l = inks(v); if (l.length < 2) bad(`ink ${k} needs a choice of colours`); for (const c of l) if (!colour(c)) bad(`unknown colour "${c}" in ink ${k}`); if (!new RegExp(`"${k}[-+]{0,2}"`).test(art)) bad(`ink ${k} is never used`); }
  } catch (e) { bad(e.message); }
  return ok;
}
for (const [name, d] of Object.entries(THINGS)) {
  const who = mine('things', name);
  if (!check(name, d.art || '', d.ink, who) || !d.size || !d.on || !d.of) { if (who && (!d.size || !d.on || !d.of)) say(name, 'needs on, of, size and art'); delete THINGS[name]; continue; }
  if (who) for (const o of d.on.split(/\s+/)) if (!ON.includes(o)) say(name, `"${o}" isn’t a kind of place. Use ${ON.join(', ')}`);
}
for (const [name, d] of Object.entries(SCENES)) if (!Array.isArray(d.layers) || !check(name, d.layers.filter((l) => typeof l === 'string').join(''), d.ink, mine('scenes', name))) { if (!Array.isArray(d.layers)) say(name, 'needs layers'); delete SCENES[name]; }

// ---- measure
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
await page.setContent('<canvas id="c"></canvas>');
await page.evaluate(() => {
  const c = document.querySelector('#c'), x = c.getContext('2d', { willReadFrequently: true });
  const shot = async (svg, w, h, k, pad) => {
    const img = new Image();
    img.src = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${(w + pad * 2) * k}" height="${(h + pad * 2) * k}" viewBox="${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}">${svg}</svg>`)}`;
    await img.decode();
    c.width = (w + pad * 2) * k; c.height = (h + pad * 2) * k;
    x.drawImage(img, 0, 0);
    return x.getImageData(0, 0, c.width, c.height).data;
  };
  /** Shows two versions and says where and how much they differ, in the art's own units. */
  const diff = (a, b, w, k, pad, flat) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, sum = 0;
    const W = (w + pad * 2) * k;
    for (let i = 0; i < a.length; i += 4) {
      const p = a[i + 3] / 255, q = b[i + 3] / 255; // over a mid grey, so that holes count
      const d = Math.hypot(...[0, 1, 2].map((n) => (a[i + n] * p + 150 * (1 - p) - b[i + n] * q - 150 * (1 - q)) / 255), (p - q) * 0.5);
      if (d < 0.06) continue;
      sum += flat ? 1 : Math.min(1, d / 0.45);
      const n = i / 4, px = n % W, py = (n / W) | 0;
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const r = (v) => Math.round((v / k - pad) * 10) / 10;
    return x1 < 0 ? null : [r(x0), r(y0), r(x1 + 1), r(y1 + 1), Math.round(sum / k / k)];
  };
  /** jobs: { base, blank, alts: { group: { name: [svg, svg…] } } }. */
  window.measure = async ({ w, h, k, pad, base, alts, flipped, mapped, layers }) => {
    const at = await shot(base, w, h, k, pad), none = new Uint8ClampedArray(at.length), out = { box: diff(at, none, w, k, pad, true), alts: {} };
    for (const [key, list] of Object.entries(alts)) {
      const shots = [];
      for (const s of list.svgs) shots.push(await shot(s, w, h, k, pad));
      let worst = null;
      for (let i = 0; i < shots.length; i++) for (let j = i + 1; j < shots.length; j++) {
        const d = diff(shots[i], shots[j], w, k, pad, list.flat);
        if (!d) { worst = null; i = j = 99; break; }
        worst = worst ? [Math.min(worst[0], d[0]), Math.min(worst[1], d[1]), Math.max(worst[2], d[2]), Math.max(worst[3], d[3]), Math.min(worst[4], d[4])] : d;
      }
      out.alts[key] = worst;
    }
    if (flipped) out.flip = diff(at, await shot(flipped, w, h, k, pad), w, k, pad)?.[4] || 0;
    const grid = (data, cols, rows) => {
      const W = (w + pad * 2) * k; let hex = '';
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q += 4) {
        let v = 0;
        for (let c = q; c < q + 4; c++) {
          let n = 0, on = 0;
          for (let sy = 0; sy < 6; sy++) for (let sx = 0; sx < 6; sx++) { const px = Math.floor((pad + ((c + (sx + 0.5) / 6) / cols) * w) * k), py = Math.floor((pad + ((r + (sy + 0.5) / 6) / rows) * h) * k); n++; if (data[(py * W + px) * 4 + 3] > 128) on++; }
          v = v * 2 + (on / n >= 0.5 ? 1 : 0);
        }
        hex += v.toString(16);
      }
      return hex;
    };
    if (mapped) out.map = grid(at, 16, 16);
    if (layers) { out.cover = {}; for (const [n, s] of Object.entries(layers)) { const g = grid(await shot(s, w, h, k, pad), 40, 30); if (/[1-9a-f]/.test(g)) out.cover[n] = g; } }
    return out;
  };
});
const first = (ink = {}) => { const got = {}; for (const k of Object.keys(ink)) got[k] = inks(ink[k]).find((c) => !Object.values(got).includes(c)) || inks(ink[k])[0]; return got; };
async function measure(art, ink, w, h, extra = {}) {
  const f = features(art), base = { ink: first(ink), off: [], any: {}, turn: {} }, alts = {}, draw = (s) => render(art, { ...base, ...s });
  for (const k of Object.keys(ink || {})) alts[`inks:${k}`] = { flat: true, svgs: ['red', 'teal-'].map((c) => draw({ ink: { ...base.ink, [k]: c } })) };
  for (const p of f.parts) alts[`parts:${p.name}`] = { svgs: [draw({}), draw({ off: [p.name] })] };
  for (const [k, n] of Object.entries(f.any)) alts[`any:${k}`] = { svgs: Array.from({ length: n }, (_, i) => draw({ any: { [k]: i } })) };
  for (const [k, by] of Object.entries(f.turn)) alts[`turn:${k}`] = { svgs: by.map((_, i) => draw({ turn: { [k]: i } })) };
  const got = await page.evaluate((j) => measure(j), { w, h, base: draw({}), alts, pad: 6, k: w > 200 ? 2 : 4, ...extra(draw({})) });
  const out = { inks: {}, parts: {}, any: {}, turn: {} };
  for (const [key, v] of Object.entries(got.alts)) { const [g, ...n] = key.split(':'); if (v) out[g][n.join(':')] = g === 'any' ? [...v, f.any[n[0]]] : g === 'turn' ? [...v, f.turn[n[0]].length] : v; else out[g][n.join(':')] = null; }
  return { ...got, ...out };
}
const hashOf = (d) => createHash('sha256').update(JSON.stringify(d)).digest('hex').slice(0, 10);
// Art joins the dailies from the first edition that isn't out yet. If they're all out, a new one opens in two days' time, giving phones a chance to update.
const today = new Date().toISOString().slice(0, 10);
let open = EDITIONS.at(-1);
const edition = () => { if (open.from < today) { open = { n: open.n + 1, from: new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10) }; EDITIONS.push(open); } return open.n; };
const found = { things: {}, scenes: {} };
for (const [name, d] of Object.entries(THINGS)) {
  const [w, h] = d.size, hash = hashOf([d.size, d.ink, d.art]), was = old.things[name], who = mine('things', name);
  if (was?.hash === hash) { found.things[name] = was; continue; }
  const m = await measure(d.art, d.ink, w, h, (svg) => ({ flipped: `<g transform="translate(${w} 0) scale(-1 1)">${svg}</g>`, mapped: true }));
  const [x0, y0, x1, y1, area] = m.box, at = sits(d);
  if (who) {
    if (x0 < -1 || y0 < -1 || x1 > w + 1 || y1 > h + 1) say(name, `spills out of its ${w}×${h} box: drawn from ${x0},${y0} to ${x1},${y1}`);
    if (at === 'stand' && y1 < h - 1.5) say(name, `floats ${(h - y1).toFixed(1)} above the bottom of its box`);
    if (at === 'hang' && y0 > 1.5) say(name, `starts ${y0} below the top of its box`);
    if (x1 - x0 < w - 5 || y1 - y0 < h - 5) say(name, `box is loose: ${w}×${h}, but drawn from ${x0},${y0} to ${x1},${y1}`);
    for (const g of ['inks', 'parts', 'any', 'turn']) for (const [k, v] of Object.entries(m[g])) if (!v || v[4] < 8) say(name, `${g} "${k}" is ${v ? `too small to see (${v[4]} square units)` : 'invisible, or two versions look the same'}`);
    const ways = ['inks', 'parts', 'any', 'turn'].reduce((a, g) => a + Object.keys(m[g]).length, 0);
    if (ways < 3) notes.push(`${name}: only ${ways} ways to change. Three or more is better`);
  }
  for (const g of ['inks', 'parts', 'any', 'turn']) { for (const k of Object.keys(m[g])) if (!m[g][k] || m[g][k][4] < 8) delete m[g][k]; if (!Object.keys(m[g]).length) delete m[g]; }
  found.things[name] = { ed: was?.ed ?? edition(), hash, box: [x0, y0, x1, y1], area, sided: m.flip > area * 0.05 && m.flip > 12 ? m.flip : 0, map: m.map, ...Object.fromEntries(['inks', 'parts', 'any', 'turn'].filter((g) => m[g]).map((g) => [g, m[g]])) };
}
for (const [name, d] of Object.entries(SCENES)) {
  const art = sceneArt(name), hash = hashOf([d.ink, d.layers.filter((l) => typeof l === 'string')]), was = old.scenes[name];
  if (was?.hash === hash) { found.scenes[name] = was; continue; }
  const start = d.layers.findIndex((l) => typeof l !== 'string'), state = { ink: first(d.ink) };
  const m = await measure(art, d.ink, W, H, () => ({ pad: 0, layers: Object.fromEntries(d.layers.map((l, n) => [n, l]).filter(([n, l]) => n > start && typeof l === 'string').map(([n, l]) => [n, render(l, state)])) }));
  // Which layer each changing thing is on, so that whatever's set out later can cover it.
  const layerOf = (g, k) => d.layers.reduce((a, l, n) => (typeof l === 'string' && (g === 'inks' ? new RegExp(`"${k}[-+]{0,2}"`) : new RegExp(`\\b(part|each|any|turn)="${k.replace(/\.\d+$/, '')}"`)).test(l) ? n : a), 0);
  for (const g of ['inks', 'parts', 'any', 'turn']) {
    for (const k of Object.keys(m[g])) { if (!m[g][k] || m[g][k][4] < 20) { if (mine('scenes', name)) say(name, `${g} "${k}" can’t be seen, or is tiny`); delete m[g][k]; } else m[g][k].push(layerOf(g, k)); }
    if (!Object.keys(m[g]).length) delete m[g];
  }
  if (m.box[0] > 0 || m.box[1] > 0 || m.box[2] < W || m.box[3] < H) say(name, 'doesn’t fill the whole 400×300 picture');
  found.scenes[name] = { ed: was?.ed ?? edition(), hash, cover: m.cover, ...Object.fromEntries(['inks', 'parts', 'any', 'turn'].filter((g) => m[g]).map((g) => [g, m[g]])) };
}
MEASURED.things = found.things; MEASURED.scenes = found.scenes;

// ---- is there enough to go in every place?
const ed = Math.max(...EDITIONS.map((e) => e.n));
for (const [name, d] of Object.entries(SCENES)) if (mine('scenes', name)) d.layers.forEach((l, n) => {
  if (typeof l === 'string') return;
  if (!l.on || !(l.line || l.area || l.spots)) return say(name, `place ${n} needs on, and one of line, area or spots`);
  if (l.area && !l.many) say(name, `place ${n} is an area, so it needs many`);
  const c = stockFor(l, d, ed).length;
  if (c < 6) (c ? notes : problems).push(`${name}: place ${n} (${l.on}${l.of ? `, ${l.of}` : ''}) has ${c} thing${c === 1 ? '' : 's'} to choose from`);
});

// ---- pictures of it all
if (look) {
  const sheet = async (file, width, html) => { await page.setViewportSize({ width, height: 400 }); await page.setContent(`<style>body{margin:0;padding:10px;font:12px system-ui;background:#e9edf2;display:flex;flex-wrap:wrap;gap:8px}figure{margin:0;background:#fff;border-radius:6px;padding:6px;text-align:center}svg{display:block;margin:auto}</style>${html}`); await page.screenshot({ path: `${look}/${file}.png`, fullPage: true }); };
  const things = Object.keys(THINGS).filter((n) => mine('things', n));
  for (let p = 0; p * 40 < things.length; p++) await sheet(`things-${p + 1}`, 1300, things.slice(p * 40, p * 40 + 40).map((n) => {
    const d = THINGS[n], [w, h] = d.size, r = dice(`look-${n}`), f = features(d.art), k = Math.min(2, 150 / w, 150 / h);
    const one = (go) => { const ink = {}; for (const i of Object.keys(d.ink || {})) ink[i] = go ? r.pick(inks(d.ink[i])) : first(d.ink)[i]; return `<svg width="${w * k}" height="${h * k}" viewBox="0 0 ${w} ${h}" style="outline:1px dotted #ccc;overflow:visible;display:inline-block;margin:0 5px">${render(d.art, { ink, any: Object.fromEntries(Object.entries(f.any).map(([a, c]) => [a, go % c])), turn: Object.fromEntries(Object.entries(f.turn).map(([a, c]) => [a, go % c.length])), off: go ? f.parts.filter((_, i) => i % 2 === 0).map((q) => q.name) : [] })}</svg>`; };
    return `<figure>${one(0)}${one(1)}<div style="margin-top:4px">${n} ${w}×${h}</div></figure>`;
  }).join(''));
  const frame = (svg, n, w) => `<figure><svg width="${w}" height="${w * 0.75}" viewBox="0 0 400 300" style="border-radius:4px">${svg}</svg><div style="margin-top:4px">${n}</div></figure>`;
  for (const name of Object.keys(SCENES).filter((n) => mine('scenes', n))) {
    const busy = [0.4, 0.8, 1, 1];
    await sheet(`scene-${name}`, 1300, busy.map((b, k) => frame(sideSVG(makePicture(dice(`look-${name}-${k}`), name, ed, b)), `${name}, ${b * 100}% busy`, 620)).join(''));
    const tally = LEVELS.map((l) => { const got = Array.from({ length: 6 }, (_, k) => makePuzzle({ type: 'classic', level: l.id, seed: `try-${k}`, ed, scene: name }).changes.length); return `${l.id} ${Math.min(...got)}`; });
    notes.push(`${name}: fewest differences found at each level: ${tally.join(', ')} (wants 5, 6, 7, 8, 9, 10, 12)`);
    if (SCENES[name].dogs !== '' && dogsFor(name, ed).length) { const got = LEVELS.map((l) => Math.min(...Array.from({ length: 4 }, (_, k) => makePuzzle({ type: 'dog', level: l.id, seed: `try-${k}`, ed, scene: name }).changes.length))); notes.push(`${name}: fewest dogs hidden: ${got.join(', ')} (wants 3, 4, 5, 6, 6, 7, 8)`); }
  }
}
await browser.close();

if (notes.length) console.log(notes.join('\n'));
if (problems.length) { console.error(`\n${problems.length} to fix:\n${problems.join('\n')}`); process.exitCode = 1; }
else console.log(`\nNothing to fix. ${Object.keys(THINGS).filter((n) => mine('things', n)).length} things and ${Object.keys(SCENES).filter((n) => mine('scenes', n)).length} scenes${pack ? ` in ${pack}` : ''}.`);
if (!pack && !problems.length) {
  const id = (k, f) => `${k}_${f.replace(/\W/g, '_')}`, rows = (all) => Object.keys(all).sort().map((n) => `  ${JSON.stringify(n)}: ${JSON.stringify(all[n])},`).join('\n');
  writeFileSync(new URL('art/measured.js', root), `// Made by scripts/art.mjs, not by hand: where everything is in each drawing.\nexport const EDITIONS = ${JSON.stringify(EDITIONS)};\nexport const MEASURED = {\nthings: {\n${rows(found.things)}\n},\nscenes: {\n${rows(found.scenes)}\n},\n};\n`);
  writeFileSync(new URL('art/index.js', root), `// Made by scripts/art.mjs, not by hand. Lists every pack of art.\n${['things', 'scenes'].flatMap((k) => files[k].map((f) => `import ${id(k, f)} from './${k}/${f}.js';`)).join('\n')}\nexport { MEASURED, EDITIONS } from './measured.js';\nexport const THINGS = { ${files.things.map((f) => `...${id('things', f)}`).join(', ')} };\nexport const SCENES = { ${files.scenes.map((f) => `...${id('scenes', f)}`).join(', ')} };\n`);
  const sw = new URL('sw.js', root);
  if (existsSync(sw)) writeFileSync(sw, readFileSync(sw, 'utf8').replace(/\/\/ art\n[\s\S]*?\/\/ end art/, `// art\n${['things', 'scenes'].map((k) => `  ${files[k].map((f) => `'art/${k}/${f}.js'`).join(', ')},`).join('\n')}\n  // end art`));
}
