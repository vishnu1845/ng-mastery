import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 44: Testing components, services & HTTP. The real TestBed, HttpTestingController,
// RouterTestingHarness, CDK harnesses and Vitest fake timers, run in the page from the lab bundle.

const BASE = '/testing-advanced';
const demo = (page: Page) => page.locator('.stage');
const cases = (page: Page) => demo(page).locator('app-case-list');
const box = (page: Page, id: string) => demo(page).getByTestId(id);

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

const NG0203 =
  'injection failed. `inject()` function must be called from an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`. Find more at https://v22.angular.dev/errors/NG0203';

test('component-test: inputs, outputs and a host component', async ({ page }) => {
  await open(page, 'component-test');
  await box(page, 'quantity').fill('2');
  await expect(demo(page).locator('app-order-card .total')).toHaveText('2 × 980 = 1960 yen');
  await demo(page).getByRole('button', { name: 'Order', exact: true }).click();
  await expect(box(page, 'orders')).toContainText('"quantity": 2');

  expect(await runCases(cases(page))).toEqual([
    '→ NG0950: Input "item" is required but no value is available yet. Find more at https://v22.angular.dev/errors/NG0950',
    '→ "2 × 980 = 1960 yen"',
    "→ thrown: no error · console.error: NG0303: Can't set value of the 'price' input on the '_OrderCard' component",
    '→ emitted: [{"name":"Gyoza","quantity":1},{"name":"Gyoza","quantity":1}]',
    '→ child found with By.directive: true · "3 × 300 = 900 yen" · host got: {"name":"Mochi","quantity":3}',
  ]);
});

test('service-test: TestBed.inject, fakes and a fresh service per test', async ({ page }) => {
  await open(page, 'service-test');
  await demo(page).getByRole('button', { name: 'Add Ramen', exact: true }).click();
  await expect(box(page, 'total')).toHaveText('Total: 980 yen');

  expect(await runCases(cases(page))).toEqual([
    `→ NG0203: The \`_PriceList\` token ${NG0203}`,
    '→ total: 1430 · same instance twice: true',
    '→ first test: 980 · next test: 0',
    '→ total with a fake PriceList: 200',
    '→ runInInjectionContext(() => new CartService()): total 450 · the same as TestBed.inject(): false',
  ]);
});

test('mocking: useValue, rejections, spies and once-answers', async ({ page }) => {
  await open(page, 'mocking');
  await demo(page).getByRole('button', { name: 'Throws' }).click();
  await demo(page).getByRole('button', { name: 'Run checkout.pay(1960)' }).click();
  await expect(box(page, 'result')).toHaveText(
    'pay(1960) → "failed: Network down" · charge called 1 time · analytics: checkout:error',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ result: paid · charge calls: [[1960]] · events: checkout:paid',
    '→ result: failed: Card declined · track called with: [["checkout:error"]]',
    '→ vi.spyOn: real track() ran, events: 1 · with mockImplementation: still 1',
    '→ declined → paid → paid again',
    '→ 1960 yen: paid · 9000 yen: declined · instance: FakePaymentApi',
  ]);
});

test('http-testing: expectOne, flush, verify and errors', async ({ page }) => {
  await open(page, 'http-testing');
  await demo(page).getByRole('button', { name: 'Leave it open, verify()' }).click();
  await expect(box(page, 'result')).toHaveText(
    'Expected no open requests, found 1: GET /api/menu?page=1',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ request: GET /api/menu?page=2 · response: [{"name":"Ramen","price":980}]',
    '→ Expected one matching request for criteria "Match URL: /api/menu", found none.',
    '→ Expected no open requests, found 1: GET /api/menu?page=1',
    '→ HttpErrorResponse · status 500 · Http failure response for /api/menu?page=1: 500 Server Error',
    '→ body sent: {"name":"Mochi","price":300} · match by method + url: found',
  ]);
});

test('signals-test: computed needs nothing, effects need a context and a tick', async ({
  page,
}) => {
  await open(page, 'signals-test');
  await demo(page).getByRole('button', { name: '+3 bowls at once' }).click();
  await expect(box(page, 'total')).toHaveText('3 bowls · 2940 yen');
  await expect(box(page, 'effect-log')).toHaveText('Effect runs: bowls: 0 · bowls: 3');

  expect(await runCases(cases(page))).toEqual([
    '→ 1960 → 2940: no TestBed, no injector needed',
    '→ NG0203: effect() can only be used within an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`. Find more at https://v22.angular.dev/errors/NG0203',
    '→ created: [] · tick(): ["bowls: 0"] · set(3): ["bowls: 0"] · tick(): ["bowls: 0","bowls: 3"]',
    '→ 3 sets, one tick: ["bowls: 0","bowls: 3"]',
    '→ right after set(4): "1 bowls · 980 yen" · after whenStable(): "4 bowls · 3920 yen"',
  ]);
});

