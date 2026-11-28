import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 18: the values the notes quote, measured again in the real (production) build.

const demo = (page: Page) => page.locator('.stage');
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });

/** What one subscriber row shows, as "1 2 3 ✓". */
async function got(scope: Locator, who: string): Promise<string> {
  const items = await scope.locator(`[data-who="${who}"] .item`).allInnerTexts();
  return items.join(' ');
}

/** The result lines of a case list, in order. */
const results = (scope: Locator) => scope.locator('.case .result');

async function runAll(scope: Locator): Promise<void> {
  const buttons = scope.locator('.case button');
  for (let i = 0; i < (await buttons.count()); i++) await buttons.nth(i).click();
}

test('subject: late subscribers, multicast, complete vs unsubscribe, the bus', async ({ page }) => {
  await page.goto('/rxjs-subjects/subject');
  const play = demo(page).locator('app-subject-playground');
  for (const step of [
    'subscribe A',
    'next(1)',
    'next(2)',
    'subscribe B',
    'next(3)',
    'complete()',
    'subscribe C',
  ]) {
    await button(play, step).click();
  }
  await expect.poll(() => got(play, 'A')).toBe('1 2 3 ✓');
  expect(await got(play, 'B')).toBe('3 ✓');
  expect(await got(play, 'C')).toBe('✓');

  await button(demo(page), 'subscribe directly').click();
  await button(demo(page), 'through a Subject').click();
  await expect(demo(page).locator('[data-way="direct"] .runs')).toHaveText('2');
  await expect(demo(page).locator('[data-way="subject"] .runs')).toHaveText('1');

  const ends = demo(page).locator('section').nth(2);
  await runAll(ends);
  await expect(results(ends)).toHaveText([
    /subscriber got: complete\. No error, next\(1\) was ignored/,
    /throws ObjectUnsubscribedError: object unsubscribed/,
    /throws ObjectUnsubscribedError: object unsubscribed/,
  ]);

  await button(demo(page), 'Save draft').click();
  await button(demo(page), 'Save draft').click();
  await expect(demo(page).locator('app-toast')).toHaveText('Draft saved (#2)');
  await expect(demo(page).locator('app-bell')).toContainText('2');
  await expect(demo(page).locator('.next-type')).toHaveText("'undefined'");
  await expect(demo(page).locator('.is-subject')).toHaveText('false');
});

test('behavior-subject: the value, and after the end', async ({ page }) => {
  await page.goto('/rxjs-subjects/behavior-subject');
  const play = demo(page).locator('app-subject-playground');
  for (const step of ['next(1)', 'subscribe A', 'next(2)', 'complete()', 'subscribe B']) {
    await button(play, step).click();
  }
  await expect.poll(() => got(play, 'A')).toBe('1 2 ✓');
  expect(await got(play, 'B')).toBe('✓');
  await expect(play.locator('.value')).toHaveText('2');

  await button(play, 'Reset').click();
  await button(play, 'error(boom)').click();
  await expect(play.locator('.value')).toHaveText('throws Error: boom');

  await runAll(demo(page));
  await expect(results(demo(page))).toHaveText([
    /Subject: nothing \| BehaviorSubject: 1/,
    /Subject: nothing \| BehaviorSubject: 0/,
    /→ 5\s*$/,
    /before → 5 → after/,
    /→ 5\s*$/,
    /got: complete\s*$/,
    /throws Error: boom/,
  ]);
});

