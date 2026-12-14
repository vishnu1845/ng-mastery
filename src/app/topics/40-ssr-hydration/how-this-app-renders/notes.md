## Definition

This site is itself an Angular 22 [[ssr|SSR]] app, so it is a real case study. [[angular-json|`angular.json`]] has `"outputMode": "server"` and a server entry, `src/server.ts`. At build time Angular **prerenders** every page it can find: the `'**'` server [[route|route]] is `RenderMode.Prerender`, and routes with parameters (`glossary/:slug`, `errors/:code`) list their values with **`getPrerenderParams()`**. Pages behind a login [[route-guard|guard]] are `RenderMode.Client`. In production an Express server sends the saved HTML files, renders the few per-request pages, and answers anything else with the 404 page and a real **404 status**.

## Example

```ts
// app.routes.server.ts (part of this site's file)
{
  path: 'glossary/:slug',
  renderMode: RenderMode.Prerender,
  async getPrerenderParams() {
    const { GLOSSARY } = await import('@glossary/glossary-terms');
    return GLOSSARY.map(({ slug }) => ({ slug })); // one HTML file per term
  },
},
{ path: 'guards-resolvers/can-activate/account', renderMode: RenderMode.Client },
{ path: '**', renderMode: RenderMode.Prerender },
```

## Key points

- **Measured in the demo** (the production server, fetched like a search engine does):

  | URL or check                                   | Result                                                                       |
  | ---------------------------------------------- | ---------------------------------------------------------------------------- |
  | This lesson                                    | SSG (prerendered) · the lesson title is in the HTML                          |
  | `/glossary/signal` (from `getPrerenderParams`) | SSG · `<h1>` "Signal"                                                        |
  | `/guards-resolvers/can-activate/account`       | CSR (`<body ngcm>`) · no page content in the HTML                            |
  | `/no-such-page`                                | **status 404** · `<h1>` "This page doesn't exist"                            |
  | Hydration data in this page's HTML             | elements with `ngh` attributes · `<script id="ng-state">` with `__nghData__` |
  | `/favicon.svg`                                 | `Cache-Control "public, max-age=31536000"` (one year)                        |
  | `ngDevMode.hydratedComponents`                 | dev: more than 10 components hydrated · production: no stats                 |

- **Why a 404 status matters:** a search engine that gets "200 OK" for a missing page indexes it as a real page ("soft 404"). Here `server.ts` ends with a fallback that sends the 404 page with `status(404)`.
- **`ng serve` differs:** it renders everything on demand, so in development an unknown URL answers 200 and every page says `ssr`. Check status codes and SSG on the production build.
- **Static hosting:** the `dist/…/browser` folder alone also works on any static host, because every page is a file. Only `RenderMode.Server` routes need the Node server.
- **The [[hydration|hydration]] data:** `ngh="3"` on an element points to entry 3 of `__nghData__` inside the `ng-state` script. It tells the browser how the server's [[dom|DOM]] maps to each [[component|component]]'s [[template|template]].
- **In development** the browser console prints a line like "Angular hydrated N component(s) and M node(s)", from the same `ngDevMode` counters.

## Say it like this

"My learning site is an Angular 22 SSR app with output mode server. At build time it prerenders every page: the wildcard server route is Prerender, and the glossary and error routes list their params with getPrerenderParams. Login pages are Client. Express serves the files and sends a real 404 status for unknown URLs. In my demo this lesson and the glossary page came back as SSG with the content in the HTML, the account page was an empty CSR shell, and a missing page answered 404."
