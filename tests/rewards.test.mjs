import test from 'node:test';
import assert from 'node:assert/strict';
import { streaks, trophies, hats, hatOn, standing, paceOf, ghostAt, packPace, unpackPace, UNLOCKS } from '../js/rewards.js';
import { bossDay, bossOf } from '../js/boss.js';
import { yearIn, yearsPlayed, facts } from '../js/review.js';
import { makePuzzle, goalOf, TYPES } from '../js/engine.js';
import { LESSONS } from '../js/content.js';

const on = { 'classic:easy': { on: true, t: 1 } }, days = (month, list) => Object.fromEntries(list.map((d) => [`${month}-${String(d).padStart(2, '0')}`, on])), to = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
test('streak savers cover missed days, two at most', () => {
  assert.deepEqual(streaks({}, '2026-03-10'), { now: 0, best: 0, savers: 0, saved: [], toSaver: 7 });
  let s = streaks(days('2026-03', to(1, 6)), '2026-03-08'); assert.equal(s.now, 0, 'no saver yet'); assert.equal(s.best, 6);
  s = streaks(days('2026-03', to(1, 6)), '2026-03-07'); assert.equal(s.now, 6, 'today isn’t missed until it’s over');
  s = streaks(days('2026-03', to(1, 7)), '2026-03-09'); assert.equal(s.now, 7); assert.equal(s.savers, 0); assert.deepEqual(s.saved, ['2026-03-08']);
  s = streaks(days('2026-03', to(1, 28)), '2026-03-28'); assert.equal(s.savers, 2); assert.equal(s.toSaver, 0);
  s = streaks(days('2026-03', to(1, 21)), '2026-03-25'); assert.equal(s.now, 0); assert.equal(s.savers, 2, 'not wasted on a streak they can’t save');
  s = streaks({ ...days('2026-03', to(26, 31)), ...days('2026-04', [1]) }, '2026-04-01'); assert.equal(s.now, 7, 'across a month and the clocks changing');
  assert.equal(streaks({ '2026-03-01': { 'classic:easy': { on: false } } }, '2026-03-01').now, 0, 'late ones don’t count');
});
test('trophies, hat-tricks and what they unlock', () => {
  const t = trophies({ ...days('2026-02', to(1, 28)), ...days('2026-03', to(1, 28)), ...days('2026-04', to(1, 10)), ...days('2026-05', [4]) });
  assert.deepEqual(t.map((x) => x.cup), ['gold', 'silver', 'bronze', '']); assert.deepEqual(t.map((x) => x.next), [0, 3, 10, 9]);
  const day = (o) => ({ '2026-01-01': Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { on: v }])) });
  assert.equal(hats(day({ 'dog:easy': true, 'dog:medium': true, 'dog:hard': true })), 1);
  assert.equal(hats(day({ 'dog:easy': true, 'dog:medium': true, 'dog:hard': false })), 0); assert.equal(hats(day({ 'dog:easy': true, 'odd:medium': true, 'dog:hard': true })), 0);
  assert.equal(hatOn(day({ 'dog:easy': true, 'dog:hard': true }), '2026-01-01', 'dog').length, 2);
  assert.equal(new Set(UNLOCKS.map((u) => u.id)).size, UNLOCKS.length); assert.deepEqual(standing({}, {}, '2026-01-01').open, []); assert.ok(standing({}, { a: 1 }, '2026-01-01').open.includes('confetti:paws'));
});
test('the ghost keeps the pace of the game it came from', () => {
  const pace = paceOf([[10, 'f', 0, 0], [12, 'm', 3, 3], [20, 'f', 1, 0], [90, 'f', 2, 0], [100, 'f', 3, 0]], 100); assert.deepEqual(pace, [10, 20, 90]);
  const g = { t: 100, pace }; assert.equal(ghostAt(g, 0), 0); assert.equal(ghostAt(g, 10), 0.25); assert.equal(ghostAt(g, 55), 0.625); assert.equal(ghostAt(g, 100), 1);
  assert.equal(ghostAt({ t: 60, pace: null }, 30), 0.5); assert.equal(ghostAt({ t: 9, pace: [0, 0, 0] }, 0), 0.75); assert.equal(paceOf([], 9), null);
  assert.deepEqual(unpackPace(packPace(pace)), pace); for (const bad of ['', undefined, '123', 'xx', '9901']) assert.equal(unpackPace(bad), null);
});
test('a boss is the same for everyone, all week', () => {
  assert.equal(bossDay(new Date(2026, 11, 28)), '2026-12-27'); assert.equal(bossDay(new Date(2026, 11, 27)), '2026-12-27'); assert.equal(bossDay(new Date(2027, 0, 2, 23, 59)), '2026-12-27');
  assert.deepEqual(bossOf('2026-12-27').spec, { type: 'classic', level: 'eagle', seed: 'boss-2026-12-27', ed: 1, scene: 'savannaWaterhole' });
  for (let n = 0; n < 40; n++) { const b = bossOf(new Date(Date.UTC(2026, 11, 27 + n * 7)).toISOString().slice(0, 10)); assert.equal(goalOf(makePuzzle(b.spec)), b.type === 'dog' ? 8 : 12, b.k); }
});
test('every game has a lesson, with something to say', () => {
  for (const { id } of TYPES) { const p = makePuzzle({ type: id, level: 'breezy', ed: 1, ...LESSONS[id].spec }); assert.ok(goalOf(p) > LESSONS[id].says.length); if (p.changes && id !== 'dog') assert.ok(p.changes.every((c) => ['gone', 'colour', 'swap', 'size'].includes(c.k))); }
});
test('a year adds up', () => {
  const at = (m) => +new Date(2026, m, 5), rs = [{ d: 'easy', v: 'dog', t: 50, m: 0, h: 0, at: at(0), k: '2026-01-05' }, { d: 'easy', v: 'dog', t: 40, m: 1, h: 0, at: at(3) }, { d: 'hard', v: 'odd', t: 9, m: 0, h: 0, at: +new Date(2025, 3, 3) }], y = yearIn(2026, rs, days('2026-01', [4, 5]));
  assert.deepEqual(yearsPlayed(rs), [2026, 2025]); assert.equal(y.n, 2); assert.equal(y.clean, 1); assert.equal(y.best, 40); assert.equal(y.streak, 2); assert.equal(y.type, 'Hidden hounds'); assert.equal(y.months[3], 1); assert.ok(facts(y, String).every((f) => f[1]));
});
