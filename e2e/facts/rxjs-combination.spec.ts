import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 20: the marble diagrams and results the notes quote, measured again in production.

const demo = (page: Page) => page.locator('.stage');
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });

/** One lane as text: "a1 b1 |" (| = complete, ✗ = error). */
async function lane(scope: Locator, index: number): Promise<string> {
  const parts = await scope.locator(`[data-lane="${index}"] .marble`).evaluateAll((elements) =>
    elements.map((element) => {
      const kind = (element as HTMLElement).dataset['kind'];
      if (kind === 'complete') return '|';
      if (kind === 'error') return '✗';
      return element.textContent?.trim() ?? '';
    }),
  );
  return parts.join(' ');
}

/** Waits until every lane has ended, then returns them all. */
async function lanes(scope: Locator, count: number): Promise<string[]> {
  for (let i = 0; i < count; i++) {
    await expect.poll(() => lane(scope, i), { timeout: 10_000 }).toMatch(/[|✗]$/);
  }
  return Promise.all(Array.from({ length: count }, (_, i) => lane(scope, i)));
}

async function runCases(scope: Locator): Promise<void> {
  const buttons = scope.locator('.case button');
  for (let i = 0; i < (await buttons.count()); i++) await buttons.nth(i).click();
}

test('merge-vs-concat: by time, one after another, and the edge cases', async ({ page }) => {
  await page.goto('/rxjs-combination/merge-vs-concat');
  expect(await lanes(demo(page).locator('section').first(), 5)).toEqual([
    'a1 a2 a3 |',
    'b1 b2 b3 |',
    'a1 b1 a2 a3 b2 b3 |',
    'a1 a2 a3 b1 b2 b3 |',
    'a1 a2 a3 b1 b2 b3 |',
  ]);

  const cases = demo(page).locator('section').nth(1);
  await runCases(cases);
  await expect(cases.locator('.result')).toHaveText(
    [
      /b\$ subscribed at 9\d\d ms, right after a\$ completed/,
      /after 1000 ms, b\$ subscribed: false/,
      /got: tick, tick, error\(boom\)\. ticker\$ stopped: true/,
    ],
    { timeout: 5000 },
  );
});

test('fork-join: one answer, the dashboard, and the edge cases', async ({ page }) => {
  await page.goto('/rxjs-combination/fork-join');
  expect(await lanes(demo(page).locator('section').first(), 4)).toEqual([
    'Naruto |',
    '3 |',
    'dark |',
    'Naruto,3,dark |',
  ]);

  await button(demo(page), 'Load the dashboard both ways').click();
  await expect(demo(page).locator('.together')).toHaveText(/^\d+ ms$/, { timeout: 5000 });
  const oneByOne = Number((await demo(page).locator('.one-by-one').innerText()).replace(' ms', ''));
  const together = Number((await demo(page).locator('.together').innerText()).replace(' ms', ''));
  expect(oneByOne).toBeGreaterThanOrEqual(1900);
  expect(together).toBeGreaterThanOrEqual(900);
  expect(together).toBeLessThan(1400);

  const cases = demo(page).locator('section').nth(2);
  await runCases(cases);
  await expect(cases.locator('.result')).toHaveText(
    [
      /\{"user":"Naruto","count":3\}, then complete/,
      /no value, then error: HTTP 500\. Cancelled: user\$, orders\$/,
      /no value, then complete/,
      /no value, then complete/,
      /nothing after 1500 ms: still waiting/,
    ],
    { timeout: 5000 },
  );
});

