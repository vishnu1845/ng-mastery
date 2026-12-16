## Definition

**[[pagination]]** asks the server for one page at a time (`?page=2&limit=4`) and shows numbered buttons; the server sends the **total count** (here in an `X-Total-Count` header) so you know how many pages there are. **[[infinite-scroll]]** loads the next page and **appends** it when the user nears the end, usually with an **[[intersection-observer]]** that watches a marker under the list. With [[signal|signals]], pagination is one [[http-resource|`httpResource`]] that reads a `page` signal: change the page and it fetches again, cancelling the old request.

## Example

```ts
readonly page = signal(1);
readonly products = httpResource<Product[]>(() => ({
  url: 'api/products',
  params: { page: this.page(), limit: 4 },
}));
/** The last total the server sent: kept while the next page loads. */
readonly total = linkedSignal<string | null | undefined, number>({
  source: () => this.products.headers()?.get('X-Total-Count'),
  computation: (header, previous) => (header ? Number(header) : (previous?.value ?? 0)),
});
readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / 4)));
```

```ts
// Infinite scroll: one request at a time, none after the end
async loadMore() {
  if (this.loading() || this.done()) return;
  this.loading.set(true);
  try {
    const response = await firstValueFrom(
      this.http.get<Product[]>('api/products', {
        params: { page: this.pagesLoaded() + 1, limit: 4 },
        observe: 'response',
      }),
    );
    this.pagesLoaded.update((count) => count + 1);
    this.items.update((list) => [...list, ...(response.body ?? [])]);
    this.total.set(Number(response.headers.get('X-Total-Count')));
  } finally {
    this.loading.set(false);
  }
}
```

## Key points

- **Measured in the demo** (10 products, 4 per page):

  | Measured                                                  | Result                                                                                                                       |
  | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
  | `httpResource`, page 1                                    | 4 products · total 10 → 3 pages · `GET api/products?page=1&limit=4`                                                          |
  | `page.set(3)`                                             | Fitness Band, USB-C Dock (2 rows) · Next disabled                                                                            |
  | `page.set(2)`, read before the 300 ms answer              | status loading · `value()` undefined · pages still 3 (the [[linked-signal\|`linkedSignal`]] kept it) → then resolved, 4 rows |
  | Infinite list: `loadMore()` three times                   | items 4 → 8 → 10 · done · pages 1, 2, 3 requested                                                                            |
  | `loadMore()` again after the last page                    | still 3 requests · 10 items                                                                                                  |
  | The observer fires twice at once                          | 1 request · 4 items (the loading guard)                                                                                      |
  | Product 2 deleted on the server after page 1, then page 2 | on screen: 1, 2, 3, 4, 6, 7, 8, 9 · **product 5 is never shown**                                                             |

- **`httpResource` drops the old value while loading.** `value()` was undefined during the page change, so the total would flash to 0 and the buttons would jump. The `linkedSignal` keeps the last total; keep the old rows too (or dim them) for a calm UI.
- **Guard `loadMore()`.** An `IntersectionObserver` can fire again before the answer arrives. Without the `loading` check you load the same page twice; without the `done` check you keep asking after the end.
- **Re-observe after each load.** It reports **changes** only: if the marker is still visible after a short page, it won't fire again on its own.
- **Offset paging skips rows** when data changes between pages: a deletion moved product 5 onto page 1, which was already loaded, so it was never shown. **Cursor paging** (`?after=4`) asks for "rows after the last one I have" and doesn't skip. Say this in interviews; it's the senior answer.
- **Pages vs infinite scroll:** pages are better for finding a place again, sharing a link (`?page=3` as a [[query-param]]) and footers; infinite scroll suits feeds. Long infinite lists also need [[virtual-scroll|virtual scrolling]] so the [[dom|DOM]] doesn't grow forever.
- **Accessibility:** mark the current page with `aria-current="page"`; give infinite lists a "Load more" button as a fallback for keyboard users.

## Say it like this

"For pagination I keep a page signal and an httpResource that reads it, so changing the page fetches again and cancels the old request. The server sends the total in a header and a linkedSignal keeps the last total while the next page loads, so the buttons don't jump. Infinite scroll uses an IntersectionObserver on a marker with a loading guard. In the demo, two observer calls sent one request, and deleting product two between pages meant product five was never shown, which is why cursor paging is safer."
