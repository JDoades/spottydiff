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
export const tree = (src) => { if (!parsed.has(src)) parsed.set(src, parse(src)); return parsed.get(src); };

/** Everything about a piece of art that can vary: { parts: [{ name, maybe }], any: { name: count }, turn: { name: angles } }. */
export function features(src) {
  const out = { parts: [], any: {}, turn: {} };
  const walk = (n) => {
    if (n.own === 'part') out.parts.push({ name: n.name, maybe: n.maybe });
    if (n.own === 'each') n.kids.forEach((_, k) => out.parts.push({ name: `${n.name}.${k}`, each: true }));
    if (n.own === 'any') out.any[n.name] = n.kids.length;
    if (n.own === 'turn') out.turn[n.name] = n.by;
    n.kids.forEach(walk);
  };
  walk(tree(src));
  return out;
}

const paint = (attrs, ink) => attrs.replace(/\b(fill|stroke)="([a-z]+)([-+]{0,2})"/g, (all, what, name, step) => {
  if (name === 'none') return all;
  const base = name.length === 1 ? ink[name] : name;
  // A shade of an ink that's already a shade: the art's step wins.
  const c = colour(step ? base.replace(/[-+]+$/, '') + step : base);
  return `${what}="${c ? c.hex : '#f0f'}"`;
});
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
