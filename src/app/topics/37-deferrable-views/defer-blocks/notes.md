## Definition

A **`@defer` block** wraps part of a [[template|template]] and **lazy-loads** it. The compiler moves the [[component|components]], [[directive|directives]] and [[pipe|pipes]] used only inside the block into a separate [[chunk|chunk]], and Angular downloads that chunk when the block's **[[defer-trigger|trigger]]** fires. Until then it shows the optional `@placeholder`. With no trigger the block uses **`on idle`**: it loads once the browser has nothing else to do. It is [[lazy-loading|lazy loading]] for a piece of a page, where a lazy [[route|route]] does it for a whole page.

## Example

```ts
@Component({
  selector: 'app-product-page',
  imports: [ProductReviews], // used only inside @defer → its own chunk
  template: `
    <h2>Mechanical keyboard</h2>
    @defer (on interaction) {
      <app-product-reviews />
    } @placeholder {
      <button type="button">Show 3 reviews</button>
    } @loading {
      <p>Loading reviews…</p>
    }
  `,
})
export class ProductPage {}
```

## Key points

- **Measured in the demo** (production build):

  | What                                                                | Result                                                                                             |
  | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
  | `@defer { <app-review-stars /> }`: no trigger, no `@placeholder`    | first render: **nothing** · then: content (`on idle`, the default) · 1 JS file                     |
  | `@defer (on interaction)` + `@placeholder`: wait 300 ms, then click | before the click: placeholder, **0 JS files** · after: content, 1 JS file                          |
  | Two copies of the same block: click the first, then the second      | 1st: 1 JS file, still the placeholder right after the click · 2nd: **0 JS files**, content at once |
  | The HTML the server sent for this page                              | has the `@placeholder` "Show 3 reviews": **true** · has the reviews: **false**                     |

- **What it saves:** the deferred code is not in the initial [[bundle|bundle]], so the page starts faster. Good candidates are heavy, below-the-fold or rarely opened parts: reviews, charts, comments, maps, editors.
- **A block has up to four parts:** the main content, `@placeholder` (before the trigger), `@loading` (while downloading) and `@error` (if the download fails). Only the main content is deferred.
- **The download happens once per page.** Every copy of the block shares it: the second copy renders straight away (measured above).
- **On the server, triggers never fire**, so [[ssr|SSR]] sends the `@placeholder`. The real content arrives in the browser.
- **Not every dependency can be deferred:** it must be standalone and used only inside the block (lesson "What really gets deferred").
- **Measure with a production build.** `ng serve` has [[hmr|HMR]] on, and then every `@defer` dependency is loaded eagerly (the console says so).

## Say it like this

"A defer block lazy-loads part of a template. The compiler puts the components used only inside the block into their own chunk, and Angular downloads it when a trigger fires; until then it shows the placeholder. With no trigger it waits for the browser to be idle. In my demo, a block on interaction downloaded nothing until the click, then one JavaScript file. A second copy of the same block needed no download and rendered at once. And the server-rendered HTML contained only the placeholder, not the reviews."
