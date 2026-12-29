// Puts scores copied from another copy of the app together with this one's. On
// an iPhone the installed app and the browser can't see each other's, so the
// clipboard carries them. Nothing here is ever lost or counted twice, however
// often it's done. What's pasted could come from anywhere, so each piece is
// rebuilt from parts the app could have made, and anything else is left out.
import { TYPES, KINDS, levelsFor, latestEdition, makePuzzle, dailySpec, goalOf } from './engine.js';
import { SCENES } from '../art/index.js';
import { bossOf } from './boss.js';
import { packPace, unpackPace, UNLOCKS } from './rewards.js';
import { BADGES } from './content.js';
import { DEFAULTS } from './store.js';

const LINE = 'Spotty Diff scores. In Spotty Diff, open Settings and tap Paste my scores.';
export const packScores = (all) => `${LINE}\n${JSON.stringify(all)}`;
export function unpackScores(text) {
  const from = text.indexOf('{');
  if (from < 0 || text.length > 2e7) return null;
  try { const x = JSON.parse(text.slice(from, text.lastIndexOf('}') + 1)); return x?.app === 'spottydiff' && x.data && typeof x.data === 'object' ? x.data : null; } catch { return null; }
}

const MOST = 24; // more things than any picture has to find
const whole = (n, max = 1e9) => Number.isInteger(n) && n >= 0 && n <= max;
const count = (n) => (whole(n) ? n : 0);
const real = (n, max = 1e9) => typeof n === 'number' && n >= 0 && n <= max;
const when = (n) => real(n, Date.now() + 1728e5);
const list = (x) => (Array.isArray(x) ? x : []);
const each = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.entries(x) : []);
const isId = (x) => typeof x === 'string' && /^\w{1,60}$/.test(x);
const utc = (k) => new Date(`${k}T00:00:00Z`);
const isDay = (k) => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && !isNaN(utc(k)) && utc(k).toISOString().slice(0, 10) === k && when(+utc(k));
const isBoss = (k) => isDay(k) && utc(k).getUTCDay() === 0;
const isKind = (v, d) => TYPES.some((x) => x.id === v) && levelsFor(v).some((l) => l.id === d);
const isSlot = (s) => { const [v, d, more] = s.split(':'); return more === undefined && isKind(v, d); };
const attempt = (fn) => { try { return fn(); } catch { return null; } };
const pace = (p) => (Array.isArray(p) && p.every((n) => whole(n, 99)) ? unpackPace(packPace(p)) : null);

