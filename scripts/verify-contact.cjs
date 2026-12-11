const assert = require('node:assert/strict');
const { mkdirSync } = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';

(async () => {
  mkdirSync('output/contact-review', { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
  const errors = [];
  try {
    for (const width of [1440, 390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
      page.on('pageerror', error => errors.push(error.message));
      for (const service of ['web-design', 'fish-farming']) {
        await page.goto(base + '/contact?service=' + service);
        await page.waitForFunction(value => document.querySelector('#contact-service').value === value, service);
        assert.deepEqual(await page.locator('h1').allTextContents(), ['Contact Us']);
        assert.equal(await page.locator('.hero button').count(), 0);
        await page.locator('.hero-image').evaluate(image => image.decode());
        const banner = await page.locator('.hero').boundingBox();
        assert.equal(banner.width, width);
        const nameBox = await page.getByLabel('Full name').boundingBox();
        assert.ok(nameBox.y + nameBox.height <= 844, 'First form field must be reachable in the initial mobile viewport');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        // Tab through the real document from the skip link into the inquiry form.
        await page.keyboard.press('Tab');
        let reachedName = false;
        for (let i = 0; i < 16; i++) {
          if (await page.getByLabel('Full name').evaluate(el => el === document.activeElement)) { reachedName = true; break; }
          await page.keyboard.press('Tab');
        }
        assert.ok(reachedName, 'Form must be reachable by Tab');
        await page.keyboard.type('Keyboard Review');
        await page.keyboard.press('Tab');
        assert.equal(await page.getByLabel('Email address').evaluate(el => el === document.activeElement), true);
        await page.keyboard.type('review@example.com');
        await page.keyboard.press('Tab');
        assert.equal(await page.getByLabel('Service', { exact: true }).evaluate(el => el === document.activeElement), true);
        assert.equal(await page.getByLabel('Service', { exact: true }).inputValue(), service);
        await page.keyboard.press('Home');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Tab');
        assert.equal(await page.getByLabel('Message').evaluate(el => el === document.activeElement), true);
        await page.keyboard.type('Checking keyboard access to the inquiry form.');
        await page.keyboard.press('Tab');
        assert.equal(await page.locator('form button[type="submit"]').evaluate(el => el === document.activeElement && el.matches(':focus-visible') && !el.disabled), true);
        await page.keyboard.press('Shift+Tab');
        assert.equal(await page.getByLabel('Message').evaluate(el => el === document.activeElement), true);
        await page.getByLabel('Full name').clear();
        await page.locator('form button[type="submit"]').focus();
        await page.keyboard.press('Enter');
        assert.equal(await page.getByLabel('Full name').evaluate(el => el === document.activeElement && !el.validity.valid), true);
        assert.equal(await page.locator('.form-feedback [class]').count(), 0);
        await page.evaluate(() => window.scrollTo(0, 0));
        if (service === 'web-design') await page.screenshot({ path: `output/contact-review/contact-${width}.png`, fullPage: true });
        const details = await page.locator('.contact-details').boundingBox();
        assert.ok(details.y >= banner.y + banner.height);
        await page.goto(base + '/');
        const homeHeight = await page.locator('.hero').evaluate(el => el.offsetHeight);
        assert.ok(banner.height < homeHeight * .7, 'Contact hero must be shorter than the homepage');
      }
      console.log(`PASS ${width}px: both service query selections, keyboard tab order and validation, short banner, visible first field, no overflow`);
      await page.close();
    }
    assert.deepEqual(errors, []);
    console.log('PASS no runtime errors; verification sent no inquiries');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
