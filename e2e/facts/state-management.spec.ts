import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 38: state management (signals, BehaviorSubject, NgRx Store, SignalStore), measured in production.

const BASE = '/state-management';
const demo = (page: Page) => page.locator('.stage');
const cases = (page: Page) => demo(page).locator('app-case-list');
const box = (page: Page, id: string) => demo(page).getByTestId(id);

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

test('state-types: local resets, shared survives, the URL keeps the sort, one shared request', async ({
  page,
}) => {
  await open(page, 'state-types');
  const local = box(page, 'local');
  const shared = box(page, 'shared');
  await local.getByRole('button', { name: /Likes/ }).first().click();
  await shared.getByRole('button', { name: /Likes/ }).first().click();
  await expect(local.getByRole('button', { name: /Likes/ }).first()).toHaveText('Likes: 1');
  await expect(shared.getByRole('button', { name: /Likes/ }).nth(1)).toHaveText('Likes: 1');
  await local.getByRole('button', { name: 'Hide them' }).click();
  await local.getByRole('button', { name: 'Show them' }).click();
  await expect(local.getByRole('button', { name: /Likes/ }).first()).toHaveText('Likes: 0');
  await expect(shared.getByRole('button', { name: /Likes/ }).first()).toHaveText('Likes: 1');
  await box(page, 'url').getByRole('button', { name: 'Sort by price' }).click();
  await expect(page).toHaveURL(/sort=price/);
  await expect(box(page, 'sort')).toHaveText('price');
  await expect(box(page, 'server').locator('li')).toHaveCount(4);

  expect(await runCases(cases(page))).toEqual([
    '→ before: "Likes: 3" · a new component: "Likes: 0"',
    '→ before: "Likes: 3" · a new component: "Likes: 3"',
    '→ the second shows "Likes: 1"',
    '→ "10 products" and "10 products" · 2 requests',
    '→ "10 products" and "10 products" · 1 request',
    '→ /shop?sort=price: "Sorted by price" · /shop: "Sorted by name"',
  ]);
});

test('signal-service-store: three components, one store; asReadonly, computed, in-place mutation', async ({
  page,
}) => {
  await open(page, 'signal-service-store');
  const add = box(page, 'products').getByRole('button', { name: 'Add Keyboard' });
  await add.click();
  await add.click();
  await expect(box(page, 'badge')).toHaveText('2 items · $98.00');
  await expect(box(page, 'cart')).toContainText('2 × Keyboard');

  expect(await runCases(cases(page))).toEqual([
    '→ 2 lines · count 3 · total $123.00',
    "→ 'set' in items: false · 'update' in items: false",
    '→ 10 reads · the total was computed 2 times',
    '→ the array has 2 lines · total still $49.00: true',
    '→ root (@Service): same store true · providers on the component: same store false',
    '→ the new app starts with: 1 × Keyboard',
  ]);
});

test('behavior-subject-store: current value, distinctUntilChanged, a leak, toSignal', async ({
  page,
}) => {
  await open(page, 'behavior-subject-store');
  await box(page, 'products').getByRole('button', { name: 'Add Mouse' }).click();
  await expect(box(page, 'badge')).toHaveText('1 items · $25.00');
  await box(page, 'cart').getByRole('button', { name: 'Remove' }).click();
  await expect(box(page, 'cart')).toContainText('The cart is empty.');

  expect(await runCases(cases(page))).toEqual([
    '→ it gets [2] at once, without waiting',
    "→ 'next' in state$: false · instanceof Subject: false",
    '→ state$ emitted 4 times · count$ (distinctUntilChanged) emitted 2 times: [0, 1]',
    '→ values after destroy: no unsubscribe 3 · takeUntilDestroyed 0',
    '→ before: 0 · after: 1 (no async pipe, no subscribe)',
  ]);
});

