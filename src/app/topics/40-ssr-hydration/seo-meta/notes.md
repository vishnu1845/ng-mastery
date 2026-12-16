## Definition

Search engines and link previews (Slack, X, WhatsApp) read the page's **`<head>`**: the `<title>`, `<meta name="description">`, Open Graph tags like `og:title`, and the **canonical link** (the one true URL of a page). Angular sets them with the **`Title`** and **`Meta`** [[service|services]] from `@angular/platform-browser`, and a [[route|route]]'s **`title`** (a string or a [[resolver|resolver]] function) goes through the app's `TitleStrategy`. With [[ssr|SSR]] or SSG these tags are already **in the HTML** the bot downloads, which is the whole point: many bots don't run JavaScript.

## Example

```ts
// the route: the title comes from a resolver function
{ path: 'products/:id', component: SeoProduct, title: (route) => PRODUCTS[route.paramMap.get('id')!].name },

// the page: description, Open Graph and canonical link
meta.updateTag({ name: 'description', content: product.blurb });
meta.updateTag({ property: 'og:title', content: product.name });
const link = document.head.querySelector('link[rel=canonical]') ?? document.createElement('link');
link.setAttribute('rel', 'canonical');
link.setAttribute('href', `${document.location.origin}/products/${id}`);
document.head.appendChild(link); // appendChild: the server DOM has no append()
```

## Key points

- **Measured in the demo:**

  | What                                                       | Result                                                                                            |
  | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
  | The server HTML of `products/2`                            | `<title>` "Mouse \| NgMastery" · its description · `og:title` "Mouse" · canonical `/…/products/2` |
  | `<meta name="description">` tags in that HTML              | **1**: `updateTag()` replaced the one from `index.html`                                           |
  | Navigate to `products/1`, then `products/3` in the browser | title "Monitor \| NgMastery" · its description · **1 canonical link**                             |
  | Then leave the product page                                | the product's tags are gone · the site's own tags for the lesson are back · **1 canonical link**  |
  | `addTag()` twice vs `updateTag()` twice                    | **2 tags** vs 1 tag                                                                               |
  | `Title.getTitle()` on this lesson                          | "SEO: Title, Meta and canonical links \| SSR, SSG & Hydration \| NgMastery"                       |

- **`updateTag()` over `addTag()`:** `addTag()` always adds, so a page that runs it twice (or a site default plus a page tag) ends with duplicates. `updateTag()` changes the tag if it exists and adds it if not.
- **The router reuses the [[component|component]]** when only `:id` changes, so set the tags from the `paramMap` stream (or a [[signal|signal]]), not just once in the constructor.
- **Clean up on destroy:** tags you set stay after the page is gone. Restore the defaults in `DestroyRef.onDestroy()`.
- **One place for the whole site:** this site sets the description, `og:title` and canonical link of every page in its `TitleStrategy`, which runs after each navigation. A page that sets its own tags (the product page here) marks its route with `data: { ownMeta: true }`, and the strategy leaves it alone.
- **`Meta` has no API for `<link>`.** Use `inject(DOCUMENT)` and plain [[dom|DOM]] calls; the server's DOM is limited (measured: `append()` threw there, so the canonical link was missing until it used `appendChild()`).
- **Titles belong on routes:** a route `title` works for SSR, client navigation and screen readers, and a custom `TitleStrategy` adds the " \| Site" suffix in one place.

## Say it like this

**Q: How do you handle SEO in Angular?**

"I set the page title on the route, and the description and Open Graph tags with the Meta service's updateTag, which never duplicates tags. The canonical link uses the injected DOCUMENT. With SSR or prerendering, all of it is in the HTML, so search engines and link previews can read it."
