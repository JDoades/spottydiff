// Visits once, shuts the server down for real, then plays: node tests/offline.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { TYPES, levelsFor } from '../js/engine.js';
import { serve, blank } from './serve.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const { url, close } = await serve('/spottydiff/'); // a subfolder, as on GitHub Pages
const browser = await chromium.launch(), ctx = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined });
await ctx.addInitScript(() => { try { localStorage['spotty:installAsked'] ??= Date.now(); } catch {} });
try {
  let page = await ctx.newPage();
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.close();
  await close();
  await assert.rejects(fetch(url), 'server is really gone');

  page = await ctx.newPage();
  const problems = [], outside = [], act = (a, more = '') => page.locator(`[data-act=${a}]${more}`);
  page.on('pageerror', (e) => problems.push(e.stack)); page.on('requestfailed', (q) => problems.push(q.url()));
  page.on('request', (q) => { if (!q.url().startsWith(url) && !/^(data|blob):/.test(q.url())) outside.push(q.url()); });
  await page.goto(url);
  let made = 0;
  for (const { id: v } of TYPES) for (const { id: d } of levelsFor(v)) {
    made++;
    await act('play').tap(); await act('type', `[data-v=${v}]`).tap(); await act('newGame', `[data-d=${d}]`).tap(); await page.locator('#board').waitFor(); await act('leave').tap();
  }
  console.log(`ok   ${made} new pictures made`);
  await page.locator('#tabs [data-v=daily]').tap(); await act('typePick', '[data-v=dog]').tap(); await act('playDaily', '[data-d=easy]').tap(); await act('hint').tap(); await page.locator('#hintbox').waitFor(); await act('hintClose').tap(); await act('leave').tap();
  console.log('ok   dailies and hints');
  await page.locator('#tabs [data-v=tips]').tap(); await act('watch', '[data-k=flip]').tap(); await act('practise').tap(); await page.locator('.tools').waitFor(); await act('leave').tap();
  await page.locator('#tabs [data-v=home]').tap(); await act('play').tap(); await act('make').tap(); await page.locator('.making').waitFor(); await act('leave').tap();
  await act('play').tap();
  const [f] = await Promise.all([page.waitForEvent('filechooser'), act('photo').tap()]); await f.setFiles(blank); await page.locator('#sheet h2', { hasText: 'tricky' }).waitFor(); await page.locator('#sheet [data-act=closeSheet]').tap();
  console.log('ok   practice, making one, and the photo reader');
  assert.ok(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px "Atkinson Next"') && [...document.fonts].some((x) => x.status === 'loaded'); }));
  await page.goto('about:blank'); await page.goto(`${url}#daily`); await page.locator('.boxes').waitFor();
  console.log('ok   opens again from a link, font loaded');
  await page.locator('#tabs [data-v=home]').tap(); await act('about').tap(); await page.locator('#mode .ok', { hasText: 'Works offline' }).waitFor();
  console.log('ok   and says it works offline');
  assert.deepEqual(problems, []); assert.deepEqual(outside, []);
  console.log('Fully offline.');
} catch (e) { console.error(e); process.exitCode = 1; } finally { await browser.close(); }
