import { expect, Page, test } from '@playwright/test';

// TOPIC 15: the numbers the notes quote, measured again in the real build.
// Every test opens a fresh page, so the instance counters (#1, #2…) start from zero.

const demo = (page: Page) => page.locator('.stage');

test('create-service: new gives one calculator each, inject() shares one', async ({ page }) => {
  await page.goto('/services-di/create-service');
  const stage = demo(page);

  await expect(stage.locator('app-price-tag-new .mono')).toHaveText([
    'uses PriceCalculator #1',
    'uses PriceCalculator #2',
  ]);
  await expect(stage.locator('app-price-tag .mono')).toHaveText([
    'uses PriceCalculator #3',
    'uses PriceCalculator #3',
  ]);
  await expect(stage.locator('app-price-tag .item').first()).toHaveText('Ramen bowl: ₹590');

  // useClass swaps the calculator, the PriceTag code stays the same
  await stage.getByRole('checkbox').check();
  const sale = stage.locator('app-sale-section');
  await expect(sale.locator('.item').first()).toHaveText('Ramen bowl: ₹472');
  await expect(sale.locator('.mono').first()).toHaveText('uses FestivalPriceCalculator #1');
});

test('service-decorator: which declarations need a provider', async ({ page }) => {
  await page.goto('/services-di/service-decorator');
  const rows = demo(page).locator('tbody tr');

  await expect(rows.nth(0)).toContainText('✓ WithService #1');
  await expect(rows.nth(0)).toContainText('✓ WithService #2');
  await expect(rows.nth(1)).toContainText('✗ NG0201');
  await expect(rows.nth(3)).toContainText('✗ NG0201');
  await expect(rows.nth(4)).toContainText('✗ NG0201');
  await expect(rows.nth(5)).toContainText('{"apiUrl":"/api/v2","retries":3}');
  await expect(rows.nth(5)).toContainText('✓ {}');
});

test('inject-vs-constructor: all three styles get the same instance', async ({ page }) => {
  await page.goto('/services-di/inject-vs-constructor');
  const stage = demo(page);

  await expect(stage.locator('.cards .mono')).toHaveText(Array(3).fill('GreetingStore #1'));
  await stage.getByLabel("The store's greeting").fill('hi');
  await expect(stage.locator('.cards')).toContainText('HI');
});

test('singleton: the store outlives its widgets and navigation', async ({ page }) => {
  await page.goto('/services-di/singleton');
  const stage = demo(page);
  const like = stage.getByRole('button', { name: '♥ Like' });

  await like.click();
  await like.click();
  await expect(stage.locator('app-like-button .mono')).toHaveText('LikeButton #1 → LikeStore #1');

  await stage.getByRole('button', { name: 'Destroy and recreate both widgets' }).click();
  await expect(stage.locator('app-like-button .mono')).toHaveText('LikeButton #2 → LikeStore #1');
  await expect(stage.locator('app-like-total')).toContainText('2 likes in total');

  // Leave the lesson inside the app, then come back
  await page
    .getByRole('link', { name: /Component-level providers/ })
    .first()
    .click();
  await expect(page).toHaveURL('/services-di/component-providers');
  await page.goBack();
  await expect(stage.locator('app-like-button .mono')).toHaveText('LikeButton #3 → LikeStore #1');
  await expect(stage.locator('app-like-total')).toContainText('2 likes in total');
});

test('component-providers: one store per room, destroyed with it', async ({ page }) => {
  await page.goto('/services-di/component-providers');
  const stage = demo(page);
  const lists = stage.locator('app-message-list .mono');

  await expect(lists).toHaveText([
    'list → MessageStore #2',
    'list → MessageStore #3',
    'list → MessageStore #1',
  ]);
  await expect(
    stage.locator('app-chat-room').first().locator('app-message-input .mono'),
  ).toHaveText('input → MessageStore #2');

  await stage.getByRole('button', { name: 'Remove the last room' }).click();
  await expect(stage.locator('.destroyed')).toContainText('MessageStore #3');

  await stage.getByRole('button', { name: 'Add a room' }).click();
  await expect(lists.nth(1)).toHaveText('list → MessageStore #4');
});

test('shared-state: two components, one API call', async ({ page }) => {
  await page.goto('/services-di/shared-state');
  const stage = demo(page);

  await expect(stage.locator('app-own-user-list .title')).toContainText('my API calls: 1');
  await expect(stage.locator('app-own-user-count .title')).toContainText('my API calls: 1');
  await expect(stage.locator('.caption strong')).toHaveText('1');

  const count = stage.locator('app-store-user-count');
  await expect(count).toContainText('8 users');
  await stage
    .getByRole('button', { name: /^Remove / })
    .first()
    .click();
  await expect(count).toContainText('7 users');
  await expect(stage.locator('app-own-user-count')).toContainText('8 users');

  await stage.getByRole('button', { name: 'Reload from the API' }).click();
  await expect(stage.locator('.caption strong')).toHaveText('2');
});
