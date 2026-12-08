import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 19: the marble diagrams the notes quote, recorded again in the real (production) build.
// Lanes are compared by their values, not their times, so slow CI machines don't matter.

const demo = (page: Page) => page.locator('.stage');
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });

/** One lane as text: "1 2 3 |" (| = complete, ✗ = error). */
async function lane(scope: Locator, index: number): Promise<string> {
  const marbles = scope.locator(`[data-lane="${index}"] .marble`);
  const parts = await marbles.evaluateAll((elements) =>
    elements.map((element) => {
      const kind = (element as HTMLElement).dataset['kind'];
      if (kind === 'complete') return '|';
      if (kind === 'error') return '✗';
      return element.textContent?.trim() ?? '';
    }),
  );
  return parts.join(' ');
}

/** Waits until every lane has completed, then returns them all. */
async function lanes(scope: Locator, count: number): Promise<string[]> {
  for (let i = 0; i < count; i++) {
    await expect.poll(() => lane(scope, i), { timeout: 8000 }).toMatch(/\|$/);
  }
  return Promise.all(Array.from({ length: count }, (_, i) => lane(scope, i)));
}

async function runCases(scope: Locator): Promise<void> {
  const buttons = scope.locator('.case button');
  for (let i = 0; i < (await buttons.count()); i++) await buttons.nth(i).click();
}

test('map-filter: four pipes, and a stream of arrays', async ({ page }) => {
  await page.goto('/rxjs-basic-operators/map-filter');
  const marbles = demo(page).locator('section').first();
  expect(await lanes(marbles, 5)).toEqual([
    '1 2 3 4 5 6 7 8 |',
    '10 20 30 40 50 60 70 80 |',
    '2 4 6 8 |',
    '20 40 60 80 |',
    '0 1 2 3 4 5 6 7 |',
  ]);

  const arrays = demo(page).locator('section').nth(1);
  await runCases(arrays);
  await expect(arrays.locator('.result')).toHaveText([
    /emitted 3/,
    /emitted \["Naruto","Goku","Mikasa"\]/,
    /emitted \["Naruto","Mikasa"\]/,
    /emitted nothing/,
  ]);
});

test('tap: unchanged values, per subscriber, lifecycle hooks', async ({ page }) => {
  await page.goto('/rxjs-basic-operators/tap');
  const marbles = demo(page).locator('section').first();
  expect(await lanes(marbles, 4)).toEqual([
    '1 2 3 4 5 |',
    '1 2 3 4 5 |',
    '1 2 3 4 5 |',
    '10 20 30 40 50 |',
  ]);
  await expect(demo(page).locator('.side-effects')).toContainText(
    'log(1), log(2), log(3), log(4), log(5)',
  );

  const perSubscriber = demo(page).locator('section').nth(1);
  await runCases(perSubscriber);
  await expect(perSubscriber.locator('.result')).toHaveText([/tap ran 3 times/, /tap ran 6 times/]);

  const log = demo(page).locator('app-event-log .text');
  await button(demo(page), 'let it complete').click();
  await expect(log.last()).toHaveText('tap: finalize');
  await expect(log).toHaveText([
    'tap: subscribe',
    'tap: next(0)',
    'tap: next(1)',
    'tap: next(2)',
    'tap: complete',
    'tap: finalize',
  ]);

  await button(demo(page), 'unsubscribe at 500 ms').click();
  await expect(log.last()).toHaveText('tap: finalize');
  await expect(log).toHaveText([
    'tap: subscribe',
    'tap: next(0)',
    'subscription.unsubscribe()',
    'tap: unsubscribe',
    'tap: finalize',
  ]);
});

test('take-skip: ten operators, and nothing to take', async ({ page }) => {
  await page.goto('/rxjs-basic-operators/take-skip');
  const marbles = demo(page).locator('section').first();
  expect(await lanes(marbles, 10)).toEqual([
    '1 2 3 4 5 6 7 8 |',
    '1 2 3 |',
    '4 5 6 7 8 |',
    '1 2 3 |',
    '1 2 3 4 |',
    '4 5 6 7 8 |',
    '1 2 3 |',
    '6 |',
    '8 |',
    '7 8 |',
  ]);

  const empty = demo(page).locator('section').nth(1);
  await runCases(empty);
  await expect(empty.locator('.result')).toHaveText([
    /got: complete/,
    /got: error\(no elements in sequence\)/,
    /got: none, complete/,
    /got: error\(no elements in sequence\)/,
    /got: 1, 2, 3, complete\. The source ticked 3 times, teardown ran: true/,
  ]);
});

