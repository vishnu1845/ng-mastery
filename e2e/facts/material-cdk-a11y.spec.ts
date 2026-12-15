import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 49: Angular Material, CDK & Accessibility. Material themes and components, CDK overlays and
// drag and drop, Angular Aria and the CDK a11y helpers, measured in the production build. Dialogs,
// snack bars and the live announcer wait real time (150-200 ms), so this spec runs in "timing".

const BASE = '/material-cdk-a11y';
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

const background = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).backgroundColor);

test('material-setup: one theme, palettes, density and a token override', async ({ page }) => {
  await open(page, 'material-setup');
  const card = box(page, 'card');
  const order = card.getByRole('button', { name: 'Order' });
  // The theme is its own stylesheet, already linked in the prerendered page
  await expect(page.locator('link#material-theme')).toHaveAttribute('href', 'material-theme.css');

  await demo(page).getByRole('radio', { name: 'light' }).click();
  await expect.poll(() => background(order)).toBe('rgb(0, 92, 187)');
  await demo(page).getByRole('radio', { name: 'rose' }).click();
  await expect.poll(() => background(order)).toBe('rgb(186, 0, 92)');
  await demo(page).getByRole('radio', { name: '-2' }).click();
  await expect.poll(() => order.evaluate((element) => element.offsetHeight)).toBe(32);
  await demo(page).getByLabel('Override one token').check();
  await expect.poll(() => background(order)).toBe('rgb(230, 81, 0)');

  expect(await runCases(cases(page))).toEqual([
    '→ Material 22.2.7 · CDK 22.2.7',
    '→ light-dark(#005cbb, #abc7ff)',
    '→ light: rgb(0, 92, 187) · dark: rgb(171, 199, 255)',
    '→ 165 variables · 49 colors as light-dark() pairs',
    '→ azure rgb(0, 92, 187) · rose rgb(186, 0, 92) · cyan rgb(0, 106, 106)',
    '→ 0: button 40px, field 56px · -1: button 36px, field 52px · -2: button 32px, field 48px · -3: button 28px, field 44px',
    '→ without: 68px, input min-height 36px · with the reset: 56px, input min-height 0px',
    '→ background: rgba(0, 0, 0, 0) · --mat-sys-primary: ""',
    '→ Order: rgb(230, 81, 0) · Cancel: rgba(0, 0, 0, 0)',
    '→ size 14px, line height 20px, weight 400, family "Geist Variable"',
    '→ default: animations on (reduced motion: false) · disabled: animations off',
    "→ production build: Cannot read properties of undefined (reading 'controlType')",
  ]);
});

