## Definition

**`canMatch`** is a [[route|route]] guard that runs **while the router matches the URL**: if it returns `false`, the route is treated as **not there**, so its lazy code is **never downloaded** and the router tries the next route with the same path. That makes it the right guard for lazy areas a user may not open, and for **two routes on one URL** (an admin dashboard and a user dashboard).

## Example

```ts
export const routes: Routes = [
  // ADMINS get this one…
  {
    path: 'dashboard',
    canMatch: [() => inject(Auth).isAdmin()],
    loadComponent: () => import('./admin-dashboard'),
  },
  // …everyone else falls through to this one
  { path: 'dashboard', loadComponent: () => import('./user-dashboard') },

  // a lazy area only admins may load
  { path: 'admin', canMatch: [adminGuard], loadChildren: () => import('./admin.routes') },
];
```

## Key points

- **Measured in the demo** (production build):

  | As    | Opened                                         | Shown                  | Files downloaded  |
  | ----- | ---------------------------------------------- | ---------------------- | ----------------- |
  | user  | dashboard                                      | User dashboard         | 1                 |
  | user  | secret (`canActivate: false`, `loadComponent`) | stays on the dashboard | 0                 |
  | user  | hidden (`canMatch: false`)                     | No such page (`**`)    | 0                 |
  | admin | dashboard                                      | Admin dashboard        | 1 (another chunk) |

  The same URL showed a different page per role, and each role downloaded only its own dashboard.

- **Measured in test apps** (did the lazy route's loader run?):

  | Route                                          | Loader ran?                         |
  | ---------------------------------------------- | ----------------------------------- |
  | `loadChildren` + `canActivate: [() => false]`  | **yes**: downloaded, then blocked   |
  | `loadComponent` + `canActivate: [() => false]` | no                                  |
  | `loadChildren` + `canMatch: [() => false]`     | no                                  |
  | same, with `withPreloading(PreloadAllModules)` | **yes**, preloaded before any click |

- **Why `loadChildren` downloads before `canActivate`:** the router needs the child routes to finish matching the URL, and matching happens before guards. `canMatch` runs during matching, so it can stop the download. (`loadComponent` is only needed after the guards, so it waited.)
- **Preloading ignores `canMatch`**: with `PreloadAllModules` the guarded area was downloaded anyway. Use a custom strategy if that matters.
- **`canMatch` hides, `canActivate` blocks.** A failed `canMatch` lets the URL reach the next route (often `**`); a failed `canActivate` cancels the navigation and the user stays where they were.
- **Guards are not security.** The code is still on the server and the API must check permissions; guards only shape the UI. Topic 31 covers guards in depth.

## Say it like this

"canMatch is a guard that runs while the router matches the URL. If it returns false, the route counts as not there: its lazy code isn't downloaded and the router tries the next route with the same path. In my demo the same dashboard URL showed a different page per role, and each role downloaded only its own chunk. In test apps, canActivate on a loadChildren route still downloaded it before blocking, canMatch didn't. But PreloadAllModules preloaded the canMatch route anyway. And guards aren't security; the API must check too."
