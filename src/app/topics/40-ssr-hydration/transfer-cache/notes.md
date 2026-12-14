## Definition

Without help, an [[ssr|SSR]] page would fetch its data **twice**: once on the server to render the HTML, and again in the browser when the app starts. The **HTTP transfer cache** stops that: on the server, [[http-client|`HttpClient`]] stores each `GET`/`HEAD` response in **`TransferState`**, which is written into the page as `<script id="ng-state">`; in the browser, the same requests are answered **from that script** instead of the network. It is on with `provideClientHydration()`, and it only answers **until [[app-stability|the app is stable]]** for the first time. For values that don't come from `HttpClient`, use `TransferState` directly with `makeStateKey()`.

## Example

```ts
// cached by default: fetched on the server, read from the page in the browser
products = httpResource<Product[]>(() => 'api/products?page=1&limit=3');

// opt out for one request
fresh = httpResource<Product[]>(() => ({
  url: 'api/products?page=2&limit=3',
  transferCache: false,
}));

// a value of your own
const LUCKY = makeStateKey<number>('lucky');
if (isPlatformServer(platformId)) state.set(LUCKY, Math.floor(Math.random() * 1000));
else this.lucky = state.get(LUCKY, 0);
```

## Key points

- **Measured in the demo** (the page asks for two lists; the lesson's `HttpBackend` counts the requests that really go out):

  | What                                                   | Result                                                                                             |
  | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
  | The server HTML                                        | the products are in the page · **1 cached response** in `ng-state` (`api/products?page=1&limit=3`) |
  | The same page loaded in a frame                        | backend calls in the browser: **1**: only the `transferCache: false` request                       |
  | Click "Load again" once the app is stable              | backend calls: 1 → **2**: the cache only answers until then                                        |
  | A random number set with `TransferState` on the server | the same number in the page and in `ng-state`                                                      |
  | The browser reads it back                              | **the server's number**: no new random number in the browser                                       |

- **What is cached by default:** `GET` and `HEAD` requests. Not cached: `POST` (unless `includePostRequests`), requests with `Authorization` or cookie headers (unless `includeRequestsWithAuthHeaders`), and responses with `Cache-Control: no-store`, `no-cache` or `private`. Response headers are not kept unless listed in `includeHeaders`.
- **Configure it** with `provideClientHydration(withHttpTransferCacheOptions({ … }))`, or turn it off with `withNoHttpTransferCache()`. Per request: `transferCache: false` or `{ includeHeaders: [...] }`.
- **Interceptor order gotcha:** the transfer cache runs **after** your own [[interceptor|interceptors]]. An interceptor that answers a request itself (a mock API, an in-memory cache) never reaches the transfer cache. This lesson puts its fake API in an `HttpBackend` for that reason.
- **Absolute URLs:** the server may call the API by an internal address (`http://api:3000`) while the browser uses the public one. `HTTP_TRANSFER_CACHE_ORIGIN_MAP` maps them so the cache keys match.
- **The page gets bigger:** everything cached is inlined as JSON. Don't cache huge responses; filter with `filter: (req) => …`.

## Say it like this

"With SSR the server already fetched the data, so the browser shouldn't fetch again. The HTTP transfer cache stores the server's GET responses in TransferState, which goes into the page as the ng-state script, and the browser answers the same requests from it until the app is stable. I opt out per request with transferCache false. In my demo the server HTML held one cached response, the browser made only the one uncached request, a reload after stability hit the backend, and my own TransferState number matched on both sides."
