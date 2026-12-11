const assert = require('node:assert/strict');
const { mkdirSync } = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { pages: { agriculture }, farmingActivities } = require('../src/site-content.json');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';

(async () => {
  mkdirSync('output/agriculture-review', { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
  const errors = [];
  try {
    for (const width of [1440, 390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.on('pageerror', error => errors.push(error.message));
      await page.clock.install();
      await page.goto(base + '/agriculture');
      assert.deepEqual(await page.locator('h1').allTextContents(), ['Agriculture']);
      assert.equal(await page.locator('.farm-card').count(), 5);
      assert.equal(await page.locator('.slide-dots button').count(), 5);
      const height = await page.locator('.hero').evaluate(el => el.offsetHeight);
      await page.clock.runFor(6400);
      assert.equal(await page.locator('.hero-skill-name').textContent(), 'Fish Farming');
      await page.clock.runFor(100);
      await page.getByRole('heading', { name: 'Tomato Farming', level: 2, exact: true }).waitFor();
      await page.getByRole('button', { name: 'Pause slide rotation' }).click();
      await page.clock.runFor(13000);
      assert.equal(await page.locator('.hero-skill-name').textContent(), 'Tomato Farming');
      await page.getByRole('button', { name: 'Next slide', exact: true }).press('End');
      assert.equal(await page.locator('.hero-skill-name').textContent(), 'Vegetable Farming');
      await page.getByRole('button', { name: 'Next slide', exact: true }).press('ArrowRight');
      assert.equal(await page.locator('.hero-skill-name').textContent(), 'Fish Farming');
      for (const slide of agriculture.slides) {
        await page.getByRole('button', { name: `Show ${slide.label} slide`, exact: true }).click();
        await page.locator('.hero-image').evaluate(image => image.decode());
        assert.equal(await page.locator('.hero-skill-name').textContent(), slide.title);
        assert.equal(await page.locator('.hero-actions a').getAttribute('href'), '/agriculture/' + slide.id);
        assert.equal(await page.locator('.hero').evaluate(el => el.offsetHeight), height);
        await page.clock.runFor(800);
        await page.locator('.hero').screenshot({ path: `output/agriculture-review/${slide.id}-${width}.png` });
        const controls = await page.locator('.slide-controls').boundingBox();
        const arrows = await page.locator('.slide-arrows').boundingBox();
        assert.ok(controls.x + controls.width <= arrows.x + 1, 'Controls must not overlap');
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      for (const [i, card] of (await page.locator('.farm-card').all()).entries()) {
        await card.scrollIntoViewIfNeeded();
        assert.equal(await card.locator('.inquiry-actions a').count(), 2);
        assert.equal(await card.getByRole('link', { name: 'Email inquiry about ' + farmingActivities[i].name }).getAttribute('href'), '/contact?service=' + farmingActivities[i].id);
        assert.ok((await card.getByRole('link', { name: 'WhatsApp about ' + farmingActivities[i].name }).getAttribute('href')).startsWith('https://wa.me/'));
        assert.equal(await card.locator('.farm-card-link').getAttribute('href'), '/agriculture/' + farmingActivities[i].id);
        const box = await card.boundingBox();
        assert.ok(box.x >= 0 && box.x + box.width <= width);
      }
      await page.goto(base + '/');
      assert.equal(await page.locator('.hero').evaluate(el => el.offsetHeight), height);
      console.log(`PASS ${width}px: five slides, images, links, cards, controls, timing, equal hero height, no overflow`);
      await page.close();
    }
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await page.clock.install();
    await page.goto(base + '/agriculture');
    await page.getByRole('button', { name: 'Start slide rotation' }).waitFor();
    await page.clock.runFor(13000);
    assert.equal(await page.locator('.hero-skill-name').textContent(), 'Fish Farming');
    assert.equal(await page.locator('.hero-image').evaluate(el => getComputedStyle(el).animationName), 'none');
    for (const slide of agriculture.slides) {
      await page.goto(base + '/agriculture');
      await page.getByRole('button', { name: `Show ${slide.label} slide`, exact: true }).click();
      await page.locator('.hero-actions a').click();
      assert.equal(new URL(page.url()).pathname, '/agriculture/' + slide.id);
      assert.deepEqual(await page.locator('h1').allTextContents(), [slide.title]);
    }
    assert.deepEqual(errors, []);
    console.log('PASS reduced motion and navigation to all five correct farm detail pages; no runtime errors');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