test('ngrx-actions-reducers: dispatch, the action log, a frozen state only in development', async ({
  page,
}) => {
  await open(page, 'ngrx-actions-reducers');
  await box(page, 'dispatch').getByRole('button', { name: 'addItem(Keyboard)' }).click();
  await box(page, 'dispatch').getByRole('button', { name: 'applyCoupon(SAVE10)' }).click();
  await expect(box(page, 'action-log')).toContainText('[Cart] Add Item');
  await expect(box(page, 'action-log')).toContainText('[Cart] Apply Coupon');
  await expect(box(page, 'total')).toHaveText('$49.00');
  await expect(box(page, 'state')).toContainText('1 × Keyboard');

  expect(await runCases(cases(page))).toEqual([
    '→ a plain object: { type: "[Cart] Add Item", product: { id: 1, … } } · the group has: addItem, removeItem, applyCoupon, clear',
    '→ already 1 line: 1 × Keyboard (dispatch runs the reducer synchronously)',
    '→ the cart state is the same object: true',
    '→ new object: true · the old state still has 0 lines · the new one 1',
    '→ reducers that received "[Cart] Add Item": cart, user',
    '→ production: no error · the line was pushed, and the store has 2 lines without any action',
  ]);
});

test('ngrx-selectors: memoized projectors, select emits on change, selectSignal', async ({
  page,
}) => {
  await open(page, 'ngrx-selectors');
  const add = box(page, 'dispatch').getByRole('button', { name: 'Add Keyboard' });
  await add.click();
  await add.click();
  await expect(box(page, 'count')).toHaveText('2');
  await expect(box(page, 'total')).toHaveText('$98.00');
  await box(page, 'dispatch').getByRole('button', { name: 'Apply SAVE10' }).click();
  await expect(box(page, 'total')).toHaveText('$88.20');

  expect(await runCases(cases(page))).toEqual([
    '→ selectCartState, selectLines, selectCoupon, selectCount, selectSubtotal, selectTotal',
    '→ 5 reads: the projector ran 1 time · new coupon, same lines: 0 more runs',
    '→ 5 states (with the first) · select emitted 3 times: [0, 1, 2]',
    '→ total() $98.00 → $88.20 (a signal: no subscribe, no async pipe)',
    '→ $88.20',
  ]);
});

test('ngrx-effects: load, switchMap cancels, catchError, dispatch false, a dead effect', async ({
  page,
}) => {
  await open(page, 'ngrx-effects');
  await box(page, 'actions').getByRole('button', { name: 'Load products' }).click();
  await expect(box(page, 'products').locator('li')).toHaveCount(3);
  await expect(box(page, 'action-log')).toContainText('[Products] Load Success');
  await box(page, 'actions').getByRole('button', { name: 'Load (server error)' }).click();
  await expect(box(page, 'products')).toContainText('error: 500 Forced 500 error');
  await expect(box(page, 'actions')).toContainText('Toast: 500 Forced 500 error');

  expect(await runCases(cases(page))).toEqual([
    '→ @ngrx/effects/init → [Products] Load → [Products] Load Success',
    '→ 2 requests sent · 1 Load Success (the first request was cancelled)',
    '→ [Products] Load → [Products] Load Failure → [Products] Load → [Products] Load Success · 3 products',
    '→ actions: [Products] Load → [Products] Load Failure · it wrote "Toast: 500 Forced 500 error" and dispatched nothing',
    '→ 10 errors reached the ErrorHandler · 11 requests · the good load: nothing (the effect is dead)',
  ]);
});

