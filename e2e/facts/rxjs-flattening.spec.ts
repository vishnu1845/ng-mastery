import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 21: the marbles, request timelines and counts the notes quote, measured again in production.

const demo = (page: Page) => page.locator('.stage');
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });
const section = (page: Page, index: number) => demo(page).locator('section').nth(index);

/** One marble lane as text: "r3 r4 |". */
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

async function lanes(scope: Locator, count: number): Promise<string[]> {
  for (let i = 0; i < count; i++) {
    await expect.poll(() => lane(scope, i), { timeout: 10_000 }).toMatch(/[|✗]$/);
  }
  return Promise.all(Array.from({ length: count }, (_, i) => lane(scope, i)));
}

/** The request bars: "request 1 cancelled", "request 3 done"… */
async function bars(scope: Locator): Promise<string[]> {
  return scope
    .locator('app-request-timeline .row')
    .evaluateAll((rows) =>
      rows.map(
        (row) =>
          `${row.querySelector('.label')?.textContent?.trim()} ${(row as HTMLElement).dataset['status']}`,
      ),
    );
}

const counts = (scope: Locator) => ({
  started: scope.locator('app-request-timeline .started').first(),
  done: scope.locator('app-request-timeline .done').first(),
  cancelled: scope.locator('app-request-timeline .cancelled').first(),
});

test('why-flatten: map gives Observables, the race, the escape', async ({ page }) => {
  await page.goto('/rxjs-flattening/why-flatten');
  expect(await lanes(section(page, 0), 3)).toEqual([
    '1 2 3 |',
    'Obs Obs Obs |',
    'Naruto Goku Mikasa |',
  ]);

  await button(demo(page), 'Type "an", then "ang"').click();
  await expect(demo(page).locator('.nested')).toHaveText('results for "an"', { timeout: 3000 });
  await expect(demo(page).locator('.switched')).toHaveText('results for "ang"');

  const cases = section(page, 2);
  const buttons = cases.locator('.case button');
  await buttons.nth(0).click();
  await buttons.nth(1).click();
  await expect(cases.locator('.result')).toHaveText(
    [/still arrived: true/, /still arrived: false/],
    { timeout: 3000 },
  );
});

const FOUR = [
  {
    slug: 'switch-map',
    out: 'r3 r4 |',
    bars: ['1 cancelled', '2 cancelled', '3 done', '4 done'],
    started: '4',
    cancelled: '2',
  },
  {
    slug: 'merge-map',
    out: 'r1 r2 r3 r4 |',
    bars: ['1 done', '2 done', '3 done', '4 done'],
    started: '4',
    cancelled: '0',
  },
  {
    slug: 'concat-map',
    out: 'r1 r2 r3 r4 |',
    bars: ['1 done', '2 done', '3 done', '4 done'],
    started: '4',
    cancelled: '0',
  },
  {
    slug: 'exhaust-map',
    out: 'r1 r3 r4 |',
    bars: ['1 done', '3 done', '4 done'],
    started: '3',
    cancelled: '0',
  },
];

for (const op of FOUR) {
  test(`${op.slug}: the four clicks`, async ({ page }) => {
    await page.goto(`/rxjs-flattening/${op.slug}`);
    const main = section(page, 0);
    expect(await lanes(main, 2)).toEqual(['1 2 3 4 |', op.out]);
    await expect.poll(() => bars(main)).toEqual(op.bars.map((bar) => `request ${bar}`));
    await expect(counts(main).started).toHaveText(op.started);
    await expect(counts(main).cancelled).toHaveText(op.cancelled);
  });
}

test('concat-map: requests wait for the one before', async ({ page }) => {
  await page.goto('/rxjs-flattening/concat-map');
  const main = section(page, 0);
  await lanes(main, 2);
  // request 2 starts when request 1 ends: their bars touch, they never overlap
  const [first, second] = await main
    .locator('app-request-timeline .bar')
    .evaluateAll((elements) =>
      elements.slice(0, 2).map((element) => element.getBoundingClientRect()),
    );
  expect(Math.abs(second.left - first.right)).toBeLessThan(3);
});

