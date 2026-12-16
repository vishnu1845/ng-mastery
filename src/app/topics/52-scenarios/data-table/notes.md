## Definition

A **data table** with **filter, sort and pages** is a chain of **[[computed]] [[signal|signals]]**: `filtered` reads the rows and the filter text, `sorted` reads `filtered` and the sort, and `visible` slices one page out of `sorted`. Each step re-runs only when something it reads changes ([[memoization]]), so turning a page doesn't filter or sort again. The current page is a **[[linked-signal|`linkedSignal`]]** that goes back to page 1 whenever the filter or sort changes, but can still be set by the page buttons.

## Example

```ts
readonly users = input<User[]>([]);
readonly filter = signal('');
readonly sort = signal<Sort>({ key: 'name', direction: 'asc' });

readonly filtered = computed(() => {
  const term = this.filter().trim().toLowerCase();
  return term
    ? this.users().filter((user) =>
        [user.name, user.role, user.city].some((value) => value.toLowerCase().includes(term)),
      )
    : this.users();
});

readonly sorted = computed(() => {
  const { key, direction } = this.sort();
  const sign = direction === 'asc' ? 1 : -1;
  return [...this.filtered()].sort((a, b) => sign * a[key].localeCompare(b[key])); // a copy
});

/** Back to page 1 whenever the filter or the sort changes; set freely otherwise. */
readonly page = linkedSignal({ source: () => [this.filter(), this.sort()], computation: () => 1 });

readonly visible = computed(() => {
  const start = (this.page() - 1) * 3;
  return this.sorted().slice(start, start + 3);
});
```

```html
<th [attr.aria-sort]="ariaSort('name')">
  <button type="button" (click)="toggleSort('name')">Name</button>
</th>
```

## Key points

- **Measured in the demo** (8 users, 3 per page):

  | Measured                          | Result                                                   |
  | --------------------------------- | -------------------------------------------------------- |
  | At the start: by name, ascending  | Edward, Erza, Hinata · page 1 of 3                       |
  | `toggleSort('name')` again        | Sakura, Nezuko, Naruto · descending                      |
  | `toggleSort('city')`              | Ahmedabad (Edward), Bengaluru (Naruto), Chennai (Hinata) |
  | `filter.set('editor')`            | 3 rows: Edward, Hinata, Sakura · 1 page                  |
  | On page 3, then `filter.set('a')` | page 3 → 1 (the `linkedSignal` reset it) · 8 rows        |
  | Read the page, then `page.set(2)` | filter ran **0** times · sort **0** · slice **1**        |
  | `filter.set(' PUNE ')`            | 1 row: Itachi Uchiha (trim and lower case)               |

- **Order the steps from biggest cut to smallest:** filter first (fewer rows to sort), then sort, then slice the page. The count shows the payoff: a page change ran only the slice.
- **Sort a copy.** `Array.prototype.sort` sorts **in place**; sorting `this.filtered()` directly would change the array another computed already returned. `[...rows].sort()` or `toSorted()`.
- **Reset the page with `linkedSignal`,** not an [[effect]] that writes `page.set(1)`. Without the reset, filtering on page 3 can leave you on an empty page.
- **`localeCompare`** sorts text the way people expect (accents, case); for numbers and dates compare values instead.
- **Accessibility:** put the sort on a `<button>` inside the `<th>`, and set `aria-sort="ascending" | "descending"` on the sorted column only.
- **Big data goes to the server.** For thousands of rows send `?q=&sort=&page=` and let the API do it (see the [[pagination|pagination]] lesson); [[debouncing|debounce]] the filter input (see the search lesson). [[angular-material|Angular Material]]'s table with `MatSort` and `MatPaginator` covers the same features.
- **State in the URL** (`?sort=city&page=2` as [[query-param|query params]]) makes the table shareable and survives a reload.

## Say it like this

"I build the table as a chain of computed signals: filtered reads the rows and filter text, sorted copies and sorts that, and visible slices one page. Each step re-runs only when what it reads changes. The page is a linkedSignal that resets to one when the filter or sort changes but can still be set by the buttons. I sort a copy because sort works in place. In the demo, changing the page ran only the slice, with zero filter and zero sort runs."