test('ngrx-entity: ids + entities, sorted, duplicates ignored, upsert, update, DevTools', async ({
  page,
}) => {
  await open(page, 'ngrx-entity');
  const list = box(page, 'list');
  await list.getByRole('button', { name: 'addOne(Monitor)' }).click();
  await list.getByRole('button', { name: 'addOne(Keyboard)' }).click();
  await expect(list.locator('p.row').first()).toContainText('Keyboard · $49.00');
  await list.getByRole('button', { name: '−10%' }).first().click();
  await expect(list.locator('p.row').first()).toContainText('Keyboard · $44.10');
  await expect(box(page, 'json')).toContainText('"entities"');

  expect(await runCases(cases(page))).toEqual([
    '→ {"ids":[],"entities":{},"selectedId":null}',
    '→ ids: [1, 3, 2] · entities keys: [1, 2, 3]',
    '→ name: "Keyboard" · total: 1 · same state object: true',
    '→ name: "Keyboard Pro" · total: 1',
    '→ new objects: Mouse · ids array reused: true',
    '→ selectAll: [Keyboard, Mouse] · selectTotal: 2',
    '→ extension: not installed · the store still works: selectTotal 1',
    "→ throws: Devtools 'maxAge' cannot be less than 2, got 1",
  ]);
});

test('ngrx-signal-store: computed, rxMethod search, protection only in TypeScript', async ({
  page,
}) => {
  await open(page, 'ngrx-signal-store');
  await box(page, 'cart').getByRole('button', { name: 'Add Keyboard' }).click();
  await expect(box(page, 'count')).toHaveText('1');
  await box(page, 'cart').getByRole('button', { name: 'Apply SAVE10' }).click();
  await expect(box(page, 'total')).toHaveText('$44.10');
  await box(page, 'search').getByRole('searchbox').fill('phone');
  await expect(box(page, 'search').locator('li')).toHaveText([
    'Studio Headphones',
    'Phone Pro',
    'Phone Lite',
  ]);

  expect(await runCases(cases(page))).toEqual([
    "→ a function (a signal): store.lines() is [] · 'set' in store.lines at runtime: true",
    '→ count 3 · total $123.00 → $110.70',
    '→ same lines array: true · getState(store) keys: lines, coupon, query, results',
    '→ 1 request: GET api/products?page=1&limit=3&q=phone · 3 results',
    '→ at runtime, coupon() is now "HACK"',
    '→ production: no error · lines has 2 items, but count() still says 1',
    '→ same store: false · hooks: onInit, onInit, onDestroy, onDestroy',
  ]);
});

test('facade: one widget, two stores, a fake in tests', async ({ page }) => {
  await open(page, 'facade');
  await box(page, 'ngrx').getByRole('button', { name: 'Add Keyboard' }).click();
  await expect(box(page, 'ngrx').getByTestId('summary')).toHaveText('1 items · $49.00');
  await expect(box(page, 'signal').getByTestId('summary')).toHaveText('0 items · $0.00');
  await box(page, 'signal').getByRole('button', { name: 'Add Mouse' }).click();
  await expect(box(page, 'signal').getByTestId('summary')).toHaveText('1 items · $25.00');

  expect(await runCases(cases(page))).toEqual([
    '→ 3 items · $123.00',
    '→ 3 items · $123.00',
    '→ the widget shows "7 items · $123.45" · Store in the app: none',
    '→ the component called add() · the store got: [Cart] Add Item',
  ]);
});

test('choosing: the decision helper, and the same cart four ways', async ({ page }) => {
  await open(page, 'choosing');
  const picker = box(page, 'picker');
  await picker.getByRole('button', { name: 'No' }).click();
  await picker.getByRole('button', { name: 'No' }).click();
  await picker.getByRole('button', { name: 'Yes' }).click();
  await expect(picker.getByTestId('pick')).toHaveText('A signal in the component');
  await picker.getByRole('button', { name: 'Start again' }).click();
  for (let i = 0; i < 5; i++) await picker.getByRole('button', { name: 'No' }).click();
  await expect(picker.getByTestId('pick')).toHaveText('A service with signals');

  expect(await runCases(cases(page))).toEqual([
    '→ 3 items · $123.00',
    '→ 3 items · $123.00',
    '→ 3 items · $123.00 · and a log of 3 actions to replay',
    '→ 3 items · $123.00',
  ]);
});
