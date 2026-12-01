## Definition

**`routerLinkActive`** adds CSS classes to a link (or any element around links) while its **[[router-link|`routerLink`]]'s URL is active**, so the menu can highlight the open page. By default a link is active when its URL is a **prefix** of the current URL; **`[routerLinkActiveOptions]="{ exact: true }"`** needs a full match. **`isActive()`** (Angular 21.1+) gives the same check as a **[[signal|signal]]** you can use anywhere.

## Example

```html
<nav>
  <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
  <a routerLink="/products" routerLinkActive="active" ariaCurrentWhenActive="page">Products</a>
</nav>
```

```ts
import { isActive, Router } from '@angular/router';

export class Toolbar {
  private readonly router = inject(Router);

  // true on /products and /products/2
  readonly inProducts = isActive('/products', this.router);
}
```

## Key points

- **Measured in the demo:**

  | Current page  | Home | Home (exact) | Products | Product 2 | `isActive('…/products')` | with `paths: 'exact'` |
  | ------------- | ---- | ------------ | -------- | --------- | ------------------------ | --------------------- |
  | home          | ✅   | ✅           |          |           | false                    | false                 |
  | `/products`   | ✅   |              | ✅       |           | true                     | true                  |
  | `/products/2` | ✅   |              | ✅       | ✅        | true                     | **false**             |

- **The Home trap:** a link to `/` (or to a parent) is a prefix of **every** URL, so without `exact: true` it stays highlighted on every page.
- **`ariaCurrentWhenActive="page"`** adds `aria-current="page"` to the active link, so screen readers announce it. The demo's active links had it; the inactive ones didn't.
- **Several classes:** `routerLinkActive="active bold"`, or an array. Put it on a parent element (an `<li>`) and it is active when any link inside is.
- **`isActive(url, router, matchOptions?)`** returns `Signal<boolean>`. It replaces `router.isActive()`, deprecated in 21.1. Its defaults are the same as a non-exact link: `paths: 'subset'`, `queryParams: 'subset'`.

## Say it like this

"routerLinkActive adds a class to a link while its URL is active, so the menu highlights the open page. By default it's a prefix match, so in my demo the Home link stayed active on every page; exact: true fixed that. Products stayed active on products/2 for the same reason, which is usually what you want for a section. I add ariaCurrentWhenActive for screen readers. In code I use the isActive function, which returns a signal; router.isActive is deprecated since 21.1."
