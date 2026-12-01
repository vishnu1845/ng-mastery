## Definition

**`providers`** on a [[route|route]] create an **`EnvironmentInjector`** for that route and its children: [[service|services]] listed there get **one instance shared by the route's pages**, and other routes can't see it. It is how a feature area (often a lazy one) gets its own store. By default that [[injector|injector]] **lives until the app closes**; Angular 22.2 adds **`withAutoCleanupInjectors()`** to destroy it when its routes are no longer open.

## Example

```ts
@Injectable() // not providedIn: 'root'
export class CartStore {
  readonly items = signal<string[]>([]);
}

export const routes: Routes = [
  {
    path: 'cart',
    providers: [CartStore], // one CartStore for these pages
    children: [
      { path: '', component: CartItems },
      { path: 'checkout', component: CartCheckout },
    ],
  },
];
```

```ts
// optional (22.2+): destroy route injectors when their routes close
provideRouter(routes, withAutoCleanupInjectors());
```

## Key points

- **Measured in the demo:** add 2 items, open checkout, go Home, open cart again:

  | Step            | Store shown      | Items | Created | Destroyed |
  | --------------- | ---------------- | ----- | ------- | --------- |
  | cart, add 2     | CartStore #1     | 2     | 1       | 0         |
  | checkout        | CartStore **#1** | 2     | 1       | 0         |
  | Home, then cart | CartStore **#1** | **2** | 1       | **0**     |

  Both pages shared one instance, and **leaving the route didn't destroy it**: the items were still there.

- **Measured in test apps** (`/shop` with `providers: [ShopStore]`; open shop, home, shop, home):

  | Setup                        | Created | Destroyed |
  | ---------------------------- | ------- | --------- |
  | default                      | 1       | 0         |
  | `withAutoCleanupInjectors()` | 2       | 2         |

  With cleanup, each visit got a new store and each leaving destroyed it ([[destroy-ref|`DestroyRef`]] ran).

- **Choose on purpose.** The default is like a cache: state survives leaving. Cleanup gives a fresh store per visit and frees memory; the [[route-reuse-strategy|`RouteReuseStrategy`]] decides through `shouldDestroyInjector()` (the default returns `true`).
- **Route [[provider|providers]] vs [[component|component]] providers:** component `providers` live and die with the component; route `providers` are shared by every page under the route.
- **`providedIn: 'root'` services are not affected**: they always live as long as the app.

## Say it like this

"providers on a route create an injector for that route and its children, so a store listed there has one instance shared by those pages and hidden from the rest. In my demo, the cart pages shared CartStore #1, and when I left and came back it was still #1 with my items, because route injectors live until the app closes. In Angular 22.2, withAutoCleanupInjectors destroys them when their routes close: in a test app, two visits made two stores, both destroyed."
