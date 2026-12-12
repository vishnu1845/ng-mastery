## Definition

A **lazy [[route|route]]** (`loadComponent` / `loadChildren`) and a **[[defer-block|`@defer`]] block** both download code only when it's needed, but they split the app in different places. A lazy route loads a **whole page**: the router keeps the **old page and the old URL** on screen until the new [[chunk|chunk]] arrives, and it shows nothing in between unless you build it. A `@defer` block loads a **part of the current page**: the URL never changes, and the block shows its own `@placeholder` and `@loading` while it waits.

## Example

```ts
// A WHOLE PAGE: one chunk per route, downloaded on navigation
export const routes: Routes = [{ path: 'report', loadComponent: () => import('./report-page') }];
```

<!-- prettier-ignore -->
```html
<!-- A PART OF A PAGE: one chunk per block, downloaded on its trigger -->
@defer (on interaction) {
  <app-report-preview />
} @placeholder {
  <button type="button">Show the report</button>
} @loading {
  <p>Loading the report…</p>
}
```

## Key points

- **Measured in the demo** (production build, 400 ms chunks):

  | What                                                                    | Result                                                                          |
  | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
  | `loadComponent`, read at 200 ms                                         | at 200 ms: **"Home page" at /** · after: "Invoice page" at /invoice · 1 JS file |
  | `@defer (on immediate)` + `@loading`, read at 200 ms                    | at 200 ms: **loading** · after: content · 1 JS file                             |
  | `withPreloading(PreloadAllModules)`: open /, wait 1 s, then open /stats | before opening /stats: 1 JS file (preloaded) · opening it: 0 more, under 300 ms |

- **During the download** the router shows the old page, and the URL changes only when the new page is ready. Show progress yourself with `router.currentNavigation()` (a [[signal|signal]], as the live demo does) or the router events. A `@defer` block has `@loading` built in.
- **Preloading vs [[prefetch|prefetch]]:** a route's early download is [[preloading|preloading]] (`withPreloading()`); a block's is `prefetch on …`. Same idea, different level.
- **Choose by what the user sees:** a new URL, a new screen, something to bookmark → a lazy route. A heavy part of the current screen (comments, a chart, a map, an editor) → `@defer`. Most apps use both: lazy routes for pages, `@defer` inside them.
- **Different rules for what is split:** a route's `import()` is always its own chunk. A `@defer` dependency is split only if it's standalone and used nowhere else in that [[template|template]] or class (lesson "What really gets deferred").
- **In `ng serve`,** lazy routes are still split, but [[hmr|HMR]] makes every `@defer` dependency eager. Compare them in a production build.

## Say it like this

"Both download code on demand, but at different levels. A lazy route with loadComponent loads a whole page: the router keeps the old page and the old URL on screen until the chunk arrives, and shows nothing in between unless I add it. A defer block loads part of the current page, the URL never changes, and it shows its own loading block. In my demo, with a 400 millisecond chunk, the route still showed the home page at 200 milliseconds, while the defer block already showed its loading state."
