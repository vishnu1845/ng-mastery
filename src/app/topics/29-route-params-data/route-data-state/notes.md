## Definition

Route **`data`** is a fixed object you attach to a [[route|route]] in the config, like `{ breadcrumb: 'Orders' }` or `{ role: 'admin' }`, for things the route **is**: a breadcrumb label, a page type, a required permission. Navigation **`state`** is data you pass **with one navigation**, `navigate([...], { state: {...} })`, without putting it in the URL, for example where the user came from.

## Example

```ts
export const routes: Routes = [
  {
    path: 'orders',
    data: { breadcrumb: 'Orders' },
    children: [{ path: ':id', component: OrderPage, data: { breadcrumb: 'Order' } }],
  },
];
```

```ts
// CHECKOUT: hand some state to the next page
this.router.navigate(['/orders', 7], { state: { from: 'checkout', total: 499 } });

// ORDER PAGE
export class OrderPage {
  readonly breadcrumb = input<string>(); // from data (withComponentInputBinding)

  // only there during this navigation: read it in the constructor
  readonly state = inject(Router).currentNavigation()?.extras.state;
}
```

## Key points

- **Measured in the demo** (`navigation state` = `currentNavigation()?.extras.state`, read in the constructor):

  | How orders/7 was opened             | `data.breadcrumb` | navigation state    | `history.state.from` |
  | ----------------------------------- | ----------------- | ------------------- | -------------------- |
  | "Place order" (navigate with state) | "Order"           | from checkout, ₹499 | checkout             |
  | then **reload**                     | "Order"           | **none**            | checkout             |
  | a plain `routerLink`                | "Order"           | none                | none                 |
  | **Back** to the checkout entry      | "Order"           | from checkout, ₹499 | checkout             |
  | a new tab with the same URL         | "Order"           | none                | none                 |

- **State lives in the browser's history entry** (`history.state`), not in the URL. Back restored it; a reload kept `history.state` but Angular didn't pass it as navigation state; a link or a new tab had none. So treat it as a nice extra: the page must still work without it.
- **Data is always there**, from any link, reload or tab, because it's part of the config.
- **Breadcrumbs from data:** the demo walked the open routes from the root and kept each one's own `data.breadcrumb`: "Orders › Order". Read `route.routeConfig?.data` for a route's own data; `route.data` also contains what it inherited (lesson "Params inheritance").
- **Read data** as an input, `route.data` ([[observable|Observable]]) or `route.snapshot.data`. Resolvers add data that's loaded before the page opens (topic 31).
- **Don't put secrets or big objects in state**: it's stored in the browser's history and has a size limit.

## Say it like this

"Route data is a fixed object in the route config, for what the route is, like a breadcrumb label or a required role. Navigation state is data passed with one navigation, outside the URL, like where the user came from. In my demo the order page got the checkout state and Back brought it back, but after a reload Angular no longer gave it to me, and a link or a new tab had none. So state is a nice extra; the page must work without it."
