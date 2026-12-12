## Definition

A [[defer-block|`@defer`]] block can show three extra blocks. **`@placeholder`** shows before the [[defer-trigger|trigger]] fires. **`@loading`** shows while the [[chunk|chunk]] downloads. **`@error`** shows if the download fails. Two parameters stop the screen from flickering: **`minimum`** keeps a block on screen for at least that long, and **`after`** (only on `@loading`) waits before showing the loading block at all, so a fast download never shows it.

## Example

<!-- prettier-ignore -->
```html
@defer (on interaction) {
  <app-team-roster />
} @placeholder (minimum 500ms) {
  <button type="button">Show the team</button>
} @loading (after 200ms; minimum 1s) {
  <p>Loading the team…</p>
} @error {
  <p>Couldn't load the team. Check your connection.</p>
}
```

## Key points

- **Measured in the demo** (production build, slow chunks made with a top-level `await`):

  | What                                                                  | Result                                                                |
  | --------------------------------------------------------------------- | --------------------------------------------------------------------- |
  | `@defer (on immediate)` + `@placeholder` + `@loading`, a 400 ms chunk | loading → content · `@placeholder` shown: **false**                   |
  | `@loading (after 500ms)`, a 50 ms chunk                               | nothing → content · `@loading` shown: **false**                       |
  | `@loading (after 100ms; minimum 1s)`, a 300 ms chunk                  | nothing → loading → content · appeared at ≥ 100 ms · stayed ≥ 1000 ms |
  | `@placeholder (minimum 1s)`, a fast chunk                             | placeholder → content · the placeholder stayed ≥ 1000 ms              |
  | A chunk that fails to load, with `@error`                             | loading → error                                                       |
  | A failed block, then a second copy of it                              | 1st: loading → error · 2nd: **error at once, 0 JS files**             |
  | The same failing chunk, no `@error` block                             | the ErrorHandler prints **NG0750** · the block stays on **loading**   |

- **States only move forward:** placeholder → loading → content (or error). There is **no retry**: once a block's download failed, every later copy of that block in any [[component|component]] goes straight to `@error` without downloading again (measured above), until the page is reloaded.
- **`on immediate` skips the placeholder** when there is a `@loading` block: it goes straight to loading (measured above).
- **`after` vs `minimum`:** `after` hides the spinner for fast networks; `minimum` stops a spinner that does appear from flashing for 20 ms. Use both on `@loading`.
- **Without `@error`** a failed download reports NG0750 ("Loading dependencies for `@defer` block failed") to the ErrorHandler and the user is left looking at the loading block. Always add `@error` when the content matters.
- Each block appears at most once per `@defer`: a second `@loading` is a [[template|template]] parse error.
- The placeholder and loading blocks are part of the normal [[bundle|bundle]], so keep them light.

## Say it like this

"A defer block has three helper blocks: placeholder before the trigger, loading during the download, and error if it fails. The minimum parameter keeps a block on screen for a set time, and after on the loading block waits before showing it at all. In my demo, loading after 500 milliseconds never appeared for a 50 millisecond chunk, and minimum one second kept the spinner up a full second. A failed chunk with an error block showed it; without one, Angular printed NG0750 and stayed on loading."
