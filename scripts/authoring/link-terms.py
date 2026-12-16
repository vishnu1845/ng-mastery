"""Adds [[glossary]] links to lesson notes. Dry run by default; pass --apply to write.

Usage (from the repo root):  python3 scripts/authoring/link-terms.py '36-*' [--apply]
When you add a glossary term, add its slug, the lesson that defines it, and its patterns to the
top of TERMS (longer phrases first), so the term is not linked inside its own lesson.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2] / 'src/app/topics'
APPLY = '--apply' in sys.argv

# slug -> (defining topic folder or None, [regex patterns]); longer phrases first overall
TERMS = [
    ('multipart-form-data', '52-scenarios/file-upload', [r'\bmultipart/form-data\b']),
    ('open-redirect', '52-scenarios/login-flow', [r'\*\*open redirect\*\*', r'\bopen redirects?\b']),
    ('infinite-scroll', '52-scenarios/pagination-infinite', [r'\*\*infinite scroll\*\*', r'\binfinite scroll(?:ing)?\b']),
    ('pagination', '52-scenarios/pagination-infinite', [r'\*\*pagination\*\*', r'\bpagination\b']),
    ('can-deactivate', '31-guards-resolvers/can-deactivate', [r'`canDeactivate`', r'`CanDeactivateFn`']),
    ('beforeunload', '52-scenarios/unsaved-changes', [r'`beforeunload`']),
    ('dynamic-form', '52-scenarios/dynamic-form', [r'\*\*dynamic form\*\*', r'\bdynamic forms?\b']),
    ('exhaust-map', '21-rxjs-flattening/exhaust-map', [r'`exhaustMap`']),
    ('http-context', '23-http-client/http-context', [r'`HttpContext`', r'`HttpContextToken`']),
    ('websocket', '52-scenarios/websocket-live', [r'\*\*WebSocket\*\*', r'\bWebSockets?\b']),
    ('rest-api', '52-scenarios/crud-app', [r'\*\*REST API\*\*', r'\bREST APIs?\b']),
    ('rbac', '52-scenarios/role-based-ui', [r'\bRBAC\b']),
    ('crud', '52-scenarios/crud-app', [r'\bCRUD\b']),
    ('ng-update', '51-whats-new/upgrade-old-app', [r'\*\*ng update\*\*', r'\`ng update\`']),
    ('migration-schematic', '51-whats-new/migrations', [r'\*\*migration schematics?\*\*', r'\bmigration schematics?\b']),
    ('deprecation', '51-whats-new/version-timeline', [r'\*\*deprecation\*\*', r'\bdeprecation\b']),
    ('developer-preview', '51-whats-new/version-timeline', [r'\*\*developer preview\*\*', r'\bdeveloper preview\b']),
    ('mcp', '51-whats-new/ai-tooling', [r'\*\*MCP\*\*', r'\bMCP server\b']),
    ('presentational-component', '50-architecture/smart-vs-dumb', [r'\*\*presentational component\*\*', r'\bpresentational components?\b']),
    ('smart-component', '50-architecture/smart-vs-dumb', [r'\*\*smart component\*\*', r'\bsmart components?\b']),
    ('style-guide', '50-architecture/style-guide', [r'\*\*Angular style guide\*\*', r'\bAngular style guide\b']),
    ('schematic', '50-architecture/style-guide', [r'\*\*schematics\*\*', r'\bschematics\b']),
    ('feature-module', '50-architecture/ngmodule-structure', [r'\*\*feature module\*\*', r'\bfeature modules?\b']),
    ('for-root', '50-architecture/ngmodule-structure', [r'\`forRoot\(\)\`']),
    ('path-alias', '50-architecture/aliases-barrels', [r'\*\*path alias\*\*', r'\bpath alias(?:es)?\b']),
    ('barrel-file', '50-architecture/aliases-barrels', [r'\*\*barrel file\*\*', r'\bbarrel files?\b']),
    ('circular-import', '50-architecture/aliases-barrels', [r'\*\*circular imports\*\*', r'\bcircular imports?\b']),
    ('public-api', '50-architecture/libraries-monorepo', [r'\*\*public API\*\*', r'\bpublic API\b']),
    ('peer-dependency', '50-architecture/libraries-monorepo', [r'\bpeer dependency\b', r'\`peerDependency\`']),
    ('monorepo', '50-architecture/libraries-monorepo', [r'\*\*monorepo\*\*', r'\bmonorepos?\b']),
    ('module-federation', '50-architecture/micro-frontends', [r'\*\*Module Federation\*\*', r'\bModule Federation\b']),
    ('micro-frontend', '50-architecture/micro-frontends', [r'\*\*Micro-frontends\*\*', r'\bmicro-frontends?\b']),
    ('eslint', '50-architecture/code-quality', [r'\*\*ESLint\*\*', r'\bESLint\b']),
    ('prettier', '50-architecture/code-quality', [r'\*\*Prettier\*\*', r'\bPrettier\b']),
    ('angular-material', '49-material-cdk-a11y/material-setup', [r'\*\*Angular Material\*\*', r'\bAngular Material\b']),
    ('design-token', '49-material-cdk-a11y/material-setup', [r'\*\*design tokens\*\*', r'\bdesign tokens?\b']),
    ('cdk', '49-material-cdk-a11y/cdk-overlay', [r'\*\*Component Dev Kit \(CDK\)\*\*', r'\bComponent Dev Kit\b']),
    ('top-layer', '49-material-cdk-a11y/cdk-overlay', [r'\*\*top layer\*\*', r'\btop layer\b']),
    ('overlay', '49-material-cdk-a11y/cdk-overlay', [r'\*\*overlay\*\*']),
    ('drag-and-drop', '49-material-cdk-a11y/cdk-drag-drop', [r'\*\*drag and drop\*\*', r'\bdrag and drop\b']),
    ('angular-aria', '49-material-cdk-a11y/angular-aria', [r'\*\*Angular Aria\*\*', r'\bAngular Aria\b']),
    ('headless-component', '49-material-cdk-a11y/angular-aria', [r'\*\*headless\*\*', r'\bheadless\b']),
    ('roving-tabindex', '49-material-cdk-a11y/angular-aria', [r'\*\*roving tabindex\*\*', r'\broving tabindex\b']),
    ('semantic-html', '49-material-cdk-a11y/accessibility', [r'\*\*semantic HTML\*\*', r'\bsemantic HTML\b']),
    ('screen-reader', '49-material-cdk-a11y/accessibility', [r'\*\*screen reader\*\*', r'\bscreen readers?\b']),
    ('live-region', '49-material-cdk-a11y/accessibility', [r'\*\*live region\*\*', r'\blive regions?\b']),
    ('focus-trap', '49-material-cdk-a11y/accessibility', [r'\*\*focus trap\*\*', r'\bfocus trap\b']),
    ('accessibility', '49-material-cdk-a11y/accessibility', [r'\*\*Accessibility \(a11y\)\*\*', r'\baccessibility\b']),
    ('i18n', '48-i18n/localize', [r'\*\*Internationalization \(i18n\)\*\*']),
    ('localize', '48-i18n/localize', [r'\*\*`\$localize`\*\*', r'`\$localize`']),
    ('icu-expression', '48-i18n/localize', [r'\*\*ICU expressions\*\*', r'ICU expressions?']),
    ('register-locale-data', '48-i18n/locale-pipes', [r'\*\*`registerLocaleData\(\)`\*\*', r'`registerLocaleData\(\)`']),
    ('locale-id', '48-i18n/locale-pipes', [r'\*\*`LOCALE_ID`\*\*', r'`LOCALE_ID`']),
    ('directionality', '48-i18n/rtl', [r'\*\*`Directionality`\*\*', r'`Directionality`']),
    ('rtl', '48-i18n/rtl', [r'\*\*right to left \(RTL\)\*\*', r'\bRTL\b']),
    ('animate-enter', '47-animations/animate-enter-leave', [r'\*\*`animate\.enter`\*\*', r'`animate\.enter`']),
    ('animate-leave', '47-animations/animate-enter-leave', [r'\*\*`animate\.leave`\*\*', r'`animate\.leave`']),
    ('view-transitions', '47-animations/view-transitions', [r'\*\*View Transitions API\*\*', r'View Transitions API']),
    ('angular-animations-package', '47-animations/legacy-animations', [r'\*\*`@angular/animations`\*\*', r'`@angular/animations`']),
    ('reduced-motion', '', [r'`prefers-reduced-motion`']),
    ('error-handler', '46-error-handling/global-error-handler', [r'\*\*`ErrorHandler`\*\*', r'`ErrorHandler`']),
    ('global-error-listeners', '46-error-handling/global-error-handler', [r'\*\*`provideBrowserGlobalErrorListeners\(\)`\*\*', r'`provideBrowserGlobalErrorListeners\(\)`']),
    ('boundary-block', '46-error-handling/error-ui', [r'\*\*`@boundary`\*\*', r'`@boundary`']),
    ('http-error-response', '46-error-handling/error-layers', [r'`HttpErrorResponse`']),
    ('error-reporting', '46-error-handling/error-reporting', [r'\*\*reports\*\* them']),
    ('xss', '45-security/xss-sanitization', [r'\*\*Cross-site scripting \(XSS\)\*\*', r'\bXSS\b']),
    ('dom-sanitizer', '45-security/dom-sanitizer', [r'\*\*`DomSanitizer`\*\*', r'`DomSanitizer`']),
    ('xsrf', '45-security/xsrf', [r'\*\*Cross-site request forgery \(CSRF or XSRF\)\*\*', r'\bXSRF\b']),
    ('httponly-cookie', '45-security/jwt-storage', [r'\*\*httpOnly cookie\*\*', r'\bhttpOnly cookies?\b']),
    ('csp', '45-security/csp-trusted-types', [r'\*\*Content Security Policy \(CSP\)\*\*', r'\bContent Security Policy\b']),
    ('trusted-types', '45-security/csp-trusted-types', [r'\*\*Trusted Types\*\*', r'\bTrusted Types\b']),
    ('http-testing-controller', '44-testing-advanced/http-testing', [r'\*\*HttpTestingController\*\*', r'\bHttpTestingController\b']),
    ('router-testing-harness', '44-testing-advanced/guard-router-test', [r'\*\*`RouterTestingHarness`\*\*', r'`RouterTestingHarness`']),
    ('component-harness', '44-testing-advanced/harnesses', [r'\*\*component harness\*\*', r'\b[Cc]omponent harness(es)?\b']),
    ('fake-timers', '44-testing-advanced/fake-timers', [r'\*\*Fake timers\*\*', r'\b[Ff]ake timers\b']),
    ('end-to-end-test', '44-testing-advanced/e2e-playwright', [r'\*\*end-to-end \(e2e\) test\*\*', r'\bend-to-end tests?\b', r'\be2e tests?\b']),
    ('playwright', '44-testing-advanced/e2e-playwright', [r'\*\*Playwright\*\*', r'\bPlaywright\b']),
    ('unit-test', '43-testing-basics/why-test', [r'\b[Uu]nit tests?\b']),
    ('vitest', '43-testing-basics/vitest-basics', [r'\*\*Vitest\*\*', r'\bVitest\b']),
    ('matcher', '43-testing-basics/vitest-basics', [r'\*\*matcher\*\*', r'\bmatchers?\b']),
    ('test-double', '43-testing-basics/vitest-basics', [r'\btest doubles?\b']),
    ('testbed', '43-testing-basics/testbed-fixture', [r'\*\*TestBed\*\*', r'\bTestBed\b']),
    ('component-fixture', '43-testing-basics/testbed-fixture', [r'\*\*ComponentFixture\*\*', r'\bComponentFixture\b']),
    ('aaa-pattern', '43-testing-basics/aaa-pattern', [r'\*\*Arrange, Act, Assert\*\*', r'\bArrange, Act, Assert\b']),
    ('code-coverage', '43-testing-basics/coverage', [r'\*\*Code coverage\*\*', r'\b[Cc]ode coverage\b']),
    ('jasmine', '43-testing-basics/jasmine-karma', [r'\*\*Jasmine\*\*', r'\bJasmine\b']),
    ('karma', '43-testing-basics/jasmine-karma', [r'\*\*Karma\*\*', r'\bKarma\b']),
    ('build-configuration', '42-deployment/build-configs', [r'\b[Bb]uild configurations?\b']),
    ('file-replacements', '42-deployment/build-configs', [r'\*\*`fileReplacements`\*\*', r'`fileReplacements`']),
    ('runtime-config', '42-deployment/runtime-config', [r'\b[Rr]untime config\b']),
    ('app-initializer', '42-deployment/runtime-config', [r'`provideAppInitializer\(\)`']),
    ('spa-fallback', '42-deployment/hosting-spa-fallback', [r'\bSPA fallback\b']),
    ('service-worker', '42-deployment/pwa-service-worker', [r'\b[Ss]ervice workers?\b']),
    ('base-href', '42-deployment/base-href', [r'\b[Bb]ase href\b']),
    ('ci-cd', '42-deployment/ci-cd', [r'\bCI/CD\b']),
    ('application-builder', '41-build-compilation/esbuild-vite', [r'\b[Aa]pplication builder\b']),
    ('output-hashing', '41-build-compilation/output-hashing', [r'\b[Oo]utput hashing\b']),
    ('jit-compilation', '41-build-compilation/aot-vs-jit', [r'\bJIT\b']),
    ('source-map', '41-build-compilation/source-maps-hmr', [r'\b[Ss]ource maps?\b']),
    ('minification', '41-build-compilation/build-pipeline', [r'\b[Mm]inifi(?:cation|ed)\b']),
    ('esbuild', '41-build-compilation/esbuild-vite', [r'\besbuild\b']),
    ('vite', '41-build-compilation/esbuild-vite', [r'\bVite\b']),
    ('ivy', '41-build-compilation/aot-vs-jit', [r'\bIvy\b']),
    ('incremental-hydration', '40-ssr-hydration/incremental-hydration', [r'\b[Ii]ncremental hydration\b']),
    ('hybrid-rendering', '40-ssr-hydration/hybrid-routes', [r'\b[Hh]ybrid rendering\b']),
    ('event-replay', '40-ssr-hydration/hydration-event-replay', [r'\b[Ee]vent replay\b']),
    ('transfer-state', '40-ssr-hydration/transfer-cache', [r'`TransferState`', r'\bTransferState\b']),
    ('pending-tasks', '40-ssr-hydration/pending-tasks', [r'\*\*pending tasks\*\*', r'\bpending tasks\b']),
    ('skip-hydration', '40-ssr-hydration/skip-hydration', [r'`ngSkipHydration`']),
    ('app-stability', '40-ssr-hydration/pending-tasks', [r'\bthe app is stable\b', r'\bapp is \*\*stable\*\*']),
    ('seo', '40-ssr-hydration/seo-meta', [r'\bSEO\b']),
    ('csr', '40-ssr-hydration/rendering-modes', [r'\bCSR\b']),
    ('core-web-vitals', '39-performance/web-vitals', [r'\bCore Web Vitals\b']),
    ('ng-optimized-image', '39-performance/optimized-image', [r'`NgOptimizedImage`', r'\bNgOptimizedImage\b']),
    ('virtual-scroll', '39-performance/virtual-scroll', [r'\b[Vv]irtual scrolling\b']),
    ('structured-clone', '39-performance/web-worker', [r'\bstructured clone\b']),
    ('web-worker', '39-performance/web-worker', [r'\b[Ww]eb workers?\b']),
    ('main-thread', '39-performance/web-worker', [r'\bmain thread\b']),
    ('impure-pipe', '39-performance/template-calls', [r'\b[Ii]mpure pipes?\b']),
    ('http-cache', '39-performance/network-caching', [r'\bHTTP cache\b']),
    ('bundle-budget', '39-performance/bundle-analysis', [r'\b[Bb]udgets\b']),
    ('lcp', '39-performance/web-vitals', [r'\bLCP\b']),
    ('cls', '39-performance/web-vitals', [r'\bCLS\b']),
    ('inp', '39-performance/web-vitals', [r'\bINP\b']),
    ('state-management', '38-state-management/state-types', [r'\bstate management\b']),
    ('server-state', '38-state-management/state-types', [r'\b[Ss]erver state\b']),
    ('entity-adapter', '38-state-management/ngrx-entity', [r'\bentity adapters?\b']),
    ('ngrx-selector', '38-state-management/ngrx-selectors', [r'`createSelector`', r'\bselectors?\b']),
    ('ngrx-effect', '38-state-management/ngrx-effects', [r'`createEffect`', r'\bNgRx effects?\b', r'\b[Ee]ffects\b']),
    ('patch-state', '38-state-management/ngrx-signal-store', [r'`patchState`', r'\bpatchState\b']),
    ('rx-method', '38-state-management/ngrx-signal-store', [r'`rxMethod`', r'\brxMethod\b']),
    ('signal-store', '38-state-management/ngrx-signal-store', [r'\bSignalStore\b']),
    ('reducer', '38-state-management/ngrx-actions-reducers', [r'\breducers?\b']),
    ('action', '38-state-management/ngrx-actions-reducers', [r'\bactions?\b']),
    ('facade', '38-state-management/facade', [r'\bfacades?\b']),
    ('ngrx', '38-state-management/ngrx-actions-reducers', [r'\bNgRx\b']),
    ('request-idle-callback', '37-deferrable-views/triggers', [r'`requestIdleCallback\(\)`', r'\brequestIdleCallback\b']),
    ('intersection-observer', '37-deferrable-views/triggers', [r'`IntersectionObserver`', r'\bIntersectionObserver\b']),
    ('defer-trigger', '37-deferrable-views/triggers', [r'\btriggers?\b']),
    ('prefetch', '37-deferrable-views/prefetch', [r'\b[Pp]refetch(?:ing|ed|es)?\b']),
    ('hmr', '37-deferrable-views/what-gets-deferred', [r'\bHMR\b', r'\bhot module replacement\b']),
    ('defer-block', '37-deferrable-views/defer-blocks', [r'`@defer`', r'\bdefer blocks?\b']),
    ('change-detector-ref', '36-change-detection/change-detector-ref', [r'`ChangeDetectorRef`', r'\bChangeDetectorRef\b']),
    ('ng-zone', '36-change-detection/run-outside-angular', [r'`NgZone`']),
    ('eager-change-detection', '36-change-detection/onpush-vs-eager', [r'`ChangeDetectionStrategy\.Eager`']),
    ('tick', '36-change-detection/how-it-works', [r'\bticks?\b']),
    ('signal-forms', '35-signal-forms/basic-form', [r'\bSignal Forms\b']),
    ('field-tree', '35-signal-forms/basic-form', [r'\bfield tree\b']),
    ('form-field', '35-signal-forms/basic-form', [r'`\[formField\]`']),
    ('form-schema', '35-signal-forms/validation', [r'\bschema function\b']),
    ('control-value-accessor', '34-custom-form-controls/cva-methods', [r'`ControlValueAccessor`', r'\bControlValueAccessor\b']),
    ('custom-form-control', '34-custom-form-controls/why-custom-controls', [r'\bcustom (?:form )?controls?\b']),
    ('form-value-control', '34-custom-form-controls/toggle-switch', [r'`FormValueControl<T>`', r'`FormValueControl`']),
    ('ng-control', '34-custom-form-controls/cva-validation', [r'`NgControl`']),
    ('reactive-form', '33-reactive-forms/controls-groups', [r'\b[Rr]eactive forms?\b']),
    ('form-group', '33-reactive-forms/controls-groups', [r'`FormGroup`', r'\bFormGroups?\b']),
    ('form-array', '33-reactive-forms/form-array', [r'`FormArray`', r'\bFormArrays?\b']),
    ('form-builder', '33-reactive-forms/form-builder', [r'`FormBuilder`', r'\bFormBuilder\b']),
    ('form-record', '33-reactive-forms/typed-forms', [r'`FormRecord`', r'\bFormRecord\b']),
    ('typed-form', '33-reactive-forms/typed-forms', [r'\btyped forms\b']),
    ('value-changes', '33-reactive-forms/value-changes', [r'`valueChanges`']),
    ('async-validator', '32-template-driven-forms/custom-validators', [r'\basync validators?\b']),
    ('cross-field-validation', '32-template-driven-forms/custom-validators', [r'\bcross-field (?:validation|validators?)\b']),
    ('validator', '32-template-driven-forms/html-validation', [r'\bvalidators?\b']),
    ('ng-model-group', '32-template-driven-forms/model-group', [r'`ngModelGroup`']),
    ('ng-form', '32-template-driven-forms/ng-model', [r'`NgForm`', r'\bNgForm\b']),
    ('ng-model', '32-template-driven-forms/ng-model', [r'`ngModel`']),
    ('form-control', '32-template-driven-forms/ng-model', [r'`FormControl`', r'\bFormControls?\b']),
    ('template-driven-form', '32-template-driven-forms/three-approaches', [r'\b[Tt]emplate-driven forms?\b']),
    ('touched', '32-template-driven-forms/control-states', [r'`touched`']),
    ('dirty', '32-template-driven-forms/control-states', [r'`dirty`']),
    ('redirect-command', '31-guards-resolvers/return-types', [r'`RedirectCommand`', r'\bRedirectCommand\b']),
    ('route-guard', '31-guards-resolvers/can-activate', [r'\broute guards?\b', r'\bguards?\b']),
    ('resolver', '31-guards-resolvers/resolvers', [r'\bresolvers?\b']),
    ('route-reuse-strategy', '30-lazy-loading/route-reuse', [r'`RouteReuseStrategy`', r'\bRouteReuseStrategy\b']),
    ('can-match', '30-lazy-loading/can-match', [r'`canMatch`', r'\bcanMatch\b']),
    ('preloading', '30-lazy-loading/preloading', [r'\bpreloading\b']),
    ('chunk', '30-lazy-loading/chunks', [r'\bchunks?\b']),
    ('component-input-binding', '29-route-params-data/input-binding', [r'`withComponentInputBinding\(\)`', r'\bwithComponentInputBinding\b']),
    ('activated-route', '29-route-params-data/snapshot-vs-observable', [r'`ActivatedRoute`', r'\bActivatedRoute\b']),
    ('query-param', '29-route-params-data/query-params', [r'\bquery params?\b']),
    ('route-param', '29-route-params-data/path-params', [r'\bpath params?\b', r'\broute params?\b']),
    ('router-outlet', '28-routing-basics/outlet-and-links', [r'`<router-outlet ?/?>`', r'\brouter-outlet\b']),
    ('router-link', '28-routing-basics/outlet-and-links', [r'`routerLink`', r'\brouterLink\b']),
    ('wildcard-route', '28-routing-basics/redirects-404', [r'\bwildcard route\b']),
    ('location-strategy', '28-routing-basics/location-strategies', [r'\blocation strateg(?:y|ies)\b']),
    ('deep-link', '28-routing-basics/location-strategies', [r'\bdeep links?\b']),
    ('route', None, [r'\broutes?\b']),
    ('http-resource', '27-resources/http-resource', [r'`httpResource\(\)`']),
    ('rx-resource', '27-resources/rx-resource', [r'`rxResource\(\)`']),
    ('abort-signal', '27-resources/cancellation', [r'`abortSignal`', r'`AbortSignal`']),
    ('optimistic-update', '27-resources/local-updates', [r'\boptimistic updates?\b']),
    ('resource', '27-resources/resource', [r'`resource\(\)`', r'\bresources?\b']),
    ('to-signal', '26-signals-rxjs-interop/to-signal', [r'`toSignal\(\)`']),
    ('to-observable', '26-signals-rxjs-interop/to-observable', [r'`toObservable\(\)`']),
    ('linked-signal', '25-advanced-signals/linked-signal', [r'`linkedSignal\(\)`', r'\blinkedSignal\b']),
    ('untracked', '25-advanced-signals/untracked', [r'`untracked\(\)`', r'`untracked`']),
    ('jwt', None, [r'\bJWTs?\b']),
    ('refresh-token', '24-http-interceptors/refresh-token', [r'\brefresh tokens?\b']),
    ('http-client', '23-http-client/provide-http-client', [r'`HttpClient`', r'\bHttpClient\b']),
    ('cors', '23-http-client/cors-proxy', [r'\bCORS\b']),
    ('interceptor', None, [r'\binterceptors?\b']),
    ('share-replay', '22-rxjs-errors-sharing/share-replay', [r'\bshareReplay\b']),
    ('catch-error', '22-rxjs-errors-sharing/catch-error', [r'\bcatchError\b']),
    ('higher-order-observable', '21-rxjs-flattening/why-flatten', [r'\bhigher-order Observables?\b']),
    ('switch-map', '21-rxjs-flattening/switch-map', [r'\bswitchMap\b']),
    ('fork-join', '20-rxjs-combination/fork-join', [r'\bforkJoin\b']),
    ('combine-latest', '20-rxjs-combination/combine-latest', [r'\bcombineLatest\b']),
    ('marble-diagram', None, [r'\bmarble diagrams?\b']),
    ('debouncing', '19-rxjs-basic-operators/debounce-throttle', [r'\bdebounc(?:e|ing)\b']),
    ('throttling', '19-rxjs-basic-operators/debounce-throttle', [r'\bthrottl(?:e|ing)\b']),
    ('replay-subject', '18-rxjs-subjects/replay-subject', [r'`ReplaySubject`', r'\bReplaySubject\b']),
    ('async-subject', '18-rxjs-subjects/async-subject', [r'`AsyncSubject`', r'\bAsyncSubject\b']),
    ('subject', '18-rxjs-subjects/subject', [r'\bSubjects?\b']),
    ('cold-observable', '17-rxjs-basics/cold-vs-hot', [r'\bcold (?:observables?|Observables?)\b']),
    ('hot-observable', '17-rxjs-basics/cold-vs-hot', [r'\bhot (?:observables?|Observables?)\b']),
    ('subscription', '17-rxjs-basics/subscribe-unsubscribe', [r'\bSubscriptions?\b']),
    ('observer', '17-rxjs-basics/observable-anatomy', [r'\bobservers?\b']),
    ('operator', '17-rxjs-basics/pipe', [r'\boperators?\b']),
    ('element-injector', None, [r'\belement injectors?\b']),
    ('environment-injector', None, [r'\benvironment injectors?\b']),
    ('injection-token', '16-advanced-di/injection-token', [r'`InjectionToken`']),
    ('injector', '15-services-di/component-providers', [r'\binjectors?\b']),
    ('singleton', '15-services-di/singleton', [r'\bsingletons?\b']),
    ('dynamic-component', '14-dynamic-components/create-component', [r'\bdynamic components?\b']),
    ('component-ref', '14-dynamic-components/create-component', [r'`ComponentRef`']),
    ('custom-element', '14-dynamic-components/angular-elements', [r'\bcustom elements?\b']),
    ('content-query', '13-content-projection/content-queries', [r'\bcontent quer(?:y|ies)\b']),
    ('ng-template-outlet', '13-content-projection/template-outlet', [r'`ngTemplateOutlet`']),
    ('query-list', '13-content-projection/view-queries', [r'`QueryList`']),
    ('lifecycle-hook', '12-lifecycle-hooks/visualizer', [r'\blifecycle hooks?\b']),
    ('destroy-ref', '12-lifecycle-hooks/destroy-ref', [r'`DestroyRef`']),
    ('memory-leak', '12-lifecycle-hooks/on-destroy', [r'\bmemory leaks?\b']),
    ('content-projection', '12-lifecycle-hooks/content-vs-view', [r'\bprojected content\b', r'\bcontent projection\b']),
    ('input', '11-component-communication/input-output', [r'`input\(\)`']),
    ('output', '11-component-communication/input-output', [r'`output\(\)`']),
    ('model', '11-component-communication/model-two-way', [r'`model\(\)`']),
    ('view-child', '11-component-communication/view-child', [r'`viewChild\(\)`']),
    ('event-emitter', None, [r'`EventEmitter`']),
    ('behavior-subject', '18-rxjs-subjects/behavior-subject', [r'`BehaviorSubject`', r'\bBehaviorSubject\b']),
    ('pure-pipe', '10-pipes/pure-vs-impure', [r'\bpure pipes?\b']),
    ('memoization', None, [r'\bmemoized\b']),
    ('pipe', '10-pipes', [r'\bpipes?\b']),
    ('attribute-directive', '09-directives/custom-attribute', [r'\battribute directives?\b']),
    ('host-directives', '09-directives/host-directives', [r'\b[Hh]ost directives?\b']),
    ('element-ref', '09-directives/renderer2', [r'`ElementRef`']),
    ('renderer2', '09-directives/renderer2', [r'`Renderer2`']),
    ('template-ref', '09-directives/custom-structural', [r'`TemplateRef`']),
    ('view-container-ref', '09-directives/custom-structural', [r'`ViewContainerRef`']),
    ('export-as', '09-directives/export-as', [r'`exportAs`']),
    ('sanitization', '09-directives/renderer2', [r'\bsanitiz(?:ed|es|ation)\b']),
    ('host-element', None, [r'\bhost element\b']),
    ('structural-directive', '09-directives/custom-structural', [r'\bstructural directives?\b']),
    ('control-flow', '08-control-flow', [r'\b[Cc]ontrol flow\b']),
    ('mutation-observer', None, [r'`MutationObserver`', r'\bMutationObserver\b']),
    ('async-pipe', '10-pipes/async-pipe', [r'`async` pipe', r'`\| async`']),
    ('ng-template', '08-control-flow', [r'`<ng-template>`']),
    ('ng-container', '08-control-flow', [r'`<ng-container>`']),
    ('track', '08-control-flow', [r'`track`']),
    ('template-reference-variable', '06-data-binding', [r'\btemplate reference variables?\b']),
    ('standalone-component', '04-bootstrapping', [r'\bstandalone components?\b']),
    ('shadow-dom', '05-components', [r'\bShadow DOM\b']),
    ('dom-property', '06-data-binding', [r'\bDOM propert(?:y|ies)\b']),
    ('html-attribute', '06-data-binding', [r'\bHTML attributes?\b']),
    ('view-encapsulation', '05-components', [r'\b[Vv]iew encapsulation\b']),
    ('change-detection', None, [r'\b[Cc]hange detection\b']),
    ('dependency-injection', None, [r'\b[Dd]ependency injection\b']),
    ('injection-context', '07-signals-basics', [r'\binjection context\b']),
    ('data-binding', '06-data-binding', [r'\b[Dd]ata binding\b']),
    ('property-binding', '06-data-binding', [r'\b[Pp]roperty binding\b']),
    ('attribute-binding', '06-data-binding', [r'\b[Aa]ttribute binding\b']),
    ('event-binding', '06-data-binding', [r'\b[Ee]vent binding\b']),
    ('two-way-binding', '06-data-binding', [r'\b[Tt]wo-way binding\b']),
    ('aot-compilation', None, [r'\bAOT\b']),
    ('angular-cli', '03-setup-cli', [r'\bAngular CLI\b']),
    ('angular-json', '03-setup-cli', [r'`angular\.json`']),
    ('aria', None, [r'\bARIA\b']),
    ('bootstrapping', '04-bootstrapping', [r'\bbootstrapping\b']),
    ('bundle', None, [r'\bbundles?\b']),
    ('component', '05-components', [r'\bcomponents?\b']),
    ('computed', '07-signals-basics', [r'`computed\(\)`']),
    ('decorator', '02-typescript', [r'\bdecorators?\b']),
    ('directive', None, [r'\bdirectives?\b']),
    ('dom', '06-data-binding', [r'(?<!Shadow )(?<!Virtual )\bDOM\b(?! propert)']),
    ('effect', '07-signals-basics', [r'`effect\(\)`']),
    ('framework', '01-introduction', [r'\bframework\b']),
    ('generics', '02-typescript', [r'\bgenerics\b']),
    ('hydration', None, [r'\bhydration\b']),
    ('immutability', '07-signals-basics', [r'\bimmutabl[ey]\b', r'\bimmutability\b']),
    ('interpolation', '06-data-binding', [r'\b[Ii]nterpolation\b']),
    ('lazy-loading', None, [r'\blazy[- ]load(?:ing|ed)?\b']),
    ('library', '01-introduction', [r'\blibrary\b']),
    ('lts', '01-introduction', [r'\bLTS\b']),
    ('metadata', '05-components', [r'\bmetadata\b']),
    ('mpa', '01-introduction', [r'\bMPA\b']),
    ('ngmodule', '04-bootstrapping', [r'\bNgModules?\b', r'`NgModule`']),
    ('node-js', '03-setup-cli', [r'\bNode\.js\b']),
    ('npm', '03-setup-cli', [r'\bnpm\b']),
    ('observable', None, [r'\bObservables?\b']),
    ('onpush', None, [r'\bOnPush\b', r'`OnPush`']),
    ('prerendering', None, [r'\bprerender(?:ing|ed)\b']),
    ('promise', None, [r'\bPromise\b']),
    ('provider', None, [r'\bproviders?\b']),
    ('selector', '05-components', [r'\bselectors?\b']),
    ('semver', None, [r'\b[Ss]emantic versioning\b']),
    ('service', None, [r'\bservices?\b']),
    ('signal', '07-signals-basics', [r'\bsignals?\b']),
    ('spa', '01-introduction', [r'\bSPA\b', r'\bSingle Page Applications?\b']),
    ('ssr', None, [r'\bSSR\b']),
    ('strict-mode', '02-typescript', [r'\bstrict mode\b']),
    ('template', None, [r'\btemplates?\b(?![- ](?:literal|reference|driven|type))']),
    ('transpile', '02-typescript', [r'\btranspiled?\b']),
    ('tree-shaking', None, [r'\btree[- ]shak(?:ing|able)\b']),
    ('typescript', '02-typescript', [r'\bTypeScript\b']),
    ('union-type', '02-typescript', [r'\bunion types?\b']),
    ('zone-js', None, [r'\b[Zz]one\.js\b']),
    ('zoneless', None, [r'\b[Zz]oneless\b']),
]

# Pieces of a line we must never touch: inline code, existing [[links]], markdown links, HTML tags
PROTECTED = re.compile(r'(`[^`]*`|\[\[[^\]]+\]\]|\[[^\]]*\]\([^)]*\)|<[^>]+>)')


def link_line(line, linked, allowed):
    """Links the first unlinked match of every allowed term in one line of prose."""
    for slug, patterns in allowed:
        if slug in linked:
            continue
        for pattern in patterns:
            regex = re.compile(pattern)
            parts = PROTECTED.split(line)
            done = False
            for i, part in enumerate(parts):
                if done:
                    break
                if i % 2 == 1:
                    # a code span can be linked whole, when the pattern is a code span
                    if pattern.startswith('`') and regex.fullmatch(part):
                        parts[i] = f'[[{slug}|{part}]]'
                        done = True
                    continue
                if pattern.startswith('`'):
                    continue
                match = regex.search(part)
                if match:
                    text = match.group(0)
                    parts[i] = part[: match.start()] + f'[[{slug}|{text}]]' + part[match.end():]
                    done = True
            if done:
                line = ''.join(parts)
                linked.add(slug)
                break
    return line


def process(path, topic_folder):
    lesson = f'{topic_folder}/{path.parent.name}'
    allowed = [(slug, pats) for slug, home, pats in TERMS if home not in (topic_folder, lesson)]
    original = path.read_text()
    lines = original.split('\n')
    # Terms already linked by hand count as linked
    linked, out = set(re.findall(r'\[\[([a-z0-9-]+)[|\\\]]', original)), []
    in_code, section = False, ''
    for index, line in enumerate(lines):
        next_line = lines[index + 1] if index + 1 < len(lines) else ''
        is_table_header = line.startswith('|') and re.match(r'^\|[\s:|\-]+\|$', next_line)
        if line.startswith('```'):
            in_code = not in_code
            out.append(line)
            continue
        if line.startswith('## '):
            section = line[3:].strip().lower()
        skip = in_code or line.startswith('#') or section in ('say it like this',) or not line.strip()
        # Table rows are skipped: a link there needs an escaped pipe, so those are written by hand
        if skip or is_table_header or line.lstrip().startswith('|') or line.startswith('<!--'):
            out.append(line)
            continue
        out.append(link_line(line, linked, allowed))
    text = '\n'.join(out)
    found = re.findall(r'\[\[([^\]|]+)\|([^\]]+)\]\]', text)
    if APPLY:
        path.write_text(text)
    return found


total = 0
for notes in sorted(ROOT.glob((sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '0[1-7]-*') + '/*/notes.md')):
    topic_folder = notes.parent.parent.name
    found = process(notes, topic_folder)
    total += len(found)
    label = f'{topic_folder}/{notes.parent.name}'
    print(f'{label:52} {len(found):2}  ' + ', '.join(f'{text}->{slug}' for slug, text in found))
print('total links:', total, '(applied)' if APPLY else '(dry run)')
