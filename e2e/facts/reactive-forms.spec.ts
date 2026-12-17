import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 33: what reactive forms did, measured again in production.

const BASE = '/reactive-forms';
const demo = (page: Page) => page.locator('.stage');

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

const cases = (page: Page, index = 0) => demo(page).locator('app-case-list').nth(index);

test('controls-groups: a model in the class, synchronous both ways', async ({ page }) => {
  await open(page, 'controls-groups');
  expect(await runCases(cases(page))).toEqual([
    '→ {"name":"Naruto","email":"","address":{"city":"Pune"}}',
    '→ input shows "Goku" right away',
    '→ right away: email "x@y.in", valid true',
    `→ "Pune" and "Pune" · get('address.town') is null`,
    '→ value {"email":"naruto@example.dev"} · dirty false · touched true',
    // production: a wrong name throws NG01055 (since 22.3); a missing [formGroup] is a dev-only check,
    // so production fails later with a TypeError
    '✗ throws Error: NG01055',
    "✗ throws TypeError: Cannot read properties of null (reading 'addControl')",
  ]);
});

test('form-builder: what reset() goes back to', async ({ page }) => {
  await open(page, 'form-builder');
  expect(await runCases(cases(page))).toEqual([
    '→ value null',
    '→ value "Naruto" · defaultValue "Naruto"',
    '→ value {"name":null,"plan":null}',
    '→ value {"name":"Naruto","plan":"free"}',
    '→ value {"name":"Naruto"}',
    '→ name is a FormControl: true, errors {"required":true}',
    '→ both FormGroup: true · values {"name":"Naruto"} and {"name":"Naruto"}',
    `→ after reset({ name: 'Mikasa' }) {"name":"Mikasa"} · after reset() {"name":"Naruto"}`,
  ]);
});

test('typed-forms: the runtime reasons behind the types', async ({ page }) => {
  await open(page, 'typed-forms');
  await expect(demo(page).locator('.data-table tbody tr')).toHaveCount(8);
  expect(await runCases(cases(page))).toEqual([
    `→ {"name":"Naruto","tags":["angular"]} · age is missing: that's why value is Partial`,
    '→ {"name":"Naruto","age":30,"tags":["angular"]}',
    '→ name "Naruto"',
    '→ age null',
    '→ after add {"email":true,"sms":false} · after remove {"sms":false}',
    '→ undefined: no compile error, the typo shows up at runtime',
  ]);
});

test('set-vs-patch: strict setValue, forgiving patchValue', async ({ page }) => {
  await open(page, 'set-vs-patch');
  expect(await runCases(cases(page))).toEqual([
    '→ value {"name":"Goku","email":"goku@example.dev","role":"admin"} · valueChanges fired 1×',
    '✗ throws Error: NG01002',
    '✗ throws Error: NG01001',
    '→ value {"name":"Goku","email":"naruto@example.dev","role":"viewer"} · valueChanges fired 1×',
    '→ value {"name":"Goku","email":"naruto@example.dev","role":"viewer"} · valueChanges fired 1×',
    '→ value {"name":"Goku","email":"naruto@example.dev","role":"viewer"} · valueChanges fired 0×',
    '→ value {"name":"Naruto","role":"viewer"} · getRawValue() {"name":"Naruto","email":"naruto@example.dev","role":"viewer"}',
    '→ dirty false (only the user makes a form dirty)',
  ]);
  // the live edit form: setValue with a server object throws, patchValue doesn't
  const edit = demo(page).locator('app-user-edit');
  await edit.getByRole('button', { name: 'setValue(server user)' }).click();
  await expect(edit.getByRole('alert')).toHaveText('Threw: NG01001');
  await edit.getByRole('button', { name: 'patchValue({ name })' }).click();
  await expect(edit.getByRole('alert')).toHaveCount(0);
  await expect(edit.locator('#ue-name')).toHaveValue('Mikasa');
});

