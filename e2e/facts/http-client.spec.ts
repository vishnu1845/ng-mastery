import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 23: the requests, statuses and messages the notes quote, measured again in production.

const demo = (page: Page) => page.locator('.stage');
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });
const section = (page: Page, index: number) => demo(page).locator('section').nth(index);

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`/http-client/${slug}`);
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

test('provide-http-client: fetch by default, XHR with withXhr(), optional since v21', async ({
  page,
}) => {
  await open(page, 'provide-http-client');
  expect(await runCases(section(page, 0))).toEqual([
    "→ 3 users, sent by the browser's fetch API",
    "→ 3 users, sent by the browser's xmlhttprequest API",
  ]);
  expect(await runCases(section(page, 1))).toEqual(["→ 3 users, sent by the browser's fetch API"]);
});

test('crud: five methods, their statuses, PUT vs PATCH', async ({ page }) => {
  await open(page, 'crud');
  const crud = section(page, 0);
  const log = crud.locator('.log li');
  const steps: [string, string][] = [
    ['GET all', '200'],
    ['POST a user', '201'],
    ['PATCH user 1', '200'],
    ['PUT user 1', '200'],
    ['DELETE the last', '204'],
  ];
  for (const [index, [name, status]] of steps.entries()) {
    await button(crud, name).click();
    await expect(log).toHaveCount(index + 1, { timeout: 3000 });
    await expect(log.first().locator('.status')).toHaveText(`→ ${status}`);

    const row = crud.locator('tr[data-id="1"]');
    if (name === 'POST a user') await expect(crud.locator('tbody tr')).toHaveCount(9);
    if (name === 'PATCH user 1') {
      await expect(row.locator('.city')).toHaveText('Nagpur');
      await expect(row.locator('.email')).toHaveText('itachi@example.dev');
    }
    if (name === 'PUT user 1') {
      await expect(row.locator('.city')).toHaveText('Pune');
      await expect(row.locator('.email')).toHaveText('—');
      await expect(row.locator('.role')).toHaveText('—');
    }
  }
  await expect(log.first()).toContainText('DELETE api/users/9');
  await expect(log.first().locator('.body')).toHaveText('null');
  await expect(crud.locator('tbody tr')).toHaveCount(8);

  expect(await runCases(section(page, 1))).toEqual([
    '→ undefined, and no error: the response was products, the type said users',
    '→ users before: 8, after: 8. Nothing was sent',
  ]);
});

test('api-service: one component, the real service and a fake one', async ({ page }) => {
  await open(page, 'api-service');
  const real = demo(page).locator('.real');
  const fake = demo(page).locator('.fake');
  await button(real, 'Load users').click();
  await button(fake, 'Load users').click();
  await expect(real.locator('.users li')).toHaveCount(8, { timeout: 3000 });
  await expect(fake.locator('.users li')).toHaveText(['Test User, Pune', 'Another Test, Goa']);
  await button(real, 'Only Pune').click();
  await expect(real.locator('.users li')).toHaveText(['Itachi Uchiha, Pune'], { timeout: 3000 });
});

test('params-headers: what the echo server received', async ({ page }) => {
  await open(page, 'params-headers');
  expect(await runCases(section(page, 0))).toEqual([
    '→ sent: api/echo?q=pune&page=2',
    '→ sent: api/echo?page=2&limit=3',
    '→ sent: api/echo',
    '→ sent: api/echo?tag=rxjs&tag=http',
    '→ sent: api/echo?q=rock%20%26%20roll',
  ]);
  expect(await runCases(section(page, 1))).toEqual([
    '→ headers sent: {"Authorization":"Bearer abc123"}',
    '→ headers sent: {"X-Request-Id":"42"}',
    '→ headers sent: {}',
  ]);
});

test('full-response: observe, responseType and a pager from a header', async ({ page }) => {
  await open(page, 'full-response');
  expect(await runCases(section(page, 0))).toEqual([
    '→ an array of 3 users. The status and headers are gone',
    '→ HttpResponse: status 200, X-Total-Count 8, body 3 users',
    '→ events: Sent, Response',
    '→ a string: "Hello, I am plain text, not JSON."',
    expect.stringMatching(/^→ a Blob: 221 bytes, type application\/json/),
  ]);

  const pager = section(page, 1);
  await button(pager, 'Load page 1').click();
  await expect(pager.locator('.range')).toHaveText('1–3 of 8', { timeout: 3000 });
  await button(pager, 'Next').click();
  await expect(pager.locator('.range')).toHaveText('4–6 of 8', { timeout: 3000 });
  await button(pager, 'Next').click();
  await expect(pager.locator('.range')).toHaveText('7–8 of 8', { timeout: 3000 });
  await expect(pager.locator('.users li')).toHaveText(['7. Edward Elric', '8. Nezuko Kamado']);
  await expect(button(pager, 'Next')).toBeDisabled();
});

