## Definition

To navigate from code, inject the **`Router`**. **`navigate(commands, extras)`** builds the URL from an **array of segments** and is **absolute unless you pass `relativeTo`**. **`navigateByUrl(url)`** takes a **whole URL string**. Both return a **`Promise<boolean>`**: `true` when the navigation finished, `false` when it was skipped or cancelled.

## Example

```ts
export class ProductList {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  open(id: number): void {
    // SEGMENTS: /products/7?tab=reviews
    this.router.navigate(['/products', id], { queryParams: { tab: 'reviews' } });
  }

  openRelative(id: number): void {
    // RELATIVE to this page's route
    this.router.navigate([id], { relativeTo: this.route });
  }

  logout(): void {
    // A WHOLE URL, and replace the history entry (Back won't return here)
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
```

## Key points

- **Measured in the demo** (the lesson's own pages):

  | Call                                                                            | Address bar                      | Returned | History entries |
  | ------------------------------------------------------------------------------- | -------------------------------- | -------- | --------------- |
  | `navigate(['products', 2], { relativeTo: route })`                              | `…/navigate/products/2`          | true     | +1              |
  | `navigate(['products'], { relativeTo: route, queryParams: { sort: 'price' } })` | `…/navigate/products?sort=price` | true     | +1              |
  | `navigateByUrl('/routing-basics/navigate/about')`                               | `…/navigate/about`               | true     | +1              |
  | `navigate(['.'], { relativeTo: route, replaceUrl: true })`                      | `…/navigate`                     | true     | **+0**          |
  | `navigate(['about'], { relativeTo: route, skipLocationChange: true })`          | `…/navigate` (**unchanged**)     | true     | **+0**          |

  With `skipLocationChange`, the page showed About and `router.url` was `…/navigate/about`, but the address bar didn't change.

- **Absolute or relative?** A test app on `/shop`:

  | Call                                            | Landed on                   |
  | ----------------------------------------------- | --------------------------- |
  | `navigate(['home'])`                            | `/home`                     |
  | `navigate(['home'], { relativeTo: shopRoute })` | `/shop/home`                |
  | `navigateByUrl('home')`                         | `/home`                     |
  | `navigateByUrl('/shop')` (the current URL)      | `/shop`, returned **false** |

  `navigate()` without `relativeTo` starts from the root, even from a child page. `navigateByUrl()` is always absolute. Navigating to the URL you're already on is skipped and returns `false`.

- **Which one?** `navigate()` when you build the URL from parts (ids, relative paths). `navigateByUrl()` when you already have the full URL (a `returnUrl` from the login page).
- **Extras:** `queryParams`, `fragment`, `queryParamsHandling: 'merge'`, `replaceUrl`, `skipLocationChange`, `state` (data passed without the URL, topic 11).

## Say it like this

"I inject the Router. navigate takes an array of segments and is absolute unless I pass relativeTo; navigateByUrl takes a whole URL string and is always absolute. Both return a promise of a boolean. In my demo, navigate without relativeTo from a /shop page went to /home, with relativeTo it went to /shop/home. replaceUrl replaced the history entry instead of adding one, and skipLocationChange showed the page but left the address bar alone. Navigating to the current URL returned false."