test('replay-subject: buffer, window, and vs BehaviorSubject', async ({ page }) => {
  await page.goto('/rxjs-subjects/replay-subject');
  const play = demo(page).locator('app-subject-playground');
  for (const step of ['next(1)', 'next(2)', 'next(3)', 'subscribe A'])
    await button(play, step).click();
  await expect.poll(() => got(play, 'A')).toBe('2 3');

  await play.getByRole('radio', { name: 'keep all' }).click();
  for (const step of ['next(1)', 'next(2)', 'next(3)', 'complete()', 'subscribe A']) {
    await button(play, step).click();
  }
  await expect.poll(() => got(play, 'A')).toBe('1 2 3 ✓');

  await play.getByRole('radio', { name: 'for 1000 ms' }).click();
  await button(play, 'next(1)').click();
  await page.waitForTimeout(700);
  await button(play, 'next(2)').click();
  await page.waitForTimeout(500);
  await button(play, 'subscribe A').click();
  await expect.poll(() => got(play, 'A')).toBe('2');

  const compare = demo(page).locator('section').nth(1);
  await runAll(compare);
  await expect(results(compare)).toHaveText([
    /ReplaySubject\(1\): nothing \| BehaviorSubject\(0\): 0/,
    /ReplaySubject\(1\): 1 \| BehaviorSubject\(0\): 1/,
    /ReplaySubject\(1\): 1, complete \| BehaviorSubject\(0\): complete\s*$/,
    /ReplaySubject\(1\): 1, error\(boom\) \| BehaviorSubject\(0\): error\(boom\)/,
  ]);
});

test('async-subject: last value on complete, and one request', async ({ page }) => {
  await page.goto('/rxjs-subjects/async-subject');
  const play = demo(page).locator('app-subject-playground');
  for (const step of ['subscribe A', 'next(1)', 'next(2)', 'next(3)'])
    await button(play, step).click();
  await expect(play.locator('[data-who="A"] .waiting')).toHaveText('subscribed, nothing yet');
  await button(play, 'complete()').click();
  await button(play, 'subscribe B').click();
  await expect.poll(() => got(play, 'A')).toBe('3 ✓');
  expect(await got(play, 'B')).toBe('3 ✓');

  const rules = demo(page).locator('section').nth(1);
  await runAll(rules);
  await expect(results(rules)).toHaveText([
    /got: nothing/,
    /got: 3, complete/,
    /got: complete\s*$/,
    /got: error\(boom\)\s*$/,
  ]);

  await button(demo(page), 'load() at 0, 200 and 900 ms').click();
  await expect(demo(page).locator('.caller .got')).toHaveText([/dark, \/api\/v2/, /dark/, /dark/]);
  await expect(demo(page).locator('.requests')).toHaveText('1');
});

test('late-subscriber-lab: the classic script on all four', async ({ page }) => {
  await page.goto('/rxjs-subjects/late-subscriber-lab');
  await button(demo(page), 'Play the script').click();
  // The last step is "C subscribes": wait until C has its value from the AsyncSubject
  const lastColumn = demo(page).locator('[data-kind="async"]');
  await expect.poll(() => got(lastColumn, 'C'), { timeout: 10_000 }).toBe('3 ✓');

  const expected: Record<string, [string, string, string]> = {
    subject: ['1 2 3 ✓', '3 ✓', '✓'],
    behavior: ['0 1 2 3 ✓', '2 3 ✓', '✓'],
    replay: ['1 2 3 ✓', '1 2 3 ✓', '2 3 ✓'],
    async: ['3 ✓', '3 ✓', '3 ✓'],
  };
  for (const [kind, [a, b, c]] of Object.entries(expected)) {
    const column = demo(page).locator(`[data-kind="${kind}"]`);
    expect([await got(column, 'A'), await got(column, 'B'), await got(column, 'C')]).toEqual([
      a,
      b,
      c,
    ]);
  }
});

test('subject-store: mutating hides the change, in both stores', async ({ page }) => {
  await page.goto('/rxjs-subjects/subject-store');
  for (const store of ['BehaviorSubject store', 'Signal store']) {
    await demo(page).getByRole('radio', { name: store }).click();
    const shown = demo(page).locator('.view .shown');
    const inStore = demo(page).locator('.in-store');
    await expect(shown).toHaveText('3');

    await button(demo(page), 'add(title)').click();
    await expect(shown).toHaveText('4');
    await expect(inStore).toHaveText('4');

    await button(demo(page), 'addByMutating(title)').click();
    await expect(inStore).toHaveText('5');
    await expect(shown).toHaveText('4'); // stale

    await button(demo(page), 'add(title)').click();
    await expect(shown).toHaveText('6');
  }
});
