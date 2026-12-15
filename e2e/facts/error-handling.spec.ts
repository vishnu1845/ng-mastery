import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 46: Global Error Handling. Every case runs a small second app (in a hidden iframe) with
// its own ErrorHandler; the reports really go to this site's server.

const BASE = '/error-handling';
const demo = (page: Page) => page.locator('.stage');
const cases = (page: Page) => demo(page).locator('app-case-list');
const box = (page: Page, id: string) => demo(page).getByTestId(id);
const button = (page: Page, name: string) => demo(page).getByRole('button', { name, exact: true });

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`${BASE}/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** Clicks every case, in order, and returns each result's text. */
async function runCases(scope: Locator, timeout = 30000): Promise<string[]> {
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

const FAILED_500 =
  'Http failure response for api/products/2?fail=500&delay=0: 500 Forced 500 error';
const KITCHEN = 'The kitchen had a problem. Try again soon.';
const CARDS = 'Ramen: Miso ramen, 800 ryo / News: Naruto opens a ramen shop';

test('global-error-handler: every kind of error reaches one handler', async ({ page }) => {
  await open(page, 'global-error-handler');
  const shop = box(page, 'shop');
  await expect(shop.getByRole('button', { name: 'Order (click throws)' })).toBeVisible();
  await shop.getByRole('button', { name: 'Order (click throws)' }).click();
  await shop.getByRole('button', { name: 'Price -1 (effect throws)' }).click();
  await button(page, 'setTimeout throws').click();
  await button(page, 'A promise rejects').click();
  await expect
    .poll(() => box(page, 'caught').innerText())
    .toBe(
      "The payment was refused\nThe delivery timer broke\nA price can't be negative\nThe kitchen is closed",
    );

  expect(await runCases(cases(page))).toEqual([
    '→ console.error got: ERROR, Error: Ramen is cold',
    '→ the handler got: Error: The kitchen is closed | Error: The kitchen is closed · the app kept working: true',
    '→ the handler got: Error: The menu broke · on screen: "Menu: Shoyu ramen" · after the fix: "Menu: Miso ramen"',
    "→ the handler got: Error: A price can't be negative",
    '→ the handler got: Error: ngOnInit broke · the app still started: true',
    '→ without: nothing · with: Error: The delivery timer broke',
    '→ without: nothing · with: Error: The payment was refused',
    '→ ErrorLog: The kitchen is closed · console.error calls: 0',
  ]);
});

test('error-layers: retry in the interceptor, catchError in the service, the router', async ({
  page,
}) => {
  await open(page, 'error-layers');
  await button(page, 'Flaky (fails twice)').click();
  await expect(box(page, 'trace')).toContainText('page shows: Wireless Earbuds');
  await expect(box(page, 'trace').locator('li', { hasText: 'interceptor: attempt' })).toHaveCount(
    3,
  );
  await button(page, 'Not found (404)').click();
  await expect(box(page, 'trace')).toContainText('We could not find that.');
  await expect(box(page, 'trace').locator('li', { hasText: 'interceptor: attempt' })).toHaveCount(
    1,
  );

  expect(await runCases(cases(page))).toEqual([
    `→ HttpErrorResponse · status 500 · ${FAILED_500}`,
    `→ attempts: 3 · the page got: (nothing) · problem: ${KITCHEN} · ErrorHandler got: nothing`,
    '→ attempts: 3 · the page got: Wireless Earbuds · problem: none · ErrorHandler got: nothing',
    '→ attempts: 1 · the page got: (nothing) · problem: We could not find that. · ErrorHandler got: nothing',
    `→ attempts: 3 · the page got: (nothing) · problem: ${KITCHEN} · ErrorHandler got: nothing`,
    '→ navigateByUrl() rejected with Error: The menu resolver failed · url: / · ErrorHandler got: nothing',
    '→ navigateByUrl() resolved: true · url: /oops · screen: Oops: the page could not open',
    `→ ErrorHandler got: HttpErrorResponse: ${FAILED_500}`,
  ]);
});

test('error-ui: @boundary per card, $reset, when, onViewError', async ({ page }) => {
  await open(page, 'error-ui');
  const board = box(page, 'dashboard');
  await button(page, 'Break weather').click();
  await expect(board).toContainText('The weather card failed: Weather data is missing');
  await expect(board).toContainText('Naruto opens a ramen shop');
  await button(page, 'Ramen: timeout').click();
  await expect(board).toContainText('The ramen card is slow today.');
  await board.getByRole('button', { name: 'Retry' }).first().click();
  await expect(board).toContainText('Sunny, 24 °C');
  await expect(box(page, 'caught')).toContainText('Weather data is missing');

  expect(await runCases(cases(page))).toEqual([
    `→ The weather card failed: Weather data is missing / ${CARDS} · ErrorHandler got: TypeError: Weather data is missing`,
    `→ Weather: Sunny, 24 °C / ${CARDS}`,
    '→ timeout: The ramen card is slow today. It will be back soon. · type: The ramen card is not available.',
    '→ still the fallback: The ramen card is not available.',
    `→ Weather: Rain, 12 °C / ${CARDS} · ErrorHandler got: TypeError: The headline is empty · after the fix: Weather: Rain, 12 °C / ${CARDS}`,
    '→ After the boundary · ErrorHandler got: TypeError: The headline is empty | BoundaryError: Unhandled error in @boundary fell through.',
    '→ fallback shown: false · ErrorHandler got: Error: The kitchen is closed',
    '→ Fallback: The card could not start · ErrorHandler got: Error: The card could not start',
    "→ Outer fallback: Cannot read properties of undefined (reading 'text')",
    '→ onViewError calls: 1 · handleError calls: 0 · details.boundary.type is Dashboard: true · details.declarationType is WeatherCard: true',
    '→ onError got: TypeError: Weather data is missing · ErrorHandler got: nothing',
  ]);
});

test('defer-resource-errors: resource states and a @defer chunk that is gone', async ({ page }) => {
  await open(page, 'defer-resource-errors');
  const menu = box(page, 'menu');
  await expect(menu).toHaveText('Today: Miso ramen');
  await button(page, 'Close the kitchen').click();
  await expect(menu).toContainText('Could not load the menu: The kitchen is closed');
  await button(page, 'Open the kitchen').click();
  await menu.getByRole('button', { name: 'Try again' }).click();
  await expect(menu).toHaveText('Today: Miso ramen');
  await box(page, 'reviews').getByRole('button', { name: 'Show reviews' }).click();
  await expect(box(page, 'reviews')).toContainText('The reviews could not load.');

  expect(await runCases(cases(page))).toEqual([
    '→ status: error · error(): Error: The kitchen is closed · hasValue(): false · ErrorHandler got: nothing',
    '→ production build: threw Error: The kitchen is closed · error.cause is error(): true',
    '→ while reloading: reloading, value() undefined · then: resolved, value() Miso ramen',
    '→ status: local · error(): undefined · value(): Shoyu ramen',
    '→ status: error · error(): HttpErrorResponse 404 · hasValue(): false',
    '→ production build: ErrorHandler got: Error: The kitchen is closed',
    '→ screen: The menu is not available right now. · ErrorHandler calls: 1',
    '→ screen: Could not load the menu: The kitchen is closed · ErrorHandler got: nothing',
    '→ the block shows: @error · ErrorHandler got: nothing',
    '→ the block shows: "Reviews" · ErrorHandler got: Error: NG0750',
  ]);
});

test('error-reporting: grouped, filtered batches on this site server', async ({ page }) => {
  await open(page, 'error-reporting');
  await expect(box(page, 'server')).toHaveText('nothing yet');
  await button(page, 'The kitchen is closed').click();
  await button(page, 'The kitchen is closed').click();
  await button(page, 'A 404 (expected)').click();
  await button(page, 'The menu has no price').click();
  await expect(box(page, 'waiting')).toHaveText('Waiting to send: 2');
  await expect(box(page, 'server').locator('li')).toHaveText(
    ['Error: The kitchen is closed ×2', 'TypeError: The menu has no price ×1'],
    { timeout: 5000 },
  );
  await expect(box(page, 'waiting')).toHaveText('Waiting to send: 0');

  expect(await runCases(cases(page))).toEqual([
    '→ waiting before flush(): 2 · the server stored: The kitchen is closed ×3, The menu has no price ×1',
    '→ session, name, message, count, url, release, time, stack · release: 2026.12.15 · url: /',
    '→ the server stored: Http failure response for api/products/2: 500 Server Error ×1',
    '→ interceptor calls: 0 · sent: true · the server stored: The kitchen is closed ×1',
    '→ flush() resolved: false · thrown: nothing · waiting after: 0',
    '→ sendBeacon() sent it: the server stored: Closed before sending ×1',
    expect.stringMatching(/^→ production build: chunk-[\w-]+\.js, line \d+$/),
  ]);
});
