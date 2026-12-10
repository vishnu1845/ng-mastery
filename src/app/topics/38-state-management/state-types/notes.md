## Definition

**State** is any data that can change while the app runs and that the screen depends on. Where it lives decides how long it lasts and who can see it. **Local state** lives in one [[component|component]], often a [[signal|signal]], and dies with it. **Shared state** lives in a root [[service|service]] and survives as long as the app. **URL state** lives in the address bar as [[route|route]] or [[query-param|query params]], so it survives a reload and can be shared as a link. **Server state** belongs to the backend; the app only keeps a copy, for example with httpResource.

## Example

```ts
@Component({ ... })
export class ShopPage {
  readonly showFilters = signal(false); // LOCAL: this page only
  readonly cart = inject(CartStore); // SHARED: a root service
  readonly sort = input<string>(); // URL: ?sort=price (withComponentInputBinding)
  readonly products = httpResource<Product[]>(() => 'api/products'); // SERVER: a copy
}
```

## Key points

- **Measured in the demo:**

  | What                                                                          | Result                                                 |
  | ----------------------------------------------------------------------------- | ------------------------------------------------------ |
  | Local `signal(0)` in a component: click 3 times, destroy it, create a new one | before: "Likes: 3" · the new component: **"Likes: 0"** |
  | The same with the signal in a root service                                    | before: "Likes: 3" · the new component: **"Likes: 3"** |
  | Two components inject the service: click the first, read the second           | the second shows "Likes: 1"                            |
  | Two components, each with its own `httpResource(() => 'api/products')`        | "10 products" twice · **2 requests**                   |
  | Two components read one `httpResource` kept in a root service                 | "10 products" twice · **1 request**                    |
  | Open `/shop?sort=price`, then `/shop` (input bound from the URL)              | "Sorted by price" · then "Sorted by name"              |

- **Ask two questions** about each piece of state: _who needs it?_ (one component, a few, the whole app) and _how long must it live?_ (until the component goes, until reload, forever on the server).
- **Start local.** Move state up to a service only when a second component needs it. Most bugs come from state that is more global than it needs to be.
- **The URL is free state:** filters, sort order, the selected tab and the page number belong there. Reload, Back and a shared link all work without extra code.
- **Server state is a cache, not yours:** it can be stale, loading or failed. Keep it in one place (a service with a [[resource|resource]]) so two components don't fetch the same list twice.
- **Form state** (what the user is typing) is a fifth kind: it usually stays local in the form until submit.

## Say it like this

"I sort state by who needs it and how long it must live. Local state is a signal inside one component and dies with it. Shared state lives in a root service. Filters and sort order go in the URL, so reload and shared links work. Server data is only a cached copy, so I keep it in one service. In my demo, a local counter went from 3 back to 0 after re-creating the component, the service counter kept 3, and sharing one httpResource cut two requests to one."
