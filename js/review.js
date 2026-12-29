// A year of pictures: the numbers, and the picture of them to share. The sums
// don't touch the page, so tests can check them directly.
import { LEVELS, TYPES } from './engine.js';
import { streaks } from './rewards.js';

const most = (list) => {
  const n = {};
  for (const x of list) n[x] = (n[x] || 0) + 1;
  return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0];
};
/** Years with something to show, newest first. */
export const yearsPlayed = (records) => [...new Set(records.map((r) => new Date(r.at).getFullYear()))].sort((a, b) => b - a);

/** `daily` is { date: { slot: result } }, where `on` marks one solved on the day. */
export function yearIn(year, records, daily) {
  const rs = records.filter((r) => new Date(r.at).getFullYear() === year), months = new Array(12).fill(0);
  for (const r of rs) months[new Date(r.at).getMonth()]++;
  const mine = Object.fromEntries(Object.entries(daily).filter(([k]) => k.startsWith(`${year}-`)));
  const days = Object.keys(mine).filter((k) => Object.values(mine[k]).some((x) => x.on)), streak = streaks(mine, `${year}-12-31`).best;
  const diff = most(rs.map((r) => r.d)), times = rs.filter((r) => r.d === diff).map((r) => r.t);
  return { year, n: rs.length, time: rs.reduce((a, r) => a + r.t, 0), clean: rs.filter((r) => !r.m && !r.h).length, months, streak,
    dailies: rs.filter((r) => r.k).length, days: days.length, type: TYPES.find((v) => v.id === most(rs.map((r) => r.v)))?.name,
    usual: LEVELS.find((l) => l.id === diff)?.name, best: times.length ? Math.min(...times) : 0 };
}

const spell = (s) => (s >= 36000 ? `${Math.round(s / 3600)} hours` : s >= 3600 ? `${(s / 3600).toFixed(1)} hours` : `${Math.max(1, Math.round(s / 60))} min`);
/** What goes on the picture: a big number, then six more. */
export const facts = (y, fmt) => [
  ['Time played', spell(y.time)], ['No wrong taps or hints', `${y.clean}`], ['Dailies finished', `${y.dailies}`],
  ['Longest streak', `${y.streak} ${y.streak === 1 ? 'day' : 'days'}`], ['Favourite game', y.type], [`Best ${y.usual}`, fmt(y.best)],
];
export const spoken = (y, fmt) => `${y.year} in spot the difference. ${y.n} ${y.n === 1 ? 'picture' : 'pictures'} finished. ${facts(y, fmt).map(([a, b]) => `${a}: ${b}`).join('. ')}.`;

export const WIDTH = 1080, HEIGHT = 1350;
export const LENGTH = 3600; // how long it takes to play out, in ms
const load = async () => { try { await Promise.all([400, 700, 800].map((w) => document.fonts.load(`${w} 40px 'Atkinson Next'`))); } catch {} };

