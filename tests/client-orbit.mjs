import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const url = process.env.TEST_URL || 'http://localhost:4173/';
const browser = await chromium.launch({
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

try {
  for (const [width, lang] of [[1440, 'ru'], [390, 'kk']]) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 1440 ? 1000 : 844 } });
    await ctx.addInitScript((lang) => {
      localStorage.setItem('mengold.v1', JSON.stringify({
        lang,
        sound: false,
        nick: 'TestPilot',
        nickOk: true,
        entrySeen: true,
        introSeen: true,
        played: 0,
        answered: 0,
        correct: 0,
        best: {},
        wrong: [],
        last: {},
      }));
    }, lang);

    await ctx.route('**/api/*', (r) => r.fulfill({ json: { status: 'success', value: [] } }));

    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));

    await p.goto(url);
    await p.locator('#clientOrbitBtn').waitFor({ state: 'visible' });

    // Open client orbit menu
    await p.locator('#clientOrbitBtn').click();
    await p.locator('#orbitCodeIn').waitFor({ state: 'visible' });

    // Invalid code shows error
    await p.locator('#orbitCodeIn').fill('NOPE999');
    await p.locator('#orbitCodeGo').click();
    assert.equal(await p.locator('#orbitCodeSt').getAttribute('data-tone'), 'bad');

    // Valid code DEMO switches orbit
    await p.locator('#orbitCodeIn').fill('demo');
    await p.locator('#orbitCodeGo').click();
    await p.locator('.orbit-card[data-id="client-demo-space"]').waitFor({ state: 'attached' });
    assert.equal(await p.locator('#clientOrbitBtn').getAttribute('aria-pressed'), 'true');

    // Play the client quiz and submit to client leaderboard
    await p.locator('#mainCta').click();
    await p.locator('[data-act="start"]').click();
    for (let i = 0; i < 5; i++) {
      await p.locator('.ans').first().click();
      await p.locator('[data-act="next"]').click();
    }
    await p.locator('.res-card').waitFor({ state: 'visible' });
    await p.locator('#lbLine [data-act="board"]').click();

    // Verify client leaderboard shows TestPilot
    await p.locator('.bp-row.me').waitFor({ state: 'visible' });
    const rowText = await p.locator('.bp-row.me').innerText();
    assert.ok(rowText.includes('TestPilot'), 'Client leaderboard should list TestPilot');

    // Exit client board -> back to client orbit -> open menu -> leave client orbit
    await p.locator('.bp-head [data-act="exit"]').click();
    await p.locator('#clientOrbitBtn').click();
    await p.locator('[data-act="leave"]').click();
    await p.locator('.orbit-card[data-id="culture"]').waitFor({ state: 'attached' });
    assert.equal(await p.locator('#clientOrbitBtn').getAttribute('aria-pressed'), 'false');

    // Direct #orbit=DEMO hash activates client orbit
    await p.goto(`${url}#orbit=DEMO`);
    await p.locator('.orbit-card[data-id="client-demo-space"]').waitFor({ state: 'attached' });
    assert.equal(await p.locator('#clientOrbitBtn').getAttribute('aria-pressed'), 'true');

    assert.deepEqual(errors, []);
    console.log(`Client orbit ${width} ${lang}: menu, validation, orbit switch, quiz, local board, leave & #orbit=DEMO hash PASS`);
    await ctx.close();
  }
} finally {
  await browser.close();
}
