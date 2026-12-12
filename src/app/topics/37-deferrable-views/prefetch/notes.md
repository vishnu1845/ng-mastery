## Definition

**Prefetching** splits a [[defer-block|`@defer`]] block's job in two: **`prefetch on …` / `prefetch when …`** downloads the [[chunk|chunk]] early, and the main [[defer-trigger|trigger]] still decides when to **render** it. When the main trigger fires and the code is already there, the content appears at once, with no `@loading`. New in Angular 22, **`injectAsync()`** lazy-loads a **[[service|service]]** the same way, with a `prefetch` option such as `onIdle`.

## Example

<!-- prettier-ignore -->
```html
<!-- download while the browser is idle, render on click -->
@defer (on interaction; prefetch on idle) {
  <app-comment-thread />
} @placeholder {
  <button type="button">Show 24 comments</button>
} @loading {
  <p>Loading comments…</p>
}
```

```ts
// a lazy service (Angular 22): downloads when idle, ready on the first call
private readonly formatter = injectAsync(
  () => import('./price-formatter').then((m) => m.PriceFormatter),
  { prefetch: onIdle },
);

async showPrice() {
  const formatter = await this.formatter(); // the same file, loaded once
  this.price.set(formatter.format(1299));
}
```

## Key points

- **Measured in the demo** (production build, slow chunks):

  | What                                                                | Result                                                                      |
  | ------------------------------------------------------------------- | --------------------------------------------------------------------------- |
  | `on interaction`, no prefetch, a 600 ms chunk: wait 1 s, then click | before the click: 0 JS files · after: placeholder → **loading** → content   |
  | `on interaction; prefetch on idle`: wait 1.5 s, then click          | before the click: **1 JS file** · right after the click: **content**        |
  | `on interaction; prefetch on hover`: hover, wait 1 s, then click    | after the hover: still the placeholder, 1 JS file · then: content           |
  | `on interaction; prefetch when likely()`: set `likely` to true      | false: 0 JS files · true: 1 JS file, still the placeholder                  |
  | `prefetch on immediate`, an 800 ms chunk: click at 200 ms           | placeholder → loading → content · **1 JS file in all**: one shared download |
  | `injectAsync(…, { prefetch: onIdle })`                              | after idle, before any call: 1 JS file · first call: $1,299.00, 1 in all    |
  | `injectAsync(…)`, no prefetch                                       | before any call: 0 JS files · first call: 120, 1 JS file in all             |

- **Prefetch never renders:** a prefetched block still shows its placeholder until the main trigger fires (measured above).
- **Any trigger can prefetch:** `prefetch on idle`, `on hover`, `on viewport`, `on timer(…)`, `when cond`. A common pair is `on interaction; prefetch on hover`: the mouse moving toward a button buys a few hundred milliseconds.
- **Clicking during a prefetch** doesn't start a second download: the block shows `@loading` and waits for the one already running.
- **Pointless combinations are flagged** at build time by the NG8021 diagnostic: a prefetch identical to the main trigger, a prefetch next to `on immediate`, or a prefetch with no main trigger.
- **`injectAsync()`** (new in v22) returns a function that resolves to the service. Call it in an [[injection-context|injection context]]; the `prefetch` option takes any function that returns a promise: `onIdle`, `() => onIdle({ timeout: 100 })`, or your own. When it resolves, the download starts. Without it, the file downloads on the first call.

## Say it like this

"Prefetch separates downloading from rendering. I write the main trigger, like on interaction, and a prefetch trigger, like prefetch on idle or prefetch on hover. The chunk arrives early, so when the user clicks, the content appears instantly with no loading block. In my demo, without prefetch the click showed loading for 600 milliseconds; with prefetch on idle the file was already there and the click showed the content at once. Angular 22 adds injectAsync, which lazy-loads a service, with an onIdle prefetch option."
