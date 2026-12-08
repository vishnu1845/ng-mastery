import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 26: what toSignal, toObservable and the output helpers did, measured again in production.

const demo = (page: Page) => page.locator('.stage');
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });
const section = (page: Page, index: number) => demo(page).locator('section').nth(index);

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`/signals-rxjs-interop/${slug}`);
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

test('to-signal: undefined, initialValue, requireSync, errors, eager, reactive context', async ({
  page,
}) => {
  await open(page, 'to-signal');
  await expect(demo(page).locator('.price')).toHaveText(/^₹\d+$/, { timeout: 3000 });

  const results = await runCases(section(page, 1));
  expect(results.slice(0, 3)).toEqual([
    '→ undefined at once, loaded after 400 ms',
    '→ loading at once, loaded after 400 ms',
    '→ "Naruto" at once, typed Signal<string> (no undefined)',
  ]);
  expect(results[3]).toMatch(/NG0601/);
  expect(results[4]).toMatch(/API down/);
  expect(results[5]).toBe('→ subscribed 1 time: toSignal subscribes as soon as it is created');
  // production skips the NG0602 check, so the extra subscriptions really happen
  expect(results[6]).toBe('→ 3 reads, 3 subscriptions: a new one on every run');
});

test('to-observable: async, collapsed sets, one request per pause', async ({ page }) => {
  await open(page, 'to-observable');
  const search = section(page, 0);
  await search.getByLabel('Search users').pressSequentially('pune', { delay: 60 });
  await expect(search.locator('.results li')).toHaveText(['Itachi Uchiha, Pune'], {
    timeout: 3000,
  });
  await expect(search.locator('.keystrokes')).toHaveText('4');
  await expect(search.locator('.requests')).toHaveText('1');

  expect(await runCases(section(page, 1))).toEqual([
    "→ 0 values at once; after 50 ms: ['start']",
    "→ 0 values at once; after 50 ms: ['c']",
  ]);
});

test('output-interop: outputs from and to Observables, ended by destroy', async ({ page }) => {
  await open(page, 'output-interop');
  const watch = section(page, 0);
  await button(watch, 'Add the stopwatch').click();
  await expect(watch.locator('.ticks')).toHaveText('2', { timeout: 3000 });
  await button(watch, 'Lap').click();
  await expect(watch.locator('.laps')).toHaveText('1');
  await button(watch, 'Lap').click();
  await expect(watch.locator('.laps')).toHaveText('1, 2');

  await button(watch, 'Remove the stopwatch').click();
  const stoppedAt = await watch.locator('.ticks').innerText();
  await page.waitForTimeout(1200);
  await expect(watch.locator('.ticks')).toHaveText(stoppedAt);

  expect(await runCases(section(page, 1))).toEqual([
    '→ source$ was subscribed 2 times: one per listener',
    expect.stringMatching(/^→ [23] ticks before destroy, 0 after: it stops with the component$/),
    '→ next("draft"), complete',
  ]);
});

test('take-until-destroyed: the owner decides when it ends', async ({ page }) => {
  await open(page, 'take-until-destroyed');
  const openCount = demo(page).locator('.open');
  const ways: [string, string, string, string][] = [
    ['constructor', 'subscribed', '1', '0'],
    ['❌ ngOnInit', 'threw NG0203', '0', '0'],
    ['ngOnInit + DestroyRef', 'subscribed', '1', '0'],
    ['component service', 'subscribed', '1', '0'],
    ['root service', 'subscribed', '1', '1'],
  ];
  for (const [way, widget, whileShown, afterHide] of ways) {
    await demo(page).getByRole('radio', { name: way, exact: true }).click();
    await button(demo(page), 'Show the widget').click();
    await expect(demo(page).locator('.widget')).toHaveText(widget);
    await expect(openCount, way).toHaveText(whileShown);
    await button(demo(page), 'Hide the widget').click();
    await expect(openCount, way).toHaveText(afterHide);
  }
});

test('when-to-use: an effect lets the old answer win, switchMap does not', async ({ page }) => {
  await open(page, 'when-to-use');
  await button(demo(page), 'Type "a", then "ab"').click();
  await expect(demo(page).locator('.effect-side .arrivals')).toHaveText('ab, a', {
    timeout: 3000,
  });
  await expect(demo(page).locator('.effect-side .result')).toHaveText('results for "a"');
  await expect(demo(page).locator('.rx-side .arrivals')).toHaveText('ab');
  await expect(demo(page).locator('.rx-side .result')).toHaveText('results for "ab"');
});
