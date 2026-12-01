import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 30: what lazy routes downloaded, and when, measured again in production.

const demo = (page: Page) => page.locator('.stage');
const section = (page: Page, index: number) => demo(page).locator('section').nth(index);
const view = (page: Page) => demo(page).locator('app-mini-browser .view');
const later = (page: Page) => demo(page).locator('app-chunk-meter .later-count');
const link = (scope: Locator, name: string) => scope.getByRole('link', { name, exact: true });

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`/lazy-loading/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** Clicks a link in the demo and checks how many JS files have been downloaded since the page loaded. */
async function clickAndCount(
  page: Page,
  name: string,
  files: number,
  shows: string,
): Promise<void> {
  await link(demo(page), name).click();
  await expect(view(page), name).toContainText(shows);
  await page.waitForLoadState('networkidle');
  await expect(later(page), name).toHaveText(String(files));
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

test('why-lazy: the eager page downloads nothing, the lazy page once', async ({ page }) => {
  await open(page, 'why-lazy');
  await clickAndCount(page, 'Eager page', 0, 'Eager page');
  await clickAndCount(page, 'Lazy page', 1, 'Lazy page');
  await clickAndCount(page, 'Home', 1, 'Home');
  await clickAndCount(page, 'Lazy page', 1, 'Lazy page');
});

test('load-component: one chunk per route, a loader that runs once', async ({ page }) => {
  await open(page, 'load-component');
  await clickAndCount(page, 'Reports', 1, 'Reports');
  await clickAndCount(page, 'Settings', 2, 'Settings');
  await clickAndCount(page, 'Reports', 2, 'Reports');

  expect(await runCases(section(page, 1))).toEqual([
    '→ the loader ran 1 time(s)',
    '→ 1st: threw "offline" · 2nd: true, showing "Shop page" · loader calls: 2',
  ]);
});

test('load-children: the whole area in one download', async ({ page }) => {
  await open(page, 'load-children');
  await clickAndCount(page, 'admin', 1, 'Admin');
  await clickAndCount(page, 'users', 1, 'Admin · users');
  await clickAndCount(page, 'audit', 1, 'Admin · audit log');
  await expect(demo(page).locator('.config-loads')).toHaveText(
    "RouteConfigLoadStart (path: 'admin'), RouteConfigLoadEnd (path: 'admin')",
  );
});

test('route-providers: one store for the cart pages, kept after leaving', async ({ page }) => {
  await open(page, 'route-providers');
  const store = view(page).locator('.store');
  await link(demo(page), 'cart').click();
  await view(page).locator('.add-item').click();
  await view(page).locator('.add-item').click();
  await expect(store).toHaveText('CartStore #1 · 2 items');
  await link(view(page), 'Go to checkout').click();
  await expect(store).toHaveText('CartStore #1 · 2 items');
  await link(demo(page), 'Home').click();
  await link(demo(page), 'cart').click();
  await expect(store).toHaveText('CartStore #1 · 2 items');
  await expect(demo(page).locator('.store-created')).toHaveText('1');
  await expect(demo(page).locator('.store-destroyed')).toHaveText('0');

  expect(await runCases(section(page, 1))).toEqual([
    '→ ShopStore created 1, destroyed 0',
    '→ ShopStore created 2, destroyed 2',
  ]);
});

test('preloading: none, all, or the marked routes', async ({ page }) => {
  await open(page, 'preloading');
  expect(await runCases(section(page, 0))).toEqual([
    '→ downloaded before any click: nothing · after opening /reports: reports',
    '→ downloaded before any click: nothing · after opening /reports: reports',
    '→ downloaded before any click: admin, reports, settings · after opening /reports: admin, reports, settings',
    '→ downloaded before any click: admin · after opening /reports: admin, reports',
  ]);
});

test('can-match: one URL per role, nothing downloaded when it does not match', async ({ page }) => {
  await open(page, 'can-match');
  await clickAndCount(page, 'dashboard', 1, 'User dashboard');
  await link(demo(page), 'secret (canActivate)').click();
  await expect(view(page)).toContainText('User dashboard');
  await clickAndCount(page, 'hidden (canMatch)', 1, 'No such page');
  await demo(page).getByRole('radio', { name: 'admin', exact: true }).click();
  await clickAndCount(page, 'Home', 1, 'Home');
  await clickAndCount(page, 'dashboard', 2, 'Admin dashboard');

  expect(await runCases(section(page, 1))).toEqual([
    '→ after opening /admin: URL /, loader ran: true',
    '→ after opening /reports: URL /, loader ran: false',
    '→ after opening /admin: URL /, loader ran: false',
    '→ preloaded before any click · after opening /admin: URL /, loader ran: true',
  ]);
});

test('chunks: separate, a static import, and a shared chunk', async ({ page }) => {
  await open(page, 'chunks');
  await clickAndCount(page, 'separate', 1, 'Separate page');
  await clickAndCount(page, 'also-static', 2, 'Also imported statically');
  await clickAndCount(page, 'shared-a', 4, 'Shared page A');
  await clickAndCount(page, 'shared-b', 5, 'Shared page B');

  // the also-static "chunk" is only a re-export stub: under 0.2 kB
  const sizes = await demo(page).locator('app-chunk-meter .later li .muted').allInnerTexts();
  expect(parseFloat(sizes[1])).toBeLessThan(0.2);
});

test('ngmodule-lazy: forChild works, forRoot is only caught in development', async ({ page }) => {
  await open(page, 'ngmodule-lazy');
  expect(await runCases(section(page, 0))).toEqual([
    '→ URL /admin, shows "Admin page (from a module)"',
    '→ URL /admin, shows "Admin page (from a module)"',
    '→ URL /admin, shows "Home page"',
  ]);
});

test('route-reuse: a kept page comes back with its state', async ({ page }) => {
  await open(page, 'route-reuse');
  expect(await runCases(section(page, 0))).toEqual([
    '→ back on the list: "List #2", search box "", lists created: 2',
    '→ back on the list: "List #1", search box "phone", lists created: 1',
  ]);
});