test('switch-map: the search box with and without debounce', async ({ page }) => {
  await page.goto('/rxjs-flattening/switch-map');
  const search = section(page, 1);
  await search.getByRole('searchbox').pressSequentially('angular', { delay: 60 });
  await expect(counts(search).done).toHaveText('1', { timeout: 3000 });
  await expect(counts(search).started).toHaveText('7');
  await expect(counts(search).cancelled).toHaveText('6');
  await expect(search.locator('.found')).toContainText('Angular');

  await search
    .getByRole('radio', { name: 'debounceTime + distinctUntilChanged + switchMap' })
    .click();
  await search.getByRole('searchbox').pressSequentially('angular', { delay: 60 });
  await expect(counts(search).done).toHaveText('1', { timeout: 3000 });
  await expect(counts(search).started).toHaveText('1');
});

test('merge-map: finishing order and the concurrency limit', async ({ page }) => {
  await page.goto('/rxjs-flattening/merge-map');
  expect(await lanes(section(page, 1), 2)).toEqual(['1 2 3 |', 'u2 u3 u1 |']);
  expect(await lanes(section(page, 2), 2)).toEqual(['a b c d e |', 'a✓ b✓ c✓ d✓ e✓ |']);
  // two at a time: upload c starts when a ends
  const rects = await section(page, 2)
    .locator('app-request-timeline .bar')
    .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect()));
  expect(Math.abs(rects[1].left - rects[0].left)).toBeLessThan(3);
  expect(Math.abs(rects[2].left - rects[0].right)).toBeLessThan(3);
});

test('concat-map: the save queue keeps the order', async ({ page }) => {
  await page.goto('/rxjs-flattening/concat-map');
  await lanes(section(page, 0), 2); // the page is live once its diagram has played
  const queue = section(page, 1);
  for (let i = 0; i < 4; i++) await button(queue, 'Save').click();
  await expect(queue.locator('.waiting')).toHaveText('3');
  await expect(queue.locator('.saved')).toHaveText('1, 2, 3, 4', { timeout: 5000 });
  await expect(queue.locator('.waiting')).toHaveText('0');
});

test('exhaust-map: five fast clicks, one payment', async ({ page }) => {
  await page.goto('/rxjs-flattening/exhaust-map');
  await lanes(section(page, 0), 2); // the page is live once its diagram has played
  const pay = section(page, 1);
  for (let i = 0; i < 5; i++) await button(pay, 'Pay ₹499').click();
  await expect(pay.locator('.clicks')).toHaveText('5');
  await expect(pay.locator('.sent')).toHaveText('1');
  await expect(pay.locator('.ignored')).toHaveText('4');
});

test('compared: the same clicks through all four', async ({ page }) => {
  await page.goto('/rxjs-flattening/compared');
  await button(demo(page), 'Play the example').click();
  expect(await lanes(section(page, 0), 5)).toEqual([
    '1 2 3 4 |',
    'r3 r4 |',
    'r1 r2 r3 r4 |',
    'r1 r2 r3 r4 |',
    'r1 r3 r4 |',
  ]);
  const expected: Record<string, [string, string]> = {
    switchMap: ['4', '2'],
    mergeMap: ['4', '0'],
    concatMap: ['4', '0'],
    exhaustMap: ['3', '0'],
  };
  for (const [name, [started, cancelled]] of Object.entries(expected)) {
    const card = demo(page).locator(`[data-operator="${name}"]`);
    await expect(counts(card).started).toHaveText(started);
    await expect(counts(card).cancelled).toHaveText(cancelled);
  }
});

test('dependent-calls: chained vs parallel children', async ({ page }) => {
  await page.goto('/rxjs-flattening/dependent-calls');
  const total = demo(page).locator('.total');
  const result = demo(page).locator('.result');

  await button(demo(page), 'Then two calls in parallel').click();
  await expect(total).toHaveText(/ms$/, { timeout: 3000 });
  await expect(result).toHaveText('{"user":"Naruto","orders":["#101","#102"],"address":"Pune"}');
  const parallel = Number((await total.innerText()).replace(' ms', ''));

  await button(demo(page), 'All three one after another (slower)').click();
  await expect(total).toHaveText('…'); // the new run has started
  await expect(total).toHaveText(/ms$/, { timeout: 3000 });
  await expect(result).toHaveText('{"user":"Naruto","orders":["#101","#102"],"address":"Pune"}');
  const sequential = Number((await total.innerText()).replace(' ms', ''));

  expect(parallel).toBeGreaterThanOrEqual(800);
  expect(parallel).toBeLessThan(1100);
  expect(sequential).toBeGreaterThanOrEqual(1200);
});
