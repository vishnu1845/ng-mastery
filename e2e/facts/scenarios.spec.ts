import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 52: Scenario & Machine-Test Questions. Sixteen small apps that interviewers ask for, each
// on the mock REST API (a fresh copy of its tables per measured case), measured in the production
// build. Many cases use real timers (debounce, polling, progress, reconnects), so this spec runs
// in the "timing" project.

const BASE = '/scenarios';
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

test('crud-app: add, tick, rename and delete on the mock REST API', async ({ page }) => {
  await open(page, 'crud-app');
  const crud = box(page, 'crud');
  const rows = crud.locator('li[data-id]');
  await expect(rows).toHaveCount(4);
  await expect(crud.locator('.left')).toHaveText('3 left');

  await crud.getByLabel('New todo').fill('Learn signals');
  await crud.getByLabel('New todo').press('Enter');
  await expect(rows).toHaveCount(5);
  await expect(rows.last()).toContainText('Learn signals');
  await expect(crud.locator('.left')).toHaveText('4 left');

  await crud.getByLabel('Done: Learn signals').check();
  await expect(crud.locator('.left')).toHaveText('3 left');

  await rows.last().getByRole('button', { name: 'Edit' }).click();
  await crud.getByLabel('Edit title').fill('Learn signals well');
  await crud.getByLabel('Edit title').press('Enter');
  await expect(rows.last().locator('.title')).toHaveText('Learn signals well');

  await rows.last().getByRole('button', { name: 'Delete' }).click();
  await expect(rows).toHaveCount(4);

  expect(await runCases(cases(page))).toEqual(CRUD_APP);
});

test('search-debounce: one request after a pause, results for the latest text', async ({
  page,
}) => {
  await open(page, 'search-debounce');
  const search = box(page, 'search');
  await search.getByLabel('Search users').pressSequentially('naru', { delay: 40 });
  await expect(search.locator('.results li')).toHaveText([/Naruto/]);
  await expect(search.locator('.sent')).toHaveText('Requests sent: 1');

  expect(await runCases(cases(page))).toEqual(SEARCH_DEBOUNCE);
});

test('pagination-infinite: numbered pages and a list that grows as it scrolls', async ({
  page,
}) => {
  await open(page, 'pagination-infinite');
  const pages = box(page, 'pages');
  await expect(pages.locator('.summary')).toHaveText('Page 1 of 3 · 10 products');
  await pages.getByRole('button', { name: 'Next' }).click();
  await expect(pages.locator('.summary')).toHaveText('Page 2 of 3 · 10 products');
  await pages.getByRole('button', { name: '3', exact: true }).click();
  await expect(pages.locator('.items li')).toHaveCount(2);
  await expect(pages.getByRole('button', { name: 'Next' })).toBeDisabled();

  const infinite = box(page, 'infinite');
  const scroller = infinite.locator('.scroller');
  await expect(infinite.locator('.items li').first()).toBeVisible();
  await expect
    .poll(async () => {
      await scroller.evaluate((element) => element.scrollTo(0, element.scrollHeight));
      return infinite.locator('.marker').innerText();
    })
    .toBe('That was everything (10)');
  await expect(infinite.locator('.requests')).toHaveText('Pages loaded: 3');

  expect(await runCases(cases(page))).toEqual(PAGINATION_INFINITE);
});

test('login-flow: the guard, the login page, returnUrl and log out', async ({ page }) => {
  await open(page, 'login-flow');
  const app = box(page, 'login-app');
  const address = box(page, 'address');
  await app.getByRole('link', { name: 'My account (signed in only)' }).click();
  await expect(address).toHaveText('Address: /login?returnUrl=%2Faccount');

  await app.getByLabel('Username').fill('Naruto');
  await app.getByLabel('Password').fill('wrong');
  await app.getByRole('button', { name: 'Sign in' }).click();
  await expect(app.getByRole('alert')).toContainText('401 Wrong username or password');

  await app.getByLabel('Password').fill('angular');
  await app.getByRole('button', { name: 'Sign in' }).click();
  await expect(address).toHaveText('Address: /account');
  await expect(app.locator('.user')).toHaveText('Naruto');

  await app.getByRole('button', { name: 'Log out' }).click();
  await app.getByRole('link', { name: 'My account (signed in only)' }).click();
  await expect(address).toHaveText('Address: /login?returnUrl=%2Faccount');

  expect(await runCases(cases(page))).toEqual(LOGIN_FLOW);
});

