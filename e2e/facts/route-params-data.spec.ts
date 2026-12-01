import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 29: what params, query params, data and state did, measured again in production.

const demo = (page: Page) => page.locator('.stage');
const section = (page: Page, index: number) => demo(page).locator('section').nth(index);
const address = (page: Page) => demo(page).locator('app-mini-browser .url');
const view = (page: Page) => demo(page).locator('app-mini-browser .view');
const link = (scope: Locator, name: string) => scope.getByRole('link', { name, exact: true });
const BASE = '/route-params-data';

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`${BASE}/${slug}`);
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

test('path-params: every id is a string, any segment matches', async ({ page }) => {
  await open(page, 'path-params');
  const card = view(page).locator('app-user-card');
  const users: [string, string][] = [
    ['users/1', 'Itachi Uchiha, Pune'],
    ['users/2', 'Sakura Haruno, Mumbai'],
  ];
  for (const [name, shown] of users) {
    await link(demo(page), name).click();
    await expect(card.locator('.id-value')).toHaveText(`"${name.split('/')[1]}"`);
    await expect(card.locator('.id-type')).toHaveText('string');
    await expect(card.locator('.page-name')).toHaveText(shown);
  }
  await link(demo(page), 'users/abc').click();
  await expect(card.locator('.id-value')).toHaveText('"abc"');
  await expect(card.locator('.user-error')).toHaveText('No user abc: 404');
  await link(demo(page), 'users/3').click();
  await link(card, 'Their post 1').click();
  await expect(address(page)).toHaveText(`${BASE}/path-params/users/3/posts/1`);
  await expect(view(page).locator('.post-value')).toHaveText('"1"');

  const results = await runCases(section(page, 1));
  expect(results.slice(0, 3)).toEqual([
    "→ params { id: '2', postId: '7' }",
    "→ params { id: 'a b' }",
    "→ params { id: '2', tab: 'posts' }",
  ]);
  expect(results[3]).toMatch(/^✗ throws .*NG04002: 'users'$/);
});

test('query-params: merge keeps the others, replace drops them', async ({ page }) => {
  await open(page, 'query-params');
  const category = view(page).locator('.category-value');
  const pageNumber = view(page).locator('.page-value');
  const steps: [string, string, string, string][] = [
    ['category=audio', '?category=audio', '"audio"', '1'],
    ['page 2 (merge)', '?category=audio&page=2', '"audio"', '2'],
    ['category=laptops', '?category=laptops', '"laptops"', '1'],
    ['page 2 (replace)', '?page=2', 'undefined', '2'],
    ['category=audio', '?category=audio', '"audio"', '1'],
    ['page 2 (merge)', '?category=audio&page=2', '"audio"', '2'],
    ['remove category', '?page=2', 'undefined', '2'],
    ['#reviews (preserve)', '?page=2#reviews', 'undefined', '2'],
  ];
  for (const [name, query, categoryValue, pageValue] of steps) {
    await link(demo(page), name).click();
    await expect(address(page), name).toHaveText(`${BASE}/query-params${query}`);
    await expect(category, name).toHaveText(categoryValue);
    await expect(pageNumber, name).toHaveText(pageValue);
  }

  expect(await runCases(section(page, 1))).toEqual([
    '→ "new" · ["new","sale"]',
    '→ "2" · "" · null',
    '→ URL /shop?page=2&tags=a&tags=b',
    '→ URL /shop?q=a%20b&city=Pune, page shown: Shop page',
  ]);
});

test('snapshot-vs-observable: a reused component keeps a stale copy', async ({ page }) => {
  await open(page, 'snapshot-vs-observable');
  const profile = view(page).locator('app-user-profile');
  for (const id of ['1', '2', '3']) {
    await link(demo(page), `users/${id}`).click();
    await expect(profile.locator('.from-input')).toHaveText(id);
    await expect(profile.locator('.from-observable')).toHaveText(id);
    await expect(profile.locator('.from-snapshot')).toHaveText('1');
    await expect(profile.locator('.page-instance')).toHaveText('UserProfile instance #1');
  }
  await profile.locator('.read-now').click();
  await expect(profile.locator('.from-click')).toContainText('3');

  await link(demo(page), 'leave').click();
  await link(demo(page), 'users/2').click();
  await expect(profile.locator('.page-instance')).toHaveText('UserProfile instance #2');
  await expect(profile.locator('.from-snapshot')).toHaveText('2');
});

test('input-binding: path, query and data, and lost defaults', async ({ page }) => {
  await open(page, 'input-binding');
  const inputs = (name: string) => view(page).locator(`.input-${name}`);
  const expected: [string, string, string][] = [
    ['products/2', '2', 'undefined'],
    ['products/2?tab=reviews', '2', '"reviews"'],
    ['products/abc', 'NaN', 'undefined'],
  ];
  for (const [name, id, tab] of expected) {
    await link(demo(page), name).click();
    await expect(inputs('id'), name).toHaveText(id);
    await expect(inputs('tab'), name).toHaveText(tab);
    await expect(inputs('heading'), name).toHaveText('"Product details"');
    await expect(inputs('color'), name).toHaveText('undefined');
  }

  expect(await runCases(section(page, 1))).toEqual([
    '→ id="none" tab="none"',
    '→ id="7" tab="specs"',
    '→ id="7" tab="from data"',
    '→ id="7" tab=undefined',
    '→ id="7" tab="none"',
  ]);
});

