## Definition

An **overlay** is a floating panel that sits above the page: a dropdown, a tooltip, a dialog, a toast. The CDK's overlay package creates the panel at the end of `<body>` (so no parent's `overflow: hidden` or `z-index` can cut it off), places it with a **position strategy**, and decides what happens on scroll with a **scroll strategy**. In v22 every overlay is a **popover** by default (`usePopover: true`): its host gets `popover="manual"` and the browser shows it in the **top layer**, above everything, with no `z-index` fight. Material's dialog, menu, select and tooltip are all built on it.

## Example

<!-- prettier-ignore -->
```html
<!-- A dropdown in the template: below the button if it fits, above if not -->
<button type="button" cdkOverlayOrigin #origin="cdkOverlayOrigin" (click)="open.set(!open())">
  Toppings
</button>

<ng-template
  cdkConnectedOverlay
  [cdkConnectedOverlayOrigin]="origin"
  [cdkConnectedOverlayOpen]="open()"
  [cdkConnectedOverlayPositions]="positions"
  (overlayOutsideClick)="open.set(false)"
  (detach)="open.set(false)"
>
  <ul class="panel">
    @for (topping of toppings; track topping) {
      <li><button type="button" (click)="pick(topping)">{{ topping }}</button></li>
    }
  </ul>
</ng-template>
```

```ts
// The same from code, with the v22 functions (no Overlay service needed)
const ref = createOverlayRef(injector, {
  positionStrategy: createGlobalPositionStrategy(injector).centerHorizontally().top('40px'),
  scrollStrategy: createBlockScrollStrategy(injector),
  hasBackdrop: true,
});
ref.attach(new ComponentPortal(OrderReady));
ref.backdropClick().subscribe(() => ref.dispose());
```

## Key points

- **Measured in the demo:** a small "order ready" panel opened in overlays with different settings, and the topping picker above.

  | Measured                                                          | Result                                                                                                                  |
  | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
  | `createOverlayRef(injector, {})`: the host                        | `popover="manual"`, `:popover-open` true · inside `.cdk-overlay-container`, a child of `<body>`                         |
  | `{ usePopover: false }` (the old way)                             | no `popover` attribute, not in the top layer · relies on the container's `z-index: 1000`                                |
  | `new OverlayConfig()` defaults                                    | `hasBackdrop` false, `backdropClass` `'cdk-overlay-dark-backdrop'`, a noop scroll strategy, `disposeOnNavigation` false |
  | Positions `[below, above]` for a button at the top, at the bottom | below · above (the first position that fits wins)                                                                       |
  | `createGlobalPositionStrategy().centerHorizontally().top('40px')` | top 40px · centered (left and right gaps within 1px)                                                                    |
  | `{ hasBackdrop: true }`: where the backdrop goes                  | popover: inside the host · `usePopover: false`: before the host                                                         |
  | `outsidePointerEvents()`: a click inside, then outside            | 0 events · 1 event                                                                                                      |
  | `createBlockScrollStrategy()`, open and after close               | `<html>` has `cdk-global-scrollblock` · removed                                                                         |
  | `createCloseScrollStrategy()`, then the page scrolls              | attached before: true · after one scroll event: false (detached)                                                        |
  | Two overlays at the same spot                                     | the one opened last is on top                                                                                           |
  | `.withPopoverLocation('inline')`                                  | the host goes right after the origin button, not in `.cdk-overlay-container`                                            |
  | `overlayRef.dispose()`                                            | the host is removed · `.cdk-overlay-container` stays in `<body>`                                                        |

- **Why not just `position: absolute`?** A panel inside a card with `overflow: hidden` gets clipped, and a parent's `z-index` or `transform` traps it. The overlay moves the panel out of that tree and still places it next to its origin.
- **Position strategies:** _connected_ (`createFlexibleConnectedPositionStrategy`) anchors to an element and tries a list of positions in order; _global_ (`createGlobalPositionStrategy`) places it on the screen (centered, top 40px). Listen to `positionChanges` to style an arrow for the side it picked.
- **Scroll strategies:** noop (the default: the panel stays where it is), reposition (follows its origin), block (locks page scroll, for modals) and close (detaches on scroll, good for tooltips).
- **The newer API:** functions like `createOverlayRef()`, `createGlobalPositionStrategy()` and `createBlockScrollStrategy()` take an [[injector|injector]], so they are [[tree-shaking|tree-shakable]] and need no `Overlay` [[service|service]]. The `Overlay` service still works.
- **The top layer** (`usePopover: true`) solves `z-index` for good: no parent can trap the panel, and the overlay opened last is on top. Turn it off with `usePopover: false` per overlay, or for the app with the `OVERLAY_DEFAULT_CONFIG` token.
- **`withPopoverLocation('inline')`** keeps the panel next to its origin in the [[dom|DOM]], which helps [[screen-reader|screen readers]] and focus order (Tab from the button goes into the panel).
- **Closing is your job:** the overlay only reports `backdropClick()`, `keydownEvents()`, `outsidePointerEvents()` and `detachments()`. Close on Escape and on an outside click yourself, and give the button that opens it `aria-expanded`.
- **Clean up:** `dispose()` removes the host and its subscriptions. An overlay you forget stays in `<body>` after the [[component|component]] is gone (a [[memory-leak|memory leak]]); `cdkConnectedOverlay` cleans up for you.

## Say it like this

"The CDK overlay is what Material's dropdowns, tooltips and dialogs are built on. It moves the panel to the end of the body, so no overflow hidden or z-index in a parent can cut it off, and positions it with a strategy: next to a button, trying positions in order, or fixed on the screen. In v22 each overlay is a popover, so it shows in the browser's top layer. In the demo, the same picker opened below a button at the top and above one at the bottom."
