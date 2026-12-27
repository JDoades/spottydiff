// Builds pictures and puzzles from the art, always the same way for the same
// seed. No page access, so tests and scripts can use it directly. Only plain
// arithmetic here (no sin, pow and so on, which browsers round differently), so
// everybody gets the same daily.
import { THINGS, SCENES, MEASURED, EDITIONS } from '../art/index.js';
import { inks, contrast } from './palette.js';
import { features, render, shows, named } from './draw.js';

export const W = 400, H = 300; // the size of a picture, in its own units

export const LEVELS = [
  { id: 'breezy', name: 'Breezy', blurb: 'Big, bold changes. Feet up.' },
  { id: 'easy', name: 'Easy', blurb: 'A little more to look at.' },
  { id: 'medium', name: 'Medium', blurb: 'Things move and turn around.' },
  { id: 'tricky', name: 'Tricky', blurb: 'Small parts start to go missing.' },
  { id: 'hard', name: 'Hard', blurb: 'Fuller pictures, smaller changes.' },
  { id: 'fiendish', name: 'Fiendish', blurb: 'You’ll check everything twice.' },
  { id: 'eagle', name: 'Eagle eye', blurb: 'Twelve tiny things. Good luck.' },
];
const rankOf = (id) => LEVELS.findIndex((l) => l.id === id);
export const levelById = (id) => LEVELS[rankOf(id)];
export const TYPES = [
  { id: 'classic', name: 'Side by side', blurb: 'Two pictures. Spot what’s different.' },
  { id: 'dog', name: 'Hidden hounds', blurb: 'One busy picture, with dogs hiding in it.',
    blurbs: ['Three dogs, not hiding very hard.', 'Dogs behind things.', 'They’re getting better at it.', 'Watch out for lookalikes.', 'Smaller dogs, bigger crowds.', 'Mostly ears and noses.', 'Eight dogs who don’t want finding.'] },
  { id: 'mirror', name: 'Mirror', blurb: 'The second picture is flipped, left to right.' },
  { id: 'memory', name: 'Memory', blurb: 'One picture at a time. Swap between them as often as you like.' },
  { id: 'torch', name: 'Torch', blurb: 'The lights are out. Drag to look around.' },
  { id: 'odd', name: 'Odd one out', blurb: 'All the same, except one. Good for a spare minute.', levels: ['breezy', 'easy', 'medium', 'tricky', 'hard'],
    blurbs: ['Six at a time.', 'Nine at a time.', 'Twelve at a time.', 'Sixteen, and some are flipped.', 'Twenty, and they’re sneaky.'] },
];
export const typeById = (id) => TYPES.find((t) => t.id === id);
/** Which levels a type of game comes in. */
export const levelsFor = (type) => LEVELS.filter((l) => typeById(type)?.levels?.includes(l.id) ?? true);

/** The ways two pictures can differ, in the order they're taught. */
export const KINDS = [
  { id: 'gone', name: 'Missing things', says: 'Something is in one picture and not the other.' },
  { id: 'colour', name: 'New colours', says: 'Something has changed colour.' },
  { id: 'swap', name: 'Swapped things', says: 'Something has been swapped for something else.' },
  { id: 'size', name: 'Bigger or smaller', says: 'Something has changed size.' },
  { id: 'flip', name: 'Facing the other way', says: 'Something has turned to face the other way.' },
  { id: 'moved', name: 'Moved along', says: 'Something has moved.' },
  { id: 'part', name: 'Missing parts', says: 'Part of something is missing.' },
  { id: 'any', name: 'Changed shape', says: 'Part of something is a different shape.' },
  { id: 'turn', name: 'Turned parts', says: 'Part of something has turned.' },
];

// -------------------------------------------------------------- randomness

/** A repeatable source of random numbers. */
export function dice(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let k = 0; k < 4; k++) next();
  return {
    next, int: (n) => Math.floor(next() * n), between: (lo, hi) => lo + next() * (hi - lo), chance: (p) => next() < p, pick: (list) => list[Math.floor(next() * list.length)],
    shuffle(list) { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; },
  };
}
const tidy = (n) => Math.round(n * 100) / 100;

// ------------------------------------------------------------- the library

