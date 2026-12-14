## Definition

A page can get its HTML in three ways. **CSR** (client-side rendering): the server sends an almost empty `index.html` and JavaScript builds the page in the browser. **[[ssr|SSR]]** (server-side rendering): the server runs Angular **for every request** and sends finished HTML. **SSG** (static site generation, or [[prerendering|prerendering]]): Angular runs **once at build time** and every visitor gets the same saved HTML file. With SSR and SSG, the browser then loads the JavaScript and **hydrates** the page: Angular takes over the server's [[dom|DOM]] instead of building it again. In Angular 22 you pick the mode per [[route|route]] in `app.routes.server.ts` with `RenderMode.Client`, `RenderMode.Server` or `RenderMode.Prerender`.

## Example

```ts
// app.routes.server.ts
export const serverRoutes: ServerRoute[] = [
  { path: 'ssr', renderMode: RenderMode.Server }, // rendered per request
  { path: 'csr', renderMode: RenderMode.Client }, // empty shell, the browser renders
  { path: '**', renderMode: RenderMode.Prerender }, // HTML files made at build time
];
```

## Key points

- **Measured in the demo** (one [[component|component]] that prints where and when it was rendered, fetched like "View source"):

  | Page                                   | Result (production)                                                         |
  | -------------------------------------- | --------------------------------------------------------------------------- |
  | `/ssg`, fetched twice                  | `ng-server-context="ssg"` · content in the HTML · **same time both times**  |
  | `/ssr`, fetched twice                  | `ng-server-context="ssr"` · content in the HTML · **a new time every time** |
  | `/csr`                                 | no `ng-server-context` · **`<app-root>` has 0 children**                    |
  | `/csr` in a real page                  | the content appears, rendered in the browser                                |
  | `/ssg` in a real page, after hydration | the same element now says "browser": Angular took the page over             |

- **`ng-server-context`** is the attribute the server puts on the root element: `ssg` for prerendered pages, `ssr` for pages rendered per request. A client-rendered page has none, and its `<body>` gets `ngcm` (client mode).
- **`ng serve` renders every page per request**, even prerendered ones (measured: a new time on each fetch of `/ssg`). Check SSG behaviour on a production build.
- **Pick by the data:** the same for everyone and changes at deploy time → SSG (fastest, a plain file, cheap to host). Per user or per request (search results, a cart) → SSR. Behind a login, or no [[seo|SEO]] needed → CSR.
- **What the reader gets:** SSR and SSG show content before any JavaScript runs (good for [[lcp|LCP]] and search engines). CSR shows nothing until the [[bundle|bundle]] has loaded and run.
- **Interview angle:** SSR is not "no JavaScript". The full app still downloads and hydrates; SSR only changes what the first paint shows.

## Say it like this

"CSR sends an empty page and the browser builds it. SSR runs Angular on the server for every request, and SSG runs it once at build time and saves the HTML. With SSR and SSG the browser then hydrates the server's DOM. In Angular 22 I choose per route with RenderMode in the server routes. In my demo the prerendered page had the same time on every fetch, the SSR page had a new time each fetch, and the client page's app-root had zero children."
