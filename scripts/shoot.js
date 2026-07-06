const { chromium } = require('@playwright/test');
const fs = require('node:fs');

(async () => {
  const base = process.env.URL || 'http://localhost:8095';
  fs.mkdirSync('screenshots', { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'screenshots/01-overview.png' });

  await page.goto(base + '#/behaviors', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'screenshots/02-behaviors.png' });

  try {
    await page.goto(base + '#/behaviors', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    const search = page.locator('input[type="text"]').first();
    await search.fill('full lifecycle');
    await page.waitForTimeout(1200);
    await page.getByText('full lifecycle', { exact: false }).first().click({ timeout: 8000 });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'screenshots/03-test-steps.png', fullPage: true });
  } catch (e) {
    console.log('could not open test steps view:', e.message);
  }

  await browser.close();
  console.log('screenshots written to screenshots/');
})();
