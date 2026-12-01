import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 25: the resets, run counts and errors the notes quote, measured again in production.

const demo = (page: Page) => page.locator('.stage');
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });
const section = (page: Page, index: number) => demo(page).locator('section').nth(index);

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`/advanced-signals/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** Clicks every case in a section, in order, and returns each result's text. */
async function runCases(scope: Locator): Promise<string[]> {
  const cases = scope.locator('.case');
  const results: string[] = [];
  for (let i = 0; i < (await cases.count()); i++) {
    await cases.nth(i).locator('button').click();
    const result = cases.nth(i).locator('.result');
    await expect(result).toBeVisible({ timeout: 5000 });
    results.push((await result.innerText()).trim());
  }
  return results;
}

test('linked-signal: resets with the source, keeps a still-valid choice', async ({ page }) => {
  await open(page, 'linked-signal');
  const ship = section(page, 0);
  const reset = ship.locator('.reset-form .selected');
  const kept = ship.locator('.keep-form .selected');

  await ship.locator('.reset-form').getByRole('radio', { name: 'Express, 1 day' }).click();
  await ship.locator('.keep-form').getByRole('radio', { name: 'Express, 1 day' }).click();
  await expect(reset).toHaveText('Express, 1 day');
  await expect(kept).toHaveText('Express, 1 day');

  await ship.getByRole('radio', { name: 'USA', exact: true }).click();
  await expect(reset).toHaveText('Standard, 7 days');
  await expect(kept).toHaveText('Express, 2 days');
  await ship.getByRole('radio', { name: 'Japan', exact: true }).click();
  await expect(reset).toHaveText('Standard, 4 days');
  await expect(kept).toHaveText('Standard, 4 days');

  expect(await runCases(section(page, 1))).toEqual([
    '→ selected.set is undefined: a computed is read-only (TS2339 at compile time)',
    '→ right after set: "Standard, 5 days", 50 ms later: "Standard, 4 days"',
    '→ right after set: "Standard, 4 days", 50 ms later: "Standard, 4 days"',
  ]);
});

test('untracked: untracked reads and wrapped calls are not dependencies', async ({ page }) => {
  await open(page, 'untracked');
  const runs = (name: string) => demo(page).locator(`.runs.${name} .value`);
  await expect(runs('tracked')).toHaveText('1');

  await button(demo(page), 'count + 1').click();
  await expect(runs('tracked')).toHaveText('2');
  await button(demo(page), 'Change user').click();
  await expect(runs('tracked')).toHaveText('3');
  await button(demo(page), 'Change user').click();
  await expect(runs('tracked')).toHaveText('4');
  await button(demo(page), 'Change theme').click();
  await expect(runs('hidden')).toHaveText('3');

  await expect(runs('untracked')).toHaveText('2');
  await expect(runs('guarded')).toHaveText('2');
});

test('equality: a custom equal stops notifications for equal values', async ({ page }) => {
  await open(page, 'equality');
  const value = (name: string) => demo(page).locator(`.runs.${name} .value`);
  const steps: [string, string, string, string, string][] = [
    ['Reload the same user (new object)', '2', '1', 'reference', 'by-id'],
    ['Reload the same user (new object)', '3', '1', 'reference', 'by-id'],
    ['Pick the other user', '4', '2', 'reference', 'by-id'],
    ['Next page', '2', '1', 'filters', 'stable'],
    ['Next page', '3', '1', 'filters', 'stable'],
    ['Switch city', '4', '2', 'filters', 'stable'],
  ];
  for (const [name, plain, custom, plainBox, customBox] of steps) {
    await button(demo(page), name).click();
    await expect(value(plainBox)).toHaveText(plain);
    await expect(value(customBox)).toHaveText(custom);
  }
});

test('readonly: no set(), live, cached, and shallow', async ({ page }) => {
  await open(page, 'readonly');
  expect(await runCases(section(page, 1))).toEqual([
    '→ undefined: no set(), no update()',
    '→ "Cable": the read-only view is live, not a copy',
    '→ true: Angular reuses the same read-only function',
    '→ items has 2, count() says 1: read-only is shallow, and the change went unnoticed',
  ]);
});

test('effect-cleanup: onCleanup keeps one interval, none after destroy', async ({ page }) => {
  await open(page, 'effect-cleanup');
  const leaky = demo(page).locator('.leaky .running');
  const clean = demo(page).locator('.clean .running');

  await button(demo(page), 'Show the tickers').click();
  await expect(leaky).toHaveText('1');
  for (const symbol of ['TCS', 'WIPRO', 'INFY']) {
    await demo(page).getByRole('radio', { name: symbol }).click();
  }
  await expect(leaky).toHaveText('4');
  await expect(clean).toHaveText('1');

  await button(demo(page), 'Hide the tickers').click();
  await expect(clean).toHaveText('0');
  await expect(leaky).toHaveText('4');

  await button(demo(page), 'Show the tickers').click();
  await expect(leaky).toHaveText('5');
  await expect(clean).toHaveText('1');
  await button(demo(page), 'effectRef.destroy()').click();
  await demo(page).getByRole('radio', { name: 'TCS' }).click();
  await expect(clean).toHaveText('0');
  await expect(leaky).toHaveText('5');
});

test('which-one: computed is right at once and lazy; the effect copy lags', async ({ page }) => {
  await open(page, 'which-one');
  expect(await runCases(section(page, 0))).toEqual([
    '→ "Itachi Uchiha" right away',
    '→ "Naruto Uchiha" right away, "Itachi Uchiha" 50 ms later',
    '→ computed ran 0 times (lazy), effect ran 1 time (once, with "C")',
  ]);
});

test('debounced: 7 keys, 1 settled value after 300 ms', async ({ page }) => {
  await open(page, 'debounced');
  const stats = demo(page).locator('.stats');
  await expect(stats.locator('.typed')).toHaveText('1');
  await expect(stats.locator('.settled')).toHaveText('1');

  await demo(page).getByLabel('Search packages').pressSequentially('angular', { delay: 60 });
  await expect(stats.locator('.typed')).toHaveText('8');
  await expect(stats.locator('.settled')).toHaveText('1');
  await expect(stats.locator('.status')).toHaveText('loading');

  await expect(stats.locator('.status')).toHaveText('resolved', { timeout: 2000 });
  await expect(stats.locator('.settled')).toHaveText('2');
  await expect(demo(page).locator('.value')).toHaveText('angular');
  await expect(demo(page).locator('.results li')).toHaveText([
    'Angular',
    'Angular Material',
    'AngularFire',
  ]);
});

test('mistakes: three silent bugs and two errors', async ({ page }) => {
  await open(page, 'mistakes');
  const results = await runCases(section(page, 0));
  expect(results.slice(0, 3)).toEqual([
    '→ the admin menu showed: a signal is a function, and functions are truthy',
    '→ count() is still 1, though the array has 2 items: same array, no change seen',
    '→ the effect ran 1 time: user() after await was not tracked',
  ]);
  expect(results[3]).toMatch(/NG0600/);
  expect(results[4]).toMatch(/NG0203/);
});