test('combine-latest: pairs of the latest, the filter, and the traps', async ({ page }) => {
  await page.goto('/rxjs-combination/combine-latest');
  expect(await lanes(demo(page).locator('section').first(), 3)).toEqual([
    'a1 a2 a3 a4 |',
    'b1 b2 b3 |',
    'a1,b1 a2,b1 a3,b1 a3,b2 a4,b2 a4,b3 |',
  ]);

  const names = demo(page).locator('.products li span:first-child');
  await expect(demo(page).locator('.emissions')).toHaveText('1');
  await expect(names).toHaveCount(6);
  await demo(page).getByLabel('Category').selectOption('Books');
  await demo(page).getByLabel('Price').selectOption('high');
  await expect(names).toHaveText(['Angular in Depth', 'RxJS Patterns', 'Clean Code']);
  await expect(demo(page).locator('.emissions')).toHaveText('3');
  await demo(page).getByRole('searchbox').fill('rx');
  await expect(names).toHaveText(['RxJS Patterns']);
  await expect(demo(page).locator('.emissions')).toHaveText('4');

  const cases = demo(page).locator('section').nth(2);
  await runCases(cases);
  await expect(cases.locator('.result')).toHaveText(
    [
      /nothing after 1000 ms: still waiting/,
      /\["a1","b0"\], \["a2","b0"\]/,
      /emitted 3 times: 1\+10, 2\+10, 2\+20/,
      /emitted: 1\+10, 2\+10, 2\+20\. 2\+10 never existed: a glitch/,
    ],
    { timeout: 5000 },
  );
});

test('zip: pairs by position, spacing out, the shorter ends it', async ({ page }) => {
  await page.goto('/rxjs-combination/zip');
  expect(await lanes(demo(page).locator('section').first(), 4)).toEqual([
    'a1 a2 a3 a4 |',
    'b1 b2 b3 |',
    'a1,b1 a2,b2 a3,b3 |',
    'a2,b1 a3,b1 a4,b1 a4,b2 a4,b3 |',
  ]);
  expect(await lanes(demo(page).locator('section').nth(1), 2)).toEqual([
    'Naruto Goku Mikasa |',
    'Naruto Goku Mikasa |',
  ]);
  const cases = demo(page).locator('section').nth(2);
  await runCases(cases);
  await expect(cases.locator('.result')).toHaveText([/\[1,"a"\], \[2,"b"\], then complete/]);
});

test('with-latest-from: only the source triggers', async ({ page }) => {
  await page.goto('/rxjs-combination/with-latest-from');
  expect(await lanes(demo(page).locator('section').first(), 4)).toEqual([
    'c1 c2 c3 c4 |',
    'p1 p2 p3 p4 p5 |',
    'c2,p1 c3,p2 c4,p3 |',
    'c1,p1 c2,p1 c2,p2 c3,p2 c3,p3 c4,p3 c4,p4 c4,p5 |',
  ]);

  // A fresh page: the ticker starts after render and ticks after 1 s, so this click comes first
  await page.goto('/rxjs-combination/with-latest-from');
  await button(demo(page), 'Buy').click();
  await expect(demo(page).locator('.live-price')).toContainText('₹', { timeout: 3000 });
  await button(demo(page), 'Buy').click();
  await expect(demo(page).locator('.clicks')).toHaveText('2');
  await expect(demo(page).locator('.order-count')).toHaveText('1');
});

test('race: the fastest wins, the rest are cancelled', async ({ page }) => {
  await page.goto('/rxjs-combination/race');
  expect(await lanes(demo(page).locator('section').first(), 4)).toEqual([
    'Mumbai |',
    'Pune |',
    'Delhi |',
    'Pune |',
  ]);
  const cases = demo(page).locator('section').nth(1);
  await runCases(cases);
  await expect(cases.locator('.result')).toHaveText(
    [
      /"Pune", then complete\. Cancelled: mumbai\$, delhi\$/,
      /no value, then error: HTTP 503/,
      /"timeout", then complete/,
    ],
    { timeout: 5000 },
  );
});

test('compared: the same steps through all seven', async ({ page }) => {
  await page.goto('/rxjs-combination/compared');
  await button(demo(page), 'Play the example').click();
  // Inputs (2 lanes) + 7 operators; the last step completes b$
  expect(await lanes(demo(page), 9)).toEqual([
    'a1 a2 a3 |',
    'b1 b2 b3 |',
    'a1 b1 a2 a3 b2 b3 |',
    'a1 a2 a3 b3 |',
    'a1,b1 a2,b1 a3,b1 a3,b2 a3,b3 |',
    'a1,b1 a2,b2 a3,b3 |',
    'a2,b1 a3,b1 |',
    'a3,b3 |',
    'a1 a2 a3 |',
  ]);
});
