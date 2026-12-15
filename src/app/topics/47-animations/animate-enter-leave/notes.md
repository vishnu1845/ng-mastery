## Definition

**`animate.enter`** and **`animate.leave`** are built into Angular (since v20.2), so no animation package is needed. `animate.enter="toast-in"` adds the class when the element is created and removes it when its CSS animation or transition ends. `animate.leave="toast-out"` adds the class when the element is about to be removed and **keeps the element in the [[dom|DOM]] until the animation ends**. For full control, bind a function instead: `(animate.leave)="slideOut($event)"` gets the element and must call **`animationComplete()`** when it is done.

## Example

<!-- prettier-ignore -->
```html
@if (shown()) {
  <p class="toast" animate.enter="toast-in" animate.leave="toast-out">
    Naruto ordered a miso ramen
  </p>
}
```

```css
.toast-in {
  animation: toast-in 300ms ease-out;
}
.toast-out {
  animation: toast-out 250ms ease-in forwards;
}
@media (prefers-reduced-motion: reduce) {
  .toast-in,
  .toast-out {
    animation: none;
  }
}
```

## Key points

- **Measured in the demo** (every probe uses a 300 ms CSS animation):

  | Measured                                                                                   | Result                                                                |
  | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
  | `animate.enter="fade-in"` appears                                                          | the class is there right after the render, removed after about 300 ms |
  | `animate.leave="fade-out"`, `@if` turns false                                              | still in the DOM with the class, removed after about 300 ms           |
  | `animate.leave` with a class that has no CSS animation                                     | removed after one frame                                               |
  | `(animate.leave)="slideOut($event)"` with `el.animate()` and `animationComplete()`         | called once, removed after about 300 ms                               |
  | `animationComplete()` never called, `MAX_ANIMATION_TIMEOUT` in the component's `providers` | removed after about 4000 ms: the component's provider is ignored      |
  | The same, `MAX_ANIMATION_TIMEOUT` = 300 in an environment injector                         | removed after about 300 ms                                            |
  | `@if` removes a `<div>` whose child has `animate.leave`                                    | the whole div stays until the child's animation ends                  |
  | `[animate.enter]="kind()"`                                                                 | the class follows the signal: `grow-in`, then `fade-in`               |
  | `(animate.enter)="seen($event)"`                                                           | called once, `event.target` is the `<p>`                              |

- **Angular reads the real animation length** from the element (`getAnimations()`, or the computed `animation-duration` and `transition-duration`), so the CSS is the only place that sets the timing.
- **`forwards` on leave animations** keeps the last frame until Angular removes the element; without it the element can flash back for a moment.
- **`MAX_ANIMATION_TIMEOUT`** (default 4000 ms) is a safety net for a function that forgets `animationComplete()`. Provide it in an [[environment-injector|environment injector]] (`app.config.ts` or a [[route|route]]'s `providers`); a [[component|component]]'s `providers` is not read.
- **Respect reduced motion in CSS:** with `animation: none`, Angular finds no animation and removes the element at once.
- On the server, `animate.enter` and `animate.leave` do nothing: the HTML has no animation classes.
- They replace the [[angular-animations-package|`@angular/animations`]] package (`trigger()`, `[@name]`), which is deprecated since 20.2.

## Say it like this

"Angular has animate.enter and animate.leave built in, so I just use CSS. animate.enter adds a class while the enter animation runs. animate.leave adds a class and keeps the element in the DOM until that animation ends. For JavaScript animations I bind a function and call animationComplete when it finishes. In the demo, a leaving element stayed for its 300 milliseconds and then went away on its own, and a function that never called animationComplete was removed after the four second default timeout."
