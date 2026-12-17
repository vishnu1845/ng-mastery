import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 51: What's New, Angular v16 → v22 & Migrations. Each version's feature tried in this app,
// the real migrations of @angular/core run on sample apps, ng update, the standalone and zoneless
// migrations and the CLI's AI helpers, measured in the production build. The migration output
// comes from /testing-lab/whatsnew.json, written by scripts/whatsnew-facts.mjs during the build.

const BASE = '/whats-new';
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

test('version-timeline: each version tried in this app, status tags from the docs', async ({
  page,
}) => {
  await open(page, 'version-timeline');
  const timeline = demo(page).locator('app-version-timeline');
  await expect(timeline.getByTestId('tagged')).toContainText('resource stable since 22.0');
  await timeline.getByRole('button', { name: 'v20' }).click();
  await expect(timeline.getByTestId('version')).toContainText('Angular 20');
  await expect(timeline.getByTestId('tagged')).toContainText('NgIf stable, deprecated since 20.0');
  await expect(timeline.getByTestId('version')).toContainText('out of support today');

  expect(await runCases(cases(page))).toEqual(VERSION_TIMELINE);
});

test('migrations: eight real code migrations on one old component', async ({ page }) => {
  await open(page, 'migrations');
  const viewer = box(page, 'viewer');
  await expect(viewer.getByTestId('after')).toContainText('@if (open) {');
  await expect(viewer.getByTestId('after').locator('.added').first()).toBeVisible();
  await viewer.getByRole('button', { name: 'ng g @angular/core:inject' }).click();
  await expect(viewer.getByTestId('after')).toContainText('private cart = inject(Cart);');
  await expect(viewer.getByTestId('before')).toContainText('constructor(private cart: Cart) {}');

  expect(await runCases(cases(page))).toEqual(MIGRATIONS);
});

test('upgrade-old-app: one major at a time, and what ng update to v22 writes', async ({ page }) => {
  await open(page, 'upgrade-old-app');
  const steps = demo(page).getByTestId('steps');
  await expect(steps.locator('li')).toHaveCount(6);
  await demo(page).getByTestId('from').selectOption('14');
  await expect(steps.locator('li')).toHaveCount(8);
  await expect(steps.locator('li').first()).toContainText('ng update @angular/core@15');
  const viewer = box(page, 'viewer');
  await expect(viewer.getByTestId('after')).toContainText('ChangeDetectionStrategy.Eager');
  await viewer.getByRole('button', { name: 'tsconfig.app.json' }).click();
  await expect(viewer.getByTestId('after')).toContainText('"strictTemplates": false');

  expect(await runCases(cases(page))).toEqual(UPGRADE);
});

test('standalone-migration: the three modes on an NgModule app', async ({ page }) => {
  await open(page, 'standalone-migration');
  const viewer = box(page, 'viewer');
  await viewer.getByRole('button', { name: '3. bootstrap · main.ts' }).click();
  await expect(viewer.getByTestId('after')).toContainText('bootstrapApplication(App, {');
  await expect(viewer.getByTestId('before')).toContainText('bootstrapModule(AppModule)');

  expect(await runCases(cases(page))).toEqual(STANDALONE);
});

test('zoneless-migration: what breaks without Zone.js, and the fixes', async ({ page }) => {
  await open(page, 'zoneless-migration');
  const bell = box(page, 'bell');
  await bell.getByRole('button', { name: 'Old code: field in a timer' }).click();
  await page.waitForTimeout(200);
  await expect(bell.getByTestId('plain')).toHaveText('0');
  await bell.getByRole('button', { name: 'Fix 1: signal in a timer' }).click();
  await expect(bell.getByTestId('signal')).toHaveText('1');
  // the click above rendered the bell, so the stale field caught up
  await expect(bell.getByTestId('plain')).toHaveText('1');
  await bell.getByRole('button', { name: 'Fix 2: field + markForCheck()' }).click();
  await expect(bell.getByTestId('plain')).toHaveText('2');

  expect(await runCases(cases(page))).toEqual(ZONELESS);
});