test('role-based-ui: the buttons follow the role', async ({ page }) => {
  await open(page, 'role-based-ui');
  const roles = box(page, 'roles');
  const actions = roles.locator('.actions button');
  await expect(actions).toHaveText(['Read']);
  await roles.getByRole('button', { name: 'admin' }).click();
  await expect(actions).toHaveText(['Read', 'Edit', 'Delete', 'Manage users']);
  await roles.getByRole('button', { name: 'editor' }).click();
  await expect(actions).toHaveText(['Read', 'Edit']);

  expect(await runCases(cases(page))).toEqual(ROLE_BASED_UI);
});

test('dynamic-form: fields from config, a field that appears, and the sent value', async ({
  page,
}) => {
  await open(page, 'dynamic-form');
  const form = box(page, 'dynamic');
  await expect(form.getByLabel('Team size')).toHaveCount(0);
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('app-field-errors')).toContainText([
    'Name is required.',
    'Email is required.',
  ]);

  await form.getByLabel('Name').fill('Naruto Uzumaki');
  await form.getByLabel('Email').fill('naruto@example.dev');
  await form.getByLabel('Plan').selectOption('team');
  await expect(form.getByLabel('Team size')).toBeVisible();
  await form.getByLabel('Team size').fill('5');
  await form.getByLabel('I accept the terms').check();
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('.sent')).toContainText('"teamSize": 5');

  expect(await runCases(cases(page))).toEqual(DYNAMIC_FORM);
});

test('shopping-cart: totals, stock limits, and the cart survives a reload', async ({ page }) => {
  await open(page, 'shopping-cart');
  const shop = box(page, 'shop');
  const product = (name: string) => shop.locator('.products li').filter({ hasText: name });
  await product('Studio Headphones').getByRole('button', { name: 'Add' }).click();
  await product('Studio Headphones').getByRole('button', { name: 'Add' }).click();
  await product('Fitness Band').getByRole('button', { name: 'Add' }).click();
  await expect(shop.locator('.cart h4')).toHaveText('Cart (3)');
  await expect(shop.locator('.cart')).toContainText('₹18,897');
  await product('Bluetooth Speaker').getByRole('button', { name: 'Add' }).click();
  await expect(shop.locator('.message')).toHaveText('Bluetooth Speaker is out of stock');

  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(shop.locator('.cart h4')).toHaveText('Cart (3)');
  await shop.getByRole('button', { name: 'One less Fitness Band' }).click();
  await expect(shop.locator('.cart h4')).toHaveText('Cart (2)');

  expect(await runCases(cases(page))).toEqual(SHOPPING_CART);
});

test('file-upload: checks, a progress bar and the result', async ({ page }) => {
  await open(page, 'file-upload');
  const uploader = box(page, 'uploader');
  const input = uploader.locator('input[type=file]');
  await input.setInputFiles({
    name: 'setup.exe',
    mimeType: 'application/x-msdownload',
    buffer: Buffer.alloc(10),
  });
  await expect(uploader.getByRole('alert')).toHaveText('setup.exe: only PNG, JPEG or PDF files');

  await input.setInputFiles({
    name: 'ramen.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(300 * 1024),
  });
  await expect(uploader.locator('.chosen')).toHaveText('ramen.png · 300 KB');
  await uploader.getByRole('button', { name: 'Upload' }).click();
  await expect(uploader.getByRole('button', { name: 'Cancel' })).toBeVisible();
  await expect(uploader.locator('.result')).toHaveText('Uploaded 307200 bytes (status 201)', {
    timeout: 10000,
  });
  await expect(uploader.locator('.progress')).toContainText('100%');

  expect(await runCases(cases(page))).toEqual(FILE_UPLOAD);
});