test('errors: five failures and their messages', async ({ page }) => {
  await open(page, 'errors');
  const results = await runCases(section(page, 0));
  expect(results[0]).toMatch(/^✗?→? ?status 404, ok false, error: text .*: 404 Not Found"/);
  expect(results[1]).toContain(
    'status 500, ok false, error: {"message":"Forced 500 error"}, message: "Http failure response for api/users?fail=500: 500 Forced 500 error"',
  );
  expect(results[2]).toContain('status 0, ok false, error: TypeError');
  expect(results[3]).toContain('status 200, ok false, error: SyntaxError');
  expect(results[3]).toContain('Http failure during parsing');
  expect(results[4]).toContain('status 0, ok false');

  const handle = section(page, 1);
  const messages: [string, string][] = [
    ['Works', 'Loaded 8 users.'],
    ['401', 'Your session has ended. Please log in again.'],
    ['404', 'We could not find that.'],
    ['500', 'Something went wrong on our side. Please try again.'],
    ['Offline', 'Cannot reach the server. Check your connection.'],
  ];
  for (const [name, message] of messages) {
    await button(handle, name).click();
    await expect(handle.locator('.message')).toHaveText(message, { timeout: 3000 });
  }
});

test('upload-progress: download over fetch, upload over XHR, NG02824', async ({ page }) => {
  await open(page, 'upload-progress');
  const down = section(page, 0);
  await button(down, 'Download a 633 KB JSON file').click();
  await expect(down.locator('.done')).toHaveText('8000 products', { timeout: 5000 });
  await expect(down.locator('.download')).toContainText('633215 of 633215 bytes');
  expect(Number(await down.locator('.events').innerText())).toBeGreaterThanOrEqual(1);

  const up = section(page, 1);
  await button(up, 'Upload a 2 MB file').click();
  await expect(up.locator('.done')).toHaveText('201 Created', { timeout: 5000 });
  await expect(up.locator('.events')).toHaveText('10');
  await expect(up.locator('.upload')).toContainText('100%');

  const results = await runCases(section(page, 2));
  expect(results[0]).toContain('no progress: status 0, NG02824');
  expect(results[1]).toMatch(/upload progress event\(s\), last 100%. then the server answered 404/);
});

test('http-context: only the flagged requests are cached', async ({ page }) => {
  await open(page, 'http-context');
  const cache = section(page, 0);
  // after each click: [reached the server, answered from the cache]
  const steps: [boolean, string, string][] = [
    [true, '1', '0'],
    [true, '1', '1'],
    [true, '1', '2'],
    [false, '2', '2'],
    [false, '3', '2'],
  ];
  let sent = '0';
  for (const [flag, server, cached] of steps) {
    await button(cache, flag ? 'Load with CACHE: true' : 'Load without a context').click();
    // a request to the server takes 400 ms: wait for it to finish before the next click
    if (server !== sent) await expect(cache.locator('.last')).toHaveText('…');
    sent = server;
    await expect(cache.locator('.from-server')).toHaveText(server);
    await expect(cache.locator('.from-cache')).toHaveText(cached);
    await expect(cache.locator('.last')).toHaveText('8 users', { timeout: 3000 });
  }

  expect(await runCases(section(page, 1))).toEqual([
    "→ false: the token's default",
    '→ true',
    '→ false: tokens are matched by object, not by name',
  ]);
});

test('real-api: the GitHub card and every failure, with GitHub faked', async ({ page }) => {
  const cors = {
    'access-control-allow-origin': '*',
    'access-control-expose-headers': 'x-ratelimit-remaining',
  };
  await page.route('https://api.github.com/users/**', (route) => {
    const login = new URL(route.request().url()).pathname.split('/').pop();
    if (login === 'offline') return route.abort('internetdisconnected');
    if (login === 'limited') {
      return route.fulfill({ status: 403, headers: cors, json: { message: 'rate limit' } });
    }
    if (login !== 'angular') return route.fulfill({ status: 404, headers: cors, json: {} });
    return route.fulfill({
      status: 200,
      headers: { ...cors, 'x-ratelimit-remaining': '59' },
      json: {
        login: 'angular',
        name: 'Angular',
        public_repos: 214,
        followers: 8813,
        created_at: '2009-09-18T23:20:12Z',
        html_url: 'https://github.com/angular',
        avatar_url: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
      },
    });
  });
  await open(page, 'real-api');
  const lookup = section(page, 0);
  const input = lookup.getByLabel('GitHub username');

  await button(lookup, 'Search').click();
  await expect(lookup.locator('.name')).toHaveText('Angular @angular', { timeout: 3000 });
  await expect(lookup.locator('.stats')).toHaveText('214 repos · 8813 followers · joined 2009');
  await expect(lookup.locator('.remaining')).toContainText(': 59');

  const failures: [string, string][] = [
    ['nobody-here', 'No GitHub user called "nobody-here".'],
    ['limited', 'GitHub rate limit reached: 60 requests an hour without a token. Try again later.'],
    ['offline', 'Cannot reach GitHub. Check your connection.'],
  ];
  for (const [login, message] of failures) {
    await input.fill(login);
    await button(lookup, 'Search').click();
    await expect(lookup.getByRole('alert')).toHaveText(message, { timeout: 3000 });
  }
});

test('cors-proxy: another origin is blocked by CORS, a dead server looks the same', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await open(page, 'cors-proxy');
  await expect(demo(page).locator('.origin')).toHaveText(new URL(page.url()).origin);
  const results = await runCases(section(page, 0));
  expect(results[0]).toBe('→ 200, 3 users');
  expect(results[1]).toMatch(
    /^→ status 0, "Http failure response for http:\/\/127\.0\.0\.1:4[01]00\//,
  );
  expect(results[2]).toMatch(/^→ status 0, "Http failure response for http:\/\/localhost:59321\//);
  expect(consoleErrors.some((text) => text.includes('blocked by CORS policy'))).toBe(true);
});
