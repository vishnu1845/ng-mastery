import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 42: Environments, build configs & deployment, measured on the production server.

const BASE = '/deployment';
const demo = (page: Page) => page.locator('.stage');
const cases = (page: Page) => demo(page).locator('app-case-list');
const box = (page: Page, id: string) => demo(page).getByTestId(id);

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`${BASE}/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** Clicks every case, in order, and returns each result's text. */
async function runCases(scope: Locator, timeout = 20000): Promise<string[]> {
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

test('build-configs: production is the default and only its environment file ships', async ({
  page,
}) => {
  await open(page, 'build-configs');
  await expect(box(page, 'environment')).toContainText('production');
  await expect(box(page, 'debug-panel')).toHaveCount(0);
  await demo(page).getByRole('button', { name: 'development', exact: true }).click();
  await expect(box(page, 'options')).toContainText('fileReplacements');

  expect(await runCases(cases(page))).toEqual([
    '→ ng build: production · ng serve: development',
    '→ production build: name "production" · apiUrl https://api.ramen-shop.example · showDebugPanel false',
    '→ production build: environment.ts: true · environment.development.ts: false',
    '→ optimization: false · sourceMap: true · extractLicenses: false · fileReplacements: 1 file swapped',
    '→ outputHashing: "all" · budgets: 2 budgets',
    '→ production build: false',
  ]);
});

test('runtime-config: the initializer holds the first render; a missing file stops the app', async ({
  page,
}) => {
  await open(page, 'runtime-config');
  await demo(page).getByRole('button', { name: 'Load /deployment/app-config.json' }).click();
  await expect(box(page, 'config')).toContainText('https://api.ramen-shop.example');

  expect(await runCases(cases(page))).toEqual([
    '→ production build: 200 · apiUrl https://api.ramen-shop.example · Cache-Control: public, max-age=31536000',
    '→ false: the build does not know these values',
    '→ the app started after at least 300 ms · first screen: "API: https://api.ramen-shop.example"',
    '→ production build: the app never started: Config /deployment/no-such-config.json failed: 404 Not Found',
  ]);
});

test('base-href: the router adds the base, hash routing hides the route from the server', async ({
  page,
}) => {
  await open(page, 'base-href');
  await expect(box(page, 'resolved')).toContainText('/shop/products/media/logo.svg');
  await box(page, 'base').fill('/ramen/');
  await expect(box(page, 'resolved')).toContainText('/ramen/media/logo.svg');

  expect(await runCases(cases(page))).toEqual([
    '→ <base href="/"> · baseURI path: /',
    '→ "/" · APP_BASE_HREF: not provided',
    '→ /shop/cart · /shop/products/42 · /shop/cart',
    '→ /shop/cart',
    '→ links: #/cart · #/products/42 · address: /#/cart · the server sees only "/"',
    '→ with <base href="/shop/">: /shop/media/logo.svg · without a base: /shop/products/media/logo.svg',
  ]);
});

test('hosting-spa-fallback: prerendered deep links, real 404s for routes and files', async ({
  page,
}) => {
  await open(page, 'hosting-spa-fallback');
  await demo(page).getByRole('button', { name: 'Everything → index.html' }).click();
  await expect(box(page, 'answers')).toContainText("Unexpected token '<'");

  expect(await runCases(cases(page))).toEqual([
    '→ production build: 200 text/html · page content in the HTML: true',
    '→ production build: 200 · title "Hosting and the SPA fallback"',
    '→ production build: 200 · page content in the HTML: false',
    '→ production build: 404 text/html · title "Page not found"',
    '→ production build: 404 text/html',
  ]);
});

test('ci-cd: the real workflow, and a failing step stops the deploy', async ({ page }) => {
  await open(page, 'ci-cd');
  await expect(box(page, 'pipeline')).toContainText('npm run e2e');
  await box(page, 'failing').selectOption({ label: 'npm run lint' });
  await expect(box(page, 'verdict')).toHaveText('Red: this commit is not deployed.');
  await expect(box(page, 'pipeline')).toContainText('skipped: npm run build');

  expect(await runCases(cases(page))).toEqual([
    '→ on push to: main · on every pull request: true · runs on: ubuntu-latest',
    '→ npm ci → npm run lint → npm run format:check → npm run test:ci → npm run check:errors → npm run build → npx playwright install --with-deps chromium → npm run e2e',
    '→ actions/checkout@v4 · actions/setup-node@v4 · actions/upload-artifact@v4',
    '→ Node 24.15.0 · read from .nvmrc: CI and every laptop use the same version',
    '→ build: ng build · lint: ng lint · test:ci: ng test --watch=false',
  ]);
});

test('pwa-service-worker: the real ngsw.json generator and SwUpdate without a worker', async ({
  page,
}) => {
  await open(page, 'pwa-service-worker');
  await expect(box(page, 'groups')).toContainText('prefetch');
  await expect(box(page, 'hashes')).toContainText(/^\d+ files in the hash table$/);

  expect(await runCases(cases(page))).toEqual([
    '→ supported: true · controller: none · registrations: 0',
    '→ production build: 404 text/html',
    '→ app (prefetch): some files · assets (lazy): some files · every file has a SHA-1 hash: true',
    '→ strategy: freshness · maxAge: 108000000 ms · timeoutMs: 5000 · maxSize: 100 · pattern: \\/api\\/.*',
    '→ /products/42: true · /main.js: false · /api/orders: true · /__debug: false',
    '→ isEnabled: false · checkForUpdate() rejects: Service workers are disabled or not supported by this browser',
    '→ isEnabled: true: it means "supported and turned on", not "a worker is running"',
  ]);
});
