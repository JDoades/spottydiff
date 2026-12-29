import test from 'node:test';
import assert from 'node:assert/strict';
import { merge, packScores, unpackScores, cleanSettings } from '../js/merge.js';
import { makePuzzle, goalOf, dailySpec, TYPES } from '../js/engine.js';
import { bossOf } from '../js/boss.js';

const rec = (id, at, more = {}) => ({ id, d: 'easy', v: 'classic', t: 100, m: 0, h: 0, p: 0, b: '000000', at, ...more });
const day = (t, on = true) => ({ t, on, m: 0, h: 0, p: 2, marks: [0, 1, 2, 3] });
const none = () => ({ records: [], daily: {}, badges: {}, bosses: {}, ghosts: {}, coach: {}, replays: [], games: [], prefs: {} });
const spec = (type = 'classic', more = {}) => ({ type, level: 'easy', seed: 'merge', ed: 1, ...more });
const open = (s, more = {}) => ({ id: '1', kind: 'normal', type: s.type, level: s.level, spec: s, goal: goalOf(makePuzzle(s)), found: [{ n: 0, how: 0 }], t: 5, misses: 1, hints: 0, log: [[1, 'm', 4, -5], [2.5, 'f', 0, 0, 1]], told: null, looked: [0], noLimit: false, ghost: null, updated: 5, ...more });
const copy = (x) => JSON.parse(JSON.stringify(x));

