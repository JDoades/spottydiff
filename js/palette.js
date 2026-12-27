// Every colour the drawings use. Art names them rather than giving hex codes, so
// the packs sit together, and so the engine knows how different two colours look.
const HEX = {
  red: 'e5484d', coral: 'f4796b', orange: 'f2913d', amber: 'f5b83d', yellow: 'f8d84b', gold: 'dba62f',
  lime: 'a9cf54', green: '4fae62', leaf: '3b8d57', pine: '256b52', mint: '9bdcc0', teal: '2aa6a1',
  sky: '8fd0f0', blue: '3f87e0', navy: '2b4a86', indigo: '5a5bd0', purple: '8f5fd0', lilac: 'c7aef0',
  pink: 'f3a0c0', rose: 'e0608f', plum: '7d3f73',
  brown: '8a5a3c', wood: 'c48a55', tan: 'e0b98a', sand: 'f2dcae', cream: 'fbf1dc',
  white: 'ffffff', snow: 'e9f1f8', silver: 'c9d2dc', grey: '8e9aa8', slate: '55616f', ink: '2a3240',
  dusk: 'f7b89a', night: '27325c',
  peach: 'fbd7b8', honey: 'e8b48a', caramel: 'c98a5e', cocoa: '8d5a3b', umber: '5f3b28',
};
/** Handy lists for a thing's `ink`. */
export const SETS = {
  bright: 'red orange yellow green teal blue purple pink',
  soft: 'coral amber mint sky lilac pink cream lime',
  deep: 'navy plum pine brown slate indigo red',
  cloth: 'red orange yellow green teal blue navy purple pink cream',
  wood: 'wood brown tan cocoa',
  metal: 'silver grey slate gold',
  skin: 'peach honey caramel cocoa umber',
  hair: 'ink brown wood amber orange silver',
  fur: 'orange grey white brown tan ink cream',
  leafy: 'green leaf pine lime',
  bloom: 'red pink yellow purple orange white blue',
  walls: 'cream mint sky lilac pink sand snow lime+',
  skies: 'sky sky+ dusk night',
};

const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const round = (v) => Math.round(v * 1000) / 1000;
function toLab(hex) {
  const [r, g, b] = [0, 2, 4].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s].map(round);
}
function toHex([L, A, B]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return `#${[4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((v) => Math.round(Math.min(1, Math.max(0, gam(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join('')}`;
}
// `-` is the shaded side of a colour, `--` darker still. `+` is lit, `++` nearly white.
const STEP = { '': (c) => c, '-': ([L, a, b]) => [L * 0.88, a * 1.02, b * 1.02], '--': ([L, a, b]) => [L * 0.76, a, b], '+': ([L, a, b]) => [L + (1 - L) * 0.4, a * 0.66, b * 0.66], '++': ([L, a, b]) => [L + (1 - L) * 0.72, a * 0.32, b * 0.32] };
const cache = {};
/** A colour by name, such as 'blue' or 'blue-'. Gives { hex, lab }, or null for a name that isn't one. */
export function colour(name) {
  if (name in cache) return cache[name];
  const [, base, step] = /^([a-z]+)([-+]{0,2})$/.exec(name) || [];
  if (!HEX[base] || !STEP[step]) return (cache[name] = null);
  const lab = STEP[step](toLab(HEX[base])).map(round);
  return (cache[name] = { hex: step ? toHex(lab) : `#${HEX[base]}`, lab });
}
export const NAMES = Object.keys(HEX);
/** Spells out a list like 'bright gold' into colour names. */
export const inks = (list) => [...new Set(list.split(/\s+/).flatMap((n) => (SETS[n] ? SETS[n].split(' ') : n)))];
/**
 * How different two colours look, from 0 to about 0.6. It's judged without the
 * red–green axis as well as with it, and the lower answer wins, so a change of
 * colour is never one that colour-blind players can't see.
 */
export function contrast(a, b) {
  const [L, A, B] = colour(a).lab, [l, m, n] = colour(b).lab, base = (L - l) * (L - l) + (B - n) * (B - n);
  return Math.sqrt(Math.min(base * 1.3, base + (A - m) * (A - m)));
}
