import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 50: Project Architecture & Best Practices. Folder structure, smart and dumb components,
// the style guide and NgModule layouts, aliases and barrels, reusable components, libraries,
// micro-frontends and code quality, measured in the production build. The generator, lint and
// type-check results come from /testing-lab/*.json, written by the real tools during the build.

const BASE = '/architecture';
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

test('this-repo-structure: the folders, lazy routes and route providers', async ({ page }) => {
  await open(page, 'this-repo-structure');
  const map = box(page, 'map');
  await map.getByRole('button', { name: 'src/app/shared/' }).click();
  await expect(map.getByTestId('folder')).toContainText('No state, no feature knowledge.');
  await expect(map.getByTestId('routes')).toContainText(/\d+ lazy pages, \d+ topic routes/);

  expect(await runCases(cases(page))).toEqual([
    expect.stringMatching(
      /^→ \d+ routes: 10 pages with loadComponent, \d+ topics with loadComponent \+ loadChildren, 0 with an eager component$/,
    ),
    expect.stringMatching(
      /^→ 52 topics, \d+ lessons outlined, \d+ built · lessons\.ts loaders: \d+ \(functions, not code\)$/,
    ),
    '→ first: new files yes, 4 lessons · second: new files 0, the same module: true',
    '→ child injector: the same instance true · providers: [ThemeStore]: the same instance false',
    '→ orders: cart #1 · menu: cart #2 · orders again: cart #1 · carts made: 2',
    '→ production build: NG0201',
    '→ before /kitchen: 0 · after: 1 · after leaving and coming back: 1',
  ]);
});

test('smart-vs-dumb: data down, events up, and OnPush rows', async ({ page }) => {
  await open(page, 'smart-vs-dumb');
  const host = box(page, 'page');
  const rows = host.locator('app-order-row');
  await rows.nth(1).getByRole('button', { name: 'Serve' }).click();
  await expect(rows.nth(1).locator('.status')).toHaveText('served');
  await expect(rows.nth(0).locator('.status')).toHaveText('cooking');
  await expect(host.getByTestId('page-log')).toContainText('last event: served(2)');

  expect(await runCases(cases(page))).toEqual([
    '→ renders: "Naruto: Miso ramen" · status: cooking',
    '→ served emitted: [1] · the row still says: cooking (only the parent can change it)',
    '→ before: page 1, rows 1 1 1 · after: page 2, rows 1 2 1',
    '→ before: page 1, rows 1 1 1 · after: page 2, rows 1 1 1',
    '→ the data says: served · row 3 shows: cooking · page 2, rows 1 1 1',
    '→ last event: served(1) · row 1 now shows: served',
  ]);
});

test('style-guide: what ng generate writes today', async ({ page }) => {
  await open(page, 'style-guide');
  const viewer = box(page, 'viewer');
  await viewer.getByRole('button', { name: 'ng g service cart' }).click();
  await expect(viewer.getByTestId('file')).toContainText('@Service()');
  await viewer.getByRole('button', { name: 'ng g component menu-card --type=component' }).click();
  await expect(viewer.getByTestId('file')).toContainText('export class MenuCardComponent');

  expect(await runCases(cases(page))).toEqual([
    '→ order-card.css, order-card.html, order-card.spec.ts, order-card.ts · class OrderCard',
    '→ menu-card.component.css, menu-card.component.html, menu-card.component.spec.ts, menu-card.component.ts · class MenuCardComponent',
    "→ service: @Service() · --injectable: @Injectable({ providedIn: 'root', })",
    '→ price-pipe.spec.ts, price-pipe.ts · class PricePipe | auth-guard.spec.ts, auth-guard.ts · const authGuard | auth-interceptor.spec.ts, auth-interceptor.ts · const authInterceptor | highlight.spec.ts, highlight.ts · class Highlight',
    '→ 2025: app.config.ts, app.css, app.html, app.routes.ts, app.spec.ts, app.ts · schematics: {} · 2016: app.component.css, app.component.html, app.component.spec.ts, app.component.ts, app.config.ts, app.routes.ts · schematics: component {"type":"component","addTypeToClassName":false}, directive {"type":"directive","addTypeToClassName":false}, service {"type":"service","addTypeToClassName":false}, …',
    '→ imports, selector, styleUrl, templateUrl · standalone: not written · changeDetection: not written',
    '→ no changeDetection: rendered 1 time(s) · Eager: 3 time(s)',
    '→ Cart: found, one instance for the app: true · Wallet (production build): NG0201',
  ]);
});

