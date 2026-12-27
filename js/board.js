// The pictures on screen: drawing them, zooming, the torch, and turning taps
// into places in the picture. It knows nothing about scores or rules.
import { side, sideSVG, W, H } from './engine.js';

/** Eats the click that follows a tap, which could otherwise land on something the tap has just opened. */
const eat = (e) => { e.stopPropagation(); e.preventDefault(); };
const swallow = () => { addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 400); };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const image = (src) => `<image href="${src}" width="${W}" height="${H}" preserveAspectRatio="none"/>`;
/** A puzzle's pictures as SVG markup: two of them, or just one for Hidden hounds. */
export const picturesOf = (puzzle) => (puzzle.images ? puzzle.images.map(image) : puzzle.type === 'dog' ? [sideSVG(side(puzzle, -1))] : [0, 1].map((n) => sideSVG(side(puzzle, n))));

const oval = (b, pad = 5) => ({ x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, rx: Math.max(13, (b[2] - b[0]) / 2 + pad), ry: Math.max(13, (b[3] - b[1]) / 2 + pad) });
const ring = (r, cls, fresh) => { const o = `cx="${r.x}" cy="${r.y}" rx="${r.rx}" ry="${r.ry}" transform="rotate(-6 ${r.x} ${r.y})"`; return `<g class="ring ${cls} ${fresh ? 'fresh' : ''}"><ellipse class="halo" pathLength="1" ${o}/><ellipse class="line" pathLength="1" ${o}/></g>`; };

/**
 * Puts a puzzle's pictures in `el`. on.tap({ x, y, near, px, py }) is called with
 * a place in the picture and how far off a tap can be and still count.
 */