function result(r) {
  if (!r || !real(r.t)) return null;
  const marks = list(r.marks);
  return { t: r.t, on: r.on === true, m: count(r.m), h: count(r.h), p: count(r.p), ...(marks.length && marks.length <= MOST && marks.every((x) => whole(x, 3)) ? { marks: marks.slice() } : {}) };
}
/** What a picture is made from, or null. */
function specOf(x) {
  if (!x || !isKind(x.type, x.level) || typeof x.seed !== 'string' || !/^[\w-]{1,60}$/.test(x.seed) || !whole(x.ed, latestEdition()) || !x.ed) return null;
  if (x.scene != null && !Object.hasOwn(SCENES, x.scene)) return null;
  if (x.only != null && !KINDS.some((k) => k.id === x.only)) return null;
  if (x.use != null && !(Array.isArray(x.use) && x.use.length && x.use.length <= MOST && x.use.every((n) => whole(n, 9999)))) return null;
  return { type: x.type, level: x.level, seed: x.seed, ed: x.ed, ...(x.scene ? { scene: x.scene } : {}), ...(x.only ? { only: x.only } : {}), ...(x.use ? { use: x.use.slice() } : {}) };
}
function record(r) {
  if (!r || !isKind(r.v, r.d) || !real(r.t) || !when(r.at)) return null;
  const out = { ...(isId(r.id) ? { id: r.id } : {}), d: r.d, v: r.v, t: r.t, m: count(r.m), h: count(r.h), p: count(r.p), at: r.at };
  if (typeof r.b === 'string' && /^[0-3]{1,24}$/.test(r.b)) out.b = r.b;
  if (typeof r.s === 'string' && Object.hasOwn(SCENES, r.s)) out.s = r.s;
  if (isDay(r.k)) out.k = r.k; else if (isBoss(r.boss)) out.boss = r.boss; else { const q = r.q && specOf(r.q); if (q && q.type === r.v && q.level === r.d) out.q = q; }
  return out;
}
function moves(log, goal) {
  const ok = (l) => Array.isArray(l) && real(l[0]) && (l[1] === 'f' ? l.length <= 5 && whole(l[2], goal - 1) && whole(l[3], 1) && whole(l[4] ?? 0, 1) : l[1] === 'm' && l.length === 4 && [l[2], l[3]].every((n) => Number.isInteger(n) && Math.abs(n) < 5000));
  return Array.isArray(log) && log.length < 5000 && log.every(ok) ? log.map((l) => l.slice()) : null;
}
/** A finished game, tap by tap. `build` makes a game's pictures, to be sure that it can be. */
function replay(x, build) {
  const spec = x && isId(x.id) && real(x.t) && specOf(x.spec), log = spec && whole(x.goal, MOST) && x.goal && moves(x.log, x.goal);
  if (!log?.length) return null;
  const out = { id: x.id, type: spec.type, level: spec.level, spec, log, goal: x.goal, t: x.t };
  return attempt(() => goalOf(build(out))) === out.goal ? out : null;
}
function openGame(x, build) {
  const dated = x?.kind === 'daily' ? isDay(x.date) && isKind(x.type, x.level) : x?.kind === 'boss' && isBoss(x.date);
  if (!x || x.done || !isId(x.id) || !(dated || ['normal', 'challenge', 'practice', 'made'].includes(x.kind)) || !real(x.t) || !whole(x.goal, MOST)) return null;
  const spec = x.kind === 'daily' ? dailySpec(x.date, x.type, x.level) : x.kind === 'boss' ? bossOf(x.date).spec : specOf(x.spec), found = list(x.found), log = moves(x.log, x.goal);
  if (!spec || (x.kind === 'made') !== !!spec.use || (x.kind === 'practice' && !spec.only) || !log) return null;
  if (found.length >= x.goal || !found.every((f) => whole(f?.n, x.goal - 1) && whole(f.how, 1)) || new Set(found.map((f) => f.n)).size !== found.length) return null;
  const rival = (r) => ({ t: r.t, pace: pace(r.pace) });
  const out = { id: x.id, kind: x.kind, type: spec.type, level: spec.level, spec, found: found.map(({ n, how }) => ({ n, how })), t: x.t, misses: count(x.misses), hints: count(x.hints), log, told: null,
    looked: list(x.looked).filter((n) => whole(n, x.goal - 1)).slice(0, MOST), noLimit: x.noLimit === true, ...(dated ? { date: x.date, replay: x.replay === true } : {}), goal: x.goal, updated: real(x.updated, Date.now()) ? x.updated : 0 };
  if (x.kind === 'challenge' && real(x.beat?.t) && x.beat.t) out.beat = { ...rival(x.beat), h: count(x.beat.h) };
  out.ghost = real(x.ghost?.t) && x.ghost.t ? { ...rival(x.ghost), ...(x.ghost.friend === true ? { friend: true } : {}) } : null;
  return attempt(() => goalOf(build(out))) === out.goal ? out : null;
}

const CHOICES = { limit: [0, 3, 5], theme: ['auto', 'day', 'paper', 'night', 'black'], accent: ['sun', 'coral', 'mint', 'sky', 'lilac'], confetti: ['spots'], marks: ['spots'] };
for (const { id } of UNLOCKS) { const [k, v] = id.split(':'); CHOICES[k].push(v); }
/** The settings in `x` that are real ones. */
export const cleanSettings = (x) => Object.fromEntries(each(x).filter(([k, v]) => Object.hasOwn(DEFAULTS, k) && (CHOICES[k] ? CHOICES[k].includes(v) : typeof v === 'boolean')));

/** Whether this game has already been finished, going by the results in `all`. */
export const finished = (x, all) => all.records.some((r) => r.id === x.id) || !!(x.kind === 'daily' ? all.daily[x.date]?.[`${x.type}:${x.level}`] : x.kind === 'boss' && all.bosses[x.date]);

/**
 * Everything in `mine`, plus whatever `theirs` adds. Both are what a backup
 * holds. `added` counts the results and unfinished games that weren't here.
 */
