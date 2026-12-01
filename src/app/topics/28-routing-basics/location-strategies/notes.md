## Definition

A **location strategy** decides how the router writes URLs. **`PathLocationStrategy`** (the default) uses normal paths like `/products/2`, with the HTML5 History API. **`HashLocationStrategy`** (`withHashLocation()`) puts the [[route|route]] after a `#`: `/#/products/2`. **`<base href>`** tells the router where the app lives, and is added to the start of every link.

## Example

```ts
// DEFAULT: path URLs, /products/2
provideRouter(routes);

// HASH URLs: /#/products/2
provideRouter(routes, withHashLocation());
```

```html
<!-- index.html: the app is served from the site root -->
<base href="/" />

<!-- or from a sub-folder, e.g. https://example.com/shop/ -->
<base href="/shop/" />
```

```bash
ng build --base-href /shop/
```

## Key points

- **Measured in the demo:** the same `<a routerLink="/products/2">` in three test apps, rendered and clicked:

  | Setup                   | `href`             | Address bar        |
  | ----------------------- | ------------------ | ------------------ |
  | `provideRouter(routes)` | `/products/2`      | `/products/2`      |
  | `withHashLocation()`    | `#/products/2`     | `/#/products/2`    |
  | `<base href="/shop/">`  | `/shop/products/2` | `/shop/products/2` |

- **What the server sees** (measured on this site):

  | Request                                        | Result                                                |
  | ---------------------------------------------- | ----------------------------------------------------- |
  | `fetch('/routing-basics/location-strategies')` | 200, the app's HTML: the server knows the deep link   |
  | `fetch('/demo-data/users.json#/products/2')`   | the server was asked for `/demo-data/users.json` only |

- **Why path URLs need server setup:** on a reload, the browser asks the server for `/products/2`. The server must answer with `index.html` (a "fallback" or rewrite rule), or [[ssr|SSR]]. Without it, reloads and shared links give a server 404.
- **Why hash URLs need none:** everything after `#` stays in the browser. The server always gets `/`, so any static host works. The cost: uglier URLs, `#fragment` anchors become awkward, and SSR can't see the route.
- **This site** uses path URLs with `<base href="/">`, and SSR/[[prerendering|prerendering]] answers every deep link.
- **Use path URLs by default.** Hash URLs only for hosts you can't configure, or an app embedded in another site's page.

## Say it like this

"The location strategy decides how URLs look. The default, PathLocationStrategy, gives normal paths like /products/2. HashLocationStrategy, with withHashLocation, gives /#/products/2. In my demo, the same routerLink rendered those two hrefs, and with base href /shop/ it became /shop/products/2. Path URLs need the server to answer every deep link with index.html, because a reload asks the server for that path. Hash URLs don't, because the part after # never reaches the server, which I measured with fetch."
