import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 43: Unit testing basics. Vitest's real expect/vi and the real TestBed, run in the page.

const BASE = '/testing-basics';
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

test('why-test: the refactor passes a manual check and fails 2 of 4 tests', async ({ page }) => {
  await open(page, 'why-test');
  await demo(page).getByRole('button', { name: 'After a refactor' }).click();
  await demo(page).getByRole('button', { name: 'Run the tests' }).click();
  await expect(box(page, 'verdict')).toHaveText('2 passed, 2 failed');
  await expect(box(page, 'results')).toContainText('expected 980 to be 2940');

  expect(await runCases(cases(page))).toEqual([
    '→ 4 passed, 0 failed',
    '→ 2 passed, 2 failed · "adds price × quantity": expected 980 to be 2940 // Object.is equality · "takes a percent coupon off": expected 405 to be 810 // Object.is equality',
    '→ original: 1430 yen · refactored: 1430 yen · same: true',
    '→ under 50 ms: cheap enough to run on every save',
  ]);
});

test('vitest-basics: toBe vs toEqual, toThrow, vi.fn and vi.spyOn', async ({ page }) => {
  await open(page, 'vitest-basics');
  await demo(page).getByRole('button', { name: 'Run expect' }).click();
  await expect(box(page, 'result')).toContainText("✗ expected { name: 'Naruto' } to be");
  await box(page, 'matcher').selectOption('toEqual');
  await demo(page).getByRole('button', { name: 'Run expect' }).click();
  await expect(box(page, 'result')).toHaveText('✓ passed');

  expect(await runCases(cases(page))).toEqual([
    '→ builder: @angular/build:unit-test · runner: vitest ^5.0.0 · test:ci: ng test --watch=false',
    '→ toBe failed: expected { name: \'Naruto\' } to be { name: \'Naruto\' } // Object.is equality / If it should pass with deep equality, replace "toBe" with "toStrictEqual" · toEqual passed',
    "→ toEqual passed · toStrictEqual failed: expected { name: 'Goku', rank: undefined } to strictly equal { name: 'Goku' }",
    '→ toBe failed: expected 0.30000000000000004 to be 0.3 // Object.is equality · toBeCloseTo passed',
    "→ in a function: passed · called directly: the error escapes expect(): Expected property name or '}' in JSON at position 1 (line 1 column 2)",
    '→ mock.calls: [["Goku"],["Vegeta"]] · toHaveBeenCalledWith(\'Gohan\') failed: expected "vi.fn()" to be called with arguments: [ \'Gohan\' ]',
    '→ price(): 5 · Math.random(): 0.5 · after mockRestore(): real again: true',
  ]);
});

test('aaa-pattern: shared state breaks tests in either order', async ({ page }) => {
  await open(page, 'aaa-pattern');
  await demo(page)
    .getByRole('button', { name: /^Run "counts a completed todo/ })
    .click();
  await expect(box(page, 'steps')).toContainText('Assert');
  await expect(box(page, 'steps').locator('tbody tr').nth(2)).toContainText('passed');

  expect(await runCases(cases(page))).toEqual([
    '→ 3 passed, 0 failed',
    '→ count first: 1 passed, 1 failed · trim first: 1 passed, 1 failed',
    '→ lines after the first expect that ran: 0 · reported: expected 2 to be 3 // Object.is equality',
    '→ reached the end: false · outside a Vitest test: expect.soft() can only be used inside a test',
    '→ in a function: passed · called directly: the test fails with "A todo needs a title"',
  ]);
});

test('testbed-fixture: the real TestBed in the page, fakes and a fresh start per test', async ({
  page,
}) => {
  await open(page, 'testbed-fixture');

  expect(await runCases(cases(page))).toEqual([
    expect.stringMatching(/^→ "Add a bowl" · TestBed bundle downloaded: \d+(\.\d+)? (kB|MB)$/),
    '→ right away: "Naruto\'s order" · after await fixture.whenStable(): "Goku\'s order"',
    "→ \"Bowls: 2\" · query(By.css('h4')): <h4> · queryAll(By.css('p')): 2",
    '→ "Total: 1000 yen" · the real price on this page: 980 yen',
    "→ same as the component's: true · same as this page's: false",
    '→ first test: "Bowls: 2" · second test: "Bowls: 0"',
  ]);

  await demo(page).getByRole('button', { name: "Run the spec's steps" }).click();
  await expect(box(page, 'log')).toContainText(
    'click + whenStable → "Bowls: 1", "Total: 1000 yen"',
  );
});

test('zoneless-tests: whenStable waits for signals and pending tasks', async ({ page }) => {
  await open(page, 'zoneless-tests');
  await demo(page).getByRole('button', { name: 'Run the test' }).click();
  await expect(box(page, 'timeline')).toContainText(
    'after await whenStable(): "Status: saved" · waited about',
  );
  await expect(box(page, 'timeline')).toContainText(
    'right after save(): "Status: new" · isStable(): false',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ zoneless: true · autoDetect: true · rendered before any detectChanges(): ""',
    '→ right away: "Status: new" · after whenStable(): "Status: paid"',
    '→ after whenStable(): "Note: none" · after detectChanges(): "Note: none"',
    '→ nothing pending: resolves false · during save(): resolves true, screen "Status: saved"',
    '→ Cannot set autoDetect to false with zoneless change detection.',
    '→ right after detectChanges(): "Status: paid": it runs a full appRef.tick() at once',
  ]);
});

test('coverage: branches tell more than lines; 100% with no expect still passes a bug', async ({
  page,
}) => {
  await open(page, 'coverage');
  await expect(box(page, 'summary')).toHaveText(
    'statements 66.67% (4/6) · branches 50% (3/6) · functions 100% (1/1)',
  );
  await demo(page).getByRole('checkbox', { name: 'adds 800 yen for express' }).check();
  await expect(box(page, 'summary')).toHaveText(
    'statements 83.33% (5/6) · branches 83.33% (5/6) · functions 100% (1/1)',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ statements 83.33% (5/6) · branches 50% (3/6) · functions 100% (1/1)',
    '→ statements 83.33% (5/6) · branches 83.33% (5/6) · functions 100% (1/1)',
    '→ statements 100% (6/6) · branches 100% (6/6) · functions 100% (1/1) · 3 passed',
    '→ real tests: 1 failed · checks nothing: 0 failed, statements 100% (6/6) · branches 100% (6/6) · functions 100% (1/1)',
  ]);
});

test('jasmine-karma: Vitest rejects toBeTrue, and vi.spyOn calls through', async ({ page }) => {
  await open(page, 'jasmine-karma');
  await demo(page).getByRole('button', { name: 'Run the Vitest side' }).click();
  await expect(box(page, 'pairs')).toContainText('✓ notify');

  expect(await runCases(cases(page))).toEqual([
    '→ Invalid Chai property: toBeTrue. Did you mean "toBeTruthy"?',
    '→ spy.and: undefined · spy.calls: undefined',
    '→ returned: 1 · the real method ran: true · calls seen: 1',
    '→ returned: undefined · the real method ran: false',
    '→ 7 passed, 0 failed',
    '→ jasmine: undefined · describe: undefined: test globals exist only inside the test runner',
  ]);
});
