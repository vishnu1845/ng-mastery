import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 32: what template-driven forms did, measured again in production.

const BASE = '/template-driven-forms';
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
    await expect(result).toBeVisible({ timeout: 5000 });
    results.push((await result.innerText()).trim());
  }
  return results;
}

test('three-approaches: the model is late in template-driven forms only', async ({ page }) => {
  await open(page, 'three-approaches');
  expect(await runCases(cases(page))).toEqual([
    '→ right away {}, classes ng-untouched ng-pristine ng-valid · after a microtask {"email":""}, classes ng-untouched ng-pristine ng-invalid · form novalidate: true',
    '→ right away {"email":""}, classes ng-untouched ng-pristine ng-invalid · after a microtask {"email":""}, classes ng-untouched ng-pristine ng-invalid · form novalidate: true',
    '→ right away {"email":""}, classes (none) · after a microtask {"email":""}, classes (none) · form novalidate: true',
    '→ template-driven true · reactive true · signal forms true (model {"email":"naruto@example"})',
  ]);
  // Signal Forms add no ng-* classes, so only the first two turn red
  for (const id of ['#td-email', '#rf-email', '#sf-email']) {
    await demo(page).locator(id).fill('x');
    await demo(page).locator(id).blur();
  }
  await expect(demo(page).locator('#td-email')).toHaveClass(/ng-invalid/);
  await expect(demo(page).locator('#rf-email')).toHaveClass(/ng-invalid/);
  await expect(demo(page).locator('#sf-email')).not.toHaveClass(/ng-/);
});

test('ng-model: late registration, missing and duplicate names', async ({ page }) => {
  await open(page, 'ng-model');
  expect(await runCases(cases(page))).toEqual([
    '→ right away {} · after a microtask {"name":"Naruto","city":""}',
    '→ name() is "Goku" · f.value {"name":"Goku","city":""}',
    '→ right after detectChanges "Naruto" · after a microtask "Mikasa"',
    '→ no error · f.value {"":""}', // production: the NG01352 check is development-only
    '→ one shared FormControl: true · the second input still shows "" · f.value {"city":"Pune"}',
    '→ works · city is "Goa"',
  ]);
});

test('model-group: nested values, and a child component cut off from the form', async ({
  page,
}) => {
  await open(page, 'model-group');
  expect(await runCases(cases(page))).toEqual([
    `→ f.value {"name":"Naruto","address":{"city":"Pune","pin":"4110"}} · f.valid false · address valid false · f.form.get('address.pin').errors {"pattern":{"requiredPattern":"^[0-9]{6}$","actualValue":"4110"}}`,
    '→ f.value {"name":""} · f.valid true · console warnings: 0',
    '→ f.value {"name":"","city":""} · f.valid false · console warnings: 0',
  ]);
});

test('html-validation: the edge cases of the built-in validators', async ({ page }) => {
  await open(page, 'html-validation');
  expect(await runCases(cases(page))).toEqual([
    '→ errors null',
    '→ errors null',
    '→ errors {"minlength":{"requiredLength":3,"actualLength":2}}',
    '→ errors {"maxlength":{"requiredLength":5,"actualLength":7}}',
    '→ errors {"pattern":{"requiredPattern":"^[A-Z]{3}$","actualValue":"ABCD"}}',
    '→ errors null',
    '→ errors {"email":true}',
    '→ errors null',
    '→ errors {"max":{"max":10,"actual":11}}',
    '→ attributes: novalidate, class · browser checkValidity() false (fields are empty and one is required)',
  ]);
  // real typing: the browser itself stops at maxlength
  await demo(page).locator('#v-maxlength').pressSequentially('abcdefg');
  await expect(demo(page).locator('#v-maxlength')).toHaveValue('abcde');
  // a required checkbox must be checked
  const terms = demo(page).locator('#v-terms');
  await terms.check();
  await expect(terms.locator('..').locator('code')).toContainText('errors: null');
  await terms.uncheck();
  await expect(terms.locator('..').locator('code')).toContainText('"required": true');
});