/** The set of art in use on a date. New art joins from its own start date, so nobody's daily changes under them. */
export const editionOn = (date) => EDITIONS.reduce((n, e) => (e.from <= date ? e.n : n), EDITIONS[0].n);
export const latestEdition = () => EDITIONS.at(-1).n;
const words = (s) => (s || '').split(/\s+/).filter(Boolean);
const shelf = {};
/** The things in an edition, sorted by name so that order never depends on how the packs are arranged. */
function library(ed) {
  return (shelf[ed] ||= {
    things: Object.keys(THINGS).filter((n) => MEASURED.things[n]?.ed <= ed).sort().map((name) => ({ name, on: words(THINGS[name].on), of: words(THINGS[name].of) })),
    scenes: Object.keys(SCENES).filter((n) => MEASURED.scenes[n]?.ed <= ed).sort(),
  });
}
export const sceneNames = (ed = latestEdition()) => library(ed).scenes;
const meets = (a, b) => a.some((x) => b.includes(x));
/** How things sit: standing on a point, hanging from it, or centred on it. */
const SITS = { wall: 'mid', sky: 'mid', sea: 'mid', space: 'mid', flat: 'mid', ceiling: 'hang' };
export const sits = (place) => SITS[words(place.on)[0]] || 'stand';
/** What could go in a place in a scene. */
function stockFor(place, scene, ed) {
  const on = words(place.on), of = words(place.of ?? scene.of), scale = place.scale || 1;
  return library(ed).things.filter((t) => {
    const [w, h] = THINGS[t.name].size;
    return meets(t.on, on) && (meets(t.of, of) || of.includes('*')) && !t.of.includes('dog') && w * scale <= (place.wide || 400) && h * scale <= (place.tall || 300);
  }).map((t) => t.name);
}
export { stockFor };

const artOf = (item) => (item.scene ? sceneArt(item.scene) : THINGS[item.t].art);
const inksOf = (item) => (item.scene ? SCENES[item.scene].ink : THINGS[item.t].ink) || {};
const measuredOf = (item) => (item.scene ? MEASURED.scenes[item.scene] : MEASURED.things[item.t]);
const sceneArts = {};
/** All of a scene's own art in one piece, for asking what can change in it. */
export const sceneArt = (name) => (sceneArts[name] ||= SCENES[name].layers.filter((l) => typeof l === 'string').join(''));

/** Chooses colours, faces and so on for a drawing. */
function dress(rng, art, ink = {}) {
  const f = features(art), state = { ink: {}, off: [], any: {}, turn: {} };
  for (const k of Object.keys(ink).sort()) {
    const used = Object.values(state.ink), all = inks(ink[k]), free = all.filter((c) => !used.includes(c));
    state.ink[k] = rng.pick(free.length ? free : all);
  }
  for (const p of f.parts) if (p.maybe && rng.chance(0.4)) state.off.push(p.name);
  for (const k of Object.keys(f.any)) state.any[k] = rng.int(f.any[k]);
  for (const k of Object.keys(f.turn)) state.turn[k] = rng.int(f.turn[k].length);
  return state;
}

// ----------------------------------------------------------------- setting out

/** Where an item's art lands in the picture. Things stand on (x, y), except hung ones, which hang from it, and `mid` ones, which are centred on it. */
export function boxOf(item, box = null) {
  const [w, h] = THINGS[item.t].size, b = box || [0, 0, w, h], s = item.s;
  const left = item.x - (w * s) / 2, top = item.at === 'hang' ? item.y : item.at === 'mid' ? item.y - (h * s) / 2 : item.y - h * s;
  const x0 = item.flip ? w - b[2] : b[0], x1 = item.flip ? w - b[0] : b[2];
  return [left + x0 * s, top + b[1] * s, left + x1 * s, top + b[3] * s];
}
const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
const areaOf = (b) => (b[2] - b[0]) * (b[3] - b[1]);
const grow = (b, n) => [b[0] - n, b[1] - n, b[2] + n, b[3] + n];

const maps = new Map();
/** A drawing's 16×16 map, one number to a row. */
function mapOf(name) {
  if (!maps.has(name)) { const m = MEASURED.things[name].map; maps.set(name, Array.from({ length: 16 }, (_, r) => parseInt(m.substr(r * 4, 4), 16))); }
  return maps.get(name);
}
/** Is a point in the picture covered by this item's drawing? */
export function covers(item, x, y, b = boxOf(item)) {
  const c = Math.floor(((x - b[0]) / (b[2] - b[0])) * 16), r = Math.floor(((y - b[1]) / (b[3] - b[1])) * 16);
  if (c < 0 || r < 0 || c > 15 || r > 15) return false;
  return ((mapOf(item.t)[r] >> (item.flip ? c : 15 - c)) & 1) === 1;
}
/** Does one of a scene's own layers cover this point? Those are mapped as 40×30. */
function layerCovers(map, x, y, flip) {
  const c = Math.min(39, Math.max(0, Math.floor((flip ? W - x : x) / 10))), r = Math.min(29, Math.max(0, Math.floor(y / 10)));
  return ((parseInt(map[r * 10 + (c >> 2)], 16) >> (3 - (c & 3))) & 1) === 1;
}
/**
 * How much of a box can be seen past everything in front of it, from 0 to 1.
 * `k` is the item it belongs to, or -1 for part of the scene in `layer`. With
 * `own`, only counts points on that item's drawing.
 */
