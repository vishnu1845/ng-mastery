## Definition

**Query params** are the optional `key=value` pairs after the **`?`** in a URL: `/products?category=audio&page=2`. They don't take part in [[route|route]] matching, so they suit **filters, sorting, paging and search**. A **fragment** is the part after **`#`**, usually a section of the page. Both are set with **`[queryParams]`** and **`fragment`** on a [[router-link|`routerLink`]], or in `navigate()`.

## Example

```html
<!-- replaces all query params -->
<a routerLink="/products" [queryParams]="{ category: 'audio' }">Audio</a>

<!-- keeps the others, changes page -->
<a routerLink="." [queryParams]="{ page: 2 }" queryParamsHandling="merge">Next</a>

<!-- null removes a param -->
<a routerLink="." [queryParams]="{ category: null }" queryParamsHandling="merge">All</a>

<a routerLink="." fragment="reviews">Reviews</a>
```

```ts
export class ProductList {
  // ?category=audio&page=2, bound by name
  readonly category = input<string>();
  readonly page = input(1, { transform: (value: unknown) => numberAttribute(value, 1) });
}
```

## Key points

- **Measured in the demo**, clicking the links in order:

  | Link                                 | URL after                       | Inputs              |
  | ------------------------------------ | ------------------------------- | ------------------- |
  | `category=audio`                     | `?category=audio`               | `"audio"`, page 1   |
  | `page 2` with `merge`                | `?category=audio&page=2`        | `"audio"`, page 2   |
  | `category=laptops`                   | `?category=laptops` (page gone) | `"laptops"`, page 1 |
  | `page 2` without merge               | `?page=2` (**category gone**)   | `undefined`, page 2 |
  | `{ category: null }` with `merge`    | `?page=2`                       | `undefined`, page 2 |
  | `fragment="reviews"` with `preserve` | `?page=2#reviews`               | kept                |

- **`queryParamsHandling`:** `''` (default) replaces them all, **`'merge'`** keeps the others and changes yours, **`'preserve'`** keeps the current ones exactly. Without merge, every link wipes the other filters.
- **Values, measured in a test app:**

  | URL or call                                                            | Result                                    |
  | ---------------------------------------------------------------------- | ----------------------------------------- |
  | `?tag=new&tag=sale`: `get('tag')` · `getAll('tag')`                    | `"new"` · `["new", "sale"]`               |
  | `?page=2&inStock`: `get('page')` · `get('inStock')` · `get('sort')`    | `"2"` · `""` · `null`                     |
  | `queryParams: { page: 2, sort: null, q: undefined, tags: ['a', 'b'] }` | `?page=2&tags=a&tags=b`                   |
  | `navigateByUrl('/shop?q=a b&city=Pune')`                               | `?q=a%20b&city=Pune`, still the shop page |

  Every value is a **string** (or `null` when missing); `null` and `undefined` remove a key; arrays repeat it.

- **Query params belong to the whole URL**, not one route: every route on the page can read them.
- **Changing only query params reuses the page [[component|component]].** The inputs update; the constructor doesn't run again.

## Say it like this

**Q: What is the difference between path params and query params?**

"Path params identify the resource and are part of route matching, like users/2. Query params are optional key-value pairs after the question mark, like ?page=2, so I use them for filters, sorting and paging. With queryParamsHandling merge, a link keeps the other query params. Every value is a string."
