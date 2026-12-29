import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 41: Compilation & build process, measured on the production build.
// Sizes, hashes and minified names change with every code change: they are matched loosely.

const BASE = '/build-compilation';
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

test('build-pipeline: decorators and types are gone, unused exports are dropped, dev mode is off', async ({
  page,
}) => {
  await open(page, 'build-pipeline');
  await demo(page)
    .getByRole('button', { name: 'Show the source and what the browser got' })
    .click();
  await expect(demo(page).locator('pre.source').last()).toContainText('ɵcmp');

  expect(await runCases(cases(page))).toEqual([
    '→ 26 lines · decorator: true · types like input<number>: true · comments: true',
    '→ in chunk-[hash].js · decorator: false · static ɵcmp: true · template is a function: true · types: false',
    expect.stringMatching(
      /^→ production build: \d+ lines · comments kept: false · PriceTag\.name at runtime: "[\w$]{1,3}"$/,
    ),
    '→ false: tree shaking left it out',
    '→ production build: false · undefined',
    '→ production build: inline <style>: true · styles file loaded later (media="print"): true',
  ]);
});

test('aot-vs-jit: the compiler is not in the page, JIT gives the same definition as AOT', async ({
  page,
}) => {
  await open(page, 'aot-vs-jit');
  expect(await runCases(cases(page))).toEqual([
    '→ selector: app-greeting-card · template: function · decls: 3 · vars: 2',
    '→ production build: false',
    expect.stringMatching(
      /^→ production build: downloaded 1 file, \d+\.\d\d kB · compiler loaded: true$/,
    ),
    '→ decls: 3 · vars: 2 · same as the AOT definition: true · calls ɵɵdomElementStart, ɵɵtext, ɵɵdomElementEnd, ɵɵdefineComponent, ɵɵconditionalCreate, ɵɵadvance, ɵɵtextInterpolate1, ɵɵconditional',
    '→ no error · the code reads ctx.nmae(), which fails only when it runs',
    '→ threw: Errors during JIT compilation of template for JitCard: Unexpected closing tag "div".',
  ]);
});

test('aot-vs-jit: the live JIT playground shows generated code and compiler errors', async ({
  page,
}) => {
  await open(page, 'aot-vs-jit');
  await demo(page).getByRole('button', { name: 'Compile (JIT)' }).click();
  await expect(box(page, 'status')).toContainText('decls: 3 · vars: 2', { timeout: 30000 });
  await expect(box(page, 'generated')).toContainText(
    "ɵɵtextInterpolate1('Hello, ',ctx.name(),'!')",
  );

  await box(page, 'template').fill('<p>Hello</div>');
  await demo(page).getByRole('button', { name: 'Compile (JIT)' }).click();
  await expect(box(page, 'error')).toContainText('Unexpected closing tag "div"');
  await expect(box(page, 'generated')).toHaveCount(0);
});

test('esbuild-vite: the application builder, and no Vite in production', async ({ page }) => {
  await open(page, 'esbuild-vite');
  await expect(box(page, 'sources')).toContainText('build output');

  expect(await runCases(cases(page))).toEqual([
    '→ ng build: @angular/build:application · ng serve: @angular/build:dev-server · outputMode: server',
    '→ production build: <script src="/@vite/client">: false',
    "→ production build: no vite/deps file · Angular is inside the build's own chunks",
    '→ production build: main: hash A–Z and 0–9 only (esbuild) · some chunk hashes have lowercase letters (Rolldown): true',
    expect.stringMatching(/^→ production build: \d+ files · from Vite: 0$/),
  ]);
});

test('output-hashing: hashed names, a one-year cache, and an unhashed favicon cached for a year', async ({
  page,
}) => {
  await open(page, 'output-hashing');
  await demo(page)
    .getByRole('button', { name: /Cache-Control header/ })
    .click();
  await expect(box(page, 'files')).toContainText('main-[hash].js');
  await expect(box(page, 'files')).toContainText('public, max-age=31536000');

  expect(await runCases(cases(page))).toEqual([
    '→ production: all · development: (not set: "none")',
    '→ production build: main-[hash].js · styles-[hash].css',
    '→ production build: chunks hashed: true · fonts: media/…-[hash].woff2',
    '→ favicon.svg: never hashed (public files are copied as they are) · Cache-Control: public, max-age=31536000',
    '→ production build: script: public, max-age=31536000 · page: public, max-age=0, must-revalidate',
    expect.stringMatching(
      /^→ production build: \d+ import\(\) calls with a hashed chunk name: a changed chunk gets a new name, so main changes too$/,
    ),
  ]);
});

test('budgets: the initial bundle checked with the CLI rules and messages', async ({ page }) => {
  await open(page, 'budgets');
  await expect(box(page, 'initial')).toContainText(/\d+\.\d\d kB/);
  await expect(box(page, 'verdict')).toHaveText('no warning, no error');
  await box(page, 'max-warning').fill('1kB');
  await expect(box(page, 'verdict')).toContainText(
    '▲ [WARNING] bundle initial exceeded maximum budget. Budget 1.00 kB was not met by',
  );
  await box(page, 'max-error').fill('2kB');
  await expect(box(page, 'verdict')).toContainText(
    '✘ [ERROR] bundle initial exceeded maximum budget. Budget 2.00 kB',
  );

  const kB = String.raw`\d+\.\d\d kB`;
  expect(await runCases(cases(page))).toEqual([
    '→ initial: warning 600kB, error 1MB · anyComponentStyle: warning 4kB, error 8kB',
    expect.stringMatching(new RegExp(`^→ production build: \\d+ files · ${kB}$`)),
    expect.stringMatching(
      new RegExp(
        `^→ production build: no warning, no error · (${kB}|\\d+ bytes) below the warning$`,
      ),
    ),
    expect.stringMatching(
      new RegExp(
        `^→ production build: ▲ \\[WARNING\\] bundle initial exceeded maximum budget\\. Budget 500\\.00 kB was not met by ${kB} with a total of ${kB}\\. · ✘ \\[ERROR\\] bundle initial exceeded maximum budget\\. Budget 520\\.00 kB was not met by ${kB} with a total of ${kB}\\.$`,
      ),
    ),
    '→ 550,000 · 550,000 · 550 · 1,000,000 · 550,000 bytes',
    expect.stringMatching(
      new RegExp(
        `^→ production build: ▲ \\[WARNING\\] bundle initial failed to meet minimum budget\\. Budget 600\\.00 kB was not met by ${kB} with a total of ${kB}\\.$`,
      ),
    ),
  ]);
});

test('source-maps-hmr: no source maps and no HMR in production', async ({ page }) => {
  await open(page, 'source-maps-hmr');
  const counter = box(page, 'counter').getByRole('button');
  await counter.click();
  await counter.click();
  await expect(counter).toHaveText('Push-ups: 2');
  await demo(page)
    .getByRole('button', { name: /from the source map/ })
    .click();
  await expect(box(page, 'original')).toHaveText(
    'No source map in the production build: the browser only has the bundled code.',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ production: "(not set: false)" · development: true',
    expect.stringMatching(/^→ production build: none · \/main-[A-Z0-9]{8}\.js\.map: 404$/),
    '→ production build: no source map',
    '→ production build: listens for "angular:component-update": false · Vite client on the page: false',
    '→ production build: typeof ng.getComponent: undefined',
  ]);
});
