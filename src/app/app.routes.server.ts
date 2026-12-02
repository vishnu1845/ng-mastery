import { RenderMode, ServerRoute } from '@angular/ssr';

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
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
