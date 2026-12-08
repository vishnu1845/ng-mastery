import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 34: what custom form controls did, measured again in production.

const BASE = '/custom-form-controls';
const demo = (page: Page) => page.locator('.stage');
const cases = (page: Page, index = 0) => demo(page).locator('app-case-list').nth(index);

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`${BASE}/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** Clicks every case in a list, in order, and returns each result's text. */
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

test('why-custom-controls: an accessor or a model, and the built-in accessors', async ({
  page,
}) => {
  await open(page, 'why-custom-controls');
  expect(await runCases(cases(page, 0))).toEqual([
    // production: the NG01203 check is development-only
    "✗ throws TypeError: Cannot read properties of null (reading 'writeValue')",
    '→ works: on screen 5 stars after a click on star 5 · control 5',
    '→ works: start value shown (3 filled stars) · after a click on star 5 the control is 5',
  ]);
  expect(await runCases(cases(page, 1))).toEqual([
    '→ control value "42" (string)',
    '→ control value 42 (number)',
    '→ control value null (object)',
    '→ control value 80 (number)',
    '→ control value true (boolean)',
    '→ control value "a" (string)',
    '→ control value 2 (number)',
  ]);
});

test('cva-methods: who calls the four methods, and when', async ({ page }) => {
  await open(page, 'cva-methods');
  expect(await runCases(cases(page))).toEqual([
    '→ writeValue("Naruto") → setDisabledState(false) → registerOnChange(fn) → registerOnTouched(fn)',
    '→ writeValue("Goku")',
    '→ no calls',
    '→ writeValue("Naruto")',
    '→ onChange("Sasuke") → onTouched() · control "Sasuke", dirty true, touched true',
    '→ setDisabledState(true) → setDisabledState(false)',
    '→ writeValue(null)',
    '→ dirty true (code changed it, not the user) · valueChanges fired 2×',
  ]);
  // live: typing shows up in the log
  await demo(page).getByLabel('Name').first().fill('Itachi');
  await expect(demo(page).locator('pre')).toContainText('onChange("Itachi")');
});

test('star-rating: a ControlValueAccessor with keyboard support', async ({ page }) => {
  await open(page, 'star-rating');
  expect(await runCases(cases(page))).toEqual([
    '→ 0 stars filled · INVALID {"min":{"min":1,"actual":0}}',
    '→ 4 stars filled · VALID · dirty false',
    '→ control 3 · dirty true · touched false',
    '→ value 2 · focus on star 2 · touched while moving false · after leaving true',
    '→ buttons disabled true · form.value {"comment":""}',
    '→ 0 stars filled · control 0 (nonNullable start value)',
    '→ stars() 2 → 4',
  ]);
  // live: the keyboard moves the value
  const first = demo(page).locator('app-review-form app-star-rating').first();
  await first.getByRole('radio', { name: '1 star', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(first.getByRole('radio', { name: '2 stars' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
});

test('toggle-switch: a control without ControlValueAccessor', async ({ page }) => {
  await open(page, 'toggle-switch');
  expect(await runCases(cases(page))).toEqual([
    '→ valueAccessor null · still bound: control false, switch aria-checked "false"',
    '→ control true · dirty true · touched false',
    '→ touched true (from the touch output)',
    '→ aria-checked "true" · dirty false',
    '→ button disabled true · form.value {"terms":false}',
    '→ INVALID {"required":true} → VALID',
    '→ darkMode() true (shown true) → false',
  ]);
  const form = demo(page).locator('app-settings-form');
  await form.getByRole('switch').first().click();
  await expect(form.locator('pre')).toContainText('"newsletter": true');
});

test('cva-validation: rules inside the control, and the NgControl way', async ({ page }) => {
  await open(page, 'cva-validation');
  expect(await runCases(cases(page))).toEqual([
    '→ INVALID {"max":{"max":6,"actual":9}} · the form added no validator itself',
    `→ errors {"min":{"min":1,"actual":0}}: the directive merged the control's validator in`,
    '→ VALID → INVALID {"min":{"min":3,"actual":2}} (registerOnValidatorChange)',
    '→ tickets 1 VALID',
    '→ guests 5 · its own messages: ["Enter 4 or less."]',
    '✗ throws Error: NG0200',
  ]);
});

test('works-everywhere: two controls, four forms APIs', async ({ page }) => {
  await open(page, 'works-everywhere');
  const star = '→ start 2★ · write(4) shows 4★ · click star 1 → model 1 · disabled true';
  const toggle = '→ start false · write(true) shows true · click → model false · disabled true';
  expect(await runCases(cases(page, 0))).toEqual([star, star, star, star]);
  expect(await runCases(cases(page, 1))).toEqual([toggle, toggle, toggle, toggle]);
});
