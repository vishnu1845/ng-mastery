## Definition

**Incremental [[hydration|hydration]]** lets parts of a server-rendered page stay **plain HTML** until they are needed. You wrap them in a [[defer-block|`@defer`]] block with a **hydrate [[defer-trigger|trigger]]**: `hydrate on interaction`, `hydrate on viewport`, `hydrate on idle`, `hydrate on hover`, `hydrate on immediate`, `hydrate on timer(…)`, `hydrate when …`, or `hydrate never`. The server renders the block's **real content** (not a placeholder), the browser doesn't even download the block's code, and the block hydrates when its trigger fires. Events that started it are replayed. In Angular 22 it is **on by default** with `provideClientHydration()`; `withIncrementalHydration()` is deprecated, and `withNoIncrementalHydration()` turns it off.

## Example

<!-- prettier-ignore -->
```html
@defer (hydrate on interaction) {
  <app-like-box label="hydrate on interaction" />
}
@defer (hydrate never) {
  <app-like-box label="hydrate never" />
}
@defer (on viewport) {
  <app-plain-box />
} @placeholder {
  <p>Placeholder of a plain &#64;defer</p>
}
```

## Key points

- **Measured in the demo** (a page with three hydrate triggers and one plain `@defer`, loaded in a frame):

  | What                                                | Result (production)                                                                 |
  | --------------------------------------------------- | ----------------------------------------------------------------------------------- |
  | The server HTML                                     | `hydrate on interaction`: **the real button** · plain `@defer`: **its placeholder** |
  | Page loaded, nothing clicked                        | not hydrated · the block's chunk **not downloaded**                                 |
  | Click the "hydrate on interaction" button           | chunk downloaded · hydrated · **"1 likes": the click was replayed**                 |
  | Click the "hydrate never" button                    | hydrated: false · "0 likes": it stays static HTML                                   |
  | Scroll the "hydrate on viewport" block into view    | before: hydrated false · after: hydrated true                                       |
  | Client-side navigation to the page (no server HTML) | both blocks rendered without any click: hydrate triggers only apply to server HTML  |
  | `ngDevMode.deferBlocksWithIncrementalHydration`     | development: 3 blocks · production: no stats                                        |

- **Hydrate triggers vs normal triggers:** a normal `@defer (on viewport)` renders its placeholder on the server and swaps in the content later. A `hydrate` trigger renders the content on the server and only delays the JavaScript.
- **Not server-rendered (client navigation)?** Then the block behaves like a normal `@defer` with its regular trigger, which defaults to `on idle` (measured: both blocks rendered without a click). `hydrate never` blocks render too.
- **`hydrate never`** is for content that never needs to be interactive (a long article, a footer): it ships no JavaScript at all for that block.
- **`ng serve` with [[hmr|HMR]]** makes defer dependencies eager, so the [[chunk|chunk]] is "already loaded" in development (measured: true). Measure on a production build.
- **Nested blocks hydrate top-down:** a hydrate trigger on an inner block first hydrates the outer blocks.

## Say it like this

"Incremental hydration keeps parts of a server page as plain HTML until they're needed. I wrap them in a defer block with a hydrate trigger such as hydrate on interaction, on viewport, or never. The server renders the real content, but the block's JavaScript isn't downloaded until the trigger fires. In Angular 22 provideClientHydration turns it on. In my demo the chunk wasn't loaded until I clicked, the click was replayed as one like, the never block stayed static, and the viewport block hydrated when I scrolled to it."
