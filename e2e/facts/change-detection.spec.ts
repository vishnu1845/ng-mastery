import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 36: change detection, measured again in production.
// Zone.js is loaded only by the Zone.js cases, so each test opens a fresh page.

const BASE = '/change-detection';
const demo = (page: Page) => page.locator('.stage');
const cases = (page: Page) => demo(page).locator('app-case-list');

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`${BASE}/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** Clicks every case, in order, and returns each result's text. */
async function runCases(scope: Locator): Promise<string[]> {
  const items = scope.locator('.case');
  const results: string[] = [];
  for (let i = 0; i < (await items.count()); i++) {
    await items.nth(i).locator('button').click();
    const result = items.nth(i).locator('.result');
    await expect(result).toBeVisible({ timeout: 8000 });
    results.push((await result.innerText()).trim());
  }
  return results;
}

/** A number shown in an element. */
async function numberIn(locator: Locator): Promise<number> {
  return Number((await locator.innerText()).trim());
}

test('how-it-works: what schedules a tick in a zoneless app', async ({ page }) => {
  await open(page, 'how-it-works');
  expect(await runCases(cases(page))).toEqual([
    '→ at once 0 · after a microtask 0 · when stable 1',
    '→ screen 3 · ticks 1',
    '→ field 1 · screen 0 · ticks 0',
    '→ field 1 · screen 1 · ticks 1',
    '→ screen 1 · ticks 1',
    '→ screen 1: tick() updates the screen at once',
  ]);
  // live: a timer changes the field, but only a click shows it
  const triggers = demo(page).locator('app-triggers');
  await triggers.getByRole('button', { name: 'setTimeout → field++' }).click();
  await page.waitForTimeout(300);
  await expect(triggers.getByTestId('field')).toHaveText('0');
  await triggers.getByRole('button', { name: '(click) → field++' }).click();
  await expect(triggers.getByTestId('field')).toHaveText('2');
});

test('zone-vs-zoneless: the same timer with and without Zone.js', async ({ page }) => {
  await open(page, 'zone-vs-zoneless');
  expect(await runCases(cases(page))).toEqual([
    '→ threw NG0908: the app needs Zone.js loaded first',
    '→ typeof Zone "undefined" · in the Angular zone: false',
    '→ screen 0 · field 1 · ticks 0',
    '→ screen 1 · field 1 · ticks 1',
    '→ screen 1 · field 1 · ticks 1',
    '→ screen 0 · field 1 · ticks 1',
    '→ setTimeout patched: true · outside "<root>" · inside zone.run() "angular", isInAngularZone true',
    '→ screen 1 · field 1 · ticks 1',
    '→ screen 0 · field 1 · ticks 1',
  ]);
});

test('zone-vs-zoneless live: Zone.js updates the screen, zoneless waits for a click', async ({
  page,
}) => {
  await open(page, 'zone-vs-zoneless');
  const zoneless = demo(page).getByTestId('zoneless-timer');
  const withZone = demo(page).getByTestId('zone-timer');
  await withZone.getByRole('button', { name: 'Load Zone.js and start the app' }).click();
  await withZone.getByRole('button', { name: 'Start the timer' }).click();
  await zoneless.getByRole('button', { name: 'Start the timer' }).click();
  await expect(withZone.getByTestId('count')).not.toHaveText('0', { timeout: 4000 });
  await page.waitForTimeout(1200);
  await expect(zoneless.getByTestId('count')).toHaveText('0');
  // the click schedules a tick: wait for it instead of reading at once
  await zoneless.getByRole('button', { name: 'Click to check' }).click();
  await expect.poll(() => numberIn(zoneless.getByTestId('count'))).toBeGreaterThan(0);
  await zoneless.getByRole('button', { name: 'Stop the timer' }).click();
  await withZone.getByRole('button', { name: 'Stop the timer' }).click();
});

test('run-outside-angular: change detection runs inside and outside the zone', async ({ page }) => {
  await open(page, 'run-outside-angular');
  expect(await runCases(cases(page))).toEqual([
    '→ change detection ran 20 times',
    '→ change detection ran 0 times',
    '→ change detection ran 2 times',
    '→ change detection ran 1 time',
    '→ change detection ran 6 times',
    '→ change detection ran 1 time',
    '→ handlers ran: button 1, host 1 · change detection ran 2 times',
    '→ handlers ran: button 1, host 1 · change detection ran 1 time',
    '→ false: Angular runs render callbacks outside the zone',
    '→ false: with no Zone.js, NgZone is a stand-in that just calls the function',
  ]);
});

test('run-outside-angular live: mouse moves outside the zone cost no change detection', async ({
  page,
}) => {
  await open(page, 'run-outside-angular');
  const host = demo(page).getByTestId('zone-tracker');
  await host.getByRole('button', { name: 'Load Zone.js and start the app' }).click();
  const pad = host.getByTestId('pad');
  const ticks = host.getByTestId('ticks');
  const box = (await pad.boundingBox())!;
  const moveOver = async (y: number) => {
    for (let i = 1; i <= 10; i++) await page.mouse.move(box.x + i * 5, box.y + y);
  };
  // inside the zone: every move is a change detection run
  const before = await numberIn(ticks);
  await moveOver(20);
  await expect.poll(() => numberIn(ticks)).toBeGreaterThanOrEqual(before + 5);
  // outside: the position still updates, the count does not
  await host.getByLabel('Listen outside Angular (runOutsideAngular)').check();
  await page.waitForTimeout(300); // let the checkbox click's own tick finish
  const outside = await numberIn(ticks);
  const position = await host.getByTestId('position').innerText();
  await moveOver(40);
  await expect(host.getByTestId('position')).not.toHaveText(position);
  expect(await numberIn(ticks)).toBe(outside);
});

test('onpush-vs-eager: OnPush is the default, Eager follows its parent', async ({ page }) => {
  await open(page, 'onpush-vs-eager');
  expect(await runCases(cases(page))).toEqual([
    '→ no setting: note "changed", screen Naruto · note "start" · signal "start" | Eager: Naruto · note "changed" · signal "start"',
    '→ no setting: ngDoCheck 3, template 0 | Eager: ngDoCheck 3, template 3',
    '→ no setting: Naruto · note "start" · signal "start"',
    '→ no setting: Goku · note "changed" · signal "start"',
    '→ no setting: Naruto · note "clicked" · signal "start"',
    '→ no setting: Naruto · note "changed" · signal "done"',
    '→ no setting: Naruto · note "changed" · signal "start"',
    '→ screen grandchild note "start"',
    '→ true · OnPush is 0, Eager is 1',
  ]);
  // live: the parent's button changes both fields; only Eager shows it
  const board = demo(page).locator('app-strategy-board');
  await board.getByRole('button', { name: 'Change both plain fields' }).click();
  await expect(board.getByTestId('eager').locator('.line')).toContainText('note "changed"');
  await expect(board.getByTestId('default').locator('.line')).toContainText('note "start"');
});

test('immutability: mutations are invisible, new references are seen', async ({ page }) => {
  await open(page, 'immutability');
  expect(await runCases(cases(page))).toEqual([
    '→ parent has 3 · child shows "2 names: Naruto, Mikasa"',
    '→ parent has 3 · child shows "3 names: Naruto, Mikasa, Sasuke"',
    '→ same array true · count() 2 · screen "2 names: Naruto, Mikasa"',
    '→ count() 3 · screen "3 names: Naruto, Mikasa, Sasuke"',
    '→ screen "Naruto lives in Konoha"',
    '→ old object still "Konoha" · screen "Naruto lives in Suna"',
    '→ default: count() 1 · equal: () => false: count() 2',
  ]);
});

test('change-detector-ref: markForCheck, detectChanges, detach, reattach', async ({ page }) => {
  await open(page, 'change-detector-ref');
  expect(await runCases(cases(page))).toEqual([
    '→ screen "price 100 · volume 0" · ticks 0',
    '→ screen "price 101 · volume 0" · ticks 1',
    '→ next line "price 101 · volume 0" · screen "price 101 · volume 0" · ticks 0',
    '→ parent "Ramen Inc." · child "price 105 · volume 0"',
    '→ screen "price 100 · volume 0" · ticks 1',
    '→ screen "price 100 · volume 0" · ticks 1',
    '→ screen "price 101 · volume 0" · ticks 0',
    '→ screen "price 100 · volume 5" · ticks 1',
  ]);
  // live: the detached ticker still refreshes once a second
  const price = demo(page).getByTestId('live-price');
  const first = await price.innerText();
  await expect(price).not.toHaveText(first, { timeout: 4000 });
});

test('ng0100: production shows stale values instead of the error', async ({ page }) => {
  await open(page, 'ng0100');
  const results = await runCases(cases(page));
  expect(results).toEqual([
    '→ production: no error · screen "Loading" · field "Ready"',
    '→ production: no error · screen "Loading" · field "Ready"',
    '→ production: no error · screen "Ready"',
    '→ production: no error · screen "Ready"',
    expect.stringMatching(/^→ production: no error · screen "\d+"$/) as unknown as string,
    '→ production: no error · screen "Loading" · field "Hokage office"',
  ]);
});

test('signals-precision: a signal refreshes only the views that read it', async ({ page }) => {
  await open(page, 'signals-precision');
  expect(await runCases(cases(page))).toEqual([
    '→ App 0 · Panel 0 · A 1 · B 0 · C (Eager) 0',
    '→ App 1 · Panel 0 · A 1 · B 0 · C (Eager) 0',
    '→ App 0 · Panel 0 · A 0 · B 0 · C (Eager) 0',
    '→ App 0 · Panel 1 · A 0 · B 0 · C (Eager) 1',
    '→ App 1 · Panel 1 · A 0 · B 1 · C (Eager) 1',
    '→ App 1 · Panel 1 · A 0 · B 1 · C (Eager) 1',
  ]);
  // live: count +2 runs Leaf A only
  const tree = demo(page).locator('app-render-tree');
  const app = tree.locator('.node').first();
  const leafA = tree.locator('app-leaf-a .node');
  const appBefore = await app.innerText();
  await demo(page).getByRole('button', { name: 'count +2' }).click();
  await expect(leafA).toContainText('count 2');
  await expect(leafA).toContainText('ran 2×');
  expect(await app.innerText()).toBe(appBefore);
});
