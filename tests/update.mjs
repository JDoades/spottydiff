// Releases new versions under a running app: node tests/update.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { makePuzzle } from '../js/engine.js';
import { serve } from './serve.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
let release = 1;
const { url, close } = await serve('/', (p, b) => (p === '/sw.js' ? String(b).replace(/VERSION = '\w*'/, `VERSION = 'test${release}'`) : p === '/js/version.js' ? String(b).replace(/\bn: \d+/, `n: ${release}`) : p === '/index.html' ? String(b).replace('<body', `<body data-release="${release}"`) : b));
const browser = await chromium.launch(), ctx = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined });
await ctx.addInitScript(() => { try { localStorage['spotty:installAsked'] ??= Date.now(); sessionStorage.loads = +(sessionStorage.loads || 0) + 1; } catch {} });
const page = await ctx.newPage(), errors = [], act = (a, more = '') => page.locator(`[data-act=${a}]${more}`);
page.setDefaultTimeout(8000); page.on('pageerror', (e) => errors.push(e.stack));
const loads = () => page.evaluate(() => +sessionStorage.loads), look = () => page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
const running = (n) => page.locator(`body[data-release="${n}"]`).waitFor({ state: 'attached' });
try {
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(1500);
  assert.equal(await loads(), 1);
  console.log('ok   a first visit doesn’t reload');

  release = 2; await look(); await running(2);
  await page.waitForTimeout(1500);
  assert.equal(await loads(), 2);
  assert.equal(await page.locator('#toast.on').count(), 0);
  console.log('ok   a new version goes in by itself, once');

  await page.locator('#tabs [data-v=tips]').tap(); await page.evaluate(() => scrollTo(0, 400)); await page.waitForTimeout(300);
  release = 3; await look(); await running(3);
  await page.locator('#tabs [data-v=tips][aria-current]').waitFor(); await page.waitForTimeout(200);
  assert.ok(Math.abs(await page.evaluate(() => scrollY) - 400) < 5);
  console.log('ok   and stays on the same page');

  await page.locator('#tabs [data-v=home]').tap(); await act('play').tap(); await act('type', '[data-v=classic]').tap(); await act('newGame', '[data-d=easy]').tap(); await page.locator('#board .pane').first().waitFor();
  const g = await page.evaluate(() => JSON.parse(localStorage['spotty:games'])[0]), b = makePuzzle(g.spec).changes[0].box;
  release = 4; await look();
  await page.waitForTimeout(2500);
  assert.equal(await loads(), 3); assert.ok(await page.locator('#board').isVisible());
  const r = await page.locator('.pane').first().boundingBox(); await page.touchscreen.tap(r.x + ((b[0] + b[2]) / 800) * r.width, r.y + ((b[1] + b[3]) / 600) * r.height);
  await act('leave').tap(); await page.locator('#tabs [data-v=daily]').tap(); await act('settings').tap(); await page.waitForTimeout(2500);
  assert.equal(await loads(), 3);
  await act('closeSheet').tap(); await running(4);
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage['spotty:games'])[0].found), [{ n: 0, how: 0 }]);
  console.log('ok   never during a game or with something open, and the game is kept');

  await page.locator('#tabs [data-v=home]').tap();
  const about = async () => { await act('about').tap(); return page.locator('.version strong').textContent(); }, says = (t) => page.locator('#version', { hasText: t }).waitFor();
  assert.equal(await about(), 'Version 4'); await says('on the latest version');
  await act('closeSheet').tap(); release = 5;
  assert.equal(await about(), 'Version 4'); await says('is ready. It goes in when you close this');
  await page.waitForTimeout(2000); await act('closeSheet').tap(); await running(5);
  assert.equal(await about(), 'Version 5'); await says('on the latest version'); await act('closeSheet').tap();
  await ctx.setOffline(true); assert.equal(await about(), 'Version 5'); await says('You’re offline'); await act('closeSheet').tap();
  await ctx.setOffline(false);
  console.log('ok   tapping the name shows the version that’s running, and finds a newer one');
  assert.deepEqual(errors, []);
} finally { await browser.close(); await close(); }
