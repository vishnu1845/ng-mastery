/**
 * The 100 questions to know first, out of all 412: the ones that decide most Angular interviews.
 * The mock interview asks from here by default, and a short study plan is built from them.
 */
const BY_TOPIC: Record<string, string> = {
  introduction: 'what-is-angular spa-vs-mpa',
  typescript: 'any-unknown-never interface-vs-type generics',
  bootstrapping: 'execution-flow standalone-vs-ngmodule',
  components: 'anatomy view-encapsulation',
  'data-binding': 'overview two-way',
  'signals-basics':
    'what-is-a-signal signal-set-update computed effect immutable-updates signal-vs-property',
  'control-flow': 'if-else for-track ng-template-container',
  directives: 'directive-types custom-attribute',
  pipes: 'pure-vs-impure async-pipe',
  'component-communication': 'overview input-output model-two-way view-child shared-service',
  'lifecycle-hooks': 'visualizer constructor-vs-oninit destroy-ref',
  'content-projection': 'ng-content',
  'services-di': 'create-service inject-vs-constructor singleton component-providers',
  'advanced-di': 'injector-tree injection-token',
  'rxjs-basics': 'subscribe-unsubscribe promise-vs-observable cold-vs-hot',
  'rxjs-subjects': 'behavior-subject',
  'rxjs-basic-operators': 'debounce-throttle',
  'rxjs-combination': 'compared',
  'rxjs-flattening': 'switch-map compared',
  'rxjs-errors-sharing': 'catch-error share-replay unsubscribe-patterns',
  'http-client': 'api-service errors',
  'http-interceptors': 'auth-token error-handling refresh-token',
  'advanced-signals': 'linked-signal which-one',
  'signals-rxjs-interop': 'when-to-use',
  resources: 'resource http-resource',
  'routing-basics': 'outlet-and-links',
  'route-params-data': 'path-params query-params',
  'lazy-loading': 'why-lazy load-component',
  'guards-resolvers': 'can-activate can-deactivate can-match resolvers',
  'template-driven-forms': 'three-approaches',
  'reactive-forms': 'controls-groups set-vs-patch custom-validators form-array',
  'custom-form-controls': 'why-custom-controls',
  'signal-forms': 'basic-form forms-compared',
  'change-detection': 'how-it-works zone-vs-zoneless onpush-vs-eager ng0100',
  'deferrable-views': 'defer-blocks',
  'state-management': 'signal-service-store ngrx-actions-reducers choosing',
  performance: 'bundle-analysis memory-leaks',
  'ssr-hydration': 'rendering-modes hydration-event-replay',
  'build-compilation': 'aot-vs-jit',
  'testing-basics': 'testbed-fixture',
  'testing-advanced': 'mocking http-testing',
  security: 'xss-sanitization jwt-storage guards-not-security',
  'error-handling': 'global-error-handler',
  'whats-new': 'version-timeline',
  scenarios: 'search-debounce login-flow',
};

/** "topic/lesson" keys, in lesson order. */
export const FIRST_QUESTIONS: ReadonlySet<string> = new Set(
  Object.entries(BY_TOPIC).flatMap(([topic, lessons]) =>
    lessons.split(' ').map((lesson) => `${topic}/${lesson}`),
  ),
);
