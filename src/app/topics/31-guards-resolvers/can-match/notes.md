## Definition

**[[can-match|`canMatch`]]** runs while the router **matches** the URL. When it returns `false`, the [[route|route]] is skipped as if it weren't in the config, so the router **tries the next route** with the same path, and a lazy route's code is never downloaded. That makes it the [[route-guard|guard]] for **feature flags** and per-role pages on one URL. It replaced **`canLoad`**, which is deprecated because it only ran **until the code was loaded**.

## Example

```ts
export const routes: Routes = [
  // FLAG ON: the new page
  {
    path: 'checkout',
    canMatch: [() => inject(FeatureFlags).newCheckout()],
    loadComponent: () => import('./new-checkout'),
  },
  // FLAG OFF: falls through to the old one
  { path: 'checkout', loadComponent: () => import('./old-checkout') },

  // ❌ deprecated: canLoad
  // ✅ instead
  { path: 'admin', canMatch: [adminGuard], loadChildren: () => import('./admin.routes') },
];
```

## Key points

- **Measured in the demo:** the same `checkout` link showed **Old checkout** with the flag off and **New checkout** after turning it on. The URL was `…/checkout` both times.
- **Why `canLoad` is deprecated, measured in test apps** (open `/admin` three times: not allowed, allowed, not allowed again):

  | Guard      | 1st (not allowed) | 2nd (allowed) | 3rd (not allowed) | Guard runs |
  | ---------- | ----------------- | ------------- | ----------------- | ---------- |
  | `canLoad`  | home              | admin         | **admin** ❌      | 2          |
  | `canMatch` | home              | admin         | home ✅           | 3          |

  Once the admin code was loaded, `canLoad` **never ran again**, so the user kept access after losing permission. `canMatch` ran on every visit.

- **`false` from `canMatch` doesn't cancel the navigation**: it moves on to the next route. If nothing else matches, that's the `**` route or NG04002. To redirect, return a `UrlTree` instead.
- **It runs before [[lazy-loading|lazy loading]]**, so blocked users don't download the code (topic 30 measured this), but [[preloading|preloading]] ignores it.
- **It runs on every navigation that reaches it**, even when the URL is the same page, so keep it fast (read a [[signal|signal]], not an HTTP call).

## Say it like this

"canMatch runs while the router matches the URL. If it returns false, the route is skipped as if it weren't there, so the router tries the next route with the same path, and lazy code isn't downloaded. For feature flags: in my demo the same checkout URL showed the old page with the flag off and the new one with it on. It replaced canLoad: once the code was loaded, canLoad never ran again, so a user kept access after losing permission; canMatch blocked the third visit."
