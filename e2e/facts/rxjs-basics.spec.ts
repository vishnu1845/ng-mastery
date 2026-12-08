import { expect, Page, test } from '@playwright/test';

// TOPIC 17: the values the notes quote, measured again in the real (production) build.
// Timers vary a little on CI machines, so the tests check order and counts, not exact times.

const demo = (page: Page) => page.locator('.stage');
const button = (page: Page, name: string) => demo(page).getByRole('button', { name, exact: true });
const log = (page: Page) => demo(page).locator('app-event-log li .text');

test('observable-anatomy: lazy, sync first value, ignored late next', async ({ page }) => {
  await page.goto('/rxjs-basics/observable-anatomy');
  await button(page, 'new Observable(…)').click();
  await expect(log(page)).toHaveText(['order$ created']);

  await button(page, 'subscribe()').click();
  await expect(log(page)).toHaveText([
    'before subscribe()',
    'producer starts',
    'next("Placed")',
    'after subscribe()',
    'next("Packed")',
    'next("Shipped")',
    'complete',
    'teardown: timers cleared',
    'producer calls next("Late"), after the end',
  ]);
});

test('observable-anatomy: error ends it, unsubscribe stops it', async ({ page }) => {
  await page.goto('/rxjs-basics/observable-anatomy');
  await demo(page).getByLabel('the delivery fails').check();
  await button(page, 'new Observable(…)').click();
  await button(page, 'subscribe()').click();
  await expect(log(page).last()).toHaveText('producer calls next("Late"), after the end');
  await expect(log(page)).toContainText(['error: Delivery failed', 'teardown: timers cleared']);
  await expect(log(page)).not.toContainText(['complete']);

  await button(page, 'new Observable(…)').click();
  await button(page, 'subscribe()').click();
  await button(page, 'unsubscribe()').click();
  await expect(log(page).last()).toHaveText('teardown: timers cleared');
  await page.waitForTimeout(1400);
  await expect(log(page)).not.toContainText(['next("Packed")']);
});

test('creation-functions: of vs from, sync and endless', async ({ page }) => {
  await page.goto('/rxjs-basics/creation-functions');
  const cases: [string, string[]][] = [
    ['of(1, 2, 3)', ['next(1)', 'next(2)', 'next(3)', 'complete']],
    ['of([1, 2, 3])', ['next([1,2,3])', 'complete']],
    ['from([1, 2, 3])', ['next(1)', 'next(2)', 'next(3)', 'complete']],
    ['from(fetchUserName())', ['next("Naruto")', 'complete']],
    ['timer(1000)', ['next(0)', 'complete']],
    ["throwError(() => new Error('Not found'))", ['error: Not found']],
    ['EMPTY', ['complete']],
  ];
  for (const [code, lines] of cases) {
    await button(page, code).click();
    await expect(log(page)).toHaveText(lines);
  }

  await button(page, 'interval(500)').click();
  await expect(log(page)).toHaveText(['next(0)', 'next(1)']);
  await button(page, 'unsubscribe()').click();
  await expect(log(page).last()).toHaveText('unsubscribe()');
});

test('subscribe-unsubscribe: the leak and the fix', async ({ page }) => {
  await page.goto('/rxjs-basics/subscribe-unsubscribe');
  const active = demo(page).locator('.active');

  for (let i = 0; i < 2; i++) {
    await button(page, 'Show the widget').click();
    await expect(demo(page).locator('app-leaky-price .price')).toContainText(/₹\d+/);
    await button(page, 'Hide the widget').click();
  }
  await expect(active).toHaveText('2');
  await expect(demo(page).locator('.leak')).toContainText('2 feeds are still ticking');

  await demo(page).getByRole('radio', { name: 'Unsubscribes on destroy' }).click();
  for (let i = 0; i < 2; i++) {
    await button(page, 'Show the widget').click();
    await expect(demo(page).locator('app-clean-price .price')).toContainText(/₹\d+/);
    await button(page, 'Hide the widget').click();
  }
  await expect(active).toHaveText('0');
});

