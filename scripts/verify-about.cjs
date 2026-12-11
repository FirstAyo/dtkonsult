const assert = require('node:assert/strict');
const { mkdirSync, writeFileSync } = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';

(async () => {
  mkdirSync('output/about-review', { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
  const errors = [];
  try {
    for (const width of [1440, 768, 390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      page.on('pageerror', error => errors.push(error.message));
      await page.clock.install();
      await page.goto(base + '/about');
      await page.locator('.hero-image').evaluate(image => image.decode());
      assert.deepEqual(await page.locator('h1').allTextContents(), ['About Us']);
      assert.equal(await page.locator('.hero button').count(), 0);
      assert.equal(await page.locator('[aria-roledescription="carousel"]').count(), 0);
      assert.equal(await page.locator('.about-story p').count(), 2);
      assert.equal(await page.locator('.about-grid .about-card').count(), 2);
      assert.equal(await page.locator('.office-grid .about-card').count(), 3);
      const image = await page.locator('.hero-image').getAttribute('src');
      await page.clock.runFor(13000);
      assert.equal(await page.locator('.hero-image').getAttribute('src'), image);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      const hero = await page.locator('.hero').boundingBox();
      assert.equal(hero.width, width);
      await page.locator('.hero').screenshot({ path: `output/about-review/about-${width}.png` });
      const text = await page.evaluate(() => {
        const hero = document.querySelector('.hero').getBoundingClientRect();
        return ['h1', 'p'].map(selector => {
          const element = document.querySelector('.hero-content ' + selector);
          const range = document.createRange();
          range.selectNodeContents(element);
          return { selector, color: getComputedStyle(element).color, rects: [...range.getClientRects()].map(rect => ({ x: rect.x - hero.x, y: rect.y - hero.y, width: rect.width, height: rect.height })) };
        });
      });
      writeFileSync(`output/about-review/contrast-${width}.json`, JSON.stringify(text));
      await page.addStyleTag({ content: '.hero-content { visibility: hidden; }' });
      await page.locator('.hero').screenshot({ path: `output/about-review/background-${width}.png` });
      await page.goto(base + '/');
      assert.equal(await page.locator('.hero').evaluate(el => el.offsetHeight), Math.round(hero.height));
      console.log(`PASS ${width}px: static full-width hero, single H1, story, work, three locations, homepage height, no overflow`);
      await page.close();
    }
    assert.deepEqual(errors, []);
    console.log('PASS no runtime errors');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