test('ai-tooling: ng new --ai-config files and the ng mcp tools', async ({ page }) => {
  await open(page, 'ai-tooling');
  const viewer = box(page, 'viewer');
  await expect(viewer.getByTestId('file')).toContainText('## Angular Best Practices');
  await viewer.getByRole('button', { name: 'gemini-cli' }).click();
  await viewer.getByTestId('files').getByRole('button', { name: '.gemini/settings.json' }).click();
  await expect(viewer.getByTestId('file')).toContainText('"angular-cli"');

  expect(await runCases(cases(page))).toEqual(AI_TOOLING);
});

// THE MEASURED TEXTS (the same in development and production)

const VERSION_TIMELINE = [
  '→ Angular 22.3.3 · CLI 22.3.2',
  '→ 10',
  '→ Miso ramen, Gyoza → Sold out',
  '→ 3 bowls = 2940 yen',
  '→ true',
  '→ output: stable since 19.0 · model: stable since 19.0 · viewChild: stable since 19.0 · takeUntilDestroyed: stable since 19.0 · effect: stable since 20.0 · linkedSignal: stable since 20.0',
  '→ NgIf: stable, deprecated since 20.0 · NgForOf: stable, deprecated since 20.0 · NgSwitch: stable, deprecated since 20.0',
  '→ provideZonelessChangeDetection: stable since 20.2 · Zone.js on this page: no · NgZone.isInAngularZone(): false',
  '→ no line: screen 1 · Eager: screen 2',
  '→ OnPush 0, Eager 1, Default 1 (Default === Eager: true)',
  '→ resource: stable since 22.0 · rxResource: stable since 22.0 · httpResource: stable since 22.0 · form: stable since 22.0',
  '→ withIncrementalHydration: stable since 20.0, deprecated (Since v22.0.0, incremental hydration is enabled by default with `provideClientHydration`.)',
  '→ withViewTransitions: stable since 22.3 · withErrorBoundaries: developerPreview since 22.3',
];

const MIGRATIONS = [
  '→ 15: standalone-migration, inject-migration, route-lazy-loading-migration, signal-input-migration, signal-queries-migration, output-migration, signals, cleanup-unused-imports, self-closing-tags-migration, common-to-standalone-migration, control-flow-migration, ngclass-to-class-migration, ngstyle-to-style-migration, router-testing-module-migration, service-migration',
  "→ + import { NgClass } from '@angular/common'; ⏎ imports: [NgClass], ⏎ @if (open) { ⏎ <p>Open</p> ⏎ } @else { ⏎ <p>Closed</p> ⏎ @for (dish of dishes; track dish; let i = $index) { ⏎ <li>{{ i + 1 }}. {{ dish }}</li> · lines removed: 5",
  "→ + import { Component, ContentChildren, EventEmitter, Output, QueryList, ViewChild, ElementRef, input } from '@angular/core'; ⏎ <h3 [ngClass]=\"{ done: served }\">{{ guest() }}</h3> ⏎ readonly guest = input('Naruto'); ⏎ readonly table = input.required<number>(); · lines removed: 4",
  "→ + import { Component, ContentChildren, Input, QueryList, ViewChild, ElementRef, output } from '@angular/core'; ⏎ readonly ordered = output<string>(); · lines removed: 2",
  "→ + import { Component, EventEmitter, Input, Output, ElementRef, viewChild, contentChildren } from '@angular/core'; ⏎ readonly note = viewChild<ElementRef<HTMLInputElement>>('note'); ⏎ readonly dishItems = contentChildren<ElementRef>('dish'); · lines removed: 3",
  "→ + import { Component, ContentChildren, EventEmitter, Input, Output, QueryList, ViewChild, ElementRef, inject } from '@angular/core'; ⏎ private cart = inject(Cart); · lines removed: 2",
  "→ + import { Service } from '@angular/core'; ⏎ @Service() · lines removed: 2",
  '→ + <app-badge /> · lines removed: 1',
  '→ + import { NgFor, NgIf } from \'@angular/common\'; ⏎ imports: [NgIf, NgFor], ⏎ <h3 [class.done]="served">{{ guest }}</h3> · lines removed: 3',
];