test('error-messages: when each rule shows messages; submit focuses the first error', async ({
  page,
}) => {
  await open(page, 'error-messages');
  expect(await runCases(cases(page))).toEqual([
    "→ on load 3 · left Name empty 3 · typed 'a' in Email 3 · pressed Create account 3",
    "→ on load 0 · left Name empty 0 · typed 'a' in Email 1 · pressed Create account 1",
    "→ on load 0 · left Name empty 1 · typed 'a' in Email 1 · pressed Create account 1",
    "→ on load 0 · left Name empty 1 · typed 'a' in Email 1 · pressed Create account 3",
  ]);
  const form = demo(page).locator('app-signup-form');
  await form.getByRole('button', { name: 'Create account' }).click();
  await expect(form.locator('.field-error')).toHaveText([
    'Name is required.',
    'Email is required.',
    'Password is required.',
  ]);
  await expect(form.locator('#su-name')).toBeFocused();
  await expect(form.locator('#su-name')).toHaveAttribute('aria-invalid', 'true');
  await form.locator('#su-name').fill('Naruto');
  await form.locator('#su-email').fill('naruto@example.dev');
  await form.locator('#su-password').fill('longenough');
  await form.getByRole('button', { name: 'Create account' }).click();
  await expect(form.locator('.created')).toHaveText('Account created for Naruto.');
  await form.getByRole('button', { name: 'Clear' }).click();
  await expect(form.locator('.created')).toHaveCount(0);
  await expect(form.locator('#su-name')).toHaveValue('');
});

test('control-states: touched on blur, dirty for good, submitted on the form', async ({ page }) => {
  await open(page, 'control-states');
  expect(await runCases(cases(page))).toEqual([
    '→ INVALID · touched false · dirty false · f.value {"name":""} · f.submitted false',
    '→ INVALID · touched false · dirty false · f.value {"name":""} · f.submitted false',
    '→ INVALID · touched true · dirty false · f.value {"name":""} · f.submitted false',
    '→ INVALID · touched false · dirty true · f.value {"name":""} · f.submitted false',
    '→ VALID · touched false · dirty false · f.value {"name":"Goku"} · f.submitted false',
    '→ INVALID · touched false · dirty false · f.value {"name":""} · f.submitted true',
    '→ DISABLED · touched false · dirty false · f.value {"name":""} · f.submitted false',
  ]);
});

test('css-classes: states bubble up; only the form gets ng-submitted', async ({ page }) => {
  await open(page, 'css-classes');
  const same = (classes: string) => `→ input: ${classes} | fieldset: ${classes} | form: ${classes}`;
  expect(await runCases(cases(page))).toEqual([
    same('ng-untouched ng-pristine ng-invalid'),
    same('ng-pristine ng-invalid ng-touched'),
    same('ng-untouched ng-dirty ng-valid'),
    '→ input: ng-untouched ng-pristine ng-invalid | fieldset: ng-untouched ng-pristine ng-invalid | form: ng-untouched ng-pristine ng-invalid ng-submitted',
    same('ng-untouched ng-pristine'),
  ]);
});

test('ng-model-options: updateOn change, blur and submit', async ({ page }) => {
  await open(page, 'ng-model-options');
  expect(await runCases(cases(page))).toEqual([
    '→ change "abc" valid · blur "" invalid · submit "" invalid',
    '→ change "abc" valid · blur "abc" valid · submit "" invalid',
    '→ change "abc" valid · blur "" invalid · submit "abc" valid',
  ]);
});

test('custom-validators: sync first, async pending and cancelled, cross-field on the group', async ({
  page,
}) => {
  await open(page, 'custom-validators');
  expect(await runCases(cases(page))).toEqual([
    '→ errors {"noSpaces":"Use no spaces."} · server checks 0',
    '→ right away PENDING, classes ng-untouched ng-dirty ng-pending · later INVALID {"taken":"That username is taken."}',
    '→ server checks started 5 · answers used 1 · VALID',
    '→ group errors {"mismatch":"The passwords don\'t match."} · confirm field errors null',
  ]);
  // the live form updates when the async answer arrives (zoneless, no user event)
  const form = demo(page).locator('app-account-form');
  await form.locator('#ac-username').fill('admin');
  await expect(form.getByText('Checking…')).toBeVisible();
  await expect(form.getByText('Checking…')).toHaveCount(0, { timeout: 2000 });
  await form.locator('#ac-username').blur();
  await expect(form.locator('#ac-username-errors')).toHaveText('That username is taken.');
});

test('reset: reset() keeps submitted, resetForm() clears it, values become null', async ({
  page,
}) => {
  await open(page, 'reset');
  expect(await runCases(cases(page))).toEqual([
    '→ f.value {"name":null,"city":null} · name() null · submitted true · touched false · dirty false · form classes ng-untouched ng-submitted ng-pristine ng-invalid',
    '→ f.value {"name":null,"city":null} · name() null · submitted false · touched false · dirty false · form classes ng-untouched ng-pristine ng-invalid',
    '→ f.value {"name":"Naruto","city":"Pune"} · name() "Naruto" · submitted false · touched false · dirty false · form classes ng-untouched ng-valid ng-pristine',
    '→ f.value {"name":null,"city":null} · name() null · submitted false · touched false · dirty false · form classes ng-untouched ng-pristine ng-invalid',
  ]);
});