test('validators: built-in edge cases and runtime changes', async ({ page }) => {
  await open(page, 'validators');
  expect(await runCases(cases(page, 0))).toEqual([
    '→ errors null',
    '→ errors null',
    '→ errors {"required":true}',
    '→ errors {"required":true}',
    '→ errors {"minlength":{"requiredLength":3,"actualLength":2}}',
    '→ errors null',
    '→ errors {"pattern":{"requiredPattern":"^[A-Z]{3}$","actualValue":"ABCD"}}',
    '→ errors null',
    '→ errors {"min":{"min":18,"actual":"17"}}',
    '→ errors null',
    '→ errors null',
    '→ errors {"required":true}',
    '→ errors {"minlength":{"requiredLength":3,"actualLength":2},"pattern":{"requiredPattern":"^[0-9]+$","actualValue":"ab"}}',
  ]);
  expect(await runCases(cases(page, 1))).toEqual([
    '→ status right after VALID · after updateValueAndValidity() INVALID',
    '→ hasValidator false · still INVALID {"minlength":{"requiredLength":3,"actualLength":2}}',
    '→ hasValidator before true · after removing VALID',
    '→ hasValidator(required) true · hasValidator(email) true',
    '→ required gone: true · VALID',
  ]);
  // live: ticking "Business account" makes the company required
  const business = demo(page).locator('app-business-form');
  await expect(business.locator('pre')).toContainText('form valid: true');
  await business.getByLabel('Business account').check();
  await expect(business.locator('pre')).toContainText('form valid: false');
  await business.getByLabel('Business account').uncheck();
  await expect(business.locator('pre')).toContainText('form valid: true');
});

test('custom-validators: simple and factory', async ({ page }) => {
  await open(page, 'custom-validators');
  expect(await runCases(cases(page))).toEqual([
    '→ {"required":true}',
    '→ {"noSpaces":"Use no spaces."}',
    '→ {"forbidden":"\\"ADMIN\\" is reserved."}',
    '→ {"noSpaces":"Use no spaces.","startsWithLetter":"Start with a letter."}',
    '→ true · "Use no spaces."',
    '→ false: each call makes a new function',
    '✗ throws Error: validator crashed',
  ]);
  const form = demo(page).locator('app-username-form');
  await form.locator('#un-username').fill('9 lives');
  await form.locator('#un-username').blur();
  await expect(form.locator('.field-error')).toHaveText(['Use no spaces.', 'Start with a letter.']);
});

test('cross-field: the error lives on the group', async ({ page }) => {
  await open(page, 'cross-field');
  expect(await runCases(cases(page))).toEqual([
    `→ group {"mismatch":"The passwords don't match."} · confirm null · form valid false`,
    '→ group null · confirm {"required":true}',
    '→ group null · valid true',
    '→ after setErrors {"mismatch":true} · after typing null (wiped by its own validation)',
    "→ confirm errors null: a control can't see its siblings with get()",
  ]);
  const form = demo(page).locator('app-password-form');
  await form.locator('#pw-from').fill('2026-12-20');
  await form.locator('#pw-to').fill('2026-12-10');
  await expect(form.locator('#pw-trip-errors')).toHaveText(
    'The end date is before the start date.',
  );
});

test('async-validators: pending, sync first, debounce', async ({ page }) => {
  await open(page, 'async-validators');
  expect(await runCases(cases(page))).toEqual([
    '→ right away PENDING · later INVALID {"taken":"That username is taken."} · statusChanges PENDING → INVALID',
    '→ INVALID {"minlength":{"requiredLength":3,"actualLength":2}} · server requests 0',
    '→ server requests 3 · VALID',
    '→ server requests 1 · VALID',
    '→ valid false · invalid false · pending true',
    "✗ throws TypeError: Cannot read properties of null (reading 'subscribe')", // NG01101 in development
  ]);
  // live: the debounced check, with "Checking…" while pending (a fresh page: the counter restarts)
  await open(page, 'async-validators');
  const form = demo(page).locator('app-signup-async');
  await form.locator('#sa-username').pressSequentially('naruto', { delay: 40 });
  await expect(form.getByText('Checking…')).toBeVisible();
  await form.locator('#sa-username').blur();
  await expect(form.locator('#sa-username-errors')).toHaveText('That username is taken.');
  await expect(form.locator('.note')).toHaveText('requests the server received: 1');
});

test('enable-disable: disabled in the model, not with [disabled]', async ({ page }) => {
  await open(page, 'enable-disable');
  expect(await runCases(cases(page))).toEqual([
    '→ form INVALID → VALID · phone DISABLED, errors null · value {"name":"Naruto"}',
    '→ form DISABLED · valid false, invalid false · value {"name":"Naruto","phone":""}',
    '→ a disabled control still takes values: "99" · after enable VALID {"name":"Naruto","phone":"99"}',
    '→ value "x" · DISABLED',
    '→ control.disabled false · input.disabled false',
    '→ address before blur "" · after blur "MG Road"',
    '→ before: message DISABLED {"address":"","gift":false} · after: message INVALID, input disabled false, value {"address":"","gift":true,"message":""}',
  ]);
  const form = demo(page).locator('app-delivery-form');
  await expect(form.locator('#dl-message')).toBeDisabled();
  await form.getByLabel('This is a gift').check();
  await expect(form.locator('#dl-message')).toBeEnabled();
});

