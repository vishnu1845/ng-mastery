import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 28: what the router did in each lesson's small app, measured again in production.

const demo = (page: Page) => page.locator('.stage');
const section = (page: Page, index: number) => demo(page).locator('section').nth(index);
const address = (page: Page) => demo(page).locator('app-mini-browser .url');
const view = (page: Page) => demo(page).locator('app-mini-browser .view');
const link = (scope: Locator, name: string) => scope.getByRole('link', { name, exact: true });

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`/routing-basics/${slug}`);
  await page.waitForLoadState('networkidle');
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

test('outlet-and-links: routerLink keeps the page, a plain href reloads it', async ({ page }) => {
  await open(page, 'outlet-and-links');
  const started = demo(page).locator('.started');
  await expect(started).not.toHaveText('…');
  const loadedAt = await started.innerText();

  for (const name of ['Products', 'About', 'Home']) await link(demo(page), name).click();
  await expect(address(page)).toHaveText('/routing-basics/outlet-and-links');
  await expect(demo(page).locator('.navigations')).toHaveText('3');
  await expect(demo(page).locator('.created')).toHaveText('Home 2, Products 1, About 1');
  await expect(demo(page).locator('.destroyed')).toHaveText('Home 1, Products 1, About 1');
  await expect(started).toHaveText(loadedAt);

  await link(demo(page), 'About (plain href)').click();
  await page.waitForLoadState('networkidle');
  await expect(started).not.toHaveText(loadedAt);
  await expect(demo(page).locator('.navigations')).toHaveText('0');
  await expect(demo(page).locator('.created')).toHaveText('About 1');

  const results = await runCases(section(page, 1));
  expect(results[0]).toBe('→ <app-home> next to <router-outlet>, 0 elements inside it');
  expect(results[1]).toMatch(/^✗ throws .*NG04002: 'shop'$/);
});

test('active-links: prefix vs exact, aria-current and isActive()', async ({ page }) => {
  await open(page, 'active-links');
  const active = () =>
    demo(page)
      .locator('.links a.active')
      .evaluateAll((links) => links.map((a) => (a as HTMLElement).dataset['link']));
  const current = (name: string) => demo(page).locator(`[data-link="${name}"]`);

  expect(await active()).toEqual(['home', 'home-exact']);
  await link(demo(page), 'Products').click();
  await expect(address(page)).toHaveText('/routing-basics/active-links/products');
  expect(await active()).toEqual(['home', 'products']);
  await expect(current('products')).toHaveAttribute('aria-current', 'page');
  await expect(demo(page).locator('.is-active')).toHaveText('true');
  await expect(demo(page).locator('.is-active-exact')).toHaveText('true');

  await link(demo(page), 'Product 2').click();
  await expect(address(page)).toHaveText('/routing-basics/active-links/products/2');
  expect(await active()).toEqual(['home', 'products', 'product-2']);
  await expect(demo(page).locator('.is-active')).toHaveText('true');
  await expect(demo(page).locator('.is-active-exact')).toHaveText('false');
  await expect(current('home')).not.toHaveAttribute('aria-current');
});

test('navigate: relativeTo, query params, replaceUrl, skipLocationChange', async ({ page }) => {
  await open(page, 'navigate');
  const expected: [string, string, string][] = [
    ['products/2', 'products/2', '+1'],
    ['products?sort=price', 'products?sort=price', '+1'],
    ['about', 'about', '+1'],
    ['', '', '+0'],
    ['', 'about', '+0'],
  ];
  const calls = demo(page).locator('.call');
  for (let i = 0; i < expected.length; i++) {
    const [shown, routerUrl, added] = expected[i];
    await calls.nth(i).click();
    const base = '/routing-basics/navigate';
    await expect(address(page)).toHaveText(shown ? `${base}/${shown}` : base);
    await expect(demo(page).locator('.last')).toHaveText(
      `returned true · router.url ${routerUrl ? `${base}/${routerUrl}` : base} · history entries ${added}`,
    );
  }
  await expect(view(page)).toContainText('About');

  expect(await runCases(section(page, 1))).toEqual([
    '→ returned true, now on /home',
    '→ returned true, now on /shop/home',
    '→ returned true, now on /home',
    '→ returned false, now on /shop',
  ]);
});

