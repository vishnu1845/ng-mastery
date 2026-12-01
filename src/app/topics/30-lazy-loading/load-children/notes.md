## Definition

**`loadChildren`** lazy-loads **a set of child [[route|routes]]**, usually a whole feature area: `loadChildren: () => import('./admin/admin.routes')`. The file exports a `Routes` array; its [[component|components]] come along in the same [[chunk|chunk]]. The router downloads it the first time any URL under that path is opened, then matches the rest of the URL against the loaded routes.

## Example

```ts
// admin.routes.ts
export default [
  {
    path: '',
    component: AdminShell,
    children: [
      { path: 'users', component: AdminUsers },
      { path: 'audit', component: AdminAudit },
    ],
  },
] satisfies Routes;

// app.routes.ts
{ path: 'admin', loadChildren: () => import('./admin/admin.routes') }
```

## Key points

- **Measured in the demo** (production build):

  | Click         | Files downloaded                 | Router events                                                |
  | ------------- | -------------------------------- | ------------------------------------------------------------ |
  | admin (first) | **1** (2.8 kB): routes + 3 pages | `RouteConfigLoadStart (path: 'admin')`, `RouteConfigLoadEnd` |
  | admin/users   | 0                                | none                                                         |
  | admin/audit   | 0                                | none                                                         |

- **One area, one download.** The shell and both pages were in that one chunk, because they are in the routes file (or imported by it). For big areas, the routes inside can use `loadComponent` again, so each page becomes its own chunk.
- **`RouteConfigLoadStart`/`End`** fire for `loadChildren` only (not for `loadComponent`), so they are a good hook for a "loading module…" indicator.
- **Default export or named:** `export default [...]` needs only the `import()`; a named export needs `.then((m) => m.ADMIN_ROUTES)`.
- **Providers for the area** go on the parent route (`providers: [AdminStore]`) or the loaded routes: lesson "Route [[provider|providers]]".
- **`loadChildren` loads during matching**, before guards run. That's why [[can-match|`canMatch`]] matters (lesson "Lazy loading + canMatch").

## Say it like this

"loadChildren lazy-loads a set of child routes, usually a whole feature area. I point it at a routes file with a dynamic import, and the router downloads it the first time any URL under that path opens, then matches the rest of the URL against those routes. In my demo, opening admin downloaded one 2.8 kB chunk with the routes and three pages, and fired RouteConfigLoadStart and End. Moving between admin pages downloaded nothing more. Inside a big area, the pages can use loadComponent to split further."
