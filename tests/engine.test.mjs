import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { THINGS, SCENES, MEASURED, EDITIONS } from '../art/index.js';
import { LEVELS, TYPES, KINDS, W, H, levelsFor, makePuzzle, dailySpec, goalOf, side, sideSVG, sceneNames, dogScenes, sceneFor, hit, seen, boxOf, latestEdition, editionOn, changed } from '../js/engine.js';
import { render } from '../js/draw.js';
import { inks } from '../js/palette.js';
import { stuckMoments, marksOf, weakest, asked, found } from '../js/coach.js';

const WANT = { breezy: 5, easy: 6, medium: 7, tricky: 8, hard: 9, fiendish: 10, eagle: 12 }, DOGS = { breezy: 3, easy: 4, medium: 5, tricky: 6, hard: 6, fiendish: 7, eagle: 8 };
const print = (p) => createHash('sha256').update(JSON.stringify(p)).digest('hex').slice(0, 12), ed = latestEdition();
const inside = (b) => b[0] < b[2] && b[1] < b[3] && b[2] > 0 && b[3] > 0 && b[0] < W && b[1] < H;

test('the same seed always makes the same picture', () => {
  for (const { id: type } of TYPES) for (const { id: level } of levelsFor(type)) { const spec = { type, level, seed: 'same', ed }; assert.equal(print(makePuzzle(spec)), print(makePuzzle(spec))); }
});

test('dailies that have been out never change', () => {
  const file = new URL('dailies.json', import.meta.url), pinned = JSON.parse(readFileSync(file, 'utf8'));
  for (const [k, sum] of Object.entries(pinned)) { const [date, type, level] = k.split('.'); assert.equal(print(makePuzzle(dailySpec(date, type, level))), sum, k); }
});

test('every scene gives every level its full number of differences', () => {
  let short = 0, all = 0;
  for (const scene of sceneNames()) for (const { id: level } of LEVELS) for (const seed of ['a', 'b']) {
    const p = makePuzzle({ type: 'classic', level, seed, scene, ed });
    all++; if (p.changes.length < WANT[level]) short++;
    assert.ok(p.changes.length >= WANT[level] - 2, `${scene} ${level} has ${p.changes.length}`);
    for (const c of p.changes) { assert.ok(inside(c.box), `${scene} ${level} ${c.k} is off the picture`); assert.ok(KINDS.some((k) => k.id === c.k)); }
    // Far enough apart that a tap can only mean one of them.
    p.changes.forEach((c, k) => { const x = (c.box[0] + c.box[2]) / 2, y = (c.box[1] + c.box[3]) / 2; assert.equal(hit(p.changes, x, y, 20), k, `${scene} ${level}`); });
  }
  assert.ok(short / all < 0.03, `${short} of ${all} are short`);
});

test('dogs are there to be found', () => {
  let short = 0, all = 0;
  for (const scene of dogScenes()) for (const { id: level } of LEVELS) {
    const p = makePuzzle({ type: 'dog', level, seed: 'dogs', scene, ed });
    all++; if (p.changes.length < DOGS[level]) short++;
    assert.ok(p.changes.length >= Math.min(3, DOGS[level] - 2), `${scene} ${level} has ${p.changes.length} dogs`);
    for (const { i } of p.changes) {
      const it = p.pic.items[i], f = THINGS[it.t].face;
      assert.match(THINGS[it.t].of, /\bdog\b/);
      assert.ok(seen(p.pic, i, boxOf(it), it) > 0.15, `${it.t} in ${scene} ${level} can’t be seen`);
      if (f) assert.ok(seen(p.pic, i, boxOf(it, [f[0], f[1], f[0] + f[2], f[1] + f[3]])) > 0.5, `${it.t}’s face in ${scene} ${level} is covered`);
    }
    assert.equal(p.pic.items.filter((i) => /\bdog\b/.test(THINGS[i.t].of)).length, p.changes.length, 'no dogs that don’t count');
  }
  assert.ok(short / all < 0.05, `${short} of ${all} are short`);
});

test('odd one out has one answer in each round', () => {
  for (const { id: level } of levelsFor('odd')) for (const seed of ['a', 'b', 'c', 'd']) {
    const p = makePuzzle({ type: 'odd', level, seed, ed });
    assert.equal(p.rounds.length, 5);
    assert.equal(new Set(p.rounds.map((r) => r.item.t)).size, 5);
    for (const r of p.rounds) { assert.ok(r.at < r.flips.length); if (r.change.k !== 'flip') assert.notEqual(render(THINGS[r.item.t].art, r.item), render(THINGS[r.item.t].art, changed(r.item, r.change))); }
  }
});

