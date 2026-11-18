## Definition

A **dynamic [[component|component]]** is a component created from [[typescript|TypeScript]] at runtime, instead of being written in a [[template|template]]. **`ViewContainerRef.createComponent()`** creates it and inserts it at a place in the view, and the **`ComponentRef`** it returns controls it: set inputs, listen to outputs, destroy it.

We use it when the code, not the template, decides what to show: toasts, modals, dashboard widgets, or a page built from a CMS config.

## Example

```ts
@Component({
  template: `<ng-container #slot />`,
})
export class Notifications {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });

  show(message: string) {
    const ref = this.slot().createComponent(Toast); // create and insert
    ref.setInput('message', message); // set an input
    ref.instance.closed.subscribe(() => ref.destroy()); // listen, then destroy
  }
}
```

## Key points

- **Measured in the demo:** three toasts created, one closed with `ref.destroy()`, then **Clear all** with `vcr.clear()`: created 3, destroyed 3. Every destroy ran the toast's `ngOnDestroy`.
- **The [[view-container-ref|`ViewContainerRef`]] is the place.** `<ng-container #slot />` marks it and leaves no element behind. `inject(ViewContainerRef)` in a component gives a container right after its own [[host-element|host element]].
- **The container manages its views:**

  | Call                                | What it does                          |
  | ----------------------------------- | ------------------------------------- |
  | `createComponent(Toast, { index })` | Creates at a position (default: last) |
  | `get(i)`, `indexOf(view)`, `length` | Reads what is inside                  |
  | `move(view, i)`                     | Moves without re-creating             |
  | `remove(i)`, `clear()`              | Destroys one, or all                  |

- **Destroying:** `ref.destroy()`, `vcr.remove()` or `vcr.clear()`. When the component that owns the container is destroyed, everything inside it is destroyed too.
- **Outputs:** `ref.instance.closed.subscribe(...)` is cleaned up when that component is destroyed.
- **The old way is gone.** `ComponentFactoryResolver` and `entryComponents` were the pre-Ivy way. In Angular 22, importing `ComponentFactoryResolver` fails with **TS2305**: pass the class straight to `createComponent()`.
- **[[ssr|SSR]]:** this page is [[prerendering|prerendered]], and inserting components at `#slot` after [[hydration|hydration]] failed ("no hydration info … view container"). The demo uses `host: { ngSkipHydration: 'true' }` to render fresh in the browser.

## Say it like this

"A dynamic component is one I create from TypeScript instead of writing its tag in a template, for things like toasts, modals or dashboard widgets. I get a ViewContainerRef, usually from an ng-container with a viewChild query, and call createComponent with the component class. It returns a ComponentRef, which I use to set inputs with setInput, subscribe to outputs through the instance, and destroy it. Clearing the container, or destroying its parent, destroys everything in it. The old ComponentFactoryResolver isn't needed anymore, and in Angular 22 it's gone."
