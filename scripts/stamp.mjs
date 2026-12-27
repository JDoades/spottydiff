// Stamps sw.js with a hash of the files it caches, so installed copies notice a
// new release. Run after any change: node scripts/stamp.mjs   (--check to verify)
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root = new URL('../', import.meta.url), sw = new URL('sw.js', root);
const src = readFileSync(sw, 'utf8'), bare = src.replace(/const VERSION = '.*?'/, "const VERSION = ''");
const files = [...src.match(/const FILES = \[([\s\S]*?)\]/)[1].matchAll(/'(.+?)'/g)].map((m) => m[1]).filter((f) => f !== './');
const hash = createHash('sha256').update(bare);
for (const f of files) hash.update(f).update(readFileSync(new URL(f, root)));
const version = hash.digest('hex').slice(0, 12), next = src.replace(/const VERSION = '.*?'/, `const VERSION = '${version}'`);
// Anything different from what's on main is a new release, and needs a new number.
const live = (f) => { try { return execFileSync('git', ['show', `origin/main:${f}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };
const number = (s) => +s.match(/\bn: (\d+)/)?.[1] || 0, was = number(live('js/version.js'));
const stale = was && !live('sw.js').includes(`'${version}'`) && number(readFileSync(new URL('js/version.js', root), 'utf8')) <= was;
if (stale) { console.error(`Version ${was} is already out. Raise the number in js/version.js and say what's new.`); process.exitCode = 1; }
if (process.argv.includes('--check')) {
  if (next !== src) { console.error('sw.js is out of date. Run: node scripts/stamp.mjs'); process.exit(1); }
} else writeFileSync(sw, next);
console.log(version);
