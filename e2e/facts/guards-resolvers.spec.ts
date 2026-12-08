import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 31: what guards and resolvers did, measured again in production.

const BASE = '/guards-resolvers';
const demo = (page: Page) => page.locator('.stage');
const section = (page: Page, index: number) => demo(page).locator('section').nth(index);
const address = (page: Page) => demo(page).locator('app-mini-browser .url');
const view = (page: Page) => demo(page).locator('app-mini-browser .view');
const link = (scope: Locator, name: string) => scope.getByRole('link', { name, exact: true });
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });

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

test('can-activate: login with a returnUrl, then a role check', async ({ page }) => {
  await open(page, 'can-activate');
  const lesson = `${BASE}/can-activate`;
  await link(demo(page), 'Account').click();
  await expect(address(page)).toHaveText(
    `${lesson}/login?returnUrl=${encodeURIComponent(`${lesson}/account`)}`,
  );
  await button(view(page), 'Log in as a user').click();
  await expect(address(page)).toHaveText(`${lesson}/account`);
  await link(demo(page), 'Admin').click();
  await expect(address(page)).toHaveText(`${lesson}/forbidden`);
  await expect(view(page).locator('.page-name')).toHaveText('Forbidden: admins only');

  await button(demo(page), 'Log out').click();
  await link(demo(page), 'Admin').click();
  await button(view(page), 'Log in as an admin').click();
  await expect(address(page)).toHaveText(`${lesson}/admin`);
  await expect(demo(page).locator('.who')).toHaveText('Itachi (admin)');
});

test('return-types: every kind of guard result', async ({ page }) => {
  await open(page, 'return-types');
  const results = await runCases(section(page, 0));
  expect(results).toEqual([
    '→ returned true · router.url /shop · address bar /shop · shows "Shop page"',
    '→ returned false · router.url /home · address bar /home · shows "Home page"',
    '→ returned true · router.url /login · address bar /login · shows "Log in"',
    '→ returned true · router.url /login · address bar /home · shows "Log in"',
    expect.stringMatching(
      /^→ returned true · router\.url \/shop · address bar \/shop · shows "Shop page" · after ~[34]00 ms$/,
    ),
    '→ returned false · router.url /home · address bar /home · shows "Home page"',
    expect.stringMatching(
      /^→ still waiting after 1 s · router\.url \/home · address bar \/home · shows "Home page"/,
    ),
    '→ threw "auth service down" · router.url /home · address bar /home · shows "Home page"',
  ]);
});

test('can-activate-child: once per area, once per child page', async ({ page }) => {
  await open(page, 'can-activate-child');
  const runs = demo(page).locator('.runs');
  await link(demo(page), 'admin/users').click();
  await expect(runs).toHaveText('canActivate 1, canActivateChild 1');
  await link(view(page), 'settings').click();
  await expect(runs).toHaveText('canActivate 1, canActivateChild 2');
  await link(view(page), 'audit').click();
  await expect(runs).toHaveText('canActivate 1, canActivateChild 3');

  await demo(page).locator('.lock-settings').check();
  await link(view(page), 'settings').click();
  await expect(runs).toHaveText('canActivate 1, canActivateChild 4');
  await expect(address(page)).toHaveText(`${BASE}/can-activate-child/admin/audit`);

  await link(demo(page), 'Home').click();
  await link(demo(page), 'admin/users').click();
  await expect(runs).toHaveText('canActivate 2, canActivateChild 5');
});

test('can-deactivate: ask before leaving unsaved changes', async ({ page }) => {
  await open(page, 'can-deactivate');
  const editor = `${BASE}/can-deactivate/editor`;
  const dialog = demo(page).getByRole('alertdialog');

  await link(demo(page), 'Editor').click();
  await link(demo(page), 'Home').click();
  await expect(address(page)).toHaveText(`${BASE}/can-deactivate`);

  await link(demo(page), 'Editor').click();
  await view(page).getByLabel('Note').fill('draft');
  await link(demo(page), 'Home').click();
  await expect(dialog).toContainText('Leave without saving your note?');
  await button(dialog, 'Stay').click();
  await expect(address(page)).toHaveText(editor);

  await button(demo(page), 'Back').click();
  await expect(dialog).toBeVisible();
  await button(dialog, 'Stay').click();
  await expect(address(page)).toHaveText(editor);
  await expect(page).toHaveURL(new RegExp(`${editor}$`));

  await link(demo(page), 'Home').click();
  await button(dialog, 'Leave').click();
  await expect(address(page)).toHaveText(`${BASE}/can-deactivate`);

  await link(demo(page), 'Editor').click();
  await view(page).getByLabel('Note').fill('saved note');
  await button(view(page), 'Save').click();
  await link(demo(page), 'Home').click();
  await expect(address(page)).toHaveText(`${BASE}/can-deactivate`);
  await expect(dialog).toHaveCount(0);
});

