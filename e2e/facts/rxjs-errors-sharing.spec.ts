import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 22: the marbles, tries, flags, request counts and leaks the notes quote, measured again in production.

const demo = (page: Page) => page.locator('.stage');
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });
const section = (page: Page, index: number) => demo(page).locator('section').nth(index);

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`/rxjs-errors-sharing/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** One marble lane as text: "1 2 fallback |". */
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

const counts = (scope: Locator) => ({
  started: scope.locator('app-request-timeline .started').first(),
  done: scope.locator('app-request-timeline .done').first(),
  cancelled: scope.locator('app-request-timeline .cancelled').first(),
});

test('catch-error: fallback, EMPTY, rethrow, and where it goes', async ({ page }) => {
  await open(page, 'catch-error');
  expect(await lanes(section(page, 0), 4)).toEqual(['1 2 ✗', '1 2 fallback |', '1 2 |', '1 2 ✗']);

  const where = section(page, 1);
  await button(where, 'Search "ang", then "xyz", then "forms"').click();
  await expect(where.locator('.outer .lines li')).toHaveText(
    ['results for "ang"', 'fallback: search failed', /the stream completed: search is dead/],
    { timeout: 5000 },
  );
  await expect(where.locator('.inner .lines li')).toHaveText([
    'results for "ang"',
    'fallback for "xyz": search failed',
    'results for "forms"',
  ]);
});

const RETRIES = [
  { title: 'No retry, the server fails once', outcome: '✗ HTTP 503 after 1 tries' },
  { title: 'retry(2), the server fails twice', outcome: '✓ got "Naruto" after 3 tries' },
  { title: 'retry(2), the server is down', outcome: '✗ HTTP 503 after 3 tries' },
  { title: 'Wait 500 ms between tries', outcome: '✓ got "Naruto" after 3 tries' },
  { title: 'Wait longer each time (backoff)', outcome: '✓ got "Naruto" after 4 tries' },
];

test('retry: five strategies, counted tries', async ({ page }) => {
  await open(page, 'retry');
  const outcome = demo(page).locator('.outcome');
  for (const strategy of RETRIES) {
    await button(demo(page), strategy.title).click();
    await expect(outcome).toHaveText(strategy.outcome, { timeout: 5000 });
  }
});

test('finalize: the flag goes off on success, error and cancel', async ({ page }) => {
  await open(page, 'finalize');
  const withFinalize = demo(page).locator('.with-finalize');
  const inNext = demo(page).locator('.in-next');
  const log = demo(page).locator('app-event-log');

  // each run clears the log, so each pattern only matches its own run
  await button(demo(page), 'Load: succeeds').click();
  await expect(log).toHaveText(/next\("Naruto"\)[\s\S]*complete[\s\S]*finalize: loading = false/, {
    timeout: 3000,
  });
  await expect(withFinalize).toHaveText('false');
  await expect(inNext).toHaveText('false');

  await button(demo(page), 'Load: fails').click();
  await expect(log).toHaveText(/error: HTTP 500[\s\S]*finalize: loading = false/, {
    timeout: 3000,
  });
  await expect(withFinalize).toHaveText('false');
  await expect(inNext).toHaveText('⟳ true');

  await button(demo(page), 'Load, cancel at 200 ms').click();
  await expect(log).toHaveText(/unsubscribe\(\) at 200 ms[\s\S]*finalize: loading = false/, {
    timeout: 3000,
  });
  await expect(withFinalize).toHaveText('false');
  await expect(inNext).toHaveText('⟳ true');
});

test('share-replay: three widgets, 3, 2 and 1 requests', async ({ page }) => {
  await open(page, 'share-replay');
  const widgets = section(page, 0);
  const got = widgets.locator('.got');
  const expected: [string, string][] = [
    ['user$', '3'],
    ['user$.pipe(share())', '2'],
    ['user$.pipe(shareReplay(1))', '1'],
  ];
  for (const [name, requests] of expected) {
    await button(widgets, name).click();
    await expect(got.nth(2)).toHaveText('waiting…'); // the new run has started (Footer joins at 900 ms)
    await expect(got).toHaveText([/Naruto/, /Naruto/, /Naruto/], { timeout: 4000 });
    await expect(counts(widgets).started).toHaveText(requests);
  }
  // the cached user reached the Footer at once, when it subscribed at 900 ms
  const footer = Number((await got.nth(2).innerText()).match(/at (\d+) ms/)![1]);
  expect(footer).toBeGreaterThanOrEqual(900);
  expect(footer).toBeLessThan(1000);

  const cases = section(page, 1).locator('.case');
  for (let i = 0; i < 3; i++) await cases.nth(i).locator('button').click();
  const result = (i: number) => cases.nth(i).locator('.result');
  await expect(result(0)).toHaveText(/after everyone left: (9|10|11)\s*$/, { timeout: 5000 });
  await expect(result(1)).toHaveText(/after everyone left: 0\s*$/, { timeout: 5000 });
  await expect(result(2)).toHaveText(
    /first: error HTTP 500, second: "Naruto". The request ran 2 times\s*$/,
    { timeout: 5000 },
  );
});

const PATTERNS: [string, string][] = [
  ['❌ nothing', '1'],
  ['manual', '0'],
  ['takeUntil, last', '0'],
  ['❌ takeUntil, too early', '1'],
  ['takeUntilDestroyed', '0'],
  ['async pipe', '0'],
  ['toSignal', '0'],
];

test('unsubscribe-patterns: feeds left running after the widget is hidden', async ({ page }) => {
  await open(page, 'unsubscribe-patterns');
  const active = demo(page).locator('.active');
  for (const [label, leaked] of PATTERNS) {
    await demo(page).getByRole('radio', { name: label, exact: true }).click();
    await button(demo(page), 'Show the widget').click();
    await expect(active).toHaveText('1');
    await button(demo(page), 'Hide the widget').click();
    await expect(active, label).toHaveText(leaked);
  }

  // the leak grows: show and hide twice, two feeds keep running
  await demo(page).getByRole('radio', { name: '❌ nothing', exact: true }).click();
  for (let i = 0; i < 2; i++) {
    await button(demo(page), 'Show the widget').click();
    await button(demo(page), 'Hide the widget').click();
  }
  await expect(active).toHaveText('2');
});

const POLLS = [
  { speed: 'Fast server (300 ms)', op: 'switchMap', started: '4', done: '4', cancelled: '0' },
  { speed: 'Slow server (1500 ms)', op: 'switchMap', started: '4', done: '0', cancelled: '4' },
  { speed: 'Slow server (1500 ms)', op: 'exhaustMap', started: '2', done: '2', cancelled: '0' },
];

for (const poll of POLLS) {
  test(`polling: ${poll.speed}, ${poll.op}`, async ({ page }) => {
    await open(page, 'polling');
    await demo(page).getByRole('radio', { name: poll.speed }).click();
    await demo(page).getByRole('radio', { name: poll.op }).click();
    await button(demo(page), 'Start polling').click();
    await expect(button(demo(page), 'Start polling')).toBeEnabled({ timeout: 6000 });
    const main = section(page, 0);
    await expect(counts(main).started).toHaveText(poll.started);
    await expect(counts(main).done).toHaveText(poll.done);
    await expect(counts(main).cancelled).toHaveText(poll.cancelled);
  });
}
