import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 35: what Signal Forms did, measured again in production.

const BASE = '/signal-forms';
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

test('basic-form: the model is the form value, synchronous binding, no classes', async ({
  page,
}) => {
  await open(page, 'basic-form');
  expect(await runCases(cases(page))).toEqual([
    '→ "Naruto" · same object as the model: true',
    '→ city "Suna" · new root object true · new address object true · old object still "Konoha"',
    '→ model().name "Sasuke"',
    '→ before "Konoha" · after "Suna"',
    '→ form novalidate true · input name "ng.formN.name", required true, ng-* classes (none)',
    '→ default prevented (no page reload): true',
  ]);
  // live: typing updates the model readout
  const profile = demo(page).locator('app-profile-form');
  await profile.locator('#sp-name').fill('Kakashi');
  await expect(profile.locator('pre')).toContainText('"name": "Kakashi"');
});

test('validation: built-in rules: edge cases, messages, native attributes', async ({ page }) => {
  await open(page, 'validation');
  expect(await runCases(cases(page))).toEqual([
    '→ errors []',
    '→ errors [{"kind":"required"}]',
    '→ errors []',
    '→ errors []',
    '→ errors []',
    '→ errors [{"kind":"minLength"}]',
    '→ errors []',
    '→ errors []',
    '→ errors []',
    '→ errors [{"kind":"min"}]',
    '→ errors [{"kind":"required","message":"Pick a username."}]',
    '→ errors []',
    '→ username: required= minlength=3 maxlength=12 · age: min=18 max=120',
    '→ age field [{"kind":"min","message":"You must be 18 or older."}] · root errors() 0, errorSummary() 3',
  ]);
});

test('custom-validate: validate(), valueOf() and validateTree()', async ({ page }) => {
  await open(page, 'custom-validate');
  expect(await runCases(cases(page))).toEqual([
    '→ errors [{"kind":"noSpaces","message":"Use no spaces."}]',
    '→ errors [{"kind":"reserved","message":"\\"ADMIN\\" is reserved."}]',
    '→ errors [{"kind":"noSpaces","message":"Use no spaces."}]',
    '→ errors [{"kind":"required"}]',
    '→ confirm [{"kind":"mismatch","message":"The passwords don\'t match."}] · password [] · root valid false',
    '→ confirm errors now []: re-checked because it read password',
    '→ to [{"kind":"dateRange","message":"Return before departure."}] · group errors() 0 · group errorSummary() 1',
  ]);
});

test('field-state: state signals, bubbling, reset keeps the model', async ({ page }) => {
  await open(page, 'field-state');
  expect(await runCases(cases(page))).toEqual([
    '→ email: valid false, touched false, dirty false · root: valid false, touched false, dirty false',
    '→ email: valid false, touched false, dirty false · root: valid false, touched false, dirty false',
    '→ email: valid false, touched true, dirty false · root: valid false, touched true, dirty false',
    '→ email: valid false, touched false, dirty true · root: valid false, touched false, dirty true',
    '→ email: valid true, touched false, dirty false · root: valid true, touched false, dirty false',
    '→ email: valid false, touched true, dirty false · root: valid false, touched true, dirty false',
    '→ email: valid true, touched false, dirty false · root: valid true, touched false, dirty false · model email still "x@y.in"',
    '→ getError → kind "required", fieldTree is contact.email: true · errors() ["required"]',
    '→ focus on #fs-email',
  ]);
});

test('conditional-logic: hidden, applyWhen, disabled with reasons, readonly', async ({ page }) => {
  await open(page, 'conditional-logic');
  expect(await runCases(cases(page))).toEqual([
    '→ address hidden true · street errors 0 · fieldset rendered false · valid true',
    '→ address hidden false · street errors ["required"] · valid false',
    '→ disabled true · reasons ["Tick \\"gift\\" first."] · input.disabled true · errors 0',
    '→ disabled true · order().value().giftMessage "Happy birthday"',
    '→ disabled false · errors ["required"]',
    '→ readonly() true · input.readOnly true · disabled false · model coupon after a forced input event "HACKED"',
  ]);
  // live: shipping shows the address, gift enables the message
  const order = demo(page).locator('app-order-form');
  await expect(order.locator('fieldset')).toHaveCount(0);
  await order.locator('#co-delivery').selectOption('ship');
  await expect(order.locator('fieldset')).toHaveCount(1);
  await expect(order.locator('#co-message')).toBeDisabled();
  await order.getByLabel('This is a gift').check();
  await expect(order.locator('#co-message')).toBeEnabled();
});

