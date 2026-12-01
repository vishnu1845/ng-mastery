## Definition

**Routing** lets a single-page app show different pages for different URLs **without reloading**. You list **[[route|routes]]** (a URL path and the [[component|component]] for it) and register them with **`provideRouter(routes)`**. **`<router-outlet />`** marks where the matching page appears, and **`routerLink`** makes links that change the URL and swap the page, while the app keeps running.

## Example

```ts
// app.routes.ts
export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'products', component: ProductsPage },
  { path: 'about', component: AboutPage },
];

// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

```html
<!-- app.html -->
<nav>
  <a routerLink="/">Home</a>
  <a routerLink="/products">Products</a>
  <a routerLink="/about">About</a>
</nav>
<router-outlet />
```

## Key points

- **Measured in the demo**, clicking Products, About, Home, then Back:

  | What happened         | Page loaded at          | Router navigations | Pages created                     |
  | --------------------- | ----------------------- | ------------------ | --------------------------------- |
  | open the lesson       | 01:21:46.421            | 0                  | Home 1                            |
  | 3 `routerLink` clicks | **01:21:46.421** (same) | 3                  | Home 2, Products 1, About 1       |
  | browser Back          | same                    | 4                  | About 2                           |
  | the plain `href` link | **01:21:49.249** (new)  | 0                  | About 1 (everything started over) |

  `routerLink` never reloaded the page. The plain `<a href>` downloaded and started the whole app again, and all counters were lost.

- **Each navigation creates a new page component and destroys the old one.** Home was created twice: leaving a page destroys it.
- **The page goes next to the outlet, not inside it.** In a test app, `HomePage` was rendered as `<app-home>` right after `<router-outlet>`, which had 0 children.
- **No matching route is an error:** with only `home` defined, `navigateByUrl('/shop')` threw **NG04002** "Cannot match any routes. URL Segment: 'shop'" (production: just "NG04002: 'shop'"). Add a `**` route (lesson "Redirects & the 404 page").
- **Routes are matched top to bottom**, and paths have **no leading slash** (`'products'`, not `'/products'`).
- **`routerLink`** takes a string (`"/products"`) or an array (`['/products', id]`). Without a leading `/`, it is relative to the current route.

## Say it like this

"Routing lets a single-page app show different pages for different URLs without reloading. I define routes, a path plus a component, and register them with provideRouter. router-outlet marks where the page appears, and routerLink changes the URL without a reload. In my demo, three routerLink clicks kept the same page-load time, but a plain href reloaded the whole app and reset everything. Each navigation creates the new page and destroys the old one, and a URL with no matching route throws NG04002."
