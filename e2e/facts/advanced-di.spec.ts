import { expect, Page, test } from '@playwright/test';

// TOPIC 16: the values the notes quote, measured again in the real (production) build.

const demo = (page: Page) => page.locator('.stage');

test('injector-tree: the nearest provider wins', async ({ page }) => {
  await page.goto('/advanced-di/injector-tree');
  const widgets = demo(page).locator('app-theme-widget strong');
  await expect(widgets).toHaveText(['root default', 'panel', 'card']);

  await demo(page).getByLabel('the card provides THEME').uncheck();
  await expect(widgets).toHaveText(['root default', 'panel', 'panel']);
});

test('provider-types: useExisting shares, useClass creates', async ({ page }) => {
  await page.goto('/advanced-di/provider-types');
  const results = demo(page).locator('tbody td.mono');
  await expect(results.nth(0)).toHaveText('Logger #1');
  await expect(results.nth(1)).toContainText('Logger #1 the same instance');
  await expect(results.nth(2)).toContainText('Logger #2 a new instance');
  await expect(results.nth(4)).toHaveText('ApiClient for /api/v2');
  await expect(results.nth(5)).toHaveText("format('hello') = HELLO");

  await demo(page).getByRole('button', { name: 'Log via AuditLogger' }).click();
  await expect(demo(page).locator('.instance').first()).toContainText('via AuditLogger');
});

test('injection-token: defaults, overrides and a missing provider', async ({ page }) => {
  await page.goto('/advanced-di/injection-token');
  const zones = demo(page).locator('.zone');
  await expect(zones.nth(0)).toContainText('https://api.ngmastery.dev');
  await expect(zones.nth(0)).toContainText('null (not provided)');
  await expect(zones.nth(1)).toContainText('http://localhost:3000');
  await expect(zones.nth(1)).toContainText('newCheckout: true');

  await demo(page)
    .getByRole('button', { name: /without optional/ })
    .click();
  await expect(demo(page).locator('.thrown')).toContainText('Threw NG0201');
});

test('multi-providers: arrays, last wins, and a child list', async ({ page }) => {
  await page.goto('/advanced-di/multi-providers');
  const stage = demo(page);
  await expect(stage.locator('app-track-button .mono')).toHaveText([
    'sees ConsoleTracker, CounterTracker',
    'sees CheckoutTracker',
  ]);
  await expect(stage.locator('tbody td.mono')).toHaveText([
    '["b"]',
    '["a","b"]',
    '["b"]',
    `throws TypeError: "Cannot read properties of undefined (reading 'push')"`,
  ]);
});

test('provide-functions: one function, two configs', async ({ page }) => {
  await page.goto('/advanced-di/provide-functions');
  await expect(demo(page).locator('app-toast-screen .label')).toHaveText([
    'App: bottom, 2000 ms',
    'Admin: top, 4000 ms',
  ]);
});

test('resolution-modifiers: self, skipSelf and host', async ({ page }) => {
  await page.goto('/advanced-di/resolution-modifiers');
  const stage = demo(page);
  const results = stage.locator('.line strong');

  await expect(results).toHaveText(["'child'", "'child'", "'page'", "'child'", 'null', 'null']);

  await stage.getByRole('radio', { name: 'viewProviders', exact: true }).click();
  await expect(results).toHaveText([
    "'child view'",
    "'child view'",
    "'page'",
    "'child view'",
    'null',
    "'child view'",
  ]);

  await stage.getByRole('radio', { name: 'nowhere', exact: true }).click();
  await expect(results).toHaveText(["'page'", 'null', "'page'", "'page'", 'null', 'null']);
});

test('view-providers: projected content does not see them', async ({ page }) => {
  await page.goto('/advanced-di/view-providers');
  const readers = demo(page).locator('app-tone-reader strong');
  await expect(readers).toHaveText(['card', 'card']);

  await demo(page).getByRole('radio', { name: 'viewProviders', exact: true }).click();
  await expect(readers).toHaveText(['card', 'page']);
});

test('injection-context: what works from a click handler', async ({ page }) => {
  await page.goto('/advanced-di/injection-context');
  const stage = demo(page);
  await expect(stage.locator('.field')).toContainText("'09:41'");

  const runs = stage.locator('.run');
  for (let i = 0; i < 6; i++) await runs.nth(i).click();
  const results = stage.locator('.result');
  await expect(results).toHaveText([
    /✗ threw NG0203/,
    /✓ 09:41/,
    /✓ 09:41/,
    /✗ threw NG0203/,
    /✗ threw NG0203/,
    /✓ effect created/,
  ]);
});
