import { CodeLang } from '@core/content/code-highlighter';

/** One glossary entry. Lesson notes link to it with [[slug]] or [[slug|text]]. */
export interface GlossaryTerm {
  slug: string;
  term: string;
  /** One sentence. Shown in the hover preview and the A–Z list. `code` is allowed. */
  short: string;
  /** More explanation, in markdown. */
  body?: string;
  example?: { code: string; lang: CodeLang };
  /** Slugs of other glossary terms. */
  related?: string[];
  /** Lesson URLs that teach this term, like '/signals-basics/computed'. */
  lessons?: string[];
}

// THE GLOSSARY: kept in A–Z order by slug
export const GLOSSARY: GlossaryTerm[] = [
  {
    slug: 'aaa-pattern',
    term: 'Arrange, Act, Assert',
    short:
      'The shape of a clear test: arrange the setup, act once, assert the result with `expect`. One behaviour per test.',
    body: 'Give every test a fresh setup in `beforeEach` so tests never depend on each other or on their order.',
    related: ['unit-test', 'matcher'],
    lessons: ['/testing-basics/aaa-pattern'],
  },
  {
    slug: 'abort-signal',
    term: 'AbortSignal',
    short:
      'A browser object that tells async work to stop. `fetch()`, timers you wrap, and resource loaders accept one and cancel when it fires.',
    body: 'An `AbortController` owns the signal and calls `abort()`. A resource gives its loader an `abortSignal` and aborts it when a newer load starts, so pass it on to `fetch()` to really stop the old request.',
    example: {
      lang: 'angular-ts',
      code: 'loader: ({ params, abortSignal }) =>\n  fetch(`/api/people/${params}`, { signal: abortSignal }).then((r) => r.json()),',
    },
    related: ['resource', 'promise'],
    lessons: ['/resources/cancellation'],
  },
  {
    slug: 'accessibility',
    term: 'Accessibility (a11y)',
    short:
      'Making an app usable for everyone: with a keyboard, a screen reader, zoom or voice control, not only with a mouse and good eyes.',
    body: 'Most of it comes from semantic HTML (real buttons, links, labels and headings), visible focus and good contrast. ARIA fills the gaps HTML can\'t express. "a11y" is "accessibility" with its 11 middle letters counted.',
    related: ['semantic-html', 'aria', 'screen-reader', 'focus-trap', 'live-region'],
    lessons: [
      '/material-cdk-a11y/accessibility',
      '/material-cdk-a11y/angular-aria',
      '/material-cdk-a11y/cdk-drag-drop',
    ],
  },
  {
    slug: 'action',
    term: 'Action (NgRx)',
    short:
      "A plain object that describes something that happened, like `{ type: '[Cart] Add Item', product }`. Components dispatch actions; reducers and effects react to them.",
    body: "Build them with `createActionGroup()`: the event `'Add Item'` with the source `'Cart'` becomes `CartActions.addItem` with the type `'[Cart] Add Item'`.",
    example: {
      lang: 'angular-ts',
      code: "export const CartActions = createActionGroup({\n  source: 'Cart',\n  events: { 'Add Item': props<{ product: Product }>() },\n});\n\nthis.store.dispatch(CartActions.addItem({ product }));",
    },
    related: ['ngrx', 'reducer', 'ngrx-effect'],
    lessons: ['/state-management/ngrx-actions-reducers', '/state-management/facade'],
  },
  {
    slug: 'activated-route',
    term: 'ActivatedRoute',
    short:
      'The service that describes the route a component is on: its params, query params, data and fragment, as a `snapshot` and as Observables.',
    body: 'The router reuses a component when only the params change, so a value copied from `snapshot` once can go stale. Read params as inputs or through `paramMap`.',
    related: ['route-param', 'component-input-binding'],
    lessons: [
      '/route-params-data/snapshot-vs-observable',
      '/route-params-data/relative-navigation',
    ],
  },
  {
    slug: 'angular-animations-package',
    term: '@angular/animations',
    short:
      'The old animation package: `trigger()`, `state()`, `transition()` and `animate()` in TypeScript, bound with `@name` in templates. Deprecated since 20.2.',
    body: "It needs `provideAnimationsAsync()` in the app's root providers. New code uses `animate.enter`, `animate.leave` and CSS instead.",
    related: ['animate-enter', 'animate-leave'],
    lessons: ['/animations/legacy-animations'],
  },
  {
    slug: 'angular-aria',
    term: 'Angular Aria',
    short:
      '`@angular/aria`: headless directives (listbox, tabs, menu, combobox, tree, grid…) that add ARIA roles, keyboard navigation and selection, with no styles.',
    body: 'You write the HTML and CSS and style the states it sets (`aria-selected`, `data-active`). Use it for your own design system; use Angular Material when its look is fine.',
    example: {
      lang: 'angular-html',
      code: '<ul ngListbox [(value)]="broth" aria-label="Broth">\n  <li ngOption value="miso" label="Miso">Miso</li>\n</ul>',
    },
    related: ['headless-component', 'roving-tabindex', 'aria', 'accessibility'],
    lessons: ['/material-cdk-a11y/angular-aria'],
  },
  {
    slug: 'angular-cli',
    term: 'Angular CLI',
    short:
      'The official command-line tool, `ng`, that creates, runs, generates, builds, tests and updates Angular apps.',
    body: "Inside a project folder, `ng` hands over to the project's own local CLI version from `node_modules`, so one global install works with old and new projects.",
    example: {
      lang: 'bash',
      code: 'ng new my-app\nng serve\nng g c features/user-card\nng build',
    },
    related: ['angular-json', 'node-js', 'npm'],
    lessons: [
      '/setup-cli/cli-commands',
      '/architecture/style-guide',
      '/whats-new/ai-tooling',
      '/whats-new/upgrade-old-app',
    ],
  },
  {
    slug: 'angular-json',
    term: 'angular.json',
    short:
      'The workspace config file the Angular CLI reads to know how to build, serve and test each project.',
    body: 'It holds the entry file (`main.ts`), assets, global styles, budgets, and the production and development configurations.',
    related: ['angular-cli', 'bundle'],
    lessons: [
      '/setup-cli/angular-json',
      '/build-compilation/esbuild-vite',
      '/deployment/build-configs',
    ],
  },
  {
    slug: 'angular-material',
    term: 'Angular Material',
    short:
      "Google's Material Design component library for Angular: buttons, form fields, tables, dialogs, snack bars and more, built on the CDK.",
    body: "`ng add @angular/material` installs it with the CDK and adds a Material 3 theme to `styles.scss`. Components read their colors and sizes from the theme's design tokens.",
    related: ['cdk', 'design-token', 'overlay'],
    lessons: ['/material-cdk-a11y/material-setup', '/material-cdk-a11y/material-components'],
  },
  {
    slug: 'animate-enter',
    term: 'animate.enter',
    short:
      'A template attribute (Angular 20.2) that adds CSS classes to an element when it is created and removes them when their animation ends.',
    body: 'Bind a function instead, `(animate.enter)="fn($event)"`, to animate with JavaScript. It needs no package and no providers, and does nothing on the server.',
    example: { lang: 'angular-html', code: '<p animate.enter="toast-in">Saved</p>' },
    related: ['animate-leave', 'view-transitions'],
    lessons: ['/animations/animate-enter-leave', '/animations/list-animations'],
  },
  {
    slug: 'animate-leave',
    term: 'animate.leave',
    short:
      'A template attribute (Angular 20.2) that adds CSS classes to an element that is about to be removed, and keeps it in the DOM until their animation ends.',
    body: 'With a function, `(animate.leave)="fn($event)"`, the element stays until you call `event.animationComplete()`, or until `MAX_ANIMATION_TIMEOUT` (4000 ms by default) runs out.',
    example: { lang: 'angular-html', code: '<p animate.leave="toast-out">Saved</p>' },
    related: ['animate-enter', 'track'],
    lessons: ['/animations/animate-enter-leave', '/animations/list-animations'],
  },
  {
    slug: 'aot-compilation',
    term: 'AOT compilation',
    short:
      'Ahead-of-Time compilation: Angular turns templates into JavaScript at build time, so the browser never has to compile them.',
    body: 'AOT has been the default since Angular 9. Because templates are compiled during `ng build`, template mistakes show up as build errors, the browser downloads less code and the app starts faster. The old alternative, JIT (Just-in-Time), compiled templates in the browser.',
    related: ['angular-cli', 'bundle', 'template'],
    lessons: [
      '/bootstrapping/execution-flow',
      '/build-compilation/aot-vs-jit',
      '/build-compilation/build-pipeline',
    ],
  },
  {
    slug: 'app-initializer',
    term: 'provideAppInitializer()',
    short:
      'Registers a function Angular runs while the app starts. If it returns a promise, the first render waits for it; if the promise rejects, the app does not start.',
    body: 'It replaced the `APP_INITIALIZER` token (deprecated since Angular 19) and runs in an injection context, so `inject()` works inside.',
    example: {
      lang: 'angular-ts',
      code: 'provideAppInitializer(() => inject(AppConfigStore).load())',
    },
    related: ['runtime-config'],
    lessons: ['/deployment/runtime-config'],
  },
  {
    slug: 'app-stability',
    term: 'App stability (isStable)',
    short:
      'The moment Angular has no pending tasks left: no HTTP request, navigation or `@defer` load in flight. `ApplicationRef.isStable` and `whenStable()` report it.',
    body: 'The server sends SSR HTML once the app is stable, and the browser stops using the HTTP transfer cache after the first stable moment. Work Angular does not track (a plain `setTimeout`) does not delay it.',
    example: { lang: 'angular-ts', code: 'await inject(ApplicationRef).whenStable();' },
    related: ['pending-tasks', 'ssr', 'transfer-state'],
    lessons: [
      '/ssr-hydration/pending-tasks',
      '/ssr-hydration/transfer-cache',
      '/ssr-hydration/hydration-event-replay',
    ],
  },
  {
    slug: 'application-builder',
    term: 'Application builder',
    short:
      'The tool behind `ng build` and `ng serve` in new projects: `@angular/build:application`. It compiles with the Angular compiler, bundles with esbuild and serves with Vite.',
    body: 'It replaced the webpack builder (`@angular-devkit/build-angular:browser`) as the default in Angular 17. One builder makes the browser files, the server files and the prerendered pages.',
    example: { lang: 'json', code: '"build": { "builder": "@angular/build:application" }' },
    related: ['esbuild', 'vite', 'angular-json'],
    lessons: ['/build-compilation/esbuild-vite', '/build-compilation/build-pipeline'],
  },
  {
    slug: 'aria',
    term: 'ARIA',
    short:
      'Accessible Rich Internet Applications: HTML attributes like `role` and `aria-label` that describe a page to screen readers.',
    body: "ARIA adds meaning plain HTML can't express, like `aria-checked` on a custom switch or `aria-busy` while something loads. In Angular, we usually bind them with `[attr.aria-*]`.",
    example: {
      lang: 'angular-html',
      code: '<div role="progressbar" [attr.aria-valuenow]="percent()"></div>',
    },
    related: ['attribute-binding', 'html-attribute', 'accessibility', 'screen-reader'],
    lessons: [
      '/data-binding/attribute',
      '/components/host-bindings',
      '/material-cdk-a11y/accessibility',
      '/material-cdk-a11y/angular-aria',
    ],
  },
  {
    slug: 'async-pipe',
    term: 'async pipe',
    short:
      'A pipe that subscribes to an Observable or Promise in the template, shows its latest value, and unsubscribes when the view is destroyed.',
    body: 'Every `| async` in a template is its own subscription. To use one value in several places, save it once with [[let-declaration|@let]].',
    example: {
      lang: 'angular-html',
      code: '@let user = user$ | async;\n<p>{{ user?.name }}</p>',
    },
    related: ['observable', 'let-declaration'],
    lessons: ['/pipes/async-pipe', '/control-flow/let'],
  },
  {
    slug: 'async-subject',
    term: 'AsyncSubject',
    short:
      'An RxJS Subject that sends nothing until it completes, then gives only its last value, to every subscriber, early or late.',
    body: 'If it errors, nobody gets a value. It behaves like a Promise of the final result; today `shareReplay(1)` is the usual way to cache one.',
    related: ['subject', 'replay-subject', 'behavior-subject'],
    lessons: ['/rxjs-subjects/async-subject', '/rxjs-subjects/late-subscriber-lab'],
  },
  {
    slug: 'async-validator',
    term: 'Async validator',
    short:
      'A validator that answers later, through an Observable or a Promise, usually after asking a server. While it runs, the control is `PENDING`.',
    body: 'Async validators run only after every sync validator passes, and a new value cancels the check that is still running. In template-driven forms, a directive registers one in `NG_ASYNC_VALIDATORS`.',
    example: {
      lang: 'angular-ts',
      code: 'validate(control: AbstractControl) {\n  return this.api.isTaken(control.value).pipe(map((taken) => (taken ? { taken: true } : null)));\n}',
    },
    related: ['validator', 'observable'],
    lessons: ['/template-driven-forms/custom-validators'],
  },
  {
    slug: 'attribute-binding',
    term: 'Attribute binding',
    short:
      'Setting an HTML attribute with `[attr.name]`, for attributes that have no DOM property, like `colspan` or `aria-*`.',
    body: 'Binding `null` or `undefined` removes the attribute completely.',
    example: { lang: 'angular-html', code: '<td [attr.colspan]="span()">Total</td>' },
    related: ['html-attribute', 'dom-property', 'property-binding', 'aria'],
    lessons: ['/data-binding/attribute'],
  },
  {
    slug: 'attribute-directive',
    term: 'Attribute directive',
    short:
      'A directive that changes the look or behavior of an existing element. It is added to the element like an attribute.',
    body: '`ngClass`, `ngStyle` and `ngModel` are built-in ones. A custom one has a selector in square brackets, like `[appHighlight]`.',
    example: {
      lang: 'angular-html',
      code: '<p [appHighlight]="\'gold\'">Hover me</p>',
    },
    related: ['directive', 'structural-directive', 'host-element'],
    lessons: [
      '/directives/directive-types',
      '/directives/custom-attribute',
      '/testing-advanced/pipe-directive-test',
    ],
  },
  {
    slug: 'barrel-file',
    term: 'Barrel file',
    short:
      "An `index.ts` that re-exports the files of a folder, so one import path serves the whole folder: `import { misoPrice } from './menu'`.",
    body: "Barrels shorten imports, but importing one name runs the top-level code of every file behind the barrel, and a file that imports its own folder's barrel creates a circular import. Keep them small, one per public API, and import inside a feature by direct path.",
    example: {
      lang: 'angular-ts',
      code: "// menu/index.ts\nexport * from './price';\nexport * from './kitchen';",
    },
    related: ['path-alias', 'tree-shaking', 'circular-import', 'public-api'],
    lessons: ['/architecture/aliases-barrels'],
  },
  {
    slug: 'base-href',
    term: 'Base href',
    short:
      'The folder an app is served from: `<base href="/shop/">` in `index.html`. The browser resolves relative file URLs against it and the router adds it to every link.',
    body: 'Set it with `ng build --base-href /shop/` (with the trailing slash) or provide `APP_BASE_HREF` in code.',
    example: { lang: 'bash', code: 'ng build --base-href /shop/' },
    related: ['spa-fallback'],
    lessons: ['/deployment/base-href'],
  },
  {
    slug: 'beforeunload',
    term: 'beforeunload event',
    short:
      'The window event fired before the tab closes, reloads or leaves the app. Calling `event.preventDefault()` makes the browser ask "Leave site?".',
    body: 'A [[can-deactivate|`canDeactivate`]] guard only runs for router navigations, so closing or reloading the tab needs this event too. Browsers show their own text and ignore custom messages. Add the listener only while there are unsaved changes: it can keep the page out of the back/forward cache.',
    example: {
      lang: 'angular-ts',
      code: "@Component({ host: { '(window:beforeunload)': 'beforeUnload($event)' } })\n// …\nbeforeUnload(event: BeforeUnloadEvent) {\n  if (this.form.dirty) event.preventDefault();\n}",
    },
    related: ['can-deactivate', 'dirty'],
    lessons: ['/scenarios/unsaved-changes'],
  },
  {
    slug: 'behavior-subject',
    term: 'BehaviorSubject',
    short:
      'An RxJS Subject that always holds a current value and gives it to every new subscriber straight away.',
    body: 'Before [[signal|signals]], it was the usual way to keep shared state in a [[service|service]].',
    example: {
      lang: 'angular-ts',
      code: 'private readonly count$ = new BehaviorSubject(0);\n\nincrement() {\n  this.count$.next(this.count$.value + 1);\n}',
    },
    related: ['subject', 'replay-subject', 'observable', 'service', 'signal'],
    lessons: [
      '/rxjs-subjects/behavior-subject',
      '/rxjs-subjects/subject-store',
      '/component-communication/shared-service',
      '/state-management/behavior-subject-store',
    ],
  },
  {
    slug: 'bootstrapping',
    term: 'Bootstrapping',
    short:
      'Starting an Angular app: loading the entry file, setting up app-wide providers and rendering the root component into `index.html`.',
    example: { lang: 'angular-ts', code: 'bootstrapApplication(App, appConfig);' },
    related: ['standalone-component', 'provider', 'ngmodule'],
    lessons: ['/bootstrapping/execution-flow', '/bootstrapping/main-ts'],
  },
  {
    slug: 'boundary-block',
    term: '@boundary',
    short:
      'A template block (Angular 22.2) that catches errors while its content renders and shows its `@error` block instead.',
    body: 'Inside `@error`, `$error` is the error and `$reset()` renders the content again. Several `@error (when …)` blocks can pick a message per kind of error. Event handler errors are not caught: they go to the `ErrorHandler`.',
    example: {
      lang: 'angular-html',
      code: '@boundary { <app-weather-card /> } @error (let reset = $reset) { <button (click)="reset()">Retry</button> }',
    },
    related: ['error-handler', 'defer-block'],
    lessons: ['/error-handling/error-ui', '/error-handling/defer-resource-errors'],
  },
  {
    slug: 'build-configuration',
    term: 'Build configuration',
    short:
      'A named set of option overrides in `angular.json` (`production`, `development`, `staging`…). `ng build` uses `production` by default, `ng serve` uses `development`.',
    body: "Options a configuration does not set come from the target's `options`, then from the builder's defaults. Choose one with `--configuration`; several can be combined with commas, later ones win.",
    example: { lang: 'bash', code: 'ng build --configuration staging' },
    related: ['file-replacements', 'angular-json'],
    lessons: ['/deployment/build-configs'],
  },
  {
    slug: 'bundle',
    term: 'Bundle',
    short:
      'The optimized JavaScript and CSS files the build produces, which the browser downloads to run the app.',
    body: 'The Angular CLI builds bundles with esbuild. The initial bundle loads first; lazy-loaded code goes into separate chunks that load only when needed.',
    related: ['tree-shaking', 'lazy-loading', 'aot-compilation'],
    lessons: [
      '/setup-cli/angular-json',
      '/performance/bundle-analysis',
      '/build-compilation/build-pipeline',
    ],
  },
  {
    slug: 'bundle-budget',
    term: 'Bundle budget',
    short:
      "A size limit in `angular.json`: `ng build` warns or fails when a bundle grows past it, so a big library can't sneak into the app unnoticed.",
    body: "Budgets measure the raw (not compressed) size. `initial` covers what must load before the app starts; `anyComponentStyle` covers each component's CSS. New projects get both.",
    example: {
      lang: 'json',
      code: '"budgets": [\n  { "type": "initial", "maximumWarning": "500kB", "maximumError": "1MB" }\n]',
    },
    related: ['bundle', 'angular-json', 'lazy-loading'],
    lessons: ['/performance/bundle-analysis', '/build-compilation/budgets'],
  },
  {
    slug: 'can-deactivate',
    term: 'canDeactivate guard',
    short:
      'A route guard that runs before the router leaves a route. It gets the current component, so it can ask "unsaved changes?" and return `true`, `false` or a `Promise` from a confirm dialog.',
    body: 'Write it once against an interface such as `hasUnsavedChanges()`, so every editing page can use it. It cannot stop a reload or a closed tab; use the [[beforeunload|`beforeunload`]] event for those.',
    example: {
      lang: 'angular-ts',
      code: "export const unsavedChangesGuard: CanDeactivateFn<LeavesSafely> = (page) =>\n  !page.hasUnsavedChanges() || inject(ConfirmLeave).ask('Leave anyway?');",
    },
    related: ['route-guard', 'beforeunload', 'dirty'],
    lessons: ['/guards-resolvers/can-deactivate', '/scenarios/unsaved-changes'],
  },
  {
    slug: 'can-match',
    term: 'canMatch',
    short:
      'A route guard that runs while the URL is matched. When it returns false the route counts as missing: its lazy code is not downloaded and the next route is tried.',
    body: 'Use it for lazy areas a user may not open, and for two routes on one URL (admin and user dashboards). Guards shape the UI; the API must still check permissions.',
    example: {
      lang: 'angular-ts',
      code: "{ path: 'admin', canMatch: [() => inject(Auth).isAdmin()], loadChildren: () => import('./admin.routes') }",
    },
    related: ['lazy-loading', 'route', 'preloading'],
    lessons: ['/lazy-loading/can-match', '/guards-resolvers/can-match', '/scenarios/role-based-ui'],
  },
  {
    slug: 'catch-error',
    term: 'catchError',
    short:
      'An RxJS operator that catches an error in the stream and replaces it with a new Observable: a fallback value, `EMPTY`, or a clearer error from `throwError()`.',
    body: 'The source is finished either way. In a long-lived stream like a search box, put it inside the [[switch-map|switchMap]], on the inner request, so one failure does not end the whole stream.',
    example: {
      lang: 'angular-ts',
      code: 'this.api.getUsers().pipe(catchError(() => of([])));',
    },
    related: ['retry', 'observable', 'operator'],
    lessons: [
      '/rxjs-errors-sharing/catch-error',
      '/state-management/ngrx-effects',
      '/error-handling/error-layers',
      '/scenarios/search-debounce',
      '/scenarios/parallel-dashboard',
    ],
  },
  {
    slug: 'cdk',
    term: 'Component Dev Kit (CDK)',
    short:
      '`@angular/cdk`: unstyled building blocks for components: overlays, drag and drop, virtual scrolling, focus traps, live announcer, harnesses.',
    body: 'Angular Material is built on it, and you can use it on its own for your own components. It gives behaviour, not looks.',
    related: ['angular-material', 'overlay', 'drag-and-drop', 'virtual-scroll', 'focus-trap'],
    lessons: [
      '/material-cdk-a11y/cdk-overlay',
      '/material-cdk-a11y/cdk-drag-drop',
      '/material-cdk-a11y/accessibility',
      '/performance/virtual-scroll',
    ],
  },
  {
    slug: 'change-detection',
    term: 'Change detection',
    short:
      'How Angular keeps the screen in sync with the data: it re-checks templates and updates the DOM where values changed.',
    body: 'With Zone.js, Angular checked the component tree after every async event. With signals in a zoneless app, it refreshes only the components whose signals changed, that handled an event, or that called `markForCheck()`.',
    related: ['zone-js', 'zoneless', 'onpush', 'signal'],
    lessons: [
      '/signals-basics/what-is-a-signal',
      '/signals-basics/signal-vs-property',
      '/change-detection/how-it-works',
      '/change-detection/signals-precision',
      '/performance/profiling',
    ],
  },
  {
    slug: 'change-detector-ref',
    term: 'ChangeDetectorRef',
    short:
      "A component's handle on its own change detection: `markForCheck()` asks for a refresh, `detectChanges()` refreshes now, `detach()` and `reattach()` take the view out of automatic updates and back.",
    example: {
      lang: 'angular-ts',
      code: 'private readonly cdr = inject(ChangeDetectorRef);\n\nthis.price = next;\nthis.cdr.markForCheck();',
    },
    related: ['change-detection', 'onpush', 'tick'],
    lessons: ['/change-detection/change-detector-ref'],
  },
  {
    slug: 'chunk',
    term: 'Chunk (code splitting)',
    short:
      'A separate JavaScript file the build makes for code reached through a dynamic `import()`, downloaded only when that code is needed.',
    body: 'Code shared by several lazy files goes into a shared chunk. A normal (static) import from eager code pulls the file back into the eager bundle.',
    related: ['lazy-loading', 'bundle'],
    lessons: [
      '/lazy-loading/chunks',
      '/lazy-loading/why-lazy',
      '/deferrable-views/what-gets-deferred',
      '/performance/bundle-analysis',
      '/build-compilation/output-hashing',
    ],
  },
  {
    slug: 'ci-cd',
    term: 'CI/CD',
    short:
      'Continuous integration runs the same checks (lint, tests, build) on a clean machine for every push; continuous delivery ships a commit that passed.',
    body: 'With GitHub Actions the pipeline is a YAML file in `.github/workflows/`. A failed step skips the rest, so nothing broken ships.',
    related: ['build-configuration'],
    lessons: ['/deployment/ci-cd', '/testing-basics/why-test', '/security/no-secrets'],
  },
  {
    slug: 'circular-import',
    term: 'Circular import',
    short:
      'Two or more files that import each other, directly or through a barrel. One of them runs before the values it needs exist.',
    body: 'Depending on the bundler you get `undefined`, a silent `NaN`, or "Cannot access … before initialization". Break the cycle by moving the shared value into its own file, and never import your own folder\'s barrel.',
    related: ['barrel-file'],
    lessons: ['/architecture/aliases-barrels'],
  },
  {
    slug: 'cls',
    term: 'CLS (Cumulative Layout Shift)',
    short:
      'A Core Web Vital: how much the content jumps around while the page loads and while you read. Good is 0.1 or less.',
    body: "Each unexpected shift adds a score: how much of the screen moved, times how far. Shifts within 500 ms of a click or key press are expected and don't count. Reserve space for late content: `width` and `height` on images, `min-height` for banners and lists.",
    related: ['core-web-vitals', 'lcp', 'inp', 'ng-optimized-image'],
    lessons: ['/performance/web-vitals', '/performance/optimized-image'],
  },
  {
    slug: 'code-coverage',
    term: 'Code coverage',
    short:
      'Which statements, branches, functions and lines the tests ran. `ng test --coverage` prints it and writes an HTML report.',
    body: 'It shows untested code, not how well code is checked: a test without `expect` still counts. `coverageThresholds` fails the run below a limit.',
    example: { lang: 'bash', code: 'ng test --watch=false --coverage' },
    related: ['unit-test', 'vitest'],
    lessons: ['/testing-basics/coverage'],
  },
  {
    slug: 'cold-observable',
    term: 'Cold observable',
    short:
      'An Observable that creates a new producer for each subscriber, so every subscriber gets its own run from the start. Unicast.',
    body: 'Observables are cold by default: `of()`, `interval()` and `http.get()` all are. Subscribing twice to one `http.get()` sends two requests.',
    related: ['hot-observable', 'observable'],
    lessons: ['/rxjs-basics/cold-vs-hot'],
  },
  {
    slug: 'combine-latest',
    term: 'combineLatest',
    short:
      'An RxJS function that emits the latest value of every source whenever any of them emits, once each has emitted at least once.',
    body: 'Used for live combinations like filters plus a search term. A source that never emits blocks it, so form `valueChanges` usually get `startWith`. Compare [[fork-join|forkJoin]], which emits once at the end.',
    related: ['fork-join', 'observable', 'operator'],
    lessons: ['/rxjs-combination/combine-latest', '/rxjs-combination/compared'],
  },
  {
    slug: 'component',
    term: 'Component',
    short:
      'The main building block of an Angular app: a class, a template, styles and `@Component` metadata that together control one part of the UI.',
    example: {
      lang: 'angular-ts',
      code: "@Component({\n  selector: 'app-user-card',\n  template: `<h3>Hello {{ name() }}</h3>`,\n})\nexport class UserCard {\n  name = signal('Gojo');\n}",
    },
    related: ['decorator', 'metadata', 'template', 'selector', 'standalone-component'],
    lessons: ['/components/anatomy'],
  },
  {
    slug: 'component-fixture',
    term: 'ComponentFixture',
    short:
      'What `TestBed.createComponent()` returns: the rendered component with `nativeElement`, `componentInstance`, `componentRef.setInput()`, `debugElement` and `whenStable()`.',
    body: 'In zoneless tests (the default) it has `autoDetect` on; await `fixture.whenStable()` before reading the DOM.',
    example: {
      lang: 'angular-ts',
      code: 'const fixture = TestBed.createComponent(RamenCounter);\nawait fixture.whenStable();',
    },
    related: ['testbed', 'zoneless', 'pending-tasks'],
    lessons: [
      '/testing-basics/testbed-fixture',
      '/testing-basics/zoneless-tests',
      '/testing-advanced/component-test',
    ],
  },
  {
    slug: 'component-harness',
    term: 'Component harness',
    short:
      'A test API for a component, from `@angular/cdk/testing`: methods like `getName()` or `order()` instead of CSS selectors. Every call waits for Angular to be stable.',
    body: 'Extend `ComponentHarness`, set `hostSelector`, find inner elements with `locatorFor()`. Load it with `TestbedHarnessEnvironment.loader(fixture)`. Angular Material ships one for every component.',
    related: ['testbed', 'component-fixture', 'end-to-end-test', 'cdk'],
    lessons: ['/testing-advanced/harnesses'],
  },
  {
    slug: 'component-input-binding',
    term: 'withComponentInputBinding()',
    short:
      "A router feature that sets a routed component's inputs from path params, query params, route data and resolvers, matched by name.",
    body: "Inputs with no matching value are set to `undefined` by default, so a default value is lost; use a transform with a fallback or `unmatchedInputBehavior: 'undefinedIfStale'`.",
    example: { lang: 'angular-ts', code: 'provideRouter(routes, withComponentInputBinding())' },
    related: ['activated-route', 'route-param', 'input'],
    lessons: ['/route-params-data/input-binding'],
  },
  {
    slug: 'component-ref',
    term: 'ComponentRef',
    short:
      'What `createComponent()` returns: a handle to a component created from code, used to set inputs, reach the instance and destroy it.',
    body: '`setInput()` sets an input by its public name and marks the component for checking. `instance` is the component object, `hostView` its view, and `destroy()` removes it and runs `ngOnDestroy`.',
    example: {
      lang: 'angular-ts',
      code: "const ref = this.slot().createComponent(Toast);\nref.setInput('message', 'Saved');\nref.instance.closed.subscribe(() => ref.destroy());",
    },
    related: ['dynamic-component', 'view-container-ref', 'component'],
    lessons: ['/dynamic-components/create-component'],
  },
  {
    slug: 'computed',
    term: 'computed()',
    short:
      'A read-only signal derived from other signals. It is lazy and cached, and recalculates only when a signal it read changes.',
    example: { lang: 'angular-ts', code: 'total = computed(() => this.price() * this.qty());' },
    related: ['signal', 'effect'],
    lessons: [
      '/signals-basics/computed',
      '/performance/template-calls',
      '/scenarios/data-table',
      '/scenarios/shopping-cart',
    ],
  },
  {
    slug: 'content-projection',
    term: 'Content projection',
    short:
      'Passing HTML from a parent into a child component, which shows it where its template has `<ng-content>`.',
    body: "The projected content belongs to the parent: the parent creates it and its bindings use the parent's data. The child only decides where it appears. The child sees it in `ngAfterContentInit` and with `contentChild()`.",
    example: {
      lang: 'angular-html',
      code: '<!-- parent -->\n<app-card>\n  <p>Projected into the card</p>\n</app-card>\n\n<!-- card template -->\n<div class="card"><ng-content /></div>',
    },
    related: ['component', 'lifecycle-hook', 'template'],
    lessons: ['/lifecycle-hooks/content-vs-view', '/architecture/reusable-components'],
  },
  {
    slug: 'content-query',
    term: 'Content query',
    short:
      'A query (`contentChild()`, `contentChildren()`) that finds elements, directives or components in the content projected into a component.',
    body: "It sees only what the parent put between the component's tags, never the component's own template. `contentChildren()` looks at direct children by default; `{ descendants: true }` looks deeper. A tabs component uses one to find its tabs.",
    example: {
      lang: 'angular-ts',
      code: 'readonly tabs = contentChildren(Tab);',
    },
    related: ['content-projection', 'view-child', 'query-list'],
    lessons: ['/content-projection/content-queries'],
  },
  {
    slug: 'control-flow',
    term: 'Control flow',
    short:
      'The template blocks `@if`, `@for` and `@switch` that decide what is shown, hidden or repeated. Built into Angular since v17.',
    body: 'They are part of the template syntax, so nothing is imported. They replaced the [[structural-directive|structural directives]] `*ngIf`, `*ngFor` and `ngSwitch`.',
    example: {
      lang: 'angular-html',
      code: '@if (user(); as user) {\n  <p>Hi {{ user.name }}</p>\n} @else {\n  <p>Please log in</p>\n}',
    },
    related: ['template', 'track', 'structural-directive'],
    lessons: [
      '/control-flow/if-else',
      '/control-flow/for-track',
      '/control-flow/switch',
      '/whats-new/migrations',
      '/whats-new/version-timeline',
    ],
  },
  {
    slug: 'control-value-accessor',
    term: 'ControlValueAccessor',
    short:
      'The interface that connects a component to the forms API: `writeValue`, `registerOnChange`, `registerOnTouched` and `setDisabledState`. The component provides itself as `NG_VALUE_ACCESSOR`.',
    example: {
      lang: 'angular-ts',
      code: 'providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: StarRating, multi: true }]',
    },
    related: ['custom-form-control', 'ng-control'],
    lessons: ['/custom-form-controls/cva-methods', '/custom-form-controls/star-rating'],
  },
  {
    slug: 'core-web-vitals',
    term: 'Core Web Vitals',
    short:
      'Three numbers Google uses to judge how a page feels to real users: LCP (loading), CLS (visual stability) and INP (response to input).',
    body: 'Good is LCP ≤ 2.5 s, CLS ≤ 0.1 and INP ≤ 200 ms, measured on real Chrome users at the 75th percentile. Lighthouse measures them on your machine (except INP, which needs real clicks). The `web-vitals` npm package reports them from your app.',
    related: ['lcp', 'cls', 'inp'],
    lessons: ['/performance/web-vitals', '/performance/profiling'],
  },
  {
    slug: 'cors',
    term: 'CORS',
    short:
      'Cross-Origin Resource Sharing: a browser rule that lets a page read a response from another origin only if that server allows it with an `Access-Control-Allow-Origin` header.',
    body: 'An origin is protocol + host + port, so `localhost:4000` and `127.0.0.1:4000` are different origins. A blocked request reaches your code as status 0; the reason is only in the console. The fix is on the server, or a dev-server proxy during development.',
    related: ['http-client', 'interceptor'],
    lessons: ['/http-client/cors-proxy', '/http-client/real-api'],
  },
  {
    slug: 'cross-field-validation',
    term: 'Cross-field validation',
    short:
      'A rule that compares two or more fields, like "the passwords match". The validator goes on the group that holds them, so the error belongs to the group.',
    related: ['validator', 'ng-model-group'],
    lessons: ['/template-driven-forms/custom-validators'],
  },
  {
    slug: 'crud',
    term: 'CRUD',
    short:
      'Create, Read, Update, Delete: the four basic actions on data. In a [[rest-api|REST API]] they are POST, GET, PUT or PATCH, and DELETE.',
    body: 'The most common machine test is a CRUD screen: an API service with one method per call, a list in a signal, and an update of that list from each server answer instead of a full reload.',
    related: ['rest-api', 'http-client', 'optimistic-update'],
    lessons: ['/http-client/crud', '/reactive-forms/crud-form', '/scenarios/crud-app'],
  },
  {
    slug: 'csp',
    term: 'Content Security Policy (CSP)',
    short:
      'A header or `<meta>` tag that tells the browser which scripts and styles may run, so injected inline scripts are blocked.',
    body: "Angular's `autoCsp` build option writes a hash-based policy for `index.html`, and `CSP_NONCE` adds a nonce to Angular's `<style>` tags.",
    example: { lang: 'angular-ts', code: "Content-Security-Policy: script-src 'self'" },
    related: ['xss', 'trusted-types'],
    lessons: ['/security/csp-trusted-types'],
  },
  {
    slug: 'csr',
    term: 'CSR (Client-Side Rendering)',
    short:
      'The server sends an almost empty HTML page and JavaScript builds the page in the browser. The default for a single-page app without SSR.',
    body: 'In an SSR app, a route with `RenderMode.Client` is client-rendered: its HTML has no content and the `<body>` gets an `ngcm` attribute.',
    related: ['ssr', 'prerendering', 'spa', 'hybrid-rendering'],
    lessons: [
      '/ssr-hydration/rendering-modes',
      '/ssr-hydration/how-this-app-renders',
      '/ssr-hydration/hybrid-routes',
    ],
  },
  {
    slug: 'custom-element',
    term: 'Custom element',
    short:
      'A browser-native HTML tag defined with JavaScript (`customElements.define()`), usable in any page or framework. Part of the Web Components standards.',
    body: 'Angular Elements turns an Angular component into one with `createCustomElement()`. Its inputs become attributes and properties, and its outputs become DOM `CustomEvent`s.',
    example: {
      lang: 'angular-ts',
      code: "customElements.define('mastery-like-badge', createCustomElement(LikeBadge, { injector }));",
    },
    related: ['component', 'dynamic-component'],
    lessons: ['/dynamic-components/angular-elements', '/architecture/micro-frontends'],
  },
  {
    slug: 'custom-form-control',
    term: 'Custom form control',
    short:
      'A component you write (a star rating, a date picker) that works with `formControlName`, `ngModel` and `formField` like a native input.',
    body: 'It implements `ControlValueAccessor`, or, since Angular 22, simply has a `value` or `checked` model (`FormValueControl`, `FormCheckboxControl`).',
    related: ['control-value-accessor', 'form-value-control'],
    lessons: [
      '/custom-form-controls/why-custom-controls',
      '/custom-form-controls/works-everywhere',
    ],
  },
  {
    slug: 'data-binding',
    term: 'Data binding',
    short:
      'The communication between a component class (TS) and its template (HTML): interpolation, property binding, event binding and two-way binding.',
    related: ['interpolation', 'property-binding', 'event-binding', 'two-way-binding'],
    lessons: ['/data-binding/overview'],
  },
  {
    slug: 'debouncing',
    term: 'Debouncing',
    short:
      'Waiting until events stop for a while, then reacting once to the last one. In RxJS: `debounceTime(ms)`.',
    body: 'The classic use is a search box: one request after the user stops typing, instead of one per key. Compare [[throttling|throttling]], which reacts at once and then ignores events for a while.',
    related: ['throttling', 'operator'],
    lessons: [
      '/rxjs-basic-operators/debounce-throttle',
      '/performance/network-caching',
      '/scenarios/search-debounce',
    ],
  },
  {
    slug: 'decorator',
    term: 'Decorator',
    short:
      'A TypeScript feature, written with `@`, that attaches metadata to a class, property, method or parameter, telling Angular how to treat it.',
    body: 'Under the hood, a decorator is just a function. Modern Angular replaces most property and parameter decorators with functions like `input()`, `output()` and `inject()`, but class decorators like `@Component` stay.',
    example: {
      lang: 'angular-ts',
      code: "@Component({ selector: 'app-user', template: '<p>Hi</p>' })\nexport class User {}",
    },
    related: ['metadata', 'component', 'typescript'],
    lessons: ['/typescript/decorators', '/components/decorator-types'],
  },
  {
    slug: 'deep-link',
    term: 'Deep link',
    short:
      'A URL that opens a page inside the app directly, like `/products/2`, from a bookmark, a shared link or a reload.',
    body: 'The browser asks the server for that exact path, so the server (or SSR, or a rewrite rule) must answer it with the app.',
    related: ['location-strategy', 'spa', 'ssr'],
    lessons: ['/routing-basics/location-strategies'],
  },
  {
    slug: 'defer-block',
    term: '@defer block (deferrable view)',
    short:
      'A template block whose content is lazy-loaded: its standalone components, directives and pipes go into a separate chunk, downloaded when a trigger fires.',
    body: 'Until then it shows the optional `@placeholder`; during the download `@loading`; if the download fails `@error`. With no trigger it loads `on idle`. On the server no trigger fires, so SSR sends the placeholder.',
    example: {
      lang: 'angular-html',
      code: '@defer (on viewport) {\n  <app-comments />\n} @placeholder {\n  <p>Comments</p>\n}',
    },
    related: ['defer-trigger', 'prefetch', 'lazy-loading', 'chunk'],
    lessons: [
      '/deferrable-views/defer-blocks',
      '/deferrable-views/loading-states',
      '/deferrable-views/what-gets-deferred',
      '/deferrable-views/defer-vs-lazy-route',
      '/deferrable-views/testing-defer',
      '/ssr-hydration/incremental-hydration',
      '/error-handling/defer-resource-errors',
    ],
  },
  {
    slug: 'defer-trigger',
    term: '@defer trigger',
    short:
      'What tells a `@defer` block to load: `on idle` (default), `viewport`, `interaction`, `hover`, `immediate`, `timer(…)`, or `when` a condition is true.',
    body: 'Several triggers separated by `;` mean "whichever fires first". Each fires once: after that the content stays. Without a target, `viewport`, `interaction` and `hover` watch the `@placeholder`.',
    example: { lang: 'angular-html', code: '@defer (on interaction; on timer(15s)) { … }' },
    related: ['defer-block', 'prefetch', 'intersection-observer', 'request-idle-callback'],
    lessons: ['/deferrable-views/triggers'],
  },
  {
    slug: 'dependency-injection',
    term: 'Dependency injection (DI)',
    short:
      'A design pattern where Angular creates the objects a class needs, like services, and hands them over, instead of the class creating them itself.',
    body: 'We ask for a dependency with `inject()`, and Angular looks it up through its injectors using the registered providers. Topic 15 goes deep into it.',
    example: {
      lang: 'angular-ts',
      code: 'export class Cart {\n  private http = inject(HttpClient);\n}',
    },
    related: ['provider', 'service', 'injection-context'],
    lessons: ['/components/metadata'],
  },
  {
    slug: 'deprecation',
    term: 'Deprecation',
    short:
      'An API marked as "still works, but will be removed": its docs get a `@deprecated` tag and the editor strikes it through. Angular keeps a deprecated API for at least two major versions and says what to use instead.',
    example: {
      lang: 'angular-html',
      code: '<!-- NgIf: @deprecated 20.0, use @if -->\n<p *ngIf="open">Open</p>',
    },
    related: ['developer-preview', 'ng-update', 'migration-schematic'],
    lessons: ['/whats-new/version-timeline', '/whats-new/migrations'],
  },
  {
    slug: 'design-token',
    term: 'Design tokens',
    short:
      'Named design values (colors, fonts, sizes) stored as CSS custom properties, like `--mat-sys-primary`, that components read instead of hard-coding.',
    body: "Change a token and every component that reads it follows. Material's `mat.theme()` writes about 165 of them; `mat.button-overrides()` and friends change single tokens.",
    example: {
      lang: 'scss',
      code: 'button {\n  background: var(--mat-sys-primary);\n}',
    },
    related: ['angular-material'],
    lessons: ['/material-cdk-a11y/material-setup'],
  },
  {
    slug: 'destroy-ref',
    term: 'DestroyRef',
    short:
      'An object that stands for the lifetime of a component, directive or service; `onDestroy()` registers cleanup for when it ends.',
    body: '`inject(DestroyRef)` must run in an injection context. Because it can be injected inside any function, cleanup can live next to its setup in a reusable helper. `takeUntilDestroyed()` uses it to complete an Observable, and `destroyed` tells whether the owner is already gone.',
    example: {
      lang: 'angular-ts',
      code: 'const destroyRef = inject(DestroyRef);\nconst id = setInterval(tick, 1000);\ndestroyRef.onDestroy(() => clearInterval(id));',
    },
    related: ['injection-context', 'lifecycle-hook', 'memory-leak', 'observable'],
    lessons: ['/lifecycle-hooks/destroy-ref', '/performance/memory-leaks'],
  },
  {
    slug: 'developer-preview',
    term: 'Developer preview',
    short:
      'The stage between experimental and stable: an API that works and is meant to be tried, but whose shape can still change in a minor version. Stable APIs follow the deprecation rules; previews do not.',
    body: 'Angular tags each public API in its type definitions: `@experimental` (may change or go away), `@developerPreview` (usable, may still change) and `@publicApi 20.0` (stable since 20.0). Signals, for example, went from developer preview in v16 to stable in v17 to v20.',
    related: ['deprecation', 'semver'],
    lessons: ['/whats-new/version-timeline'],
  },
  {
    slug: 'directionality',
    term: 'Directionality',
    short:
      'The Angular CDK service (`@angular/cdk/bidi`) that tells a component whether it is in a left-to-right or right-to-left part of the page.',
    body: "The root one reads `dir` from `<body>` or `<html>` once. Import the CDK's `Dir` directive so an element with `dir` provides its own, with a `dirChange` output.",
    example: {
      lang: 'angular-ts',
      code: 'readonly direction = inject(Directionality); // .value, .valueSignal(), .change',
    },
    related: ['rtl'],
    lessons: ['/i18n/rtl'],
  },
  {
    slug: 'directive',
    term: 'Directive',
    short:
      'A class that adds behaviour to elements in a template. A component is a directive with a template; an attribute directive changes an existing element.',
    body: '`ngModel` is an attribute directive. The built-in `@if` and `@for` blocks replaced the old structural directives `*ngIf` and `*ngFor`. Topic 09 covers writing our own.',
    related: ['component', 'attribute-directive', 'structural-directive', 'host-directives'],
    lessons: ['/directives/directive-types', '/data-binding/template-refs'],
  },
  {
    slug: 'dirty',
    term: 'Dirty / pristine',
    short:
      'A form control is `dirty` once the user has changed its value, and `pristine` until then. Setting the value from code keeps it pristine.',
    body: 'Dirty never turns back by itself: typing a letter and deleting it leaves the control dirty. `markAsPristine()` or a reset clears it. Angular adds the `ng-dirty` or `ng-pristine` class.',
    related: ['touched', 'form-control'],
    lessons: ['/template-driven-forms/control-states', '/template-driven-forms/css-classes'],
  },
  {
    slug: 'dom',
    term: 'DOM',
    short:
      "Document Object Model: the browser's tree of objects that represents the page, which JavaScript (and Angular) reads and changes.",
    body: 'Our templates describe the DOM. Angular creates the elements once, then changes only the nodes whose values changed.',
    related: ['dom-property', 'html-attribute', 'change-detection'],
    lessons: [
      '/data-binding/property-vs-attribute',
      '/signals-basics/signals-in-templates',
      '/ssr-hydration/browser-only-code',
    ],
  },
  {
    slug: 'dom-property',
    term: 'DOM property',
    short:
      "A value on an element's JavaScript object, like `input.value` or `button.disabled`. It holds the current value and can be any type.",
    related: ['html-attribute', 'property-binding', 'dom'],
    lessons: ['/data-binding/property-vs-attribute', '/data-binding/property'],
  },
  {
    slug: 'dom-sanitizer',
    term: 'DomSanitizer',
    short:
      "The service behind Angular's XSS protection: `sanitize(context, value)` cleans a value, and `bypassSecurityTrust…()` marks one as trusted.",
    body: "A bypassed value is used exactly as given, so only bypass values you control or checked against an allowlist. Resource URLs like an iframe's `[src]` always need `bypassSecurityTrustResourceUrl()`.",
    example: {
      lang: 'angular-ts',
      code: 'this.sanitizer.bypassSecurityTrustResourceUrl(checkedUrl);',
    },
    related: ['sanitization', 'xss'],
    lessons: ['/security/dom-sanitizer'],
  },
  {
    slug: 'drag-and-drop',
    term: 'Drag and drop (CDK)',
    short:
      '`cdkDrag` and `cdkDropList` from the CDK: sortable lists and boards. The CDK animates; your `drop()` handler updates the data.',
    body: 'Use `moveItemInArray()` inside one list and `transferArrayItem()` between lists. It has no keyboard support, so add buttons that do the same move.',
    related: ['cdk', 'accessibility'],
    lessons: ['/material-cdk-a11y/cdk-drag-drop'],
  },
  {
    slug: 'dynamic-component',
    term: 'Dynamic component',
    short:
      'A component created from TypeScript at runtime instead of being written in a template, for toasts, dialogs or widgets chosen by data.',
    body: 'Created with `ViewContainerRef.createComponent()`, the standalone `createComponent()` function, or rendered from a variable with `NgComponentOutlet`. Its code can be lazy-loaded with `import()`.',
    example: {
      lang: 'angular-ts',
      code: "const ref = this.slot().createComponent(Toast, {\n  bindings: [inputBinding('message', message)],\n});",
    },
    related: ['component-ref', 'view-container-ref', 'lazy-loading'],
    lessons: ['/dynamic-components/create-component'],
  },
  {
    slug: 'dynamic-form',
    term: 'Dynamic form',
    short:
      'A form built from data, such as a list of field configs from the server, instead of a hand-written template: one control per field, the input picked by the field type.',
    body: 'Fields that depend on others are disabled while hidden, so they skip validation and leave `form.value`. A bound `[type]` attribute loses the number value accessor; use a static `type="number"`.',
    related: ['reactive-form', 'form-group', 'form-record', 'validator'],
    lessons: ['/reactive-forms/dynamic-json-form', '/scenarios/dynamic-form'],
  },
  {
    slug: 'eager-change-detection',
    term: 'Eager (change detection)',
    short:
      '`ChangeDetectionStrategy.Eager`: the component is checked every time its parent is. It was the default (named `Default`) until Angular 22 made OnPush the default.',
    related: ['onpush', 'change-detection'],
    lessons: ['/change-detection/onpush-vs-eager'],
  },
  {
    slug: 'effect',
    term: 'effect()',
    short:
      'A function that runs automatically whenever the signals it reads change. We use it only for side effects, like logging or saving to localStorage.',
    body: 'An effect must be created in an injection context. It runs once at the start, then again (asynchronously) after the signals it read change.',
    example: {
      lang: 'angular-ts',
      code: "constructor() {\n  effect(() => localStorage.setItem('draft', this.draft()));\n}",
    },
    related: ['signal', 'computed', 'injection-context'],
    lessons: [
      '/signals-basics/effect',
      '/signals-basics/injection-context',
      '/testing-advanced/signals-test',
    ],
  },
  {
    slug: 'element-injector',
    term: 'Element injector',
    short:
      'The injector of one component or directive, filled from its `providers` and `viewProviders`. It is created and destroyed with the element.',
    body: 'When something calls `inject()`, Angular first walks up the element injectors of the parent elements, and only then asks the environment injectors.',
    related: ['injector', 'environment-injector', 'provider'],
    lessons: ['/advanced-di/injector-tree', '/advanced-di/view-providers'],
  },
  {
    slug: 'element-ref',
    term: 'ElementRef',
    short:
      'An Angular service that wraps the actual DOM element. Its `nativeElement` is the real HTML element.',
    body: 'Use it to read from the DOM or to call `focus()`, inside `afterNextRender`. For changing the DOM, a binding or [[renderer2|Renderer2]] comes first.',
    related: ['renderer2', 'dom', 'host-element'],
    lessons: ['/directives/renderer2', '/directives/custom-attribute'],
  },
  {
    slug: 'end-to-end-test',
    term: 'End-to-end (e2e) test',
    short:
      'A test that drives the real app in a real browser, through the real server: open a page, click, type, check what the user sees.',
    body: "It catches what unit tests can't (routing, the server, CSS), but is slower, so keep it for the main journeys. Angular apps usually use Playwright or Cypress.",
    related: ['playwright', 'unit-test'],
    lessons: ['/testing-advanced/e2e-playwright'],
  },
  {
    slug: 'entity-adapter',
    term: 'Entity adapter',
    short:
      'From @ngrx/entity: keeps a collection as `{ ids, entities }` and gives reducers ready-made immutable updates (`addOne`, `upsertOne`, `updateOne`, `removeOne`) and selectors (`selectAll`, `selectTotal`).',
    example: {
      lang: 'angular-ts',
      code: 'const adapter = createEntityAdapter<Product>();\n\non(added, (state, { product }) => adapter.addOne(product, state));',
    },
    related: ['reducer', 'ngrx-selector', 'ngrx'],
    lessons: ['/state-management/ngrx-entity'],
  },
  {
    slug: 'environment-injector',
    term: 'Environment injector',
    short:
      'An injector for a whole app or route: the root injector, one per lazy-loaded route, and the platform injector above them.',
    body: '`provideRouter()`, `provideHttpClient()` and other `provideX()` functions return `EnvironmentProviders`, which only environment injectors accept.',
    related: ['injector', 'element-injector', 'lazy-loading'],
    lessons: [
      '/advanced-di/injector-tree',
      '/advanced-di/provide-functions',
      '/architecture/this-repo-structure',
    ],
  },
  {
    slug: 'error-handler',
    term: 'ErrorHandler',
    short:
      "The one place Angular sends every error it catches: event handlers, templates, effects and lifecycle hooks. The default one only prints `console.error('ERROR', error)`.",
    body: 'Replace it with `{ provide: ErrorHandler, useClass: AppErrorHandler }` to show a message or report errors. Its optional `onViewError(error, details)` gets rendering errors with details about where they happened.',
    example: { lang: 'angular-ts', code: '{ provide: ErrorHandler, useClass: AppErrorHandler }' },
    related: ['global-error-listeners', 'boundary-block', 'error-reporting'],
    lessons: [
      '/error-handling/global-error-handler',
      '/error-handling/error-ui',
      '/error-handling/error-reporting',
    ],
  },
  {
    slug: 'error-reporting',
    term: 'Error reporting',
    short:
      "Sending the errors that happen on users' screens to a server, so the team can see and fix them.",
    body: 'A reporting `ErrorHandler` groups repeats, skips expected errors, sends batches (with `navigator.sendBeacon()` when the tab closes) and never throws. Readable stacks need source maps.',
    related: ['error-handler', 'source-map'],
    lessons: ['/error-handling/error-reporting'],
  },
  {
    slug: 'esbuild',
    term: 'esbuild',
    short:
      'A very fast JavaScript and TypeScript bundler written in Go. The Angular application builder uses it to bundle your code into files.',
    body: 'esbuild does the bundling, tree shaking and minifying; the Angular compiler plugin inside it compiles the templates. It is why builds got several times faster than with webpack.',
    related: ['application-builder', 'vite', 'bundle'],
    lessons: ['/build-compilation/esbuild-vite'],
  },
  {
    slug: 'eslint',
    term: 'ESLint',
    short:
      'The linter: it reads code and reports risky or non-standard patterns, like `any`, unused variables or a `<div (click)>` with no keyboard support.',
    body: '`ng add angular-eslint` sets it up with typescript-eslint and angular-eslint rules for `.ts` files and templates; `ng lint` runs it. Rules can be errors or warnings, and many have an automatic `--fix`.',
    related: ['prettier', 'strict-mode', 'style-guide'],
    lessons: ['/architecture/code-quality'],
  },
  {
    slug: 'event-binding',
    term: 'Event binding',
    short:
      'Listening to a DOM event or a component output with `(event)="handler()"`, so data flows from the view back to TS.',
    body: 'Inside the handler, `$event` holds the event data: the browser event for DOM events, or the emitted value for a component `output()`.',
    example: { lang: 'angular-html', code: '<button (click)="save()">Save</button>' },
    related: ['data-binding', 'two-way-binding'],
    lessons: ['/data-binding/events', '/data-binding/key-events'],
  },
  {
    slug: 'event-emitter',
    term: 'EventEmitter',
    short:
      'The class behind the older `@Output()`. Calling `.emit(value)` sends the value to the parent as `$event`.',
    body: 'The modern [[output|`output()`]] function does the same job without RxJS.',
    related: ['output', 'event-binding'],
    lessons: ['/component-communication/input-output'],
  },
  {
    slug: 'event-replay',
    term: 'Event replay',
    short:
      'Recording clicks and other events that happen on server-rendered HTML before Angular has hydrated it, then replaying them once the app is ready.',
    body: 'The server marks elements that have listeners with a `jsaction` attribute and inlines a tiny capture script. On by default with `provideClientHydration()` in Angular 22.',
    related: ['hydration', 'incremental-hydration', 'app-stability'],
    lessons: ['/ssr-hydration/hydration-event-replay', '/ssr-hydration/incremental-hydration'],
  },
  {
    slug: 'exhaust-map',
    term: 'exhaustMap',
    short:
      'A flattening operator that ignores new values while its inner Observable is still running. Use it for a submit button that must not send twice, or for polling a slow server.',
    body: 'Compare: [[switch-map|`switchMap`]] cancels the running inner Observable, `concatMap` queues the new value, `mergeMap` runs both.',
    example: {
      lang: 'angular-ts',
      code: 'timer(0, 2000).pipe(exhaustMap(() => this.http.get(url)))',
    },
    related: ['switch-map', 'higher-order-observable', 'polling'],
    lessons: ['/rxjs-flattening/exhaust-map', '/rxjs-flattening/compared', '/scenarios/polling'],
  },
  {
    slug: 'export-as',
    term: 'exportAs',
    short:
      'A name a directive publishes, so a template reference like `#ref="name"` points at the directive instead of the element.',
    example: {
      lang: 'angular-html',
      code: '<input [(ngModel)]="email" #state="ngModel" />\n<p>Valid: {{ state.valid }}</p>',
    },
    related: ['template-reference-variable', 'directive'],
    lessons: ['/directives/export-as'],
  },
  {
    slug: 'facade',
    term: 'Facade',
    short:
      'A service that hides the state layer from components: they call `cart.add()` and read `cart.count()`, and only the facade knows whether NgRx Store, a SignalStore or a plain service is behind it.',
    related: ['service', 'ngrx', 'signal-store', 'dependency-injection'],
    lessons: ['/state-management/facade'],
  },
  {
    slug: 'fake-timers',
    term: 'Fake timers',
    short:
      'A clock the test controls: after `vi.useFakeTimers()`, `vi.advanceTimersByTime(300)` fires a 300 ms timer at once, and `vi.setSystemTime()` sets `new Date()`.',
    body: "They make timer code fast and exact to test. In zoneless apps they replace Angular's `fakeAsync()` and `tick()`, which need Zone.js.",
    example: { lang: 'angular-ts', code: 'vi.useFakeTimers();\nvi.advanceTimersByTime(300);' },
    related: ['vitest', 'test-double'],
    lessons: ['/testing-advanced/fake-timers'],
  },
  {
    slug: 'feature-module',
    term: 'Feature module',
    short:
      'An NgModule for one part of the app (its declarations and routes), usually loaded lazily with `loadChildren`. A lazy feature module gets its own injector.',
    body: 'Classic NgModule apps pair it with a `CoreModule` (singletons, imported once) and a `SharedModule` (reusable declarations, exported). In standalone apps a feature is a folder with a `Routes` file instead.',
    example: {
      lang: 'angular-ts',
      code: "{ path: 'orders', loadChildren: () => import('./orders/orders.module').then((m) => m.OrdersModule) }",
    },
    related: ['ngmodule', 'lazy-loading', 'for-root'],
    lessons: ['/architecture/ngmodule-structure'],
  },
  {
    slug: 'field-tree',
    term: 'Field tree',
    short:
      'What `form()` returns: one field for every property of the model, nested like the model. Call a field to get its state: `profile.address.city().value()`.',
    related: ['signal-forms', 'form-field'],
    lessons: ['/signal-forms/basic-form', '/signal-forms/field-state'],
  },
  {
    slug: 'file-replacements',
    term: 'fileReplacements',
    short:
      'A build option that swaps one source file for another at build time. Used for environment files: the app imports `environment.ts`, the build decides which content it gets.',
    body: 'Only the chosen file ends up in the bundle. Everything in environment files is public, so they must never hold secrets.',
    example: {
      lang: 'json',
      code: '"fileReplacements": [{ "replace": "src/environments/environment.ts", "with": "src/environments/environment.development.ts" }]',
    },
    related: ['build-configuration', 'runtime-config'],
    lessons: ['/deployment/build-configs'],
  },
  {
    slug: 'first-class-function',
    term: 'First-class function',
    short:
      'Functions are values: they can be stored in variables, passed as arguments and returned from other functions. JavaScript has this.',
    body: 'Angular uses it everywhere: `loadComponent: () => import(...)` passes a function, `count.update(fn)` takes one, and so do `computed()` and `effect()`.',
    example: {
      lang: 'angular-ts',
      code: 'const double = (n: number) => n * 2; // stored in a variable\n[1, 2, 3].map(double); // passed as an argument',
    },
    related: ['computed', 'lazy-loading'],
  },
  {
    slug: 'focus-trap',
    term: 'Focus trap',
    short:
      'Keeping keyboard focus inside a box (a dialog) so Tab cycles through its controls instead of the page behind it.',
    body: "The CDK's `cdkTrapFocus` adds an invisible anchor before and after the box that sends focus back in. `MatDialog` traps focus, then returns it to the opener when it closes.",
    related: ['accessibility', 'cdk'],
    lessons: ['/material-cdk-a11y/accessibility', '/material-cdk-a11y/material-components'],
  },
  {
    slug: 'for-root',
    term: 'forRoot / forChild',
    short:
      'Static methods on an NgModule that return a `ModuleWithProviders`: `forRoot()` with the providers (for the root, once), `forChild()` without them (for features).',
    body: 'This keeps one set of singletons when a lazy feature module imports the same module. `RouterModule.forRoot(routes)` and `RouterModule.forChild(routes)` are the best-known pair.',
    related: ['ngmodule', 'feature-module', 'provider'],
    lessons: ['/architecture/ngmodule-structure'],
  },
  {
    slug: 'fork-join',
    term: 'forkJoin',
    short:
      'An RxJS function that runs several Observables in parallel and emits once, with the last value of each, when all of them complete. Like `Promise.all`.',
    body: 'The usual way to load independent HTTP calls together. One error fails it and cancels the rest, and a source that never completes makes it wait forever. Compare [[combine-latest|combineLatest]].',
    example: {
      lang: 'angular-ts',
      code: 'forkJoin({ user: this.api.getUser(id), orders: this.api.getOrders(id) })\n  .subscribe(({ user, orders }) => this.show(user, orders));',
    },
    related: ['combine-latest', 'observable', 'promise'],
    lessons: [
      '/rxjs-combination/fork-join',
      '/rxjs-combination/compared',
      '/scenarios/parallel-dashboard',
    ],
  },
  {
    slug: 'form-array',
    term: 'FormArray',
    short:
      'A list of controls whose length changes at runtime (phone numbers, order lines). Change it with `push()`, `removeAt()` and `clear()`.',
    body: '`patchValue()` never adds items and `reset()` never removes them: to load a list of another length, `clear()` and `push()` one control per item.',
    related: ['form-group', 'form-control'],
    lessons: ['/reactive-forms/form-array'],
  },
  {
    slug: 'form-builder',
    term: 'FormBuilder',
    short:
      'A service that builds `FormGroup`, `FormControl` and `FormArray` objects with less code. `fb.nonNullable` makes `reset()` return to the start values instead of `null`.',
    related: ['form-group', 'reactive-form'],
    lessons: ['/reactive-forms/form-builder'],
  },
  {
    slug: 'form-control',
    term: 'FormControl',
    short:
      'The object behind one form field: it holds the value, the validators, the errors and the states (valid, touched, dirty). Groups of them form a `FormGroup`.',
    body: 'In template-driven forms, each `ngModel` creates one for you. In reactive forms, you create them in the class and connect them with `formControlName`.',
    related: ['ng-model', 'validator', 'touched', 'dirty'],
    lessons: ['/template-driven-forms/ng-model', '/reactive-forms/controls-groups'],
  },
  {
    slug: 'form-field',
    term: '[formField]',
    short:
      'The Signal Forms directive that binds an input (or a custom control) to a field, both ways, and sets attributes like `required` and `min` from the rules.',
    example: { lang: 'angular-html', code: '<input [formField]="profile.email" />' },
    related: ['signal-forms', 'field-tree', 'form-value-control'],
    lessons: ['/signal-forms/basic-form', '/signal-forms/custom-control'],
  },
  {
    slug: 'form-group',
    term: 'FormGroup',
    short:
      'A set of named controls with one combined value, validity and state. Groups can nest; a group validator can compare its controls.',
    example: {
      lang: 'angular-ts',
      code: "readonly profile = new FormGroup({\n  name: new FormControl('', Validators.required),\n  address: new FormGroup({ city: new FormControl('') }),\n});",
    },
    related: ['form-control', 'form-array', 'form-record', 'reactive-form'],
    lessons: [
      '/reactive-forms/controls-groups',
      '/reactive-forms/cross-field',
      '/scenarios/multi-step-form',
      '/scenarios/dynamic-form',
    ],
  },
  {
    slug: 'form-record',
    term: 'FormRecord',
    short:
      'A `FormGroup` whose keys are known only at runtime and whose controls all have the same type. Add and remove them with `addControl()` and `removeControl()`.',
    related: ['form-group', 'typed-form'],
    lessons: ['/reactive-forms/typed-forms', '/reactive-forms/dynamic-json-form'],
  },
  {
    slug: 'form-schema',
    term: 'Schema (Signal Forms)',
    short:
      "The function given to `form()` that lists a form's rules: validators like `required`, logic like `disabled` and `hidden`. `schema()` and `apply()` make sets of rules reusable.",
    related: ['signal-forms', 'validator'],
    lessons: [
      '/signal-forms/validation',
      '/signal-forms/custom-validate',
      '/signal-forms/conditional-logic',
    ],
  },
  {
    slug: 'form-value-control',
    term: 'FormValueControl',
    short:
      'The Angular 22 contract for a custom form control without `ControlValueAccessor`: a `value = model()` (or `checked = model()` for `FormCheckboxControl`), plus optional inputs like `disabled` and a `touch` output.',
    related: ['custom-form-control', 'model'],
    lessons: ['/custom-form-controls/toggle-switch'],
  },
  {
    slug: 'framework',
    term: 'Framework',
    short:
      'A complete set of tools with its own rules and structure for building whole apps. It calls our code, not the other way round.',
    related: ['library', 'spa'],
    lessons: ['/introduction/framework-vs-library'],
  },
  {
    slug: 'generics',
    term: 'Generics',
    short:
      'TypeScript type parameters, like `<T>`, that let one function, class or interface work with many types while staying type-safe.',
    example: {
      lang: 'angular-ts',
      code: "users = signal<User[]>([]);\nthis.http.get<User[]>('/api/users');",
    },
    related: ['typescript'],
    lessons: ['/typescript/generics'],
  },
  {
    slug: 'global-error-listeners',
    term: 'provideBrowserGlobalErrorListeners()',
    short:
      "Listens to the window's `error` and `unhandledrejection` events and sends those errors to the `ErrorHandler`.",
    body: 'Without it, errors thrown in a `setTimeout` or a promise nobody catches never reach the handler. `ng new` adds it to `app.config.ts`.',
    related: ['error-handler'],
    lessons: ['/error-handling/global-error-handler'],
  },
  {
    slug: 'headless-component',
    term: 'Headless component',
    short:
      'A component or directive that brings behaviour (keyboard, focus, ARIA, state) but no styles, so it fits any design.',
    body: 'Angular Aria and the CDK are headless; Angular Material is fully styled on top of them.',
    related: ['angular-aria', 'cdk'],
    lessons: ['/material-cdk-a11y/angular-aria'],
  },
  {
    slug: 'higher-order-observable',
    term: 'Higher-order Observable',
    short:
      'An Observable whose values are Observables, like `ids$.pipe(map((id) => getUser(id)))`. Flattening operators subscribe to the inner ones for you.',
    body: 'The fix is a flattening operator: [[switch-map|switchMap]], `mergeMap`, `concatMap` or `exhaustMap`, instead of a `subscribe` inside a `subscribe`.',
    related: ['switch-map', 'observable', 'operator'],
    lessons: ['/rxjs-flattening/why-flatten'],
  },
  {
    slug: 'hmr',
    term: 'HMR (hot module replacement)',
    short:
      'A dev-server feature that swaps changed code into the running page without a full reload, so the app keeps its state.',
    body: '`ng serve` turns it on by default. While it is on, Angular loads every `@defer` dependency eagerly (the console says so), so measure `@defer` in a production build or with `ng serve --no-hmr`.',
    related: ['angular-cli', 'defer-block'],
    lessons: [
      '/deferrable-views/what-gets-deferred',
      '/deferrable-views/defer-vs-lazy-route',
      '/build-compilation/source-maps-hmr',
    ],
  },
  {
    slug: 'host-directives',
    term: 'Host directives',
    short:
      'Directives that a component or directive applies to its own host element through `hostDirectives`. Also called the directive composition API.',
    related: ['directive', 'host-element'],
    lessons: ['/directives/host-directives'],
  },
  {
    slug: 'host-element',
    term: 'Host element',
    short:
      "A component's own tag in the DOM, like `<app-toggle>`. The `host` metadata adds attributes, classes and listeners to it.",
    related: ['component', 'selector', 'view-encapsulation'],
    lessons: ['/components/host-bindings', '/components/host-styling'],
  },
  {
    slug: 'hot-observable',
    term: 'Hot observable',
    short:
      'An Observable with one shared producer: every subscriber gets the same values at the same time, and a late subscriber misses what already happened. Multicast.',
    body: 'A [[subject|Subject]], DOM events from `fromEvent()` and router events are hot. `share()` and `shareReplay()` make a cold Observable hot.',
    related: ['cold-observable', 'observable', 'behavior-subject'],
    lessons: ['/rxjs-basics/cold-vs-hot'],
  },
  {
    slug: 'html-attribute',
    term: 'HTML attribute',
    short:
      'A name and value written in HTML, like `value="Pune"`. It sets the initial value and is always a string.',
    related: ['dom-property', 'attribute-binding'],
    lessons: ['/data-binding/property-vs-attribute'],
  },
  {
    slug: 'http-cache',
    term: 'HTTP cache',
    short:
      'Keeping responses to answer the same request again without the network: in the browser (`Cache-Control` headers), in an interceptor, or with `shareReplay` in a service.',
    body: 'An interceptor cache keeps GET responses in a `Map` keyed by URL and must decide what clears it, for example any POST, PUT or DELETE. An `HttpContextToken` lets one request skip it.',
    related: ['interceptor', 'share-replay', 'http-client'],
    lessons: ['/performance/network-caching', '/deployment/pwa-service-worker'],
  },
  {
    slug: 'http-client',
    term: 'HttpClient',
    short:
      "Angular's service for HTTP requests. Every method returns a cold Observable: nothing is sent until you subscribe, and it completes after one response.",
    body: 'Enabled with `provideHttpClient()` in `app.config.ts`. Since Angular 22 it sends requests with `fetch` by default; `withXhr()` switches to `XMLHttpRequest`, which is needed for upload progress.',
    example: {
      lang: 'angular-ts',
      code: "private readonly http = inject(HttpClient);\n\nusers$ = this.http.get<User[]>('api/users');",
    },
    related: ['observable', 'cold-observable', 'interceptor', 'service'],
    lessons: [
      '/http-client/provide-http-client',
      '/http-client/crud',
      '/testing-advanced/http-testing',
    ],
  },
  {
    slug: 'http-context',
    term: 'HttpContext',
    short:
      'Extra settings for one request that only interceptors read: `new HttpContext().set(TOKEN, value)` on the request, `req.context.get(TOKEN)` in the interceptor. It is never sent to the server.',
    body: "Each `HttpContextToken` has a default from its factory, so requests that don't set it get the default. Typical uses: skip the loading bar, skip the cache, or count retries.",
    example: {
      lang: 'angular-ts',
      code: 'export const SKIP_LOADER = new HttpContextToken<boolean>(() => false);\n\nthis.http.get(url, { context: new HttpContext().set(SKIP_LOADER, true) });',
    },
    related: ['interceptor', 'http-client'],
    lessons: [
      '/http-client/http-context',
      '/http-interceptors/skip-context',
      '/scenarios/global-loader',
    ],
  },
  {
    slug: 'http-error-response',
    term: 'HttpErrorResponse',
    short:
      "What `HttpClient` gives you when a request fails: `status`, `statusText`, `url`, the server's `error` body and a `message`.",
    body: '`status` 0 means no answer at all (offline, CORS), 4xx means the request was wrong, 5xx means the server failed. Retry only the ones that can work next time.',
    related: ['http-client', 'catch-error', 'retry'],
    lessons: ['/error-handling/error-layers', '/error-handling/defer-resource-errors'],
  },
  {
    slug: 'http-resource',
    term: 'httpResource',
    short:
      'A resource that loads JSON with an HttpClient GET. You return a URL (or request object) built from signals, and it sends a new request when they change.',
    body: 'Stable since Angular 22. It runs through `HttpClient`, so interceptors apply, and adds `headers()`, `statusCode()` and `progress()`. The generic type checks nothing at runtime; pass `parse` to validate. Use it for reading; save with `HttpClient`.',
    example: {
      lang: 'angular-ts',
      code: 'user = httpResource<User>(() => `api/users/${this.id()}`);',
    },
    related: ['resource', 'rx-resource', 'http-client'],
    lessons: [
      '/resources/http-resource',
      '/resources/details-page',
      '/state-management/state-types',
      '/ssr-hydration/transfer-cache',
      '/ssr-hydration/pending-tasks',
      '/error-handling/defer-resource-errors',
      '/scenarios/pagination-infinite',
    ],
  },
  {
    slug: 'http-testing-controller',
    term: 'HttpTestingController',
    short:
      'The fake HTTP backend for tests. With `provideHttpClientTesting()`, requests wait in it until the test answers them with `expectOne(…).flush(body)`.',
    body: '`verify()` fails if any request is still open, which catches forgotten or duplicate calls. Errors: `flush(body, { status: 500, statusText })`.',
    example: {
      lang: 'angular-ts',
      code: "http.expectOne('/api/menu').flush([{ name: 'Ramen', price: 980 }]);",
    },
    related: ['http-client', 'testbed', 'test-double'],
    lessons: ['/testing-advanced/http-testing'],
  },
  {
    slug: 'httponly-cookie',
    term: 'httpOnly cookie',
    short:
      'A cookie the server marks `HttpOnly`: the browser sends it with requests, but no script in the page can read it through `document.cookie`.',
    body: 'A safer home for a session than `localStorage`, because an XSS bug cannot steal it. It needs XSRF protection and `SameSite`.',
    related: ['jwt', 'xsrf', 'xss'],
    lessons: ['/security/jwt-storage'],
  },
  {
    slug: 'hybrid-rendering',
    term: 'Hybrid rendering',
    short:
      'One app where each route has its own render mode: prerendered (SSG), rendered per request (SSR) or rendered in the browser (CSR).',
    body: 'Set per route in the server routes with `RenderMode.Prerender`, `RenderMode.Server` or `RenderMode.Client`, plus an optional `status`, `headers` and prerender `fallback`.',
    example: {
      lang: 'angular-ts',
      code: "{ path: 'account/**', renderMode: RenderMode.Client },\n{ path: '**', renderMode: RenderMode.Prerender },",
    },
    related: ['ssr', 'prerendering', 'csr'],
    lessons: [
      '/ssr-hydration/hybrid-routes',
      '/ssr-hydration/rendering-modes',
      '/ssr-hydration/how-this-app-renders',
    ],
  },
  {
    slug: 'hydration',
    term: 'Hydration',
    short:
      'The browser reusing the HTML the server already rendered, instead of re-creating it, then making it interactive.',
    body: 'Turned on with `provideClientHydration()`. It avoids a flicker and makes server-rendered pages usable sooner. Topic 40 covers it.',
    related: ['ssr', 'prerendering', 'event-replay', 'incremental-hydration', 'skip-hydration'],
    lessons: [
      '/bootstrapping/app-config',
      '/ssr-hydration/hydration-event-replay',
      '/ssr-hydration/skip-hydration',
      '/ssr-hydration/incremental-hydration',
      '/ssr-hydration/how-this-app-renders',
      '/ssr-hydration/rendering-modes',
    ],
  },
  {
    slug: 'i18n',
    term: 'i18n (internationalization)',
    short:
      'Building an app so it can be shown in many languages: marking every visible text for translation and formatting dates, numbers and currencies per locale.',
    body: 'In Angular: `i18n` attributes in templates, `$localize` in TypeScript, `ng extract-i18n` to collect the messages, and the locale-aware pipes. Localization (l10n) is the next step: one translated version per language.',
    example: {
      lang: 'angular-html',
      code: '<h4 i18n="menu card|The heading of the menu card@@menuTitle">Today\'s ramen</h4>',
    },
    related: ['localize', 'icu-expression', 'locale-id'],
    lessons: ['/i18n/localize', '/i18n/runtime-translation'],
  },
  {
    slug: 'icu-expression',
    term: 'ICU expression',
    short:
      'A message that picks its wording at runtime: `plural` by a number, `select` by a string.',
    body: "Each language's translation has its own cases, so French can say `un bol` where Japanese has one form for every number. The ICU becomes its own message; the text around it gets an `{$ICU}` placeholder.",
    example: {
      lang: 'angular-html',
      code: '<p i18n>{bowls(), plural, =0 {No bowls yet} =1 {One bowl} other {{{ bowls() }} bowls}}</p>',
    },
    related: ['i18n', 'localize'],
    lessons: ['/i18n/localize', '/i18n/runtime-translation'],
  },
  {
    slug: 'immutability',
    term: 'Immutability',
    short:
      'Never changing an existing object or array, and creating a new one with the change instead, so reference checks like `Object.is` can see it.',
    example: { lang: 'angular-ts', code: "items.update((list) => [...list, 'Eggs']);" },
    related: ['signal'],
    lessons: [
      '/signals-basics/immutable-updates',
      '/change-detection/immutability',
      '/state-management/signal-service-store',
      '/state-management/ngrx-actions-reducers',
      '/architecture/smart-vs-dumb',
      '/scenarios/crud-app',
    ],
  },
  {
    slug: 'impure-pipe',
    term: 'Impure pipe',
    short:
      'A pipe with `pure: false`: Angular runs its `transform()` on every change detection pass, like a method call in the template.',
    body: 'Use it only when the output depends on something besides the input value, as in `async` and `keyvalue`. For anything else a pure pipe or `computed()` is cheaper.',
    related: ['pure-pipe', 'pipe', 'change-detection'],
    lessons: ['/performance/template-calls'],
  },
  {
    slug: 'incremental-hydration',
    term: 'Incremental hydration',
    short:
      'Keeping parts of a server-rendered page as plain HTML, with no JavaScript downloaded, until a trigger like a click or scrolling into view hydrates them.',
    body: 'Written as `@defer (hydrate on interaction)`, `hydrate on viewport`, `hydrate never` and so on. On by default with `provideClientHydration()` in Angular 22.',
    example: {
      lang: 'angular-html',
      code: '@defer (hydrate on viewport) {\n  <app-comments />\n}',
    },
    related: ['hydration', 'defer-block', 'event-replay'],
    lessons: ['/ssr-hydration/incremental-hydration'],
  },
  {
    slug: 'infinite-scroll',
    term: 'Infinite scroll',
    short:
      'Loading the next page and adding it to the list when the user nears the end, usually with an [[intersection-observer|IntersectionObserver]] on a marker under the list.',
    body: 'Guard against loading the same page twice, stop at the end, and observe the marker again after each load. Very long lists also need [[virtual-scroll|virtual scrolling]]; keep a "Load more" button for keyboard users.',
    related: ['pagination', 'intersection-observer', 'virtual-scroll'],
    lessons: ['/scenarios/pagination-infinite'],
  },
  {
    slug: 'injection-context',
    term: 'Injection context',
    short:
      'The places where `inject()`, `effect()` and similar functions are allowed: constructors, field initializers, factory functions and `runInInjectionContext()`.',
    body: 'Calling them anywhere else, like in a click handler or `ngOnInit`, throws NG0203.',
    related: ['dependency-injection', 'effect'],
    lessons: [
      '/signals-basics/injection-context',
      '/advanced-di/injection-context',
      '/deferrable-views/prefetch',
      '/testing-advanced/service-test',
      '/testing-advanced/signals-test',
    ],
  },
  {
    slug: 'injection-token',
    term: 'InjectionToken',
    short:
      "A DI key for values that are not classes, like a config object or a URL: `new InjectionToken<string>('API_URL')`.",
    body: "Interfaces disappear at runtime, so they cannot be DI keys. A token can carry a default with `providedIn: 'root'` and a `factory`.",
    example: {
      lang: 'angular-ts',
      code: "export const API_URL = new InjectionToken<string>('API_URL', {\n  providedIn: 'root',\n  factory: () => '/api',\n});",
    },
    related: ['provider', 'injector', 'dependency-injection'],
    lessons: ['/advanced-di/injection-token'],
  },
  {
    slug: 'injector',
    term: 'Injector',
    short:
      'The object that creates and keeps service instances, and hands one to whoever asks with `inject()`.',
    body: 'Injectors form a tree: the root injector for the whole app, route injectors for lazy routes, and an element injector for each component that has `providers`. A request walks up the tree and the first injector that can provide the token wins.',
    example: {
      lang: 'angular-ts',
      code: '@Component({ providers: [MessageStore] }) // a new injector entry for this component\nexport class ChatRoom {}',
    },
    related: [
      'dependency-injection',
      'provider',
      'element-injector',
      'environment-injector',
      'singleton',
      'service',
    ],
    lessons: ['/advanced-di/injector-tree', '/services-di/component-providers'],
  },
  {
    slug: 'inp',
    term: 'INP (Interaction to Next Paint)',
    short:
      'A Core Web Vital: how long the page takes to show a response after a click, tap or key press. Good is 200 ms or less.',
    body: 'It is the slowest interaction of a visit (almost), measured from the input to the next paint. Long event handlers and a busy main thread make it bad. Show feedback first, then do heavy work later or in a web worker.',
    related: ['core-web-vitals', 'main-thread', 'web-worker'],
    lessons: ['/performance/web-vitals'],
  },
  {
    slug: 'input',
    term: 'input()',
    short:
      'Declares a value a component receives from its parent. The child reads it as a read-only signal.',
    example: {
      lang: 'angular-ts',
      code: 'readonly product = input.required<Product>();\nreadonly size = input(14, { transform: numberAttribute });',
    },
    related: ['output', 'model', 'property-binding', 'signal'],
    lessons: [
      '/component-communication/input-output',
      '/component-communication/input-options',
      '/architecture/smart-vs-dumb',
      '/architecture/reusable-components',
    ],
  },
  {
    slug: 'interceptor',
    term: 'Interceptor',
    short:
      'Middleware that sits between your application and the backend, intercepting every outgoing HTTP request and incoming response globally, so you can handle cross-cutting concerns like auth tokens, logging, and error handling in one place.',
    body: 'A function `(req, next)` registered with `provideHttpClient(withInterceptors([...]))`. Requests are immutable, so it changes one with `req.clone()`. Requests pass through in registration order, responses in reverse. An `HttpContext` token lets one request skip an interceptor.',
    example: {
      lang: 'angular-ts',
      code: "export const authInterceptor: HttpInterceptorFn = (req, next) =>\n  next(req.clone({ setHeaders: { Authorization: 'Bearer token' } }));",
    },
    related: ['http-client', 'cors', 'jwt'],
    lessons: [
      '/http-interceptors/auth-token',
      '/http-interceptors/execution-order',
      '/http-client/http-context',
      '/performance/network-caching',
      '/security/guards-not-security',
      '/error-handling/error-layers',
      '/scenarios/login-flow',
      '/scenarios/global-loader',
    ],
  },
  {
    slug: 'interpolation',
    term: 'Interpolation',
    short:
      'Showing component data in a template with `{{ }}`. Angular evaluates the expression and inserts the result as text.',
    example: { lang: 'angular-html', code: '<p>Hello {{ name() }}</p>' },
    related: ['data-binding', 'property-binding'],
    lessons: ['/data-binding/interpolation'],
  },
  {
    slug: 'intersection-observer',
    term: 'IntersectionObserver',
    short:
      'A browser API that reports when an element enters or leaves the viewport (or another element), without listening to scroll events.',
    body: 'Angular uses it for `@defer (on viewport)`. Its `rootMargin` option grows the watched area, so content starts loading before it scrolls into view.',
    example: { lang: 'angular-html', code: "@defer (on viewport({ rootMargin: '400px' })) { … }" },
    related: ['defer-trigger', 'mutation-observer'],
    lessons: [
      '/deferrable-views/triggers',
      '/deferrable-views/testing-defer',
      '/scenarios/pagination-infinite',
    ],
  },
  {
    slug: 'ivy',
    term: 'Ivy',
    short:
      "Angular's compiler and rendering engine since Angular 9. It compiles each component into a static definition (`ɵcmp`) with a template function made of small instructions.",
    body: 'Ivy compiles one component at a time and only looks at its own file and imports, so unused instructions tree-shake away. The older engine was called View Engine.',
    example: {
      lang: 'angular-ts',
      code: "static ɵcmp = ɵɵdefineComponent({ selectors: [['app-greeting-card']], decls: 3, vars: 2, template: … });",
    },
    related: ['aot-compilation', 'jit-compilation'],
    lessons: ['/build-compilation/aot-vs-jit', '/build-compilation/build-pipeline'],
  },
  {
    slug: 'jasmine',
    term: 'Jasmine',
    short:
      'The test framework of Angular projects made before v21: `describe`, `it`, `expect`, and spies with `jasmine.createSpy()` and `spyOn()`.',
    body: "Its `spyOn()` replaces the method unless you add `.and.callThrough()`; Vitest's `vi.spyOn()` calls the real one. `ng generate @schematics/angular:refactor-jasmine-vitest` migrates tests.",
    related: ['karma', 'vitest', 'test-double'],
    lessons: ['/testing-basics/jasmine-karma'],
  },
  {
    slug: 'jit-compilation',
    term: 'JIT compilation',
    short:
      'Just-in-Time compilation: the browser downloads `@angular/compiler` and compiles templates at runtime. Angular apps use AOT instead.',
    body: 'JIT makes the app download the whole compiler, compiles on every page load and finds template mistakes only at runtime. Without the compiler loaded, a component that needs JIT throws an error.',
    related: ['aot-compilation', 'ivy'],
    lessons: ['/build-compilation/aot-vs-jit'],
  },
  {
    slug: 'jwt',
    term: 'JWT',
    short:
      'JSON Web Token: a signed token the server gives you at login. The app sends it on each request as `Authorization: Bearer <token>`, usually from an interceptor.',
    body: 'It has three base64 parts: header, payload (like the user and an `exp` expiry time) and signature. The payload is readable by anyone, so it never holds secrets. A short-lived access token is renewed with a refresh token.',
    related: ['interceptor', 'refresh-token'],
    lessons: [
      '/http-interceptors/auth-token',
      '/http-interceptors/refresh-token',
      '/security/jwt-storage',
      '/scenarios/login-flow',
    ],
  },
  {
    slug: 'karma',
    term: 'Karma',
    short:
      'The test runner of Angular projects made before v21: it opens a real browser and runs the Jasmine tests there. Deprecated since 2023.',
    body: "The `@angular/build:unit-test` builder can still run it with `runner: 'karma'` while a project moves to Vitest.",
    related: ['jasmine', 'vitest'],
    lessons: ['/testing-basics/jasmine-karma'],
  },
  {
    slug: 'lazy-loading',
    term: 'Lazy loading',
    short:
      "Downloading a piece of the app only when it's needed, like a route's component, instead of in the initial bundle.",
    body: 'Routes lazy-load with `loadComponent` or `loadChildren` and a dynamic `import()`; the build puts that code in its own chunk. `@defer` lazy-loads parts of a template (topic 37).',
    example: {
      lang: 'angular-ts',
      code: "{ path: 'admin', loadComponent: () => import('./admin') }",
    },
    related: ['bundle', 'chunk', 'preloading', 'tree-shaking', 'first-class-function'],
    lessons: [
      '/lazy-loading/why-lazy',
      '/lazy-loading/load-component',
      '/bootstrapping/standalone-vs-ngmodule',
      '/deferrable-views/defer-blocks',
      '/performance/bundle-analysis',
      '/architecture/this-repo-structure',
      '/architecture/ngmodule-structure',
    ],
  },
  {
    slug: 'lcp',
    term: 'LCP (Largest Contentful Paint)',
    short:
      'A Core Web Vital: when the largest image or text block on the screen appears. Good is 2.5 seconds or less.',
    body: 'Server rendering, a small initial bundle and `priority` on the hero image with `NgOptimizedImage` all make it earlier.',
    related: ['core-web-vitals', 'ng-optimized-image', 'ssr'],
    lessons: ['/performance/web-vitals', '/performance/optimized-image'],
  },
  {
    slug: 'let-declaration',
    term: '@let',
    short:
      'A read-only variable declared inside a template, to compute a value once and reuse it below.',
    example: {
      lang: 'angular-html',
      code: '@let total = price() * qty();\n<p>Total ₹{{ total }}</p>',
    },
    related: ['template', 'async-pipe', 'template-reference-variable'],
    lessons: ['/control-flow/let', '/whats-new/version-timeline'],
  },
  {
    slug: 'library',
    term: 'Library',
    short:
      "Code we call for a specific task, like Chart.js for charts. We stay in control of the app's structure.",
    body: 'In an Angular workspace, a library is also a project of its own: `ng g library` creates one, and the `@angular/build:library` builder (ng-packagr before v22.3) builds it into a package that several apps can install.',
    related: ['framework', 'public-api', 'peer-dependency'],
    lessons: ['/introduction/framework-vs-library', '/architecture/libraries-monorepo'],
  },
  {
    slug: 'lifecycle-hook',
    term: 'Lifecycle hook',
    short:
      "A method Angular calls at a stage of a component's life, like `ngOnInit` after its inputs are set or `ngOnDestroy` before it is removed.",
    body: 'The eight hooks, in order: `ngOnChanges`, `ngOnInit`, `ngDoCheck`, `ngAfterContentInit`, `ngAfterContentChecked`, `ngAfterViewInit`, `ngAfterViewChecked` and `ngOnDestroy`. Directives have them too; services get only `ngOnDestroy`. `afterNextRender()` and `afterEveryRender()` are the render hooks, run after the whole app renders.',
    example: {
      lang: 'angular-ts',
      code: 'export class UserCard implements OnInit {\n  ngOnInit() {\n    // inputs are ready\n  }\n}',
    },
    related: ['component', 'destroy-ref', 'change-detection'],
    lessons: ['/lifecycle-hooks/visualizer'],
  },
  {
    slug: 'linked-signal',
    term: 'linkedSignal',
    short:
      'A writable signal whose value is derived from other signals. You can set it, but it resets to a newly computed value when its source changes.',
    body: 'For "a default the user can override", like a selected option that depends on a list. The long form gets the previous value, so it can keep the choice if it is still valid. Unlike an effect that sets a signal, it is correct the moment you read it.',
    example: {
      lang: 'angular-ts',
      code: 'selected = linkedSignal(() => this.options()[0]);',
    },
    related: ['signal', 'computed', 'effect'],
    lessons: [
      '/advanced-signals/linked-signal',
      '/advanced-signals/which-one',
      '/scenarios/pagination-infinite',
      '/scenarios/data-table',
    ],
  },
  {
    slug: 'live-region',
    term: 'Live region',
    short:
      'An element with `aria-live` whose text screen readers read out when it changes, for updates that happen without a page load.',
    body: "`polite` waits for a pause, `assertive` interrupts. The region must exist before its text changes. The CDK's `LiveAnnouncer` manages one for you.",
    example: {
      lang: 'angular-html',
      code: '<p aria-live="polite">{{ status() }}</p>',
    },
    related: ['aria', 'screen-reader', 'accessibility'],
    lessons: ['/material-cdk-a11y/accessibility', '/material-cdk-a11y/material-components'],
  },
  {
    slug: 'locale-id',
    term: 'LOCALE_ID',
    short:
      'The injection token that tells the date, number, percent and currency pipes which locale to format for. Default: `en-US`.',
    body: 'It follows `$localize.locale` when the app starts. A component can provide its own for its subtree. Every locale except `en-US` needs `registerLocaleData()`.',
    example: { lang: 'angular-ts', code: "providers: [{ provide: LOCALE_ID, useValue: 'fr' }]" },
    related: ['register-locale-data', 'pipe'],
    lessons: ['/i18n/locale-pipes', '/i18n/runtime-translation'],
  },
  {
    slug: 'localize',
    term: '$localize',
    short:
      'A global tagged template from `@angular/localize`: it marks a string in TypeScript for translation, and the compiler turns `i18n` template text into the same calls.',
    body: 'Metadata goes before the text (`:meaning|description@@id:`), placeholder names after an expression (`:name:`). It needs `@angular/localize/init` in `polyfills`; without it, a template with `i18n` throws `ReferenceError: $localize is not defined`.',
    example: {
      lang: 'angular-ts',
      code: 'const status = $localize`:order status:Ready in ${minutes}:minutes: minutes`;',
    },
    related: ['i18n', 'icu-expression'],
    lessons: ['/i18n/localize', '/i18n/runtime-translation'],
  },
  {
    slug: 'location-strategy',
    term: 'Location strategy',
    short:
      'How the router writes URLs: normal paths (`/products/2`, the default) or hash URLs (`/#/products/2`, with `withHashLocation()`).',
    body: 'Path URLs need the server to answer every deep link with the app. Hash URLs never send the route to the server, so any static host works.',
    related: ['deep-link', 'route'],
    lessons: ['/routing-basics/location-strategies'],
  },
  {
    slug: 'lts',
    term: 'LTS (Long-Term Support)',
    short:
      'The period after active development when a version only gets security and critical fixes. Each Angular major gets 12 months of LTS.',
    related: ['semver'],
    lessons: ['/introduction/release-cycle', '/whats-new/upgrade-old-app'],
  },
  {
    slug: 'main-thread',
    term: 'Main thread',
    short:
      'The one thread where a page runs its JavaScript, handles clicks and paints. While it is busy, the page is frozen.',
    body: 'A task over 50 ms is a "long task". Split long work, yield to the browser between pieces, or move pure computation to a web worker.',
    related: ['web-worker', 'inp'],
    lessons: ['/performance/web-worker', '/performance/web-vitals'],
  },
  {
    slug: 'marble-diagram',
    term: 'Marble diagram',
    short:
      'A picture of an Observable over time: a line per stream, a circle per value, a bar for complete and an ✗ for an error.',
    body: 'An operator is drawn as an input line above and its output line below, so you can see which values got through and when. The RxJS lessons on this site draw live ones.',
    related: ['observable', 'operator'],
    lessons: ['/rxjs-basic-operators/take-skip', '/rxjs-basic-operators/debounce-throttle'],
  },
  {
    slug: 'matcher',
    term: 'Matcher',
    short:
      'The check after `expect(value)`: `toBe` (same value, `Object.is`), `toEqual` (same content), `toContain`, `toThrow`, `toHaveBeenCalledWith`…',
    body: '`.not` flips any matcher. Two objects with the same content fail `toBe` and pass `toEqual`.',
    example: { lang: 'angular-ts', code: "expect(user).toEqual({ name: 'Naruto' })" },
    related: ['vitest', 'aaa-pattern'],
    lessons: ['/testing-basics/vitest-basics'],
  },
  {
    slug: 'mcp',
    term: 'MCP (Model Context Protocol)',
    short:
      "An open protocol that lets an AI assistant call tools on our machine. `ng mcp` starts the Angular CLI's MCP server, with tools to search angular.dev, read the best practices, list projects, build and plan a zoneless migration.",
    example: { lang: 'bash', code: 'npx -y @angular/cli mcp --read-only --local-only' },
    related: ['angular-cli', 'zoneless'],
    lessons: ['/whats-new/ai-tooling', '/whats-new/zoneless-migration'],
  },
  {
    slug: 'memoization',
    term: 'Memoization',
    short:
      'Remembering the result of a function for a given input, so the same input does not run the function again.',
    body: 'A [[pure-pipe|pure pipe]] and a [[computed|computed()]] are both memoized. A method call in a template is not.',
    related: ['pure-pipe', 'computed'],
    lessons: ['/pipes/pipe-vs-method', '/state-management/ngrx-selectors', '/scenarios/data-table'],
  },
  {
    slug: 'memory-leak',
    term: 'Memory leak',
    short:
      'Memory that stays in use after it is no longer needed, like a timer or listener that keeps running after its component is removed.',
    body: "Removing a component does not stop what it started: `setInterval`, `window.addEventListener`, a long-lived subscription. Each one keeps the component's objects alive and keeps doing work. Clean them up in `ngOnDestroy`, with `DestroyRef`, or with `takeUntilDestroyed()`.",
    related: ['destroy-ref', 'lifecycle-hook', 'observable', 'subscription'],
    lessons: [
      '/lifecycle-hooks/on-destroy',
      '/rxjs-basics/subscribe-unsubscribe',
      '/rxjs-errors-sharing/unsubscribe-patterns',
      '/state-management/behavior-subject-store',
      '/performance/memory-leaks',
      '/material-cdk-a11y/cdk-overlay',
    ],
  },
  {
    slug: 'metadata',
    term: 'Metadata',
    short:
      'The configuration object passed into a decorator, like `selector` and `templateUrl` in `@Component`, which tells Angular how to create and render the class.',
    related: ['decorator', 'component'],
    lessons: ['/components/metadata'],
  },
  {
    slug: 'micro-frontend',
    term: 'Micro-frontend',
    short:
      'A part of a web app built, tested and deployed by its own team as a separate app, and loaded by a host app at run time.',
    body: "The host downloads the remote's built bundle (`import(url)`) and shows it, often as a custom element. Without shared dependencies each remote brings its own copy of Angular; Module Federation or Native Federation share it.",
    related: ['module-federation', 'custom-element', 'lazy-loading', 'monorepo'],
    lessons: ['/architecture/micro-frontends'],
  },
  {
    slug: 'migration-schematic',
    term: 'Migration schematic',
    short:
      'A schematic that rewrites existing code. `ng update` runs the required ones of each version by itself; optional ones (control flow, signal inputs, `inject()`, standalone…) run with `ng generate @angular/core:<name>`.',
    example: {
      lang: 'bash',
      code: 'ng generate @angular/core:control-flow\nng generate @angular/core:signal-input-migration',
    },
    related: ['schematic', 'ng-update', 'deprecation'],
    lessons: [
      '/whats-new/migrations',
      '/whats-new/standalone-migration',
      '/whats-new/upgrade-old-app',
    ],
  },
  {
    slug: 'minification',
    term: 'Minification',
    short:
      'Making code smaller without changing what it does: removing spaces and comments and renaming local variables to one or two letters.',
    body: 'Production builds minify JavaScript and CSS. That is why a production `main.js` is one long line, and why class names can change at runtime.',
    related: ['bundle', 'tree-shaking', 'source-map'],
    lessons: ['/build-compilation/build-pipeline'],
  },
  {
    slug: 'model',
    term: 'model()',
    short:
      'A two-way input: the child can change it, and every change goes back to the parent through `[( )]`.',
    example: {
      lang: 'angular-ts',
      code: '// child\nreadonly volume = model(50);\n\n<!-- parent -->\n<app-volume-knob [(volume)]="volume" />',
    },
    related: ['input', 'output', 'two-way-binding'],
    lessons: ['/component-communication/model-two-way', '/architecture/reusable-components'],
  },
  {
    slug: 'module-federation',
    term: 'Module Federation',
    short:
      "A build feature (webpack, Rspack) that lets separately built apps load each other's modules at run time and share libraries like Angular. Native Federation does the same with import maps for esbuild builds.",
    related: ['micro-frontend'],
    lessons: ['/architecture/micro-frontends'],
  },
  {
    slug: 'monorepo',
    term: 'Monorepo',
    short:
      'One repository holding several apps and libraries that change together. An Angular CLI workspace is a small one; tools like Nx add caching and "affected" builds.',
    related: ['library', 'public-api', 'micro-frontend'],
    lessons: ['/architecture/libraries-monorepo'],
  },
  {
    slug: 'mpa',
    term: 'MPA (Multi Page Application)',
    short:
      'A website that loads a brand-new HTML page from the server every time the user navigates.',
    related: ['spa', 'ssr'],
    lessons: ['/introduction/spa-vs-mpa'],
  },
  {
    slug: 'multipart-form-data',
    term: 'multipart/form-data',
    short:
      'The body format for file uploads: a `FormData` object holds files and fields, split by a boundary string that the browser writes into the `Content-Type` header.',
    body: 'Never set the `Content-Type` yourself for `FormData`: a hand-written header has no `boundary=` part and the server cannot read the body.',
    example: {
      lang: 'angular-ts',
      code: "const body = new FormData();\nbody.append('file', file, file.name);\nthis.http.post('api/upload', body);",
    },
    related: ['http-client'],
    lessons: ['/scenarios/file-upload'],
  },
  {
    slug: 'mutation-observer',
    term: 'MutationObserver',
    short:
      'A browser API that reports every change made to a part of the DOM: nodes added, nodes removed, text and attributes changed.',
    body: 'The demos use it to count what Angular really did to the page, instead of guessing.',
    related: ['dom'],
    lessons: ['/control-flow/for-track'],
  },
  {
    slug: 'ng-container',
    term: '<ng-container>',
    short: 'A grouping tag that creates no element in the DOM. Only its content is rendered.',
    body: 'It is the right place for a directive when an extra `<div>` would break the layout.',
    related: ['ng-template', 'directive'],
    lessons: ['/control-flow/ng-template-container'],
  },
  {
    slug: 'ng-control',
    term: 'NgControl',
    short:
      'The base class of `ngModel`, `formControlName` and `[formControl]`. A custom control can inject it to read its own errors and touched state, and set `valueAccessor = this`.',
    related: ['control-value-accessor', 'ng-model'],
    lessons: ['/custom-form-controls/cva-validation'],
  },
  {
    slug: 'ng-form',
    term: 'NgForm',
    short:
      'The directive `FormsModule` puts on every `<form>`. It holds a `FormGroup` with every named `ngModel` inside, and tracks `submitted`.',
    body: 'Export it with `#f="ngForm"` to read `f.value`, `f.valid` and `f.submitted`, and to call `f.resetForm()`. It also adds `novalidate` and fires `(ngSubmit)`. `<form ngNoForm>` opts out.',
    related: ['ng-model', 'template-driven-form', 'template-reference-variable'],
    lessons: ['/template-driven-forms/ng-model', '/template-driven-forms/reset'],
  },
  {
    slug: 'ng-model',
    term: 'ngModel',
    short:
      "The `FormsModule` directive that connects an input to a `FormControl`. Inside a form it registers under the input's `name`; `[(ngModel)]` binds it two-way.",
    example: {
      lang: 'angular-html',
      code: '<input name="email" [(ngModel)]="email" required email />',
    },
    related: ['ng-form', 'form-control', 'two-way-binding'],
    lessons: ['/template-driven-forms/ng-model', '/template-driven-forms/ng-model-options'],
  },
  {
    slug: 'ng-model-group',
    term: 'ngModelGroup',
    short:
      'Groups the `ngModel` controls inside an element into a nested `FormGroup`, so the form value gets an object and the group has its own validity.',
    example: {
      lang: 'angular-html',
      code: '<fieldset ngModelGroup="address">\n  <input name="city" ngModel required />\n</fieldset>',
    },
    related: ['ng-form', 'ng-model', 'cross-field-validation'],
    lessons: ['/template-driven-forms/model-group'],
  },
  {
    slug: 'ng-optimized-image',
    term: 'NgOptimizedImage',
    short:
      'A directive from `@angular/common` for `<img ngSrc>`: lazy loading by default, `priority` for the LCP image, required sizes, and a generated `srcset` with an image loader.',
    example: {
      lang: 'angular-html',
      code: '<img ngSrc="hero.jpg" width="1200" height="600" priority alt="Our shop" />',
    },
    related: ['lcp', 'cls'],
    lessons: ['/performance/optimized-image'],
  },
  {
    slug: 'ng-template',
    term: '<ng-template>',
    short:
      'A piece of template that Angular does not render by itself. It appears only when something stamps it, like `ngTemplateOutlet`.',
    example: {
      lang: 'angular-html',
      code: '<ng-template #card let-name>\n  <strong>{{ name }}</strong>\n</ng-template>\n\n<ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: \'Mikasa\' }" />',
    },
    related: ['ng-container', 'structural-directive'],
    lessons: ['/control-flow/ng-template-container'],
  },
  {
    slug: 'ng-template-outlet',
    term: 'ngTemplateOutlet',
    short:
      'A directive that stamps an `<ng-template>` at a place in the view, with an optional context object for its `let-` variables.',
    body: 'The component that stamps the template creates it, when and as often as it wants. That is the difference from `<ng-content>`, whose content the parent creates once. A template can arrive as an input or through `contentChild(TemplateRef)`.',
    example: {
      lang: 'angular-html',
      code: '<ng-container\n  [ngTemplateOutlet]="row()"\n  [ngTemplateOutletContext]="{ $implicit: person, index: i }"\n/>',
    },
    related: ['ng-template', 'template-ref', 'content-projection'],
    lessons: ['/content-projection/template-outlet', '/architecture/reusable-components'],
  },
  {
    slug: 'ng-update',
    term: 'ng update',
    short:
      "The Angular CLI command that updates packages to a new version and runs that version's migrations. It moves one major version at a time and needs a clean git tree.",
    example: { lang: 'bash', code: 'ng update @angular/core@22 @angular/cli@22' },
    related: ['migration-schematic', 'angular-cli', 'semver', 'lts'],
    lessons: ['/whats-new/upgrade-old-app', '/whats-new/migrations'],
  },
  {
    slug: 'ng-zone',
    term: 'NgZone',
    short:
      'The Angular service around Zone.js. In a Zone.js app, code that runs inside its zone starts change detection when it finishes; `runOutsideAngular()` opts out and `run()` steps back in.',
    body: 'In a zoneless app (the default since v21) `NgZone` is a stand-in: `run()` and `runOutsideAngular()` just call your function.',
    example: {
      lang: 'angular-ts',
      code: "this.zone.runOutsideAngular(() => {\n  window.addEventListener('scroll', this.onScroll);\n});",
    },
    related: ['zone-js', 'zoneless', 'change-detection'],
    lessons: [
      '/change-detection/run-outside-angular',
      '/change-detection/zone-vs-zoneless',
      '/whats-new/zoneless-migration',
    ],
  },
  {
    slug: 'ngmodule',
    term: 'NgModule',
    short:
      'A class marked with `@NgModule` that groups components, directives, pipes and providers. Required before standalone components, legacy today.',
    related: ['standalone-component', 'bootstrapping'],
    lessons: [
      '/bootstrapping/standalone-vs-ngmodule',
      '/deferrable-views/what-gets-deferred',
      '/architecture/ngmodule-structure',
      '/whats-new/standalone-migration',
    ],
  },
  {
    slug: 'ngrx',
    term: 'NgRx',
    short:
      'The most used state management library for Angular. @ngrx/store is the Redux pattern (actions, reducers, selectors, effects); @ngrx/signals adds SignalStore.',
    related: [
      'action',
      'reducer',
      'ngrx-selector',
      'ngrx-effect',
      'signal-store',
      'state-management',
    ],
    lessons: [
      '/state-management/ngrx-actions-reducers',
      '/state-management/ngrx-signal-store',
      '/state-management/choosing',
    ],
  },
  {
    slug: 'ngrx-effect',
    term: 'Effect (NgRx)',
    short:
      "An NgRx stream that listens to actions with `ofType()`, does a side effect such as an HTTP call, and usually dispatches a new action (Success or Failure). Not the same as Angular's `effect()`.",
    example: {
      lang: 'angular-ts',
      code: "export const load = createEffect(\n  (actions$ = inject(Actions), http = inject(HttpClient)) =>\n    actions$.pipe(\n      ofType(ProductsActions.load),\n      switchMap(() => http.get<Product[]>('api/products').pipe(\n        map((products) => ProductsActions.loadSuccess({ products })),\n        catchError(() => of(ProductsActions.loadFailure())),\n      )),\n    ),\n  { functional: true },\n);",
    },
    related: ['action', 'ngrx', 'switch-map', 'catch-error', 'effect'],
    lessons: ['/state-management/ngrx-effects'],
  },
  {
    slug: 'ngrx-selector',
    term: 'Selector (NgRx)',
    short:
      'A memoized function that reads one piece of the NgRx store, built with `createSelector()`. Components read it with `store.selectSignal()` or `store.select()`.',
    body: 'It reruns its projector only when an input selector returns a different object.',
    example: {
      lang: 'angular-ts',
      code: 'const selectCount = createSelector(selectLines, (lines) => lines.length);\n\nreadonly count = inject(Store).selectSignal(selectCount);',
    },
    related: ['memoization', 'reducer', 'ngrx', 'computed'],
    lessons: ['/state-management/ngrx-selectors', '/state-management/ngrx-entity'],
  },
  {
    slug: 'node-js',
    term: 'Node.js',
    short:
      'A JavaScript runtime that runs JS outside the browser. The Angular CLI and build tools run on it; the built app runs in the browser.',
    related: ['npm', 'angular-cli'],
    lessons: ['/setup-cli/node-npm'],
  },
  {
    slug: 'npm',
    term: 'npm',
    short:
      'The package manager that comes with Node.js. It installs the libraries listed in `package.json` and locks exact versions in `package-lock.json`.',
    related: ['node-js', 'semver'],
    lessons: ['/setup-cli/node-npm', '/setup-cli/package-files'],
  },
  {
    slug: 'observable',
    term: 'Observable',
    short:
      'An RxJS stream that can deliver many values over time, like HTTP responses or user events. Nothing happens until someone subscribes.',
    body: 'Topics 17 to 22 cover RxJS, and topic 26 connects observables with signals.',
    related: ['observer', 'subscription', 'operator', 'promise', 'signal'],
    lessons: [
      '/rxjs-basics/observable-anatomy',
      '/rxjs-basics/creation-functions',
      '/rxjs-basics/promise-vs-observable',
    ],
  },
  {
    slug: 'observer',
    term: 'Observer',
    short:
      'The object passed to `subscribe()`, with up to three callbacks: `next` for each value, `error` if it fails, `complete` when it ends.',
    example: {
      lang: 'angular-ts',
      code: "user$.subscribe({\n  next: (user) => this.user.set(user),\n  error: (error) => console.error(error),\n  complete: () => console.log('done'),\n});",
    },
    related: ['observable', 'subscription'],
    lessons: ['/rxjs-basics/observable-anatomy'],
  },
  {
    slug: 'onpush',
    term: 'OnPush',
    short:
      'A change detection strategy: Angular refreshes a component only when its inputs change, an event fires in it, a signal it reads changes, or `markForCheck()` is called. The default in Angular 22.',
    related: ['change-detection', 'signal', 'zoneless'],
    lessons: [
      '/components/metadata',
      '/signals-basics/signal-vs-property',
      '/change-detection/onpush-vs-eager',
      '/change-detection/immutability',
      '/performance/template-calls',
      '/testing-basics/zoneless-tests',
      '/architecture/smart-vs-dumb',
      '/architecture/style-guide',
      '/whats-new/version-timeline',
      '/whats-new/zoneless-migration',
    ],
  },
  {
    slug: 'open-redirect',
    term: 'Open redirect',
    short:
      'A security hole where a link such as `/login?returnUrl=//evil.example` sends the user to another site after signing in. Allow only paths that start with a single `/`.',
    body: '`//evil.example` starts with a slash but is a different site. The check matters most where the URL reaches `location.href` or a server redirect.',
    example: {
      lang: 'angular-ts',
      code: "const url = params.get('returnUrl') ?? '';\nreturn url.startsWith('/') && !url.startsWith('//') ? url : '/account';",
    },
    related: ['xss', 'route-guard'],
    lessons: ['/scenarios/login-flow'],
  },
  {
    slug: 'operator',
    term: 'Operator (RxJS)',
    short:
      'A function that takes an Observable and returns a new one, like `map`, `filter` or `switchMap`. Chained with `pipe()`.',
    example: {
      lang: 'angular-ts',
      code: 'const names$ = users$.pipe(\n  filter((users) => users.length > 0),\n  map((users) => users.map((user) => user.name)),\n);',
    },
    related: ['observable', 'rxjs', 'marble-diagram', 'fork-join', 'combine-latest'],
    lessons: [
      '/rxjs-basics/pipe',
      '/rxjs-basic-operators/map-filter',
      '/rxjs-basic-operators/custom-operator',
    ],
  },
  {
    slug: 'optimistic-update',
    term: 'Optimistic update',
    short:
      'Showing a change on screen before the server confirms it, then undoing it if the save fails.',
    body: 'The app feels instant. With a resource: `update()` the value, save with `HttpClient`, and call `reload()` in the error handler to bring back the server value.',
    related: ['resource'],
    lessons: ['/resources/local-updates', '/scenarios/optimistic-update'],
  },
  {
    slug: 'output',
    term: 'output()',
    short:
      'Declares an event a component sends up to its parent. `.emit(value)` delivers the value to the parent as `$event`.',
    example: {
      lang: 'angular-ts',
      code: '// child\nreadonly added = output<number>();\nthis.added.emit(2);\n\n<!-- parent -->\n<app-product-card (added)="addToCart($event)" />',
    },
    related: ['input', 'event-emitter', 'event-binding'],
    lessons: ['/component-communication/input-output', '/architecture/smart-vs-dumb'],
  },
  {
    slug: 'output-hashing',
    term: 'Output hashing',
    short:
      "Adding a hash of a file's content to its name (`main-2DKIA2PE.js`), so a changed file gets a new name and browsers can cache files for a long time.",
    body: 'Set by `outputHashing` in `angular.json`: `all` in production, `none` in development. Files in `public/` are copied as they are and never hashed. The HTML page is not hashed either, so it must not be cached for long.',
    related: ['http-cache', 'bundle', 'chunk'],
    lessons: ['/build-compilation/output-hashing', '/deployment/hosting-spa-fallback'],
  },
  {
    slug: 'overlay',
    term: 'Overlay (CDK)',
    short:
      "A floating panel above the page (dropdown, tooltip, dialog). The CDK's overlay puts it at the end of `<body>` and positions it next to an element or on the screen.",
    body: "Being outside your component means no `overflow: hidden` or `z-index` can clip it. In v22 each overlay is also a popover in the browser's top layer.",
    related: ['cdk', 'top-layer', 'angular-material'],
    lessons: ['/material-cdk-a11y/cdk-overlay', '/material-cdk-a11y/material-components'],
  },
  {
    slug: 'pagination',
    term: 'Pagination',
    short:
      'Loading a list one page at a time (`?page=2&limit=10`), with the total count from the server to draw the page buttons.',
    body: "Offset paging can skip or repeat rows when data changes between pages. Cursor paging (`?after=<last id>`) asks for the rows after the last one you have, so it doesn't skip. See also [[infinite-scroll|infinite scroll]].",
    related: ['infinite-scroll', 'http-resource', 'linked-signal', 'query-param'],
    lessons: ['/scenarios/pagination-infinite', '/scenarios/data-table'],
  },
  {
    slug: 'patch-state',
    term: 'patchState',
    short:
      "The function that changes a SignalStore's state: it merges a partial object (or the result of an updater) into the current state and leaves the other keys untouched.",
    example: {
      lang: 'angular-ts',
      code: "patchState(store, { coupon: 'SAVE10' });\npatchState(store, (state) => ({ lines: [...state.lines, line] }));",
    },
    related: ['signal-store', 'immutability'],
    lessons: ['/state-management/ngrx-signal-store'],
  },
  {
    slug: 'path-alias',
    term: 'Path alias',
    short:
      'A short import name for a folder, set in `tsconfig.json` → `paths`: `@core/theme/theme-store` instead of `../../../core/theme/theme-store`.',
    body: 'An alias is only a name: both paths load the same module. TypeScript and the Angular CLI read `paths` directly; test runners may need the same mapping.',
    example: {
      lang: 'json',
      code: '"paths": {\n  "@core/*": ["./src/app/core/*"]\n}',
    },
    related: ['barrel-file', 'typescript'],
    lessons: ['/architecture/aliases-barrels'],
  },
  {
    slug: 'peer-dependency',
    term: 'Peer dependency',
    short:
      "A package a library needs but doesn't install itself (`peerDependencies` in its `package.json`): the app provides it, so there is one shared copy. Angular libraries list `@angular/core` this way.",
    related: ['library', 'semver'],
    lessons: ['/architecture/libraries-monorepo'],
  },
  {
    slug: 'pending-tasks',
    term: 'PendingTasks',
    short:
      'An Angular service to tell the framework about async work it should wait for. The app is not stable, and SSR does not send the HTML, until every task is done.',
    example: {
      lang: 'angular-ts',
      code: 'inject(PendingTasks).run(async () => this.data.set(await loadData()));',
    },
    related: ['app-stability', 'ssr'],
    lessons: [
      '/ssr-hydration/pending-tasks',
      '/testing-basics/zoneless-tests',
      '/scenarios/global-loader',
    ],
  },
  {
    slug: 'pipe',
    term: 'Pipe',
    short:
      'Transforms a value for display in a template, without changing the original. Written with the `|` symbol.',
    example: {
      lang: 'angular-html',
      code: "<p>{{ price | currency: 'INR' }}</p>\n<p>{{ joined | date: 'dd/MM/yyyy' }}</p>",
    },
    related: ['pure-pipe', 'async-pipe', 'template'],
    lessons: [
      '/pipes/built-in',
      '/pipes/custom-pipe',
      '/testing-advanced/pipe-directive-test',
      '/i18n/locale-pipes',
    ],
  },
  {
    slug: 'playwright',
    term: 'Playwright',
    short:
      "A browser automation and e2e test tool. Tests find elements with locators like `getByRole('button', { name: 'Order' })`, and assertions like `toHaveText()` wait until they pass.",
    body: "It runs Chromium, Firefox and WebKit, can start your server (`webServer`), and records traces of failures. This site's e2e suite uses it.",
    example: {
      lang: 'angular-ts',
      code: "await page.getByRole('button', { name: 'Order' }).click();",
    },
    related: ['end-to-end-test'],
    lessons: ['/testing-advanced/e2e-playwright'],
  },
  {
    slug: 'polling',
    term: 'Polling',
    short:
      'Asking the server again and again on a timer to keep data fresh, like a job status. In RxJS: `timer(0, ms)` plus `exhaustMap` or `switchMap`.',
    body: 'Prefer `exhaustMap`: with a slow server, `switchMap` cancels every request before it answers. A timer never completes, so stop it with `takeUntilDestroyed()` or `toSignal()`, or it becomes a [[memory-leak|memory leak]].',
    related: ['switch-map', 'memory-leak', 'observable'],
    lessons: ['/rxjs-errors-sharing/polling', '/scenarios/polling'],
  },
  {
    slug: 'prefetch',
    term: 'Prefetch (@defer)',
    short:
      "Downloading a `@defer` block's chunk early with `prefetch on …` or `prefetch when …`, while the main trigger still decides when it renders.",
    body: "When the main trigger fires and the code is already there, the content shows at once with no `@loading`. Angular 22's `injectAsync()` does the same for services with `{ prefetch: onIdle }`.",
    example: { lang: 'angular-html', code: '@defer (on interaction; prefetch on idle) { … }' },
    related: ['defer-block', 'defer-trigger', 'preloading'],
    lessons: ['/deferrable-views/prefetch'],
  },
  {
    slug: 'preloading',
    term: 'Preloading',
    short:
      'Downloading lazy routes in the background after the app has started, so the first visit to them is instant.',
    body: 'Set with `withPreloading()`: `NoPreloading` (default), `PreloadAllModules`, or a custom `PreloadingStrategy` that decides per route.',
    example: {
      lang: 'angular-ts',
      code: 'provideRouter(routes, withPreloading(PreloadAllModules))',
    },
    related: ['lazy-loading', 'chunk', 'can-match'],
    lessons: ['/lazy-loading/preloading', '/deferrable-views/defer-vs-lazy-route'],
  },
  {
    slug: 'prerendering',
    term: 'Prerendering (SSG)',
    short:
      'Rendering pages to static HTML files at build time, so they can be served instantly without rendering on the server per request.',
    body: 'This site is prerendered: every lesson and glossary page is plain HTML before Angular even starts in the browser.',
    related: ['ssr', 'hydration'],
    lessons: [
      '/ssr-hydration/rendering-modes',
      '/ssr-hydration/how-this-app-renders',
      '/ssr-hydration/hybrid-routes',
      '/deployment/hosting-spa-fallback',
    ],
  },
  {
    slug: 'presentational-component',
    term: 'Presentational component',
    short:
      'A "dumb" component that only shows its inputs and emits outputs. It injects no app services, so it is easy to reuse and test.',
    related: ['smart-component', 'input', 'output', 'onpush'],
    lessons: ['/architecture/smart-vs-dumb', '/architecture/reusable-components'],
  },
  {
    slug: 'prettier',
    term: 'Prettier',
    short:
      "A code formatter: it rewrites spacing, line breaks and quotes the same way for everyone, so code reviews are about logic. `prettier --check` fails in CI when a file isn't formatted.",
    related: ['eslint'],
    lessons: ['/architecture/code-quality'],
  },
  {
    slug: 'promise',
    term: 'Promise',
    short:
      'A JavaScript object for a value that arrives later, or fails. We wait for it with `await` or `.then()`.',
    body: '`bootstrapApplication()` returns a Promise, and an app initializer can return one to make Angular wait before rendering.',
    related: ['observable'],
    lessons: [
      '/typescript/promises-async-await',
      '/rxjs-basics/promise-vs-observable',
      '/rxjs-basics/observable-to-promise',
      '/bootstrapping/main-ts',
      '/bootstrapping/app-initializer',
    ],
  },
  {
    slug: 'property-binding',
    term: 'Property binding',
    short:
      'Setting a DOM property or a component input with `[property]="value"`, keeping the real type of the value.',
    example: { lang: 'angular-html', code: '<button [disabled]="isSaving()">Save</button>' },
    related: ['dom-property', 'interpolation', 'attribute-binding'],
    lessons: ['/data-binding/property'],
  },
  {
    slug: 'provider',
    term: 'Provider',
    short:
      "An instruction that tells Angular's dependency injection how to create a dependency, registered in a `providers` array or with a `provideXxx()` function.",
    example: {
      lang: 'angular-ts',
      code: 'providers: [provideRouter(routes), provideHttpClient()]',
    },
    related: ['dependency-injection', 'service', 'injection-token', 'injection-context'],
    lessons: [
      '/advanced-di/provider-types',
      '/advanced-di/provide-functions',
      '/bootstrapping/app-config',
      '/components/metadata',
      '/testing-basics/testbed-fixture',
    ],
  },
  {
    slug: 'public-api',
    term: 'Public API',
    short:
      "What a library or feature lets others import. For an Angular library it is the `public-api.ts` entry file: anything it doesn't export stays private.",
    related: ['library', 'barrel-file'],
    lessons: ['/architecture/libraries-monorepo'],
  },
  {
    slug: 'pure-pipe',
    term: 'Pure pipe',
    short:
      'A pipe that runs again only when its input value or reference changes. Every pipe is pure unless it says `pure: false`.',
    body: 'An impure pipe runs on every change detection cycle. It notices changes inside an array or object, but it costs performance.',
    related: ['pipe', 'memoization', 'immutability'],
    lessons: ['/pipes/pure-vs-impure', '/performance/template-calls'],
  },
  {
    slug: 'query-list',
    term: 'QueryList',
    short:
      'What `@ViewChildren` and `@ContentChildren` return: a live list of matches with `toArray()`, `forEach()` and a `changes` Observable.',
    body: 'It is filled once the view or content is ready and updated when `@for` adds or removes matches, emitting on `changes`. The signal queries `viewChildren()` and `contentChildren()` replace it with a signal of a readonly array.',
    example: {
      lang: 'angular-ts',
      code: "@ViewChildren('field') fields!: QueryList<ElementRef>;\n\nngAfterViewInit() {\n  this.fields.changes.subscribe(() => console.log(this.fields.length));\n}",
    },
    related: ['view-child', 'content-query', 'observable'],
    lessons: ['/content-projection/view-queries'],
  },
  {
    slug: 'query-param',
    term: 'Query param',
    short:
      'An optional `key=value` pair after the `?` in a URL, like `?category=audio&page=2`. Used for filters, sorting, paging and search.',
    body: 'Query params do not affect route matching. Set them with `[queryParams]` and keep the others with `queryParamsHandling="merge"`. Values are always strings.',
    example: {
      lang: 'angular-html',
      code: '<a routerLink="." [queryParams]="{ page: 2 }" queryParamsHandling="merge">Next</a>',
    },
    related: ['route-param', 'router-link'],
    lessons: [
      '/route-params-data/query-params',
      '/route-params-data/url-state',
      '/state-management/state-types',
    ],
  },
  {
    slug: 'rbac',
    term: 'Role-based access control (RBAC)',
    short:
      'Deciding what a user may see and do from their role, through one table of permissions. Code asks "can delete?", never "is admin?".',
    body: 'In Angular: a [[structural-directive|structural directive]] shows or removes controls and a [[can-match|`canMatch`]] guard keeps lazy routes from even downloading. Hiding is not security: the server checks every request.',
    related: ['can-match', 'route-guard', 'structural-directive'],
    lessons: ['/scenarios/role-based-ui'],
  },
  {
    slug: 'reactive-form',
    term: 'Reactive form',
    short:
      'A form whose model (`FormGroup`, `FormControl`, `FormArray`) is built in the class; the template only connects to it with `[formGroup]` and `formControlName`.',
    body: 'The model exists before anything renders, every change is synchronous, and it is fully typed. It suits large, dynamic and tested forms. Import `ReactiveFormsModule`.',
    related: ['form-group', 'form-control', 'template-driven-form'],
    lessons: ['/reactive-forms/controls-groups'],
  },
  {
    slug: 'redirect-command',
    term: 'RedirectCommand',
    short:
      'A value a guard or resolver returns (or, since Angular 22, throws) to redirect the navigation, with options such as `skipLocationChange`.',
    body: 'Like returning a `UrlTree`, plus navigation options. `skipLocationChange: true` shows the new page but keeps the old URL in the address bar.',
    example: {
      lang: 'angular-ts',
      code: "return new RedirectCommand(inject(Router).parseUrl('/login'), { skipLocationChange: true });",
    },
    related: ['route-guard', 'resolver'],
    lessons: ['/guards-resolvers/return-types', '/guards-resolvers/resolvers'],
  },
  {
    slug: 'reduced-motion',
    term: 'prefers-reduced-motion',
    short: 'A CSS media feature that is true when the user asked the system for less motion.',
    body: 'Turn animations off inside `@media (prefers-reduced-motion: reduce)`; Angular then finds no animation and removes leaving elements at once. For view transitions, call `transition.skipTransition()`.',
    example: {
      lang: 'scss',
      code: '@media (prefers-reduced-motion: reduce) { .toast-in { animation: none; } }',
    },
    related: ['animate-enter', 'view-transitions'],
    lessons: [
      '/animations/animate-enter-leave',
      '/animations/view-transitions',
      '/material-cdk-a11y/material-setup',
    ],
  },
  {
    slug: 'reducer',
    term: 'Reducer',
    short:
      'A pure function `(state, action) => newState`. In NgRx it returns a new state object for the actions it handles and the same state for every other action.',
    example: {
      lang: 'angular-ts',
      code: 'export const cartReducer = createReducer(\n  initialState,\n  on(CartActions.clear, () => initialState),\n);',
    },
    related: ['action', 'ngrx', 'immutability'],
    lessons: ['/state-management/ngrx-actions-reducers'],
  },
  {
    slug: 'refresh-token',
    term: 'Refresh token',
    short:
      'A long-lived token used only to get a new access token when the short-lived one expires, so the user stays logged in.',
    body: 'An interceptor catches the 401, calls the refresh endpoint once (shared by every request that failed at the same time), then sends the original requests again. If the refresh fails, the user is logged out. Best stored in an HttpOnly cookie.',
    related: ['jwt', 'interceptor'],
    lessons: ['/http-interceptors/refresh-token', '/security/jwt-storage'],
  },
  {
    slug: 'register-locale-data',
    term: 'registerLocaleData()',
    short:
      "Adds one locale's CLDR data (separators, month names, currency symbols) so Angular's pipes can format for it. Only `en-US` is built in.",
    body: "Without it, a locale throws NG0701, except `en-…` locales like `en-GB`, which silently fall back to US formats. Build-time localization registers each locale's data by itself.",
    example: {
      lang: 'angular-ts',
      code: "import localeFr from '@angular/common/locales/fr';\nregisterLocaleData(localeFr);",
    },
    related: ['locale-id'],
    lessons: ['/i18n/locale-pipes'],
  },
  {
    slug: 'renderer2',
    term: 'Renderer2',
    short:
      "Angular's own API for changing the DOM from code: creating elements, setting styles, adding listeners.",
    body: "Elements it creates get the component's scoped styles. It does not clean unsafe HTML. Only template bindings are [[sanitization|sanitized]].",
    related: ['element-ref', 'dom', 'sanitization'],
    lessons: ['/directives/renderer2'],
  },
  {
    slug: 'replay-subject',
    term: 'ReplaySubject',
    short:
      'An RxJS Subject that remembers its last N values (or the values of the last N ms) and replays them to every new subscriber.',
    body: 'Unlike a [[behavior-subject|BehaviorSubject]] it needs no starting value, and it keeps replaying even after it completes or errors.',
    example: {
      lang: 'angular-ts',
      code: "const recent = new ReplaySubject<string>(2); // keep the last 2\nrecent.next('a'); recent.next('b'); recent.next('c');\nrecent.subscribe((v) => console.log(v)); // b, c",
    },
    related: ['subject', 'behavior-subject', 'async-subject'],
    lessons: ['/rxjs-subjects/replay-subject', '/rxjs-subjects/late-subscriber-lab'],
  },
  {
    slug: 'request-idle-callback',
    term: 'requestIdleCallback()',
    short:
      'A browser API that runs a function when the main thread has nothing else to do, with an optional timeout so it runs eventually anyway.',
    body: 'Angular uses it for `@defer (on idle)`, the default trigger, and for `onIdle`, falling back to `setTimeout` where it is missing.',
    related: ['defer-trigger'],
    lessons: ['/deferrable-views/triggers'],
  },
  {
    slug: 'resolver',
    term: 'Resolver (ResolveFn)',
    short:
      'A function that loads data before a route opens. The router waits for it, and the page reads the result as an input or from route data.',
    body: 'Resolvers run after all guards. The user waits on the old page meanwhile, so use them for fast, essential data and always catch errors.',
    example: {
      lang: 'angular-ts',
      code: "{ path: 'users/:id', component: UserPage, resolve: { user: userResolver } }",
    },
    related: ['route-guard', 'redirect-command', 'resource'],
    lessons: ['/guards-resolvers/resolvers', '/guards-resolvers/run-guards-resolvers'],
  },
  {
    slug: 'resource',
    term: 'Resource',
    short:
      "Angular's way to load async data into signals: `params` say what to load, a `loader` loads it, and `value()`, `status()`, `error()` and `isLoading()` show the result.",
    body: 'When the params change it loads again and aborts the old load, so stale answers never win. Params that return `undefined` keep it `idle`. Reading `value()` in the error state throws, so check `error()` or `hasValue()` first.',
    example: {
      lang: 'angular-ts',
      code: 'person = resource({\n  params: () => this.id(),\n  loader: ({ params, abortSignal }) => fetchPerson(params, abortSignal),\n});',
    },
    related: ['http-resource', 'rx-resource', 'signal', 'abort-signal'],
    lessons: [
      '/resources/resource',
      '/resources/status-reload',
      '/resources/vs-subscribe',
      '/error-handling/defer-resource-errors',
    ],
  },
  {
    slug: 'rest-api',
    term: 'REST API',
    short:
      'An HTTP API built around resources at URLs (`/api/todos/2`) and the HTTP methods: GET reads, POST creates, PUT or PATCH updates, DELETE deletes. Status codes give the result.',
    body: 'PUT replaces the whole resource; PATCH sends only the changed fields. A POST answers with the new resource, including the id the server gave it.',
    related: ['crud', 'http-client', 'cors'],
    lessons: ['/http-client/crud', '/scenarios/crud-app'],
  },
  {
    slug: 'retry',
    term: 'retry',
    short:
      'An RxJS operator that re-subscribes to the source up to n times if it errors. Useful for flaky network calls; after all retries fail, the error propagates.',
    body: '`retry(2)` means 3 tries in total. With HTTP, every retry is a new request. `retry({ count, delay })` waits between tries, and a delay function can wait longer each time (backoff). Only retry safe requests like GETs.',
    example: {
      lang: 'angular-ts',
      code: 'this.api.getUser().pipe(\n  retry({ count: 3, delay: 500 }),\n  catchError(() => of(null)),\n);',
    },
    related: ['catch-error', 'cold-observable', 'operator'],
    lessons: [
      '/rxjs-errors-sharing/retry',
      '/error-handling/error-layers',
      '/scenarios/polling',
      '/scenarios/websocket-live',
    ],
  },
  {
    slug: 'route',
    term: 'Route',
    short:
      'One entry in the router config: a URL `path` and what to show for it (a `component`, a `redirectTo`, `children` or a lazy `loadChildren`).',
    body: 'Routes are matched top to bottom, and paths have no leading slash. Register them with `provideRouter(routes)`.',
    example: {
      lang: 'angular-ts',
      code: "export const routes: Routes = [\n  { path: '', component: HomePage },\n  { path: 'products/:id', component: ProductPage },\n  { path: '**', component: NotFoundPage },\n];",
    },
    related: ['router-outlet', 'router-link', 'wildcard-route', 'spa'],
    lessons: ['/routing-basics/outlet-and-links', '/routing-basics/child-routes'],
  },
  {
    slug: 'route-guard',
    term: 'Route guard',
    short:
      'A function the router runs before a navigation completes, to allow it, cancel it or redirect it: canActivate, canActivateChild, canDeactivate and canMatch.',
    body: 'Guards return `true`, `false`, a `UrlTree` or a `RedirectCommand`, directly or through a Promise or Observable. They shape the UI; the server must still check permissions.',
    example: {
      lang: 'angular-ts',
      code: "export const authGuard: CanActivateFn = () =>\n  inject(Auth).isLoggedIn() || inject(Router).parseUrl('/login');",
    },
    related: ['resolver', 'redirect-command', 'can-match'],
    lessons: [
      '/guards-resolvers/can-activate',
      '/guards-resolvers/return-types',
      '/testing-advanced/guard-router-test',
      '/security/guards-not-security',
      '/scenarios/login-flow',
      '/scenarios/role-based-ui',
      '/scenarios/unsaved-changes',
    ],
  },
  {
    slug: 'route-param',
    term: 'Route param (path param)',
    short:
      'A variable part of a route path, written with a colon: `users/:id` matches `/users/2` and gives the page `id` as the string "2".',
    body: 'Read it as an `input()` with `withComponentInputBinding()`, or from `ActivatedRoute.paramMap`. It is always a string, and it is required: `/users` does not match `users/:id`.',
    example: { lang: 'angular-ts', code: "{ path: 'users/:id', component: UserCard }" },
    related: ['route', 'query-param', 'activated-route'],
    lessons: ['/route-params-data/path-params'],
  },
  {
    slug: 'route-reuse-strategy',
    term: 'RouteReuseStrategy',
    short:
      'The router service that decides whether a page is reused, destroyed, or stored and put back when you navigate.',
    body: 'By default a page you leave is destroyed. A custom strategy can store it and reattach the same instance on return, keeping its state, at the cost of memory.',
    related: ['route', 'activated-route'],
    lessons: ['/lazy-loading/route-reuse'],
  },
  {
    slug: 'router-link',
    term: 'routerLink',
    short:
      'A directive that makes a link navigate inside the app: it changes the URL and swaps the page without reloading.',
    body: "Without a leading `/`, the path is relative to the current route. `routerLinkActive` adds a class while the link's URL is active.",
    example: {
      lang: 'angular-html',
      code: '<a routerLink="/products" routerLinkActive="active">Products</a>',
    },
    related: ['route', 'router-outlet'],
    lessons: ['/routing-basics/outlet-and-links', '/routing-basics/active-links'],
  },
  {
    slug: 'router-outlet',
    term: '<router-outlet>',
    short:
      'The placeholder where the router shows the page for the current URL. The page is inserted next to it, not inside it.',
    body: 'A parent page with child routes has its own outlet. A named outlet (`<router-outlet name="panel" />`) shows a second, independent route.',
    related: ['route', 'router-link'],
    lessons: ['/routing-basics/outlet-and-links', '/routing-basics/named-outlets'],
  },
  {
    slug: 'router-testing-harness',
    term: 'RouterTestingHarness',
    short:
      "Runs real navigations in a test: `await RouterTestingHarness.create()`, then `navigateByUrl('/kitchen')`, and check the URL and the routed component.",
    body: 'Use it with `provideRouter(routes)` to test guards, resolvers and redirects through the real router. It replaced `RouterTestingModule`.',
    example: {
      lang: 'angular-ts',
      code: "const harness = await RouterTestingHarness.create();\nawait harness.navigateByUrl('/kitchen', KitchenPage);",
    },
    related: ['route-guard', 'testbed'],
    lessons: ['/testing-advanced/guard-router-test'],
  },
  {
    slug: 'roving-tabindex',
    term: 'Roving tabindex',
    short:
      'A keyboard pattern for lists and tab bars: only the active item has `tabindex="0"`, the rest have `-1`, and arrow keys move it. The widget is one Tab stop.',
    body: 'The other pattern keeps focus on the container and points `aria-activedescendant` at the active item. Angular Aria supports both (`focusMode`).',
    related: ['angular-aria', 'accessibility'],
    lessons: ['/material-cdk-a11y/angular-aria'],
  },
  {
    slug: 'rtl',
    term: 'RTL (right to left)',
    short:
      'Languages like Arabic, Hebrew, Persian and Urdu, written from right to left. `dir="rtl"` on an element mirrors its text, flex rows and logical CSS.',
    body: "Write logical CSS (`margin-inline-start`, `inset-inline-start`) so one attribute mirrors the layout. Physical properties like `margin-left` don't move.",
    example: {
      lang: 'scss',
      code: '.price { margin-inline-start: auto; } /* the right side in RTL */',
    },
    related: ['directionality'],
    lessons: ['/i18n/rtl'],
  },
  {
    slug: 'runtime-config',
    term: 'Runtime config',
    short:
      'Settings the app downloads from the server when it starts (like `/config.json`), so one build can run in every environment.',
    body: 'Load it in `provideAppInitializer()`: Angular waits for the promise before the first render, and does not start the app if it rejects.',
    related: ['app-initializer', 'file-replacements'],
    lessons: ['/deployment/runtime-config'],
  },
  {
    slug: 'rx-method',
    term: 'rxMethod',
    short:
      'From @ngrx/signals/rxjs-interop: wraps an RxJS pipeline in a method you can call with a value, a signal or an observable. With a signal, it runs again whenever the signal changes.',
    related: ['signal-store', 'switch-map', 'debouncing'],
    lessons: ['/state-management/ngrx-signal-store'],
  },
  {
    slug: 'rx-resource',
    term: 'rxResource',
    short:
      'A resource whose `stream` returns an Observable. Each emission becomes the new value, and a params change unsubscribes the old stream, like `switchMap`.',
    body: 'From `@angular/core/rxjs-interop`. Use it when you already have services that return Observables.',
    example: {
      lang: 'angular-ts',
      code: 'user = rxResource({\n  params: () => this.id(),\n  stream: ({ params }) => this.api.getUser(params),\n});',
    },
    related: ['resource', 'observable', 'switch-map'],
    lessons: ['/resources/rx-resource'],
  },
  {
    slug: 'rxjs',
    term: 'RxJS',
    short:
      'A library for values that arrive over time, built around the Observable. Angular uses it for HTTP, routing and forms.',
    body: 'Topics 17 to 22 cover it: Observables, subjects, operators, combining, flattening, errors and sharing.',
    related: ['observable', 'operator', 'signal'],
    lessons: ['/rxjs-basics/observable-anatomy'],
  },
  {
    slug: 'sanitization',
    term: 'Sanitization',
    short:
      'Cleaning a value before it goes into the DOM, so it cannot run a script. Angular does it automatically for template bindings like `[innerHTML]`.',
    related: ['renderer2', 'dom'],
    lessons: ['/directives/renderer2', '/security/xss-sanitization', '/security/dom-sanitizer'],
  },
  {
    slug: 'schematic',
    term: 'Schematic',
    short:
      'A code generator the Angular CLI runs: `ng generate component`, `ng new`, `ng add` and `ng update` migrations are all schematics that create or change files.',
    related: ['angular-cli', 'style-guide'],
    lessons: [
      '/architecture/style-guide',
      '/architecture/libraries-monorepo',
      '/whats-new/migrations',
    ],
  },
  {
    slug: 'screen-reader',
    term: 'Screen reader',
    short:
      'Software (NVDA, JAWS, VoiceOver, TalkBack) that reads the page aloud for blind and low-vision users, using roles, names and states from the HTML and ARIA.',
    related: ['aria', 'accessibility', 'live-region'],
    lessons: ['/material-cdk-a11y/accessibility'],
  },
  {
    slug: 'selector',
    term: 'Selector',
    short:
      'The CSS-style pattern in `@Component` that tells Angular where to place a component: an element (`app-user`), an attribute (`[appUser]`) or a class.',
    related: ['component', 'host-element'],
    lessons: ['/components/selectors'],
  },
  {
    slug: 'semantic-html',
    term: 'Semantic HTML',
    short:
      'Using the element that means what you want (`<button>`, `<a href>`, `<label>`, `<nav>`, headings) instead of styled `<div>`s, so focus, keys and roles come free.',
    example: {
      lang: 'angular-html',
      code: '<!-- not <div (click)="order()"> -->\n<button type="button" (click)="order()">Place order</button>',
    },
    related: ['accessibility', 'aria'],
    lessons: ['/material-cdk-a11y/accessibility'],
  },
  {
    slug: 'semver',
    term: 'Semantic versioning',
    short:
      'Version numbers in the form `major.minor.patch`. Only a major release may contain breaking changes.',
    body: 'In `package.json`, `^22.0.0` allows minor and patch updates, and `~7.8.0` allows only patches.',
    related: ['npm', 'lts'],
    lessons: [
      '/introduction/release-cycle',
      '/setup-cli/package-files',
      '/whats-new/upgrade-old-app',
    ],
  },
  {
    slug: 'seo',
    term: 'SEO (Search Engine Optimization)',
    short:
      'Making pages easy for search engines to find and understand: real content in the HTML, a good title and description, a canonical URL and correct status codes.',
    body: 'SSR and prerendering help because many bots do not run JavaScript. Angular sets the head with the `Title` and `Meta` services and route titles.',
    related: ['ssr', 'prerendering'],
    lessons: [
      '/ssr-hydration/seo-meta',
      '/ssr-hydration/hybrid-routes',
      '/ssr-hydration/how-this-app-renders',
    ],
  },
  {
    slug: 'server-state',
    term: 'Server state',
    short:
      'Data that belongs to the backend (lists, details): the app only keeps a copy that can be loading, failed or stale. Keep it in one place, for example an `httpResource()` in a service.',
    related: ['state-management', 'http-resource', 'resource'],
    lessons: ['/state-management/state-types', '/state-management/choosing'],
  },
  {
    slug: 'service',
    term: 'Service',
    short:
      'A class that holds logic or data shared across components, like an API client or a cart, handed to them through dependency injection.',
    body: "Angular 22 adds the `@Service()` decorator, a shorter way to create an automatically provided service. Older code uses `@Injectable({ providedIn: 'root' })`.",
    example: {
      lang: 'angular-ts',
      code: '@Service()\nexport class Cart {\n  readonly items = signal<Item[]>([]);\n}',
    },
    related: ['dependency-injection', 'provider'],
    lessons: [
      '/components/metadata',
      '/architecture/style-guide',
      '/architecture/this-repo-structure',
    ],
  },
  {
    slug: 'service-worker',
    term: 'Service worker',
    short:
      "A script the browser runs beside a site that can answer requests from a cache. Angular's (`@angular/service-worker`) makes the app load offline and checks for new versions.",
    body: '`ngsw-config.json` lists asset and data groups; the build writes `ngsw.json` with a SHA-1 hash per file. `SwUpdate` reports new versions.',
    example: {
      lang: 'angular-ts',
      code: "provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode() })",
    },
    related: ['http-cache', 'output-hashing'],
    lessons: ['/deployment/pwa-service-worker'],
  },
  {
    slug: 'shadow-dom',
    term: 'Shadow DOM',
    short:
      "A browser feature that attaches a separate, hidden DOM tree to an element, with styles that don't leak in or out.",
    related: ['view-encapsulation', 'dom'],
    lessons: ['/components/view-encapsulation'],
  },
  {
    slug: 'share-replay',
    term: 'shareReplay',
    short:
      'An RxJS operator that shares one execution across all subscribers and replays the last value to late ones. `shareReplay(1)` turns one HTTP response into a cache.',
    body: '`share()` shares too, but has no cache, so a subscriber after the request finished starts a new one. For a stream that never completes, use `shareReplay({ bufferSize: 1, refCount: true })`, or the source keeps running after everyone leaves. Errors are not cached.',
    example: {
      lang: 'angular-ts',
      code: "readonly user$ = this.http.get<User>('/api/user').pipe(shareReplay(1));",
    },
    related: ['hot-observable', 'cold-observable', 'replay-subject'],
    lessons: ['/rxjs-errors-sharing/share-replay', '/performance/network-caching'],
  },
  {
    slug: 'signal',
    term: 'Signal',
    short:
      'A reactive state variable. We read it by calling it, `count()`, and change it with `.set()` or `.update()`; Angular then updates exactly what depends on it.',
    example: { lang: 'angular-ts', code: 'count = signal(0);\nthis.count.update((n) => n + 1);' },
    related: ['computed', 'effect', 'change-detection', 'zoneless'],
    lessons: [
      '/signals-basics/what-is-a-signal',
      '/signals-basics/signal-set-update',
      '/whats-new/version-timeline',
    ],
  },
  {
    slug: 'signal-forms',
    term: 'Signal Forms',
    short:
      'The forms API stable since Angular 22 (`@angular/forms/signals`): `form()` wraps your own signal model in a tree of fields whose state are signals, with rules in a schema function.',
    example: {
      lang: 'angular-ts',
      code: "readonly model = signal({ email: '' });\nreadonly login = form(this.model, (path) => required(path.email));",
    },
    related: ['field-tree', 'form-field', 'reactive-form', 'template-driven-form'],
    lessons: ['/signal-forms/basic-form', '/signal-forms/forms-compared'],
  },
  {
    slug: 'signal-store',
    term: 'SignalStore',
    short:
      "NgRx's signal-based store (@ngrx/signals), built from features: `withState`, `withComputed`, `withMethods`, `withHooks`. No actions or reducers; state changes go through `patchState`.",
    example: {
      lang: 'angular-ts',
      code: "export const CounterStore = signalStore(\n  { providedIn: 'root' },\n  withState({ count: 0 }),\n  withMethods((store) => ({\n    increment: () => patchState(store, { count: store.count() + 1 }),\n  })),\n);",
    },
    related: ['patch-state', 'rx-method', 'ngrx', 'signal', 'state-management'],
    lessons: [
      '/state-management/ngrx-signal-store',
      '/state-management/facade',
      '/state-management/choosing',
      '/scenarios/shopping-cart',
    ],
  },
  {
    slug: 'singleton',
    term: 'Singleton',
    short:
      'A class with exactly one instance, shared by everyone who asks for it. In Angular: a service provided in the root injector.',
    body: "`@Service()` and `@Injectable({ providedIn: 'root' })` make a service a singleton for the whole app. Angular creates it the first time it is injected, and it lives until the app is destroyed. Listing it in a component's `providers` adds separate instances.",
    example: {
      lang: 'angular-ts',
      code: '@Service()\nexport class LikeStore {\n  readonly likes = signal(0);\n}',
    },
    related: ['service', 'injector', 'dependency-injection'],
    lessons: ['/services-di/singleton', '/state-management/signal-service-store'],
  },
  {
    slug: 'skip-hydration',
    term: 'ngSkipHydration',
    short:
      'An attribute on a component host that opts that component out of hydration: its server DOM is cleared and rendered again in the browser.',
    body: 'A last resort for components that edit the DOM by hand. It only works on component hosts (NG0504 in development otherwise).',
    example: { lang: 'angular-html', code: '<app-legacy-chart ngSkipHydration />' },
    related: ['hydration'],
    lessons: ['/ssr-hydration/skip-hydration', '/i18n/runtime-translation'],
  },
  {
    slug: 'smart-component',
    term: 'Smart component',
    short:
      'A container component that owns data: it injects services, keeps state and decides what user actions mean, then passes data down to presentational components.',
    related: ['presentational-component', 'service', 'state-management'],
    lessons: ['/architecture/smart-vs-dumb'],
  },
  {
    slug: 'source-map',
    term: 'Source map',
    short:
      'A file that maps bundled code back to your original source files, so the browser dev tools can show your TypeScript and stop at your breakpoints.',
    body: 'A bundle ends with a `//# sourceMappingURL=` comment that points to its map. `ng serve` puts the map inline in each file; production builds make no maps unless `sourceMap` is turned on.',
    related: ['minification', 'hmr'],
    lessons: ['/build-compilation/source-maps-hmr', '/error-handling/error-reporting'],
  },
  {
    slug: 'spa',
    term: 'SPA (Single Page Application)',
    short:
      'A web app that loads once, then updates the page with JavaScript as the user navigates, without full page reloads.',
    related: ['mpa', 'ssr', 'framework'],
    lessons: ['/introduction/spa-vs-mpa', '/deployment/hosting-spa-fallback'],
  },
  {
    slug: 'spa-fallback',
    term: 'SPA fallback',
    short:
      'A server rule that sends `index.html` for any URL that is not a real file, so a refreshed deep link like `/products/42` reaches the Angular router instead of a 404.',
    body: 'It must not catch missing JavaScript files, or the browser gets HTML and fails with "Unexpected token \'<\'". nginx: `try_files $uri $uri/ /index.html;`.',
    related: ['spa', 'base-href', 'prerendering'],
    lessons: ['/deployment/hosting-spa-fallback'],
  },
  {
    slug: 'ssr',
    term: 'SSR (Server-Side Rendering)',
    short:
      "Rendering a page's HTML on the server for each request, so users and search engines get real content before the JavaScript loads.",
    body: 'We add it with `ng new --ssr` or `ng add @angular/ssr`. Topic 40 covers SSR, prerendering and hydration together.',
    related: ['hydration', 'prerendering', 'spa'],
    lessons: [
      '/introduction/spa-vs-mpa',
      '/setup-cli/cli-commands',
      '/deferrable-views/defer-blocks',
      '/ssr-hydration/rendering-modes',
      '/ssr-hydration/how-this-app-renders',
      '/ssr-hydration/browser-only-code',
      '/ssr-hydration/hybrid-routes',
    ],
  },
  {
    slug: 'standalone-component',
    term: 'Standalone component',
    short:
      'A component that lists its own dependencies in its `imports` array and needs no NgModule. The default since Angular 19.',
    related: ['ngmodule', 'component'],
    lessons: [
      '/bootstrapping/standalone-vs-ngmodule',
      '/whats-new/standalone-migration',
      '/whats-new/version-timeline',
    ],
  },
  {
    slug: 'state-management',
    term: 'State management',
    short:
      'Deciding where each piece of changing data lives (a component, a service, the URL, the server) and how it may change, so every part of the screen shows the same truth.',
    related: ['signal', 'service', 'ngrx', 'signal-store', 'server-state', 'facade'],
    lessons: [
      '/state-management/state-types',
      '/state-management/signal-service-store',
      '/state-management/choosing',
    ],
  },
  {
    slug: 'strict-mode',
    term: 'Strict mode',
    short:
      'The `"strict"` TypeScript setting that turns on all strong type checks. Since TypeScript 6 it is on by default, and Angular\'s `strictTemplates` (on by default too) checks templates the same way.',
    related: ['typescript', 'type-narrowing', 'eslint'],
    lessons: ['/typescript/tsconfig-strict', '/architecture/code-quality'],
  },
  {
    slug: 'structural-directive',
    term: 'Structural directive',
    short:
      'A directive that adds or removes elements in the DOM, written with a `*` like `*ngIf` and `*ngFor`.',
    body: 'The `*` is short for wrapping the element in an [[ng-template|<ng-template>]]. The built-in ones are deprecated since v20 in favour of [[control-flow|control flow]] blocks. We can still write our own.',
    related: ['directive', 'control-flow', 'ng-template'],
    lessons: [
      '/directives/custom-structural',
      '/control-flow/legacy-structural',
      '/scenarios/role-based-ui',
    ],
  },
  {
    slug: 'structured-clone',
    term: 'Structured clone',
    short:
      "How the browser copies data between a page and a web worker (and in `structuredClone()`): a deep copy of plain data. Functions and DOM nodes can't be copied.",
    body: "A copy costs time for big data. An `ArrayBuffer` can be transferred instead of copied: it moves at once and the sender can't use it anymore.",
    related: ['web-worker'],
    lessons: ['/performance/web-worker'],
  },
  {
    slug: 'style-guide',
    term: 'Angular style guide',
    short:
      'The official naming and coding rules on angular.dev. Since v20: no type suffixes (`OrderCard` in `order-card.ts`), `inject()` over constructor parameters, `protected` for template-only members.',
    related: ['schematic', 'eslint'],
    lessons: ['/architecture/style-guide'],
  },
  {
    slug: 'subject',
    term: 'Subject',
    short:
      'An RxJS Observable that is also an observer: we call `next()` on it, and every subscriber gets the value at the same time. A late subscriber misses earlier values.',
    body: 'Subjects are hot (multicast). The family: `Subject`, [[behavior-subject|BehaviorSubject]], [[replay-subject|ReplaySubject]] and [[async-subject|AsyncSubject]]. A service usually keeps one private and shares it with `asObservable()`.',
    example: {
      lang: 'angular-ts',
      code: 'private readonly events = new Subject<string>();\nreadonly events$ = this.events.asObservable();\n\nnotify(message: string) {\n  this.events.next(message);\n}',
    },
    related: [
      'behavior-subject',
      'replay-subject',
      'async-subject',
      'hot-observable',
      'observable',
    ],
    lessons: [
      '/rxjs-subjects/subject',
      '/rxjs-subjects/late-subscriber-lab',
      '/scenarios/search-debounce',
      '/scenarios/websocket-live',
    ],
  },
  {
    slug: 'subscription',
    term: 'Subscription',
    short:
      'What `subscribe()` returns. Calling `unsubscribe()` on it stops the Observable and runs its teardown.',
    body: 'An Observable that never completes keeps running until it is unsubscribed, even after its component is destroyed: a [[memory-leak|memory leak]].',
    example: {
      lang: 'angular-ts',
      code: 'const subscription = price$.subscribe((price) => this.price.set(price));\ninject(DestroyRef).onDestroy(() => subscription.unsubscribe());',
    },
    related: ['observable', 'observer', 'memory-leak'],
    lessons: ['/rxjs-basics/subscribe-unsubscribe', '/performance/memory-leaks'],
  },
  {
    slug: 'switch-map',
    term: 'switchMap',
    short:
      'An RxJS operator that maps each value to an inner Observable and cancels the previous one when a new value arrives. Only the latest result counts.',
    body: 'The standard choice for search and route params. Its siblings: `mergeMap` runs all at once, `concatMap` queues, `exhaustMap` ignores new values while busy.',
    example: {
      lang: 'angular-ts',
      code: "this.route.paramMap.pipe(\n  switchMap((params) => this.api.getUser(params.get('id')!)),\n);",
    },
    related: ['higher-order-observable', 'debouncing', 'operator'],
    lessons: [
      '/rxjs-flattening/switch-map',
      '/rxjs-flattening/compared',
      '/state-management/ngrx-effects',
      '/performance/network-caching',
      '/scenarios/search-debounce',
    ],
  },
  {
    slug: 'template',
    term: 'Template',
    short: 'The HTML of a component, extended with Angular syntax like bindings, `@if` and `@for`.',
    related: ['component', 'control-flow', 'data-binding', 'interpolation'],
    lessons: ['/components/anatomy'],
  },
  {
    slug: 'template-driven-form',
    term: 'Template-driven form',
    short:
      'A form written in the template with `ngModel` and HTML validation attributes; `FormsModule` directives build the form model for you.',
    body: 'Quick for small forms. The model is created a microtask after the first render, and the rules live in the template, so large, dynamic or heavily tested forms usually go reactive or Signal Forms.',
    related: ['ng-form', 'ng-model', 'validator'],
    lessons: ['/template-driven-forms/three-approaches'],
  },
  {
    slug: 'template-ref',
    term: 'TemplateRef',
    short:
      'A reference to an `<ng-template>`: a piece of template that can be rendered later, any number of times.',
    related: ['ng-template', 'view-container-ref', 'structural-directive'],
    lessons: ['/directives/custom-structural'],
  },
  {
    slug: 'template-reference-variable',
    term: 'Template reference variable',
    short:
      'A name given to an element, component or directive in a template with `#name`, so the template can use it directly.',
    example: {
      lang: 'angular-html',
      code: '<input #email />\n<button (click)="subscribe(email.value)">Subscribe</button>',
    },
    related: ['directive', 'dom'],
    lessons: ['/data-binding/template-refs', '/deferrable-views/triggers'],
  },
  {
    slug: 'test-double',
    term: 'Test double (mock, spy, stub)',
    short:
      'A fake that stands in for a real dependency in a test. A stub returns fixed values, a spy records calls, a mock is set up with expectations.',
    body: 'Vitest makes them with `vi.fn()` and `vi.spyOn()`; Jasmine with `jasmine.createSpy()` and `spyOn()`. In TestBed, fakes go in `providers`.',
    example: { lang: 'angular-ts', code: 'const notify = vi.fn().mockReturnValue(true)' },
    related: ['vitest', 'testbed', 'jasmine'],
    lessons: [
      '/testing-basics/vitest-basics',
      '/testing-basics/jasmine-karma',
      '/testing-advanced/mocking',
    ],
  },
  {
    slug: 'testbed',
    term: 'TestBed',
    short:
      "Angular's test environment: `configureTestingModule()` sets imports and providers (often fakes), `createComponent()` renders a component into a fixture.",
    body: "It resets between tests. `TestBed.inject()` reads a service from the test's injector.",
    example: {
      lang: 'angular-ts',
      code: 'TestBed.configureTestingModule({ imports: [RamenCounter], providers: [{ provide: RamenPrices, useValue: fake }] })',
    },
    related: ['component-fixture', 'test-double', 'provider'],
    lessons: [
      '/testing-basics/testbed-fixture',
      '/testing-advanced/component-test',
      '/testing-advanced/service-test',
    ],
  },
  {
    slug: 'throttling',
    term: 'Throttling',
    short:
      'Reacting to the first event at once, then ignoring the rest for a set time. In RxJS: `throttleTime(ms)`.',
    body: 'Good for button spam and scroll or resize events. Compare [[debouncing|debouncing]], which waits for a pause instead.',
    related: ['debouncing', 'operator'],
    lessons: ['/rxjs-basic-operators/debounce-throttle'],
  },
  {
    slug: 'tick',
    term: 'tick (ApplicationRef.tick())',
    short:
      'One change detection run of the whole app: Angular walks the component tree from the root and refreshes the views that need it. The scheduler calls it for you.',
    body: 'Zoneless apps schedule a tick when a signal a template reads changes, a template event fires, or `markForCheck()` is called. Zone.js apps tick after every event, timer and promise in the Angular zone.',
    related: ['change-detection', 'zoneless', 'zone-js'],
    lessons: ['/change-detection/how-it-works'],
  },
  {
    slug: 'to-observable',
    term: 'toObservable',
    short:
      'Turns a signal into an Observable, so RxJS operators like debounceTime and switchMap can work on it.',
    body: 'Built on an effect, so it emits asynchronously, and several `set()` calls in a row become one emission with the last value. Often paired with `toSignal()` to turn the result back into a signal.',
    example: {
      lang: 'angular-ts',
      code: 'results = toSignal(\n  toObservable(this.query).pipe(debounceTime(300), switchMap((q) => this.api.search(q))),\n);',
    },
    related: ['to-signal', 'signal', 'switch-map'],
    lessons: ['/signals-rxjs-interop/to-observable', '/signals-rxjs-interop/when-to-use'],
  },
  {
    slug: 'to-signal',
    term: 'toSignal',
    short:
      'Turns an Observable into a signal that holds its latest value. It subscribes right away and unsubscribes when its component or service is destroyed.',
    body: 'Until the first value the signal is `undefined`, or the `initialValue` you pass; `requireSync: true` is for streams that always have a value, like a BehaviorSubject. An error in the stream is thrown when the signal is read.',
    example: {
      lang: 'angular-ts',
      code: 'users = toSignal(this.api.list(), { initialValue: [] });',
    },
    related: ['to-observable', 'signal', 'observable'],
    lessons: [
      '/signals-rxjs-interop/to-signal',
      '/signals-rxjs-interop/when-to-use',
      '/state-management/behavior-subject-store',
      '/error-handling/error-layers',
    ],
  },
  {
    slug: 'top-layer',
    term: 'Top layer',
    short:
      'A browser layer above the whole page where popovers and modal `<dialog>`s show. Nothing in the page, whatever its `z-index`, can cover them.',
    body: 'CDK overlays use it through `popover="manual"` (`usePopover: true`, the v22 default). Within the top layer, the element shown last is on top.',
    related: ['overlay'],
    lessons: ['/material-cdk-a11y/cdk-overlay'],
  },
  {
    slug: 'touched',
    term: 'Touched / untouched',
    short:
      "A form control becomes `touched` when focus leaves it (blur), even if nothing was typed. Focusing alone doesn't count.",
    body: 'The usual moment to show its errors: "touched or the form was submitted". Angular adds the `ng-touched` or `ng-untouched` class.',
    related: ['dirty', 'form-control'],
    lessons: ['/template-driven-forms/control-states', '/template-driven-forms/error-messages'],
  },
  {
    slug: 'track',
    term: 'track',
    short:
      'The required part of `@for` that gives each item a unique key, so Angular can match items with their DOM rows when the list changes.',
    body: 'Track by a unique id from the data. `track $index` keeps rows in place and only suits lists that never reorder.',
    example: {
      lang: 'angular-html',
      code: '@for (user of users(); track user.id) {\n  <li>{{ user.name }}</li>\n}',
    },
    related: ['control-flow', 'dom'],
    lessons: [
      '/control-flow/for-track',
      '/performance/track',
      '/animations/list-animations',
      '/scenarios/crud-app',
    ],
  },
  {
    slug: 'transfer-state',
    term: 'TransferState',
    short:
      'A key-value store that the server writes into the page as `<script id="ng-state">`, so the browser can read values instead of computing or fetching them again.',
    body: 'The HTTP transfer cache stores `HttpClient` responses in it. For your own values use `makeStateKey()` with `set()` on the server and `get()` in the browser.',
    example: {
      lang: 'angular-ts',
      code: "const KEY = makeStateKey<number>('lucky');\nstate.set(KEY, 42); // server\nstate.get(KEY, 0); // browser",
    },
    related: ['ssr', 'hydration', 'http-client'],
    lessons: ['/ssr-hydration/transfer-cache', '/ssr-hydration/how-this-app-renders'],
  },
  {
    slug: 'transpile',
    term: 'Transpile',
    short:
      'Compiling source code into another language at a similar level, like TypeScript into JavaScript.',
    related: ['typescript', 'aot-compilation'],
    lessons: ['/typescript/why-typescript'],
  },
  {
    slug: 'tree-shaking',
    term: 'Tree shaking',
    short:
      'Removing code that is never used from the bundle at build time, so users download less.',
    body: 'Standalone components and `provideXxx()` functions tree-shake better than NgModules, because pieces nobody references never reach the bundle.',
    related: ['bundle', 'lazy-loading'],
    lessons: [
      '/bootstrapping/standalone-vs-ngmodule',
      '/performance/bundle-analysis',
      '/build-compilation/build-pipeline',
      '/material-cdk-a11y/cdk-overlay',
      '/architecture/aliases-barrels',
    ],
  },
  {
    slug: 'trusted-types',
    term: 'Trusted Types',
    short:
      "A browser feature that, under `require-trusted-types-for 'script'`, refuses plain strings in DOM sinks like `innerHTML` and accepts only values from a named policy.",
    body: "Angular's sanitizer creates its values through a policy named `angular`, so an Angular app keeps working while direct `innerHTML` writes fail.",
    related: ['csp', 'xss', 'sanitization'],
    lessons: ['/security/csp-trusted-types'],
  },
  {
    slug: 'two-way-binding',
    term: 'Two-way binding',
    short:
      'Keeping a value in sync in both directions with `[( )]`, the "banana in a box". `[(ngModel)]` is the classic example.',
    example: { lang: 'angular-html', code: '<input [(ngModel)]="name" />' },
    related: ['property-binding', 'event-binding', 'data-binding'],
    lessons: ['/data-binding/two-way'],
  },
  {
    slug: 'type-inference',
    term: 'Type inference',
    short: "TypeScript working out a type by itself from the value, so we don't have to write it.",
    example: { lang: 'angular-ts', code: "let title = 'Angular'; // inferred as string" },
    related: ['typescript'],
    lessons: ['/typescript/basic-types'],
  },
  {
    slug: 'type-narrowing',
    term: 'Type narrowing',
    short:
      "TypeScript refining a broad type to a specific one inside a check, like `typeof value === 'string'`.",
    related: ['union-type', 'typescript'],
    lessons: ['/typescript/narrowing'],
  },
  {
    slug: 'typed-form',
    term: 'Typed forms',
    short:
      'Since Angular 14, reactive form controls know their value type, inferred from the start value, so the compiler catches wrong values and control-name typos.',
    body: '`form.value` is `Partial<…>` because disabled controls are left out; `getRawValue()` has the full type. A plain control is `T | null` because `reset()` sets `null`, unless it is `nonNullable`.',
    related: ['form-control', 'form-record'],
    lessons: ['/reactive-forms/typed-forms'],
  },
  {
    slug: 'typescript',
    term: 'TypeScript',
    short:
      'JavaScript with static types, made by Microsoft. It compiles to plain JavaScript, and Angular itself is written in it.',
    related: ['transpile', 'strict-mode', 'decorator', 'generics'],
    lessons: ['/typescript/why-typescript'],
  },
  {
    slug: 'union-type',
    term: 'Union type',
    short:
      "A type that can be one of several types, written with `|`, like `string | number` or `'sm' | 'md' | 'lg'`.",
    related: ['type-narrowing', 'typescript'],
    lessons: ['/typescript/union-intersection'],
  },
  {
    slug: 'unit-test',
    term: 'Unit test',
    short:
      'A small piece of code that calls one unit of your app (a function, class or component) with known input and checks the result. Fast enough to run on every save.',
    body: 'Its main job is catching regressions: a change that breaks something that used to work. Angular runs unit tests with `ng test`.',
    related: ['vitest', 'testbed', 'aaa-pattern'],
    lessons: ['/testing-basics/why-test', '/testing-advanced/component-test'],
  },
  {
    slug: 'untracked',
    term: 'untracked',
    short:
      'Reads signals without making them a dependency, so a computed or effect does not re-run when they change.',
    body: 'Every signal read during a computed or effect run is tracked, including reads inside functions it calls. Read the signals you react to first, then do the rest inside `untracked(() => ...)`.',
    example: {
      lang: 'angular-ts',
      code: 'effect(() => {\n  const count = this.count();\n  untracked(() => this.log(count, this.user()));\n});',
    },
    related: ['signal', 'effect', 'computed'],
    lessons: ['/advanced-signals/untracked'],
  },
  {
    slug: 'validator',
    term: 'Validator',
    short:
      "A function that checks a control's value and returns `null` (valid) or an errors object like `{ minlength: { requiredLength: 3, actualLength: 2 } }`.",
    body: 'Template-driven forms add the built-in ones with HTML attributes (`required`, `minlength`, `pattern`, `email`, `min`, `max`); a directive in `NG_VALIDATORS` adds your own.',
    related: ['async-validator', 'cross-field-validation', 'form-control'],
    lessons: ['/template-driven-forms/html-validation', '/template-driven-forms/custom-validators'],
  },
  {
    slug: 'value-changes',
    term: 'valueChanges',
    short:
      'An Observable on every control, group and array that emits the new value on each change (not the current one). `statusChanges` and `events` report the rest.',
    example: {
      lang: 'angular-ts',
      code: 'this.search.valueChanges.pipe(debounceTime(300), switchMap((q) => this.api.find(q)));',
    },
    related: ['observable', 'form-control'],
    lessons: ['/reactive-forms/value-changes'],
  },
  {
    slug: 'view-child',
    term: 'viewChild()',
    short:
      'A query that gives a component a child from its own template, as a signal. `viewChildren()` gives all of them.',
    body: 'The older `@ViewChild()` and `@ViewChildren()` decorators do the same, but are filled only around `ngAfterViewInit`.',
    related: ['template-reference-variable', 'element-ref', 'signal'],
    lessons: ['/component-communication/view-child'],
  },
  {
    slug: 'view-container-ref',
    term: 'ViewContainerRef',
    short:
      'A place in the DOM where views can be added and removed from code, with `createEmbeddedView()` and `clear()`.',
    related: ['template-ref', 'structural-directive'],
    lessons: ['/directives/custom-structural'],
  },
  {
    slug: 'view-encapsulation',
    term: 'View encapsulation',
    short:
      "How Angular keeps a component's styles inside that component: `Emulated` (the default), `None` or `ShadowDom`.",
    related: ['shadow-dom', 'component', 'host-element'],
    lessons: ['/components/view-encapsulation'],
  },
  {
    slug: 'view-transitions',
    term: 'View Transitions API',
    short:
      'A browser API: `document.startViewTransition(update)` takes a picture of the page, runs `update`, then animates from the old picture to the new page.',
    body: '`withViewTransitions()` makes the Angular router use it for every navigation. Elements with the same `view-transition-name` on both pages morph into each other. Browsers without it just navigate.',
    example: {
      lang: 'angular-ts',
      code: 'provideRouter(routes, withViewTransitions({ skipInitialTransition: true }))',
    },
    related: ['animate-enter'],
    lessons: ['/animations/view-transitions'],
  },
  {
    slug: 'virtual-scroll',
    term: 'Virtual scrolling',
    short:
      'Rendering only the rows you can see, plus a small buffer, instead of the whole list. The Angular CDK has it: `<cdk-virtual-scroll-viewport>` with `*cdkVirtualFor`.',
    body: 'Rows must have a fixed height that matches `itemSize`, because the CDK computes positions instead of measuring. 10,000 items cost about as much as 20.',
    related: ['track', 'dom', 'cdk'],
    lessons: ['/performance/virtual-scroll', '/performance/track'],
  },
  {
    slug: 'vite',
    term: 'Vite',
    short:
      'A fast development server. `ng serve` uses it to serve the files esbuild built, pre-bundle npm packages and push updates to the browser.',
    body: 'Angular uses Vite only during development; `ng build` does not use it. You can see it in the browser: a `/@vite/client` script and packages loaded from `.angular/cache/…/vite/deps/`.',
    related: ['application-builder', 'esbuild', 'hmr'],
    lessons: ['/build-compilation/esbuild-vite'],
  },
  {
    slug: 'vitest',
    term: 'Vitest',
    short:
      'The test runner of new Angular projects since v21 (`ng test` with the `@angular/build:unit-test` builder). Tests use `describe`, `it`, `expect` and `vi`.',
    body: 'It runs in jsdom by default, or in a real browser with the `browsers` option. Angular turns on `globals`, so test files need no imports.',
    example: { lang: 'bash', code: 'ng test --watch=false' },
    related: ['unit-test', 'matcher', 'test-double', 'jasmine'],
    lessons: ['/testing-basics/vitest-basics'],
  },
  {
    slug: 'web-worker',
    term: 'Web worker',
    short:
      "JavaScript that runs on a separate thread, with no DOM. The page and the worker talk only with `postMessage()`, so heavy work doesn't freeze the page.",
    example: {
      lang: 'angular-ts',
      code: "const worker = new Worker(new URL('./report.worker', import.meta.url), { type: 'module' });\nworker.onmessage = ({ data }) => this.report.set(data);\nworker.postMessage(rows);",
    },
    related: ['main-thread', 'structured-clone'],
    lessons: ['/performance/web-worker'],
  },
  {
    slug: 'websocket',
    term: 'WebSocket',
    short:
      'A connection that stays open so the browser and the server can both send messages at any time; the server pushes updates without [[polling]].',
    body: 'RxJS `webSocket()` gives a Subject: subscribe for messages, `next()` to send. `multiplex()` runs many streams over one socket, and `retry({ delay })` reconnects after a drop. There is no `WebSocket` during SSR, so start it in the browser only.',
    example: {
      lang: 'angular-ts',
      code: "const socket = webSocket<Message>('wss://example.com/live');\nsocket.multiplex(\n  () => ({ type: 'subscribe', dish }),\n  () => ({ type: 'unsubscribe', dish }),\n  (message) => message.dish === dish,\n);",
    },
    related: ['polling', 'subject', 'observable', 'retry'],
    lessons: ['/resources/streaming', '/scenarios/websocket-live'],
  },
  {
    slug: 'wildcard-route',
    term: "Wildcard route ('**')",
    short:
      "A route with `path: '**'` that matches every URL. Put it last, to show a 404 page for URLs no other route matched.",
    body: 'It keeps the wrong URL in the address bar. Placed first, it would hide every route after it.',
    related: ['route'],
    lessons: ['/routing-basics/redirects-404'],
  },
  {
    slug: 'xsrf',
    term: 'XSRF / CSRF',
    short:
      "Cross-site request forgery: another site makes the user's browser send a request to your server, cookies included.",
    body: 'The defense is a double-submit token: the server sets an `XSRF-TOKEN` cookie, HttpClient copies it into the `X-XSRF-TOKEN` header on same-origin requests that change data, and the server compares them.',
    example: {
      lang: 'angular-ts',
      code: "provideHttpClient(withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }));",
    },
    related: ['http-client', 'httponly-cookie'],
    lessons: ['/security/xsrf'],
  },
  {
    slug: 'xss',
    term: 'XSS (cross-site scripting)',
    short:
      'An attack where someone gets their own script to run in your page, usually hidden in text the app shows: a comment, a name, a link.',
    body: 'Angular blocks it by default: interpolation renders text, and `[innerHTML]`, `[href]` and `[src]` are sanitized. The risk is code that skips Angular, like `element.innerHTML = …` or `bypassSecurityTrust…` on user input.',
    related: ['sanitization', 'dom-sanitizer', 'csp'],
    lessons: ['/security/xss-sanitization'],
  },
  {
    slug: 'zone-js',
    term: 'Zone.js',
    short:
      'A library that patched browser async APIs (timers, events, HTTP) so Angular knew when to run change detection. New apps no longer use it.',
    body: 'Since v21, new apps are zoneless by default. Older apps can keep Zone.js with `provideZoneChangeDetection()`.',
    related: ['zoneless', 'change-detection'],
    lessons: [
      '/signals-basics/signal-vs-property',
      '/change-detection/zone-vs-zoneless',
      '/change-detection/run-outside-angular',
      '/whats-new/zoneless-migration',
    ],
  },
  {
    slug: 'zoneless',
    term: 'Zoneless',
    short:
      'Running Angular without Zone.js. Angular updates the screen when signals change, events fire or `markForCheck()` is called. The default for new apps since v21.',
    related: ['zone-js', 'signal', 'change-detection', 'onpush'],
    lessons: [
      '/signals-basics/signal-vs-property',
      '/signals-basics/what-is-a-signal',
      '/change-detection/zone-vs-zoneless',
      '/change-detection/how-it-works',
      '/performance/profiling',
      '/testing-basics/zoneless-tests',
      '/whats-new/zoneless-migration',
      '/whats-new/version-timeline',
    ],
  },
];

/** Glossary URL for a term slug. */
export function glossaryUrl(slug: string): string {
  return `/glossary/${slug}`;
}

export function findTerm(slug: string): GlossaryTerm | undefined {
  return GLOSSARY.find((entry) => entry.slug === slug);
}
