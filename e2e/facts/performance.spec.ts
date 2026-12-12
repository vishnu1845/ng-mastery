import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 39: performance optimization, measured in production.

const BASE = '/performance';
const demo = (page: Page) => page.locator('.stage');
const cases = (page: Page) => demo(page).locator('app-case-list');
const box = (page: Page, id: string) => demo(page).getByTestId(id);

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`${BASE}/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** Clicks every case, in order, and returns each result's text. */
async function runCases(scope: Locator, timeout = 8000): Promise<string[]> {
  const items = scope.locator('.case');
  const results: string[] = [];
  for (let i = 0; i < (await items.count()); i++) {
    await items.nth(i).locator('button').click();
    const result = items.nth(i).locator('.result');
    await expect(result).toBeVisible({ timeout });
    results.push((await result.innerText()).trim());
  }
  return results;
}

test('profiling: a zoneless tick checks only dirty views; enableProfiling is dev-only', async ({
  page,
}) => {
  await open(page, 'profiling');
  await demo(page).getByRole('button', { name: 'Measure one pass' }).click();
  await expect(box(page, 'pass')).toContainText('20score() calls');
  await demo(page).getByRole('button', { name: 'Fix it with computed()' }).click();
  await demo(page).getByRole('button', { name: 'Measure one pass' }).click();
  await expect(box(page, 'pass')).toContainText('0scores computed');
  await expect(box(page, 'profiling')).toContainText('production build');

  expect(await runCases(cases(page), 15000)).toEqual([
    '→ 0 calls: a zoneless tick checks only views marked dirty',
    '→ 20 calls, one per row',
    '→ ≥ 20 ms: true',
    '→ under 1 ms: true · scores computed again: 0',
    '→ ran ≥ 5 passes: true · under 1 ms per pass: true (nothing was dirty, so nothing was checked)',
    '→ production build: 0 marks (enableProfiling() does nothing)',
    '→ entryType "measure" · name "sort 10,000 tasks" · duration in ms: true',
  ]);
});

test('web-vitals: a late banner shifts the layout, a reserved slot does not; a slow click is slow', async ({
  page,
}) => {
  await open(page, 'web-vitals');
  await expect(box(page, 'lcp')).toHaveText(/px² painted at \d+ ms/);
  await demo(page).getByRole('button', { name: 'Load it into a reserved slot' }).click();
  await expect(box(page, 'shift')).toHaveText('0 layout shifts · CLS adds 0', { timeout: 5000 });
  await demo(page).getByRole('button', { name: 'Slow click (300 ms of work)' }).click();
  await expect(box(page, 'click')).toHaveText(/^\d+ ms to the next paint$/, { timeout: 5000 });
  const slow = Number((await box(page, 'click').innerText()).split(' ')[0]);
  expect(slow).toBeGreaterThanOrEqual(300);

  expect(await runCases(cases(page))).toEqual([
    '→ 1 layout shift · hadRecentInput: true · CLS adds 0',
    '→ 1 layout shift · hadRecentInput: false · CLS adds more than 0: true',
    '→ 0 layout shifts · CLS adds 0',
    '→ Event Timing duration ≥ 250 ms: true (INP is "good" up to 200 ms)',
    '→ Event Timing duration under 100 ms: true',
    '→ an LCP entry for this page · size in px² > 0: true · painted after page start: true',
  ]);
});

test('bundle-analysis: import() loads a chunk once; what tree shaking really drops', async ({
  page,
}) => {
  await open(page, 'bundle-analysis');
  await expect(box(page, 'totals')).toContainText('initial files, raw');
  await demo(page).getByRole('button', { name: 'Open the sales report: import()' }).click();
  await expect(box(page, 'report-files')).toContainText('Downloaded now: chunk-');
  await expect(demo(page).locator('app-sales-report table')).toContainText('Naruto');

  expect(await runCases(cases(page))).toEqual([
    '→ initial: warning at 550kB, error at 1MB · anyComponentStyle: warning at 4kB, error at 8kB',
    '→ already loaded: 0 new files',
    '→ 0 new files: a module loads once',
    '→ production build: false',
    '→ production build: true',
    '→ production build: true',
  ]);
});

test('track: by id keeps rows, by identity rebuilds all 1,000, by $index shifts the state', async ({
  page,
}) => {
  await open(page, 'track');
  await demo(page).getByRole('button', { name: 'Show 1,000 rows', exact: true }).click();
  await expect(demo(page).locator('app-task-row')).toHaveCount(1000);
  await demo(page).getByRole('button', { name: 'Refetch', exact: true }).click();
  await expect(box(page, 'result')).toContainText(
    '0 destroyed · 0 created · 1000 given a new task',
  );

  expect(await runCases(cases(page), 15000)).toEqual([
    '→ 0 destroyed · 0 created · 1000 given a new task',
    '→ 1000 destroyed · 1000 created · 1000 given a new task',
    '→ 0 destroyed · 0 created · 1000 given a new task',
    '→ production build: 0 warnings (NG0956 is a development-only check)',
    '→ track task is slower: true (it rebuilds every row)',
    '→ 0 destroyed · 50 created · 50 given a new task',
    '→ 1 destroyed · 0 created · 0 given a new task',
    '→ 1 destroyed · 0 created · 999 given a new task',
  ]);
});

test('template-calls: methods run every pass, pure pipes and computed() do not', async ({
  page,
}) => {
  await open(page, 'template-calls');
  await demo(page).getByRole('button', { name: /Like/ }).click();
  await expect(box(page, 'calls')).toHaveText(
    'This pass: method 5 calls · pure pipe 0 · computed 0',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ method: 50 calls · pure pipe: 0 · computed(): 0',
    '→ impure pipe: 50 calls',
    '→ method: 0 calls',
    '→ method: 50 calls',
    '→ before $74.00 · after push() $74.00 (stale) · after set() $342.00',
  ]);
});

test('virtual-scroll: 10,000 tasks, about 20 rows in the DOM', async ({ page }) => {
  await open(page, 'virtual-scroll');
  const rows = demo(page).locator('cdk-virtual-scroll-viewport .item');
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeLessThan(30);
  await demo(page)
    .locator('cdk-virtual-scroll-viewport')
    .evaluate((el) => (el.scrollTop = 64000));
  await expect(box(page, 'readout')).toContainText('#2001');
  expect(await rows.count()).toBeLessThan(30);

  expect(await runCases(cases(page), 15000)).toEqual([
    '→ rows in the DOM: 17 · rendered range 0 to 17',
    '→ rows in the DOM: 21 · rendered range 4996 to 5017 · first row #4997',
    '→ rows in the DOM: 10000',
    '→ rows in the DOM: 14 · last row #10000',
    '→ minBufferPx 100 · maxBufferPx 200 (pixels of extra rows above and below the view)',
    '→ 320000px: itemSize × 10,000, computed, never measured',
  ]);
});

test('optimized-image: lazy by default, priority is eager and preloaded, a srcset from the loader', async ({
  page,
}) => {
  await open(page, 'optimized-image');
  const images = demo(page).locator('app-product-page img');
  await expect(images.first()).toHaveAttribute('fetchpriority', 'high');
  await expect(images.nth(1)).toHaveAttribute('loading', 'lazy');

  expect(await runCases(cases(page))).toEqual([
    '→ loading="lazy" fetchpriority="auto" decoding="auto" srcset="(none)"',
    '→ loading="eager" fetchpriority="high" decoding="sync"',
    '→ src="/demo-data/images/desk.svg" srcset="/demo-data/images/desk.svg?w=600 1x, /demo-data/images/desk.svg?w=1200 2x"',
    '→ sizes="auto, 50vw" · srcset has 16 widths, from 16w to 3840w',
    '→ position: absolute · width 100% · height 100% · sizes="auto, 100vw"',
    "→ production build: TypeError: Cannot read properties of undefined (reading 'toString')",
    '→ <link rel="preload" as="image" href="/demo-data/images/desk.svg" fetchpriority="high">',
  ]);
});

test('web-worker: the main thread freezes, the worker does not; messages are copies', async ({
  page,
}) => {
  await open(page, 'web-worker');
  await demo(page).getByRole('button', { name: 'In a web worker', exact: true }).click();
  await expect(box(page, 'result')).toContainText('Web worker: 148,933 primes', { timeout: 20000 });
  const frames = Number(/meanwhile: (\d+)/.exec(await box(page, 'result').innerText())![1]);
  expect(frames).toBeGreaterThan(2);

  expect(await runCases(cases(page), 20000)).toEqual([
    '→ 148933 primes · timer ticks while working: 0 · frames: 0',
    '→ 148933 primes · timer ticks while working > 5: true · frames > 2: true',
    '→ document: undefined · window: undefined · self: DedicatedWorkerGlobalScope',
    "→ the worker's copy: qty 99 · the page's object: qty 1 · same object: false",
    "→ throws DataCloneError: Failed to execute 'postMessage' on 'Worker': the function could not be cloned.",
    "→ the worker got 1048576 bytes · the page's buffer now has 0 bytes",
  ]);
});

test('memory-leaks: every leak keeps working after destroy, every fix stops', async ({ page }) => {
  await open(page, 'memory-leaks');
  await demo(page).getByRole('radio', { name: 'subscribe()' }).click();
  await demo(page).getByRole('button', { name: 'Open and close it 5 times' }).click();
  await expect(box(page, 'leaks').locator('strong').nth(1)).toHaveText('5', { timeout: 5000 });
  await demo(page)
    .getByRole('button', { name: /Clean up/ })
    .click();
  await demo(page).getByRole('radio', { name: 'takeUntilDestroyed()' }).click();
  await demo(page).getByRole('button', { name: 'Open and close it 5 times' }).click();
  await expect(box(page, 'leaks').locator('strong').first()).toHaveText('5');
  await page.waitForTimeout(1500);
  await expect(box(page, 'leaks').locator('strong').nth(1)).toHaveText('0');

  const leak = '→ opened and closed 5 times · still working after destroy: 5';
  const fixed = '→ opened and closed 5 times · still working after destroy: 0';
  expect(await runCases(cases(page), 15000)).toEqual([
    leak,
    fixed,
    leak,
    fixed,
    leak,
    fixed,
    leak,
    fixed,
    fixed,
  ]);
});

test('network-caching: shareReplay, a cache interceptor and debounce cut requests', async ({
  page,
}) => {
  await open(page, 'network-caching');
  await demo(page).getByRole('searchbox').pressSequentially('phone', { delay: 40 });
  await expect(box(page, 'requests').locator('li')).toHaveCount(1, { timeout: 5000 });
  await expect(box(page, 'requests')).toContainText('q=phone');

  expect(await runCases(cases(page), 15000)).toEqual([
    '→ 3 requests',
    '→ 1 request · the late subscriber got 3 products',
    '→ 2 requests: an error is not cached',
    '→ 1 request · cached URLs: 1',
    '→ sent: GET, POST, GET · a write clears the cache',
    '→ 2 requests: the cache was skipped',
    '→ 5 requests sent · 1 answer used',
    '→ 1 request sent · 1 answer used',
  ]);
});
