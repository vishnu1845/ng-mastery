## Definition

**`withInMemoryScrolling()`** controls scrolling after navigation. **`scrollPositionRestoration: 'enabled'`** scrolls new pages to the **top** and puts you back **where you were** on Back and Forward. **`anchorScrolling: 'enabled'`** scrolls to the element whose `id` matches the URL's **`#fragment`**, set with [[router-link|`routerLink`]] + **`fragment`**. Both are off by default.

## Example

```ts
// app.config.ts
provideRouter(
  routes,
  withInMemoryScrolling({
    scrollPositionRestoration: 'enabled', // new page: top; Back: where you were
    anchorScrolling: 'enabled', // /page#faq scrolls to id="faq"
  }),
);
```

```html
<a routerLink="." fragment="faq">FAQ</a>
<!-- /current-page#faq -->

<section id="faq">…</section>
```

```ts
// from code
this.router.navigate([], { relativeTo: this.route, fragment: 'faq' });

// keep the sticky header from covering the section
inject(ViewportScroller).setOffset([0, 72]);
```

## Key points

- **Measured in the demo** (this site enables both options, with an offset for its 56 px top bar):

  | Action                                       | Router's `Scroll` event | `window.scrollY` | Section's top           |
  | -------------------------------------------- | ----------------------- | ---------------- | ----------------------- |
  | click `#faq`                                 | anchor "#faq"           | 1887             | **72 px** (56 bar + 16) |
  | click `#pricing`                             | anchor "#pricing"       | 1367             | 72 px                   |
  | Back (to `#faq`)                             | **restore y 479**       | 479              | not at the top          |
  | click "Next page"                            | top of the page         | **0**            |                         |
  | Back                                         | restore y 479           | 479              |                         |
  | `router.navigate([], { fragment: 'intro' })` | anchor "#intro"         | 847              | 72 px                   |

- **Back restores the position you left from, not the anchor.** The link was at y 479 when it was clicked, so Back to `#faq` went to 479, not to the FAQ section. The router saves the scroll position at each `NavigationStart`.
- **`setOffset()`** keeps a sticky header from covering the target: Angular scrolls with `window.scrollTo`, so CSS `scroll-margin-top` is ignored. This site's offset is the top bar's height + 16 px, which is why sections stopped at 72 px.
- **`scrollPositionRestoration: 'top'`** always goes to the top, even on Back.
- **Pages that load data later** may not be tall enough yet when Back restores. Listen to the `Scroll` event and call `viewportScroller.scrollToPosition()` after the data arrives.
- **Changing only the fragment is a real navigation** with its own history entry: Back from `#pricing` returned to `#faq`.

## Say it like this

"withInMemoryScrolling controls scrolling after navigation. scrollPositionRestoration enabled scrolls new pages to the top and restores the old position on Back. anchorScrolling enabled scrolls to the element whose id matches the URL fragment, which I set with routerLink plus fragment. In my demo, a new page started at 0, and Back returned to y 479, where I had clicked, not to the anchor. Because Angular scrolls with window.scrollTo, I set ViewportScroller.setOffset so sections stop below the sticky header."