test('ngmodule-structure: core, shared and a lazy feature module', async ({ page }) => {
  await open(page, 'ngmodule-structure');
  await expect(box(page, 'menu').locator('.tag')).toHaveText(['Miso ramen ¥980', 'Gyoza ¥450']);
  await demo(page).getByRole('button', { name: 'Open the lazy OrdersModule' }).click();
  await expect(box(page, 'feature')).toHaveText(
    'Miso ramen ¥980 · Gyoza ¥450 · visit counter #2 · toasts at the bottom',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ on /: loaded 0 time(s), shows nothing · on /orders: Miso ramen ¥980 · Gyoza ¥450 · after leaving and coming back: loaded 1 time(s)',
    '→ root: counter #1 · inside OrdersModule: counter #2',
    '→ OrdersModule sees: toasts at the bottom',
    '→ first: "Ichiraku opened at 11:00" · second: CoreModule is already loaded. Import it in AppModule only.',
    '→ Miso ramen ¥980 · Gyoza ¥450',
    '→ files: orders-module.ts, orders-routing-module.ts · OrdersModule declarations: [OrderList], imports: [CommonModule, OrdersRoutingModule] · order-list.ts writes standalone: false: true',
  ]);
});

test('aliases-barrels: the barrel runs more files; a cycle depends on the build', async ({
  page,
}) => {
  await open(page, 'aliases-barrels');
  const log = box(page, 'log');
  await expect(log).toHaveText('Files that ran: none');
  await demo(page).getByRole('button', { name: "import from './menu/price'" }).click();
  await expect(log).toHaveText('Files that ran: price.ts');
  await demo(page).getByRole('button', { name: "import from './menu'" }).click();
  await expect(log).toHaveText('Files that ran: price.ts, kitchen.ts');

  // A module runs once per page: the cases start from a fresh one
  await open(page, 'aliases-barrels');
  expect(await runCases(cases(page))).toEqual([
    '→ misoPrice 980 · files that ran: price.ts',
    '→ misoPrice 980 · files that ran: price.ts, kitchen.ts',
    '→ production build: misoLabel kept · secretRecipe dropped · openKitchen dropped',
    '→ the same class: true',
    '→ production build: brothPrice 900',
  ]);
});

test('reusable-components: transforms, slots, templates and CSS variables', async ({ page }) => {
  await open(page, 'reusable-components');
  const panel = box(page, 'panel');
  await expect(panel.locator('li')).toHaveText([
    '1. Miso (Naruto)',
    '2. Shoyu (Sakura)',
    '3. Tonkotsu (Goku)',
  ]);
  await panel.getByRole('button', { name: 'Hide' }).click();
  await expect(box(page, 'open')).toHaveText("The page's open(): false");
  await expect(panel.locator('li')).toHaveCount(0);

  expect(await runCases(cases(page))).toEqual([
    '→ collapsible: true · collapsible="false": false · no attribute: false',
    '→ production build: NG0950',
    '→ Naruto: title "Naruto\'s order", body "Miso ramen, extra chashu", footer "Serve" · Goku: title "Goku\'s order", body "Tonkotsu ramen", footer "No actions"',
    "→ the parent's open(): false · body shown: false · button says: Show",
    '→ default: Naruto, Sakura, Sasuke · custom: 1. Naruto, 2. Sakura, 3. Sasuke',
    expect.stringMatching(
      /^→ tone-info: rgb\(\d+, \d+, \d+\) · tone-warn: rgb\(245, 158, 11\) · tone-info: rgb\(220, 38, 38\)$/,
    ),
  ]);
});

test('libraries-monorepo: the files of ng g library and a published package', async ({ page }) => {
  await open(page, 'libraries-monorepo');
  const viewer = box(page, 'viewer');
  await expect(viewer.getByTestId('file')).toContainText("export * from './lib/ninja-ui';");
  await viewer.getByRole('button', { name: 'ninja-ui/ng-package.json' }).click();
  await expect(viewer.getByTestId('file')).toContainText('"dest": "../../dist/ninja-ui"');

  expect(await runCases(cases(page))).toEqual([
    '→ projects/ninja-ui/: README.md, ng-package.json, package.json, src/lib/ninja-ui.spec.ts, src/lib/ninja-ui.ts, src/public-api.ts, tsconfig.lib.json, tsconfig.lib.prod.json, tsconfig.spec.json · changed at the root: angular.json, package.json, tsconfig.json',
    '→ projectType "library", prefix "lib", build builder "@angular/build:ng-packagr"',
    '→ dest "../../dist/ninja-ui", entryFile "src/public-api.ts" · public-api.ts: export * from \'./lib/ninja-ui\';',
    '→ peerDependencies {"@angular/common":"^22.2.0","@angular/core":"^22.2.0"} · dependencies {"tslib":"^2.3.0"} · sideEffects false',
    '→ paths: {"ninja-ui":["./dist/ninja-ui"]} · ng-packagr in devDependencies: ^22.2.0',
    '→ class NinjaUi, selector lib-ninja-ui · tsconfig.lib.prod.json compilationMode "partial"',
    '→ @angular/cdk 22.2.7: type "module", sideEffects false, 28 entry points · "./overlay" → {"types":"./types/overlay.d.ts","default":"./fesm2022/overlay.mjs"} · peers: @angular/core, @angular/common, @angular/forms, @angular/platform-browser, rxjs',
  ]);
});

