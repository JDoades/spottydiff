// What a player finds hard: the coach's memory, and the long looks in a finished
// game. No page access, so tests can check it directly.
import { KINDS } from './engine.js';

/** A hint was needed for this kind of change. */
export const asked = (coach, kind) => { const c = (coach[kind] ||= { n: 0, ok: 0 }); c.n++; c.at = Date.now(); };
/** Found unaided in practice, so it matters a little less from now on. */
export const found = (coach, kind) => { const c = coach[kind]; if (c) { c.ok++; if (c.ok % 3 === 0) c.n = Math.floor(c.n / 2); } };
/** The kinds that catch them out, worst first. Once can be a slip, twice is a habit. */
export const weakest = (coach, count = 3) => Object.entries(coach)
  .filter(([kind, c]) => c.n >= 2 && KINDS.some((k) => k.id === kind))
  .sort((a, b) => b[1].n - a[1].n || b[1].at - a[1].at).slice(0, count).map(([kind, c]) => ({ kind, n: c.n }));

// A game's log is a list of [seconds, 'f', which change, how] for something
// found and [seconds, 'm', x, y] for a wrong tap. How: 0 alone, 1 with a hint.

/** The longest looks: { at, wait, from, change, hinted }, where `at` is the place in the log. */
export function stuckMoments(log, count = 3) {
  const finds = log.map((l, at) => ({ l, at })).filter(({ l }) => l[1] === 'f');
  const gaps = finds.map(({ l, at }, k) => ({ at, wait: l[0] - (k ? finds[k - 1].l[0] : 0), from: k ? finds[k - 1].l[0] : 0, change: l[2], hinted: l[3] === 1 }));
  if (gaps.length < 3) return [];
  const usual = gaps.map((g) => g.wait).sort((a, b) => a - b)[gaps.length >> 1];
  return gaps.filter((g) => g.wait >= 15 && g.wait >= usual * 2.2).sort((a, b) => b.wait - a.wait).slice(0, count).sort((a, b) => a.at - b.at).map((g) => ({ ...g, wait: Math.floor(g.wait) }));
}
/** How each find went, in the order they were made: 0 straight off, 1 with a hint, 2 after a wrong tap, 3 after a free look. */
export function marksOf(log) {
  const out = [];
  let slip = false;
  for (const [, what, , how, looked] of log) { if (what === 'm') slip = true; else if (what === 'f') { out.push(how === 1 ? 1 : slip ? 2 : looked ? 3 : 0); slip = false; } }
  return out;
}
/** How many were found after a free look at the right area, and nothing more. */
export const looksOf = (log) => log.filter((l) => l[1] === 'f' && l[4]).length;
