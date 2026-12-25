import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';

/** [{ id: '1' }, { id: '2' }] */
const ids = (...values: string[]) => values.map((id) => ({ id }));

export const serverRoutes: ServerRoute[] = [
  {
    path: 'glossary/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      const { GLOSSARY } = await import('@glossary/glossary-terms');
      return GLOSSARY.map(({ slug }) => ({ slug }));
    },
  },
  {
    path: 'interview/:topic',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      const { TOPICS } = await import('./topics/topic-registry');
      return TOPICS.filter((topic) => topic.lessons.length).map(({ slug }) => ({ topic: slug }));
    },
  },
  {
    path: 'practice/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      const { CHALLENGES } = await import('@practice/challenge-list');
      return CHALLENGES.map(({ slug }) => ({ slug }));
    },
  },
  {
    path: 'errors/:code',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      const { ANGULAR_ERRORS } = await import('@errors/angular-errors');
      return ANGULAR_ERRORS.map(({ code }) => ({ code: code.toLowerCase() }));
    },
  },
  {
    path: 'component-communication/via-router/:id',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      const { ORDERS } = await import('./topics/11-component-communication/via-router/orders');
      return ORDERS.map(({ id }) => ({ id }));
    },
  },
  // ROUTING DEMOS: the params their links use
  ...(
    [
      ['routing-basics/active-links/products/:id', [{ id: '2' }]],
      ['routing-basics/navigate/products/:id', [{ id: '2' }]],
      ['routing-basics/redirects-404/sale/:id', [{ id: '42' }]],
      ['routing-basics/child-routes/products/:id', ids('1', '2', '3')],
      ['routing-basics/route-title/message/:id', [{ id: '7' }]],
      ['route-params-data/path-params/users/:id', ids('1', '2', '3', 'abc')],
      ['route-params-data/path-params/users/:id/posts/:postId', [{ id: '3', postId: '1' }]],
      ['route-params-data/snapshot-vs-observable/users/:id', ids('1', '2', '3')],
      ['route-params-data/input-binding/products/:id', ids('2', '3', 'abc')],
      ['route-params-data/route-data-state/orders/:id', [{ id: '7' }]],
      ['route-params-data/relative-navigation/users/:id', ids('2', '3')],
      ['route-params-data/relative-navigation/users/:id/profile', ids('2', '3')],
      ['route-params-data/relative-navigation/users/:id/posts', ids('2', '3')],
      ['route-params-data/params-inheritance/users/:id', ids('2', '5')],
      ['route-params-data/params-inheritance/users/:id/profile', ids('2', '5')],
      ['route-params-data/params-inheritance/users/:id/posts', ids('2', '5')],
      ['guards-resolvers/resolvers/users/:id', ids('2')],
      ['guards-resolvers/resolvers/live/:id', ids('3')],
    ] satisfies [string, Record<string, string>[]][]
  ).map(([path, params]): ServerRoute => ({
    path,
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => params,
  })),
  // Their guards always say no, so there is no page to prerender
  { path: 'routing-basics/router-events/blocked', renderMode: RenderMode.Client },
  { path: 'lazy-loading/can-match/secret', renderMode: RenderMode.Client },
  // Pages behind the demo's login: the server has no logged-in user
  { path: 'guards-resolvers/can-activate/account', renderMode: RenderMode.Client },
  { path: 'guards-resolvers/can-activate/admin', renderMode: RenderMode.Client },
  // Side-panel routes: they only exist inside (panel:help), never as a page of their own
  { path: 'routing-basics/named-outlets/help', renderMode: RenderMode.Client },
  { path: 'routing-basics/named-outlets/chat', renderMode: RenderMode.Client },
  // TOPIC 40 DEMOS: rendering modes, side by side (the rest of the topic is prerendered)
  { path: 'ssr-hydration/rendering-modes/ssr', renderMode: RenderMode.Server },
  { path: 'ssr-hydration/rendering-modes/csr', renderMode: RenderMode.Client },
  // Uses window in a constructor: rendered per request, so the server error shows on each request
  { path: 'ssr-hydration/browser-only-code/window-in-constructor', renderMode: RenderMode.Server },
  {
    path: 'ssr-hydration/hybrid-routes/products/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => ids('1', '2', '3'),
    // fallback: PrerenderFallback.Server is the default: other ids are rendered per request
  },
  {
    path: 'ssr-hydration/hybrid-routes/deals/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => ids('1'),
    fallback: PrerenderFallback.Client,
  },
  {
    path: 'ssr-hydration/hybrid-routes/maintenance',
    renderMode: RenderMode.Server,
    status: 503,
    headers: { 'Retry-After': '120' },
  },
  {
    path: 'ssr-hydration/seo-meta/products/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => ids('1', '2', '3'),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