test('redirects-404: redirects change the URL, the 404 page keeps it', async ({ page }) => {
  await open(page, 'redirects-404');
  const base = '/routing-basics/redirects-404';
  await expect(address(page)).toHaveText(`${base}/home`);
  const expected: [string, string, string][] = [
    ['old-shop', `${base}/shop`, 'Shop'],
    ['sale/42', `${base}/shop?item=42`, 'Shop'],
    ['no-such-page', `${base}/no-such-page`, 'Page not found'],
    ['(empty)', `${base}/home`, 'Home'],
  ];
  for (const [name, url, shown] of expected) {
    await link(demo(page), name).click();
    await expect(address(page), name).toHaveText(url);
    await expect(view(page).locator('.page-name'), name).toHaveText(shown);
  }

  // production: the dev-only checks (NG04014, NG04016) are skipped
  const results = await runCases(section(page, 1));
  expect(results.slice(0, 3)).toEqual([
    '→ URL /home, shows "Home page"',
    '→ URL /home, shows "Page not found"',
    '→ URL /a, shows "Page not found"',
  ]);
  expect(results[3]).toMatch(/^✗ throws .*NG04002: 'sale'$/);
});

test('child-routes: the parent stays, the child is reused for a new id', async ({ page }) => {
  await open(page, 'child-routes');
  await link(demo(page), 'Products').click();
  for (const id of [1, 2, 3]) {
    await link(demo(page), `Product ${id}`).click();
    await expect(address(page)).toHaveText(`/routing-basics/child-routes/products/${id}`);
    await expect(view(page).locator('app-demo-page .page-name')).toHaveText(`Product ${id}`);
  }
  await expect(demo(page).locator('.created')).toHaveText(
    'Home 1, Products 1, Pick a product 1, Product 1',
  );
  await link(demo(page), 'Back to home').click();
  await expect(address(page)).toHaveText('/routing-basics/child-routes');
  await expect(demo(page).locator('.destroyed')).toHaveText(
    'Home 1, Pick a product 1, Product 1, Products 1',
  );

  expect(await runCases(section(page, 1))).toEqual([
    '→ returned true, the screen shows "Shop page"',
    '→ returned true, the screen shows "Home page"',
  ]);
});

test('named-outlets: the panel lives in brackets in the URL', async ({ page }) => {
  await open(page, 'named-outlets');
  const base = '/routing-basics/named-outlets';
  const panel = demo(page).locator('.panel-outlet');
  const main = demo(page).locator('.main-outlet');
  const steps: [string, string, string, string][] = [
    ['Open help', `${base}/(panel:help)`, 'Inbox', 'Help'],
    ['Sent', `${base}/(sent//panel:help)`, 'Sent', 'Help'],
    ['Open chat', `${base}/(sent//panel:chat)`, 'Sent', 'Chat'],
    ['Inbox', base, 'Inbox', ''],
  ];
  for (const [name, url, mainPage, panelPage] of steps) {
    await link(demo(page), name).click();
    await expect(address(page), name).toHaveText(url);
    await expect(main.locator('.page-name'), name).toHaveText(mainPage);
    if (panelPage) await expect(panel.locator('.page-name'), name).toHaveText(panelPage);
    else await expect(panel.locator('.page-name'), name).toHaveCount(0);
  }
  await link(demo(page), 'Open help').click();
  await link(demo(page), 'Close panel').click();
  await expect(address(page)).toHaveText(base);
  await expect(panel.locator('.page-name')).toHaveCount(0);
});

test('route-title: titles, the parent fallback, a resolver', async ({ page }) => {
  await open(page, 'route-title');
  await expect(page).toHaveTitle('Inbox | NgMastery');
  const titles: [string, string][] = [
    ['Sent', 'Sent mail | NgMastery'],
    ['Drafts', 'Route title | Routing Basics | NgMastery'],
    ['Message 7', 'Message #7 | NgMastery'],
  ];
  for (const [name, title] of titles) {
    await link(demo(page), name).click();
    await expect(page).toHaveTitle(title);
    await expect(demo(page).locator('.tab-title')).toHaveText(title);
  }

  const results = await runCases(section(page, 1));
  expect(results[0]).toBe('→ title "Shop"');
  expect(results[1]).toMatch(/^→ title "Shop", the navigation took about [34]00 ms$/);
});