export function seen(pic, k, box, own = null, layer = pic.items[k]?.layer) {
  const { items, scene, flip } = pic, over = [], cover = MEASURED.scenes[scene].cover, art = [];
  for (let j = k + 1; j < items.length; j++) if (k >= 0 || items[j].layer > layer) { const b = boxOf(items[j]); if (overlap(b, box) > 0) over.push([items[j], b]); }
  if (k >= 0) for (const l of Object.keys(cover)) if (+l > layer) art.push(cover[l]);
  const mine = own && boxOf(own);
  let all = 0, clear = 0;
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const x = box[0] + ((c + 0.5) / 9) * (box[2] - box[0]), y = box[1] + ((r + 0.5) / 9) * (box[3] - box[1]);
    if (own && !covers(own, x, y, mine)) continue;
    all++;
    if (x < 1 || y < 1 || x > W - 1 || y > H - 1) continue;
    if (!over.some(([i, b]) => covers(i, x, y, b)) && !art.some((m) => layerCovers(m, x, y, flip))) clear++;
  }
  return all ? clear / all : 0;
}

const tints = new Map();
/** The scene's own colour behind a point, for something set out in `layer`. */
function behind(pic, x, y, layer) {
  if (!tints.has(pic.scene)) { const { of, ...rows } = MEASURED.scenes[pic.scene].tints; tints.set(pic.scene, { of: of.split(' '), rows: Object.entries(rows).map(([n, t]) => [+n, t.replace(/(\D)(\d+)/g, (_, c, many) => c.repeat(+many))]).reverse() }); }
  const { of, rows } = tints.get(pic.scene), at = Math.min(29, Math.max(0, Math.floor(y / 10))) * 40 + Math.min(39, Math.max(0, Math.floor((pic.flip ? W - x : x) / 10)));
  for (const [n, t] of rows) if (n < layer && t[at] !== '.') { const c = t.charCodeAt(at); return named(of[c > 90 ? c - 71 : c - 65], pic.ink); }
  return null;
}
/** How much of a changed bit would show against the scene, from 0 to 1. A white tail on snow gives 0. */
function standsOut(pic, k, c) {
  const item = pic.items[k], { paints } = features(THINGS[item.t].art), group = c.k === 'part' ? [`part:${c.part}`] : c.k === 'any' ? [item.any[c.name], c.to].map((n) => `any:${c.name}.${n}`) : c.k === 'turn' ? [`turn:${c.name}.0`] : [];
  const looks = [...new Set(group.flatMap((g) => paints[g] || []).map((p) => named(p, item.ink)))];
  if (!looks.length) return 1;
  let clear = 0;
  for (let n = 0; n < 25; n++) { const b = behind(pic, c.box[0] + (((n % 5) + 0.5) / 5) * (c.box[2] - c.box[0]), c.box[1] + ((Math.floor(n / 5) + 0.5) / 5) * (c.box[3] - c.box[1]), item.layer); if (!b || looks.some((l) => contrast(l, b) > LEAST)) clear++; }
  return clear / 25;
}

/** Sets out one place in a scene, adding to `items`. */
function fill(rng, place, scene, ed, items, layer, busy, used) {
  const stock = stockFor(place, scene, ed), base = place.scale || 1;
  if (!stock.length) return;
  let deck = [];
  const next = (ok = () => true) => {
    if (!deck.length) { const fresh = stock.filter((n) => !used.has(n)); deck = rng.shuffle(fresh.length ? fresh : stock); }
    const k = deck.findIndex(ok);
    return k < 0 ? null : deck.splice(k, 1)[0];
  };
  const add = (t, x, y, s) => {
    const item = { t, x: tidy(x), y: tidy(y), s: tidy(s), flip: MEASURED.things[t].sided > 0 && !place.face && rng.chance(0.5), at: sits(place), layer, ...dress(rng, THINGS[t].art, THINGS[t].ink) };
    used.add(t);
    items.push(item);
    return item;
  };
  if (place.line) {
    // Things in a row, with gaps that use up what's left over.
    const [x0, x1, y] = place.line, room = x1 - x0, most = place.many || 99, row = [], gap = place.gap ?? 6;
    let used0 = 0;
    const want = room * (0.62 + 0.36 * busy);
    for (let tries = 0; tries < 14 && row.length < most; tries++) {
      const t = next((n) => used0 + THINGS[n].size[0] * base + gap <= want);
      if (!t) break;
      row.push(t); used0 += THINGS[t].size[0] * base + gap;
    }
    const spare = room - used0, cuts = row.map(() => rng.next() + 0.35), total = cuts.reduce((a, b) => a + b, 0.6);
    let x = x0 + (gap / 2) + (spare * 0.3) / total;
    row.forEach((t, k) => { const w = THINGS[t].size[0] * base; add(t, x + w / 2, y, base); x += w + gap + (spare * cuts[k]) / total; });
  } else if (place.spots) {
    for (const [x, y] of place.spots) if (rng.chance(0.55 + 0.45 * busy)) { const t = next(); if (t) add(t, x, y, base * rng.between(0.94, 1.06)); }
  } else if (place.area) {
    // Things dotted about, furthest first. Nearer is bigger when `far` says how small to start.
    const [x0, y0, x1, y1] = place.area, many = Math.max(1, Math.round(place.many * (0.55 + 0.6 * busy))), put = [], lap = place.lap ?? 0.12;
    for (let k = 0; k < many; k++) {
      const t = next();
      if (!t) break;
      const [w, h] = THINGS[t].size;
      for (let tries = 0; tries < 24; tries++) {
        const deep = rng.next(), s = base * (place.far ? place.far + (1 - place.far) * deep : 1), half = (w * s) / 2, up = sits(place) === 'mid' ? (h * s) / 2 + 3 : 0;
        const y = Math.min(H - up, Math.max(up, y0 + deep * (y1 - y0))), x = rng.between(Math.max(x0, half + 2), Math.min(x1, W - 2 - half)), item = { t, x, y, s, at: sits(place) };
        const b = boxOf(item), a = areaOf(b);
        if (put.some((o) => { const v = overlap(b, o.b); return v > lap * Math.min(a, areaOf(o.b)); })) continue;
        put.push({ t, x, y, s, b }); break;
      }
    }
    put.sort((a, b) => a.y - b.y).forEach((p) => add(p.t, p.x, p.y, p.s));
  }
}