/** One moment of it, `ms` in. Leave `ms` out for the finished picture. */
function draw(x, y, { hue, site, fmt, soFar, pictures = [] }, ms = Infinity) {
  const W = WIDTH, H = HEIGHT, pad = 84, half = (W - pad * 2) / 2;
  /** From 0 to 1, starting at `from` and taking `len`. `bounce` overshoots a little. */
  const part = (from, len) => { const k = Math.min(1, Math.max(0, (ms - from) / len)); return 1 - (1 - k) ** 3; };
  const bounce = (from, len) => { const k = Math.min(1, Math.max(0, (ms - from) / len)); return k && 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; };
  const font = (size, weight = 700) => (x.font = `${weight} ${size}px 'Atkinson Next', system-ui, sans-serif`);
  /** Shrinks to fit, so long names and big numbers stay inside. */
  const write = (text, px, py, size, weight, room = W - pad * 2) => { font(size, weight); while (x.measureText(text).width > room && size > 20) font((size -= 2), weight); x.fillText(text, px, py); };
  /** Fades in while sliding up into place. */
  const enter = (from, fn) => { const k = part(from, 420); if (!k) return; x.save(); x.globalAlpha = k; x.translate(0, (1 - k) * 46); fn(); x.restore(); };
  const soft = '#6a6470', ink = '#2b2a33', blot = (n) => `oklch(84% .12 ${(hue + n * 52) % 360})`;
  x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.fillStyle = '#fbf4ea'; x.fillRect(0, 0, W, H);
  // Things from the pictures, each on a spot of its own. They sway a little on screen.
  [[930, 120, 150], [700, 236, 92], [905, 372, 118], [1030, 262, 60], [742, 398, 62], [800, 92, 46]].forEach(([cx, cy, size], n) => {
    const k = bounce(n * 130, 520);
    if (k <= 0) return;
    x.fillStyle = blot(n); x.beginPath(); x.arc(cx, cy, size * k, 0, 7); x.fill();
    const p = pictures[n];
    if (p) { x.save(); x.translate(cx, cy); if (ms < Infinity) x.rotate(0.07 * Math.sin(ms / 420 + n * 1.7)); const s = size * 1.36 * k; x.drawImage(p, -s / 2, -s / 2, s, s); x.restore(); }
  });
  enter(100, () => { x.fillStyle = ink; write(`My ${y.year} in`, pad, 118, 58, 700, 560); write('spot the difference', pad, 182, 58, 700, 520); if (soFar) { x.fillStyle = soft; write('So far', pad, 234, 36, 400); } });
  enter(350, () => {
    const size = (font(290, 800), Math.min(290, (290 * 540) / x.measureText(y.n.toLocaleString()).width)), k = 1 + 0.07 * Math.sin(Math.PI * part(1500, 380));
    x.fillStyle = ink; x.save(); x.translate(pad - 8, 455); x.scale(k, k); font(size, 800); x.fillText(Math.round(y.n * part(450, 1150)).toLocaleString(), 0, 0); x.restore();
    write(y.n === 1 ? 'picture finished' : 'pictures finished', pad, 520, 54, 700, 560);
  });
  // One bar a month.
  const max = Math.max(1, ...y.months), bw = (W - pad * 2) / 12, base = 716;
  y.months.forEach((n, m) => {
    const k = bounce(1300 + m * 70, 460), h = Math.max(0, (n ? Math.max(14, (n / max) * 140) : 6) * k), bx = pad + m * bw;
    if (!h) return;
    x.fillStyle = n ? `oklch(78% .15 ${(hue + m * 30) % 360})` : '#2b2a3322';
    x.beginPath(); x.roundRect(bx + 8, base - h, bw - 16, h, Math.min(10, h / 2)); x.fill();
    x.fillStyle = soft; font(28, 400); x.textAlign = 'center'; x.fillText('JFMAMJJASOND'[m], bx + bw / 2, base + 38); x.textAlign = 'left';
  });
  facts(y, fmt).forEach(([name, value], n) => enter(2000 + n * 130, () => {
    const px = pad + (n % 2) * (half + 12), py = 838 + (n >> 1) * 112;
    x.fillStyle = ink; write(value, px, py, 58, 750, half - 24);
    x.fillStyle = soft; write(name, px, py + 40, 32, 400, half - 24);
  }));
  // Where to play it, in a strip of its own that nobody can miss.
  const up = part(2750, 520), top = H - 210 * up;
  x.fillStyle = `oklch(84% .155 ${hue})`; x.fillRect(0, top, W, 210);
  x.fillStyle = ink; x.textAlign = 'center';
  write('Play Spotty Diff free at', W / 2, top + 66, 38, 400);
  const pulse = 1 + 0.06 * Math.sin(Math.PI * part(3200, 400));
  x.save(); x.translate(W / 2, top + 158); x.scale(pulse, pulse); write(site, 0, 0, 104, 800, W - 120); x.restore();
}
/** The finished picture, 1080 by 1350, which suits both messages and social posts. */
export async function picture(y, opts) {
  await load();
  const c = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
  draw(c.getContext('2d'), y, opts);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
/** Plays it out on a canvas, then keeps the things swaying for as long as it's on show. */
export async function play(canvas, y, opts, moving) {
  await load();
  const x = canvas.getContext('2d');
  if (!moving) return draw(x, y, opts);
  let start = 0, last = 0;
  const tick = (now) => {
    if (!canvas.isConnected) return;
    start ||= now;
    const ms = now - start;
    // Swaying needs far fewer frames than the opening.
    if (ms < LENGTH + 200 || now - last > 60) { last = now; draw(x, y, opts, ms); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
