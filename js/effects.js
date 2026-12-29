// Everything that moves for the joy of it. Nothing in here changes a game, and
// app.js only calls it when animations are switched on. Dailies get the big
// ones (`grand`). Other games stay quiet, so the daily feels like an occasion.

const shade = (k) => `oklch(74% .17 ${(k * 47 + 70) % 360})`;
const rand = (a, b) => a + Math.random() * (b - a);
let glyphs = null;
/** Draws an emoji small, to throw about. */
const drawn = new Map();
function emoji(text) {
  if (!drawn.has(text)) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 96; x.font = '72px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 48, 52); drawn.set(text, c); }
  return drawn.get(text);
}
/** What confetti is made of: spots, or spots with some of these mixed in. */
export const confetti = (name) => { glyphs = { hearts: ['❤️', '💛', '💙', '💜'], stars: ['⭐', '🌟', '✨'], snow: ['❄️', '⛄'], paws: ['🐾', '🦴'] }[name] || null; };
const things = (panes) => panes.map((p) => [...p.querySelectorAll('.it')]);

/** Sets out a new picture. A daily drops everything in piece by piece. Anything else fades in. Returns how long it takes. */
export function deal(panes, grand) {
  if (!grand) { panes.forEach((p) => p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' })); return 0; }
  let last = 0;
  panes.forEach((p, n) => p.animate([{ transform: 'scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: n * 90, easing: 'cubic-bezier(.2, .9, .3, 1.2)', fill: 'backwards' }));
  for (const its of things(panes)) {
    const gap = Math.min(45, 1100 / (its.length || 1));
    its.forEach((el, k) => {
      const delay = 280 + k * gap;
      el.animate([{ transform: 'translateY(-26px) scale(.2)', opacity: 0 }, { transform: 'translateY(0) scale(1.14, .88)', opacity: 1, offset: 0.6 }, { transform: 'scale(.96, 1.05)', offset: 0.8 }, { transform: 'none' }], { duration: 420, delay, easing: 'ease-out', fill: 'backwards' });
      last = Math.max(last, delay + 420);
    });
  }
  return last;
}
const HOP = [{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-5deg)', offset: 0.3 }, { transform: 'translateY(0) scale(1.08, .92)', offset: 0.6 }, { transform: 'none' }];
/** The thing that was found gives a wiggle, in every picture it's in. */
export const wiggle = (panes, n) => panes.forEach((p) => p.querySelectorAll(`[data-n="${n}"] .it`).forEach((el) => el.animate([{ transform: 'none' }, { transform: 'rotate(-9deg) scale(1.12)' }, { transform: 'rotate(8deg) scale(1.12)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' })));
/** The end of an ordinary game: everything hops, from left to right. */
export function wave(panes) {
  for (const p of panes) {
    const box = p.getBoundingClientRect();
    for (const el of p.querySelectorAll('.it')) { const r = el.getBoundingClientRect(); el.animate(HOP, { duration: 420, delay: ((r.x - box.x) / box.width) * 420, easing: 'ease-out' }); }
  }
}
/** A short puff of spots where something was found. */
export function puff(x, y, k = 0) {
  const show = overlay();
  for (let i = 0; i < 14; i++) { const a = rand(0, 6.3), v = rand(90, 260); show.bits.push({ ...scrap(x, y, Math.cos(a) * v, Math.sin(a) * v - 80, k), size: rand(5, 11), stamp: null, round: true, sink: 0, life: rand(0.35, 0.7) }); }
  show.play(true);
}

/** Draws some things from the picture small, to throw about. */
export async function stamps(svgs, px = 96) {
  return (await Promise.all(svgs.map(async ({ svg, w, h }) => {
    try {
      const img = new Image(), k = px / Math.max(w, h), c = document.createElement('canvas');
      img.src = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="0 0 ${w} ${h}">${svg}</svg>`)}`;
      await img.decode();
      c.width = c.height = px;
      c.getContext('2d').drawImage(img, (px - w * k) / 2, (px - h * k) / 2);
      return c;
    } catch { return null; }
  }))).filter(Boolean);
}

let stopShow = null;
export const stop = () => stopShow?.();

/**
 * The end of a daily. Everything that was found lights up in turn, each with a
 * note and its own confetti, then the whole picture jumps and it all goes up.
 * `spots` holds the places on screen: [[x, y], …] for each find.
 * Calls on.step(k) for each, on.burst() at the big one, and on.ready() when it's
 * time for the result, or as soon as the player taps.
 */
export function celebrate(panes, spots, pictures, on) {
  stop();
  const show = overlay(), { bits, width: w, height: h } = show, timers = [], live = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms)), move = (el, frames, opts) => { const a = el.animate(frames, opts); live.push(a); return a; };
  const pop = (x, y, many, d, v = 520) => { for (let k = 0; k < many; k++) { const a = rand(0, 6.3), s = rand(0.2, 1) * v; bits.push(scrap(x, y, Math.cos(a) * s, Math.sin(a) * s - v * 0.35, d)); } };
  const cannons = (many) => { for (const side of [0, 1]) for (let k = 0; k < many; k++) bits.push(scrap(side ? w + 10 : -10, h * rand(0.55, 0.85), (side ? -1 : 1) * rand(120, 900), -rand(500, 1450))); };
  const toss = (x, y, v) => pictures.length && bits.push({ x, y, vx: rand(-1, 1) * v * 0.6, vy: -rand(0.6, 1.2) * v, turn: rand(-0.4, 0.4), spin: rand(-6, 6), stamp: pictures[(Math.random() * pictures.length) | 0], size: rand(34, 62) });
  let at = 420;
  spots.forEach((places, k) => {
    later(at, () => {
      on.step(k);
      for (const [x, y] of places) { pop(x, y, 9, k + 1, 300); toss(x, y, 620); }
      for (const p of panes) move(p, [{ transform: 'none' }, { transform: `scale(${1.008 + k * 0.0015}) rotate(${k % 2 ? 0.4 : -0.4}deg)`, offset: 0.3 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
      show.play();
    });
    at += Math.max(130, 280 - k * 16);
  });
  const burstAt = at + 260;
  later(burstAt - 380, () => panes.forEach((p, n) => move(p, [{ transform: 'none' }, { transform: `scale(.92) rotate(${n ? 0.8 : -0.8}deg)`, offset: 0.4, easing: 'ease-in' }, { transform: `scale(1.06) rotate(${n ? -0.8 : 0.8}deg)`, offset: 0.58, easing: 'ease-out' }, { transform: 'scale(.99)', offset: 0.8 }, { transform: 'none' }], { duration: 960 })));
  later(burstAt, () => {
    on.burst();
    for (const its of things(panes)) its.forEach((el) => move(el, [{ transform: 'none' }, { transform: `translateY(${-rand(16, 46)}px) rotate(${rand(-24, 24)}deg) scale(1.2)`, offset: 0.36, easing: 'ease-in' }, { transform: 'translateY(0) scale(1.12, .86)', offset: 0.7 }, { transform: 'none' }], { duration: rand(620, 900), easing: 'ease-out' }));
    for (const p of panes) { const r = p.getBoundingClientRect(); pop(r.x + r.width / 2, r.y + r.height / 2, 70, 0, 900); for (let k = 0; k < 8; k++) toss(r.x + r.width * rand(0.15, 0.85), r.y + r.height * rand(0.3, 0.8), 1050); }
    cannons(55);
    // A hat-trick earns hats.
    if (on.hats) for (let k = 0; k < 30; k++) bits.push({ ...scrap(rand(0, w), h + rand(20, 260), rand(-120, 120), -rand(900, 1750)), stamp: emoji('🎩'), size: rand(28, 58) });
    show.play();
  });
  [[0.22, 0.2], [0.8, 0.16], [0.5, 0.1]].forEach(([x, y], k) => later(burstAt + 360 + k * 220, () => { pop(w * x, h * y, 42, k * 3 + 1, 480); show.play(); }));
  let shown = false;
  const result = () => {
    if (shown) return;
    shown = true;
    removeEventListener('click', skip, true);
    timers.forEach(clearTimeout); live.splice(0).forEach((a) => a.cancel());
    on.ready();
    cannons(45);
    show.play(true);
  };
  later(burstAt + 1150, result);
  // The tap that found the last one doesn't count, and a skip waits for its own
  // tap to finish so that it can't land on the result.
  const began = performance.now(), skip = () => performance.now() - began > 500 && later(0, result);
  addEventListener('click', skip, true);
  stopShow = () => { timers.forEach(clearTimeout); live.forEach((a) => a.cancel()); removeEventListener('click', skip, true); show.end(); stopShow = null; };
}

/**
 * The end of a weekly boss. It looms over the picture, gets hit by each thing
 * that was found, then goes up in smoke. Takes the same as celebrate, and `face`.
 */
export function slay(panes, spots, pictures, face, on) {
  stop();
  const show = overlay(), { bits, width: w, height: h } = show, rs = panes.map((p) => p.getBoundingClientRect()), timers = [], live = [];
  const x = (Math.min(...rs.map((r) => r.left)) + Math.max(...rs.map((r) => r.right))) / 2, y = (Math.min(...rs.map((r) => r.top)) + Math.max(...rs.map((r) => r.bottom))) / 2;
  const later = (ms, fn) => timers.push(setTimeout(fn, ms)), move = (el, frames, opts) => { const a = el.animate(frames, opts); live.push(a); return a; };
  const foe = document.createElement('div'), shots = [];
  foe.className = 'foe'; foe.setAttribute('aria-hidden', 'true'); foe.textContent = face;
  foe.style.cssText = `left:${x}px;top:${y}px;font-size:${Math.min(w * 0.55, h * 0.4)}px`;
  document.body.append(foe);
  const spray = (many, v, extra = {}) => { for (let k = 0; k < many; k++) { const a = rand(0, 6.3), s = rand(0.2, 1) * v; bits.push({ ...scrap(x, y, Math.cos(a) * s, Math.sin(a) * s - v * 0.3), ...extra }); } show.play(); };
  for (const p of panes) move(p, [{}, { filter: 'brightness(.4)' }], { duration: 300, fill: 'forwards' });
  move(foe, [{ transform: 'translate(-50%,-50%) scale(0) rotate(-20deg)' }, { transform: 'translate(-50%,-50%) scale(1.15)', offset: 0.7 }, { transform: 'translate(-50%,-50%)' }], { duration: 460, easing: 'ease-out' });
  let at = 620;
  spots.forEach((places, k) => {
    const [fx, fy] = places[0];
    later(at, () => {
      const n = pictures.length ? Object.assign(document.createElement('canvas'), { width: 96, height: 96 }) : document.createElement('b');
      if (pictures.length) n.getContext('2d').drawImage(pictures[k % pictures.length], 0, 0);
      n.className = 'shot'; shots.push(n); document.body.append(n);
      const fly = move(n, [{ transform: `translate(${fx - 24}px,${fy - 24}px)` }, { transform: `translate(${x - 24}px,${y - 24}px) scale(1.7) rotate(${k % 2 ? 60 : -60}deg)` }], { duration: 190, easing: 'ease-in' });
      fly.onfinish = fly.oncancel = () => n.remove();
      later(190, () => {
        on.step(k); spray(12, 420, { fill: shade(k + 1) });
        const s = 1 - ((k + 1) / spots.length) * 0.4, lean = k % 2 ? 9 : -9;
        move(foe, [{ transform: `translate(${lean * 2 - 50}%,-54%) scale(${s * 0.86}) rotate(${lean * 1.6}deg)`, filter: 'brightness(2.2)' }, { transform: `translate(-50%,-50%) scale(${s})`, filter: 'none' }], { duration: 210, easing: 'ease-out', fill: 'forwards' });
      });
    });
    at += Math.max(140, 270 - k * 14);
  });
  later(at + 260, () => move(foe, [{ transform: 'translate(-50%,-50%) scale(.6)' }, { transform: 'translate(-46%,-50%) scale(.75) rotate(8deg)' }, { transform: 'translate(-54%,-50%) scale(.9) rotate(-8deg)' }, { transform: 'translate(-50%,-50%) scale(1.5)', filter: 'brightness(3)' }], { duration: 420, fill: 'forwards' }));
  later(at + 680, () => {
    foe.remove(); on.burst();
    live.splice(0).forEach((a) => a.cancel());
    spray(170, 1150); spray(12, 700, { stamp: emoji('💥'), size: 44 });
    for (const side of [0, 1]) for (let k = 0; k < 60; k++) bits.push(scrap(side ? w + 10 : -10, h * rand(0.5, 0.85), (side ? -1 : 1) * rand(120, 900), -rand(500, 1450)));
    for (const its of things(panes)) its.forEach((el) => move(el, HOP, { duration: rand(420, 700), easing: 'ease-out' }));
  });
  let shown = false;
  const tidy = () => { removeEventListener('click', skip, true); timers.forEach(clearTimeout); live.splice(0).forEach((a) => a.cancel()); foe.remove(); shots.forEach((n) => n.remove()); };
  const result = () => { if (shown) return; shown = true; tidy(); on.ready(); show.play(true); };
  later(at + 1950, result);
  const began = performance.now(), skip = () => performance.now() - began > 500 && later(0, result);
  addEventListener('click', skip, true);
  stopShow = () => { tidy(); show.end(); stopShow = null; };
}

/** Confetti that keeps falling behind a daily's result for as long as it's open, with things from the picture among it. */
export function rain(sheet, pictures) {
  const css = getComputedStyle(sheet), pad = (side) => parseFloat(css[`padding${side}`]), s = stage(0, 0), { el, bits } = s;
  const fit = () => {
    const w = sheet.clientWidth, h = sheet.clientHeight;
    if (!w || (w === s.width && h === s.height)) return;
    s.resize(w, h);
    // Sticks to the top of the sheet, taking up no room, however it's scrolled.
    el.style.cssText = `top:${-pad('Top')}px;width:${w}px;height:${h}px;margin:${-pad('Top')}px ${-pad('Right')}px ${pad('Top') - h}px ${-pad('Left')}px`;
  };
  el.className = 'rain';
  fit();
  sheet.prepend(el);
  const watch = new ResizeObserver(() => (el.isConnected ? fit() : watch.disconnect()));
  watch.observe(sheet);
  let drip = 0;
  s.alpha = 0.55;
  s.each = (dt) => {
    if ((drip -= dt) > 0 || bits.length > 80) return;
    drip = 0.12;
    const b = { ...scrap(rand(0, s.width), -30, rand(-30, 30), 80), sink: rand(70, 150) };
    bits.push(pictures.length && Math.random() < 0.2 ? { ...b, stamp: pictures[(Math.random() * pictures.length) | 0], size: rand(26, 44), spin: rand(-1.5, 1.5), turn: rand(-0.5, 0.5) } : b);
  };
  s.play();
}

/** One piece of confetti. `sink` is how fast it ends up falling. */
const scrap = (x, y, vx, vy, d) => ({ x, y, vx, vy, turn: rand(0, 6), spin: rand(-6, 6), flip: rand(0, 6), size: rand(7, 14), long: rand(0.5, 1.1), round: Math.random() < 0.55, ...(glyphs && Math.random() < 0.45 ? { stamp: emoji(glyphs[(Math.random() * glyphs.length) | 0]), size: rand(16, 28) } : {}), fill: shade(d || (Math.random() * 9) | 0), drag: rand(0.6, 1.5), sink: 260 });
/** A see-through layer over the whole app. */
function overlay() {
  const s = stage(innerWidth, innerHeight);
  s.el.className = 'show';
  document.body.append(s.el);
  return s;
}
/** A canvas, and whatever's flying about on it. */
function stage(width, height) {
  const el = document.createElement('canvas'), x = el.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), bits = [];
  el.setAttribute('aria-hidden', 'true');
  let last = 0, frame = 0, over = false;
  const s = {
    el, bits, width, height, alpha: 1, each: null,
    resize(w, h) { s.width = w; s.height = h; el.width = w * dpr; el.height = h * dpr; },
    end() { cancelAnimationFrame(frame); frame = 0; el.remove(); },
    play(final) { over ||= !!final; if (!frame) { last = 0; frame = requestAnimationFrame(draw); } },
  };
  const draw = (now) => {
    frame = 0;
    if (!el.isConnected) return;
    const dt = Math.min(0.033, (now - (last || now)) / 1000);
    last = now;
    s.each?.(dt);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, el.width, el.height);
    for (let k = bits.length; k--;) {
      const b = bits[k];
      b.vy += (b.sink ? 1150 : b.stamp ? 1500 : 500) * dt;
      if (b.sink) { b.vx -= b.vx * b.drag * dt; if (b.vy > b.sink) b.vy -= (b.vy - b.sink) * Math.min(1, 5 * dt) + 1150 * dt; b.flip += 9 * dt; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.turn += b.spin * dt;
      if (b.life) b.life = Math.max(1e-6, b.life - dt);
      if (b.y > s.height + 60 || b.life < 0.01) { bits.splice(k, 1); continue; }
      x.globalAlpha = s.alpha * (b.life ? Math.min(1, b.life / 0.3) : 1);
      x.setTransform(dpr, 0, 0, dpr, b.x * dpr, b.y * dpr); x.rotate(b.turn);
      if (b.stamp) x.drawImage(b.stamp, -b.size / 2, -b.size / 2, b.size, b.size);
      else {
        x.fillStyle = b.fill;
        if (b.round) { x.beginPath(); x.arc(0, 0, b.size * 0.42, 0, 7); x.fill(); } else { x.scale(1, Math.cos(b.flip)); x.fillRect(-b.size / 2, (-b.size * b.long) / 2, b.size, b.size * b.long); }
      }
    }
    if (bits.length || s.each) frame = requestAnimationFrame(draw); else if (over) s.end();
  };
  s.resize(width, height);
  return s;
}

/** Runs a time up from nothing. */
export function countUp(el, to, fmt) {
  const start = performance.now(), ms = 900;
  const tick = (now) => { const k = Math.min(1, (now - start) / ms); el.textContent = fmt(to * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(tick); else el.textContent = fmt(to); };
  tick(start);
}