/**
 * A picture: { scene, flip, ink, off, any, turn, items }. `busy` runs from 0,
 * nearly empty, to 1, packed. Items are in drawing order, each on its own layer.
 */
export function makePicture(rng, scene, ed, busy) {
  const def = SCENES[scene], back = dress(rng, sceneArt(scene), def.ink), items = [], used = new Set();
  const flip = !def.oneWay && rng.chance(0.5);
  def.layers.forEach((l, n) => { if (typeof l !== 'string') fill(rng, l, def, ed, items, n, busy, used); });
  if (flip) for (const i of items) { i.x = tidy(W - i.x); if (MEASURED.things[i.t].sided > 0) i.flip = !i.flip; }
  return { scene, flip, ...back, items };
}

// ------------------------------------------------------------- differences

/** What each level asks for. `size` is how noticeable each change should be, smallest and largest. */
const MIX = {
  breezy: { n: 5, busy: 0.25, size: [330, 9000], kinds: { gone: 4, colour: 4, swap: 3, size: 1 } },
  easy: { n: 6, busy: 0.4, size: [210, 6000], kinds: { gone: 4, colour: 4, swap: 3, size: 2, flip: 1, part: 1 } },
  medium: { n: 7, busy: 0.55, size: [130, 2600], kinds: { gone: 3, colour: 4, swap: 3, size: 2, flip: 3, part: 2, moved: 2, any: 2, turn: 1 } },
  tricky: { n: 8, busy: 0.7, size: [80, 1300], kinds: { gone: 2, colour: 4, swap: 2, size: 2, flip: 3, part: 4, moved: 2, any: 3, turn: 2 } },
  hard: { n: 9, busy: 0.85, size: [52, 760], kinds: { gone: 1, colour: 4, swap: 1, size: 2, flip: 3, part: 5, moved: 3, any: 3, turn: 3 } },
  fiendish: { n: 10, busy: 1, size: [36, 460], kinds: { colour: 4, size: 2, flip: 2, part: 6, moved: 3, any: 4, turn: 3 } },
  eagle: { n: 12, busy: 1, size: [26, 290], kinds: { colour: 4, size: 2, flip: 1, part: 7, moved: 3, any: 4, turn: 3 } },
};
const LEAST = 0.1; // colours closer than this look the same to somebody

/** The item a change has been made to, in its changed form, or null if the change takes it away. Item -1 is the scene itself. */
export function changed(item, c) {
  if (c.k === 'gone') return null;
  if (c.k === 'swap') return { ...item, t: c.t, ...c.state };
  if (c.k === 'colour') return { ...item, ink: { ...item.ink, [c.ink]: c.to } };
  if (c.k === 'moved') return { ...item, x: tidy(item.x + c.dx), y: tidy(item.y + c.dy) };
  if (c.k === 'size') return { ...item, s: c.s };
  if (c.k === 'flip') return { ...item, flip: !item.flip };
  if (c.k === 'part') return { ...item, off: item.off.includes(c.part) ? item.off.filter((p) => p !== c.part) : [...item.off, c.part] };
  if (c.k === 'any') return { ...item, any: { ...item.any, [c.name]: c.to } };
  return { ...item, turn: { ...item.turn, [c.name]: c.to } };
}
const both = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
const sceneBox = (pic, b) => (pic.flip ? [W - b[2], b[1], W - b[0], b[3]] : b);

