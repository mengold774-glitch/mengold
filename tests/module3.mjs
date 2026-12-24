import { chromium } from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const questions = JSON.parse(fs.readFileSync(new URL('../src/modules/culture/questions.json', import.meta.url)));
const audit = JSON.parse(fs.readFileSync(new URL('../src/modules/culture/source-audit.json', import.meta.url)));
assert.equal(questions.length, 150);
assert.equal(new Set(questions.map(q => q.id)).size, 150);
for (let i = 0; i < questions.length; i++) {
  const q = questions[i], a = audit.questions[i];
  assert.equal(q.block, a.block);
  assert.equal(q.number, a.number);
  assert.equal(q.a, 'ABCDE'.indexOf(a.key));
  assert.equal(q.why, '', 'No invented explanations');
  for (const lang of ['ru', 'kk']) {
    assert.ok(q[lang].q.trim());
    assert.equal(q[lang].o.length, a.options);
    assert.ok(q[lang].o.every(o => o.trim() && !/Дұрыс жауап|Correct answer/.test(o)));
    assert.ok(q.a >= 0 && q.a < q[lang].o.length);
  }
}
for (let block = 1; block <= 15; block++) assert.equal(questions.filter(q => q.block === block).length, 10);

const url = process.env.TEST_URL || 'http://127.0.0.1:4173/';
const out = process.env.SCREENSHOTS || '/tmp/module3-shots';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const results = [];
try {
  for (const [lang, mobile, mode, count] of [['ru', false, 'train', 150], ['kk', true, 'round', 150], ['both', true, 'train', 10]]) {
    const label = `${mobile ? 'mobile' : 'desktop'}-${lang}`;
    const ctx = await browser.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 1000 }, isMobile: mobile });
    await ctx.addInitScript(lang => localStorage.setItem('mengold.v1', JSON.stringify({ nick: 'SourceVisitor', nickOk: true, lang, sound: false })), lang);
    const calls = [], errors = [];
    await ctx.route('**/api/*', async route => {
      const body = route.request().postDataJSON();
      calls.push(body);
      let value = [];
      // Full-module source audit runs as an active subscriber; Free access is tested separately.
      if (body.path === 'subscriptions:status') value = { tier: 'plus', creator: false, expiresAt: Date.now() + 86400000, badges: ['plus'] };
      if (body.path === 'leaderboard:top') value = { players: 0, list: [] };
      if (body.path === 'leaderboard:me') value = null;
      if (body.path === 'leaderboard:submit') value = { gained: 100, rank: 1 };
      await route.fulfill({ json: { status: 'success', value } });
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(url);
    const card = page.locator('.orbit-card[data-id=culture]');
    await card.waitFor({ state: 'attached' });
    assert.match(await page.locator('#eyebrow').textContent(), /2.*351/);
    assert.equal(await card.getAttribute('title'), lang === 'kk' ? 'Мәдениет және психология' : 'Культура и психология');
    const russianCard = page.locator('.orbit-card[data-id=russian]');
    assert.equal(await russianCard.count(), 1);
    assert.equal(await russianCard.getAttribute('title'), lang === 'kk' ? 'Орыс тілі' : 'Русский язык');
    assert.match(await russianCard.locator('.oc-meta').textContent(), /201/);
    for (const id of ['all', 'soc', 'pol', 'mix', 'blitz', 'orbit', 'rus']) {
      assert.equal(await page.locator(`.orbit-card[data-id=${id}]`).count(), 0, `${id} orbit should be removed`);
    }
    assert.match(await card.locator('.oc-meta').textContent(), /150/);
    // Stop the orbit by hovering the actual card, then enter via its own control.
    await card.dispatchEvent('mouseenter');
    await page.waitForTimeout(1100);
    await page.screenshot({ path: `${out}/${label}-orbit.png` });
    await card.click({ force: true });
    await page.locator('.lobby').waitFor();
    assert.equal(await page.locator('.lobby h1').textContent(), lang === 'kk' ? 'Мәдениет және психология' : 'Культура и психология');
    await page.screenshot({ path: `${out}/${label}-lobby.png` });
    await page.locator(`[data-mode=${mode}]`).click();
    await page.locator(`[data-count="${count}"]`).click();
    await page.locator('[data-act=start]').click();
    const seen = new Set(), orders = new Set();
    for (let i = 0; i < count; i++) {
      await page.locator('.qtext').waitFor();
      const text = await page.locator('.qtext').textContent();
      const order = await page.locator('.ans').evaluateAll(bs => bs.map(b => +b.dataset.oi));
      const rendered = await page.locator('.atext').allTextContents();
      const display = (q, field, oi) => {
        const pick = l => oi == null ? q[l][field] : q[l][field][oi];
        return lang !== 'both' ? pick(lang) : (pick('kk').trim().toLowerCase() === pick('ru').trim().toLowerCase() ? pick('ru') : pick('kk') + pick('ru'));
      };
      // The file repeats the humanistic-function question in blocks 1 and 8.
      const q = questions.find(q => !seen.has(q.id) && text === display(q, 'q')
        && q.ru.o.length === order.length && order.every((oi, k) => rendered[k] === display(q, 'o', oi)));
      assert.ok(q, `Exact source question: ${text}`);
      assert.ok(!seen.has(q.id), 'No repeated question');
      seen.add(q.id);
      assert.deepEqual([...order].sort(), q.ru.o.map((_, i) => i));
      orders.add(order.join(''));
      for (let k = 0; k < order.length; k++) {
        const oi = order[k];
        const expected = lang === 'both'
          ? (q.kk.o[oi].trim().toLowerCase() === q.ru.o[oi].trim().toLowerCase() ? q.ru.o[oi] : q.kk.o[oi] + q.ru.o[oi])
          : q[lang].o[oi];
        assert.equal(await page.locator('.atext').nth(k).textContent(), expected);
      }
      if (i === 0) await page.screenshot({ path: `${out}/${label}-question.png` });
      // Include one error, then verify feedback and review use only the file's key.
      const picked = i === 0 ? (q.a + 1) % q.ru.o.length : q.a;
      await page.locator(`.ans[data-oi="${picked}"]`).click();
      assert.equal(await page.locator('.ans.ok').getAttribute('data-oi'), String(q.a));
      assert.equal(await page.locator('.why').textContent(), '');
      if (i === 0) {
        await page.waitForTimeout(450); // Capture settled answer/sheet animations.
        await page.screenshot({ path: `${out}/${label}-feedback.png` });
      }
      await page.locator('[data-act=next]').click();
    }
    await page.locator('.result').waitFor();
    assert.match(await page.locator('.res-top .lead').textContent(), new RegExp(`${count - 1} / ${count}`));
    assert.equal(await page.locator('.review li').count(), 1);
    assert.ok(orders.size > 1, 'Options shuffled at play time');
    if (count === 150) assert.equal(seen.size, 150);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.locator('#lbLine[data-tone=ok]').waitFor();
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${out}/${label}-results.png`, fullPage: true });
    await page.locator('.review li').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${out}/${label}-review.png` });
    const state = await page.evaluate(() => JSON.parse(localStorage.getItem('mengold.v1')));
    assert.equal(state.wrong.length, 1);
    assert.ok(state.wrong[0].startsWith('culture-'));
    assert.deepEqual(errors, []);
    assert.equal(calls.filter(c => c.path === 'leaderboard:submit').length, 1);
    assert.equal(calls.find(c => c.path === 'leaderboard:submit').args.setId, 'culture');
    results.push({ label, mode, count, seen: seen.size, distinctOrders: orders.size, errors });
    await ctx.close();
  }
  fs.writeFileSync(`${out}/results.json`, JSON.stringify(results, null, 2));
  console.log(JSON.stringify({ passed: true, results, out }, null, 2));
} finally { await browser.close(); }