test('pipe: each step, and lazy', async ({ page }) => {
  await page.goto('/rxjs-basics/pipe');
  const values = demo(page).locator('.stage-row .values');
  await expect(values).toHaveText(['1 2 3 4 5 6 7 8', '2 4 6 8', '20 40 60 80'].map(spaced));

  await demo(page).getByLabel('take(2)').check();
  await expect(values.last()).toHaveText(spaced('20 40'));

  await button(page, 'numbers$.pipe(filter(…))').click();
  await expect(demo(page).locator('.calls')).toContainText('0 before subscribe');
  await expect(demo(page).locator('.same')).toHaveText('false');
  await button(page, 'even$.subscribe()').click();
  await expect(demo(page).locator('.calls')).toContainText('8 after subscribe');
});

test('promise-vs-observable: five experiments', async ({ page }) => {
  await page.goto('/rxjs-basics/promise-vs-observable');
  await button(page, 'Run all five').click();
  const promise = demo(page).locator('td.promise');
  const observable = demo(page).locator('td.observable');
  await expect(promise).toHaveCount(5);
  await expect(promise).toContainText([
    'executor ran 1 time',
    'got a',
    'executor ran 1 time, same value: true',
    'request still finished at',
    'before → after → then',
  ]);
  await expect(observable).toContainText([
    'producer ran 0 times',
    'got a, b, c',
    'producer ran 2 times, same value: false',
    'teardown at',
    'before → next → after',
  ]);
});

test('observable-to-promise: first, last, empty, never', async ({ page }) => {
  await page.goto('/rxjs-basics/observable-to-promise');
  const cases = demo(page).locator('.case');
  for (let i = 0; i < 7; i++) await cases.nth(i).locator('button').click();

  const results = demo(page).locator('.case .result');
  await expect(results.nth(6)).toContainText('still waiting after 2000 ms', { timeout: 5000 });
  await expect(results).toContainText([
    '✓ 0',
    '✓ 3',
    '✓ 2',
    '✗ threw EmptyError: no elements in sequence',
    '✓ "none"',
    '✗ threw Error: Not found',
    '✗ still waiting',
  ]);
  await expect(demo(page).locator('.later')).toContainText('ticked 1 time');
});

test('cold-vs-hot: a late subscriber', async ({ page }) => {
  await page.goto('/rxjs-basics/cold-vs-hot');
  const a = demo(page).locator('[data-who="A"] .value');
  const b = demo(page).locator('[data-who="B"] .value');
  const starts = demo(page).locator('.starts');

  // COLD: B starts again from 0, the producer runs twice
  await button(page, 'subscribe A').click();
  await expect(a).toHaveCount(2);
  await button(page, 'subscribe B').click();
  await expect(b.first()).toHaveText('0');
  await expect(starts).toHaveText('2');

  // HOT: B joins in the middle, one producer
  await demo(page).getByRole('radio', { name: 'Hot: a live broadcast' }).click();
  await button(page, 'subscribe A').click();
  await expect(a).toHaveCount(2);
  await button(page, 'subscribe B').click();
  await expect(b).toHaveCount(1);
  const firstA = Number(await a.first().innerText());
  const firstB = Number(await b.first().innerText());
  expect(firstB).toBeGreaterThanOrEqual(firstA + 2);
  await expect(starts).toHaveText('1');

  // HTTP IS COLD
  await button(page, 'subscribe twice').click();
  await expect(demo(page).locator('.sent')).toHaveText('2');
  await expect(demo(page).locator('.received')).toHaveText('2');
});

/** "1 2 3" → the text of chips with no separator, as Playwright reads it. */
function spaced(values: string): RegExp {
  return new RegExp(`^\\s*${values.split(' ').join('\\s*')}\\s*$`);
}