/** Every change that could be made to one drawing, without looking at what's around it. Each has a `size` and the `box` it shows up in. */
function changesTo(rng, item) {
  const m = measuredOf(item), out = [], s2 = item.scene ? 1 : item.s * item.s, place = (b) => (item.scene ? sceneBox(item, b) : boxOf(item, b));
  const on = (name) => !item.off.includes(name), at = (f) => (item.scene ? { layer: f.at(-1) } : {});
  for (const k of Object.keys(m.inks || {})) {
    // An ink can be in several places, not all of them showing.
    const from = item.ink[k], others = Object.keys(item.ink).filter((j) => j !== k).map((j) => item.ink[j]), bits = Object.keys(m.inks[k]).filter((w) => shows(w, item)).map((w) => m.inks[k][w]);
    if (!bits.length) continue;
    const box = bits.reduce(both, bits[0]), area = bits.reduce((n, b) => n + b[4], 0);
    const options = inks(inksOf(item)[k]).map((to) => ({ to, d: to === from || others.includes(to) ? 0 : contrast(from, to) })).filter((o) => o.d >= LEAST);
    for (const o of rng.shuffle(options).slice(0, 3)) out.push({ k: 'colour', ink: k, to: o.to, size: area * s2 * Math.min(1, o.d / 0.3), box: place(box), ...at(bits.at(-1)) });
  }
  // A part that's the same colour as what it covers wouldn't be missed.
  const shown = (p) => { let all = 0, clear = 0; for (const l of m.under?.[p]?.split(',') || []) { const [a, b, many] = l.split(' '); all += +many; if (b === '-' || contrast(named(a, item.ink), named(b, item.ink)) > LEAST) clear += +many; } return all ? clear / all : 1; };
  for (const p of Object.keys(m.parts || {})) if (shown(p) > 0.4) out.push({ k: 'part', part: p, size: m.parts[p][4] * s2 * shown(p), box: place(m.parts[p]), was: on(p), ...at(m.parts[p]) });
  for (const k of Object.keys(m.any || {})) { const n = m.any[k][5], to = (item.any[k] + 1 + rng.int(n - 1)) % n; out.push({ k: 'any', name: k, to, size: m.any[k][4] * s2, box: place(m.any[k]), ...at(m.any[k]) }); }
  for (const k of Object.keys(m.turn || {})) { const n = m.turn[k][5], to = (item.turn[k] + 1 + rng.int(n - 1)) % n; out.push({ k: 'turn', name: k, to, size: m.turn[k][4] * s2, box: place(m.turn[k]), ...at(m.turn[k]) }); }
  if (!item.scene) {
    // Whatever sticks out on one side sticks out on the other once it's turned round.
    if (m.sided) out.push({ k: 'flip', size: m.sided * s2, box: both(boxOf(item, m.box), boxOf({ ...item, flip: !item.flip }, m.box)) });
  }
  return out;
}

/** Every change that would show in a picture, at least `least` in size. */
export function findChanges(rng, pic, ed, least = 26) {
  const { items } = pic, out = [];
  const solid = items.map((i) => boxOf(i, MEASURED.things[i.t].box));
  // Room to move into: clear of everything on the same layer, and on the picture.
  const roomy = (k, b) => b[0] > 2 && b[1] > 2 && b[2] < W - 2 && b[3] < H - 2 && solid.every((o, j) => j === k || items[j].layer !== items[k].layer || overlap(b, o) <= Math.max(1, overlap(solid[k], o)));
  const back = { ...pic, items: undefined };
  for (const c of changesTo(rng, back)) if (c.size >= least && seen(pic, -1, c.box, null, c.layer) > 0.7) out.push({ i: -1, ...c });
  items.forEach((item, k) => {
    const box = solid[k], open = seen(pic, k, boxOf(item), item), area = MEASURED.things[item.t].area * item.s * item.s, place = SCENES[pic.scene].layers[item.layer];
    for (const c of changesTo(rng, item)) if (c.size >= least && seen(pic, k, c.box) > 0.7 && standsOut(pic, k, c) > 0.6) out.push({ i: k, ...c });
    if (open < 0.75) return;
    out.push({ i: k, k: 'gone', size: area * open, box });
    // Something about the same size, from the same sort of place.
    const [w, h] = THINGS[item.t].size, twins = stockFor(place, SCENES[pic.scene], ed).filter((t) => { const [a, b] = THINGS[t].size; return !items.some((o) => o.t === t) && a < w * 1.3 && a > w * 0.7 && b < h * 1.35 && b > h * 0.65; });
    if (twins.length) {
      const t = rng.pick(twins), state = { ...dress(rng, THINGS[t].art, THINGS[t].ink), flip: MEASURED.things[t].sided > 0 && item.flip }, b = boxOf({ ...item, t }, MEASURED.things[t].box);
      if (roomy(k, b)) out.push({ i: k, k: 'swap', t, state, size: (area + MEASURED.things[t].area * item.s * item.s) * 0.55, box: both(box, b) });
    }
    for (const by of [rng.pick([0.66, 0.72]), rng.pick([0.78, 0.84]), rng.pick([1.22, 1.3, 1.4])]) {
      const s = tidy(item.s * by), b = boxOf({ ...item, s }, MEASURED.things[item.t].box);
      if (by < 1 || roomy(k, b)) out.push({ i: k, k: 'size', s, size: area * Math.abs(1 - by * by) * 0.8, box: both(box, b) });
    }
    const wide = box[2] - box[0];
    for (const far of [rng.between(0.3, 0.5), rng.between(0.55, 0.9)]) {
      const step = Math.min(34, Math.max(7, wide * far)) * (rng.chance(0.5) ? 1 : -1), level = sits(place) === 'mid' && rng.chance(0.5), dx = tidy(level ? 0 : step), dy = tidy(level ? step : 0);
      const b = boxOf({ ...item, x: item.x + dx, y: item.y + dy }, MEASURED.things[item.t].box);
      if (roomy(k, b)) out.push({ i: k, k: 'moved', dx, dy, size: area * Math.min(1, Math.abs(step) / wide) * 0.75, box: both(box, b) });
    }
  });
  return out.filter((c) => c.size >= least).map((c) => ({ ...c, box: c.box.map(tidy), size: Math.round(c.size) }));
}