test('arrays: applyEach, model-driven add and remove, stable field identity', async ({ page }) => {
  await open(page, 'arrays');
  expect(await runCases(cases(page))).toEqual([
    '→ length 2 · [1] "Sakura" · rendered rows 2',
    '→ rows 3 · new item errors ["Every member needs a name."] · valid false',
    '→ members errors ["At most four members."]',
    '→ model [{"name":"Sai","role":"Medic"}] · the same input element kept true · the same field tree now at [0]: true',
  ]);
  // live: add a member, the new row is required
  const team = demo(page).locator('app-team-form');
  await team.getByRole('button', { name: 'Add member' }).click();
  await expect(team.locator('.member')).toHaveCount(3);
  await expect(team.locator('pre')).toContainText('valid: false');
});

test('async-submit: validateHttp, debounce, submit() and server errors', async ({ page }) => {
  await open(page, 'async-submit');
  expect(await runCases(cases(page))).toEqual([
    '→ model "" · 350 ms: model "Naruto Uzumaki", pending true · 1 s: pending false, errors ["taken"]',
    '→ valid true · errors []',
    '→ returned false · action calls 0 · touched name true, email true',
    '→ submitting during true · returned true · after false · "Registered Rock Lee (id 9)."',
    '→ returned false · email errors ["server: That email is already registered."] · after editing the email []',
    '→ action calls 1 · "Registered Neji Hyuga (id 10)."',
  ]);
  // live: a fresh page, a taken name, then a successful registration
  await open(page, 'async-submit');
  const register = demo(page).locator('app-register-form');
  await register.locator('#rg-name').fill('Naruto Uzumaki');
  await register.locator('#rg-name').blur();
  await expect(register.locator('#rg-name-errors')).toHaveText('That name is taken.', {
    timeout: 5000,
  });
  await register.locator('#rg-name').fill('Might Guy');
  await register.locator('#rg-email').fill('guy@example.dev');
  await register.getByRole('button', { name: 'Register' }).click();
  await expect(register.getByRole('status').last()).toContainText('Registered Might Guy', {
    timeout: 5000,
  });
});

test('custom-control: a FormValueControl gets its state from [formField]', async ({ page }) => {
  await open(page, 'custom-control');
  expect(await runCases(cases(page))).toEqual([
    '→ value ["angular"] · errors [] · required true · disabled false · touched false',
    '→ model tags ["angular","signals"] · field dirty true',
    '→ value [] · errors ["minLength"] · required true · disabled false · touched true · message "Add at least one tag."',
    '→ value ["angular","a","b","c"] · errors ["maxLength"] · required true · disabled false · touched false',
    '→ value ["angular"] · errors [] · required true · disabled true · touched false · entry box disabled true',
  ]);
});

test('reactive-interop: SignalFormControl, compatForm, NG_STATUS_CLASSES, extractValue', async ({
  page,
}) => {
  await open(page, 'reactive-interop');
  expect(await runCases(cases(page))).toEqual([
    '→ {"name":"Naruto","age":17} VALID → name \'\' → INVALID, name errors {"required":{"kind":"required"}}',
    '→ right away "Naruto" · after change detection "Itachi" · group valueChanges 1×',
    '→ contact().value().phone is a FormControl: true · contact.phone().value() "" · extractValue(contact).phone is a FormControl: false · valid false',
    '→ contact.phone().value() "98220 11111" · contact valid true',
    '→ classes "ng-untouched ng-pristine ng-invalid"',
    '→ {"city":"Suna"}: only what changed, ready for a PATCH',
  ]);
});

test('forms-compared: the same form three ways', async ({ page }) => {
  await open(page, 'forms-compared');
  expect(await runCases(cases(page))).toEqual([
    '→ template-driven: {} | reactive: {"email":""} | signal forms: {"email":"","nickname":"Kyuubi"}',
    '→ template-driven: {"email":""} | reactive: {"email":""} | signal forms: {"email":"","nickname":"Kyuubi"}',
    '→ template-driven: {"required":true} | reactive: {"required":true} | signal forms: [{"kind":"required"}]',
    '→ template-driven: {"email":"naruto@example.dev"} | reactive: {"email":"naruto@example.dev"} | signal forms: {"email":"naruto@example.dev","nickname":"Kyuubi"}',
    '→ template-driven: ng-untouched ng-pristine ng-invalid | reactive: ng-untouched ng-pristine ng-invalid | signal forms: (none)',
    '→ template-driven: {"email":null} | reactive: {"email":""} | signal forms: {"email":"naruto@example.dev","nickname":"Kyuubi"}',
  ]);
});
