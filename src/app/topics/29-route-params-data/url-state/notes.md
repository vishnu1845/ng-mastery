## Definition

Putting a page's **state in the URL** means its filters, search text and page number live in **[[query-param|query params]]**, not only in [[component|component]] fields. The component **reads** them as inputs, **writes** changes back with `router.navigate()`, and loads data from them. Then a reload, a bookmark or a shared link reopens **exactly the same view**, and Back undoes the last filter.

## Example

```ts
export class ProductSearch {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // READ: ?q=phone&category=phones&page=2
  readonly q = input('', { transform: (value: string | undefined) => value ?? '' });
  readonly category = input('', { transform: (value: string | undefined) => value ?? '' });
  readonly page = input(1, { transform: (value: unknown) => numberAttribute(value, 1) });

  // LOAD: follows the URL
  readonly products = httpResource<Product[]>(() => ({
    url: 'api/products',
    params: { q: this.q(), category: this.category(), page: this.page(), limit: 2 },
  }));

  // WRITE: typing replaces the history entry, a filter adds one
  search(q: string): void {
    this.update({ q: q || null, page: null }, true);
  }

  filter(category: string): void {
    this.update({ category: category || null, page: null });
  }

  private update(queryParams: Params, replaceUrl = false): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl,
    });
  }
}
```

## Key points

- **Measured in the demo:**

  | Action             | URL                        | Shown                              | History entries added |
  | ------------------ | -------------------------- | ---------------------------------- | --------------------- |
  | type "phone"       | `?q=phone`                 | 3 products, 2 pages                | **0** (5 navigations) |
  | clear the search   | (no query)                 | 10 products                        | 0                     |
  | category "laptops" | `?category=laptops`        | 3 products                         | 1                     |
  | Next               | `?category=laptops&page=2` | USB-C Dock                         | 2                     |
  | **reload**         | `?category=laptops&page=2` | USB-C Dock, select still "laptops" | –                     |
  | Back               | `?category=laptops`        | page 1                             | –                     |
  | Back               | (no query)                 | all products                       | –                     |

- **One source of truth.** The inputs come from the URL and the controls only write to the URL; nothing is kept twice, so the two can't disagree.
- **`replaceUrl` for typing**, so five keystrokes don't need five Back presses. Filters and pages add entries, so Back steps through them.
- **Reset `page` when a filter changes** (`page: null`), or page 3 of a filter with 1 page shows nothing.
- **Leave defaults out of the URL** (`page: null` for page 1, `null` for an empty search), so URLs stay short and equal views have equal URLs.
- **Debounce if typing costs too much:** every keystroke here was a navigation and a request (`httpResource` cancels the old ones). `debounced()` (topic 25) or RxJS `debounceTime` reduces that.

## Say it like this

"For list pages I keep the state in the URL: search, filters and page are query params. The component reads them as inputs, writes changes back with router.navigate and queryParamsHandling merge, and loads data with httpResource from those inputs. Then reload, bookmarks and shared links show the same view, and Back undoes a filter. In my demo, typing used replaceUrl, so five keystrokes added no history entries, while a category and a page added one each, and a reload kept page 2 of laptops."