/** Picks changes that suit a level, spread over the picture and of different kinds. */
function pickChanges(rng, all, { n, size, kinds }) {
  const got = [], count = {}, corner = {};
  const apart = (c) => got.every((g) => g.i !== c.i || (c.i === -1 && g.k !== c.k)) && got.every((g) => !overlap(grow(g.box, 7), grow(c.box, 7)));
  const where = (b) => `${(b[0] + b[2]) / 2 > W / 2}${(b[1] + b[3]) / 2 > H / 2}`;
  // Loosens the size, then the limits, only if a picture is short of changes.
  for (let pass = 0; pass < 5 && got.length < n; pass++) {
    const lo = pass > 1 ? size[0] * 0.75 : size[0], hi = size[1] * (1 + pass * 0.8), most = Math.ceil(n / 3) + Math.max(0, pass - 1), each = Math.ceil(n / 3) + 1 + pass;
    const bag = rng.shuffle(all.filter((c) => c.size >= lo && c.size <= hi && kinds[c.k] && !(c.box[2] - c.box[0] > 190 && c.box[3] - c.box[1] > 150)));
    while (bag.length && got.length < n) {
      const open = [...new Set(bag.map((c) => c.k))].filter((k) => (count[k] || 0) < most).sort();
      if (!open.length) break;
      let roll = rng.next() * open.reduce((a, k) => a + kinds[k], 0), kind = open[0];
      for (const k of open) { kind = k; if ((roll -= kinds[k]) < 0) break; }
      const c = bag.splice(bag.findIndex((x) => x.k === kind), 1)[0], w = where(c.box);
      if (!apart(c) || (corner[w] || 0) >= each) continue;
      got.push(c); count[c.k] = (count[c.k] || 0) + 1; corner[w] = (corner[w] || 0) + 1;
    }
  }
  return got;
}
/** Which picture each change is made to, and the box it can be tapped in. */
const settle = (rng, list) => list.map(({ was, layer, ...c }) => ({ ...c, on: c.k === 'part' && !was ? 1 : rng.int(2) }));

/** Fewer picks from the same scene twice running: steps through all the scenes in an order set by `key`. */
export function sceneFor(key, n, ed, names = sceneNames(ed)) {
  const lap = Math.floor(n / names.length), order = dice(`${key}:${lap}`).shuffle(names);
  if (lap) { const last = dice(`${key}:${lap - 1}`).shuffle(names).at(-1); if (order[0] === last) order.push(order.shift()); }
  return order[n % names.length];
}

/**
 * A whole puzzle from its short description: { type, level, seed, ed, scene, only }.
 * `only` keeps to one kind of change, for practice. If the scene hasn't enough of
 * that kind, it tries others.
 */
export function makePuzzle({ type = 'classic', level = 'medium', seed, ed = latestEdition(), scene, only }) {
  const spec = { type, level, seed, ed, ...(scene ? { scene } : {}), ...(only ? { only } : {}) };
  if (type === 'odd') return { ...spec, rounds: makeRounds(dice(`${seed}|odd|${level}`), level, ed) };
  if (type === 'dog') return makeHunt(spec);
  const mix = { ...MIX[level] };
  if (only) Object.assign(mix, { kinds: { [only]: 1 }, n: 4, size: [60, 9000], busy: 0.75 });
  let best = null;
  for (let go = 0; go < 12; go++) {
    const rng = dice(`${seed}|${type}|${level}|${go}`), name = scene && !(only && go) ? scene : rng.pick(sceneNames(ed)), pic = makePicture(rng, name, ed, mix.busy);
    const changes = settle(rng, pickChanges(rng, findChanges(rng, pic, ed, mix.size[0] * 0.75), mix));
    if (!best || changes.length > best.changes.length) best = { ...spec, scene: name, pic, changes };
    if (changes.length === mix.n) break;
  }
  return best;
}

