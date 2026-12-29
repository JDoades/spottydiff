// Plays the app as a person would: node tests/ui.mjs [folder for pictures] [groups, separated by commas]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { TYPES, LEVELS, levelsFor, makePuzzle, dailySpec, goalOf } from '../js/engine.js';
import { bossDay, bossOf } from '../js/boss.js';
import { serve, blank } from './serve.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const out = process.argv[2]; if (out) mkdirSync(out, { recursive: true });
const { url, close } = await serve(), browser = await chromium.launch(), phone = { ...devices['iPhone 13'], defaultBrowserType: undefined, deviceScaleFactor: 1, serviceWorkers: 'block' };

/** A fresh phone, with helpers for playing. */
async function open(name, { hash = '', store = {}, ask, clip, app, ...opts } = {}) {
  const ctx = await browser.newContext({ ...phone, ...opts });
  await ctx.addInitScript((s) => { try { localStorage['spotty:installAsked'] ??= Date.now(); for (const k of Object.keys(s)) localStorage[k] ??= JSON.stringify(s[k]); } catch {} window.shared = []; navigator.share = async (d) => { shared.push(`${d.text} ${d.url || ''}`.trim()); }; }, store);
  if (clip) { await ctx.exposeFunction('clipGet', () => clip.text); await ctx.exposeFunction('clipSet', (x) => { clip.text = x; }); await ctx.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { readText: () => window.clipGet(), writeText: (x) => window.clipSet(x) } })); }
  if (app) await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  const page = await ctx.newPage(), errors = [];
  page.setDefaultTimeout(9000);
  page.on('pageerror', (e) => errors.push(e.stack)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url + hash);
  // Links ask an iPhone's browser where to play. Only one group is about that.
  if (!ask && /^#(boss$|(p|m|daily|boss)=)/.test(hash)) await page.locator('#play-here').tap();
  const touch = !!(opts.hasTouch ?? true);
  const t = {
    page, ctx, errors, act: (a, more = '') => page.locator(`[data-act=${a}]${more}`),
    hit: async (a, more = '') => { const l = t.act(a, more).last(); await (touch ? l.tap() : l.click()); },
    tab: (v) => page.locator(`#tabs [data-v=${v}]`).tap(),
    read: (k) => page.evaluate((x) => JSON.parse(localStorage[`spotty:${x}`] || 'null'), k),
    game: async () => (await t.read('games'))?.[0],
    shot: async (n) => { if (out) await page.screenshot({ path: `${out}/${name}-${n}.png` }); },
    /** Home, Play now, then a game, which leaves the levels on show. */
    choose: async (type) => { await t.tab('home'); await t.hit('play'); if (type) await t.hit('type', `[data-v=${type}]`); },
    pick: async (type, level) => { await t.choose(type); await t.act('newGame', `[data-d=${level}]`).tap(); await page.locator('#board .pane, #board .odd').first().waitFor(); return t.game(); },
    /** An ordinary game. The first of its kind each day is the daily, so leave that and go again. */
    start: async (type, level) => { while ((await t.pick(type, level)).kind !== 'normal') await t.hit('leave'); },
    /** Taps a place in the picture, given in its own units. */
    at: async (x, y, pane = 0) => {
      const type = await page.locator('.game').getAttribute('data-type'), r = await page.locator('.pane').nth(pane).boundingBox(), px = r.x + ((type === 'mirror' && pane ? 400 - x : x) / 400) * r.width, py = r.y + (y / 300) * r.height;
      const go = () => (touch ? page.touchscreen.tap(px, py) : page.mouse.click(px, py));
      if (type === 'torch') { await go(); await page.waitForTimeout(30); }
      await go();
    },
    puzzle: async () => { const g = await t.game(); return makePuzzle(g.spec); },
    /** Finds the nth thing by looking, in whichever picture. */
    find: async (n, pane = 0) => { const p = await t.puzzle(); if (p.rounds) { await page.locator('.odd.right').waitFor({ state: 'detached' }); await page.locator(`.odd[data-n="${p.rounds[n].at}"]`).tap(); } else { const b = p.changes[n].box; await t.at((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, pane); } },
    /** Somewhere with nothing to find. */
    miss: async () => { const p = await t.puzzle(); if (p.rounds) { await page.locator('.odd.right').waitFor({ state: 'detached' }); const { found } = await t.game(); await page.locator(`.odd[data-n="${(p.rounds[found.length].at + 1) % p.rounds[found.length].flips.length}"]`).tap(); return; } for (let x = 20; x < 390; x += 12) for (let y = 20; y < 290; y += 12) if (p.changes.every(({ box: b }) => x < b[0] - 34 || x > b[2] + 34 || y < b[1] - 34 || y > b[3] + 34)) return t.at(x, y); throw new Error('nowhere is empty'); },
    solve: async (from = 0) => { const n = goalOf(await t.puzzle()); for (let k = from; k < n; k++) { await t.find(k, k % (await page.locator('.pane').count() || 1)); await page.waitForTimeout(20); } },
    result: async () => { const h = page.locator('.result h2'); await h.waitFor(); return page.locator('.result').innerText(); },
    close: () => ctx.close(),
  };
  return t;
}
const step = async (group, what, fn) => { try { await fn(); console.log(`ok   ${group}: ${what}`); } catch (e) { e.message = `${group}: ${what}\n${e.message}`; throw e; } };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const known = { prefs: { taught: true, type: 'classic', key: 'test' } }, taught = { 'spotty:prefs': known.prefs };

async function fits(s, sizes) {
    for (const [w, h] of sizes) await s(`everything fits at ${w}×${h}`, async () => {
      const t = await open('fits', { store: taught, viewport: { width: w, height: h } }), { page } = t;
      const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      for (const v of ['daily', 'stats', 'tips', 'home']) { await t.tab(v); assert.ok(await wide() <= 0, `${v} is ${await wide()} too wide`); }
      for (const id of [null, 'memory']) { await t.choose(id); assert.ok(await wide() <= 0, `${id || 'choosing'} is too wide`); if (w < 400) await t.shot(`${w}-${id ? 'level' : 'choose'}`); }
      const check = async (what) => {
        const bad = await page.evaluate(() => { const out = [], box = (e) => e.getBoundingClientRect(), show = [...document.querySelectorAll('.game .bar button, .game .title, .game .tray button, .pips > *, .pane, .odd, .say, .hint-head p')].filter((e) => e.offsetParent && getComputedStyle(e).visibility !== 'hidden'); for (const e of show) { const r = box(e); if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`${e.className || e.dataset.act} is off screen: ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); } for (const p of show.filter((e) => e.matches('.pane, .odd'))) for (const e of show.filter((x) => !x.matches('.pane, .odd'))) { const a = box(p), b = box(e); if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(`${e.className || e.dataset.act} is over the picture`); } const name = (e) => e.dataset.act || e.className || e.textContent.slice(0, 20), parts = show.filter((e) => !e.matches('.pane, .odd') && getComputedStyle(e).opacity > 0); parts.forEach((a, k) => parts.slice(k + 1).forEach((b) => { const p = box(a), q = box(b); if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1) out.push(`${name(a)} is over ${name(b)}`); })); return [...new Set(out)]; });
        assert.deepEqual(bad, [], `${what}`);
      };
      for (const { id } of TYPES) {
        await t.start(id, id === 'odd' ? 'hard' : 'eagle'); await page.waitForTimeout(120); await check(id); await t.shot(`${w}-${id}`);
        const r = await page.locator('.pane, .odd').first().boundingBox(), least = id === 'odd' ? 44 : ['dog', 'memory'].includes(id) ? Math.min(w - 12, h * 0.95) : w > h ? Math.min(w / 2 - 14, h * 0.75) : w * 0.75; assert.ok(r.width >= least, `${id} is only ${Math.round(r.width)} wide`);
        await t.hit('hint'); await page.waitForTimeout(60); await check(`${id} with a hint`); if (id === 'classic') await t.shot(`${w}-hint`); await t.hit('hintClose'); await t.hit('leave');
      }
      for (const k of ['any', 'part', 'gone']) { await t.tab('tips'); await t.hit('watch', `[data-k=${k}]`); for (let n = 0; n < 3; n++) { await page.waitForTimeout(60); await check(`the ${k} example`); if (n === 0 && k === 'any') await t.shot(`${w}-watch`); await t.hit('exampleNext'); } await check(`the ${k} example`); await t.hit('leave'); } for (const { id } of TYPES) { await t.tab('tips'); await t.hit('tour', `[data-v=${id}]`); await page.waitForTimeout(100); await check(`the ${id} lesson`); assert.ok((await page.locator('.pane, .odd').first().boundingBox()).width >= (id === 'odd' ? 44 : Math.min(w * 0.5, h * 0.75) * 0.9), `the ${id} lesson is tiny`); await t.shot(`${w}-lesson-${id}`); await t.hit('leave'); } await t.tab('daily'); await t.hit('boss'); await page.waitForTimeout(100); await check('the boss'); await t.hit('leave'); await t.choose(); await t.hit('make'); await page.waitForTimeout(100); await check('making one'); assert.deepEqual(t.errors, []); await t.close();
    });
}

const groups = {
  async first(s, t) {
    await s('the first tap goes straight into a picture', async () => { await t.shot('home'); await t.hit('tour'); await t.page.locator('.hintbox .say').waitFor(); await t.shot('start'); });
    await s('taps in either picture count, and a wrong one doesn’t cost anything', async () => { await t.miss(); await t.find(0, 0); await t.find(1, 1); const g = await t.game(); assert.equal(g.found.length, 2); assert.equal(g.misses, 1); assert.equal(await t.page.locator('.pips .got').count(), 2); });
    await s('finishing shows the emoji and offers today’s picture', async () => { await t.solve(2); const r = await t.result(); assert.match(r, /You found them all/); assert.match(r, /🔴🟢🟢🟢🟢/); await t.page.waitForTimeout(300); await t.shot('result'); await t.hit('shareResult'); const [text] = await t.page.evaluate(() => shared); assert.match(text, /🔴🟢🟢🟢🟢/); });
    await s('and stays out of the stats', async () => { assert.equal(await t.read('records'), null); await t.hit('daily'); await t.page.locator('#board .pane').first().waitFor(); assert.equal((await t.game()).kind, 'daily'); });
  },
  async home(s) {
    const t = await open('home');
    const seen = (x) => x.page.locator('#app button:visible').evaluateAll((b) => b.map((e) => e.dataset.act)), rec = [{ id: 'x', d: 'easy', v: 'classic', t: 60, m: 0, h: 0, at: Date.now() - 864e5 * 90 }, { id: 'y', d: 'easy', v: 'mirror', t: 75, m: 0, h: 0, at: Date.now() - 864e5 * 80 }];
    await s('home is one big button, and the rest is two steps in', async () => {
      assert.deepEqual(await seen(t), ['about', 'settings', 'play', 'tour', 'install']); await t.shot('new'); assert.ok(await t.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'it all fits');
      await t.hit('play'); assert.equal(await t.act('type').count(), 6); await t.page.screenshot(out ? { path: `${out}/home-choose.png`, fullPage: true } : {}); await t.hit('type', '[data-v=mirror]'); assert.equal(await t.act('newGame').count(), 7); await t.shot('level'); await t.hit('newGame', '[data-d=easy]'); await t.page.locator('.pane').first().waitFor(); assert.equal((await t.game()).type, 'mirror'); await t.hit('leave');
      await t.shot('going'); assert.ok((await seen(t)).includes('resume')); assert.deepEqual(t.errors, []); await t.close();
    });
    await s('it stays calm once they’ve played, in the dark and on a small phone', async () => {
      for (const [n, more, set] of [['played', {}, {}], ['dark', {}, { theme: 'night' }], ['small', { viewport: { width: 320, height: 568 } }, {}]]) { const o = await open('home', { store: { ...taught, 'spotty:records': rec, 'spotty:settings': set, 'spotty:daily': { [today()]: { 'classic:easy': { t: 60, on: true, m: 0, h: 0 } } } }, ...more }); assert.deepEqual((await seen(o)).filter((a) => a !== 'review'), ['about', 'settings', 'play', 'boss', 'install']); await o.shot(n); await o.hit('play'); assert.match(await o.page.locator('.types .tag').innerText(), /Last played/); await o.shot(`${n}-choose`); await o.hit('type', '[data-v=mirror]'); assert.match(await o.page.locator('.levels').innerText(), /Best 1:15/); await o.shot(`${n}-level`); assert.deepEqual(o.errors, []); await o.close(); }
    });
  },
  async types(s, t) {
    for (const [type, level] of [['classic', 'easy'], ['dog', 'easy'], ['mirror', 'medium'], ['memory', 'breezy'], ['torch', 'easy'], ['odd', 'medium']]) await s(`${type}, start to finish, with a wrong tap and a hint`, async () => {
      await t.start(type, level); await t.page.waitForTimeout(250); await t.shot(type);
      const n = goalOf(await t.puzzle()), spec = (await t.game()).spec;
      if (type === 'memory') { assert.equal(await t.page.locator('.art.away').count(), 1); await t.hit('swap'); await t.page.waitForTimeout(700); assert.equal(await t.page.locator('#which').textContent(), 'Back to the first'); }
      await t.find(0); await t.miss(); assert.equal((await t.game()).misses, 1);
      await t.page.waitForTimeout(type === 'odd' ? 900 : 50);
      await t.find(1); await t.page.waitForTimeout(type === 'odd' ? 900 : 50);
      await t.hit('hint'); await t.page.locator('.hintbox').waitFor(); await t.shot(`${type}-hint`); await t.hit('hintShow'); await t.page.waitForTimeout(2400);
      const g = await t.game(); assert.equal(g.found.length, 3); assert.equal(g.hints, 1);
      const left = [...Array(n).keys()].filter((k) => !g.found.some((f) => f.n === k));
      for (const k of left) { await t.find(k); await t.page.waitForTimeout(type === 'odd' ? 950 : 30); }
      const r = await t.result(), mark = type === 'dog' ? ['🐶', '🙈', '💡'] : ['🟢', '🔴', '🟡'];
      const emoji = await t.page.locator('.emoji').textContent(); assert.equal([...emoji.replace(/\s/g, '')].join(''), mark[0] + mark[1] + mark[2] + mark[0].repeat(n - 3)); assert.match(r, /1 wrong tap, 1 hint/);
      await t.page.waitForTimeout(250); await t.shot(`${type}-result`);
      await t.hit('shareResult'); const text = await t.page.evaluate(() => shared.at(-1)); assert.ok(text.includes(mark[0])); assert.match(text, new RegExp(`#p=${type}~${level}~${spec.seed}~`)); assert.match(text, /❌ 1 {2}💡 1/);
      await t.hit('quit'); await t.act('play').waitFor();
    });
    await s('all six are in the stats, and the badge for it is won', async () => { assert.equal((await t.read('records')).length, 6); assert.ok((await t.read('badges')).types); await t.tab('stats'); await t.shot('stats'); assert.equal(await t.page.locator('.badges:not(.unlocks) .got').count(), Object.keys(await t.read('badges')).length); });
  },
  async daily(s, t) {
    await s('today’s picture is the same one for everybody', async () => { await t.tab('daily'); await t.hit('playDaily', '[data-d=breezy]'); await t.page.locator('.pane').first().waitFor(); await t.page.waitForTimeout(1700); assert.deepEqual((await t.game()).spec, dailySpec(today(), 'classic', 'breezy')); await t.shot('board'); });
    await s('finishing it starts a streak and gets the big send-off', async () => { await t.solve(); await t.page.locator('.show').first().waitFor({ state: 'attached' }); await t.result(); await t.page.locator('.rain').waitFor({ state: 'attached' }); await t.page.waitForTimeout(700); await t.shot('result'); await t.hit('shareResult'); const text = await t.page.evaluate(() => shared.at(-1)); assert.match(text, /^Spotty Diff, /); assert.match(text, /🟢🟢🟢🟢🟢/); assert.ok(text.includes(`#daily=${today()}.classic.breezy`)); });
    await s('more from today, and the day shares as a list', async () => { await t.hit('moreDaily'); await t.page.locator('.boxes .done').waitFor(); await t.hit('typePick', '[data-v=dog]'); await t.hit('playDaily', '[data-d=easy]'); await t.page.locator('.pane').waitFor(); await t.page.waitForTimeout(400); await t.solve(); await t.result(); await t.hit('moreDaily'); await t.shot('page'); await t.hit('shareDay'); const text = await t.page.evaluate(() => shared.at(-1)); assert.match(text, /👀 Side by side, Breezy/); assert.match(text, /🐶 Hidden hounds, Easy/); });
    await s('one from the past can be caught up, without touching the streak', async () => { await t.hit('month', '[data-n="-1"]'); await t.hit('pickDay', ':not(:disabled) >> nth=0'); const k = await t.page.locator('.cal [aria-pressed=true]').getAttribute('data-k'); await t.hit('playDaily', '[data-d=breezy]'); await t.page.locator('.pane').waitFor(); await t.solve(); await t.result(); const d = await t.read('daily'); assert.equal(Object.values(d[k])[0].on, false); assert.equal(Object.values(d[today()])[0].on, true); await t.hit('moreDaily'); assert.equal(await t.page.locator('.figures dd').first().textContent(), '1'); assert.equal(await t.page.locator('.cal .late').count(), 1); });
    await s('playing one again doesn’t change the result', async () => { await t.tab('daily'); await t.hit('pickDay', '[aria-pressed=true]'); const before = await t.read('daily'); await t.hit('playDaily', '[data-d=breezy]'); await t.hit('againDaily'); await t.page.locator('.pane').first().waitFor(); await t.solve(); await t.result(); assert.deepEqual(await t.read('daily'), before); });
  },
  async firsts(s) {
    const t = await open('firsts', { store: taught });
    await s('the first go at each level is its daily, and the next is an ordinary one', async () => {
      const a = await t.pick('classic', 'easy'); assert.equal(a.kind, 'daily'); assert.deepEqual(a.spec, dailySpec(today(), 'classic', 'easy')); await t.hit('leave');
      const b = await t.pick('classic', 'easy'); assert.equal(b.kind, 'normal'); assert.notEqual(b.spec.seed, a.spec.seed); await t.hit('leave');
      assert.equal((await t.pick('dog', 'easy')).kind, 'daily'); await t.hit('leave'); assert.equal((await t.pick('odd', 'easy')).kind, 'daily'); await t.hit('leave');
    });
    await s('finishing it counts, another is an ordinary one, and it still holds after a reload', async () => {
      assert.equal((await t.pick('classic', 'breezy')).kind, 'daily'); await t.solve(); await t.result(); await t.hit('quit'); assert.equal(await t.page.locator('.home .streak').textContent(), '1 day in a row'); await t.page.reload();
      assert.equal((await t.pick('classic', 'breezy')).kind, 'normal'); await t.solve(); await t.result(); await t.hit('again'); await t.page.locator('.pane').first().waitFor(); assert.equal((await t.game()).kind, 'normal'); await t.hit('leave');
    });
    assert.deepEqual(t.errors, []); await t.close();
  },
  async reopen(s) {
    const t = await open('reopen', { store: taught }), result = t.page.locator('#sheet .result'), last = () => t.page.evaluate(() => shared.at(-1)); let text, rows;
    await s('a free look turns blue in the result, and isn’t counted as a hint', async () => {
      await t.tab('daily'); await t.hit('playDaily', '[data-d=breezy]'); await t.page.locator('.pane').first().waitFor(); await t.page.waitForTimeout(1700); await t.hit('hint'); const { looked } = await t.game(); assert.equal(looked.length, 1); await t.hit('hintClose'); await t.solve(); assert.match(await t.result(), /No wrong taps, no hints, 1 free look\./);
      rows = await t.page.locator('.emoji').textContent(); assert.equal([...rows].filter((c) => c === '🔵').length, 1); assert.equal([...rows].filter((c) => c === '🟢').length, 4); await t.page.waitForTimeout(700); await t.shot('blue'); await t.hit('shareResult'); text = await last(); assert.match(text, /🔵 1 free look, no wrong taps, no hints/); assert.doesNotMatch(text, /✨/); await t.hit('quit');
    });
    await s('a finished daily opens its result again, from the game’s page, the Daily tab and a link', async () => {
      const same = async () => { await result.waitFor(); assert.equal(await t.page.locator('.emoji').textContent(), rows); await t.hit('shareDaily'); assert.equal(await last(), text); assert.equal(await t.read('games').then((g) => g?.length || 0), 0, 'nothing was started again'); };
      await t.tab('daily'); await t.hit('shareDay'); assert.equal(await last(), text); await t.hit('playDaily', '[data-d=breezy]'); await same(); await t.page.waitForTimeout(500); await t.shot('again'); await t.hit('closeSheet');
      await t.tab('daily'); await t.hit('playDaily', '[data-d=breezy]'); await same(); await t.hit('closeSheet'); assert.equal(await t.page.locator('.cal').count(), 1);
      const o = await open('reopen-link', { store: { ...taught, 'spotty:daily': await t.read('daily') }, hash: `#daily=${today()}.classic.breezy` }); await o.page.locator('#sheet .result').waitFor(); assert.equal(await o.page.locator('.emoji').textContent(), rows); assert.equal(await o.act('replayDaily').count(), 0); assert.deepEqual(o.errors, []); await o.close();
    });
    await s('watching it back returns to the result', async () => { for (const back of [() => t.hit('leave'), () => t.page.goBack()]) { await t.hit('playDaily', '[data-d=breezy]'); await t.hit('replayDaily'); await t.page.locator('#film-say').waitFor(); await back(); await result.waitFor(); assert.equal(await t.page.locator('.emoji').textContent(), rows); await t.hit('closeSheet'); assert.equal(await t.page.locator('.cal').count(), 1); } });
    await s('Stats shares it too, and an ordinary one with its picture to try', async () => {
      await t.tab('stats'); await t.hit('shareRecord'); assert.equal(await last(), text); await t.tab('home'); await t.start('classic', 'easy'); await t.miss(); await t.solve(); await t.result(); await t.hit('shareResult'); const plain = await last(); await t.hit('quit'); await t.tab('stats'); await t.act('shareRecord').first().tap(); assert.equal(await last(), plain); assert.match(plain, /#p=classic~easy~/); assert.match(plain, /🔴/);
      const [a, b] = await Promise.all(['replay', 'shareRecord'].map((x) => t.page.locator(`.recent [data-act=${x}]`).first().boundingBox())); assert.ok(a.x + a.width <= b.x + 0.5 && a.width >= 40 && b.width >= 40, 'room for a thumb'); await t.page.locator('.recent').scrollIntoViewIfNeeded(); await t.shot('stats');
    });
    await s('results from before all this still open and share', async () => {
      const k = '2026-12-27', o = await open('reopen-old', { hash: `#daily=${k}.dog.hard`, store: { ...taught, 'spotty:daily': { [k]: { 'dog:hard': { t: 754, on: true } } }, 'spotty:records': [{ id: 'old', d: 'hard', v: 'classic', t: 300, m: 1, h: 1, at: Date.now() }] } });
      await o.page.locator('#sheet .result').waitFor(); assert.match(await o.page.locator('.result').textContent(), /12:34No wrong taps, no hints\./); assert.equal(await o.page.locator('.emoji').count(), 0); await o.hit('shareDaily'); await o.hit('closeSheet'); await o.tab('stats'); await o.hit('shareRecord'); for (const x of await o.page.evaluate(() => shared)) assert.doesNotMatch(x, /undefined|NaN|Can you/); assert.deepEqual(o.errors, []); await o.close();
    });
    assert.deepEqual(t.errors, []); await t.close();
  },
  async boss(s) {
    const t = await open('boss', { store: { ...taught, 'spotty:records': [{ id: 'x', d: 'easy', v: 'classic', t: 60, m: 0, h: 0, at: Date.now() }] } }), b = bossOf(bossDay()), last = () => t.page.evaluate(() => shared.at(-1));
    await s('this week’s boss has a health bar and its own ending', async () => {
      await t.page.waitForTimeout(300); await t.shot('home'); await t.hit('boss'); await t.page.locator('.pane').first().waitFor(); const g = await t.game(); assert.equal(g.kind, 'boss'); assert.deepEqual(g.spec, b.spec); await t.page.waitForTimeout(1800);
      await t.find(0); assert.match(await t.page.locator('#race').getAttribute('aria-label'), /health left/); await t.shot('health'); await t.hit('leave'); assert.match(await t.page.locator('.continue').innerText(), /1 of 12 found/); assert.equal(await t.act('boss').count(), 0, 'it’s the one to carry on with'); await t.tab('daily'); assert.match(await t.act('boss').innerText(), /% health left/); await t.hit('boss');
      await t.solve(1); await t.page.locator('.foe').waitFor(); await t.page.waitForTimeout(1500); await t.shot('fight'); assert.ok((await t.result()).includes(`${b.name}, beaten`)); assert.equal(await t.page.locator('.foe, .shot').count(), 0); assert.match(await t.result(), /Paw confetti unlocked/); await t.page.waitForTimeout(600); await t.shot('beaten');
      await t.hit('shareResult'); const text = await last(); assert.ok(text.includes(b.face)); assert.match(text, /#boss=\d{4}-\d\d-\d\d$/); await t.hit('quit'); await t.tab('home'); assert.equal(await t.act('boss').count(), 0, 'beaten'); await t.tab('daily');
      await t.hit('boss'); await t.page.locator('.face.big').waitFor(); await t.hit('shareBoss'); assert.equal(await last(), text); await t.hit('bossAgain'); await t.page.locator('.pane').first().waitFor(); assert.ok((await t.game()).replay); await t.hit('leave');
      const o = await open('boss-link', { store: { 'spotty:prefs': known.prefs }, hash: '#boss' }); await o.page.locator('.pane').first().waitFor(); assert.equal((await o.game()).kind, 'boss'); await o.close();
    });
    await s('what it unlocked can be picked, and the rest say how', async () => {
      await t.hit('settings'); await t.hit('pick', '[data-k=confetti][data-v=paws]'); assert.equal((await t.read('settings')).confetti, 'paws'); await t.act('locked', '[data-id="marks:fruit"]').tap(); await t.page.locator('#toast.on', { hasText: 'Beat 3 weekly bosses' }).waitFor(); await t.page.locator('.prizes').first().scrollIntoViewIfNeeded(); await t.page.waitForTimeout(300); await t.shot('settings'); await t.hit('closeSheet');
    });
    assert.deepEqual(t.errors, []); await t.close();
  },
  async rewards(s) {
    const key = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, r = { t: 65, on: true, m: 0, h: 0, marks: [0, 0, 1] };
    const daily = Object.fromEntries([2, 3, 4, 5, 6, 7, 8].map((n) => [key(n), { 'classic:easy': r }])); daily[today()] = { 'classic:easy': r, 'classic:medium': r };
    const t = await open('rewards', { store: { ...taught, 'spotty:daily': daily, 'spotty:records': [{ id: 'x', d: 'hard', v: 'classic', t: 900, m: 0, h: 0, at: Date.now() }] } });
    await s('a missed day is covered, and a hat-trick can be shared', async () => {
      await t.tab('daily'); assert.equal(await t.page.locator('.figures dd').first().textContent(), '8'); assert.ok(await t.page.locator('.savers').isVisible()); await t.page.waitForTimeout(200); await t.page.screenshot({ path: out ? `${out}/rewards-daily.png` : undefined, fullPage: true });
      await t.hit('playDaily', '[data-d=hard]'); await t.page.locator('.pane').first().waitFor(); await t.solve(); assert.match(await t.result(), /Hat-trick!/); assert.match(await t.result(), /Star confetti unlocked/); await t.page.waitForTimeout(600); await t.shot('hat'); await t.page.locator('.result [data-act=shareHat]').tap(); assert.match(await t.page.evaluate(() => shared.at(-1)), /hat-trick 🎩[\s\S]*Easy 1:05\n🟢🟢🟡\nMedium 1:05[\s\S]*Hard[\s\S]*#daily=\d{4}-\d\d-\d\d\.all\.classic124$/); await t.hit('quit');
    });
    await s('trophies, and the year as a picture', async () => {
      await t.tab('stats'); await t.page.screenshot({ path: out ? `${out}/rewards-stats.png` : undefined, fullPage: true }); await t.hit('review'); await t.page.locator('[data-act=sharePoster]:not(:disabled)').waitFor(); await t.page.waitForTimeout(4200); await t.shot('year');
      await t.page.evaluate(() => { navigator.canShare = () => true; navigator.share = async (d) => { shared.push(`${d.files[0].name} ${d.files[0].size}`); }; }); await t.hit('sharePoster'); const [, size] = (await t.page.evaluate(() => shared.at(-1))).match(/^spottydiff-\d{4}\.png (\d+)$/); assert.ok(+size > 30000); await t.hit('replayPoster'); await t.hit('closeSheet');
    });
    assert.deepEqual(t.errors, []); await t.close();
  },
  async ghost(s) {
    await s('your best game and a friend’s are there to race', async () => {
      const best = { id: 'b', d: 'easy', v: 'classic', t: 100, m: 0, h: 0, at: Date.now() }, t = await open('ghost', { store: { ...taught, 'spotty:records': [best], 'spotty:ghosts': { 'classic:easy': { t: 100, pace: [10, 30, 50, 60, 80] } } } });
      await t.start('classic', 'easy'); await t.page.locator('#race').waitFor(); assert.ok(await t.page.locator('#clock').isHidden(), 'the timer isn’t needed'); assert.match(await t.page.locator('#race').getAttribute('aria-label'), /Your best game was at/); await t.find(0); await t.page.waitForTimeout(500); await t.shot('race'); await t.hit('leave');
      await t.hit('settings'); await t.hit('toggle', '[data-k=ghost]'); await t.hit('closeSheet'); await t.start('classic', 'easy'); assert.ok(await t.page.locator('#race').isHidden()); assert.deepEqual(t.errors, []); await t.close();
      const o = await open('ghost-friend', { store: taught, hash: '#p=classic~easy~friend~1~park&c=95.1.1020304050' }); await o.page.locator('#yes').tap(); await o.page.locator('#race').waitFor(); assert.deepEqual((await o.game()).ghost, { t: 95, pace: [10, 20, 30, 40, 50], friend: true }); await o.close();
    });
    await s('the longest look is pointed out, seen and practised', async () => {
      const t = await open('longest', { store: taught }); await t.start('classic', 'easy'); const id = (await t.game()).id; await t.hit('leave');
      await t.page.evaluate((x) => { const gs = JSON.parse(localStorage['spotty:games']), g = gs.find((y) => y.id === x); g.t = 80; g.found = [0, 1, 2].map((n) => ({ n, how: 0 })); g.log = [[5, 'f', 0, 0], [10, 'f', 1, 0], [75, 'f', 2, 0]]; localStorage['spotty:games'] = JSON.stringify(gs); }, id);
      await t.page.reload(); await t.act('resume', `[data-id="${id}"]`).first().tap(); await t.page.locator('.pane').first().waitFor(); await t.solve(3); assert.match(await t.result(), /Your longest look\nOne of them took you 1:05/); await t.page.waitForTimeout(400); await t.shot('card');
      await t.hit('seeStuck'); await t.page.locator('#film-say', { hasText: 'This one took you 1:05' }).waitFor(); await t.hit('leave'); await t.page.locator('.stuck').waitFor(); await t.page.locator('.stuck [data-act=practise]').tap(); await t.page.locator('.pane').first().waitFor(); assert.equal((await t.game()).kind, 'practice'); assert.deepEqual(t.errors, []); await t.close();
    });
  },
  // The browser and the app are two phones' worth of storage, with one clipboard between them.
  async handoff(s) {
    const clip = { text: '' }, says = (t, x) => t.page.locator('#toast.on', { hasText: x }).waitFor(), D = '#daily=2026-12-20.torch.hard', web = await open('handoff-web', { store: taught, hash: D, ask: 1, clip }), app = await open('handoff-app', { app: 1, clip });
    const wide = (t) => t.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    await s('a link in the browser asks where to play, and the app opens the copy', async () => {
      await web.page.locator('#to-app').waitFor(); assert.equal(await web.page.locator('.pane').count(), 0); await web.page.waitForTimeout(300); await web.shot('ask'); await web.page.locator('#to-app').tap(); await web.page.locator('#sheet h2', { hasText: 'Link copied' }).waitFor(); assert.equal(clip.text, `${url}${D}`); await web.page.waitForTimeout(300); await web.shot('copied'); await web.hit('closeSheet');
      await app.act('openCopied').scrollIntoViewIfNeeded(); await app.shot('new'); clip.text = `Spotty Diff 🟢🟢\n${clip.text}`; await app.hit('openCopied'); await app.page.locator('.pane').first().waitFor(); assert.deepEqual((await app.game()).spec, dailySpec('2026-12-20', 'torch', 'hard')); await app.hit('leave');
    });
    await s('made pictures ask too, plain shortcuts don’t, and the last choice comes first', async () => {
      const go = async (h) => { await web.page.goto('about:blank'); await web.page.goto(url + h); };
      await go('#m=x1~kitchen~1~0.5.9'); assert.equal(await web.page.locator('#sheet .btn').first().getAttribute('id'), 'to-app'); await web.page.locator('#play-here').tap(); await web.page.locator('#yes').waitFor(); await web.hit('closeSheet'); await go('#daily'); await web.page.locator('body[data-view=daily]').waitFor(); assert.equal(await web.page.locator('#play-here').count(), 0); await web.tab('home');
    });
    await s('anything else on the clipboard is explained', async () => {
      for (const x of ['', 'milk, eggs', 'https://example.com/#p=1', '{"app":"9x9","data":{}}']) { clip.text = x; await app.hit('openCopied'); await says(app, 'Copy a Spotty Diff link first'); assert.equal(await app.page.locator('.pane').count(), 0); }
      await app.page.evaluate(() => { navigator.clipboard.readText = () => Promise.reject(new Error('no')); }); await app.hit('openCopied'); await says(app, 'tap Paste if it asks'); await app.page.reload();
    });
    let half;
    await s('scores add up, both ways, and never twice', async () => {
      await web.start('dog', 'easy'); await web.solve(); await web.result(); await web.hit('quit'); await web.start('mirror', 'easy'); half = await web.game(); await web.find(0); await web.find(1); await web.hit('leave');
      await app.start('memory', 'easy'); await app.solve(); await app.result(); await app.hit('quit');
      await web.hit('settings'); await web.hit('copyScores'); await says(web, 'Scores copied'); await web.act('copyScores').scrollIntoViewIfNeeded(); await web.shot('settings'); await web.hit('closeSheet');
      await app.hit('settings'); await app.hit('pasteScores'); await says(app, 'Added 1 result'); await app.shot('added'); assert.deepEqual((await app.read('records')).map((r) => r.v).sort(), ['dog', 'memory']); const got = (await app.read('games')).find((x) => x.id === half.id); assert.equal(got.found.length, 2); assert.deepEqual(got.spec, half.spec);
      await app.hit('settings'); await app.hit('pasteScores'); await says(app, 'already here'); assert.equal((await app.read('records')).length, 2);
      await app.hit('settings'); await app.hit('copyScores'); await web.hit('settings'); await web.hit('pasteScores'); await says(web, 'Added 1 result'); assert.equal((await web.read('records')).length, 2);
      await app.page.reload(); await app.tab('stats'); await app.tab('home'); await app.hit('resume', `[data-id="${(await app.game()).id}"]`); await app.page.locator('.pane').first().waitFor(); await app.hit('leave');
    });
    await s('a brand new app offers to bring them, and fits a small screen', async () => {
      const n = await open('handoff-small', { app: 1, clip, viewport: { width: 320, height: 568 } }); await n.act('bring').scrollIntoViewIfNeeded(); await n.shot('home'); assert.ok(await wide(n)); await n.hit('bring'); await n.page.waitForTimeout(300); await n.shot('bring'); assert.ok(await wide(n)); await n.hit('pasteScores'); await says(n, 'Added 2 results'); assert.equal(await n.act('bring').count(), 0); assert.deepEqual(n.errors, []); await n.close();
    });
    await s('it can go in during a game without disturbing it', async () => {
      await app.start('classic', 'medium'); await app.find(0); const was = await app.game(); await app.hit('menu'); await app.hit('settings'); await app.hit('pasteScores'); await says(app, 'already here'); const now = (await app.read('games')).filter((x) => x.id === was.id); assert.equal(now.length, 1); assert.deepEqual(now[0].found, was.found); await app.solve(1); await app.result(); assert.equal((await app.read('records')).length, 3);
    });
    for (const x of [web, app]) { assert.deepEqual(x.errors, []); await x.close(); }
  },
  // Shares something, then opens the link on a different phone, as a friend would.
  async shares(s) {
    const key = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, done = { t: 65, on: true, m: 0, h: 0, marks: [0, 0, 1] };
    const link = async (t, act, more = '') => { const n = await t.page.evaluate(() => shared.length); await t.page.locator(`[data-act=${act}]${more}`).first().tap(); await t.page.waitForFunction((k) => shared.length > k, n); return (await t.page.evaluate(() => shared.at(-1))).match(/#\S+$/)?.[0]; };
    const friend = (hash) => open('shares-friend', { store: taught, hash }), board = async (o) => { await o.page.locator('#board .pane, #board .odd').first().waitFor(); return o.game(); };
    const drawn = (t) => t.page.evaluate(() => document.querySelector('#board').innerHTML.replace(/ class="[^"]*"| style="[^"]*"/g, '')), same = (a, b) => assert.deepEqual(makePuzzle(b.spec), makePuzzle(a.spec));
    const finish = async (t) => { const n = goalOf(await t.puzzle()); for (let k = 0; k < n; k++) { await t.find(k); await t.page.waitForTimeout(t.odd ? 950 : 25); } await t.result(); };
    await s('a hat-trick opens those three pictures', async () => {
      const t = await open('shares', { store: { ...taught, 'spotty:daily': { [key(3)]: { 'dog:easy': done, 'dog:medium': done, 'dog:hard': done } } }, hash: `#daily=${key(3)}.all.dog124` }); await t.hit('closeSheet'); const o = await friend(await link(t, 'shareHat')), rows = o.page.locator('.linked'); await rows.first().waitFor(); assert.deepEqual(await rows.locator('strong').allTextContents(), ['Easy', 'Medium', 'Hard']); assert.match(await o.page.locator('#sheet h2').innerText(), /^Hidden hounds on /); await o.page.waitForTimeout(300); await o.shot('hat');
      await rows.nth(1).tap(); const g = await board(o); assert.equal(g.kind, 'daily'); assert.deepEqual(g.spec, dailySpec(key(3), 'dog', 'medium')); assert.deepEqual(o.errors, []); await o.close(); await t.close();
    });
    await s('a day’s results open exactly those', async () => {
      const t = await open('shares', { store: { ...taught, 'spotty:daily': { [today()]: { 'classic:eagle': done, 'odd:hard': done, 'torch:breezy': done } } } }); await t.tab('daily'); const o = await friend(await link(t, 'shareDay')), rows = o.page.locator('.linked'); await rows.first().waitFor(); assert.deepEqual(await rows.locator('strong').allTextContents(), ['Side by side, Eagle eye', 'Torch, Breezy', 'Odd one out, Hard']); await rows.nth(2).tap(); assert.deepEqual((await board(o)).spec, dailySpec(today(), 'odd', 'hard')); await o.close(); await t.close();
    });
    await s('a daily and an old boss stay what they are, half done, finished and from Stats', async () => {
      const [y, m, d] = bossDay().split('-').map(Number), last = bossDay(new Date(y, m - 1, d - 7));
      for (const [hash, spec] of [[`#daily=${key(9)}.mirror.easy`, dailySpec(key(9), 'mirror', 'easy')], [`#boss=${last}`, bossOf(last).spec]]) {
        const t = await friend(hash); assert.deepEqual((await board(t)).spec, spec); await t.page.waitForTimeout(1800); const pic = await drawn(t); await t.hit('menu'); assert.equal(await link(t, 'shareGame'), hash); await finish(t); assert.equal(await link(t, 'shareResult'), hash); await t.hit('quit'); await t.tab('stats'); assert.equal(await link(t, 'shareRecord'), hash);
        const o = await friend(hash); assert.deepEqual((await board(o)).spec, spec); await o.page.waitForTimeout(1800); assert.equal(await drawn(o), pic); await o.close(); await t.close();
      }
    });
    await s('a made picture’s result goes back to that picture, and practice to its own', async () => {
      const made = '#m=x1~kitchen~1~0.5.9', t = await friend(made); await t.page.locator('#yes').tap(); await board(t); await t.page.waitForTimeout(300); const spec = (await t.game()).spec, { found, goal } = await t.game(); assert.equal(found.length, 0);
      for (let k = 0; k < goal; k++) { await t.hit('hint'); await t.hit('hintShow'); await t.page.waitForTimeout(2300); } await t.result(); assert.equal(await link(t, 'shareResult'), made); assert.equal(spec.seed, 'x1'); await t.hit('quit');
      await t.tab('tips'); await t.hit('watch', '[data-k=flip]'); await t.hit('practise'); const a = await board(t); await finish(t); const o = await friend(await link(t, 'shareResult')); await o.page.locator('#yes').tap(); same(a, await board(o)); await o.close(); await t.close();
    });
    await s('links that make no sense do no harm', async () => { for (const [bad, view] of [[`#daily=${today()}.all`, 'daily'], [`#daily=${today()}.all.nope12-odd6`, 'daily'], ['#daily=2026-02-31.classic.easy', 'daily'], ['#p=classic~easy~x~1~park~nope', 'home']]) { const o = await friend(bad); await o.page.locator(`body[data-view=${view}]`).waitFor(); assert.equal(await o.page.locator('.linked').count(), 0); assert.deepEqual(o.errors, []); await o.close(); } });
  },
  async sharesAll(s) {
    const link = async (t, act) => { await t.page.evaluate(() => { shared.length = 0; }); await t.act(act).first().tap(); await t.page.waitForFunction(() => shared.length); return (await t.page.evaluate(() => shared[0])).match(/#\S+$/)[0]; }, friend = async (hash) => { const o = await open('shares-friend', { store: taught, hash }); await o.page.locator('#yes').tap(); await o.page.locator('#board .pane, #board .odd').first().waitFor(); return o; };
    const finish = async (t) => { const p = await t.puzzle(); for (let k = 0; k < goalOf(p); k++) { await t.find(k); await t.page.waitForTimeout(p.rounds ? 950 : 25); } await t.result(); }, drawn = (t) => t.page.evaluate(() => document.querySelector('#board').innerHTML.replace(/ class="[^"]*"| style="[^"]*"/g, ''));
    await Promise.all(TYPES.map(({ id }) => s(`${id}: a result, the reply, and an old one from Stats all open the same picture`, async () => {
      const t = await open('shares', { store: taught }); await t.start(id, 'easy'); await t.page.waitForTimeout(400); const spec = (await t.game()).spec, pic = await drawn(t); await finish(t); const first = await link(t, 'shareResult'); await t.hit('quit');
      await t.page.evaluate(() => { localStorage.removeItem('spotty:replays'); }); await t.page.reload(); await t.tab('stats'); const old = await link(t, 'shareRecord'); assert.equal(old.split('&')[0], first.split('&')[0]);
      const o = await friend(first); assert.deepEqual((await o.game()).spec, spec); await o.page.waitForTimeout(400); assert.equal(await drawn(o), pic); await finish(o); const reply = await link(o, 'shareResult'); assert.match(reply, /&c=/); const q = await friend(reply); assert.deepEqual((await q.game()).spec, spec); for (const x of [t, o, q]) { assert.deepEqual(x.errors, []); await x.close(); }
    })));
  },
  async lessons(s, t) {
    for (const id of ['dog', 'mirror', 'memory', 'torch', 'odd']) await s(`${id} has a lesson, start to finish`, async () => {
      await t.choose(id); await t.page.locator('.learn').waitFor(); if (id === 'dog') { await t.page.waitForTimeout(300); await t.shot('sheet'); } await t.hit('tour'); await t.page.locator('.hintbox .say').waitFor(); await t.page.waitForTimeout(300); await t.shot(id); assert.doesNotMatch(await t.page.locator('.say').innerText(), /[{}]/);
      const n = goalOf(await t.puzzle()); for (let k = 0; k < n; k++) { await t.find(k); await t.page.waitForTimeout(id === 'odd' ? 950 : 30); } await t.result(); await t.shot(`${id}-done`); assert.equal(await t.read('records'), null); await t.hit('again'); await t.page.locator('#board .pane, #board .odd').first().waitFor(); assert.equal((await t.game()).type, id); assert.equal((await t.game()).kind, 'daily'); await t.hit('leave');
    });
  },
  async about(s) {
    const t = await open('about', { store: taught, serviceWorkers: 'allow' }), mode = () => t.page.locator('#mode').innerText(), look = async () => { await t.hit('about'); await t.page.locator('#mode li').nth(1).waitFor(); };
    await s('the name says whether it’s the app or a web page, and if it works offline', async () => {
      await look(); await t.page.locator('#mode', { hasText: 'Works offline for now' }).waitFor({ timeout: 20000 }); assert.match(await mode(), /^Web page/); await t.page.waitForTimeout(300); await t.shot('web'); await t.page.locator('#sheet [data-act=install]').tap(); await t.page.locator('#sheet[data-kind=install]').waitFor(); await t.hit('closeSheet');
      const app = () => t.page.evaluate(() => Object.defineProperty(navigator, 'standalone', { value: true, configurable: true })); await app(); await look(); assert.match(await mode(), /^Installed app/); assert.match(await mode(), /Works offline(?! for now)/); assert.equal(await t.page.locator('#sheet [data-act=install]').count(), 0); await t.shot('app'); await t.hit('closeSheet');
      await t.page.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); }); await look(); assert.match(await mode(), /Not ready for offline yet/); assert.deepEqual(t.errors, []); await t.close();
    });
  },
  async links(s, t) {
    await s('a challenge waits for you, then says who won', async () => {
      const spec = { type: 'classic', level: 'easy', seed: 'friend', ed: 1, scene: 'park' };
      const o = await open('links', { hash: '#p=classic~easy~friend~1~park&c=95.1', store: taught });
      await o.page.locator('#sheet h2', { hasText: 'Can you beat 1:35?' }).waitFor(); await o.shot('challenge'); await o.page.locator('#yes').tap(); assert.deepEqual((await o.game()).spec, spec); assert.ok(await o.page.locator('#clock').isVisible());
      await o.solve(); assert.match(await o.result(), /You beat 1:35 by/); await o.hit('shareResult'); assert.match(await o.page.evaluate(() => shared[0]), /I beat your 1:35/); assert.equal(await o.read('records'), null); assert.deepEqual(o.errors, []); await o.close();
    });
    await s('a shared picture opens as the same picture', async () => { await t.start('mirror', 'easy'); await t.hit('menu'); await t.hit('shareGame'); const link = (await t.page.evaluate(() => shared[0])).match(/#p=\S+/)[0], spec = (await t.game()).spec, o = await open('links', { hash: link }); await o.page.locator('.pane').first().waitFor(); assert.deepEqual((await o.game()).spec, spec); await o.close(); });
    await s('daily links open that day, and tomorrow’s waits', async () => { const o = await open('links', { hash: '#daily=2026-12-20.torch.hard' }); await o.page.locator('.pane').first().waitFor(); assert.deepEqual((await o.game()).spec, dailySpec('2026-12-20', 'torch', 'hard')); await o.close(); const q = await open('links', { hash: '#daily=2099-01-01.dog.easy' }); await q.page.locator('#toast.on', { hasText: 'hasn’t started' }).waitFor(); await q.close(); });
    await s('broken links say so, and links from the future ask for an update', async () => { for (const [h, says] of [['#p=classic~easy', 'incomplete'], ['#p=classic~nope~x~1~park', 'incomplete'], ['#p=classic~easy~x~999~park', 'newer version'], ['#m=x~nowhere~1~1', 'incomplete'], ['#m=x~kitchen~1~900', 'incomplete'], ['#p=<b>~~~', 'incomplete']]) { const o = await open('links', { hash: h }); await o.page.locator('#toast.on', { hasText: says }).waitFor(); assert.deepEqual(o.errors, []); await o.close(); } });
  },
  async game(s, t) {
    await s('hints go one step at a time, and the first is free', async () => {
      await t.start('classic', 'medium'); await t.hit('hint'); await t.page.locator('.over .dim').first().waitFor({ state: 'attached' }); assert.equal((await t.game()).hints, 0); await t.hit('hintSay'); assert.equal((await t.game()).hints, 1);
      await t.hit('hintClose'); assert.equal(await t.page.locator('.dim').count(), 0); await t.hit('hint'); assert.equal(await t.act('hintSay').count(), 0); await t.hit('hintShow'); const g = await t.game(); assert.equal(g.hints, 1); assert.equal(g.found[0].how, 1); assert.equal(await t.page.locator('.ring.helped').count(), 2);
    });
    await s('tapping the spot while a hint is open counts as finding it', async () => { await t.page.waitForTimeout(2500); await t.hit('hint'); const n = (await t.page.evaluate(() => 0), (await t.puzzle()).changes.map((c, k) => ({ k, size: c.size })).sort((a, b) => b.size - a.size))[1].k; await t.find(n); const g = await t.game(); assert.deepEqual(g.found[1], { n, how: 0 }); assert.equal(await t.page.locator('.dim').count(), 0); });
    await s('zooming moves both pictures together, and taps still land', async () => {
      const at = () => t.page.locator('.art').evaluateAll((e) => e.map((x) => x.style.transform)); await t.hit('zoomIn'); await t.page.waitForTimeout(400); const [a, b] = await at(); assert.match(a, /scale\(1\.6\)/); assert.equal(a, b);
      const r = await t.page.locator('.pane').first().boundingBox(), p = await t.puzzle(), g = await t.game(), z = 1.6, cdp = await t.ctx.newCDPSession(t.page), send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
      const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
      await send('touchStart', [[cx - 40, cy], [cx + 40, cy]]); for (let k = 1; k <= 5; k++) await send('touchMove', [[cx - 40 - k * 8, cy], [cx + 40 + k * 8, cy]]); await send('touchEnd', []); await t.page.waitForTimeout(100);
      const scale = +(await at())[0].match(/scale\((.+?)\)/)[1]; assert.ok(Math.abs(scale - z * 2) < 0.05, `${scale}`); assert.equal((await t.game()).misses, g.misses);
      // The middle is still in the middle. Drag to put something there, then tap it.
      const n = p.changes.findIndex((c, k) => !g.found.some((f) => f.n === k)), [x0, y0, x1, y1] = p.changes[n].box, tx = (x0 + x1) / 2, ty = (y0 + y1) / 2;
      let [, vx, vy] = (await at())[0].match(/translate\((-?[\d.]+)px, (-?[\d.]+)px\)/).map(Number); const sx = r.x + vx + (tx / 400) * r.width * scale, sy = r.y + vy + (ty / 300) * r.height * scale;
      await send('touchStart', [[cx, cy]]); for (let k = 1; k <= 10; k++) await send('touchMove', [[cx + ((cx - sx) * k) / 10, cy + ((cy - sy) * k) / 10]]); await send('touchEnd', []); await t.page.waitForTimeout(80);
      [, vx, vy] = (await at())[0].match(/translate\((-?[\d.]+)px, (-?[\d.]+)px\)/).map(Number); await t.page.touchscreen.tap(r.x + vx + (tx / 400) * r.width * scale, r.y + vy + (ty / 300) * r.height * scale); await t.page.waitForTimeout(50); assert.ok((await t.game()).found.some((f) => f.n === n)); await t.shot('zoomed');
    });
    await s('leaving and coming back carries on', async () => { const g = await t.game(); await t.hit('leave'); await t.shot('home'); await t.page.reload(); await t.hit('resume'); await t.page.locator('.pane').first().waitFor(); assert.equal(await t.page.locator('.pane >> nth=0 >> .ring').count(), g.found.length); });
    await s('pause hides the pictures', async () => { await t.hit('menu'); await t.hit('menuPause'); assert.ok(await t.page.locator('#cover').isVisible()); assert.equal(await t.page.locator('.pane').first().isVisible(), false); await t.page.locator('#cover').tap(); assert.ok(await t.page.locator('.pane').first().isVisible()); });
    await s('starting again, and seeing the answers', async () => { await t.hit('menu'); await t.hit('askRestart'); await t.page.locator('#yes').tap(); assert.equal((await t.game()).found.length, 0); await t.hit('menu'); await t.hit('askReveal'); await t.page.locator('#yes').tap(); assert.match(await t.result(), /Here they are/); assert.equal(await t.page.locator('.emoji').count(), 0); await t.hit('quit'); assert.equal(await t.read('records'), null); });
    await s('a limit on wrong taps, for those who want one', async () => { await t.hit('settings'); await t.hit('pick', '[data-k=limit][data-v="3"]'); await t.hit('toggle', '[data-k=timer]'); await t.hit('closeSheet'); await t.start('classic', 'breezy'); assert.ok(await t.page.locator('#clock').isVisible()); for (let k = 0; k < 3; k++) { await t.miss(); await t.page.waitForTimeout(60); } await t.page.locator('#sheet h2', { hasText: '3 wrong taps' }).waitFor(); await t.act('closeSheet').last().tap(); await t.find(0); assert.equal((await t.game()).found.length, 1); await t.hit('leave'); });
    await s('several on the go, and a deleted one comes back', async () => { await t.start('dog', 'easy'); await t.hit('leave'); await t.choose(); const n = (await t.read('games')).length; assert.ok(n >= 2); await t.hit('saved'); assert.equal(await t.page.locator('.saved').count(), n); await t.act('discard').first().tap(); await t.page.locator('#toast.on button').tap(); assert.equal((await t.read('games')).length, n); await t.hit('closeSheet'); });
    await s('back steps back, and never leaves mid-game', async () => { await t.start('odd', 'easy'); await t.page.goBack(); await t.act('play').waitFor(); await t.choose('dog'); await t.page.goBack(); await t.page.locator('.types').first().waitFor(); assert.equal(await t.page.locator('#tabs [aria-current]').innerText(), 'Play'); await t.page.goBack(); await t.act('play').waitFor(); });
  },
  async replay(s, t) {
    await s('a finished game plays back, stopping where it took longest', async () => {
      await t.start('classic', 'breezy'); await t.page.evaluate(() => { }); await t.solve(); await t.result(); await t.hit('quit');
      await t.page.evaluate(() => { const r = JSON.parse(localStorage['spotty:replays']); r[0].log = r[0].log.map((l, k) => [k < 3 ? k * 4 + 2 : 60 + k * 3, ...l.slice(1)]); r[0].t = 76; localStorage['spotty:replays'] = JSON.stringify(r); }); await t.page.reload();
      await t.tab('stats'); await t.hit('replay'); await t.page.locator('.track').waitFor(); await t.page.locator('#film-say', { hasText: 'This one took you' }).waitFor(); await t.shot('film'); assert.equal(await t.page.locator('.pane >> nth=0 >> .ring').count(), 4);
      await t.hit('filmPlay'); await t.page.locator('#film-say', { hasText: '5 of 5' }).waitFor(); const b = await t.page.locator('#track').boundingBox(); await t.page.touchscreen.tap(b.x + 2, b.y + b.height / 2); assert.equal(await t.page.locator('.ring').count(), 0); await t.hit('leave'); await t.page.locator('.recent').waitFor();
    });
  },
  async make(s, t) {
    await s('tapping things changes them, and tapping again changes them back', async () => {
      await t.choose(); await t.hit('make'); await t.page.locator('.making').waitFor(); await t.shot('empty'); assert.ok(await t.act('makeSend').isDisabled());
      const rings = () => t.page.locator('.ring .line').evaluateAll((e) => e.map((r) => ['cx', 'cy', 'rx', 'ry'].map((a) => +r.getAttribute(a))));
      for (let y = 30; y < 290; y += 26) for (let x = 25; x < 390; x += 33) { const now = await rings(); if (now.length === 4) break; if (now.some(([cx, cy, rx, ry]) => Math.abs(x - cx) < rx + 6 && Math.abs(y - cy) < ry + 6)) continue; await t.at(x, y); await t.page.waitForTimeout(20); if (await t.page.locator('#sheet:visible').count()) { if (!now.length) await t.shot('ways'); await t.act('makeUse').first().tap(); await t.page.waitForTimeout(20); } }
      const was = await rings(); assert.equal(was.length, 4); await t.at(was[0][0], was[0][1]); await t.page.waitForTimeout(30); assert.equal((await rings()).length, 3); assert.match(await t.page.locator('#make-say').textContent(), /changes/); await t.shot('changed');
    });
    await s('it can be played, sent, and opened by somebody else', async () => {
      await t.hit('makeSend'); const link = (await t.page.evaluate(() => shared.at(-1))).match(/#m=\S+/)[0]; await t.hit('makeTry'); await t.page.locator('.pane').nth(1).waitFor(); const n = +(await t.page.locator('.pips i').count()); await t.hit('leave');
      const o = await open('make', { hash: link }); await o.page.locator('#sheet h2', { hasText: 'made this for you' }).waitFor(); await o.shot('link'); await o.page.locator('#yes').tap(); assert.equal(await o.page.locator('.pips i').count(), n); for (let k = 0; k < n; k++) { await o.hit('hint'); await o.hit('hintShow'); await o.page.waitForTimeout(2200); } assert.match(await o.result(), /found them all/); await o.shot('done'); assert.deepEqual(o.errors, []); await o.close();
    });
    await s('any scene can be chosen', async () => { await t.choose(); await t.hit('make'); await t.hit('makeScene'); await t.page.locator('.scenes').waitFor(); await t.shot('scenes'); await t.act('makeIn', '[data-v=park]').tap(); await t.page.locator('.title span', { hasText: 'Park' }).waitFor(); });
  },
  async photo(s, t) {
    const busy = await t.page.evaluate(() => { const c = document.createElement('canvas'); c.width = 1200; c.height = 1600; const x = c.getContext('2d'); for (let k = 0; k < 420; k++) { x.fillStyle = `hsl(${(k * 47) % 360} ${40 + (k % 5) * 12}% ${30 + (k % 7) * 8}%)`; x.beginPath(); const px = (k * 197) % 1200, py = (k * 331) % 1600; if (k % 2) x.arc(px, py, 20 + (k % 9) * 9, 0, 7); else x.rect(px, py, 40 + (k % 8) * 14, 30 + (k % 6) * 18); x.fill(); } return c.toDataURL('image/jpeg', 0.9).split(',')[1]; });
    const send = async (f) => { await t.choose(); const [c] = await Promise.all([t.page.waitForEvent('filechooser'), t.act('photo').last().tap()]); await c.setFiles(f); };
    await s('makes a puzzle from a photo', async () => { await send({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(busy, 'base64') }); await t.page.locator('.pane image').nth(1).waitFor({ state: 'attached' }); await t.page.waitForTimeout(400); await t.shot('board'); const n = await t.page.locator('.pips i').count(); assert.ok(n >= 4); for (let k = 0; k < n; k++) { await t.hit('hint'); await t.hit('hintShow'); await t.page.waitForTimeout(2200); } assert.match(await t.result(), /found them all/); await t.shot('done'); });
    await s('and isn’t kept, or counted', async () => { assert.equal(await t.read('records'), null); assert.ok(!JSON.stringify(await t.page.evaluate(() => ({ ...localStorage }))).includes('data:image')); await t.hit('quit'); });
    await s('a plain picture is turned down kindly', async () => { await send(blank); await t.page.locator('#sheet h2', { hasText: 'tricky' }).waitFor(); });
  },
  async data(s, t) {
    await s('a backup restores everything', async () => { await t.start('odd', 'breezy'); for (let k = 0; k < 5; k++) { await t.find(k); await t.page.waitForTimeout(900); } await t.result(); await t.hit('quit'); await t.hit('settings'); await t.shot('settings'); const [d] = await Promise.all([t.page.waitForEvent('download'), t.hit('backup')]), path = await d.path(); await t.hit('reset'); await t.page.locator('#yes').tap(); await t.page.waitForTimeout(500); assert.equal(await t.read('records'), null); await t.hit('settings'); const [f] = await Promise.all([t.page.waitForEvent('filechooser'), t.hit('restore')]); await f.setFiles(path); await t.page.waitForTimeout(600); assert.equal((await t.read('records')).length, 1); });
    await s('every theme and colour applies', async () => { await t.hit('settings'); for (const v of ['day', 'paper', 'night', 'black']) { await t.hit('pick', `[data-k=theme][data-v=${v}]`); assert.equal(await t.page.evaluate(() => document.documentElement.dataset.theme), v); } for (const v of ['coral', 'mint', 'sky', 'lilac']) await t.hit('pick', `[data-k=accent][data-v=${v}]`); await t.hit('pick', '[data-k=theme][data-v=night]'); await t.hit('closeSheet'); await t.shot('night'); await t.start('dog', 'hard'); await t.page.waitForTimeout(200); await t.shot('night-dog'); });
  },
  async tips(s, t) {
    await s('every kind has a worked example, that plays by itself or a step at a time', async () => {
      await t.tab('tips'); const say = t.page.locator('#example-say'), names = await t.act('watch').evaluateAll((b) => b.map((x) => x.dataset.k));
      for (const k of names) { await t.act('watch', `[data-k=${k}]`).last().tap(); await t.page.locator('.pane').nth(1).waitFor(); const said = [await say.innerText()]; if (k === 'colour') await t.shot('watch-0'); for (let n = 1; n < 4; n++) { await t.hit('exampleNext'); said.push(await say.innerText()); if (k === 'colour' || n === 3) { await t.page.waitForTimeout(400); await t.shot(`watch-${k}-${n}`); } } assert.equal(new Set(said).size, 4); assert.equal(await t.page.locator('.pane .ring').count(), 2); assert.equal(await t.page.evaluate(() => { const [a, b] = [...document.querySelectorAll('.drawn')].map((x) => x.innerHTML); return a === b; }), false); await t.hit('leave'); }
      await t.hit('watch', '[data-k=gone]'); await say.filter({ hasText: 'That’s the one' }).waitFor({ timeout: 15000 }); await t.hit('exampleAgain'); assert.doesNotMatch(await say.innerText(), /That’s the one/); await t.page.goBack(); await t.act('watch').first().waitFor(); assert.equal(await t.read('games'), null);
    });
    await s('each kind can be practised, and the coach remembers', async () => { await t.tab('tips'); await t.shot('page'); assert.equal(await t.act('watch').count(), 9); await t.hit('watch', '[data-k=turn]'); await t.hit('practise'); await t.page.locator('.pane').first().waitFor(); assert.ok((await t.puzzle()).changes.every((c) => c.k === 'turn')); await t.page.waitForTimeout(200); for (let k = 0; k < 2; k++) { await t.hit('hint'); await t.hit('hintShow'); await t.page.waitForTimeout(2300); } await t.hit('leave'); await t.page.locator('h2', { hasText: 'catch you out' }).waitFor(); });
  },
  async keys(s) {
    await s('a whole picture, with only a keyboard', async () => {
      const t = await open('keys', { store: taught, hasTouch: false, isMobile: false, viewport: { width: 1200, height: 800 } }), { page } = t;
      await page.locator('[data-act=play]').focus(); await page.keyboard.press('Enter'); await page.locator('[data-act=type][data-v=classic]').focus(); await page.keyboard.press('Enter'); await page.locator('[data-act=newGame][data-d=breezy]').focus(); await page.keyboard.press('Enter'); await page.locator('.pane').first().waitFor();
      await page.evaluate(() => document.activeElement?.blur()); let x = 200, y = 150; await page.keyboard.press('ArrowRight');
      for (const { box: b } of (await t.puzzle()).changes) { const tx = (b[0] + b[2]) / 2, ty = (b[1] + b[3]) / 2; while (Math.abs(tx - x) > 5) { const d = Math.sign(tx - x), far = Math.abs(tx - x) > 32; await page.keyboard.press(`${far ? 'Shift+' : ''}Arrow${d > 0 ? 'Right' : 'Left'}`); x = Math.max(0, Math.min(400, x + d * (far ? 32 : 8))); } while (Math.abs(ty - y) > 5) { const d = Math.sign(ty - y), far = Math.abs(ty - y) > 32; await page.keyboard.press(`${far ? 'Shift+' : ''}Arrow${d > 0 ? 'Down' : 'Up'}`); y = Math.max(0, Math.min(300, y + d * (far ? 32 : 8))); } await page.keyboard.press('Enter'); }
      await t.shot('desktop'); assert.match(await t.result(), /found them all/); assert.equal((await t.read('records'))[0].m, 0); assert.deepEqual(t.errors, []); await t.close();
    });
  },
  fits: (s) => fits(s, [[320, 568], [360, 640], [375, 667]]), fitsTurned: (s) => fits(s, [[430, 932], [667, 375], [844, 390]]), fitsWide: (s) => fits(s, [[820, 1180], [1180, 820], [1440, 900]]),
};
const only = process.argv[3]?.split(',');
if (only) for (const n of Object.keys(groups)) if (!only.includes(n)) delete groups[n];
const queue = Object.entries(groups), failed = [];
await Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) {
  const [n, fn] = queue.shift(), t = await open(n, { store: n === 'first' ? {} : taught });
  try { await fn((what, go) => step(n, what, go), t); assert.deepEqual(t.errors, []); } catch (e) { failed.push(e); if (out) await t.page.screenshot({ path: `${out}/FAILED-${n}.png` }).catch(() => {}); } finally { await t.close(); }
} }));
failed.forEach((f) => console.error(f));
console.log(failed.length ? `${failed.length} group(s) failed` : 'All good.');
await browser.close(); await close();
process.exitCode = failed.length ? 1 : 0;
