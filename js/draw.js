// Turns art into SVG. Art is ordinary SVG markup with a few extras (see art/README.md):
// colours by name, and groups that can go missing, turn or be swapped for another.
import { colour } from './palette.js';

/** Reads markup into { tag, attrs, own, kids }. `own` is what makes a group special, if anything. */
export function parse(src) {
  const root = { tag: '', attrs: '', kids: [] }, stack = [root];
  for (const [, close, tag, attrs, self] of src.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    if (close) { if (stack.length < 2 || stack.pop().tag !== tag) throw new Error(`</${tag}> doesn’t match`); continue; }
    const own = tag === 'g' && /\b(part|each|any|turn)="([^"]+)"/.exec(attrs), node = { tag, attrs, kids: [] };
    if (own) {
      node.own = own[1]; node.name = own[2];
      if (own[1] === 'turn') { node.at = /\bat="([^"]+)"/.exec(attrs)[1]; node.by = /\bby="([^"]+)"/.exec(attrs)[1].trim().split(/\s+/).map(Number); }
      node.maybe = /\smaybe\b/.test(attrs);
      node.attrs = attrs.replace(/\s(part|each|any|turn|at|by)="[^"]*"|\smaybe\b/g, '');
    }
    stack.at(-1).kids.push(node);
    if (!self) stack.push(node);
  }
  if (stack.length > 1) throw new Error(`<${stack.at(-1).tag}> isn’t closed`);
  return root;
}
const parsed = new Map();
export const tree = (src) => { if (typeof src !== 'string') return src; if (!parsed.has(src)) parsed.set(src, parse(src)); return parsed.get(src); };

const known = new Map();
/**
 * Everything about a piece of art that can vary: { parts: [{ name, maybe }],
 * any: { name: count }, turn: { name: angles }, inkAt, paints }. `paints` lists the
 * colours used in each place, and `inkAt` turns that round, to say where each ink is: '' for always, or 'part:lid', 'any:face.1' (the second face), or
 * 'turn:hand.0', which only show when the art is in that state.
 */
export function features(src) {
  if (known.has(src)) return known.get(src);
  const out = { parts: [], any: {}, turn: {}, inkAt: {}, paints: {} };
  const add = (o, k, v) => { const l = (o[k] ||= []); if (!l.includes(v)) l.push(v); };
  const inksIn = (n, places) => { for (const [, c] of n.attrs.matchAll(/\b(?:fill|stroke)="([a-z]+[-+]{0,2})"/g)) if (c !== 'none') for (const p of places) { add(out.paints, p, c); if (/^[a-z][-+]*$/.test(c)) add(out.inkAt, c[0], p); } };
  const spread = (n) => (n.own === 'part' ? [`part:${n.name}`] : n.own === 'each' ? n.kids.map((_, k) => `part:${n.name}.${k}`) : n.own === 'any' ? n.kids.map((_, k) => `any:${n.name}.${k}`) : n.by.map((_, k) => `turn:${n.name}.${k}`));
  const where = (n, places) => { const mine = n.own ? spread(n) : places; inksIn(n, mine); n.kids.forEach((c, k) => where(c, n.own === 'each' || n.own === 'any' ? [mine[k]] : mine)); };
  where(tree(src), ['']);
  const walk = (n) => {
    if (n.own === 'part') out.parts.push({ name: n.name, maybe: n.maybe });
    if (n.own === 'each') n.kids.forEach((_, k) => out.parts.push({ name: `${n.name}.${k}`, each: true }));
    if (n.own === 'any') out.any[n.name] = n.kids.length;
    if (n.own === 'turn') out.turn[n.name] = n.by;
    n.kids.forEach(walk);
  };
  walk(tree(src));
  known.set(src, out);
  return out;
}

/** Does a place from `inkAt` show in this state? */
export const shows = (place, { off, any, turn }) => { const [what, name] = place.split(':'), dot = name?.lastIndexOf('.'); return !what || (what === 'part' ? !off.includes(name) : (what === 'any' ? any : turn)[name.slice(0, dot)] === +name.slice(dot + 1)); };

const STEPS = ['--', '-', '', '+', '++'];
/** The colour a drawing means by `a-` or `leaf`, given its inks. The shade of a colour that's already a shade goes one step further. */
export const named = (paint, ink) => {
  const [, name, step] = /^([a-z]+)([-+]*)$/.exec(paint);
  if (name.length > 1) return paint;
  const [, base, was] = /^([a-z]+)([-+]*)$/.exec(ink[name]);
  return base + STEPS[Math.min(4, Math.max(0, STEPS.indexOf(step) + STEPS.indexOf(was) - 2))];
};
const paint = (attrs, ink) => attrs.replace(/\b(fill|stroke)="([a-z]+[-+]{0,2})"/g, (all, what, name) => (name === 'none' ? all : `${what}="${colour(named(name, ink))?.hex || '#f0f'}"`));
/** Art as SVG, in a given state: { ink: { a: 'red' }, off: ['handle'], any: { face: 1 }, turn: { hand: 0 } }. */
export function render(src, state = {}) {
  const { ink = {}, off = [], any = {}, turn = {} } = state;
  const go = (n) => {
    if (n.own === 'part' && off.includes(n.name)) return '';
    let kids = n.kids;
    if (n.own === 'any') kids = [kids[any[n.name] || 0]];
    if (n.own === 'each') kids = kids.filter((_, k) => !off.includes(`${n.name}.${k}`));
    const inner = kids.map(go).join('');
    if (!n.tag) return inner;
    if (n.own === 'turn') return `<g${paint(n.attrs, ink)} transform="rotate(${n.by[turn[n.name] || 0]} ${n.at})">${inner}</g>`;
    return n.kids.length ? `<${n.tag}${paint(n.attrs, ink)}>${inner}</${n.tag}>` : `<${n.tag}${paint(n.attrs, ink)}/>`;
  };
  return go(tree(src));
}
