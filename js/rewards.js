// Streaks, trophies, hat-tricks and what they unlock. All of it is worked out
// from the saved results each time, so nothing can drift or be lost separately.
// `daily` is { date: { 'classic:hard': result } }, where `on` means on the day.

const num = (k) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const key = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
const playedDays = (daily) => Object.keys(daily).filter((k) => Object.values(daily[k]).some((r) => r.on)).sort();

export const SAVER_EVERY = 7, SAVER_MAX = 2;
/**
 * Every seventh day in a streak earns a saver, two at most. Missed days use
 * them up by themselves, but only if there are enough to rescue the streak.
 */
export function streaks(daily, today) {
  let now = 0, best = 0, savers = 0, prev = null;
  const saved = [];
  const gap = (upTo) => {
    const missed = upTo - prev - 1;
    if (missed <= 0) return;
    if (missed > savers) { now = 0; return; }
    savers -= missed;
    for (let n = prev + 1; n < upTo; n++) saved.push(key(n));
  };
  for (const k of playedDays(daily)) {
    const n = num(k);
    if (prev !== null) gap(n);
    now++; best = Math.max(best, now); prev = n;
    if (now % SAVER_EVERY === 0) savers = Math.min(SAVER_MAX, savers + 1);
  }
  if (prev !== null) gap(num(today));
  return { now, best, savers, saved, toSaver: savers >= SAVER_MAX ? 0 : SAVER_EVERY - (now % SAVER_EVERY) };
}

export const CUPS = [{ id: 'bronze', days: 10 }, { id: 'silver', days: 20 }, { id: 'gold', days: 31 }];
/** Months with a daily solved on the day, oldest first. Gold takes every day of the month. */
export function trophies(daily) {
  const months = {};
  for (const k of playedDays(daily)) months[k.slice(0, 7)] = (months[k.slice(0, 7)] || 0) + 1;
  return Object.entries(months).map(([month, days]) => {
    const [y, m] = month.split('-').map(Number), all = new Date(y, m, 0).getDate();
    const next = [10, 20, all].find((n) => days < n);
    return { month, days, all, cup: days >= all ? 'gold' : days >= 20 ? 'silver' : days >= 10 ? 'bronze' : '', next: next ? next - days : 0, nextCup: next === all ? 'gold' : next === 20 ? 'silver' : next === 10 ? 'bronze' : '' };
  });
}

export const HAT = ['easy', 'medium', 'hard'];
/** Which of the three are done, in one type, on the day itself. */
export const hatOn = (daily, k, variant) => HAT.filter((d) => daily[k]?.[`${variant}:${d}`]?.on);
export function hats(daily) {
  let n = 0;
  for (const day of Object.values(daily)) for (const s of Object.keys(day)) if (s.endsWith(':easy') && HAT.every((d) => day[`${s.slice(0, -5)}:${d}`]?.on)) n++;
  return n;
}

export const UNLOCKS = [
  { id: 'accent:rose', name: 'Rose colour', how: 'Reach a 7-day streak', ok: (s) => s.best >= 7 },
  { id: 'confetti:hearts', name: 'Heart confetti', how: 'Reach a 14-day streak', ok: (s) => s.best >= 14 },
  { id: 'accent:teal', name: 'Teal colour', how: 'Win any monthly trophy', ok: (s) => s.cups >= 1 },
  { id: 'marks:hearts', name: 'Heart results', how: 'Win a silver trophy', ok: (s) => s.silver >= 1 },
  { id: 'accent:lime', name: 'Lime colour', how: 'Win a gold trophy', ok: (s) => s.gold >= 1 },
  { id: 'confetti:stars', name: 'Star confetti', how: 'Get a daily hat-trick', ok: (s) => s.hats >= 1 },
  { id: 'confetti:snow', name: 'Snow confetti', how: 'Get 5 daily hat-tricks', ok: (s) => s.hats >= 5 },
  { id: 'confetti:paws', name: 'Paw confetti', how: 'Beat a weekly boss', ok: (s) => s.bosses >= 1 },
  { id: 'marks:fruit', name: 'Fruit results', how: 'Beat 3 weekly bosses', ok: (s) => s.bosses >= 3 },
];
export function standing(daily, bosses, today) {
  const t = trophies(daily), st = streaks(daily, today), s = { best: st.best, hats: hats(daily), bosses: Object.keys(bosses).length,
    cups: t.filter((x) => x.cup).length, silver: t.filter((x) => x.cup === 'silver' || x.cup === 'gold').length, gold: t.filter((x) => x.cup === 'gold').length };
  return { ...s, streak: st, trophies: t, open: UNLOCKS.filter((u) => u.ok(s)).map((u) => u.id) };
}

// ---- the ghost: your best game at this level, or a friend's

/** When each thing but the last was found, as hundredths of the whole time. */
export function paceOf(log, t) {
  const at = (log || []).filter((l) => l[1] === 'f').map((l) => l[0]);
  return at.length > 1 && t > 0 ? at.slice(0, -1).map((x) => Math.max(0, Math.min(99, Math.round((x / t) * 100)))) : null;
}
/** How much of the picture the ghost had done after `t` seconds, from 0 to 1. */
export function ghostAt(ghost, t) {
  const x = (t / ghost.t) * 100, p = [0, ...(ghost.pace || [20, 40, 60, 80]), 100];
  if (x >= 100) return 1;
  let k = 0;
  while (p[k + 1] <= x) k++;
  return (k + (x - p[k]) / (p[k + 1] - p[k])) / (p.length - 1);
}
export const packPace = (p) => (p ? p.map((n) => String(n).padStart(2, '0')).join('') : '');
export function unpackPace(text) {
  if (!/^(\d\d){1,24}$/.test(text || '')) return null;
  const p = text.match(/../g).map(Number);
  return p.every((n, k) => !k || n >= p[k - 1]) ? p : null;
}