/** One of a puzzle's two pictures, as { back, items }, with the changes made that belong to it. */
export function side(puzzle, which) {
  const { pic, changes = [] } = puzzle, mine = changes.filter((c) => c.on === which);
  let back = { ...pic };
  const items = pic.items.map((item, n) => ({ ...item, n }));
  for (const c of mine) { if (c.i < 0) back = changed(back, c); else items[c.i] = items[c.i] && changed(items[c.i], c); }
  return { ...back, items: items.filter(Boolean) };
}
/** Where an item's art goes, as an SVG transform. */
export function placeOf(item) {
  const [w] = THINGS[item.t].size, b = boxOf(item);
  return item.flip ? `translate(${tidy(b[0] + w * item.s)} ${tidy(b[1])}) scale(${tidy(-item.s)} ${item.s})` : `translate(${tidy(b[0])} ${tidy(b[1])}) scale(${item.s})`;
}
export const itemSVG = (item) => `<g data-n="${item.n}" transform="${placeOf(item)}"><g class="it">${render(THINGS[item.t].art, item)}</g></g>`;
/** A side of a puzzle as SVG markup, without the <svg> around it. */
export function sideSVG(pic) {
  const { layers } = SCENES[pic.scene];
  return layers.map((l, n) => (typeof l === 'string'
    ? `<g data-layer="${n}"${pic.flip ? ` transform="translate(${W} 0) scale(-1 1)"` : ''}>${render(l, pic)}</g>`
    : pic.items.filter((i) => i.layer === n).map(itemSVG).join(''))).join('');
}

// ------------------------------------------------------------ odd one out

const DECKS = { breezy: { cards: 6, size: [0.16, 1] }, easy: { cards: 9, size: [0.1, 0.8] }, medium: { cards: 12, size: [0.055, 0.42] }, tricky: { cards: 16, size: [0.035, 0.26], flips: true }, hard: { cards: 20, size: [0.02, 0.15], flips: true } };
export const ROUNDS = 5;
function makeRounds(rng, level, ed) {
  const { cards, size, flips } = DECKS[level], out = [];
  for (const { name } of rng.shuffle(library(ed).things)) {
    if (out.length === ROUNDS) break;
    const m = MEASURED.things[name], item = { t: name, x: 0, y: 0, s: 1, flip: false, at: 'stand', ...dress(rng, THINGS[name].art, THINGS[name].ink) };
    const fits = changesTo(rng, item).filter((c) => c.size / m.area >= size[0] && c.size / m.area <= size[1] && c.size > 16 && !(flips && c.k === 'flip'));
    if (!fits.length) continue;
    const { was, layer, box, ...change } = rng.pick(fits);
    out.push({ item, change: { ...change, box: box.map(tidy) }, at: rng.int(cards), flips: Array.from({ length: cards }, () => (flips && m.sided ? rng.int(2) : 0)) });
  }
  return out;
}

// ----------------------------------------------------------- hidden hounds

const HUNT = {
  breezy: { n: 3, busy: 0.3, scale: 1.05, show: [0.8, 1], decoys: 0 },
  easy: { n: 4, busy: 0.45, scale: 0.95, show: [0.6, 0.95], decoys: 0 },
  medium: { n: 5, busy: 0.65, scale: 0.86, show: [0.45, 0.85], decoys: 1 },
  tricky: { n: 6, busy: 0.8, scale: 0.78, show: [0.38, 0.75], decoys: 3 },
  hard: { n: 6, busy: 0.95, scale: 0.7, show: [0.32, 0.65], decoys: 4 },
  fiendish: { n: 7, busy: 1, scale: 0.62, show: [0.26, 0.55], decoys: 6 },
  eagle: { n: 8, busy: 1, scale: 0.55, show: [0.22, 0.46], decoys: 8 },
};
/** Dogs that could turn up in a scene. */
const dogsFor = (scene, ed, kind = 'dog') => {
  const want = words(SCENES[scene].dogs ?? 'anywhere'), own = want.includes('anywhere') ? words(SCENES[scene].of) : [];
  return library(ed).things.filter((t) => t.of.includes(kind) && (meets(t.of, want) || meets(t.of, own))).map((t) => t.name);
};
/** Scenes with somewhere for a dog to hide. A scene that says `dogs: ''` has none. */
export const dogScenes = (ed = latestEdition()) => library(ed).scenes.filter((n) => SCENES[n].dogs !== '');
export { dogsFor };

