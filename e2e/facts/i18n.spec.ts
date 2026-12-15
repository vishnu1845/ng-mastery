import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 48: Internationalization. The site is built in English with @angular/localize; the runtime
// translation lesson loads French and Japanese into the page with loadTranslations().

const BASE = '/i18n';
const demo = (page: Page) => page.locator('.stage');
const cases = (page: Page) => demo(page).locator('app-case-list');
const box = (page: Page, id: string) => demo(page).getByTestId(id);

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, path: string): Promise<void> {
  await page.goto(`${BASE}/${path}`);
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

test('localize: the plural and select messages pick their wording', async ({ page }) => {
  await open(page, 'localize');
  const menu = box(page, 'menu');
  await expect(menu.locator('h4')).toHaveText("Today's ramen");
  await expect(menu.locator('.welcome')).toHaveText('Welcome, Naruto!');
  await expect(menu.locator('.bowls')).toHaveText('One bowl');
  await expect(menu.locator('.broth')).toHaveText('Classic broth');
  await expect(menu.getByRole('button')).toHaveText('Extra noodles');
  await expect(menu.getByRole('button')).toHaveAttribute('title', 'More noodles, please');
  await expect(menu.locator('[i18n]')).toHaveCount(0);

  await demo(page).getByRole('button', { name: '− bowl' }).click();
  await expect(menu.locator('.bowls')).toHaveText('No bowls yet');
  for (let i = 0; i < 3; i++) await demo(page).getByRole('button', { name: '+ bowl' }).click();
  await expect(menu.locator('.bowls')).toHaveText('3 bowls');
  await box(page, 'broth').selectOption('hot');
  await expect(menu.locator('.broth')).toHaveText('Spicy broth');
  await box(page, 'customer').selectOption('Goku');
  await expect(menu.locator('.welcome')).toHaveText('Welcome, Goku!');

  expect(await runCases(cases(page))).toEqual([
    '→ text: "Today\'s ramen" · elements still carrying an i18n attribute: 0',
    '→ No bowls yet · One bowl · 5 bowls',
    '→ Mild broth · Spicy broth · Classic broth',
    '→ 14 messages · custom ids: hello, menuTitle, orderTitle, soupOfTheDay · the rest are numbers like 5729254158603619368',
    '→ 2935952501642421402 · in messages.json: true',
    '→ description changed: same id · meaning changed: new id · no meaning: new id',
    '→ id before: menuTitle · id after: menuTitle · an old translation still matches: true',
    '→ <h4>…</h4> on one line: "Today\'s ramen" · <button> on three lines: " Extra noodles "',
    '→ "Hello Mikasa!" · message: "Hello {$name}!" · without :name: the placeholder is "PH"',
    '→ en-US · $localize.locale: en-US',
    '→ thrown: ReferenceError: $localize is not defined',
  ]);
});

test('locale-pipes: one receipt in any locale', async ({ page }) => {
  await open(page, 'locale-pipes');
  const receipt = box(page, 'receipt');
  await expect(receipt.locator('.date')).toHaveText('Mar 15, 2026, 7:30:00 PM');
  await expect(receipt.locator('.total')).toHaveText('€1,234.50');
  await expect(receipt.locator('.sold')).toHaveText('1,234,567');
  await expect(receipt.locator('.tip')).toHaveText('12.5%');

  await box(page, 'locale').selectOption('fr');
  await box(page, 'currency').selectOption('EUR');
  await expect(receipt.locator('.date')).toHaveText('15 mars 2026, 19:30:00');
  await expect(receipt.locator('.total')).toHaveText('1\u202f234,50\u00a0€');
  await expect(receipt.locator('.sold')).toHaveText('1\u202f234\u202f567');
  await expect(receipt.locator('.tip')).toHaveText('12,5\u00a0%');

  await box(page, 'locale').selectOption('hi');
  await expect(receipt.locator('.sold')).toHaveText('12,34,567');

  expect(await runCases(cases(page))).toEqual([
    '→ en-US, USD · $1,234.50 · 1,234,567 · March 15, 2026',
    '→ en-US: €1,234.50 · fr: 1\u202f234,50\u00a0€ · de: 1.234,50\u00a0€ · ja: €1,234.50 · hi: €1,234.50',
    '→ fr: U+202F, U+00A0 · de: U+00A0',
    '→ en-US: 3/15/26 · fr: 15/03/2026 · de: 15.03.26 · ja: 2026/03/15 · hi: 15/3/26',
    '→ ¥1,235 · ₹1,234.50 · CA$1.00 · $1.00 · CAD1.00',
    '→ en-IN: 1,234,567 · hi: 12,34,567 · Intl en-IN: 12,34,567',
    '→ Angular: 3/15/26 · Intl en-GB: 15/03/2026',
    '→ production build: NG0701',
    '→ production build: NG02100',
    '→ 1\u202f234,50\u00a0$US · 1\u202f234\u202f567 · 15 mars 2026',
    '→ €5.00',
    '→ March 16, 2026',
    '→ the same text in 5 of 5',
  ]);
});

test('runtime-translation: the order card in English, French and Japanese', async ({ page }) => {
  await open(page, 'runtime-translation');
  const order = box(page, 'order');
  await expect(order.locator('h4')).toHaveText('Your order');
  await expect(order.locator('.who')).toHaveText('Mikasa ordered 2 bowls.');
  await expect(order.locator('.total')).toHaveText('Total: €19.00');
  await expect(order.locator('.status')).toHaveText('Ready in 8 minutes');
  await demo(page).getByRole('button', { name: '+ bowl' }).click();
  await expect(order.locator('.who')).toHaveText('Mikasa ordered 3 bowls.');
  await expect(order.locator('.status')).toHaveText('Ready in 12 minutes');

  expect(await runCases(cases(page))).toEqual([
    '→ "Prêt dans 8 minutes" · after clearTranslations(): "Ready in 8 minutes"',
    '→ "Soup of the day" · console.warn: "No translation found for "soupOfTheDay" ("Soup of the day")."',
    '→ "Ready in 8 minutes" · console.warn: "There is a placeholder name mismatch with the translation provided for the message "4286811962782233590" ("Ready in {$minutes} minutes"). The translation contains a placeholder with name minute, which does not exist in the message."',
    '→ A: Votre commande · A again: Votre commande · B: Your order',
    '→ まだありません · 1杯 · 5杯',
    '→ new app: fr · this site (already running): en-US',
    '→ <app-order-card ngskiphydration=""> · ngskiphydration: true',
  ]);

  await box(page, 'languages').getByRole('link', { name: 'Français' }).click();
  await expect(page).toHaveURL(/\/i18n\/runtime-translation\?lang=fr$/);
  await expect(order.locator('h4')).toHaveText('Votre commande');
  await expect(order.locator('.who')).toHaveText('Mikasa a commandé 2 bols.');
  await expect(order.locator('.total')).toHaveText(/^Total\s:\s19,00\s€$/);
  await expect(order.locator('.status')).toHaveText('Prêt dans 8 minutes');
  await expect(order).toHaveAttribute('lang', 'fr');

  await box(page, 'languages').getByRole('link', { name: '日本語' }).click();
  await expect(page).toHaveURL(/\/i18n\/runtime-translation\?lang=ja$/);
  await expect(order.locator('h4')).toHaveText('ご注文');
  await expect(order.locator('.who')).toHaveText('Mikasaさんの注文：2杯');
  await expect(order.locator('.total')).toHaveText('合計：€19.00');
  await expect(order.locator('.status')).toHaveText('8分でできあがり');
});

test('rtl: the logical row mirrors, the physical row does not', async ({ page }) => {
  await open(page, 'rtl');
  const card = demo(page).getByTestId('card');
  const x = async (selector: string) => (await card.locator(selector).boundingBox())!.x;
  await expect(card).toHaveAttribute('dir', 'ltr');
  await expect(card.locator('.reader')).toHaveText('Directionality says: ltr');
  expect(await x('.logical .avatar')).toBeLessThan(await x('.logical .price'));

  await demo(page).getByRole('button', { name: 'Switch to right-to-left' }).click();
  await expect(card).toHaveAttribute('dir', 'rtl');
  await expect(card.locator('.reader')).toHaveText('Directionality says: rtl');
  await expect(demo(page).getByRole('button', { name: 'Switch to left-to-right' })).toBeVisible();
  expect(await x('.logical .avatar')).toBeGreaterThan(await x('.logical .price'));
  // Flex items follow dir in both rows; only the physical stripe (border-left) stays put
  await expect(card.locator('.logical')).toHaveCSS('border-right-width', '4px');
  await expect(card.locator('.physical')).toHaveCSS('border-left-width', '4px');

  expect(await runCases(cases(page))).toEqual([
    '→ ltr: ltr · rtl: rtl',
    '→ ltr: left 16, right 0 · rtl: left 0, right 16',
    '→ ltr: left 16, right 0 · rtl: left 16, right 0',
    '→ ltr: left of the second · rtl: right of the second',
    '→ ltr: left 0, right 180 · rtl: left 180, right 0',
    '→ with Dir: Directionality says: rtl · without: Directionality says: ltr',
    '→ events: rtl, ltr',
    expect.stringMatching(
      /^→ browser: rtl · CDK: Directionality says: (ltr|rtl) \(navigator\.language is [\w-]+\)$/,
    ),
    '→ first read: rtl · after the change: rtl',
    "→ getLocaleDirection('ar'): rtl · Intl: ar rtl, he rtl, fa rtl, ur rtl, en ltr, ja ltr",
    '→ ar: Angular 1,234.5, Intl 1,234.5 · ar-EG: Angular 1,234.5, Intl ١٬٢٣٤٫٥',
  ]);
});
