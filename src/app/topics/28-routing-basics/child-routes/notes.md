## Definition

**Child [[route|routes]]** (nested routes) are routes inside a route's **`children`** array. The parent [[component|component]] shows its own layout (a menu, a header) and has its **own [[router-outlet|`<router-outlet />`]]**, where the matching child page appears. The URL is the parent's path plus the child's: `products` + `:id` = `/products/2`.

## Example

```ts
export const routes: Routes = [
  { path: '', component: HomePage },
  {
    path: 'products',
    component: ProductsShell, // its template has <router-outlet />
    children: [
      { path: '', component: PickOnePage }, // /products
      { path: ':id', component: ProductPage }, // /products/2
    ],
  },
];
```

```html
<!-- products-shell.html -->
<h2>Products</h2>
<a routerLink="1">Product 1</a>
<!-- relative: /products/1 -->
<a routerLink="..">Back to home</a>
<router-outlet />
```

## Key points

- **Measured in the demo**, opening Products, then Product 1, 2, 3, then Home:

  | Page              | Created                        | Destroyed                |
  | ----------------- | ------------------------------ | ------------------------ |
  | Products (parent) | **1** (stayed for all 4 pages) | 1, when going back home  |
  | Pick a product    | 1                              | 1, when Product 1 opened |
  | Product           | **1** for products 1, 2 and 3  | 1, when going back home  |

- **The parent stays** while you move between its children: only its outlet changes.
- **The same child is reused when only a param changes.** Products 1, 2 and 3 were all "instance #1": Angular kept the component and gave it the new `id`. So read params as an input or an [[observable|Observable]], not once in the constructor (topic 29).
- **Relative links in a child** resolve from that route: `routerLink="1"` in the shell went to `products/1`, and `".."` went back to the parent's parent.
- **Measured in a test app:**

  | Routes                                                      | Navigate to `/shop/item`                                                                  |
  | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
  | `ShopPage` has **no** `<router-outlet>`                     | returned `true`, screen shows only "Shop page": the child had nowhere to go, **no error** |
  | parent with **no component** (`{ path: 'shop', children }`) | returned `true`, shows "Home page": children render in the outlet above                   |

- **Componentless parents** group routes under one path, often to share guards, resolvers, [[provider|providers]] or [[lazy-loading|lazy loading]] (topics 30 and 31).

## Say it like this

"Child routes sit in a route's children array. The parent component has its own router-outlet, and the child page appears there, so the URL is the parent's path plus the child's. In my demo, the Products parent was created once and stayed while I opened products 1, 2 and 3, and even the product page was reused, so I must read the id reactively. A parent without a router-outlet gave no error; the child simply didn't show. A parent with no component just groups routes."