test('parallel-dashboard: four tiles, and one failing call leaves the rest', async ({ page }) => {
  await open(page, 'parallel-dashboard');
  const dashboard = box(page, 'dashboard');
  const tiles = dashboard.locator('.tile');
  await expect(tiles).toHaveText(['8users', '10products', /posts/, '3open todos'], {
    useInnerText: false,
  });
  await dashboard.getByLabel('Make the posts call fail').check();
  await dashboard.getByRole('button', { name: 'Reload' }).click();
  await expect(tiles.nth(2)).toContainText('500 Forced 500 error');
  await expect(tiles.nth(0)).toContainText('8');

  expect(await runCases(cases(page))).toEqual(PARALLEL_DASHBOARD);
});

test('polling: watch, restock, and the watching stops by itself', async ({ page }) => {
  await open(page, 'polling');
  const watcher = box(page, 'watcher');
  await watcher.getByRole('button', { name: 'Watch' }).click();
  await expect(watcher.locator('.checks')).toContainText('watching…');
  await expect(watcher.locator('.checks')).toContainText('Checks: 1');
  await watcher.getByRole('button', { name: 'Restock (another user)' }).click();
  await expect(watcher.locator('.checks')).toContainText('stopped', { timeout: 6000 });
  await expect(watcher.locator('.stock')).toContainText('5');

  expect(await runCases(cases(page))).toEqual(POLLING);
});

test('unsaved-changes: the guard asks, Stay keeps the text, Save lets you go', async ({ page }) => {
  await open(page, 'unsaved-changes');
  const app = box(page, 'editor-app');
  const address = box(page, 'address');
  await app.getByRole('link', { name: 'Edit your profile' }).click();
  await expect(address).toHaveText('Address: /profile');
  await app.getByLabel('Name').fill('Naruto the Hokage');
  await app.getByRole('link', { name: 'Back to home' }).click();
  await expect(app.getByRole('alertdialog')).toContainText('You have unsaved changes');
  await app.getByRole('button', { name: 'Stay' }).click();
  await expect(address).toHaveText('Address: /profile');
  await expect(app.getByLabel('Name')).toHaveValue('Naruto the Hokage');

  await app.getByRole('button', { name: 'Save' }).click();
  await expect(app.locator('.state')).toHaveText('All saved');
  await app.getByRole('link', { name: 'Back to home' }).click();
  await expect(address).toHaveText('Address: /');

  expect(await runCases(cases(page))).toEqual(UNSAVED_CHANGES);
});

test('global-loader: the bar shows for slow requests only', async ({ page }) => {
  await open(page, 'global-loader');
  const bar = box(page, 'top-loader').getByRole('progressbar');
  const active = box(page, 'active');
  await page.getByRole('button', { name: '3 at once' }).click();
  await expect(active).toHaveText('Running requests: 3');
  await expect(bar).toBeVisible();
  await expect(active).toHaveText('Running requests: 0', { timeout: 5000 });
  await expect(bar).toHaveCount(0);

  await page.getByRole('button', { name: 'Background (SKIP_LOADER)' }).click();
  await page.waitForTimeout(400);
  await expect(active).toHaveText('Running requests: 0');
  await expect(bar).toHaveCount(0);

  expect(await runCases(cases(page))).toEqual(GLOBAL_LOADER);
});

test('data-table: filter, sort and pages', async ({ page }) => {
  await open(page, 'data-table');
  const table = box(page, 'table');
  const names = table.locator('tbody tr td:first-child');
  await expect(names).toHaveText(['Edward Elric', /Erza/, /Hinata/]);
  await table.getByRole('button', { name: 'name' }).click();
  await expect(table.locator('th').first()).toHaveAttribute('aria-sort', 'descending');
  await expect(names.first()).toContainText('Sakura');
  await table.getByLabel('Filter users').fill('pune');
  await expect(names).toHaveText(['Itachi Uchiha']);

  expect(await runCases(cases(page))).toEqual(DATA_TABLE);
});

