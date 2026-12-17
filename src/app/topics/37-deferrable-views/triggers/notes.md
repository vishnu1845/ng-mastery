## Definition

A **trigger** decides when a [[defer-block|`@defer`]] block downloads and renders its content. **`on` triggers** react to an event: `idle` (the default), `viewport`, `interaction`, `hover`, `immediate` and `timer(…)`. A **`when` trigger** takes an expression and fires when it becomes true. List several, separated by `;`, and the **first one to fire wins**. Every trigger fires **once**: after that the content stays.

## Example

<!-- prettier-ignore -->
```html
<!-- the first to fire wins: a click, or 15 seconds -->
@defer (on interaction; on timer(15s)) {
  <app-related-posts />
} @placeholder {
  <button type="button">Show related posts</button>
}

<!-- watch an element outside the block -->
<button #opener type="button">Open the chat</button>
@defer (on interaction(opener)) {
  <app-chat-window />
}

<!-- a condition: fires the first time agreed() is true -->
@defer (when agreed()) {
  <app-terms-summary />
}
```

## Key points

- **Measured in the demo:**

  | What                                                          | Result                                                     |
  | ------------------------------------------------------------- | ---------------------------------------------------------- |
  | `on idle`: `requestIdleCallback()` fires                      | placeholder → content · `requestIdleCallback` here: true   |
  | `on immediate`, no `@loading` block                           | placeholder → content                                      |
  | `on timer(500ms)`: read at 300 ms, then wait                  | at 300 ms: placeholder · content at ≥ 500 ms               |
  | `on interaction`: mouseenter, then keydown on the placeholder | after mouseenter: **placeholder** · after keydown: content |
  | `on hover`: click, then focusin (a keyboard user tabs to it)  | after click: **placeholder** · after focusin: content      |
  | `on viewport`: 300 px below the fold, then moved into view    | below the fold for 500 ms: placeholder · in view: content  |
  | `on viewport({ rootMargin: '400px' })`: 300 px below the fold | content, without ever scrolling                            |
  | `when ready()`: false, then true, then false again            | placeholder · content · **content** (it stays)             |
  | `on interaction; on timer(800ms)`: nobody clicks              | placeholder → content at ≥ 800 ms                          |
  | `on interaction(opener)`: click a button outside the block    | placeholder → content                                      |

- **Which events?** (from the Angular source) `interaction` listens for `click` and `keydown`; `hover` for `mouseenter`, `mouseover` and `focusin`, so keyboard users get it too. `idle` uses `requestIdleCallback()`, with a `setTimeout` fallback. `viewport` uses an `IntersectionObserver` and takes its options: `rootMargin` to start early, `threshold`, and since v22.3 `scrollMargin`, which starts early for a block inside its own scrolling container (a side panel or a carousel).
- **No target means "watch the placeholder".** Then the `@placeholder` must exist (NG8019) and have exactly one root element (NG8020). Give a target with a [[template-reference-variable|template reference variable]]: `on viewport(footer)`.
- **`when` fires once:** setting the [[signal|signal]] back to false does not remove the content (measured). For show/hide, put an `@if` inside the block.
- **Timers take units:** `timer(500ms)` or `timer(5s)`.
- **`on immediate`** still defers the code (its own [[chunk|chunk]]) but loads it right after the first render. Use it for content that is always needed but not urgent.
- **On the server no trigger fires,** so the placeholder is what search engines and the first paint see.

## Say it like this

**Q: What triggers can a @defer block use?**

"on idle is the default and loads when the browser is idle. on viewport loads when the placeholder scrolls into view, on interaction on a click or key press, on hover on mouse over or focus, and there are on immediate and on timer. when takes a condition. With several triggers, whichever fires first wins."