test('material-components: sort, filter, a dialog with a form, a snack bar with Undo', async ({
  page,
}) => {
  await open(page, 'material-components');
  const roster = box(page, 'roster');
  const names = roster.locator('td.mat-column-name');
  const last = roster.getByTestId('last');

  await roster.getByRole('button', { name: 'Missions' }).click();
  await expect(names).toHaveText(['Itachi', 'Rock Lee', 'Sasuke', 'Sakura']);
  await roster.getByRole('button', { name: 'Missions' }).click();
  await expect(names).toHaveText(['Kakashi', 'Gaara', 'Temari', 'Shikamaru']);
  await roster.getByTestId('filter').fill('sand');
  await expect(names).toHaveText(['Gaara', 'Temari']);
  await roster.getByTestId('filter').fill('');

  // Escape (a real key press has keyCode 27) closes with no result
  await roster.getByRole('button', { name: 'Add ninja' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('Name')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(last).toHaveText('Last: dialog closed with no result');
  await expect(roster.getByRole('button', { name: 'Add ninja' })).toBeFocused();

  await roster.getByRole('button', { name: 'Add ninja' }).click();
  await dialog.getByLabel('Name').fill('Li');
  await dialog.getByLabel('Name').blur();
  await expect(dialog.locator('mat-error')).toHaveText('At least 3 letters');
  await dialog.getByLabel('Name').fill('Neji');
  await dialog.getByRole('button', { name: 'Add' }).click();
  await expect(last).toHaveText('Last: added Neji');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(last).toHaveText('Last: undid Neji');

  expect(await runCases(cases(page))).toEqual([
    '→ role="dialog", aria-modal="false" · <app-root> aria-hidden: true, overlay container: null · after close: <app-root> aria-hidden: null',
    '→ open: input[formcontrolname=name] · closed: back on the button that opened it: true',
    '→ Escape: "undefined" · backdrop: "undefined" · close(value): {"name":"Mikasa"}',
    '→ key only: still open · with keyCode: closed, afterClosed gave "undefined"',
    '→ still open: true · events seen: keydown Escape, backdropClick',
    '→ no panelClass: rgb(255, 255, 255) · app-material: rgb(18, 19, 22)',
    "→ hasBackdrop: true, disableClose: false, autoFocus: 'first-tabbable', restoreFocus: true, ariaModal: false, closeOnNavigation: true",
    '→ untouched: no error · touched: "A name is required" · "Li": "At least 3 letters" · "Lee": no error',
    "→ duration: 0 (stays until dismissed), politeness: 'polite', position: bottom center",
    '→ at once: aria-live="polite" holds "" · 200ms later: aria-live="polite" holds "Added Neji Undo"',
    '→ on screen: 1 · first: {"dismissedByAction":false} · second: {"dismissedByAction":true}',
    '→ Kakashi 1141, Gaara 87, Temari 66',
    '→ table: 9, 10, 100 · Array.sort(): 10, 100, 9',
    "→ 'ka': Kakashi, Shikamaru · 'sand': Gaara, Temari",
    '→ default label: "1 – 9 of 9" · pages of 4: "1 – 4 of 9", "9 – 9 of 9" · empty: "0 of 0"',
  ]);
});

test('cdk-overlay: a connected dropdown in the top layer', async ({ page }) => {
  await open(page, 'cdk-overlay');
  const picker = box(page, 'picker');
  const trigger = picker.getByRole('button', { name: /^Toppings/ });

  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.cdk-overlay-popover')).toHaveAttribute('popover', 'manual');
  await expect(picker.getByTestId('side')).toHaveText('Last opened: below the button');
  await page.getByRole('button', { name: 'Nori' }).click();
  await expect(trigger).toHaveText('Toppings: Nori');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');

  await trigger.click();
  await expect(page.getByRole('button', { name: 'Menma' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.cdk-overlay-popover')).toHaveCount(0);

  expect(await runCases(cases(page))).toEqual([
    '→ host: popover="manual", :popover-open true · inside .cdk-overlay-container: true, a child of <body>: true',
    "→ popover attribute: null · in the top layer: false · relies on the container's z-index: 1000",
    "→ hasBackdrop: false, backdropClass: 'cdk-overlay-dark-backdrop', scrollStrategy is NoopScrollStrategy: true, disposeOnNavigation: false",
    '→ top: below · bottom: above',
    '→ top: 40px · centered (left and right gaps within 1px): true',
    '→ popover: inside the host · usePopover false: before the host',
    '→ after the inside click: 0 · after the outside click: 1',
    '→ <html> has cdk-global-scrollblock while open: true · after close: false',
    '→ attached before: true · after one scroll event: false',
    '→ the second one: true · the first one: false',
    '→ right after the origin button: true · inside .cdk-overlay-container: false',
    '→ host still in the page: false · .cdk-overlay-container still in <body>: true',
  ]);
});

test('cdk-drag-drop: a real mouse drag between lanes, and the keyboard way', async ({ page }) => {
  await open(page, 'cdk-drag-drop');
  const board = box(page, 'board');
  const queued = board.getByTestId('queued');
  const cooking = board.getByTestId('cooking');
  const last = board.getByTestId('last');

  // A real drag, in small steps: Miso from Queued into Cooking (the mouse needs it on screen)
  await board.scrollIntoViewIfNeeded();
  const from = (await queued.getByText('Miso (Naruto)').boundingBox())!;
  const to = (await cooking.boundingBox())!;
  await page.mouse.move(from.x + 20, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 30, from.y + from.height / 2 + 10, { steps: 5 });
  await page.mouse.move(to.x + 30, to.y + to.height - 10, { steps: 20 });
  await page.mouse.up();
  await expect(last).toHaveText(/^Last move: Miso \(Naruto\) to cooking, position \d$/);
  await expect(cooking.locator('li')).toHaveCount(2);

  // The keyboard alternative: the → button
  await board.getByRole('button', { name: 'Move Shoyu (Sakura) to cooking' }).press('Enter');
  await expect(last).toHaveText('Last move: Shoyu (Sakura) to cooking, position 1');
  await expect(queued.locator('li')).toHaveCount(1);

  expect(await runCases(cases(page))).toEqual([
    '→ names: Sasuke, Sakura, Naruto · returns: undefined · same array: true',
    '→ Sasuke, Sakura, Naruto · then Sakura, Sasuke, Naruto',
    '→ move: [Shoyu] [Shio,Miso] · copy: [Miso,Shoyu] [Shio,Miso]',
    '→ after 2px: dragging false · after 40px: dragging true, preview popover-open true, placeholder left in the list true · dropped: from 0 to 1, distance y 40px',
    '→ dragging: false · dropped: false',
    '→ tabIndex: -1, focusable: false · after ArrowDown, Space, Enter: dragging false, order Naruto, Sasuke, Sakura',
    '→ list: cdk-drop-list · item: cdk-drag',
  ]);
});

test('angular-aria: a listbox and tabs driven by the keyboard', async ({ page }) => {
  await open(page, 'angular-aria');
  const counter = box(page, 'counter');
  const order = counter.getByTestId('order');

  await counter.getByRole('option', { name: 'Shoyu' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(order).toHaveText('Your bowl: Miso');
  await expect(counter.getByRole('option', { name: 'Miso' })).toBeFocused();
  await page.keyboard.press('ArrowDown'); // Shio is sold out: focus moves, the choice stays
  await expect(order).toHaveText('Your bowl: Miso');
  await page.keyboard.press('t');
  await expect(order).toHaveText('Your bowl: Tonkotsu');
  await expect(counter.getByRole('option', { name: 'Tonkotsu' })).toHaveAttribute(
    'aria-selected',
    'true',
  );

  await counter.getByRole('tab', { name: 'Menu' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(counter.getByRole('tab', { name: 'Hours' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(counter.getByRole('tabpanel')).toContainText('Every day, 11:00 to 22:00');

  expect(await runCases(cases(page))).toEqual([
    '→ listbox: role="listbox", aria-orientation="vertical", aria-multiselectable="false", tabindex -1 · options: role="option", tabindex 0 -1 -1 -1, aria-disabled on Shio: true',
    '→ active Miso, value [miso] → active Shio, value [miso] → active Tonkotsu, value [tonkotsu]',
    '→ Home: active Shoyu, value [shoyu] · ArrowUp: active Tonkotsu, value [tonkotsu] · ArrowDown: active Shoyu, value [shoyu]',
    '→ ArrowDown: active Miso, value [] · Space: active Miso, value [miso]',
    '→ "t": active Tonkotsu, value [tonkotsu] · "m": active Tonkotsu, value [tonkotsu]',
    '→ roving: listbox tabindex -1, options -1 0 -1 -1, aria-activedescendant → nothing · activedescendant: listbox tabindex 0, options -1 -1 -1 -1, aria-activedescendant → Miso',
    '→ active Miso, value [shoyu, miso] · Ctrl+A: active Miso, value [shoyu, miso, tonkotsu]',
    '→ classes: "" · display: list-item, cursor: auto, background: rgba(0, 0, 0, 0) · hooks to style: data-active, aria-selected, aria-disabled',
    '→ aria-selected true false false · aria-controls ⇄ aria-labelledby all linked: true · panels shown/content, inert/empty, inert/empty',
    '→ selected menu: panels shown/content, inert/empty, inert/empty · selected hours: panels inert/empty, shown/content, inert/empty',
  ]);
});

test('accessibility: the keyboard skips the div, focus stays trapped, the announcer speaks', async ({
  page,
}) => {
  await open(page, 'accessibility');
  const desk = box(page, 'desk');
  const log = desk.getByTestId('log');

  await desk.getByTestId('div-order').click();
  await expect(log).toHaveText('Last order: placed with the div');
  // Shift+Tab from the confirm button reaches the real button, then skips the div
  await desk.getByRole('button', { name: 'Confirm the order…' }).focus();
  await page.keyboard.press('Shift+Tab');
  await expect(desk.getByTestId('button-order')).toBeFocused();
  await expect(desk.getByTestId('origin')).toHaveText('Focused by: keyboard');
  await page.keyboard.press('Enter');
  await expect(log).toHaveText('Last order: placed with the button');
  await page.keyboard.press('Shift+Tab');
  await expect(desk.getByTestId('div-order')).not.toBeFocused();
  await expect(desk.getByTestId('button-order')).not.toBeFocused();
  await expect(page.locator('.cdk-live-announcer-element')).toHaveText(
    'Order placed with the button',
  );

  await desk.getByRole('button', { name: 'Confirm the order…' }).click();
  const yes = desk.getByRole('button', { name: 'Yes, send it' });
  await expect(yes).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(yes).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(yes).toHaveCount(0);

  expect(await runCases(cases(page))).toEqual([
    '→ div: tabIndex -1, focused false · button: tabIndex 0, focused true',
    '→ tabbable: button, div tabindex=0, a href · focusable, not tabbable: div tabindex=-1 · neither: disabled, div, a, no href, <input type=hidden>, hidden',
    '→ aria-live="polite", aria-atomic="true" · at once: "" · later: "Order placed for Naruto" · size 1×1px, display block',
    '→ aria-live="assertive" · then aria-live="polite" with "Fire is out" · one region for both: true',
    '→ keyboard: cdk-focused cdk-keyboard-focused · mouse: cdk-focused cdk-mouse-focused · program: cdk-focused cdk-program-focused',
    '→ anchors: 2 (tabindex 0) · first: Yes · after the last: Yes',
    '→ aria-describedby points to: "Shio is sold out" · its box: cdk-describedby-message-container cdk-visually-hidden, a child of <body>: true',
  ]);
});
