const assert = require('node:assert/strict');
const { mkdirSync } = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { pages: { about: { committee } } } = require('../src/site-content.json');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';

(async () => {
  mkdirSync('output/management-review', { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
  const errors = [];
  try {
    for (const width of [1440, 1024, 820, 768, 390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + '/about');
      assert.deepEqual(await page.locator('h1').allTextContents(), ['About Us']);
      assert.equal(await page.locator('.member-portrait-card').count(), 3);
      assert.equal(await page.locator('.member-bio-card').count(), 3);
      assert.equal(await page.locator('.member-bio-card img').count(), 0);
      assert.deepEqual(await page.locator('.member-portrait-card h3').allTextContents(), committee.members.map(member => member.name));
      assert.deepEqual(await page.locator('.member-bio-card p').allTextContents(), committee.members.map(member => member.description));
      assert.equal(await page.locator('.member-photo-label').count(), 3);
      for (const img of await page.locator('.brand-logo, .member-photo-wrap img').all()) {
        await img.scrollIntoViewIfNeeded();
        await img.evaluate(el => el.decode());
        const bounds = await img.boundingBox();
        assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width);
      }
      const headerLogo = await page.locator('.site-header .brand-logo').boundingBox();
      assert.ok(Math.abs(headerLogo.width - headerLogo.height) < 1);
      assert.ok(headerLogo.width >= 48 && headerLogo.width <= 72);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: `output/management-review/about-${width}.png`, fullPage: true });
      if (width < 784) {
        await page.getByRole('button', { name: 'Open menu' }).click();
        assert.equal(await page.locator('#main-navigation').isVisible(), true);
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#main-navigation').isVisible(), false);
      }
      console.log(`PASS ${width}px: responsive logos, three portraits, three text profiles, menu, no overflow`);
      await page.close();
    }
    const page = await browser.newPage();
    await page.goto(base);
    for (const selector of ['link[rel="icon"][type="image/x-icon"]', 'link[rel="icon"][type="image/png"]', 'link[rel="apple-touch-icon"]']) {
      const href = await page.locator(selector).getAttribute('href');
      const response = await page.request.get(base + href);
      assert.equal(response.status(), 200);
      assert.ok((await response.body()).length > 100);
    }
    assert.deepEqual(errors, []);
    console.log('PASS browser and touch icons; no runtime errors');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