test('value-changes: order, timing and the events stream', async ({ page }) => {
  await open(page, 'value-changes');
  expect(await runCases(cases(page))).toEqual([
    '→ name.value → name.status → form.value → form.status',
    '→ name emitted "Naruto" · form.value.name is still ""',
    '→ emitted 0×: only changes, not the start value',
    '→ undefined: use { initialValue: form.value } or startWith',
    '→ Value({"name":"Naruto","city":"Pune"}) · Status(VALID) · Touched(true) · Pristine(false)',
    '→ Touched(false) · Value({"name":null,"city":null}) · Status(INVALID) · Reset',
    '→ events 0 · but value {"name":"Naruto","city":"Pune"}, status VALID',
    '→ name VALID · form still INVALID, form.value.name ""',
  ]);
  // live: typing quickly sends one request after the pause
  const search = demo(page).locator('app-city-search');
  await search.locator('#cs-search').pressSequentially('pune', { delay: 50 });
  await expect(search.locator('.note')).toHaveText('requests sent: 1');
  await expect(search.locator('.results li').first()).toContainText('Pune');
});

test('form-array: operations, the patchValue trap, tracking controls', async ({ page }) => {
  await open(page, 'form-array');
  expect(await runCases(cases(page))).toEqual([
    '→ ["z","a","c","d"] · length 4',
    '→ ["x","y","z"]: the extra values are dropped',
    '→ ["x","b","c"]',
    '✗ throws Error: NG01002',
    '→ ["a","b","c"] · length 3: reset keeps every control',
    '→ ["p","q"]',
    '→ inputs 4 · phones errors {"tooMany":"At most three phones."} · form valid false',
    '→ inputs 1, the same element kept: true, its id ph-phone-0, value "90000 22222"',
  ]);
});

test('dynamic-json-form: one component, any config', async ({ page }) => {
  await open(page, 'dynamic-json-form');
  expect(await runCases(cases(page))).toEqual([
    '→ {"name":"","email":"","age":"","topic":"Idea","contactMe":false} · valid false · invalid controls: name, email',
    '→ age errors {"min":{"min":18,"actual":16}} · valid false',
    '→ fields 5 → 2 · values ["","10"]',
  ]);
  const form = demo(page).locator('app-dynamic-form');
  await form.getByRole('button', { name: 'Submit' }).click();
  await expect(form.locator('.field-error')).toHaveText([
    'Your name is required.',
    'Email is required.',
  ]);
  await demo(page).getByRole('radio', { name: 'event' }).click();
  await expect(form.locator('input, select')).toHaveCount(2);
});

test('crud-form: reset(record), invalid submits, server errors', async ({ page }) => {
  await open(page, 'crud-form');
  expect(await runCases(cases(page))).toEqual([
    '→ name "Goku" · dirty true · touched true: Goku looks edited already',
    '→ name "Goku" · dirty false · touched false',
    '→ requests ["GET api/users → ok"] · touched true · messages 3 · focus on cr-name',
    `→ saving while waiting true · POST api/users → ok · users 8 → 9 · form after {"name":"","email":"","role":"viewer","city":""} · "Created Mikasa."`,
    `→ PUT api/users/1?fail=500 → 500 · form name still "Renamed", dirty true · "Couldn't save: the server said 500. Your changes are still here."`,
  ]);
  // live: edit the first user and save
  const crud = demo(page).locator('app-users-crud');
  await crud.getByRole('button', { name: 'Edit' }).first().click();
  await expect(crud.locator('.form-title')).toHaveText('Edit user 1');
  await crud.locator('#cr-city').fill('Nagpur');
  await expect(crud.getByText('Unsaved changes')).toBeVisible();
  await crud.getByRole('button', { name: 'Save changes' }).click();
  await expect(crud.locator('.message')).toContainText('Saved');
  await expect(crud.locator('.rows li').first()).toContainText('Nagpur');
});
