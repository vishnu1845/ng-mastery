## Definition

Before [[standalone-component|standalone components]], every Angular app was organised in [[ngmodule|NgModules]], and many apps you will maintain still are. The classic layout has three kinds: a **`CoreModule`** with the app-wide [[singleton|singleton]] [[service|services]], imported once by `AppModule`; a **`SharedModule`** that declares and **exports** reusable [[component|components]], [[pipe|pipes]] and [[directive|directives]] (plus `CommonModule`) for any feature to import; and one **feature module** per part of the app, with its own declarations and [[route|routes]], loaded lazily with `loadChildren`. `forRoot()` and `forChild()` let one module hand out its [[provider|providers]] to the root only.

## Example

```ts
@NgModule({
  declarations: [PriceTagComponent, YenPipe],
  imports: [CommonModule],
  exports: [CommonModule, PriceTagComponent, YenPipe],
})
export class SharedModule {}

@NgModule({ providers: [OrderClock] })
export class CoreModule {
  constructor() {
    // the import-once guard
    if (inject(CoreModule, { optional: true, skipSelf: true })) {
      throw new Error('CoreModule is already loaded. Import it in AppModule only.');
    }
  }
}

@NgModule({
  declarations: [OrderListComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: OrderListComponent }])],
})
export class OrdersModule {}

// app routes
{ path: 'orders', loadChildren: () => import('./orders/orders.module').then((m) => m.OrdersModule) }
```

## Key points

- **Measured in the demo:**

  | Measured                                                                                                   | Result                                                                                                                                                     |
  | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `loadChildren` of `OrdersModule`: on /, on /orders, leave and come back                                    | loaded 0 times, shows nothing · shows "Miso ramen ¥980 · Gyoza ¥450" · loaded 1 time in total                                                              |
  | `SharedModule` with `providers: [VisitCounter]`, imported by the root and by `OrdersModule`                | root: counter #1 · inside `OrdersModule`: counter #2 (two instances)                                                                                       |
  | `ToastModule.forRoot({ position: 'bottom' })` in the root, `forChild()` in the feature                     | the feature sees "toasts at the bottom" (the root's one config)                                                                                            |
  | `importProvidersFrom(CoreModule)` in the root, then again in a child injector                              | first: "Ichiraku opened at 11:00" · second: "CoreModule is already loaded. Import it in AppModule only."                                                   |
  | A standalone component with `imports: [SharedModule]`                                                      | "Miso ramen ¥980 · Gyoza ¥450" (modules and standalone mix)                                                                                                |
  | `ng g module orders --routing`, then `ng g component orders/order-list --standalone=false --module=orders` | `orders-routing-module.ts`, `orders-module.ts` · `declarations: [OrderList]`, `imports: [CommonModule, OrdersRoutingModule]` · `standalone: false` written |

- **A lazy module gets its own [[injector|injector]].** Its `providers` (and those of every module it imports) make new instances for that feature. That is the classic `SharedModule` bug: a service in its `providers` is created once per lazy module that imports it, as the two counters showed. Keep services out of shared modules; use `providedIn: 'root'` or `@Service()`.
- **`forRoot()` / `forChild()`** return a `ModuleWithProviders`: the same module, with providers (`forRoot`, used once in the root) or without (`forChild`, in features). `RouterModule.forRoot(routes)` and `RouterModule.forChild(routes)` are the famous pair.
- **The `CoreModule` check** injects itself from the parent injector (`skipSelf`); finding one means a second import, which would make second copies of every singleton.
- **Standalone equivalents:** `CoreModule` → `provide…()` functions in `app.config.ts` and `@Service()`; `SharedModule` → import each standalone component where it's used; feature module → a `Routes` file loaded with `loadChildren: () => import('./orders/routes')`. `importProvidersFrom(SomeModule)` brings an old module's providers into a standalone app.
- **Migrating:** `ng generate @angular/core:standalone` converts declarations to standalone in steps; both styles can live in one app while you move, as the standalone component that imported `SharedModule` shows.

## Say it like this

"In NgModule apps, a CoreModule holds the singletons and is imported once, guarded by injecting itself with skipSelf. A SharedModule declares and exports reusable components and pipes, and feature modules load lazily with loadChildren. Each lazy module gets its own injector, so a service in SharedModule's providers is duplicated per feature. ForRoot and forChild give providers to the root only. In the demo, the root and the lazy feature got counter one and counter two from the very same SharedModule import."
