## Definition

A **`RouteReuseStrategy`** decides what the router does with pages as you navigate: by default a page you **leave is destroyed** and a page you **return to is created again**, losing its state. A custom strategy can **detach** a page when you leave it, **store** it, and **attach** the same instance when you come back, so a long list keeps its search, filters and scroll position.

## Example

```ts
@Injectable()
export class KeepAliveStrategy extends BaseRouteReuseStrategy {
  private readonly stored = new Map<Route, DetachedRouteHandle>();

  // LEAVING: keep pages marked keepAlive
  override shouldDetach(route: ActivatedRouteSnapshot): boolean {
    return route.data['keepAlive'] === true;
  }
  override store(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle | null): void {
    if (handle) this.stored.set(route.routeConfig!, handle);
  }

  // COMING BACK: put the kept instance back
  override shouldAttach(route: ActivatedRouteSnapshot): boolean {
    return this.stored.has(route.routeConfig!);
  }
  override retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle | null {
    return this.stored.get(route.routeConfig!) ?? null;
  }
}

// app.config.ts
providers: [{ provide: RouteReuseStrategy, useClass: KeepAliveStrategy }];

// routes
{ path: 'list', component: ListPage, data: { keepAlive: true } }
```

## Key points

- **Measured in test apps:** open `/list`, type "phone" in its search box, open `/item`, come back:

  | Strategy            | Back on the list | Search box  | Lists created |
  | ------------------- | ---------------- | ----------- | ------------- |
  | default             | List **#2**      | empty       | 2             |
  | `KeepAliveStrategy` | List **#1**      | **"phone"** | 1             |

- **The five methods:** `shouldDetach` and `store` (leaving), `shouldAttach` and `retrieve` (returning), and `shouldReuseRoute` (staying: by default, the same [[route|route]] config means the same [[component|component]], which is why a param change reuses the page, topic 29).
- **A kept page is not destroyed**, so its subscriptions and timers keep running while it's hidden. Pause them, and give users a way to refresh stale data.
- **Memory grows** with every stored page. Keep only the few pages where it matters (search results, long lists), and drop old handles with `destroyDetachedRouteHandle()`.
- **Often simpler:** keep the state outside the page instead, in the URL (topic 29) or a [[service|service]], and let the page be recreated.

## Say it like this

"A RouteReuseStrategy decides what happens to pages as you navigate. By default a page you leave is destroyed and recreated when you come back, so its state is lost. A custom strategy can detach and store the page, then attach the same instance on return. In my test app, with the default, coming back showed list #2 with an empty search box; with my KeepAlive strategy it showed list #1 with 'phone' still typed. Kept pages keep running and use memory, so I keep only a few."