test('pipe-directive-test: pipes with new, directives through a host', async ({ page }) => {
  await open(page, 'pipe-directive-test');
  await expect(box(page, 'painted')).toHaveText('¥1,234');
  await box(page, 'color').selectOption('tomato');
  await expect(box(page, 'painted')).toHaveCSS('background-color', 'rgb(255, 99, 71)');

  expect(await runCases(cases(page))).toEqual([
    '→ ¥1,234 · ¥980 · —',
    '→ "¥1,234" · "—" · "Tea"',
    '→ By.directive(Highlight): 2 of 3 paragraphs · gold, yellow',
    "→ after color.set('tomato'): tomato · directive instance: tomato",
  ]);
});

test('guard-router-test: RouterTestingHarness and the guard as a function', async ({ page }) => {
  await open(page, 'guard-router-test');
  await demo(page).getByRole('button', { name: 'Signed in as Sanji', exact: true }).click();
  await demo(page).getByRole('button', { name: "navigateByUrl('/kitchen')", exact: true }).click();
  await expect(box(page, 'result')).toHaveText(
    'router.url: /kitchen · screen: "Kitchen / Welcome, Sanji"',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ asked for /kitchen · router.url: /login · screen: "Login"',
    '→ component: KitchenPage · "Kitchen / Welcome, Sanji"',
    '→ guest: UrlTree /login · signed in: true',
    `→ NG0203: The \`_Session\` token ${NG0203}`,
  ]);
});

test('fake-timers: the clock moves on command', async ({ page }) => {
  await open(page, 'fake-timers');
  await box(page, 'search').pressSequentially('Ram', { delay: 20 });
  await expect(box(page, 'counts')).toHaveText('Keystrokes: 3 · searches: 1 · last: "Ram"');

  expect(await runCases(cases(page))).toEqual([
    '→ timers pending: 1 · calls after 299 ms: 0 · after 300 ms: [["Ram"]]',
    '→ a 60-second timer fired: true · real time spent: under 50 ms',
    '→ new Date(): 2030-04-01T09:00:00.000Z',
    '→ after useRealTimers(): new Date() is the real time again: true',
    '→ Vitest failed to access its internal state.',
    '→ zone-testing.js is needed for the fakeAsync() test helper but could not be found.',
  ]);
});

test('harnesses: the CDK loader finds, filters and clicks', async ({ page }) => {
  await open(page, 'harnesses');
  await demo(page)
    .locator('app-order-card')
    .filter({ hasText: 'Gyoza' })
    .getByRole('button')
    .click();
  await expect(demo(page).locator('.last')).toHaveText('Last order: Gyoza');

  expect(await runCases(cases(page))).toEqual([
    '→ cards: 2 · names: Ramen, Gyoza',
    '→ with({ name: \'Gyoza\' }) → "1 × 450 = 450 yen"',
    '→ after order(), no whenStable() call: "Last order: Ramen"',
    '→ Failed to find element matching one of the following queries: (_OrderCardHarness with host element matching selector: "app-order-card" satisfying the constraints: name = "Sushi")',
    '→ getHarnessOrNull(Sushi): null · hasHarness(name /^R/): true',
  ]);
});

test('e2e-playwright: this site reads its own setup and races both kinds of test', async ({
  page,
}) => {
  await open(page, 'e2e-playwright');
  await demo(page).getByRole('button', { name: 'Run both' }).click();
  await expect(box(page, 'race')).toHaveText(
    /^component test: (under 50 ms|about \d+ ms) \("Last order: Ramen"\) · full page in a browser: about \d+ ms$/,
    { timeout: 30000 },
  );

  expect(await runCases(cases(page))).toEqual([
    '→ projects: chromium, timing · webServer: npm run serve:ssr on http://localhost:4000',
    expect.stringMatching(/^→ \d+ patterns · includes this topic: true · workers: 1$/),
    '→ tests: 10 · uses getByRole: true · auto-waiting assertions: true',
    '→ @playwright/test 1.63.0 · e2e: playwright test',
  ]);
});