test('route-data-state: data always, state only with the navigation', async ({ page, context }) => {
  await open(page, 'route-data-state');
  const order = view(page).locator('app-order-page');
  await demo(page).locator('.place-order').click();
  await expect(address(page)).toHaveText(`${BASE}/route-data-state/orders/7`);
  await expect(view(page).locator('.crumbs')).toHaveText('Orders › Order');
  await expect(order.locator('.data-value')).toHaveText('"Order"');
  await expect(order.locator('.state-value')).toHaveText('from checkout, ₹499');
  await expect(order.locator('.history-value')).toHaveText('checkout');

  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(order.locator('.state-value')).toHaveText('none');
  await expect(order.locator('.history-value')).toHaveText('checkout');

  await link(demo(page), 'Shop').click();
  await link(demo(page), 'orders/7 (a link)').click();
  await expect(order.locator('.state-value')).toHaveText('none');
  await expect(order.locator('.history-value')).toHaveText('none');

  await page.goBack();
  await page.goBack();
  await expect(order.locator('.state-value')).toHaveText('from checkout, ₹499');

  const fresh = await context.newPage();
  await fresh.goto(`${BASE}/route-data-state/orders/7`);
  await fresh.waitForLoadState('networkidle');
  await expect(fresh.locator('.stage app-order-page .data-value')).toHaveText('"Order"');
  await expect(fresh.locator('.stage app-order-page .state-value')).toHaveText('none');
  await expect(fresh.locator('.stage app-order-page .history-value')).toHaveText('none');
});

test('relative-navigation: .. goes up a URL segment', async ({ page }) => {
  await open(page, 'relative-navigation');
  const expected: [string, string][] = [
    ['users/2/profile', 'tab-params'],
    ['users/2/posts/profile', 'No such page'],
    ['users/2/profile', 'tab-params'],
    ['users/3/posts', 'call'],
    ['users', 'No such page'],
  ];
  const calls = view(page).locator('.call');
  for (let i = 0; i < expected.length; i++) {
    await link(demo(page), 'users/2/posts').click();
    await expect(address(page)).toHaveText(`${BASE}/relative-navigation/users/2/posts`);
    await calls.nth(i).click();
    const [url, shows] = expected[i];
    await expect(address(page), `call ${i}`).toHaveText(`${BASE}/relative-navigation/${url}`);
    if (shows === 'No such page') {
      await expect(view(page).locator('.page-name')).toHaveText('No such page');
    } else {
      await expect(view(page).locator(`.${shows}`).first()).toBeVisible();
    }
  }
  await link(demo(page), 'users/2 (declared here, relative to this lesson)').click();
  await expect(address(page)).toHaveText(`${BASE}/relative-navigation/users/2`);
});

test("params-inheritance: the child sees the parent's :id", async ({ page }) => {
  await open(page, 'params-inheritance');
  for (const id of ['2', '5']) {
    await link(demo(page), `users/${id}/profile`).click();
    await expect(view(page).locator('.tab-id')).toHaveText(`"${id}"`);
    await expect(view(page).locator('.tab-params')).toHaveText(`{ id: '${id}' }`);
    await expect(view(page).locator('.parent-params')).toHaveText(`{ id: '${id}' }`);
  }
  await expect(demo(page).locator('.lesson-data')).toHaveText('topic, lesson');

  expect(await runCases(section(page, 1))).toEqual([
    "→ params { id: '2' } · data { section: 'users' }",
    '→ params {} · data {}',
    "→ params { id: '2' } · data { section: 'users' }",
  ]);
});

test('url-state: typing replaces history, filters add to it, reload keeps it', async ({ page }) => {
  await open(page, 'url-state');
  const results = view(page).locator('.results li');
  const pageInfo = view(page).locator('.page-info');
  const added = demo(page).locator('.history-added');
  const search = view(page).getByLabel('Search', { exact: true });
  const category = view(page).getByLabel('Category', { exact: true });

  await search.pressSequentially('phone', { delay: 50 });
  await expect(address(page)).toHaveText(`${BASE}/url-state?q=phone`);
  await expect(pageInfo).toHaveText('page 1 of 2 · 3 products');
  await expect(demo(page).locator('.navigations')).toHaveText('5');
  await expect(added).toHaveText('0');

  await search.fill('');
  await expect(address(page)).toHaveText(`${BASE}/url-state`);
  await category.selectOption('laptops');
  await expect(address(page)).toHaveText(`${BASE}/url-state?category=laptops`);
  await expect(added).toHaveText('1');
  await view(page).getByRole('button', { name: 'Next' }).click();
  await expect(address(page)).toHaveText(`${BASE}/url-state?category=laptops&page=2`);
  await expect(results).toHaveText(['USB-C Dock · laptops']);
  await expect(added).toHaveText('2');

  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(results).toHaveText(['USB-C Dock · laptops']);
  await expect(category).toHaveValue('laptops');

  await page.goBack();
  await expect(address(page)).toHaveText(`${BASE}/url-state?category=laptops`);
  await expect(pageInfo).toHaveText('page 1 of 2 · 3 products');
  await page.goBack();
  await expect(address(page)).toHaveText(`${BASE}/url-state`);
  await expect(pageInfo).toHaveText('page 1 of 5 · 10 products');
});
