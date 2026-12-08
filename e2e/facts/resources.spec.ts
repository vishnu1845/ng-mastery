import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 27: what resource, rxResource and httpResource did, measured again in production.

const demo = (page: Page) => page.locator('.stage');
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });
const radio = (scope: Locator, name: string) => scope.getByRole('radio', { name, exact: true });
const section = (page: Page, index: number) => demo(page).locator('section').nth(index);
const panel = (scope: Locator) => scope.locator('app-resource-panel').first();

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`/resources/${slug}`);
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

test('resource: idle, loading, resolved, error, and value() throws on error', async ({ page }) => {
  await open(page, 'resource');
  const box = section(page, 0);
  await expect(panel(box).locator('.status')).toHaveText('idle');

  await radio(box, '1').click();
  await expect(panel(box).locator('.status')).toHaveText('loading');
  await expect(panel(box).locator('.loading')).toHaveText('true');
  await expect(panel(box).locator('.status')).toHaveText('resolved', { timeout: 3000 });
  await expect(panel(box).locator('.value')).toContainText('"name":"Naruto"');

  await radio(box, '4').click();
  await expect(panel(box).locator('.status')).toHaveText('error', { timeout: 3000 });
  await expect(panel(box).locator('.value')).toHaveText('Person 4 not found');

  await radio(box, 'none').click();
  await expect(panel(box).locator('.status')).toHaveText('idle');

  const results = await runCases(section(page, 1));
  expect(results[0]).toMatch(/^✗ throws .*Person 4 not found$/);
  expect(results[1]).toBe('→ hasValue() is false, error() is "Person 4 not found"');
});

test('rx-resource: an HTTP stream, a 404, and a switched price stream', async ({ page }) => {
  await open(page, 'rx-resource');
  const user = section(page, 0);
  await radio(user, '2').click();
  await expect(panel(user).locator('.value')).toContainText('Sakura Haruno', { timeout: 3000 });
  await radio(user, '99').click();
  await expect(panel(user).locator('.value')).toHaveText(
    'Http failure response for api/users/99: 404 users/99 not found',
    { timeout: 3000 },
  );

  const price = section(page, 1);
  await radio(price, 'INFY').click();
  // INFY ticks at 400 and 800 ms; switch at 900 ms, like the demo measurement
  await page.waitForTimeout(900);
  await radio(price, 'TCS').click();
  await expect(price.locator('.stopped')).toHaveText('2', { timeout: 5000 });
  await expect(price.locator('.emissions')).toHaveText('7');
  await expect(panel(price).locator('.value')).toHaveText('"TCS ₹2428"');
});

test('http-resource: status codes, defaultValue while loading, text and parse', async ({
  page,
}) => {
  await open(page, 'http-resource');
  const user = section(page, 0);
  await radio(user, '1').click();
  await expect(user.locator('.status-code')).toHaveText('200', { timeout: 3000 });
  await radio(user, '99').click();
  await expect(user.locator('.status-code')).toHaveText('404', { timeout: 3000 });

  const pager = section(page, 1);
  await button(pager, 'Load page 1').click();
  await expect(pager.locator('.total')).toHaveText('8', { timeout: 3000 });
  await expect(pager.locator('.names li')).toHaveCount(3);
  await button(pager, 'Next page').click();
  await expect(pager.locator('.facts')).toContainText('page 2 · 0 users');
  await expect(pager.locator('.facts')).toContainText('page 2 · 3 users', { timeout: 3000 });

  expect(await runCases(section(page, 2))).toEqual([
    '→ a string: "Hello, I am plain text, not JSON."',
    '→ resolved, email is undefined: wrong data, no error',
    '→ status error: "The response is not a user"',
  ]);
});

test('status-reload: every status, and reload() keeps the value', async ({ page }) => {
  await open(page, 'status-reload');
  const box = section(page, 0);
  const status = panel(box).locator('.status');

  await button(box, 'reload()').click();
  await expect(box.locator('.reload-result')).toHaveText('reload() returned false');
  await button(box, 'Load person 1').click();
  await expect(status).toHaveText('resolved', { timeout: 3000 });
  await button(box, 'reload()').click();
  await expect(status).toHaveText('reloading');
  await expect(box.locator('.reload-result')).toHaveText('reload() returned true');
  await expect(panel(box).locator('.value')).toContainText('Naruto');
  await expect(status).toHaveText('resolved', { timeout: 3000 });
  await button(box, 'set(…) locally').click();
  await expect(status).toHaveText('local');
  await button(box, 'Load person 4 (missing)').click();
  await expect(status).toHaveText('error', { timeout: 3000 });
  await button(box, 'Clear (undefined)').click();
  await expect(status).toHaveText('idle');
  await expect(panel(box).locator('.history')).toHaveText(
    'idle → loading → resolved → reloading → resolved → local → loading → error → idle',
  );

  expect(await runCases(section(page, 1))).toEqual([
    '→ status reloading, value Naruto',
    '→ status loading, value undefined',
  ]);
});

test('local-updates: optimistic rename, reload() after a failed save', async ({ page }) => {
  await open(page, 'local-updates');
  const box = section(page, 0);
  await button(box, 'Load the profile').click();
  await expect(panel(box).locator('.status')).toHaveText('resolved', { timeout: 3000 });

  await button(box, 'Rename and save').click();
  await expect(panel(box).locator('.status')).toHaveText('local');
  await expect(box.locator('.save-result')).toHaveText('saved', { timeout: 3000 });

  await button(box, 'Rename, the save fails').click();
  await expect(panel(box).locator('.value')).toContainText('Naruto (will fail)');
  await expect(box.locator('.save-result')).toHaveText(
    'save failed: reload() brought back the server value',
    { timeout: 3000 },
  );
  await expect(panel(box).locator('.status')).toHaveText('resolved', { timeout: 3000 });
  await expect(panel(box).locator('.value')).toContainText('Naruto the Seventh');

  expect(await runCases(section(page, 1))).toEqual([
    '→ status local, value Set by hand, the load was aborted: true',
    '→ local "Set by hand", then resolved "Goku": new params win',
  ]);
});