test('can-match: a flag picks the page; canLoad lets a third visit through', async ({ page }) => {
  await open(page, 'can-match');
  await link(demo(page), 'checkout').click();
  await expect(view(page).locator('.page-name')).toHaveText('Old checkout');
  await link(demo(page), 'Home').click();
  await demo(page).locator('.flag').check();
  await link(demo(page), 'checkout').click();
  await expect(view(page).locator('.page-name')).toHaveText('New checkout');
  await expect(address(page)).toHaveText(`${BASE}/can-match/checkout`);

  expect(await runCases(section(page, 1))).toEqual([
    '→ not allowed: home · allowed: admin · not allowed: admin · guard ran 2 time(s)',
    '→ not allowed: home · allowed: admin · not allowed: home · guard ran 3 time(s)',
  ]);
});

test('order: leave, parent, child, then resolvers; class guards', async ({ page }) => {
  await open(page, 'order');
  expect(await runCases(section(page, 0))).toEqual([
    '→ old: canDeactivate → parent: canActivate 1 (100 ms) → parent: canActivate 2 → parent: canActivate 1 (100 ms) done → parent: canActivateChild → child: canActivate → parent: resolve → child: resolve',
  ]);
  expect(await runCases(section(page, 1))).toEqual([
    '→ returned true, the class guard ran 1 time(s)',
    '→ returned true, the class guard ran 1 time(s)',
  ]);
});

test('resolvers: data first, or the page first; redirects on failure', async ({ page }) => {
  await open(page, 'resolvers');
  const shown = demo(page).locator('.shown-after');
  await link(demo(page), 'users/2 (resolver)').click();
  await expect(demo(page).locator('.loading-bar')).toHaveClass(/\bon\b/);
  await expect(view(page).locator('.page-name')).toHaveText('Sakura Haruno', { timeout: 3000 });
  expect(Number((await shown.innerText()).match(/~(\d+) ms/)![1])).toBeGreaterThanOrEqual(600);

  await link(demo(page), 'live/3 (no resolver)').click();
  await expect(view(page).locator('.loading-user')).toHaveText('Loading user 3…');
  await expect(shown).toHaveText(/the live page appeared after ~(0|100) ms/);
  await expect(view(page).locator('.page-name')).toHaveText('Naruto Uzumaki', { timeout: 3000 });

  await link(demo(page), 'users/99 (missing)').click();
  await expect(address(page)).toHaveText(`${BASE}/resolvers/not-found`, { timeout: 3000 });

  expect(await runCases(section(page, 1))).toEqual([
    '→ threw "API down" · now on /home',
    '→ returned true · now on /login',
    '→ returned true · now on /login',
  ]);
});

test('run-guards-resolvers: five policies over five URLs', async ({ page }) => {
  await open(page, 'run-guards-resolvers');
  const url = (marks: string) => {
    const urls = [
      '/users/1',
      '/users/1?tab=posts',
      '/users/2',
      '/users/2;mode=edit',
      '/users/2;mode=edit#top',
    ];
    return urls.map((u, i) => `${u} ${marks[i] === '1' ? '✓' : '·'}`).join(', ');
  };
  const runs = (marks: string) =>
    `→ ${url(marks)} (${[...marks].filter((m) => m === '1').length} runs)`;
  expect(await runCases(section(page, 0))).toEqual([
    runs('10110'),
    runs('10100'),
    runs('11110'),
    runs('11111'),
    runs('11100'),
  ]);
});

test('route-resources: blocking waits, nonBlocking does not', async ({ page }) => {
  await open(page, 'route-resources');
  const results = await runCases(section(page, 0));
  expect(results[0]).toMatch(
    /^→ \/users\/1: ~[34]00 ms, the page got the value "Naruto"; 400 ms later: got the value "Naruto" · \/users\/2: ~[34]00 ms, the page got the value "Goku"/,
  );
  expect(results[1]).toMatch(
    /^→ \/users\/1: ~0 ms, the page got a Resource, its value: undefined; 400 ms later: got a Resource, its value: Naruto · \/users\/2: ~0 ms, the page got a Resource, its value: undefined; 400 ms later: got a Resource, its value: Goku$/,
  );
});