test('distinct-until-changed: strings and objects', async ({ page }) => {
  await page.goto('/rxjs-basic-operators/distinct-until-changed');
  expect(await lanes(demo(page).locator('section.letters'), 3)).toEqual([
    'a a b b a c c a |',
    'a b a c a |',
    'a b c |',
  ]);
  expect(await lanes(demo(page).locator('section.users'), 4)).toEqual([
    '#1 #1 #2 #2 #1 |',
    '#1 #1 #2 #2 #1 |',
    '#1 #2 #1 |',
    '#1 #2 #1 |',
  ]);
});

test('debounce-throttle: the burst, and the search box', async ({ page }) => {
  await page.goto('/rxjs-basic-operators/debounce-throttle');
  const time = demo(page).locator('section').first();
  await button(time, 'Play a burst').click();
  expect(await lanes(time, 5)).toEqual([
    'a b c d e f g h |',
    'f h |',
    'a e g |',
    'd f h |',
    'a b c d e f g h |',
  ]);

  const search = demo(page).locator('section').nth(1);
  await search.getByRole('searchbox').pressSequentially('angular', { delay: 60 });
  await expect(search.locator('.debounced .count')).toHaveText('1');
  await expect(search.locator('.raw .count')).toHaveText('7');
  await expect(search.locator('.debounced .terms')).toHaveText('angular');
});

test('scan-reduce: running total vs final total', async ({ page }) => {
  await page.goto('/rxjs-basic-operators/scan-reduce');
  const marbles = demo(page).locator('section').first();
  expect(await lanes(marbles, 4)).toEqual(['1 2 3 4 5 |', '1 3 6 10 15 |', '15 |', '1 2 3 4 5 |']);

  await button(demo(page), 'Add Book (₹250)').click();
  await button(demo(page), 'Add Pen (₹40)').click();
  await expect(demo(page).locator('.live')).toHaveText('2 items, ₹290');
  await expect(demo(page).locator('.final')).toHaveText('nothing yet');
  await button(demo(page), 'complete() (checkout)').click();
  await expect(demo(page).locator('.final')).toHaveText('2 items, ₹290');
});

test('start-with: first, last, if empty, a form and a loading state', async ({ page }) => {
  await page.goto('/rxjs-basic-operators/start-with');
  const marbles = demo(page).locator('section').first();
  expect(await lanes(marbles, 4)).toEqual(['data |', 'loading data |', 'data done |', 'none |']);

  await expect(demo(page).locator('.plain')).toHaveText('nothing yet');
  await expect(demo(page).locator('.with-start')).toHaveText('Pune');
  await demo(page).getByLabel('City').fill('Mumbai');
  await expect(demo(page).locator('.plain')).toHaveText('Mumbai');

  await button(demo(page), 'Load the profile (800 ms)').click();
  const states = demo(page).locator('.states li');
  await expect(states).toHaveCount(2);
  await expect(states).toHaveText([/^0 ms: loading: true$/, /ms: loading: false, name: Naruto$/]);
});

test('custom-operator: our operators, and the leak', async ({ page }) => {
  await page.goto('/rxjs-basic-operators/custom-operator');
  const ours = demo(page).locator('section').first();
  expect(await lanes(ours, 4)).toEqual([
    '3 null 4 undefined 5 |',
    '3 4 5 |',
    '30 40 50 |',
    '3 4 5 |',
  ]);
  await expect(demo(page).locator('.debug-lines')).toContainText(
    '[n] 3, [n] 4, [n] 5, [n] complete',
  );

  expect(await lanes(demo(page).locator('section').nth(1), 2)).toEqual([
    'A An ang ANG angu Angu |',
    'an ang angu |',
  ]);

  const leak = demo(page).locator('section').nth(2);
  await runCases(leak);
  await expect(leak.locator('.result')).toHaveText([
    /source teardown ran: true/,
    /source teardown ran: false/,
  ]);
});
