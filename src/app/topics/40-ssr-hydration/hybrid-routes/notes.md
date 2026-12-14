## Definition

**Hybrid rendering** means one app where each [[route|route]] has its own render mode, set in the **server routes** (`ServerRoute[]`, passed to `provideServerRendering(withRoutes(serverRoutes))`). A `RenderMode.Prerender` route with a parameter lists the values to build with **`getPrerenderParams()`**, and its **`fallback`** says what happens for any other value: `PrerenderFallback.Server` (the default: render it per request), `PrerenderFallback.Client` (send the [[csr|CSR]] shell) or `PrerenderFallback.None` (no page). Server routes can also set a fixed **`status`** (Server and Client modes only) and **`headers`**. A [[component|component]] can change the status per request with **`inject(RESPONSE_INIT)`**.

## Example

```ts
{
  path: 'products/:id',
  renderMode: RenderMode.Prerender,
  getPrerenderParams: async () => [{ id: '1' }, { id: '2' }, { id: '3' }],
  // fallback: PrerenderFallback.Server (default): other ids are rendered per request
},
{ path: 'deals/:id', renderMode: RenderMode.Prerender, getPrerenderParams: async () => [{ id: '1' }], fallback: PrerenderFallback.Client },
{ path: 'maintenance', renderMode: RenderMode.Server, status: 503, headers: { 'Retry-After': '120' } },

// in the product page: a real 404 for an unknown id
const response = inject(RESPONSE_INIT, { optional: true }); // null in the browser
if (!product && response) response.status = 404;
```

## Key points

- **Measured in the demo** (production server):

  | URL                                          | Status · mode · page text                                           |
  | -------------------------------------------- | ------------------------------------------------------------------- |
  | `products/1` (in `getPrerenderParams`)       | 200 · SSG · "Keyboard"                                              |
  | `products/4` (not listed, fallback Server)   | 200 · **SSR** · "Headset"                                           |
  | `products/99` (`RESPONSE_INIT.status = 404`) | **404** · SSR · "No product 99"                                     |
  | `deals/1` · `deals/2` (fallback Client)      | `deals/1`: 200 · SSG · "Keyboard" · `deals/2`: 200 · **CSR**, empty |
  | `maintenance` (`status: 503`, headers)       | **503** · `Retry-After "120"` · SSR                                 |

- **`RESPONSE_INIT` is `null`** in the browser and during [[prerendering|prerendering]] (there is no response then), so inject it with `{ optional: true }`. A prerendered page can't have a status: the type of a Prerender route doesn't even allow `status`.
- **Fallbacks for unlisted params:** Server is the safe default (any id works, [[seo|SEO]] kept). Client is cheaper for the server but the page is empty for bots. None means a 404 from the server.
- **Order matters:** server routes are matched like router paths, and `'**'` catches everything, so put specific routes first.
- **Status codes matter for SEO and caches:** 404 keeps missing pages out of search results; 503 with `Retry-After` tells crawlers "come back later" without dropping the page.
- **`ng serve` renders every route per request**, so check fallbacks and SSG on a production build.

## Say it like this

"Hybrid rendering means every route gets its own mode in the server routes. Prerender routes with params list them with getPrerenderParams, and the fallback decides what happens for other values: Server by default, Client, or None. Routes can also set a status and headers, and a component can set a 404 with RESPONSE_INIT. In my demo product one was prerendered, product four was rendered per request, product ninety-nine answered 404, an unlisted deal came back as an empty client shell, and the maintenance page answered 503 with Retry-After."
