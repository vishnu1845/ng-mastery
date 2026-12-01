## Definition

**`loadComponent`** lazy-loads **one [[standalone-component|standalone component]]** for a [[route|route]]: `loadComponent: () => import('./reports-page')`. The router calls the function the first time the route is opened, waits for the file, renders the [[component|component]], and **keeps it**, so later visits don't download it again. With a **default export** the `import()` is enough; with a named export add `.then((m) => m.SettingsPage)`.

## Example

```ts
// reports-page.ts
@Component({ selector: 'app-reports-page', template: '…' })
export default class ReportsPage {}

// routes
export const routes: Routes = [
  // DEFAULT EXPORT: Angular unwraps it
  { path: 'reports', loadComponent: () => import('./reports-page') },

  // NAMED EXPORT
  { path: 'settings', loadComponent: () => import('./settings-page').then((m) => m.SettingsPage) },
];
```

## Key points

- **Measured in the demo** (production build):

  | Click            | Files downloaded         |
  | ---------------- | ------------------------ |
  | Reports (first)  | 1 (`chunk-….js`, 0.4 kB) |
  | Settings (first) | 1 (another 0.4 kB chunk) |
  | Reports again    | 0                        |

  Each lazy route got **its own [[chunk|chunk]]**, downloaded once.

- **Measured in test apps:**

  | Experiment                                       | Result                                                          |
  | ------------------------------------------------ | --------------------------------------------------------------- |
  | open `/shop` 3 times (with `/home` between)      | the loader ran **1** time                                       |
  | the first download fails ("offline"), then retry | 1st: navigation threw "offline" · 2nd: worked · loader calls: 2 |

  The router caches the **loaded component**, not a failed attempt: a failed download is tried again on the next navigation.

- **Handle failed downloads** (offline, a new deploy removed the old chunk): `withNavigationErrorHandler()` or a `NavigationError` listener can show a message or reload the page.
- **`loadComponent` vs `component`:** same route, same behavior; the only difference is when the code is downloaded.
- **Child routes work too:** a route can have `loadComponent` and `children`; the component needs a [[router-outlet|`<router-outlet>`]].

## Say it like this

"loadComponent lazy-loads one standalone component for a route, with a dynamic import. The router calls it the first time the route opens, renders the component and caches it. With a default export the import alone is enough; with a named export I add then m.Name. In my demo, Reports and Settings each downloaded one small chunk the first time and nothing after, and in a test app the loader ran once across three visits. A failed download isn't cached, so the next navigation tries again."