test('cancellation: abortSignal stops old loads, httpResource cancels requests', async ({
  page,
}) => {
  await open(page, 'cancellation');
  const expected: [string, string, string, string, string][] = [
    ['polite', '3', '2', '1', 'Mikasa'],
    ['stubborn', '3', '0', '3', 'Mikasa'],
    ['http', '3', '2', '1', 'Naruto Uzumaki'],
  ];
  for (const [column, started, aborted, finished, value] of expected) {
    const side = demo(page).locator(`.${column}`);
    await button(side, 'Pick 1, 2, 3').click();
    await expect(side.locator('.value'), column).toHaveText(value, { timeout: 3000 });
    await expect(side.locator('.finished'), column).toHaveText(finished, { timeout: 3000 });
    await expect(side.locator('.started'), column).toHaveText(started);
    await expect(side.locator('.aborted'), column).toHaveText(aborted);
  }
});

test('streaming: resolved from the first chunk, error when the connection drops', async ({
  page,
}) => {
  await open(page, 'streaming');
  await button(demo(page), 'Ask').click();
  await expect(panel(demo(page)).locator('.status')).toHaveText('resolved', { timeout: 3000 });
  await expect(demo(page).locator('.chunks')).toHaveText('12', { timeout: 5000 });
  await expect(panel(demo(page)).locator('.value')).toHaveText(
    '"Signals hold state, RxJS handles events over time, and resources load data."',
  );

  await button(demo(page), 'Ask, the connection drops').click();
  await expect(panel(demo(page)).locator('.status')).toHaveText('error', { timeout: 3000 });
  await expect(panel(demo(page)).locator('.value')).toHaveText('The connection dropped');
  await expect(demo(page).locator('.chunks')).toHaveText('4');
});

test('snapshots: a derived resource, and one that keeps the old value', async ({ page }) => {
  await open(page, 'snapshots');
  const value = (name: string) => panel(demo(page).locator(`.${name}`)).locator('.value');
  const status = (name: string) => panel(demo(page).locator(`.${name}`)).locator('.status');

  await radio(demo(page), '1').click();
  await expect(status('source')).toHaveText('resolved', { timeout: 3000 });
  await radio(demo(page), '2').click();
  await expect(status('source')).toHaveText('loading');
  await expect(value('source')).toHaveText('undefined');
  await expect(value('steady')).toContainText('Naruto');
  await expect(demo(page).locator('.snapshot')).toHaveText(
    "person.snapshot(): { status: 'loading', value: undefined }",
  );

  await expect(value('greeting')).toHaveText('"Hello, Goku!"', { timeout: 3000 });
  await expect(value('steady')).toContainText('Goku');

  await radio(demo(page), '4').click();
  for (const name of ['source', 'greeting', 'steady']) {
    await expect(status(name), name).toHaveText('error', { timeout: 3000 });
  }
  await expect(demo(page).locator('.snapshot')).toHaveText(
    `person.snapshot(): { status: 'error', error: Error("Person 4 not found") }`,
  );
});

test('vs-subscribe: stale answer, dead stream, resource handles both', async ({ page }) => {
  await open(page, 'vs-subscribe');
  const shown = (name: string) => demo(page).locator(`.${name} .shown`);

  await button(demo(page), 'Pick 1 (slow), then 2').click();
  await expect(shown('manual')).toHaveText('Itachi Uchiha', { timeout: 3000 });
  await expect(shown('stream')).toHaveText('Sakura Haruno');
  await expect(shown('resource')).toHaveText('Sakura Haruno');

  await expect(button(demo(page), 'Pick 99 (404), then 2')).toBeEnabled({ timeout: 3000 });
  await button(demo(page), 'Pick 99 (404), then 2').click();
  await expect(shown('stream')).toHaveText('error: the stream has ended', { timeout: 3000 });
  await expect(shown('manual')).toHaveText('Sakura Haruno', { timeout: 3000 });
  await expect(shown('resource')).toHaveText('Sakura Haruno');
});

test('details-page: posts chained to the user, and failing with it', async ({ page }) => {
  await open(page, 'details-page');
  const details = demo(page).locator('.details');
  await expect(demo(page).locator('.list button')).toHaveCount(9, { timeout: 3000 });

  await button(demo(page), 'Itachi Uchiha').click();
  await expect(details.locator('.posts-status')).toHaveText('loading');
  await expect(details.locator('.name')).toHaveText('Itachi Uchiha', { timeout: 3000 });
  await expect(details.locator('.posts-status')).toHaveText('loading');
  await expect(details.locator('.posts li')).toHaveText(
    ['Signals changed how I write components', 'Lazy loading in one line'],
    { timeout: 3000 },
  );

  await button(demo(page), 'A deleted person').click();
  await expect(details.locator('.error')).toHaveText('Could not load this person.', {
    timeout: 3000,
  });
  await expect(details.locator('.posts-status')).toHaveText('error');
  await expect(details.locator('.posts-error')).toHaveText(
    'No posts: the person could not be loaded.',
  );
});
