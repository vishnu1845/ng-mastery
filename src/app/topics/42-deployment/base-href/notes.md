## Definition

The **base href** is the folder an app is served from. It is the `<base href="/">` tag in `index.html`, and the browser resolves every relative URL against it: the build's `main.js`, `styles.css` and `media/` files. The Angular router also reads it, so links and the address bar include the folder. Deploying to `https://example.com/shop/` needs `<base href="/shop/">`: set it with `ng build --base-href /shop/` or the `baseHref` option. `APP_BASE_HREF` sets the router's base in code instead of reading the tag.

## Example

```bash
ng build --base-href /shop/
```

```html
<!-- dist/…/browser/index.html after that build -->
<base href="/shop/" />
<script src="main-VVJLYFKC.js" type="module"></script>
```

## Key points

- **Measured in the demo:**

  | Measured                                                  | Result                                                                           |
  | --------------------------------------------------------- | -------------------------------------------------------------------------------- |
  | This page's `<base href>`                                 | `"/"`, `document.baseURI` path `/`                                               |
  | `PlatformLocation.getBaseHrefFromDOM()` · `APP_BASE_HREF` | `"/"` · not provided: the router reads the tag                                   |
  | An app with `APP_BASE_HREF: '/shop/'`: two routerLinks    | `/shop/cart` · `/shop/products/42`                                               |
  | Its `prepareExternalUrl('/cart')` and its address bar     | `/shop/cart` · `/shop/cart`                                                      |
  | `withHashLocation()`                                      | links `#/cart`, address `/#/cart`: the server sees only `/`                      |
  | `media/logo.svg` on the page `/shop/products/42`          | with the base: `/shop/media/logo.svg` · without: `/shop/products/media/logo.svg` |

- **Routes stay the same.** Write `routerLink="/cart"`; Angular adds the base. Never hard-code the folder in [[route|routes]].
- **The trailing slash matters.** `--base-href /shop` (no slash) makes the browser treat `shop` as a file and resolve `main.js` to `/main.js`.
- **Without a matching base,** [[deep-link|deep links]] break: the browser asks for files under the page's own folder and gets 404s (or HTML from an [[spa-fallback|SPA fallback]]).
- **Hash routing** (`withHashLocation()`) puts the route after `#`. The server only ever sees `/`, so it needs no fallback rule, but URLs look old-fashioned and [[ssr|SSR]] cannot see the route.
- `deployUrl` is a different option: a base for the script and style files only, for when they live on a CDN and the pages do not. Most apps never need it.
- For an app that does not know its folder at build time, `<base href="./">` works only for the first page: deep links need the real folder.

## Say it like this

"The base href is the folder the app is served from, set by the base tag in index.html. The browser resolves every relative file URL against it, and the router adds it to links and the address bar. To deploy under a sub-folder I build with base-href /shop/ with the trailing slash. In the demo, an app with the base /shop/ rendered routerLink /cart as /shop/cart and navigated there, and a relative logo URL on a deep page resolved to the wrong folder without the base tag."