test('router-events: end, cancel, redirect, lazy, skipped, error', async ({ page }) => {
  await open(page, 'router-events');
  const log = demo(page).locator('.event-log li');
  const names = async () => (await log.allInnerTexts()).map((line) => line.split(' +')[0]);

  await link(demo(page), 'fast').click();
  await expect(log.last()).toContainText('Scroll');
  expect(await names()).toEqual([
    'NavigationStart',
    'RoutesRecognized',
    'GuardsCheckStart',
    'ChildActivationStart',
    'ActivationStart',
    'GuardsCheckEnd',
    'ResolveStart',
    'ResolveEnd',
    'ActivationEnd ×4',
    'ChildActivationEnd ×4',
    'NavigationEnd',
    'Scroll',
  ]);

  // the log still ends with the last navigation's "Scroll" right after the click: wait for the new one
  await link(demo(page), 'lazy').click();
  await expect
    .poll(async () => (await names()).slice(0, 3))
    .toEqual(['NavigationStart', 'RouteConfigLoadStart', 'RouteConfigLoadEnd']);
  await expect(log.last()).toContainText('Scroll');
  await link(demo(page), 'lazy').click();
  await expect(log.first()).toContainText('NavigationSkipped');

  await link(demo(page), 'slow').click();
  await expect(demo(page).locator('.loading-bar')).toHaveClass(/\bon\b/);
  await expect(log.last()).toContainText('Scroll', { timeout: 3000 });
  await expect(demo(page).locator('.loading-bar')).not.toHaveClass(/\bon\b/);
  const resolved = (await log.allInnerTexts()).find((line) => line.startsWith('ResolveEnd'))!;
  expect(Number(resolved.match(/\+(\d+) ms/)![1])).toBeGreaterThanOrEqual(600);

  await link(demo(page), 'blocked').click();
  await expect(log.last()).toContainText('NavigationCancel');
  await expect(address(page)).toHaveText('/routing-basics/router-events/slow');

  await link(demo(page), 'moved').click();
  await expect(log.last()).toContainText('Scroll');
  expect(await names()).toEqual(
    expect.arrayContaining(['NavigationStart ×2', 'NavigationCancel', 'NavigationEnd']),
  );
  await expect(address(page)).toHaveText('/routing-basics/router-events/fast');

  expect(await runCases(section(page, 1))).toEqual([
    '→ throws "API down" · events: NavigationStart, NavigationError',
  ]);
});

test('location-strategies: path, hash and base href; what the server sees', async ({ page }) => {
  await open(page, 'location-strategies');
  expect(await runCases(section(page, 0))).toEqual([
    '→ href="/products/2" · the address bar shows /products/2',
    '→ href="#/products/2" · the address bar shows /#/products/2',
    '→ href="/shop/products/2" · the address bar shows /shop/products/2',
  ]);
  expect(await runCases(section(page, 1))).toEqual([
    '→ "/"',
    '→ 200, the app’s HTML: the server must know this URL',
    '→ 200, the server was asked for /demo-data/users.json',
  ]);
});

test('scroll-fragments: anchors below the top bar, top for new pages, Back restores', async ({
  page,
}) => {
  await open(page, 'scroll-fragments');
  const scrollY = () => page.evaluate(() => Math.round(window.scrollY));
  const sectionTop = (id: string) =>
    page.evaluate((id) => Math.round(document.getElementById(id)!.getBoundingClientRect().top), id);
  const topbar = await page.evaluate(() =>
    Math.round(document.querySelector('app-topbar')!.getBoundingClientRect().height),
  );
  const lastScroll = demo(page).locator('.last-scroll');

  await demo(page).locator('a[data-section="faq"]').click();
  await expect(lastScroll).toContainText('anchor "#faq"');
  await expect(page).toHaveURL(/#faq$/);
  expect(await sectionTop('faq')).toBe(topbar + 16);

  // leave from a known position, without Playwright scrolling the link into view first
  await page.evaluate(() => window.scrollTo(0, 300));
  await demo(page)
    .locator('a.next-link')
    .evaluate((a) => (a as HTMLElement).click());
  await expect(lastScroll).toContainText('top of the page');
  expect(await scrollY()).toBe(0);
  await expect(demo(page).locator('.next-page')).toContainText('Next page');

  await page.goBack();
  await expect(lastScroll).toContainText('restore y 300');
  expect(await scrollY()).toBe(300);
});
