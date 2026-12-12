## Definition

Only some of a [[defer-block|`@defer`]] block's dependencies are really deferred. The compiler moves a [[component|component]], [[directive|directive]] or [[pipe|pipe]] into a lazy [[chunk|chunk]] only when it is **standalone** and **used nowhere else in that file**: not outside the block in the same [[template|template]], and not in the class (a `viewChild(PriceTag)` query counts). Anything else stays **eager**, silently: the block still works, but the code ships with the page. The bundler then decides the rest: if any **eager file imports the same component**, its code stays in the main [[bundle|bundle]].

## Example

```ts
@Component({
  imports: [SalesChart, MiniMap, PriceTag],
  template: `
    @defer {
      <app-sales-chart />
    }
    <!-- ✓ deferred: only used here -->

    <app-mini-map />
    @defer {
      <app-mini-map />
    }
    <!-- ✗ eager: also used outside the block -->

    @defer {
      <app-price-tag />
    }
    <!-- ✗ eager: the class reads it below -->
  `,
})
export class StoreDashboard {
  readonly tag = viewChild(PriceTag);
}
```

## Key points

- **Measured in the demo** (production build; "is in it" fetches the downloaded file and looks for the component's own template text):

  | What                                                                               | Result                                                       |
  | ---------------------------------------------------------------------------------- | ------------------------------------------------------------ |
  | `<app-sales-chart>`: used only inside the block                                    | the click downloaded 1 JS file · its code is in it: **true** |
  | `<app-mini-map>`: also used outside the block, in the same template                | the click downloaded **0 JS files**                          |
  | `<app-price-tag>`: also read in the class: `viewChild(PriceTag)`                   | **0 JS files**                                               |
  | `<app-stock-badge>`: only in this block, but an eager file imports it              | 1 JS file · its code is in it: **false** (a tiny re-export)  |
  | A component, a directive and a pipe from three files, one block                    | **3 JS files**: one per file                                 |
  | Nested: a deferred component with its own `@defer` inside                          | outer click: 1 JS file · inner click: 2 JS files in all      |
  | `<app-legacy-rating>`: declared in an [[ngmodule\|NgModule]] (`standalone: false`) | **0 JS files**                                               |
  | `ng serve` (HMR on)                                                                | nothing is split: every `@defer` dependency is eager         |

- **The checklist for a real lazy chunk:** standalone; listed in `imports`; used only inside `@defer` blocks of this template; no reference in the class; not imported by any eager file anywhere in the app.
- **No warning tells you** when a dependency stays eager. Check the build output (a lazy chunk per block), the Network tab, or a bundle analyzer.
- **The eager-import trap is the sneakiest:** the block looks deferred, a file even downloads, but the real code was already in the main bundle (measured above). Shared components used by eager pages are not worth deferring.
- **Nested blocks split again:** the inner block's dependencies get their own chunk, downloaded by the inner [[defer-trigger|trigger]].
- **[[hmr|HMR]] turns deferring off.** `ng serve` enables hot module replacement by default, so the compiler loads every `@defer` dependency eagerly and says so in the console. Lazy [[route|routes]] are still split. Always measure `@defer` in a production build (`ng build`, or `ng serve --no-hmr`).

## Say it like this

"Not everything inside a defer block is deferred. The compiler only splits standalone components, directives and pipes used nowhere else in that file, neither outside the block nor in the class. In my demo, a chart used only in the block downloaded its own file on click. A map also used outside the block, and a price tag read by viewChild, downloaded nothing: they were already eager. A badge imported by another eager component downloaded a tiny file without its code. And under ng serve with HMR, nothing is deferred."
