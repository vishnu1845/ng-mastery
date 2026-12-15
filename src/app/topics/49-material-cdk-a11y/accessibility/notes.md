## Definition

**Accessibility (a11y)** means people can use your app with a keyboard, a **screen reader**, zoom or voice control, not only with a mouse and good eyes. Most of it comes free with **semantic HTML**: a `<button>` can be focused, is clicked with Enter and Space, and is announced as a button; a `<div (click)>` is none of that. Use [[aria|ARIA]] only for what HTML can't say. For the rest, the CDK's `a11y` package has tested helpers: **`LiveAnnouncer`** (speaks a message through a **live region**), **`cdkTrapFocus`** (a **focus trap** for dialogs), **`FocusMonitor`** (keyboard or mouse focus?), **`InteractivityChecker`** and **`AriaDescriber`**.

## Example

<!-- prettier-ignore -->
```html
<!-- Wrong: no focus, no Enter or Space, read out as plain text -->
<div class="btn" (click)="order()">Place order</div>

<!-- Right -->
<button type="button" (click)="order()">Place order</button>

<!-- A box that keeps focus inside until it closes -->
@if (confirming()) {
  <div role="group" aria-label="Confirm the order" cdkTrapFocus [cdkTrapFocusAutoCapture]="true">
    <button type="button" (click)="confirm()">Yes, send it</button>
    <button type="button" (click)="confirming.set(false)">Not yet</button>
  </div>
}
```

```ts
private readonly announcer = inject(LiveAnnouncer);

order(): void {
  this.orders.update((list) => [...list, 'Naruto']);
  this.announcer.announce('Order placed for Naruto'); // screen readers read it out
}
```

## Key points

- **Measured in the demo:** the order desk (a `div` and a `button` that both place an order) and the CDK `a11y` [[service|services]].

  | Measured                                                   | Result                                                                                                                                                              |
  | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `<div (click)>` vs `<button>`: `tabIndex`, and `.focus()`  | div: -1, not focused · button: 0, focused                                                                                                                           |
  | `isFocusable()` and `isTabbable()` for 9 elements          | tabbable: button, `div tabindex=0`, `a href` · focusable only: `div tabindex=-1` · neither: disabled button, div, `a` without `href`, hidden input, `hidden` button |
  | `announce('Order placed for Naruto')`: the live region     | `aria-live="polite"`, `aria-atomic="true"` · empty at once, the text there by 150ms (the CDK waits 100ms) · 1×1px, still `display: block` (hidden only visually)    |
  | `announce(…, 'assertive')`, then `announce('Fire is out')` | `aria-live="assertive"`, then back to `"polite"` with "Fire is out" · one region for both                                                                           |
  | `focusVia(button, 'keyboard' \| 'mouse' \| 'program')`     | `cdk-focused` plus `cdk-keyboard-focused` · `cdk-mouse-focused` · `cdk-program-focused`                                                                             |
  | `focusTrapFactory.create(box)`: Tab past the last button   | 2 anchors (`tabindex="0"`) · first focus: Yes · after the last button: back to Yes                                                                                  |
  | `ariaDescriber.describe(button, 'Shio is sold out')`       | `aria-describedby` points to "Shio is sold out" in a `.cdk-visually-hidden` box at the end of `<body>`                                                              |

- **Semantic HTML first:** `<button>` for things that do something, `<a href>` for going somewhere, `<label>` for every input, headings in order, `<ul>` for lists, `<table>` for tables. Each comes with focus, keys and a role for free. The `div` in the demo can't even be focused from code.
- **The first rule of ARIA:** don't use it if HTML has the element. `role="button"` on a `div` still needs `tabindex="0"` and your own Enter and Space handlers. ARIA changes what screen readers say, never what the element does.
- **Visible focus:** never `outline: none` without a replacement. `FocusMonitor`'s `cdk-keyboard-focused` class (or CSS `:focus-visible`) shows a ring only for keyboard users.
- **Live regions** (`aria-live`) read out changes that happen without a page load: "Saved", "3 results", an error. `polite` waits for a pause, `assertive` interrupts (use it rarely). `LiveAnnouncer` keeps one region in `<body>` and adds the text a moment later, because a region must exist before its text changes to be read.
- **Focus management:** move focus into a dialog when it opens, trap it there, and put it back on the opener when it closes (`MatDialog` does all three). After deleting a row or changing a [[route|route]], move focus somewhere sensible instead of letting it fall back to `<body>`.
- **Lint catches the basics:** this project's `templateAccessibility` ESLint rules reject a `(click)` without a key handler on a `div` (`click-events-have-key-events`, `interactive-supports-focus`), images without `alt` and labels without controls. The demo's `div` has to switch them off.
- **Test it yourself:** go through the page with Tab, Enter, Space and Escape only; zoom to 200%; turn on a screen reader (NVDA, VoiceOver) for the key flows; run Lighthouse or axe. Material, the CDK and [[angular-aria|Angular Aria]] cover widgets, but labels, headings, contrast and focus order are your job.
- **Interview angle:** WCAG has levels A, AA and AAA; most companies (and many laws) ask for AA, which includes 4.5:1 text contrast and full keyboard access.

## Say it like this

"Accessibility starts with semantic HTML: a real button can be focused and clicked with Enter or Space and is announced as a button, while a div with a click handler is none of that. I use ARIA only for what HTML can't say, and the CDK for the hard parts: LiveAnnouncer to speak messages, cdkTrapFocus for dialogs, FocusMonitor for keyboard focus rings. In the demo, calling focus on the div did nothing, and the announcer's live region was empty at first and got the text a moment later."