const UPGRADE = [
  "→ one major at a time: true · Updating multiple major versions of '@angular/core' at once is not supported. Please migrate each major version individually. Run 'ng update @angular/core@19' in your workspace directory to update to latest '19.x' version of '@angular/core'.",
  '→ --force --next --migrate-only --name --from --to --allow-dirty --verbose --create-commits',
  '→ 8, all version 22.0.0: change-detection-eager, http-xhr-backend, strict-templates-default, can-match-snapshot-required, incremental-hydration, strict-safe-navigation-narrow, model-output, safe-optional-chaining',
  "→ + import { Component, ContentChildren, EventEmitter, Input, Output, QueryList, ViewChild, ElementRef, ChangeDetectionStrategy } from '@angular/core'; ⏎ changeDetection: ChangeDetectionStrategy.Eager,",
  '→ + "angularCompilerOptions": { "strictTemplates": false',
  '→ TypeScript >=6.0 <6.1 · Node ^22.22.3 || ^24.15.0 || >=26.0.0 · rxjs ^6.5.3 || ^7.4.0 · zone.js ~0.15.0 || ~0.16.0 (optional: true)',
  '→ "22.3.3" (core is 22.3.3): every @angular package moves together',
];

const STANDALONE = [
  '→ declarations: [App, MenuList] · bootstrap: [App] · standalone: false in 2 files',
  '→ changed: app/app-module.ts, app/menu-list.ts · MenuList imports: [NgFor] · AppModule imports: [BrowserModule, MenuList]',
  '→ app.ts still has standalone: false: true',
  '→ changed: none',
  '→ changed: app/app-module.ts (deleted), app/app.ts, main.ts · main.ts: bootstrapApplication(App, { providers: [importProvidersFrom(BrowserModule)] }); · App imports: [MenuList]',
  '→ platformBrowser, bootstrapApplication, AppModule, App, importProvidersFrom · BrowserModule imported: false · unused: platformBrowser, AppModule',
  "→ Failed reference lookup for node BrowserModule Could not find source file: 'projects/shop/src/app/app-module.ts'. · Failed reference lookup for node AppModule Could not find source file: 'projects/shop/src/app/app-module.ts'.",
];

const ZONELESS = [
  '→ screen: plain 0 · signal 0 · field 1',
  '→ screen: plain 0 · signal 0 · field 1',
  '→ screen: plain 0 · signal 1 · field 0',
  '→ screen: plain 1 · signal 0 · field 1',
  '→ onStable fired 0 times · afterNextRender ran 1 time',
  '→ isInAngularZone false · run() still calls the function: Naruto',
  '→ whenStable resolved · screen: plain 0 · signal 1',
  '→ provideZonelessChangeDetection: stable since 20.2 · ng mcp tool onpush_zoneless_migration: yes, read-only true · zone.js optional peer of core: true',
  '→ screen: plain 1 · signal 0 · field 1 · Zone.js loaded: true',
  '→ screen: plain 0 · signal 0 · field 1 · Zone.js loaded: true',
];

const AI_TOOLING = [
  '→ claude-code: CLAUDE.md + .mcp.json · cursor: AGENTS.md + .cursor/mcp.json · gemini-cli: .gemini/GEMINI.md + .gemini/settings.json · open-ai-codex: AGENTS.md + .codex/config.toml · vscode: AGENTS.md + .vscode/mcp.json',
  '→ same: true · 36 rules under: TypeScript Best Practices, Angular Best Practices, Accessibility Requirements, Components, State Management, Templates, Services',
  "→ Must NOT set `standalone: true` inside Angular decorators · Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly · Prefer Signal Forms (`@angular/forms/signals`) for new forms · Do NOT use `ngClass`, use `class` bindings instead · Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch` · Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)",
  '→ angular-cli: npx -y @angular/cli mcp',
  '→ 9: ai_tutor, devserver_start, devserver_stop, devserver_wait_for_build, get_best_practices, list_projects, onpush_zoneless_migration, run_target, search_documentation · experimental tools: none',
  '→ --read-only drops: devserver_start, devserver_stop, run_target · --local-only drops: search_documentation',
  '→ --root --read-only --local-only --experimental-tool',
];
