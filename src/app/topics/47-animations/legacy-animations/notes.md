## Definition

Before v20.2, Angular animations came from the **`@angular/animations`** package: a **`trigger()`** with `state()`, `transition()`, `style()` and `animate()` in the [[component|component]]'s `animations` array, bound in the [[template|template]] with `@name`, and **`provideAnimationsAsync()`** in the app's [[provider|providers]]. The package is **deprecated since v20.2** (removal is planned for v23). New code uses [[animate-enter|`animate.enter`]], [[animate-leave|`animate.leave`]] and CSS. You still meet the old API in existing apps, in interviews, and in libraries.

## Example

```ts
// before: @angular/animations
export const toastTrigger = trigger('toast', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(8px)' }),
    animate('300ms ease-out', style({ opacity: 1, transform: 'none' })),
  ]),
  transition(':leave', [animate('250ms ease-in', style({ opacity: 0 }))]),
]);

@Component({
  animations: [toastTrigger],
  template: `@if (shown()) {
    <p @toast (@toast.done)="done($event)">Goku ordered</p>
  }`,
})
export class LegacyToast {}

// app.config.ts
providers: [provideAnimationsAsync()];
```

<!-- prettier-ignore -->
```html
<!-- after: no package, no providers; the timing lives in CSS -->
@if (shown()) {
  <p animate.enter="toast-in" animate.leave="toast-out">Goku ordered</p>
}
```

## Key points

- **Measured in the demo** (each case is a small second app with its own providers):

  | Measured                                                             | Result                                                                                                                                        |
  | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
  | `@toast` with no animation providers                                 | development: NG05105 `Unexpected synthetic listener @toast.done found.` and no toast; production: no error, the toast shows with no animation |
  | `provideAnimationsAsync()`, `:enter`                                 | 1 Web Animation on the element; `(@toast.done)`: `void → null, 300 ms`                                                                        |
  | `provideAnimationsAsync()`, `:leave`                                 | still in the DOM, removed after about 250 ms; `(@toast.done)`: `null → void, 250 ms`                                                          |
  | `provideAnimationsAsync()` in a **route's** providers, not the app's | the toast shows, but no animation runs, no `done` event, no error                                                                             |
  | `<div [@.disabled]="true">` around the toast                         | removed at once; `(@toast.done)`: `void → null, 0 ms`                                                                                         |
  | `provideAnimationsAsync('noop')`                                     | removed at once; `(@toast.done)`: `void → null, 0 ms`                                                                                         |

- **The providers belong in `app.config.ts`.** `ApplicationRef` asks only the root renderer to run queued animations (`RendererFactory2.end()`), so a [[route|route]]-level `provideAnimationsAsync()` swaps the renderer but its animations never start.
- **`provideAnimationsAsync()`** downloads the animation engine the first time an animation runs; `provideAnimations()` puts it in the main [[bundle|bundle]]. `'noop'` (or `provideNoopAnimations()`) skips the motion but still fires the callbacks, which is handy in tests.
- **Migration map:** `:enter` → `animate.enter="class"`, `:leave` → `animate.leave="class"`, `animate('300ms')` → CSS `animation` or `transition`, `(@x.done)` → `animationend` or `(animate.leave)` with `animationComplete()`, `[@.disabled]` → [[reduced-motion|`prefers-reduced-motion`]] CSS, `query()` and `stagger()` → CSS selectors and `animation-delay`.
- After migrating, remove `provideAnimationsAsync()` and the `@angular/animations` dependency: the animation engine leaves your bundle.

## Say it like this

**Q: Is @angular/animations still used?**

"The @angular/animations package, with triggers, states and transitions in TypeScript, is deprecated since Angular 20.2. New code uses animate.enter and animate.leave with plain CSS classes, which need no extra package or provider. When migrating, each trigger becomes CSS classes and transitions."