test('multi-step-form: Next checks one step, Back keeps the values, submit sends one POST', async ({
  page,
}) => {
  await open(page, 'multi-step-form');
  const wizard = box(page, 'wizard');
  await wizard.getByRole('button', { name: 'Next' }).click();
  await expect(wizard.locator('app-field-errors').first()).toContainText('Name is required.');
  await wizard.getByLabel('Name').fill('Naruto Uzumaki');
  await wizard.getByLabel('Email').fill('naruto@example.dev');
  await wizard.getByRole('button', { name: 'Next' }).click();
  await expect(wizard.getByLabel('City')).toBeVisible();
  await wizard.getByRole('button', { name: 'Back' }).click();
  await expect(wizard.getByLabel('Name')).toHaveValue('Naruto Uzumaki');
  await wizard.getByRole('button', { name: 'Next' }).click();
  await wizard.getByLabel('City').fill('Bengaluru');
  await wizard.getByLabel('PIN code').fill('560001');
  await wizard.getByRole('button', { name: 'Next' }).click();
  await wizard.getByLabel('I accept the terms').check();
  await wizard.getByRole('button', { name: 'Create account' }).click();
  await expect(wizard.locator('.result')).toHaveText(/Account created: user \d+/);

  expect(await runCases(cases(page))).toEqual(MULTI_STEP_FORM);
});

test('optimistic-update: the tick shows at once and rolls back on a failure', async ({ page }) => {
  await open(page, 'optimistic-update');
  const todos = box(page, 'optimistic');
  const first = todos.locator('li input[type=checkbox]').nth(1); // todo 2, not done yet
  await expect(first).not.toBeChecked();
  await todos.getByLabel('Make the next save fail').check();
  await first.check();
  await expect(first).toBeChecked();
  await expect(todos.getByRole('alert')).toContainText("Couldn't save");
  await expect(first).not.toBeChecked();

  expect(await runCases(cases(page))).toEqual(OPTIMISTIC_UPDATE);
});

test('websocket-live: prices stream in and come back after a drop', async ({ page }) => {
  await open(page, 'websocket-live');
  const live = box(page, 'live');
  await expect(live.locator('.status')).toHaveText('idle');
  await live.locator('.board input[type=checkbox]').first().check();
  await expect(live.locator('.status')).toHaveText('live');
  await expect(box(page, 'connections')).toHaveText('Connections opened: 1');
  await expect
    .poll(async () => Number(await live.locator('.count').innerText()))
    .toBeGreaterThan(1);
  await page.getByRole('button', { name: 'Drop the connection' }).click();
  await expect(box(page, 'connections')).toHaveText('Connections opened: 2', { timeout: 5000 });
  await expect(live.locator('.status')).toHaveText('live');
  await live.locator('.board input[type=checkbox]').first().uncheck();
  await expect(live.locator('.status')).toHaveText('idle');

  expect(await runCases(cases(page))).toEqual(WEBSOCKET_LIVE);
});

// THE MEASURED CASES (the production build gives the same text as the dev server)

const CRUD_APP = [
  '→ 4 todos on screen · GET api/todos',
  '→ new id 5 · 5 on screen · GET api/todos · POST api/todos {"title":"Learn signals","done":false}',
  '→ PATCH api/todos/2 {"done":true} → checked: true · 2 left',
  '→ DELETE api/todos/1 → 3 on screen · GET api/todos/1 now: 404 todos/1 not found',
  '→ error on screen: 404 todos/1 not found · still 4 on screen',
  '→ POST requests: 1 · 5 on screen',
  '→ track todo.id: same <li> true · track todo: same <li> false',
];

const SEARCH_DEBOUNCE = [
  '→ GET api/users?q=naruto · results: Naruto',
  '→ GET api/users?q=na · GET api/users?q=nar · results: Naruto',
  '→ GET api/users?q=nar · results: Naruto',
  '→ no requests · results: none',
  '→ requests: 2 · cancelled: 1 · results for "nar": Naruto',
  '→ mergeMap: answers shown: nar then na · the screen ends on "na"',
  '→ switchMap: answers shown: nar · the screen ends on "nar"',
  '→ GET api/users?q=error&fail=500 · GET api/users?q=itachi · after the error, results: Itachi',
  '→ error shown → complete · GET api/users?q=error&fail=500',
];

const PAGINATION_INFINITE = [
  '→ Studio Headphones, Wireless Earbuds, Bluetooth Speaker, Ultrabook 14 · total 10 → 3 pages · GET api/products?page=1&limit=4',
  '→ Fitness Band, USB-C Dock · Next disabled: true',
  '→ status loading · value() undefined · pages 3 → after: resolved, 4 rows',
  '→ items 4 → 8 → 10 · done: true · GET api/products?page=1&limit=4 · GET api/products?page=2&limit=4 · GET api/products?page=3&limit=4',
  '→ requests: 3 · items: 10',
  '→ requests: 1 · items: 4',
  '→ on screen: 1, 2, 3, 4, 6, 7, 8, 9 · never shown: 5',
];