export function merge(mine, theirs, build = (x) => makePuzzle(x.spec)) {
  const out = { ...mine }, added = { results: 0, games: 0 };
  // Results. One of each daily and boss, because only the first finish counts.
  const same = (r) => (r.k ? `${r.k}:${r.v}:${r.d}` : r.boss ? `boss:${r.boss}` : r.id || `${r.at}:${r.t}`);
  const records = list(mine.records).slice(), seen = new Set(records.flatMap((r) => [same(r), r.id].filter(Boolean)));
  for (const r of list(theirs.records).map(record)) if (r && !seen.has(same(r)) && !seen.has(r.id)) { seen.add(same(r)); records.push(r); added.results++; }
  records.sort((a, b) => a.at - b.at);
  out.records = records.slice(-2000).map((r, i, all) => { if (i >= all.length - 20 || !r.q) return r; const { q, ...rest } = r; return rest; });

  out.daily = Object.fromEntries(Object.entries(mine.daily || {}).map(([k, x]) => [k, { ...x }]));
  for (const [k, day] of each(theirs.daily)) if (isDay(k)) for (const [s, x] of each(day)) {
    const r = isSlot(s) && result(x), was = out.daily[k]?.[s];
    if (r && (!was || (r.on && !was.on))) (out.daily[k] ||= {})[s] = r; // finished on the day is what streaks need
  }
  out.bosses = { ...mine.bosses };
  for (const [k, x] of each(theirs.bosses)) { const r = isBoss(k) && !out.bosses[k] && result(x); if (r) { delete r.on; out.bosses[k] = r; } }
  out.badges = { ...mine.badges };
  for (const [k, at] of each(theirs.badges)) if (BADGES.some((b) => b.id === k) && real(at, Date.now()) && at) out.badges[k] = Math.min(at, out.badges[k] ?? Infinity);
  out.ghosts = { ...mine.ghosts };
  for (const [s, x] of each(theirs.ghosts)) if (isSlot(s) && real(x?.t) && x.t && pace(x.pace) && !(out.ghosts[s]?.t <= x.t)) out.ghosts[s] = { t: x.t, pace: pace(x.pace) };
  out.coach = { ...mine.coach };
  for (const [k, c] of each(theirs.coach)) if (KINDS.some((t) => t.id === k) && whole(c?.n) && whole(c.ok) && !(out.coach[k] && (out.coach[k].at || 0) >= (c.at || 0))) out.coach[k] = { n: c.n, ok: c.ok, at: real(c.at, Date.now()) ? c.at : 0 };

  const films = list(mine.replays), have = new Set(films.map((x) => x.id));
  out.replays = [...films, ...list(theirs.replays).slice(0, 15).map((x) => (have.has(x?.id) ? null : replay(x, build))).filter(Boolean)];
  if (out.replays.length > 15) { const at = new Map(out.records.map((r) => [r.id, r.at])); out.replays = out.replays.sort((a, b) => (at.get(b.id) || 0) - (at.get(a.id) || 0)).slice(0, 15); }

  // Unfinished games. Of two goes at the same one, the one that got further.
  const name = (x) => (x.kind === 'daily' ? `${x.date}:${x.type}:${x.level}` : x.kind === 'boss' ? `boss:${x.date}` : x.id), games = new Map();
  // One of ours that was finished over there can still be played, but it won't count twice.
  for (const x of list(mine.games)) if (!out.records.some((r) => r.id === x.id)) games.set(name(x), finished(x, out) ? { ...x, replay: true } : x);
  for (const x of list(theirs.games).slice(0, 30).map((x) => openGame(x, build))) if (x && !finished(x, out)) { const was = games.get(name(x)); if (!was) added.games++; if (!was || x.found.length > was.found.length) games.set(name(x), x); }
  out.games = [...games.values()].sort((a, b) => (b.updated || 0) - (a.updated || 0)).slice(0, 30);

  // Dogs found are only kept as a total, so take whichever count is highest rather than add the same ones twice.
  const dogs = Math.max(count(mine.prefs?.dogs), count(theirs.prefs?.dogs), out.records.reduce((n, r) => n + (r.v === 'dog' ? (r.b || '').length : 0), 0));
  out.prefs = { ...mine.prefs, ...(dogs ? { dogs } : {}), ...(theirs.prefs?.taught === true ? { taught: true } : {}) };
  return { data: out, added };
}
