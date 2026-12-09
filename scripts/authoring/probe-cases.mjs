// PROBE: clicks every "Measured" case of some lessons and prints each result.
// Use it to read the real numbers before writing notes.md tables and e2e/facts specs.
//
//   npm start                                   (dev server on :4200), or
//   npm run build && PORT=4000 npm run serve:ssr (production on :4000)
//
//   node scripts/authoring/probe-cases.mjs <topic-slug> <lesson,lesson,...> [base-url]
//   node scripts/authoring/probe-cases.mjs change-detection how-it-works,ng0100 http://localhost:4000

import { chromium } from '@playwright/test';

const [topic, lessons, base = 'http://localhost:4200'] = process.argv.slice(2);
if (!topic || !lessons) {
  console.log('Usage: node scripts/authoring/probe-cases.mjs <topic-slug> <lesson,...> [base-url]');
  process.exit(1);
}

const browser = await chromium.launch();
const page = await browser.newPage();
page.on('console', (message) => {
  if (['error', 'warning'].includes(message.type())) {
    console.log('  [console]', message.type(), message.text().slice(0, 200));
  }
});
page.on('pageerror', (error) => console.log('  [pageerror]', error.message.slice(0, 200)));

for (const lesson of lessons.split(',')) {
  console.log('==', lesson);
  await page.goto(`${base}/${topic}/${lesson}`);
  await page.waitForLoadState('networkidle');
  const cases = page.locator('.stage .case');
  const count = await cases.count();
  for (let i = 0; i < count; i++) {
    await cases.nth(i).locator('button').click();
    const result = cases.nth(i).locator('.result');
    await result.waitFor({ timeout: 8000 }).catch(() => undefined);
    const text = await result.textContent().catch(() => 'TIMEOUT');
    console.log('  case', i, text?.trim());
  }
}

await browser.close();