const LOGIN_FLOW = [
  '→ URL: /login?returnUrl=%2Faccount',
  '→ 401 Wrong username or password (hint: the password is "angular") · URL: /login',
  '→ URL: /account · Signed in as Naruto · GET api/me answered: Naruto · POST api/auth/login {"username":"Naruto","password":"angular"} · GET api/me',
  '→ api/echo: Bearer eyJhbG… · cdn.example: no Authorization header',
  '→ URL: /login?returnUrl=%2Faccount · token: null',
  '→ 401 Token expired · signed in after the 401: false',
  '→ URL after sign-in: /account',
];

const ROLE_BASED_UI = [
  '→ viewer: Read · editor: Read, Edit · admin: Read, Edit, Delete, Manage users',
  '→ buttons 4 → 1 · the Read button is the same element: true',
  "→ URL: /forbidden · admin code loaded: 0 times · screen: You don't have access to this page.",
  "→ URL: /forbidden · admin code loaded: 1 times · screen: You don't have access to this page.",
  "→ URL: /forbidden · admin code loaded: 0 times · screen: You don't have access to this page.",
  '→ URL: /admin · admin code loaded: 1 times · screen: Admin area',
  '→ DELETE api/posts/1 → 204: the mock server has no role check',
];

const DYNAMIC_FORM = [
  '→ controls: name, email, age, plan, teamSize, terms · teamSize disabled: true · valid: false',
  '→ Name is required. · Email is required. · Plan is required. · I accept the terms is required.',
  "→ fields on screen: 5 → 6 · 'teamSize' in form.value: true",
  '→ sent: {"name":"Naruto Uzumaki","email":"naruto@example.dev","age":25,"plan":"pro","terms":true} · typeof age: number',
  '→ Enter at least 3 characters (now 2). · Enter a valid email address. · Enter 18 or more. · Plan is required. · I accept the terms is required.',
  '→ bound type: "42" (string) · static type: 42 (number)',
  '→ controls: 7 · a new FormGroup: true · name after: null',
];

const SHOPPING_CART = [
  '→ lines: 2 · count: 3 · subtotal ₹20,997 · discount ₹2,100 · total ₹18,897',
  '→ message: Bluetooth Speaker is out of stock · lines: 0',
  '→ quantity: 3 · message: Only 3 in stock',
  '→ lines: Fitness Band × 31',
  '→ writes: 1 at start · 1 right after the 3 calls · 2 after the tick',
  '→ count after the reload: 3 · total ₹15,997',
  '→ count: 0 · no error thrown',
  '→ 0.1 + 0.2 = 0.30000000000000004 · (10 + 20) / 100 = 0.3',
];

const FILE_UPLOAD = [
  '→ ramen.png: ok · menu.pdf: 2.0 MB, the limit is 1 MB · setup.exe: only PNG, JPEG or PDF files',
  '→ progress: 10, 20, 30, 40, 50, 60, 70, 80, 90, 100 % · Uploaded 307200 bytes (status 201)',
  '→ stopped at 50% · cancelled requests: 1 · result: none',
  '→ error: setup.exe: only PNG, JPEG or PDF files · requests: 0',
  '→ error: 500 Forced 500 error · uploading: false',
  '→ FormData: none (the browser writes multipart/form-data; boundary=…) · File: image/png',
];

const PARALLEL_DASHBOARD = [
  '→ running at once: 4 · done in under 900 ms: true (slowest call 600 ms, sum 1300 ms)',
  '→ running at once: 1 · took at least the sum (1300 ms): true',
  '→ forkJoin failed: 500 Forced 500 error · cancelled calls: 3',
  '→ users: 8 · products: 10 · posts: 500 Forced 500 error · todos: 4',
  '→ forkJoin: 1 emission with all 4 · merge: todos → users → products → posts',
  '→ next() called: 0 times · complete: true',
];