test('micro-frontends: a remote with its own Angular, attributes in and events out', async ({
  page,
}) => {
  await open(page, 'micro-frontends');
  const host = box(page, 'host');
  await host.getByRole('button', { name: "Load the menu team's micro-frontend" }).click();
  const remote = host.getByTestId('remote');
  await expect(remote.locator('.welcome')).toHaveText(
    'Welcome, Naruto! (menu team, Angular 22.2.3)',
  );
  await host.getByRole('button', { name: 'Sakura' }).click();
  await expect(remote.locator('.welcome')).toContainText('Welcome, Sakura!');
  await remote.getByRole('button', { name: 'Gyoza' }).click();
  await expect(host.getByTestId('host-log')).toHaveText('Host got: ordered "Gyoza" for Sakura');

  await open(page, 'micro-frontends');
  expect(await runCases(cases(page))).toEqual([
    expect.stringMatching(
      /^→ files downloaded: 1 \(1[0-4]\d kB of JavaScript\) · <ichiraku-menu> defined: true · remote Angular 22\.2\.3$/,
    ),
    '→ versions: host 22.2.3, remote 22.2.3 · the same ApplicationRef class: false · the same platform: false',
    '→ production build: host false · remote false',
    '→ "Welcome, Goku! (menu team, Angular 22.2.3)" · then "Welcome, Sasuke! (menu team, Angular 22.2.3)"',
    "→ on the element: [Gyoza] · on document: [] (bubbles: false) · the remote's own count: Orders from this menu: 1",
    '→ first: Orders from this menu: 2 · second: Orders from this menu: 0 (each element is its own component)',
  ]);
});

test('code-quality: strict TypeScript, ESLint and Prettier on small snippets', async ({ page }) => {
  await open(page, 'code-quality');
  const viewer = box(page, 'viewer');
  await expect(viewer.getByTestId('said')).toContainText('"strict": false → no errors');
  await viewer.getByRole('button', { name: 'ESLint' }).click();
  await expect(viewer.getByTestId('said')).toContainText('@typescript-eslint/no-explicit-any');
  await viewer.getByRole('button', { name: 'Prettier' }).click();
  await expect(viewer.getByTestId('said')).toContainText("guest: 'Naruto',");

  expect(await runCases(cases(page))).toEqual([
    '→ TypeScript 6.0.3 · "strict" written: false · extra checks: noImplicitOverride, noPropertyAccessFromIndexSignature, noImplicitReturns, noFallthroughCasesInSwitch · angularCompilerOptions: enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers',
    '→ strict false: none · TypeScript defaults: TS7006 · ng new: TS7006',
    '→ null: strict false: none · TypeScript defaults: TS2322 · ng new: TS2322 | Map.get: strict false: none · TypeScript defaults: TS2322 · ng new: TS2322',
    '→ index-signature: none → TS4111 · missing-override: none → TS4114 · missing-return: none → TS7030',
    '→ 1: @typescript-eslint/no-explicit-any (error) · 2: @typescript-eslint/no-unused-vars (error)',
    '→ 3: @angular-eslint/component-selector (error) · 3: @angular-eslint/prefer-standalone (error) · 5: @angular-eslint/no-output-on-prefix (error) · 7: @angular-eslint/use-lifecycle-interface (warning) · 7: @angular-eslint/no-empty-lifecycle-method (error) · 7: @typescript-eslint/no-empty-function (error)',
    '→ 1: @angular-eslint/template/alt-text (error) · 2: @angular-eslint/template/click-events-have-key-events (error) · 2: @angular-eslint/template/interactive-supports-focus (error)',
    '→ Prettier 3.9.10 · object: 1 line → 6, quotes single · template: 1 line → 5 · a second run changes nothing: true',
  ]);
});
