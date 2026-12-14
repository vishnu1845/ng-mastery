## Definition

A **service worker** is a script the browser runs beside your site that can answer network requests from a cache, so the app loads offline and fast. Angular's service worker (`@angular/service-worker`, added with `ng add @angular/pwa`) is driven by a config file: `ngsw-config.json` lists **asset groups** (app files, cached on install or on first use) and **data groups** (API responses, with a caching strategy). At build time Angular turns it into **`ngsw.json`**: every file with a SHA-1 hash. The worker compares hashes to find a new version, and **`SwUpdate`** tells the app about it.

## Example

```ts
// app.config.ts
provideServiceWorker('ngsw-worker.js', {
  enabled: !isDevMode(),
  registrationStrategy: 'registerWhenStable:30000',
});

// anywhere: offer a reload when a new version is ready
inject(SwUpdate)
  .versionUpdates.pipe(filter((event) => event.type === 'VERSION_READY'))
  .subscribe(() => confirm('New version available. Reload?') && location.reload());
```

## Key points

- **Measured in the demo:** this site has no service worker; the demo runs Angular's real `ngsw.json` generator on the files the page downloaded, and `SwUpdate` in a throwaway [[injector|injector]].

  | Measured                                                | Result                                                                                                         |
  | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
  | Service workers in this browser · on this site          | supported · no controller, 0 registrations                                                                     |
  | `/ngsw.json` on this site                               | development: 200 HTML (the dev server's fallback) · production: 404                                            |
  | The generator on this page's files                      | `app` (prefetch) and `assets` (lazy) groups, every file with a 40-character SHA-1                              |
  | The `api` data group, `maxAge: '1d6h'`, `timeout: '5s'` | `freshness`, 108,000,000 ms, `timeoutMs` 5000, pattern `\/api\/.*`                                             |
  | Default `navigationUrls`                                | `/products/42` yes · `/main.js` no · `/api/orders` yes · `/__debug` no                                         |
  | `SwUpdate` with `enabled: false`                        | `isEnabled: false`; `checkForUpdate()` rejects "Service workers are disabled or not supported by this browser" |
  | `SwUpdate` with `enabled: true`, no worker registered   | `isEnabled: true`: it only means "supported and turned on"                                                     |

- **Prefetch vs lazy:** `installMode: 'prefetch'` downloads the group when the worker installs (the app shell); `lazy` caches a file the first time a page uses it (images, fonts).
- **Data groups:** `performance` answers from the cache first (fast, maybe old); `freshness` tries the network first and falls back to the cache after `timeout`. Durations use `d h m s u`: `1d6h` is 30 hours.
- **navigationUrls apply only to navigations** (the browser loading a page), not to `fetch()` calls, so `/api/orders` matching them does not break your API.
- **Development builds:** set `enabled: !isDevMode()`; a worker on `ng serve` would serve old cached code.
- **Updates:** a new deploy changes the hashes. The worker downloads the new version in the background and emits `VERSION_READY`; the page keeps the old version until it reloads (or you call `activateUpdate()`). Listen to `unrecoverable` to reload when the old version's files are gone.
- Service workers need HTTPS (localhost is allowed), and `ngsw-worker.js` itself must never be cached for long.

## Say it like this

"Angular's service worker caches the app so it loads offline and fast. ngsw-config.json lists asset groups, prefetched or lazy, and data groups for API calls with a performance or freshness strategy. The build turns it into ngsw.json, every file with a hash, and SwUpdate tells me when a new version is ready. In the demo, Angular's real generator hashed this page's files with SHA-1 and turned a maxAge of 1d6h into 108 million milliseconds. With enabled false, SwUpdate was off and checkForUpdate rejected."
