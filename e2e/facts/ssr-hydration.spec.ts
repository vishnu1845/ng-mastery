import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 40: SSR, SSG & hydration, measured on the production server.

const BASE = '/ssr-hydration';
const demo = (page: Page) => page.locator('.stage');
const cases = (page: Page) => demo(page).locator('app-case-list');
const box = (page: Page, id: string) => demo(page).getByTestId(id);

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`${BASE}/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** Clicks every case, in order, and returns each result's text. */
async function runCases(scope: Locator, timeout = 15000): Promise<string[]> {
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

test('rendering-modes: SSG keeps its build-time HTML, SSR renders per request, CSR sends an empty shell', async ({
  page,
}) => {
  await open(page, 'rendering-modes');
  await demo(page).getByRole('button', { name: 'CSR', exact: true }).click();
  await expect(box(page, 'source')).toContainText('nothing: <app-root> is empty');
  await demo(page).getByRole('button', { name: 'SSG', exact: true }).click();
  await expect(box(page, 'source')).toContainText('Rendered on the server');

  expect(await runCases(cases(page))).toEqual([
    '→ production build: ng-server-context "ssg" · in the HTML: "server" · same time in both responses: true',
    '→ production build: ng-server-context "ssr" · in the HTML: "server" · same time in both responses: false',
    '→ production build: ng-server-context "(none)" · the content in the HTML: false · <app-root> children: 0',
    '→ the page appears, rendered on the "browser"',
    '→ the same element now says "browser": the browser took the page over',
  ]);
});

test('how-this-app-renders: prerendered pages, a CSR login page and a real 404', async ({
  page,
}) => {
  await open(page, 'how-this-app-renders');
  await demo(page).getByRole('button', { name: '/no-such-page', exact: true }).click();
  await expect(box(page, 'answer')).toContainText('404');

  expect(await runCases(cases(page))).toEqual([
    '→ SSG (prerendered) · the lesson title in the HTML: "How this site renders: a case study"',
    '→ production build: SSG (prerendered) · <h1> "Signal"',
    '→ CSR (<body ngcm>) · page content in the HTML: false',
    '→ production build: status 404 · <h1> "This page doesn\'t exist"',
    '→ elements with an ngh attribute: true · <script id="ng-state">: true · its __nghData__ entries: true',
    '→ production build: 200 · Cache-Control "public, max-age=31536000"',
    '→ production build: ngDevMode is off, no hydration stats',
  ]);
});

test('browser-only-code: no window on the server, afterNextRender runs in the browser only', async ({
  page,
}) => {
  await open(page, 'browser-only-code');
  await demo(page)
    .getByRole('button', { name: 'Compare the server HTML with the browser' })
    .click();
  await expect(box(page, 'compare')).toContainText('not measured');
  await expect(box(page, 'compare')).toContainText('400px');

  expect(await runCases(cases(page))).toEqual([
    '→ platform server · typeof window undefined · localStorage: skipped on the server · width: not measured',
    expect.stringMatching(
      /^→ platform browser · typeof window object · localStorage: \d+ keys · width: 400px$/,
    ),
    '→ server "/ssr-hydration/browser-only-code/probe" · browser "/ssr-hydration/browser-only-code/probe"',
    '→ status 200 · the page text in the HTML: (not in the HTML)',
    '→ "The window is Npx wide": the browser renders the part the server skipped',
  ]);
});

test('hybrid-routes: prerendered params, Server and Client fallbacks, 404 and 503', async ({
  page,
}) => {
  await open(page, 'hybrid-routes');
  await demo(page).getByRole('button', { name: 'Ask the server for each URL' }).click();
  await expect(box(page, 'answers')).toContainText('503 · SSR', { timeout: 10000 });

  expect(await runCases(cases(page))).toEqual([
    '→ production build: 200 · SSG · "Keyboard"',
    '→ 200 · SSR · "Headset"',
    '→ 404 · SSR · "No product 99"',
    '→ production build: deals/1: 200 · SSG · "Keyboard" · deals/2: 200 · CSR · "(not in the HTML)"',
    '→ 503 · Retry-After "120" · SSR',
  ]);
});

test('seo-meta: title, description and canonical in the server HTML; updateTag never duplicates', async ({
  page,
}) => {
  await open(page, 'seo-meta');
  await demo(page).getByRole('link', { name: 'Mouse' }).click();
  await expect(box(page, 'head')).toContainText('Mouse | NgMastery');
  await demo(page).getByRole('link', { name: 'Close the product' }).click();
  // The site's own tags take over again: the lesson's description
  await expect(box(page, 'head')).toContainText('Search engines and link previews');

  expect(await runCases(cases(page))).toEqual([
    '→ <title> "Mouse | NgMastery" · description "A light wireless mouse with a two-month battery." · og:title "Mouse" · canonical /ssr-hydration/seo-meta/products/2',
    '→ 1: updateTag() replaced the default',
    '→ title "Monitor | NgMastery" · description "A 27-inch 4K monitor with a stand that rotates." · canonical links: 1 · /ssr-hydration/seo-meta/products/3',
    '→ product tags gone: true · og:title "SEO: Title, Meta and canonical links | SSR, SSG & Hydration | NgMastery" · canonical links: 1 · /ssr-hydration/seo-meta',
    '→ addTag ×2: 2 tags · updateTag ×2: 1 tag',
    '→ "SEO: Title, Meta and canonical links | SSR, SSG & Hydration | NgMastery"',
  ]);
});

test('hydration-event-replay: DOM reused, mismatches unchecked in production, early clicks replayed', async ({
  page,
}) => {
  await open(page, 'hydration-event-replay');
  await demo(page).getByRole('button', { name: 'Load the page' }).click();
  await expect(box(page, 'status')).toContainText('Hydrated', { timeout: 10000 });

  expect(await runCases(cases(page))).toEqual([
    '→ <p> reused: true · <button> reused: true',
    '→ <p> reused: false · <button> reused: false: thrown away and created again',
    '→ "Likes: 1": the listener is attached',
    '→ production build: no check · the element stays a <p>',
    '→ <app-like-counter ngh="…">: true · <button jsaction="click:;"> · the event-capture script inline: true',
    '→ right after the click: "Likes: 0" · after hydration: "Likes: 1": the click was replayed',
  ]);
});

test('incremental-hydration: real HTML on the server, code only when the trigger fires', async ({
  page,
}) => {
  await open(page, 'incremental-hydration');
  await demo(page).getByRole('button', { name: 'Load the page' }).click();
  await expect(demo(page).locator('iframe.frame')).toBeVisible();

  expect(await runCases(cases(page))).toEqual([
    '→ hydrate on interaction: "hydrate on interaction: 0 likes" · plain @defer: "Placeholder of a plain @defer", its content: false',
    '→ production build: interaction box hydrated: false · like-box chunk loaded: false',
    '→ hydrated · like-box chunk loaded: true · "hydrate on interaction: 1 likes": the click was replayed',
    '→ hydrated: false · "hydrate never: 0 likes": it stays static HTML',
    '→ before: hydrated false · after scrolling: hydrated true',
    '→ "hydrate on interaction" block rendered without a click: true · "hydrate never" block rendered: true',
    '→ production build: ngDevMode is off',
  ]);
});

test('transfer-cache: the browser reuses the server response until the app is stable', async ({
  page,
}) => {
  await open(page, 'transfer-cache');
  await demo(page).getByRole('button', { name: 'Load the page fresh' }).click();
  await expect(demo(page).locator('iframe.frame')).toBeVisible();

  expect(await runCases(cases(page))).toEqual([
    '→ products: "Studio Headphones, Wireless Earbuds, Bluetooth Speaker" · cached responses in ng-state: 1 (api/products?page=1&limit=3)',
    '→ backend calls in the browser: 1: only the transferCache: false request',
    '→ backend calls: 1 → 2: the cache only answers until the app is stable',
    '→ the number in the page is "lucky" in ng-state too: true',
    "→ the server's number from ng-state: true: no new random number in the browser",
  ]);
});

test('skip-hydration: only the skipped widget is rebuilt; mismatch checks are dev-only', async ({
  page,
}) => {
  await open(page, 'skip-hydration');
  await demo(page).getByRole('button', { name: 'Hydrate with ngSkipHydration' }).click();
  await expect(box(page, 'result')).toContainText('no error · <h3> reused: true');

  expect(await runCases(cases(page))).toEqual([
    '→ production build: no check: the extra <span> just stays',
    '→ no error · <h3> reused: true · widget host reused: true · widget <p> reused: false',
    '→ no error · <h3> reused: true · widget host reused: true · widget <p> reused: false',
    '→ production build: no error, the attribute is ignored',
    '→ the browser parses the server HTML as <table class="stats"><tbody><tr><td>Mikasa</td></tr></tbody></table> · production build: no check',
    '→ production build: ngDevMode is off',
  ]);
});

test('pending-tasks: the server waits for tracked work only', async ({ page }) => {
  await open(page, 'pending-tasks');
  await demo(page).getByRole('button', { name: 'pendingTasks.add()', exact: true }).click();
  await expect(box(page, 'log')).toContainText('task added → isStable: false');
  await demo(page).getByRole('button', { name: 'remove() the task', exact: true }).click();
  await expect(box(page, 'log')).toContainText('task removed → isStable: true');

  expect(await runCases(cases(page))).toEqual([
    '→ setTimeout: "Loading…" · pendingTasks.run: "Ready" · httpResource: "5 products"',
    '→ isStable while the task is open: false · after remove(): true',
    '→ isStable right after: false · whenStable() resolved after the function: true',
    '→ isStable before it emits: false · after: true',
    '→ false · the server would wait for it until its own timeout',
  ]);
});
