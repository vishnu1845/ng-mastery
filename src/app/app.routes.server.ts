import { RenderMode, ServerRoute } from '@angular/ssr';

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
  ...[
    ['routing-basics/active-links/products/:id', ['2']],
    ['routing-basics/navigate/products/:id', ['2']],
    ['routing-basics/redirects-404/sale/:id', ['42']],
    ['routing-basics/child-routes/products/:id', ['1', '2', '3']],
    ['routing-basics/route-title/message/:id', ['7']],
  ].map(([path, ids]): ServerRoute => ({
    path: path as string,
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => (ids as string[]).map((id) => ({ id })),
  })),
  // Its guard always says no, so there is no page to prerender
  { path: 'routing-basics/router-events/blocked', renderMode: RenderMode.Client },
  // Side-panel routes: they only exist inside (panel:help), never as a page of their own
  { path: 'routing-basics/named-outlets/help', renderMode: RenderMode.Client },
  { path: 'routing-basics/named-outlets/chat', renderMode: RenderMode.Client },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
