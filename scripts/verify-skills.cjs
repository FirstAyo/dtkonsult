const assert = require('node:assert/strict');
const { mkdirSync } = require('node:fs');
// Supply Playwright from your development environment; no production dependency.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

(async () => {
  mkdirSync('output/skills-review', { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
  const errors = [];
  try {
    for (const width of [1440, 390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.on('pageerror', error => errors.push(error.message));
      const startTime = new Date();
      await page.clock.install({ time: startTime });
      await page.clock.pauseAt(startTime);
      await page.goto('http://127.0.0.1:4173/computer-skills');
      await page.locator('.hero-image').evaluate(image => image.decode());
      assert.deepEqual(await page.locator('h1').allTextContents(), ['Computer Skills']);
      assert.equal(await page.locator('.skill-card').count(), 10);
      assert.equal(await page.getByRole('heading', { name: 'Browse Our Computer Skills', exact: true }).count(), 1);
      assert.equal(await page.locator('.slide-dots button').count(), 4);
      const initialHeight = await page.locator('.hero').evaluate(el => el.offsetHeight);
      assert.equal(await page.locator('.hero-skill-name').textContent(), 'Web Design');
      await page.clock.runFor(6400);
      assert.equal(await page.locator('.hero-skill-name').textContent(), 'Web Design');
      await page.clock.runFor(100);
      assert.equal(await page.locator('.hero-skill-name').textContent(), 'UI/UX Design');
      await page.getByRole('button', { name: 'Pause slide rotation' }).click();
      await page.clock.runFor(13000);
      assert.equal(await page.locator('.hero-skill-name').textContent(), 'UI/UX Design');
      await page.getByRole('button', { name: 'Next slide', exact: true }).press('End');
      assert.equal(await page.locator('.hero-skill-name').textContent(), 'SQL & Databases');
      await page.getByRole('button', { name: 'Next slide', exact: true }).press('ArrowRight');
      assert.equal(await page.locator('.hero-skill-name').textContent(), 'Web Design');
      for (const name of ['Web Design', 'UI/UX Design', 'Microsoft Office', 'SQL & Databases']) {
        await page.getByRole('button', { name: `Show ${name} slide`, exact: true }).click();
        await page.locator('.hero-image').evaluate(image => image.decode());
        assert.equal(await page.locator('.hero-skill-name').textContent(), name);
        assert.equal(await page.locator('.hero').evaluate(el => el.offsetHeight), initialHeight);
        assert.equal(await page.locator('.hero-actions a').getAttribute('href'), '#skills-catalogue');
      }
      await page.getByRole('button', { name: 'Start slide rotation' }).click();
      await page.mouse.move(width - 1, 899);
      await page.getByRole('button', { name: 'Pause slide rotation' }).waitFor();
      await page.waitForTimeout(50);
      await page.getByRole('button', { name: 'Pause slide rotation' }).click();
      await page.getByRole('button', { name: 'Show Web Design slide', exact: true }).click();
      await page.clock.runFor(1000);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.screenshot({ path: `output/skills-review/skills-${width}.png`, fullPage: true });
      for (const card of await page.locator('.skill-card').all()) {
        await card.scrollIntoViewIfNeeded();
        assert.equal(await card.isVisible(), true);
        assert.equal(await card.locator('a').count(), 2);
        const box = await card.boundingBox();
        assert.ok(box.x >= 0 && box.x + box.width <= width);
      }
      await page.getByRole('link', { name: 'Browse Our Skills' }).click();
      assert.equal(new URL(page.url()).hash, '#skills-catalogue');
      await page.goto('http://127.0.0.1:4173/');
      assert.equal(await page.locator('.slide-dots button').count(), 2);
      assert.equal(await page.locator('.hero').evaluate(el => el.offsetHeight), initialHeight);
      console.log(`PASS ${width}px: carousel, images, controls, timing, catalogue, 10 cards, homepage height`);
      await page.close();
    }
    const resumePage = await browser.newPage();
    await resumePage.goto('http://127.0.0.1:4173/computer-skills');
    await resumePage.getByRole('button', { name: 'Show SQL & Databases slide', exact: true }).click();
    await resumePage.getByRole('button', { name: 'Start slide rotation' }).click();
    await resumePage.mouse.move(1279, 719);
    await resumePage.getByRole('heading', { name: 'Web Design', exact: true, level: 2 }).waitFor({ timeout: 9000 });
    console.log('PASS autoplay resumes after pressing Play');
    await resumePage.close();
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await page.clock.install();
    await page.goto('http://127.0.0.1:4173/computer-skills');
    await page.getByRole('button', { name: 'Start slide rotation' }).waitFor();
    await page.clock.runFor(13000);
    assert.equal(await page.locator('.hero-skill-name').textContent(), 'Web Design');
    assert.equal(await page.locator('.hero-image').evaluate(el => getComputedStyle(el).animationName), 'none');
    assert.deepEqual(errors, []);
    console.log('PASS reduced motion: autoplay paused and transitions disabled; no runtime errors');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