export function makeBoard(el, puzzle, on = {}) {
  const { type } = puzzle, art = picturesOf(puzzle), single = type === 'memory' || art.length === 1, flips = (k) => type === 'mirror' && k === 1;
  const inner = (k) => `<svg class="art" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g ${flips(k) ? `transform="translate(${W} 0) scale(-1 1)"` : ''}><g class="drawn">${art[k]}</g>
    ${type === 'torch' ? `<g class="dark"><defs><radialGradient id="glow${k}"><stop offset=".72" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="dark${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g class="lit"></g><circle class="beam" r="54" cx="-99" cy="-99" fill="url(#glow${k})"/></mask></defs><rect width="${W}" height="${H}" fill="#0b0f16" mask="url(#dark${k})"/></g>` : ''}
    <g class="over"></g><g class="rings"></g><g class="slips"></g><circle class="ghost" r="7" cx="-99" cy="-99"/><path class="cross" d="M-9 0H9M0-9V9" transform="translate(-99 -99)"/></g></svg>`;
  el.innerHTML = single ? `<div class="pane" data-side="0">${art.map((_, k) => inner(k)).join('')}<i class="shutter"></i></div>` : art.map((_, k) => `<div class="pane" data-side="${k}">${inner(k)}</div>`).join('');
  el.classList.toggle('single', single);
  const panes = [...el.querySelectorAll('.pane')], svgs = [...el.querySelectorAll('.art')], view = { z: 1, x: 0, y: 0 };
  if (type === 'memory') svgs[1].classList.add('away');
  let showing = 0, cross = null, beam = null;

  // ---- zooming. Both pictures always show the same part.
  const show = (moving) => {
    view.x = clamp(view.x, 0, view.z - 1); view.y = clamp(view.y, 0, view.z - 1);
    svgs.forEach((s, k) => {
      const p = s.parentNode, x = flips(k) ? view.z - 1 - view.x : view.x;
      s.style.transform = view.z === 1 ? '' : `translate(${-x * p.clientWidth}px, ${-view.y * p.clientHeight}px) scale(${view.z})`;
      s.style.willChange = moving ? 'transform' : '';
    });
    on.zoom?.(view.z);
  };
  const zoomAbout = (k, u, v, cu, cv, z, moving) => { // keeps picture point (cu, cv) under (u, v) of pane k
    view.z = clamp(z, 1, 5);
    const x = cu * view.z - u;
    view.x = flips(k) ? view.z - 1 - x : x; view.y = cv * view.z - v;
    show(moving);
  };
  const within = (k, e) => { const r = panes[k].getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  /** From a fraction of a pane to a fraction of what's drawn in it, and on to a place in the picture. */
  const drawn = (k, u, v) => [(u + (flips(k) ? view.z - 1 - view.x : view.x)) / view.z, (v + view.y) / view.z];
  const place = (k, u, v) => { const [cu, cv] = drawn(k, u, v); return [flips(k) ? W - cu * W : cu * W, cv * H]; };
  const glide = (z, cx, cy) => {
    svgs.forEach((s) => { s.style.transition = 'transform .28s cubic-bezier(.3, .8, .3, 1)'; });
    const was = view.z; view.z = clamp(z, 1, 5);
    if (cx == null) { const mx = (view.x + 0.5) / was, my = (view.y + 0.5) / was; view.x = mx * view.z - 0.5; view.y = my * view.z - 0.5; } else { view.x = (cx / W) * view.z - 0.5; view.y = (cy / H) * view.z - 0.5; }
    show();
    setTimeout(() => svgs.forEach((s) => { s.style.transition = ''; }), 300);
  };
  const watch = new ResizeObserver(() => (el.isConnected ? show() : watch.disconnect()));
  watch.observe(panes[0]);

  // ---- the torch
  const shine = (x, y) => { beam = [x, y]; el.querySelectorAll('.beam').forEach((c) => { c.setAttribute('cx', x); c.setAttribute('cy', y); }); };
  const lit = (x, y) => beam && (x - beam[0]) ** 2 + (y - beam[1]) ** 2 < 52 ** 2;
  const mark = (sel, x, y) => el.querySelectorAll(sel).forEach((c) => (sel === '.cross' ? c.setAttribute('transform', `translate(${x} ${y})`) : (c.setAttribute('cx', x), c.setAttribute('cy', y))));

  // ---- fingers and mice
  const down = new Map();
  let pinch = null, moved = false, start = null;
  el.onpointerdown = (e) => {
    const pane = e.target.closest('.pane');
    if (!pane || e.button) return;
    e.preventDefault();
    const k = panes.indexOf(pane);
    if (!down.size) { moved = false; start = { k, x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, at: performance.now() }; }
    down.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
    try { pane.setPointerCapture(e.pointerId); } catch {}
    if (down.size === 2) {
      const [a, b] = [...down.values()], mid = { clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }, k2 = start.k;
      moved = true;
      pinch = { k: k2, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, z: view.z, c: drawn(k2, ...within(k2, mid)) };
    }
    if (cross) { cross = null; mark('.cross', -99, -99); }
  };
  el.onpointermove = (e) => {
    if (!down.has(e.pointerId)) {
      if (e.pointerType === 'mouse' && panes.length === 2) { const pane = e.target.closest('.pane'); if (pane) { const k = panes.indexOf(pane), [x, y] = place(k, ...within(k, e)); svgs.forEach((s, n) => { const c = s.querySelector('.ghost'); c.setAttribute('cx', n === k ? -99 : x); c.setAttribute('cy', y); }); } }
      return;
    }
    down.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
    if (pinch && down.size > 1) {
      const [a, b] = [...down.values()], mid = { clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 };
      return zoomAbout(pinch.k, ...within(pinch.k, mid), ...pinch.c, pinch.z * (Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d), true);
    }
    if (pinch) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) < 9) return;
    moved = true;
    if (type === 'torch') { const lift = e.pointerType === 'mouse' ? 0 : 44; shine(...place(start.k, ...within(start.k, { clientX: e.clientX, clientY: e.clientY - lift }))); }
    else if (view.z > 1) { const p = panes[start.k]; view.x = start.vx - (flips(start.k) ? -1 : 1) * (dx / p.clientWidth); view.y = start.vy - dy / p.clientHeight; show(true); }
  };
  el.onpointerup = el.onpointercancel = (e) => {
    if (!down.delete(e.pointerId) || down.size) return;
    pinch = null;
    if (moved || e.type === 'pointercancel') return show();
    if (performance.now() - start.at > 700) return;
    const { k } = start, [u, v] = within(k, e), [x, y] = place(k, u, v), per = (panes[k].clientWidth / W) * view.z;
    if (type === 'torch' && !lit(x, y)) return shine(x, y);
    swallow();
    on.tap?.({ x, y, near: Math.max(5, 22 / per), px: e.clientX, py: e.clientY });
  };
  el.onpointerleave = () => mark('.ghost', -99, -99);
  el.addEventListener('wheel', (e) => { const pane = e.target.closest('.pane'); if (!pane) return; e.preventDefault(); const k = panes.indexOf(pane), at = within(k, e); zoomAbout(k, ...at, ...drawn(k, ...at), view.z * Math.exp(-clamp(e.deltaY, -60, 60) * 0.006)); }, { passive: false });

  const api = {
    panes, el,
    get z() { return view.z; }, get showing() { return showing; },
    zoom: (by) => glide(view.z * by), whole: () => glide(1, W / 2, H / 2),
    /** Brings a box into view, close up. */
    zoomTo: (b) => glide(clamp(Math.min(W / (b[2] - b[0] + 70), H / (b[3] - b[1] + 60)), 1, 2.6), (b[0] + b[2]) / 2, (b[1] + b[3]) / 2),
    /** Rings round what's been found: [{ box, cls }]. `fresh` is the one to draw in. */
    rings(list, fresh = -1) {
      const html = list.map((r, n) => ring(oval(r.box), r.cls || '', n === fresh)).join('');
      el.querySelectorAll('.rings').forEach((g) => { g.innerHTML = html; });
      el.querySelectorAll('.lit').forEach((g) => { g.innerHTML = list.map((r) => { const o = oval(r.box, 9); return `<ellipse cx="${o.x}" cy="${o.y}" rx="${o.rx}" ry="${o.ry}" fill="#000"/>`; }).join(''); });
    },
    /** Dims all but one area, or clears it. */
    spot(b) {
      const html = b ? `<path class="dim" fill-rule="evenodd" d="M0 0H${W}V${H}H0zM${b[0] + 14} ${b[1]}H${b[2] - 14}Q${b[2]} ${b[1]} ${b[2]} ${b[1] + 14}V${b[3] - 14}Q${b[2]} ${b[3]} ${b[2] - 14} ${b[3]}H${b[0] + 14}Q${b[0]} ${b[3]} ${b[0]} ${b[3] - 14}V${b[1] + 14}Q${b[0]} ${b[1]} ${b[0] + 14} ${b[1]}z"/>` : '';
      el.querySelectorAll('.over').forEach((g) => { g.innerHTML = html; });
      if (b && type === 'torch') shine((b[0] + b[2]) / 2, (b[1] + b[3]) / 2);
    },
    slip(x, y) { el.querySelectorAll('.slips').forEach((g) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', `M${x - 6} ${y - 6}l12 12M${x + 6} ${y - 6}l-12 12`); p.setAttribute('class', 'slip'); g.append(p); setTimeout(() => p.remove(), 900); }); },
    lights() { el.classList.add('lights'); },
    shine,
    /** Memory: shuts one picture away and opens the other. The gap stops the change from jumping out. */
    async swap(quick) {
      const shutter = el.querySelector('.shutter');
      if (!shutter || shutter.classList.contains('shut')) return;
      shutter.classList.add('shut');
      await new Promise((r) => setTimeout(r, quick ? 60 : 480));
      showing = 1 - showing; svgs.forEach((s, k) => s.classList.toggle('away', k !== showing));
      shutter.classList.remove('shut');
      on.swapped?.(showing);
    },
    /** Shows one of the two pictures in both panes, for flicking between them. */
    flick(which) { panes.forEach((p, k) => { const from = art[which == null ? (single ? showing : k) : which]; p.querySelectorAll('.art .drawn').forEach((d) => { d.innerHTML = from; }); }); },
    /** Where a box's middle is on screen, in each pane that shows it. */
    onScreen(b) { return panes.map((p, k) => { const r = p.getBoundingClientRect(), x = (b[0] + b[2]) / 2 / W, u = flips(k) ? 1 - x : x; return [r.x + (u * view.z - (flips(k) ? view.z - 1 - view.x : view.x)) * r.width, r.y + (((b[1] + b[3]) / 2 / H) * view.z - view.y) * r.height]; }); },
    /** Playing by keyboard: moves a cross about the picture. */
    nudge(dx, dy) { cross = cross ? [clamp(cross[0] + dx, 0, W), clamp(cross[1] + dy, 0, H)] : [W / 2, H / 2]; mark('.cross', ...cross); if (type === 'torch') shine(...cross); if (view.z > 1) { view.x = (cross[0] / W) * view.z - 0.5; view.y = (cross[1] / H) * view.z - 0.5; show(); } },
    press() { if (cross) { const [[px, py]] = api.onScreen([cross[0], cross[1], cross[0], cross[1]]); on.tap?.({ x: cross[0], y: cross[1], near: 9, px, py }); } return !!cross; },
  };
  if (type === 'torch') shine(W / 2, H / 2);
  return api;
}
