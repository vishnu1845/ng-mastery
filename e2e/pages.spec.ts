import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

// EVERY PAGE THE BUILD PRERENDERED: home, lessons, glossary terms, error pages
const { routes } = JSON.parse(readFileSync('dist/ng-mastery/prerendered-routes.json', 'utf8'));
const urls = Object.keys(routes as Record<string, unknown>);

// The smallest phone we support. A page that fits here fits everywhere.
test.use({ viewport: { width: 360, height: 800 } });

for (const url of urls) {
  test(`${url} opens with no errors and fits a 360px phone`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    page.on('pageerror', (error) => problems.push(error.message));

    const response = await page.goto(url);
    expect(response?.status()).toBe(200);
    await page.waitForLoadState('networkidle');

    // THE EXERCISES load when the reader gets there, and must fit too
    const exercises = page.locator('.exercises-soon');
    if (await exercises.count()) {
      await exercises.scrollIntoViewIfNeeded();
      await expect(page.locator('app-exercise-card').first()).toBeVisible();
    }

    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(sideways, 'pixels of sideways scroll').toBeLessThanOrEqual(0);
    expect(problems, 'console errors').toEqual([]);
  });
}