const POLLING = [
  '→ checks: 5 · requests: 5 · still watching: true',
  '→ checks: 4 · last stock seen: 5 · watching: false',
  '→ requests before: 3 · after destroy: 0',
  '→ switchMap: requests 6 · answers 0 · cancelled 6',
  '→ exhaustMap: requests 2 · answers 2 · cancelled 0',
  '→ requests: 1 · the polling died: true',
  '→ requests: 6 · answers: 5 · still polling: true',
];

const UNSAVED_CHANGES = [
  '→ URL: / · asked: false',
  '→ asked: You have unsaved changes. Leave this page anyway? · navigation result: false · URL: /profile · name kept: Naruto the Hokage',
  '→ navigation result: true · URL: /',
  '→ URL: / · asked: false · PATCH api/users/3 {"name":"Naruto the Hokage","city":"Bengaluru"}',
  '→ before typing: defaultPrevented false · after typing: defaultPrevented true',
];

const GLOBAL_LOADER = [
  '→ count: 1 → 2 → 3 → 2 → 1 → 0 · bar: shown → hidden',
  '→ count: 1 → 0 · bar shown: false',
  '→ count: 1 → 0 · active now: 0',
  '→ count: 1 → 0 · cancelled: 1',
  '→ count changes: 0 · bar shown: false',
];

const DATA_TABLE = [
  '→ Edward, Erza, Hinata · page 1 of 3',
  '→ Sakura, Nezuko, Naruto · direction: desc',
  '→ Ahmedabad (Edward), Bengaluru (Naruto), Chennai (Hinata)',
  '→ 3 rows: Edward, Hinata, Sakura · pages: 1',
  '→ page 3 → 1 (linkedSignal reset it) · 8 rows',
  '→ filter ran 0 times · sort 0 · slice 1',
  '→ 1 row: Itachi Uchiha',
];

const MULTI_STEP_FORM = [
  '→ step 1 (Account) · Name is required. · Email is required.',
  '→ step 2 (Address)',
  '→ step 1 (Account) · name still: Naruto Uzumaki',
  "→ '3. Plan' disabled: true · after goTo(2): step 2 (Address)",
  '→ POST api/users {"name":"Naruto Uzumaki","email":"naruto@example.dev","city":"Bengaluru","pin":"560001","plan":"pro"} → Account created: user 9',
  '→ jumped to step 2 (Address) · PIN code is required. · requests: 0',
  '→ {"account":{"name":"Naruto Uzumaki","email":"naruto@example.dev"},"address":{"city":"Bengaluru","pin":"560001"},"plan":{"plan":"pro","terms":false}}',
];

const OPTIMISTIC_UPDATE = [
  '→ done at 10 ms: true · after the answer: true · PATCH api/todos/2 {"done":true}',
  '→ done at 10 ms: false · after the answer: true',
  '→ done at 10 ms: true · after the 500: false · Couldn\'t save "Build a CRUD form with FormArray": 500 Forced 500 error',
  '→ rows at 10 ms: 3 · after the 500: 4, todo 2 back at position 2',
  '→ todo 2: false · todo 3: true · GET api/todos · PATCH api/todos/2?fail=500 {"done":true} · PATCH api/todos/3 {"done":true}',
  '→ todo 2: false · todo 3 on screen: false, on the server: true',
];

const WEBSOCKET_LIVE = [
  '→ status: connecting → live · connections: 1 · server got: subscribe RAMEN · first price: 980',
  '→ RAMEN prices: 980 → 985 → 990',
  '→ sockets: 1 · server got: subscribe RAMEN, subscribe GYOZA · updates: RAMEN 980, GYOZA 420, RAMEN 985, GYOZA 418',
  '→ after GYOZA: 1 socket open · after RAMEN: 0 open, status idle · server got: subscribe RAMEN, subscribe GYOZA, unsubscribe GYOZA, unsubscribe RAMEN',
  '→ status: reconnecting → live · connections: 2 · server got: subscribe RAMEN, subscribe RAMEN · prices: 980, 980, 985',
  '→ the stream ended: error 1006 connection lost · connections: 1 (no reconnect)',
  '→ server got at once: 0 · after the open: subscribe MOCHI',
  '→ sockets open while on the page: 1 · after leaving: 0',
];
