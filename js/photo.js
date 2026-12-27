// Makes a puzzle from somebody's own photo. It all happens on the phone: the
// photo is drawn twice, and a few small patches of one copy or the other are
// tinted, turned, stretched or painted out.
const W = 1000, H = 750, K = W / 400; // twice the size of a picture and a bit, for sharp screens
const COUNT = 7;

const hsl = (r, g, b) => { const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 510, s = d ? d / (255 * (1 - Math.abs(2 * l - 1)) || 1) : 0; return [d ? (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0, Math.min(1, s), l]; };
const rgb = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)]; };
const at = (x, y) => (Math.min(H - 1, Math.max(0, y | 0)) * W + Math.min(W - 1, Math.max(0, x | 0))) * 4;
/** 1 in the middle of a patch, easing off to 0 at its edge. */
const soft = (u, v) => { const d = Math.sqrt(u * u + v * v); return d < 0.78 ? 1 : d > 1 ? 0 : (1 - d) / 0.22; };

/** Ways to change a patch. Each fills `out` with colours for one spot, given how far across it is (-1 to 1). */
const WAYS = {
  mirror: (src, p) => (x, y, u, v, w, out) => { const i = at(x, y), j = at(2 * p.x - x, y); for (let n = 0; n < 3; n++) out[n] = src[i + n] + (src[j + n] - src[i + n]) * w; },
  stretch: (src, p) => (x, y, u, v, w, out) => { const z = 1 - 0.34 * w, j = at(p.x + (x - p.x) * z, p.y + (y - p.y) * z); for (let n = 0; n < 3; n++) out[n] = src[j + n]; },
  cover: (src, p, by) => (x, y, u, v, w, out) => { const i = at(x, y), j = at(x + by[0], y + by[1]); for (let n = 0; n < 3; n++) out[n] = src[i + n] + (src[j + n] - src[i + n]) * w; },
};
/** A whole patch of one colour around a spot, to give another colour: its place, and the way to change it. Null if it's too big, too small or too grey. */
function tint(src, x0, y0, by) {
  const m = at(x0, y0), [h0, s0, l0] = hsl(src[m], src[m + 1], src[m + 2]), far = 120, side = far * 2 + 1;
  if (s0 < 0.25 || l0 < 0.15 || l0 > 0.9) return null;
  const like = (x, y) => { const i = at(x, y), [h, s, l] = hsl(src[i], src[i + 1], src[i + 2]); return s > 0.14 && Math.abs(((h - h0 + 540) % 360) - 180) < 24 && Math.abs(l - l0) < 0.3; };
  const mask = new Uint8Array(side * side), todo = [far * side + far], b = [far, far, far, far];
  mask[todo[0]] = 1;
  for (let k = 0; k < todo.length; k++) {
    const n = todo[k], u = n % side, v = (n / side) | 0;
    if (!u || !v || u === side - 1 || v === side - 1) return null;
    b[0] = Math.min(b[0], u); b[1] = Math.min(b[1], v); b[2] = Math.max(b[2], u); b[3] = Math.max(b[3], v);
    for (const [q, du, dv] of [[n - 1, -1, 0], [n + 1, 1, 0], [n - side, 0, -1], [n + side, 0, 1]]) { if (mask[q]) continue; const x = x0 - far + u + du, y = y0 - far + v + dv; if (x < 0 || y < 0 || x >= W || y >= H || !like(x, y)) continue; mask[q] = 1; todo.push(q); }
  }
  if (todo.length < 1300 || b[2] - b[0] < 30 || b[3] - b[1] < 30) return null;
  const rx = Math.ceil((b[2] - b[0]) / 2) + 3, ry = Math.ceil((b[3] - b[1]) / 2) + 3, p = { rx, ry, x: x0 - far + ((b[0] + b[2]) >> 1), y: y0 - far + ((b[1] + b[3]) >> 1) };
  const on = (x, y) => { const u = x - x0 + far, v = y - y0 + far; return u >= 0 && v >= 0 && u < side && v < side ? mask[v * side + u] : 0; };
  return { p, way: (x, y, u, v, w, out) => {
    const i = at(x, y), k = on(x, y) ? 1 : (on(x - 1, y) + on(x + 1, y) + on(x, y - 1) + on(x, y + 1) + on(x - 1, y - 1) + on(x + 1, y + 1) + on(x + 1, y - 1) + on(x - 1, y + 1)) / 10, [h, s, l] = hsl(src[i], src[i + 1], src[i + 2]), c = rgb((h + by) % 360, s, l);
    for (let n = 0; n < 3; n++) out[n] = src[i + n] + (c[n] - src[i + n]) * k;
  } };
}
/** Makes a change to a patch, and says how much it shows and whether its edge does. */
function change(src, p, way) {
  const x0 = p.x - p.rx, y0 = p.y - p.ry, w = p.rx * 2, h = p.ry * 2, px = new Uint8ClampedArray(w * h * 4), out = [0, 0, 0];
  let sum = 0, loud = 0;
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const x = x0 + c, y = y0 + r, i = at(x, y), o = (r * w + c) * 4, u = (c - p.rx) / p.rx, v = (r - p.ry) / p.ry, k = soft(u, v);
    way(x, y, u, v, k, out);
    for (let n = 0; n < 3; n++) px[o + n] = out[n];
    px[o + 3] = 255;
    const d = Math.abs(px[o] - src[i]) + Math.abs(px[o + 1] - src[i + 1]) + Math.abs(px[o + 2] - src[i + 2]);
    sum += d; if (d > 90) loud++;
  }
  return { px, x0, y0, w, h, mean: sum / (w * h * 3), loud: loud / (w * h) };
}

