## Definition

Before [[standalone-component|standalone components]], a lazy area was an **[[ngmodule|NgModule]]** loaded with `loadChildren: () => import('./admin.module').then((m) => m.AdminModule)`. The root module called **`RouterModule.forRoot(routes)`** once, which creates the Router and its [[service|services]]; every feature module called **`RouterModule.forChild(routes)`**, which only adds [[route|routes]]. Both still work in Angular 22, and you'll meet them in older code.

## Example

```ts
// app.module.ts: the root, once
@NgModule({ imports: [BrowserModule, RouterModule.forRoot(appRoutes)], bootstrap: [App] })
export class AppModule {}

// admin.module.ts: a lazy feature
@NgModule({ declarations: [AdminPage], imports: [RouterModule.forChild(adminRoutes)] })
export class AdminModule {}

// app routes
{ path: 'admin', loadChildren: () => import('./admin/admin.module').then((m) => m.AdminModule) }
```

```ts
// THE STANDALONE WAY: no module, the file exports routes
provideRouter(appRoutes); // instead of forRoot
{ path: 'admin', loadChildren: () => import('./admin/admin.routes') } // instead of forChild
```

## Key points

- **Measured in test apps** (opening `/admin`):

  | `loadChildren` returns                             | Development                                                 | Production                |
  | -------------------------------------------------- | ----------------------------------------------------------- | ------------------------- |
  | an NgModule with `RouterModule.forChild(routes)`   | URL `/admin`, shows "Admin page (from a module)"            | the same                  |
  | an NgModule with `RouterModule.forRoot(routes)` ❌ | throws **NG04007** "The Router was provided more than once" | no check: the page showed |
  | a routes array (standalone)                        | URL `/admin`, shows the page                                | the same                  |

- **`forRoot` = routes + the Router itself**, so it belongs in the root only. A second `forRoot` in a lazy module creates a second set of router services in that module's injector; Angular checks this only in development mode, so production hid the mistake.
- **`forChild` = routes only.** It registers them in the lazy module's [[injector|injector]], which the router reads after loading.
- **The module's `providers`** became the lazy area's injector, like route `providers` today (lesson "Route [[provider|providers]]").
- **Migrating:** `ng generate @angular/core:standalone` converts [[component|components]]; then replace each feature module with a routes file and `forRoot` with `provideRouter()` in `app.config.ts`. Both styles can live side by side during the move.

## Say it like this

"In NgModule apps, the root module called RouterModule.forRoot once, which creates the Router, and each lazy feature module called forChild, which only adds its routes. loadChildren then imported the module and picked the class with then. Both still work in Angular 22. In a test app, a lazy module with forChild worked, but one with forRoot threw NG04007, the Router was provided more than once, in dev mode only. Today I use provideRouter instead of forRoot, and a routes file instead of a feature module."
