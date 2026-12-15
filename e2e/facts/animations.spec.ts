import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 47: Animations. Real CSS animations measured in the page (300 ms each), view transitions
// in a small second app with its own router, and the old @angular/animations engine in its own app.

const BASE = '/animations';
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

const ABOUT_300 = 'the animation (about 300 ms)';

test('animate-enter-leave: classes while the animation runs, then removed', async ({ page }) => {
  await open(page, 'animate-enter-leave');
  const toast = box(page, 'toast');
  await toast.getByRole('button', { name: 'Show a toast' }).click();
  await expect(toast.locator('p.toast')).toHaveClass(/toast-in/);
  await expect(toast.locator('p.toast')).not.toHaveClass(/toast-in/);
  await toast.getByRole('button', { name: 'Hide the toast' }).click();
  await expect(toast.locator('p.toast')).toHaveClass(/toast-out/);
  await expect(toast.locator('p.toast')).toHaveCount(0);

  expect(await runCases(cases(page))).toEqual([
    `→ class fade-in right after the render: true · removed after ${ABOUT_300}`,
    `→ right after the render: in the DOM: true, class fade-out: true · removed after ${ABOUT_300}`,
    '→ in the DOM right after the render: true · removed after one frame',
    `→ slideOut() calls: 1 · removed after ${ABOUT_300}`,
    "→ removed after the default timeout (about 4000 ms): the component's provider is ignored",
    '→ removed after the timeout (about 300 ms)',
    '→ the div is still in the DOM: true · removed after the child animation (about 300 ms)',
    `→ first: class="box grow-in" · after kind.set('fade-in'): class="box fade-in"`,
    '→ called: 1 time(s) · event.target: p.box',
  ]);
});

test('list-animations: track decides which row animates', async ({ page }) => {
  await open(page, 'list-animations');
  const queue = box(page, 'queue');
  const rows = queue.locator('li');
  await expect(rows).toHaveText(['#1 Naruto', '#2 Goku', '#3 Mikasa']);
  await queue.getByRole('button', { name: 'Serve the first' }).click();
  await expect(queue.locator('li.order-out')).toHaveText('#1 Naruto');
  await expect(rows).toHaveText(['#2 Goku', '#3 Mikasa']);
  await queue.getByRole('button', { name: 'Add 3' }).click();
  await expect(rows).toHaveCount(5);
  await expect(queue.locator('li.order-in')).toHaveCount(0);

  expect(await runCases(cases(page))).toEqual([
    '→ during: Naruto, (Goku), Mikasa, Sasuke · after: Naruto, Mikasa, Sasuke · Naruto kept its <li>: true',
    '→ during: Naruto, Mikasa, Sasuke, (Sasuke) · after: Naruto, Mikasa, Sasuke',
    '→ rows animating: Naruto (in) · same <li> elements, moved: true · Sasuke, Mikasa, Goku, Naruto',
    '→ rows animating: 0',
    '→ during: Zoro, Alice, (Mikasa), (Sasuke) · entering: 0',
    '→ delays: 0.24s, 0.3s, 0.36s · all done after about 660 ms (300 + 6 × 60)',
    '→ during: (Naruto), (Goku), (Mikasa), (Sasuke), No orders · after: No orders',
  ]);
});

test('view-transitions: the router wraps navigations in startViewTransition', async ({ page }) => {
  await open(page, 'view-transitions');
  const dishes = box(page, 'dishes');
  await dishes.getByRole('link', { name: 'Shoyu ramen' }).click();
  await expect(dishes.locator('.page')).toHaveText('Shoyu ramen');
  await expect(page).toHaveURL(`${BASE}/view-transitions`);
  await dishes.getByRole('link', { name: 'Back to the menu' }).click();
  await expect(dishes.locator('.page')).toHaveText('Menu');

  expect(await runCases(cases(page))).toEqual([
    '→ startViewTransition() calls: 0',
    '→ startViewTransition() calls: 3 (the first navigation too)',
    '→ startViewTransition() calls: 2',
    '→ / → /dish/3, a ViewTransition: true · /dish/3 → /, a ViewTransition: true',
    '→ when it starts: Menu · updateCallbackDone: Shoyu ramen · finished after about 250 ms (the browser default)',
    '→ navigation resolved: true · screen: Shoyu ramen · production build: console.error calls: 0',
    '→ transitions: 2 · the first one: skipped (AbortError) · screen: Tonkotsu ramen · production build: console.error calls: 0',
    '→ navigation resolved: true · screen: Shoyu ramen · transitions: 0',
  ]);
});

test('legacy-animations: the old engine needs root providers', async ({ page }) => {
  await open(page, 'legacy-animations');
  const legacy = box(page, 'legacy');
  await legacy.getByRole('button', { name: 'Show a toast' }).click();
  await expect(legacy.locator('.events')).toHaveText('(@toast.done): void → null, 300 ms', {
    timeout: 5000,
  });
  await legacy.getByRole('button', { name: 'Hide the toast' }).click();
  await expect(legacy.locator('.events')).toHaveText(
    '(@toast.done): null → void, 250 ms · void → null, 300 ms',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ production build: ErrorHandler got: nothing · thrown: nothing · on screen: true',
    '→ Web Animations running on the <p>: 1 · (@toast.done): void → null, 300 ms',
    '→ still in the DOM: true · removed after the animation (about 250 ms) · last (@toast.done): null → void, 250 ms',
    '→ on screen: true · animations run: 0 · (@toast.done) events: 0 · ErrorHandler got: nothing',
    '→ in the DOM after hiding: false · (@toast.done): void → null, 0 ms',
    '→ in the DOM after hiding: false · (@toast.done): void → null, 0 ms',
  ]);
});