export async function fromPhoto(file) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(async () => { const el = new Image(); el.src = URL.createObjectURL(file); await el.decode(); return el; });
  const iw = img.width, ih = img.height, z = Math.max(W / iw, H / ih), base = canvas(), g = base.getContext('2d', { willReadFrequently: true });
  // Fills the frame. A tall photo keeps a little more of its top half, where faces tend to be.
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, (W - iw * z) / 2, (H - ih * z) * 0.42, iw * z, ih * z);
  const src = g.getImageData(0, 0, W, H).data, grey = new Float32Array(200 * 150);
  for (let y = 0; y < 150; y++) for (let x = 0; x < 200; x++) { const i = at(x * 5 + 2, y * 5 + 2); grey[y * 200 + x] = src[i] * 0.3 + src[i + 1] * 0.59 + src[i + 2] * 0.11; }
  const busy = (p) => { let s = 0, n = 0; for (let y = Math.max(1, ((p.y - p.ry) / 5) | 0); y < Math.min(149, (p.y + p.ry) / 5); y++) for (let x = Math.max(1, ((p.x - p.rx) / 5) | 0); x < Math.min(199, (p.x + p.rx) / 5); x++) { const i = y * 200 + x; s += Math.abs(grey[i + 1] - grey[i - 1]) + Math.abs(grey[i + 200] - grey[i - 200]); n++; } return s / n; };

  const all = [];
  for (let k = 0; k < 260; k++) {
    const rx = 32 + Math.floor(Math.random() * 46), ry = 32 + Math.floor(Math.random() * 42), p = { rx, ry, x: Math.floor(rx + 8 + Math.random() * (W - 2 * rx - 16)), y: Math.floor(ry + 8 + Math.random() * (H - 2 * ry - 16)) };
    if (busy(p) < 9) continue; // nothing there to change
    const dyed = k % 3 ? null : tint(src, p.x, p.y, 80 + Math.random() * 200), ways = [];
    if (dyed) { const c = change(src, dyed.p, dyed.way); if (c.mean > 6) all.push({ p: dyed.p, name: 'tint', c, score: Math.min(c.loud + 0.15, 0.45) * (0.8 + Math.random() * 0.6) }); continue; }
    ways.push(['mirror', WAYS.mirror(src, p)], ['stretch', WAYS.stretch(src, p)]);
    // Something next door that's plain enough to paint over it with.
    for (const by of [[rx * 2.1, 0], [-rx * 2.1, 0], [0, ry * 2.1], [0, -ry * 2.1]]) { const q = { ...p, x: p.x + by[0], y: p.y + by[1] }; if (q.x > rx && q.x < W - rx && q.y > ry && q.y < H - ry && busy(q) < busy(p) * 0.45) { ways.push(['cover', WAYS.cover(src, p, by)]); break; } }
    const [name, way] = ways[Math.floor(Math.random() * ways.length)], c = change(src, p, way);
    if (c.loud > 0.09 && c.mean > 9 && c.mean < 70) all.push({ p, name, c, score: Math.min(c.loud, 0.4) * (0.7 + Math.random() * 0.6) });
  }
  all.sort((a, b) => b.score - a.score);
  const got = [], ways = {};
  for (const o of all) {
    if (got.length === COUNT) break;
    if ((ways[o.name] || 0) >= 3 || got.some((q) => Math.abs(q.p.x - o.p.x) < q.p.rx + o.p.rx + 34 && Math.abs(q.p.y - o.p.y) < q.p.ry + o.p.ry + 34)) continue;
    got.push(o); ways[o.name] = (ways[o.name] || 0) + 1;
  }
  if (got.length < 4) return null;
  const pair = [canvas(), canvas()], pens = pair.map((c) => { const x = c.getContext('2d'); x.drawImage(base, 0, 0); return x; });
  for (const { c } of got) pens[Math.random() < 0.5 ? 0 : 1].putImageData(new ImageData(c.px, c.w, c.h), c.x0, c.y0);
  return { images: pair.map((c) => c.toDataURL('image/jpeg', 0.9)), changes: got.map(({ p, c }) => ({ i: -1, k: 'photo', on: 1, size: Math.round(c.loud * 1000), box: [p.x - p.rx, p.y - p.ry, p.x + p.rx, p.y + p.ry].map((v, n) => Math.round((v + (n < 2 ? 1 : -1) * 0.12 * (n % 2 ? p.ry : p.rx)) / K)) })) };
}
const canvas = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
