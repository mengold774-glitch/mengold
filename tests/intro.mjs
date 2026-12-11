import { chromium } from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const url = process.env.TEST_URL || 'http://127.0.0.1:4173/';
const out = process.env.INTRO_SCREENSHOTS || '/tmp/intro-shots';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const results = [];
async function visit({ lang = 'ru', width = 1440, height = 1000, saved = {}, hash = '', reducedMotion = 'no-preference' } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion });
  await ctx.addInitScript(({ lang, saved }) => {
    if (!localStorage.getItem('mengold.v1')) localStorage.setItem('mengold.v1', JSON.stringify({ lang, sound: false, entrySeen: true, ...saved }));
    window.__contexts = new Set();
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      const result = orig.call(this, type, ...args);
      if (result && /webgl/.test(type)) window.__contexts.add(result);
      return result;
    };
  }, { lang, saved });
  const page = await ctx.newPage();
  const errors = [], mutations = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && /WebGL|THREE|shader/i.test(m.text())) errors.push(m.text()); });
  page.on('request', r => { if (r.url().endsWith('/api/mutation')) mutations.push(r.postData()); });
  await ctx.route('**/api/*', async r => {
    const { path } = r.request().postDataJSON();
    let value = [];
    if (path === 'community:get') value = null;
    if (path === 'leaderboard:top') value = { players: 0, list: [] };
    if (path === 'leaderboard:me') value = null;
    await r.fulfill({ json: { status: 'success', value } });
  });
  await page.goto(url + hash);
  await page.locator('body.ready').waitFor();
  return { page, ctx, errors, mutations };
}
try {
  for (const width of [1440, 768, 390, 320]) for (const lang of ['ru', 'kk']) {
    const label = `${width === 1440 ? 'desktop' : width === 768 ? 'tablet' : width === 390 ? 'mobile' : 'small'}-${lang}`;
    const { page, ctx, errors, mutations } = await visit({ width, height: width === 1440 ? 1000 : 844, lang });
    await page.locator('.is-intro').waitFor();
    await page.waitForTimeout(450);
    assert.equal(await page.locator('#overlay').isVisible(), false, 'No nickname gate over welcome');
    assert.equal(await page.locator('#introTitle').count(), 1);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.equal(await page.locator('#layerFront').evaluate(e => e.inert), true);
    await page.screenshot({ path: `${out}/after-${label}.png`, fullPage: true });
    // Tab order must reach the start button, with a real visible focus outline.
    await page.locator('[data-intro=start]').first().focus();
    assert.equal(await page.locator('[data-intro=start]').first().evaluate(e => getComputedStyle(e).outlineStyle), 'solid');
    await page.keyboard.press('Enter');
    await page.locator('#intro').waitFor({ state: 'hidden' });
    assert.equal(await page.locator('#mainCta').evaluate(e => e === document.activeElement), true);
    if (width === 1440 && lang === 'ru') {
      await page.waitForTimeout(350);
      await page.screenshot({ path: `${out}/flight-midpoint.png` });
      const mix = Number(await page.locator('#saturn').getAttribute('data-intro-mix'));
      assert(mix > 0 && mix < 1, 'Start interpolates the real Saturn camera');
    }
    await page.waitForTimeout(1200);
    assert.equal(await page.locator('#saturn').getAttribute('data-intro-mix'), '0.000');
    assert.equal(await page.locator('#layerFront').evaluate(e => e.inert), false);
    await page.screenshot({ path: `${out}/home-${label}.png` });
    await page.reload();
    assert.equal(await page.locator('#intro').isVisible(), false, 'Saved dismissal bypasses intro on reload');
    assert.equal(await page.evaluate(() => window.__contexts.size), 1);
    assert.deepEqual(errors, []);
    assert.deepEqual(mutations, []);
    results.push({ label, passed: true });
    await ctx.close();
  }
  // Header language control works without leaving or restarting the intro.
  {
    const { page, ctx } = await visit();
    await page.locator('[data-lang=kk]').click();
    assert.match(await page.locator('#introTitle').innerText(), /Біліміңді/);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#intro').isVisible(), false);
    await ctx.close();
  }
  for (const saved of [{ nick: 'ReturningVisitor' }, { introSeen: true }]) {
    const { page, ctx } = await visit({ saved });
    assert.equal(await page.locator('#intro').isVisible(), false, 'Returning visitor goes straight home');
    await ctx.close();
  }
  // Shared links never get an intro, with or without an existing nickname.
  for (const saved of [{}, { nick: 'ReturningVisitor' }]) {
    const { page, ctx } = await visit({ saved, hash: '#quiz=missing-fixture' });
    assert.equal(await page.locator('#intro').isVisible(), false);
    await page.locator('#overlay').waitFor({ state: 'visible' });
    await ctx.close();
  }
  // Same-tab shared links also dismiss the welcome screen.
  {
    const { page, ctx } = await visit();
    await page.evaluate(() => { location.hash = '#quiz=missing-fixture'; });
    await page.locator('#intro').waitFor({ state: 'hidden' });
    await page.locator('#overlay').waitFor({ state: 'visible' });
    await ctx.close();
  }
  for (const action of ['board', 'create']) {
    const { page, ctx } = await visit();
    await page.locator(`[data-intro=${action}]`).click();
    assert.equal(await page.locator('#intro').isVisible(), false);
    await page.locator('.nick-card').waitFor();
    // Registration is fully intercepted by the fixture; no real player is created.
    await page.locator('#nickIn').fill('IntroFixture');
    await page.locator('#nickGo').click();
    await page.locator(action === 'board' ? '.board' : '#mercury').waitFor({ state: 'attached' });
    await page.locator('[data-act=exit]').click();
    assert.equal(await page.locator('#intro').isVisible(), false, 'Returning from a shortcut stays at home');
    await ctx.close();
  }
  {
    const { page, ctx } = await visit();
    await page.locator('#introSkip').click();
    await page.locator('#mainCta').click();
    await page.locator('#nickIn').fill('IntroQuizFixture');
    await page.locator('#nickGo').click();
    await page.locator('.lobby-card:not(.nick-card)').waitFor();
    assert.equal(await page.locator('#intro').isVisible(), false);
    await ctx.close();
  }
  {
    const { page, ctx, errors } = await visit({ width: 320, height: 640, lang: 'kk', reducedMotion: 'reduce' });
    await page.locator('.is-intro').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(100);
    await page.screenshot({ path: `${out}/reduced-motion-320-kk.png`, fullPage: true });
    const canvas = page.locator('.planet-canvas');
    const stillA = await canvas.screenshot();
    await page.waitForTimeout(250);
    const stillB = await canvas.screenshot();
    assert(stillA.equals(stillB), 'Reduced motion Saturn stays still');
    await page.locator('#introSkip').click();
    await page.waitForTimeout(60);
    assert.equal(await page.locator('#saturn').getAttribute('data-intro-mix'), '0.000');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  fs.writeFileSync(`${out}/intro-results.json`, JSON.stringify(results, null, 2));
  console.log(`Intro: ${results.length} RU/KK viewport combinations + returning visitors, keyboard, shared links, shortcuts and reduced motion passed.`);
} finally {
  await browser.close();
}