/** A picture with dogs in it, tucked in behind other things. */
function makeHunt(spec) {
  const { level, seed, ed } = spec, mix = HUNT[level];
  let best = null;
  for (let go = 0; go < 14; go++) {
    const rng = dice(`${seed}|dog|${level}|${go}`), scene = spec.scene || rng.pick(dogScenes(ed)), pic = makePicture(rng, scene, ed, mix.busy);
    const dogs = hide(rng, pic, dogsFor(scene, ed), mix, mix.n, 'dog'), decoys = mix.decoys ? hide(rng, pic, dogsFor(scene, ed, 'lookalike'), { ...mix, show: [0.4, 1] }, mix.decoys, 'decoy') : 0;
    const found = pic.items.map((i, k) => ({ i, k })).filter(({ i }) => i.dog === 'dog').map(({ i, k }) => ({ i: k, k: 'dog', box: boxOf(i, MEASURED.things[i.t].box).map(tidy) }));
    // A dog hidden later can cover one hidden earlier, so look again at the end.
    const ok = found.filter((d) => { const it = pic.items[d.i]; return seen(pic, d.i, boxOf(it), it) >= mix.show[0] * 0.85 && faceShows(pic, d.i); });
    if (!best || ok.length > best.score) best = { score: ok.length, puzzle: { ...spec, scene, pic, changes: found } };
    if (ok.length === mix.n && found.length === mix.n && dogs === mix.n && decoys >= 0) break;
  }
  return best.puzzle;
}
const faceShows = (pic, k) => { const it = pic.items[k], f = THINGS[it.t].face; return !f || seen(pic, k, boxOf(it, [f[0], f[1], f[0] + f[2], f[1] + f[3]])) >= 0.62; };
function hide(rng, pic, names, mix, n, dog) {
  if (!names.length) return 0;
  const { items } = pic;
  let deck = [], done = 0;
  for (let tries = 0; tries < n * 60 && done < n; tries++) {
    if (!deck.length) deck = rng.shuffle(names);
    const t = deck.pop(), def = THINGS[t], [w, h] = def.size, loose = mix.show[1] === 1 && rng.chance(0.4);
    // Behind something at least roughly dog-sized that stands on the ground, or out in the open on easy levels.
    const hosts = items.map((i, k) => ({ i, k })).filter(({ i }) => !i.dog && (i.at === 'stand') && THINGS[i.t].size[0] * i.s > w * mix.scale * 0.45 && THINGS[i.t].size[1] * i.s > h * mix.scale * 0.4);
    if (!hosts.length) return done;
    const { i: host, k } = rng.pick(hosts), hb = boxOf(host, MEASURED.things[host.t].box), s = tidy(mix.scale * rng.between(0.92, 1.08));
    const out = loose ? 1.02 : rng.between(0.15, 0.8), dir = rng.chance(0.5) ? 1 : -1;
    const item = { t, s, at: 'stand', layer: host.layer, dog, flip: MEASURED.things[t].sided > 0 && rng.chance(0.5), ...dress(rng, def.art, def.ink),
      x: tidy((hb[0] + hb[2]) / 2 + dir * ((hb[2] - hb[0]) / 2 - (w * s) / 2 + out * w * s)), y: tidy(rng.chance(0.35) && !loose ? hb[3] - rng.between(0, Math.max(0, hb[3] - hb[1] - h * s * 0.55)) : hb[3] - rng.between(0, 3)) };
    const b = boxOf(item);
    if (b[0] < 1 || b[2] > W - 1 || b[1] < 1 || b[3] > H - 1) continue;
    // A dog off the ground has to have something under it: enough of its feet covered that it isn't floating.
    items.splice(k, 0, item);
    const feet = [b[0], b[3] - h * s * 0.3, b[2], b[3]], show = seen(pic, k, b, item), off = hb[3] - item.y > 6;
    const fits = show >= mix.show[0] && show <= mix.show[1] && faceShows(pic, k) && (!off || seen(pic, k, feet, item) < 0.25)
      && items.every((o, j) => j === k || !o.dog || (!overlap(grow(b, 6), boxOf(o)) && (j > k || (seen(pic, j, boxOf(o), o) >= mix.show[0] && faceShows(pic, j)))));
    if (fits) done++; else items.splice(k, 1);
  }
  return done;
}

// ----------------------------------------------------------------- dailies

const dayNumber = (k) => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const places = new Map();
/** Where a day's pictures are set. They're all different, even when one round of scenes ends and the next begins part way through. */
function placesFor(key, day, many, ed, names) {
  const id = `${key}:${day}:${ed}`;
  if (!places.has(id)) { const got = []; for (let n = 0; got.length < many; n++) { const s = sceneFor(key, day * many + n, ed, names); if (!got.includes(s) || n > names.length * 3) got.push(s); } places.set(id, got); }
  return places.get(id);
}
/** The description of a day's puzzle. Every slot on a day gets a different scene while there are enough to go round. */
export function dailySpec(date, type, level) {
  const ed = editionOn(date), n = LEVELS.length, day = dayNumber(date), at = ['classic', 'mirror', 'memory', 'torch'].indexOf(type) * n + rankOf(level);
  const scene = type === 'odd' ? {} : { scene: type === 'dog' ? placesFor('dog', day, n, ed, dogScenes(ed))[rankOf(level)] : placesFor('daily', day, n * 4, ed, sceneNames(ed))[at] };
  return { type, level, seed: `daily-${date}`, ed, ...scene };
}
/** How many things there are to find. */
export const goalOf = (p) => (p.rounds ? p.rounds.length : p.changes.length);
/** Which change a tap lands on, or -1. `near` is how far outside its box still counts. When boxes overlap, the smallest wins. */
export function hit(changes, x, y, near) {
  let best = -1, least = Infinity;
  changes.forEach(({ box: b }, k) => {
    const dx = Math.max(b[0] - x, 0, x - b[2]), dy = Math.max(b[1] - y, 0, y - b[3]), d = Math.sqrt(dx * dx + dy * dy);
    const score = d > near ? Infinity : d * 1000 + (b[2] - b[0]) * (b[3] - b[1]) / 1000;
    if (score < least) { least = score; best = k; }
  });
  return best;
}
