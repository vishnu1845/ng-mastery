import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 37: @defer, measured again in production (where @defer dependencies really are split).
// A chunk downloads once per page, so each test opens a fresh page.

const BASE = '/deferrable-views';
const demo = (page: Page) => page.locator('.stage');
const cases = (page: Page) => demo(page).locator('app-case-list');
const timeline = (page: Page, side: string) => demo(page).getByTestId(side).getByTestId('timeline');

/** Waits until a timeline reads like "placeholder → loading → content" (the times left out). */
async function expectSteps(page: Page, side: string, steps: string): Promise<void> {
  const text = async () =>
    (await timeline(page, side).innerText())
      .replace(/\d+ ms/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  await expect.poll(text, { timeout: 5000 }).toBe(steps);
}

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`${BASE}/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** Clicks every case, in order, and returns each result's text. */
async function runCases(scope: Locator): Promise<string[]> {
  const items = scope.locator('.case');
  const results: string[] = [];
  for (let i = 0; i < (await items.count()); i++) {
    await items.nth(i).locator('button').click();
    const result = items.nth(i).locator('.result');
    await expect(result).toBeVisible({ timeout: 8000 });
    results.push((await result.innerText()).trim());
  }
  return results;
}

test('defer-blocks: the default trigger, one download per page, the server sends the placeholder', async ({
  page,
}) => {
  await open(page, 'defer-blocks');
  // live: nothing downloads until the click, then the reviews' chunk
  const downloads = demo(page).getByTestId('downloads');
  await expect(downloads).toContainText('none yet');
  await demo(page).getByRole('button', { name: 'Show 3 reviews' }).click();
  await expect(demo(page).locator('app-product-reviews')).toContainText('Naruto');
  await expect(downloads).toContainText('.js');

  expect(await runCases(cases(page))).toEqual([
    '→ first render: nothing · then: content (on idle, the default) · 1 JS file',
    '→ before the click: placeholder, 0 JS files · after: content, 1 JS file',
    '→ 1st copy: 1 JS file, right after the click: placeholder · 2nd copy: 0 JS files, right after the click: content',
    '→ the demo\'s block in it: @placeholder "Show 3 reviews": true · the reviews: false',
  ]);
});

test('loading-states: minimum, after, @error and NG0750', async ({ page }) => {
  await open(page, 'loading-states');
  // live: a 1.5 s chunk shows the loading block; a broken chunk shows @error
  await demo(page).getByRole('button', { name: 'Show the team' }).click();
  await expectSteps(page, 'roster', 'placeholder → loading → content');
  await expect(demo(page).getByTestId('roster')).toContainText('Kakashi (lead)');
  await demo(page).getByRole('button', { name: 'Show the inbox' }).click();
  await expectSteps(page, 'inbox', 'placeholder → loading → error');
  await expect(demo(page).getByTestId('inbox')).toContainText("Couldn't load the inbox.");

  expect(await runCases(cases(page))).toEqual([
    '→ loading → content · @placeholder shown: false',
    '→ nothing → content · @loading shown: false',
    '→ nothing → loading → content · appeared at ≥ 100 ms: true · stayed ≥ 1000 ms: true',
    '→ placeholder → content · placeholder stayed ≥ 1000 ms: true',
    '→ loading → error',
    '→ 1st copy: loading → error · 2nd copy: error, 0 JS files',
    '→ printed: NG0750 · the block shows: loading',
  ]);
});

test('triggers: every on trigger and when, live and measured', async ({ page }) => {
  await open(page, 'triggers');
  const side = (name: string) => demo(page).getByTestId(name);
  // live
  await expect(side('immediate')).toContainText('Loaded on immediate');
  await expect(side('idle')).toContainText('Loaded on idle');
  await side('interaction').getByRole('button').focus();
  await page.keyboard.press('Enter');
  await expect(side('interaction')).toContainText('Loaded on interaction');
  await side('hover').getByRole('button').hover();
  await expect(side('hover')).toContainText('Loaded on hover');
  await expect(side('when')).toContainText('Loads once the box is ticked');
  await side('when').getByRole('checkbox').check();
  await expect(side('when')).toContainText('Loaded when agreed()');

  expect(await runCases(cases(page))).toEqual([
    '→ placeholder → content · requestIdleCallback in this browser: true',
    '→ placeholder → content',
    '→ at 300 ms: placeholder · content at ≥ 500 ms: true',
    '→ after mouseenter: placeholder · after keydown: content',
    '→ after click: placeholder · after focusin: content',
    '→ below the fold for 500 ms: placeholder · in view: content',
    '→ after waiting: content',
    '→ false: placeholder · true: content · false again: content',
    '→ placeholder → content · content at ≥ 800 ms: true',
    '→ placeholder → content',
  ]);
});

test('prefetch: download early, render on the click', async ({ page }) => {
  await open(page, 'prefetch');
  // live: the prefetched panel renders at once; the plain one shows @loading first
  await page.waitForTimeout(2500);
  await demo(page).getByRole('button', { name: 'Show questions' }).click();
  await expectSteps(page, 'prefetched', 'placeholder → content');
  await demo(page).getByRole('button', { name: 'Show comments' }).click();
  await expectSteps(page, 'plain', 'placeholder → loading → content');

  expect(await runCases(cases(page))).toEqual([
    '→ before the click: 0 JS files · after it: placeholder → loading → content',
    '→ before the click: 1 JS file · right after the click: content · placeholder → content',
    '→ after the hover: placeholder, 1 JS file · after the click: placeholder → content',
    '→ false: 0 JS files · true: 1 JS file, the block still shows: placeholder',
    '→ placeholder → loading → content · 1 JS file in all: the click waited for the same download',
    '→ after idle, before any call: 1 JS file · first call: $1,299.00, 1 JS file in all',
    '→ before any call: 0 JS files · first call: 120, 1 JS file in all',
  ]);
});

test('what-gets-deferred: which dependencies really get their own chunk', async ({ page }) => {
  await open(page, 'what-gets-deferred');
  await expect(demo(page).locator('app-stock-banner')).toContainText('In stock: 12');

  expect(await runCases(cases(page))).toEqual([
    '→ the click downloaded 1 JS file · "Sales this week" is in it: true',
    '→ the click downloaded 0 JS files',
    '→ the click downloaded 0 JS files',
    '→ the click downloaded 1 JS file · "In stock" is in it: false',
    '→ the click downloaded 3 JS files · "toUpperCase" is in it: true',
    '→ outer click: 1 JS file · inner click: 2 JS files in all',
    '→ the click downloaded 0 JS files',
    '→ yes: a production build splits them into chunks',
  ]);
});

test('defer-vs-lazy-route: the router keeps the old page, @defer shows @loading', async ({
  page,
}) => {
  await open(page, 'defer-vs-lazy-route');
  // live: the same 1.2 s chunk, through a lazy route and through @defer
  const route = demo(page).getByTestId('route');
  await route.getByRole('link', { name: 'Report', exact: true }).click();
  await expect(route.getByTestId('router')).toContainText('downloading the next page');
  await expect(route.locator('app-mini-browser .view')).not.toContainText('Report page');
  await expect(route.locator('app-mini-browser .view')).toContainText('Report page', {
    timeout: 5000,
  });
  await expect(route.getByTestId('router')).toContainText('idle');

  await demo(page).getByRole('button', { name: 'Show the report' }).click();
  await expectSteps(page, 'defer', 'placeholder → loading → content');

  expect(await runCases(cases(page))).toEqual([
    '→ at 200 ms: "Home page" at / · after: "Invoice page" at /invoice · 1 JS file',
    '→ at 200 ms: loading · after: content · 1 JS file',
    '→ before opening /stats: 1 JS file (preloaded) · opening it: 0 JS files more, under 300 ms: true',
  ]);
});

test('testing-defer: what whenStable() waits for', async ({ page }) => {
  await open(page, 'testing-defer');
  // live: on viewport, so the shipping estimate loads once the summary is scrolled into view
  const summary = demo(page).locator('app-order-summary');
  await expect(summary).toContainText('scroll down to see it');
  await summary.scrollIntoViewIfNeeded();
  await expect(summary).toContainText('arrives Friday');

  expect(await runCases(cases(page))).toEqual([
    '→ after whenStable(): content · it waited for the 300 ms chunk: true',
    '→ after whenStable(): placeholder',
    '→ after whenStable(): placeholder',
  ]);
});
