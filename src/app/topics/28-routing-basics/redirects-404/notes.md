## Definition

A [[route|route]] with **`redirectTo`** sends one URL to another, for example `''` to `'home'` or an old URL to its new place. **`pathMatch: 'full'`** makes it match only the exact path; the default, `'prefix'`, matches any URL that starts with it. A **wildcard route `'**'`**, placed **last**, catches every URL no other route matched: that's the 404 page.

## Example

```ts
export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' }, // only the empty URL
  { path: 'home', component: HomePage },
  { path: 'shop', component: ShopPage },
  { path: 'old-shop', redirectTo: 'shop' }, // an old link keeps working

  // A FUNCTION: build the target from the old URL's params
  { path: 'sale/:id', redirectTo: ({ params }) => `/shop?item=${params['id']}` },

  { path: '**', component: NotFoundPage }, // ALWAYS LAST
];
```

## Key points

- **Measured in the demo** (the lesson's own routes):

  | Link           | Address bar after       | Page shown     |
  | -------------- | ----------------------- | -------------- |
  | (empty)        | `…/home`                | Home           |
  | `old-shop`     | `…/shop`                | Shop           |
  | `sale/42`      | `…/shop?item=42`        | Shop           |
  | `no-such-page` | `…/no-such-page` (kept) | Page not found |

  A redirect **changes the URL**; the `**` route **keeps** the wrong URL and just shows the 404 page.

- **Mistakes, measured in a test app:**

  | Routes                                                 | Development                                              | Production                                     |
  | ------------------------------------------------------ | -------------------------------------------------------- | ---------------------------------------------- |
  | `{ path: '', redirectTo: 'home' }` with no `pathMatch` | throws **NG04014** "please provide 'pathMatch'"          | no check; `/home` showed Home                  |
  | `**` first, then `home`; open `/home`                  | shows **"Page not found"**: first match wins             | the same                                       |
  | `a` → `/b`, `b` → `/a`; open `/a`                      | throws **NG04016** "Detected possible infinite redirect" | stops redirecting: `/a` shows "Page not found" |
  | no `**`; open `/sale`                                  | throws **NG04002** "Cannot match any routes"             | throws "NG04002: 'sale'"                       |

- **Why `pathMatch: 'full'` for `''`:** every URL starts with an empty string, so a prefix match on `''` would redirect everything. Angular checks this in dev mode only.
- **Redirect functions** (Angular 18+) get the route's `params`, `queryParams` and `data`, can `inject()` [[service|services]], and return a string or a `UrlTree`.
- **A real 404 status code** needs the server too: with [[ssr|SSR]], the server can send 404 for the `**` page. This site prerenders a `/404` page for that.

## Say it like this

"redirectTo sends one URL to another, like an empty path to home or an old URL to its new place, and it changes the URL. pathMatch full means match the whole path; the default prefix would make an empty-path redirect catch everything, and in my demo Angular threw NG04014 for that in dev mode. A wildcard route catches every unmatched URL for the 404 page, but it must be last: when I put it first, even /home showed 'Page not found'. A redirect loop threw NG04016."