test('a day’s pictures are all in different places, and the next day’s have moved on', () => {
  const day = (d) => ['classic', 'mirror', 'memory', 'torch'].flatMap((t) => LEVELS.map((l) => dailySpec(d, t, l.id).scene)), many = Math.min(28, sceneNames().length);
  for (let d = 1; d < 32; d++) assert.equal(new Set(day(`2027-01-${String(d).padStart(2, '0')}`)).size, many, `January ${d}`);
  for (const t of ['classic', 'dog']) for (const l of LEVELS) assert.notEqual(dailySpec('2027-01-05', t, l.id).scene, dailySpec('2027-01-06', t, l.id).scene);
});

test('new games go round every scene before any comes back', () => {
  const names = sceneNames(), n = names.length, run = Array.from({ length: n * 3 }, (_, k) => sceneFor('me', k, ed));
  for (let lap = 0; lap < 3; lap++) assert.equal(new Set(run.slice(lap * n, (lap + 1) * n)).size, n);
  run.forEach((s, k) => k && assert.notEqual(s, run[k - 1]));
});

test('no two games look alike', () => {
  const seen = new Set();
  for (let k = 0; k < 120; k++) seen.add(print(makePuzzle({ type: 'classic', level: 'medium', seed: `n${k}`, scene: 'kitchen', ed }).pic));
  assert.equal(seen.size, 120);
});

test('practice sticks to one kind', () => {
  for (const { id: only } of KINDS) for (const scene of [undefined, 'coralReef', 'kitchen']) { const p = makePuzzle({ type: 'classic', level: 'medium', seed: 'try', ed, scene, only }); assert.ok(p.changes.length >= 2, `${only} has ${p.changes.length}`); assert.ok(p.changes.every((c) => c.k === only)); }
});

test('the two sides differ, and a side with nothing changed is the original', () => {
  const p = makePuzzle({ type: 'classic', level: 'hard', seed: 'sides', ed });
  assert.notEqual(sideSVG(side(p, 0)), sideSVG(side(p, 1)));
  assert.equal(sideSVG(side(p, -1)), sideSVG({ ...p.pic, items: p.pic.items.map((i, n) => ({ ...i, n })) }));
  assert.equal(goalOf(p), p.changes.length);
});

test('the art is measured, listed for offline use, and in date order', () => {
  for (const n of Object.keys(THINGS)) { assert.ok(MEASURED.things[n], `${n} needs npm run art`); for (const l of Object.values(THINGS[n].ink || {})) assert.ok(inks(l).length > 1); }
  for (const n of Object.keys(SCENES)) { assert.ok(MEASURED.scenes[n], `${n} needs npm run art`); assert.ok(SCENES[n].name, `${n} needs a name`); }
  const files = [...readFileSync(new URL('../sw.js', import.meta.url), 'utf8').match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'(.+?)'/g)].map((m) => m[1]);
  for (const f of files) if (f !== './') assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
  const index = readFileSync(new URL('../art/index.js', import.meta.url), 'utf8');
  for (const [, f] of index.matchAll(/from '\.\/(.+?)'/g)) assert.ok(files.includes(`art/${f}`), `art/${f} isn’t in sw.js`);
  EDITIONS.forEach((e, k) => k && assert.ok(e.from > EDITIONS[k - 1].from));
  assert.equal(editionOn('2020-01-01'), EDITIONS[0].n);
});

test('the coach notices long looks, slips and habits', () => {
  const log = [[4, 'f', 0, 0], [9, 'm', 5, 5], [12, 'f', 1, 0], [80, 'f', 2, 1], [84, 'f', 3, 0]];
  assert.deepEqual(marksOf(log), [0, 2, 1, 0]);
  assert.deepEqual(marksOf([[1, 'f', 0, 0, 1], [2, 'm', 5, 5], [3, 'f', 1, 0, 1], [4, 'f', 2, 1]]), [3, 2, 1]);
  assert.deepEqual(stuckMoments(log).map((s) => [s.wait, s.change, s.hinted]), [[68, 2, true]]);
  const c = {}; asked(c, 'part'); assert.deepEqual(weakest(c), []); asked(c, 'part'); assert.equal(weakest(c)[0].kind, 'part');
  for (let k = 0; k < 3; k++) found(c, 'part'); assert.deepEqual(weakest(c), []);
});
