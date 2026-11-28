import { expect, Page, test } from '@playwright/test';

// TOPIC 2: the async/await numbers the notes quote, measured again in the real build.
// Timers vary a little on CI machines, so times are checked within a range.

const demo = (page: Page) => page.locator('.stage');

async function run(page: Page, label: string): Promise<number> {
  const stage = demo(page);
  const button = stage.getByRole('button', { name: label, exact: true });
  await button.click();
  // Wait for the run to start (buttons disabled) and to end, so the total is this run's
  await expect(button).toBeDisabled();
  await expect(button).toBeEnabled();
  const total = await stage.locator('.total').innerText();
  return Number.parseInt(total, 10);
}

test('promises-async-await: one by one vs in parallel', async ({ page }) => {
  await page.goto('/typescript/promises-async-await');
  const stage = demo(page);

  expect(await run(page, 'await one by one')).toBeGreaterThanOrEqual(1200);
  expect(await run(page, 'Promise.all')).toBeLessThan(800);
  await expect(stage.locator('.result')).toContainText('All 3 loaded.');
});

test('promises-async-await: one failure in each mode', async ({ page }) => {
  await page.goto('/typescript/promises-async-await');
  const stage = demo(page);
  await stage.getByLabel('the orders request fails').check();
  const rows = stage.locator('.row-status');

  await run(page, 'await one by one');
  await expect(stage.locator('.result')).toContainText('Caught by try/catch: orders');
  await expect(rows.nth(2)).toHaveText('never started');

  await run(page, 'Promise.all');
  await expect(stage.locator('.result')).toContainText('Caught by try/catch: orders');
  await expect(rows.nth(2)).toContainText('→'); // wishlist finished, but its result was lost

  await run(page, 'Promise.allSettled');
  await expect(stage.locator('.result')).toContainText('2 fulfilled, 1 rejected');
});

test('promises-async-await: what runs first', async ({ page }) => {
  await page.goto('/typescript/promises-async-await');
  await demo(page).getByRole('button', { name: 'Run it' }).click();
  await expect(demo(page).locator('.order li')).toHaveText([
    'sync start',
    'async function, before await',
    'sync end',
    'then callback',
    'async function, after await',
    'setTimeout callback',
  ]);
});
