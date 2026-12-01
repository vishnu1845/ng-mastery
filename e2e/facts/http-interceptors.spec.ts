import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 24: what each interceptor did, measured again in production.

const demo = (page: Page) => page.locator('.stage');
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });
const section = (page: Page, index: number) => demo(page).locator('section').nth(index);

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`/http-interceptors/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** Clicks every case in a section, in order, and returns each result's text. */
async function runCases(scope: Locator): Promise<string[]> {
  const cases = scope.locator('.case');
  const results: string[] = [];
  for (let i = 0; i < (await cases.count()); i++) {
    await cases.nth(i).locator('button').click();
    const result = cases.nth(i).locator('.result');
    await expect(result).toBeVisible({ timeout: 8000 });
    results.push((await result.innerText()).trim());
  }
  return results;
}

test('auth-token: the token is added, only for our API, only with clone()', async ({ page }) => {
  await open(page, 'auth-token');
  await button(section(page, 0), 'Log in as vishnu').click();
  await expect(section(page, 0).locator('.token')).toContainText('eyJ', { timeout: 3000 });
  expect(await runCases(section(page, 1))).toEqual([
    '→ 401 Missing token',
    '→ 200 {"name":"vishnu"}',
    '→ 200 {"headers":{}}',
    '→ 401 Missing token',
  ]);
});

test('logging: one line per request, cancels included', async ({ page }) => {
  await open(page, 'logging');
  const log = demo(page).locator('.log li');
  const steps: [string, RegExp][] = [
    ['GET users', /^GET api\/users → 200 in \d+ ms$/],
    ['GET, slow', /^GET api\/users\?delay=1200 → 200 in 1\d{3} ms$/],
    ['GET a missing user', /^GET api\/users\/99 → 404 error in \d+ ms$/],
    ['POST a todo', /^POST api\/todos → 201 in \d+ ms$/],
    ['GET, cancel at 300 ms', /^GET api\/users\?delay=1500 → cancelled in 3\d\d ms$/],
  ];
  for (const [index, [name, line]] of steps.entries()) {
    await button(demo(page), name).click();
    await expect(log).toHaveCount(index + 1, { timeout: 3000 });
    await expect(log.nth(index)).toHaveText(line);
  }
});

test('loader: a counter hides after the last request, a flag after the first', async ({ page }) => {
  await open(page, 'loader');
  const hidAt = async (panel: Locator) => {
    await button(panel, 'Send 3 requests').click();
    await expect(panel.locator('.done li')).toHaveCount(3, { timeout: 4000 });
    await expect(panel.locator('.hidden-at strong')).toHaveText(/\d+ ms/);
    return Number((await panel.locator('.hidden-at strong').innerText()).replace(' ms', ''));
  };
  const counter = await hidAt(demo(page).locator('.counter'));
  const flag = await hidAt(demo(page).locator('.flag'));
  expect(counter).toBeGreaterThanOrEqual(1500);
  expect(flag).toBeGreaterThanOrEqual(300);
  expect(flag).toBeLessThan(800);
});

test('error-handling: global reactions, and the page still gets the error', async ({ page }) => {
  await open(page, 'error-handling');
  const expected: [string, string, string, string][] = [
    ['200', 'next: 8 users', '/profile', 'none'],
    ['401', 'error: 401', '/login', 'none'],
    ['403', 'error: 403', '/profile', 'You do not have permission to do that.'],
    ['404', 'error: 404, shows "User not found"', '/profile', 'none'],
    ['500', 'error: 500', '/profile', 'Server error. Please try again.'],
    [
      '500, ❌ swallowed',
      'complete only: no value, no error. The page waits forever',
      '/profile',
      'Something went wrong.',
    ],
  ];
  for (const [name, pageSaw, url, toasts] of expected) {
    await button(demo(page), 'Reset').click();
    await button(demo(page), name).click();
    await expect(demo(page).locator('.page-saw')).toHaveText(pageSaw, { timeout: 3000 });
    await expect(demo(page).locator('.url')).toHaveText(url);
    await expect(demo(page).locator('.toasts')).toHaveText(toasts);
  }
});

test('retry: GETs on 5xx are retried, POSTs and 404s are not', async ({ page }) => {
  await open(page, 'retry');
  expect(await runCases(section(page, 0))).toEqual([
    '→ 200 OK, the server saw it 3 times',
    '→ 503 Service unavailable, try again, the server saw it 3 times',
    '→ 503 Service unavailable, try again, the server saw it 1 time',
    '→ 404 users/99 not found, the server saw it 1 time',
  ]);
});

test('caching: repeats come from the cache, a write clears it, old entries expire', async ({
  page,
}) => {
  await open(page, 'caching');
  const cache = section(page, 0);
  // after each click: [reached the server, answered from the cache, last result]
  const steps: [string, string, string, string][] = [
    ['GET users', '1', '0', '8 users'],
    ['GET users', '1', '1', '8 users'],
    ['GET users', '1', '2', '8 users'],
    ['POST a user', '2', '2', 'added user 9'],
    ['GET users', '3', '2', '9 users'],
    ['GET users', '3', '3', '9 users'],
  ];
  for (const [name, server, cached, last] of steps) {
    await button(cache, name).click();
    await expect(cache.locator('.server-hits')).toHaveText(server, { timeout: 3000 });
    await expect(cache.locator('.cache-hits')).toHaveText(cached, { timeout: 3000 });
    await expect(cache.locator('.last')).toHaveText(last, { timeout: 3000 });
  }
  expect(await runCases(section(page, 1))).toEqual([
    '→ the server saw 2 requests: the entry was too old',
  ]);
});

test('skip-context: SKIP_LOADER and SKIP_ERROR_TOAST opt a request out', async ({ page }) => {
  await open(page, 'skip-context');
  const loads = section(page, 0);
  await button(loads, 'Load users').click();
  await expect(loads.locator('.spinner-seen')).toHaveText('spinner visible');
  await expect(loads.locator('.spinner-now')).toHaveText('hidden', { timeout: 3000 });
  await button(loads, 'Refresh in the background').click();
  await expect(loads.locator('.spinner-seen')).toHaveText('no spinner');

  const saves = section(page, 1);
  await button(saves, 'Save, fails with 422').click();
  await expect(saves.locator('.toasts')).toHaveText('Error 422', { timeout: 3000 });
  await expect(saves.locator('.page-message')).toHaveText('none');
  await button(saves, 'Reset').click();
  await button(saves, 'Save with SKIP_ERROR_TOAST').click();
  await expect(saves.locator('.page-message')).toHaveText(
    'Name is required (shown next to the field)',
    { timeout: 3000 },
  );
  await expect(saves.locator('.toasts')).toHaveText('none');
});

test('execution-order: out in order, back in reverse, short-circuits, retries', async ({
  page,
}) => {
  await open(page, 'execution-order');
  const results = (await runCases(section(page, 0))).map((line) => line.replace(/\s+/g, ' '));
  expect(results).toEqual([
    '→ A → B → C → server C ← B ← A ←',
    '→ A → B → answers itself (no server) A ←',
    '→ A → B (class) → C → server C ← B (class) ← A ←',
    '→ A → C → B (class) → server B (class) ← C ← A ←',
    "→ B's code ran 1 time, the server was called 3 times",
  ]);
});

test('refresh-token: one shared refresh vs one per request, and logout', async ({ page }) => {
  await open(page, 'refresh-token');
  const panels: [string, string, string][] = [
    ['.shared', '1', '2'],
    ['.naive', '3', '6'],
  ];
  for (const [selector, refreshes, afterBroken] of panels) {
    const panel = demo(page).locator(selector);
    await button(panel, 'Log in (expired token)').click();
    await expect(panel.locator('.refresh-token')).toHaveText('refresh-vishnu', { timeout: 3000 });
    await button(panel, 'Send 3 requests at once').click();
    await expect(panel.locator('.results li')).toHaveText(Array(3).fill('200 {"name":"vishnu"}'), {
      timeout: 4000,
    });
    await expect(panel.locator('.me-calls')).toHaveText('6');
    await expect(panel.locator('.refreshes')).toHaveText(refreshes);

    await button(panel, 'Expire it, break the refresh token').click();
    await expect(panel.locator('.refresh-token')).toHaveText('stolen-token', { timeout: 3000 });
    await button(panel, 'Send 3 requests at once').click();
    await expect(panel.locator('.results li')).toHaveText(
      Array(3).fill('401 Invalid refresh token'),
      { timeout: 4000 },
    );
    await expect(panel.locator('.refreshes')).toHaveText(afterBroken);
    await expect(panel.locator('.session')).toHaveText('logged out');
  }
});

test('class-interceptors: a class needs withInterceptorsFromDi(), silently', async ({ page }) => {
  await open(page, 'class-interceptors');
  expect(await runCases(section(page, 0))).toEqual([
    '→ Authorization: Bearer from-a-class',
    '→ no Authorization header: the interceptor never ran',
    '→ Authorization: Bearer from-a-function',
  ]);
});