test('results add up in order, once each', () => {
  const a = { ...none(), records: [rec('a', 1), rec('c', 3)] }, b = { ...none(), records: [rec('b', 2, { s: 'park', q: spec() }), rec('c', 3)] };
  const { data, added } = merge(a, b);
  assert.deepEqual(data.records.map((r) => r.id), ['a', 'b', 'c']); assert.equal(added.results, 1); assert.deepEqual(data.records[1], b.records[0]);
  assert.deepEqual(merge(data, b).data, data, 'again changes nothing'); assert.equal(merge(data, b).added.results, 0);
  assert.deepEqual(merge(b, a).data.records.map((r) => r.id), ['a', 'b', 'c'], 'either way round');
  assert.equal(a.records.length, 2, 'and what came in is left alone');
});
test('the same daily finished in both counts once, and finishing it on the day wins', () => {
  const k = '2026-03-01', a = { ...none(), records: [rec('a', 1, { k })], daily: { [k]: { 'classic:easy': day(100, false) } } }, b = { ...none(), records: [rec('b', 2, { k })], daily: { [k]: { 'classic:easy': day(90), 'dog:easy': day(20) }, '2026-03-02': { 'odd:hard': day(50) } } };
  const { data } = merge(a, b);
  assert.equal(data.records.length, 1); assert.deepEqual(data.daily[k]['classic:easy'], day(90)); assert.equal(Object.keys(data.daily[k]).length, 2); assert.equal(data.daily['2026-03-02']['odd:hard'].t, 50); assert.equal(a.daily[k]['classic:easy'].on, false);
});
test('bosses, badges, ghosts and dogs', () => {
  const pace = [1, 2, 30], a = { ...none(), bosses: { '2026-03-01': day(9) }, badges: { first: 50 }, ghosts: { 'classic:easy': { t: 50, pace } }, prefs: { dogs: 4, key: 'mine' } }, b = { ...none(), bosses: { '2026-03-01': day(1), '2026-03-08': day(2), '2026-03-09': day(3) }, badges: { first: 20, ten: 30, madeUp: 1 }, ghosts: { 'classic:easy': { t: 60, pace }, 'dog:easy': { t: 5, pace } }, prefs: { dogs: 9, key: 'theirs' } };
  const { data } = merge(a, b);
  assert.equal(data.bosses['2026-03-01'].t, 9); assert.deepEqual(Object.keys(data.bosses), ['2026-03-01', '2026-03-08']); assert.deepEqual(data.badges, { first: 20, ten: 30 }); assert.equal(data.ghosts['classic:easy'].t, 50); assert.equal(data.ghosts['dog:easy'].t, 5); assert.deepEqual(data.prefs, { dogs: 9, key: 'mine' });
  assert.equal(merge({ ...none(), records: [rec('a', 1, { v: 'dog', b: '000' })], prefs: { dogs: 3 } }, { ...none(), records: [rec('b', 2, { v: 'dog', b: '0000' })], prefs: { dogs: 4 } }).data.prefs.dogs, 7);
});
test('unfinished games and replays come across whole', () => {
  for (const { id } of TYPES) {
    const x = open(spec(id)), { data, added } = merge(none(), copy({ ...none(), games: [x], replays: [{ id: 'r', type: id, level: 'easy', spec: x.spec, log: x.log, goal: x.goal, t: 9 }] }));
    assert.equal(added.games, 1, id); assert.deepEqual(data.games[0], x); assert.equal(data.replays.length, 1);
  }
  const k = '2026-03-01', d = dailySpec(k, 'mirror', 'hard'), b = bossOf(k).spec, both = [open(d, { id: 'd', kind: 'daily', date: k, replay: false }), open(b, { id: 'b', kind: 'boss', date: k, replay: false })];
  assert.deepEqual(merge(none(), copy({ ...none(), games: both })).data.games, both);
  const p = open(spec()), more = { ...p, found: [{ n: 0, how: 0 }, { n: 1, how: 1 }] };
  for (const [x, y] of [[p, more], [more, p]]) assert.equal(merge({ ...none(), games: [x] }, { ...none(), games: [y] }).data.games[0].found.length, 2, 'the one that got further');
  assert.equal(merge({ ...none(), games: [p] }, { ...none(), records: [rec('1', 9)] }).data.games.length, 0, 'finished over there');
  assert.equal(merge({ ...none(), games: [both[0]] }, { ...none(), daily: { [k]: { 'mirror:hard': day(5) } } }).data.games[0].replay, true, 'ours stays, but won’t count twice');
});
test('a tampered paste can’t get anything odd in', () => {
  const bad = '<img src=x onerror=alert(1)>', s = spec(), film = { id: 'r', spec: s, goal: goalOf(makePuzzle(s)), t: 1, log: [[1, 'f', 0, 0]] };
  const theirs = { records: [rec(bad, 1, { d: bad }), rec('x', 1, { v: bad }), rec('y', 1, { t: bad }), rec('z', 1, { b: bad, k: bad, s: bad, q: { ...s, seed: bad }, extra: bad }), null, 5, rec('later', Date.now() * 2)], daily: { [bad]: { 'classic:easy': day(1) }, '2026-02-31': { 'classic:easy': day(1) }, '2999-01-01': { 'classic:easy': day(1) }, '2026-03-01': { [bad]: day(1), 'classic:easy': { t: bad }, 'classic:easy:x': day(1), 'classic:hard': { ...day(1), marks: [bad] } } },
    badges: { [bad]: 1, first: bad }, bosses: { [bad]: day(1) }, ghosts: { [bad]: { t: 1 }, 'classic:easy': { t: 1, pace: [bad] }, 'dog:easy': { t: 1, pace: [50, 2] } }, coach: { [bad]: { n: 1, ok: 1 } }, replays: [{ ...film, log: [[1, 'f', bad, 0]] }, { ...film, spec: { ...s, scene: bad } }, { ...film, goal: 20 }],
    games: [open(s, { id: bad }), open(s, { id: 'k', kind: bad }), open(s, { kind: 'photo', images: [bad] }), open(s, { found: [{ n: bad, how: 0 }] }), open(s, { found: [{ n: 0, how: 0 }, { n: 0, how: 0 }] }), open(s, { goal: 20 }), open(s, { kind: 'daily', date: bad }), open(s, { spec: { ...s, seed: bad } }), open(s, { spec: { ...s, scene: 'constructor' } }), open(s, { spec: { ...s, ed: 99 } }), open(s, { id: 'ok', extra: bad, told: bad })], prefs: { type: bad, taught: bad, dogs: bad } };
  const evil = JSON.parse('{"daily":{"__proto__":{"classic:easy":{"t":1}}},"ghosts":{"__proto__":{"t":1}},"coach":{"__proto__":{"n":1,"ok":1}}}');
  const { data } = merge(none(), copy(theirs));
  assert.ok(!JSON.stringify(data).includes('<')); assert.deepEqual(data.records.map((r) => r.id).filter(Boolean), ['z']); assert.deepEqual(data.games.map((x) => x.id), ['ok']); assert.deepEqual(Object.keys(data.daily), ['2026-03-01']); assert.deepEqual([data.replays, data.ghosts, data.prefs], [[], {}, {}]);
  assert.deepEqual(merge(none(), evil).data, none()); assert.equal({}.t, undefined);
  for (const junk of [{}, { records: 5, daily: [], games: 'x', badges: null, prefs: 3 }]) assert.deepEqual(merge(none(), junk).data, none());
  assert.deepEqual(cleanSettings({ timer: true, sounds: bad, marks: '__proto__', accent: 'rose', limit: 3, theme: bad, other: 1 }), { timer: true, accent: 'rose', limit: 3 }); assert.deepEqual(cleanSettings(null), {});
});
test('it survives being copied, with words around it', () => {
  const all = { app: 'spottydiff', v: 1, data: { ...none(), records: [rec('a', 1)] } };
  assert.deepEqual(unpackScores(`hello\n${packScores(all)}\n`), all.data);
  for (const x of ['', 'milk', '{', '{"app":"spottydiff"}', '{"app":"9x9","data":{}}', '[1]', 'null']) assert.equal(unpackScores(x), null);
});
