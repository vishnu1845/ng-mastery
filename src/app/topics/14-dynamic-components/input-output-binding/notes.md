## Definition

Since Angular 20, `createComponent()` takes **`bindings`**: **`inputBinding()`** connects an input to a [[signal|signal]] or a function, **`outputBinding()`** listens to an output, and **`twoWayBinding()`** connects a [[model|`model()`]] to a writable signal. They stay connected for the [[component|component]]'s whole life. Before that, we called **`setInput()`** every time a value changed.

## Example

```ts
const label = signal('Rate Demon Slayer');
const stars = signal(3);

this.slot().createComponent(RatingWidget, {
  bindings: [
    inputBinding('label', label), // follows the signal
    twoWayBinding('value', stars), // model() ↔ signal, both ways
    outputBinding<number>('submitted', (value) => console.log(value)),
  ],
});

label.set('Rate Naruto'); // the widget updates by itself
```

## Key points

- **Measured in the demo:** typing in the parent's label box updated the bound widget. Clicking 5 stars in the widget set the parent's `stars` signal to 5. Submit called the parent's function.
- **The traps, measured:**

  | Call                                               | Result                                    |
  | -------------------------------------------------- | ----------------------------------------- |
  | `ref.instance.note = '…'` (an `@Input()`)          | **The screen keeps the old value**        |
  | `setInput()` on a component with bindings          | Throws **NG0317** (dev mode)              |
  | `setInput('title', …)`, a name that isn't an input | Only **NG0303** in the console (dev mode) |
  | `setInput('note', …)`                              | The screen updates                        |

- **Why direct assignment fails:** the component is [[onpush|OnPush]] (the default), and assigning a field does not tell Angular anything. `setInput()` sets the input **and** marks the component for checking. Signal inputs can't be assigned at all.
- **Names are the public names:** an aliased input is set by its alias. A wrong name in `inputBinding()` is reported as **NG0315** at the component's first [[change-detection|change detection]], not inside `createComponent()`. Like NG0317 and NG0303, it is checked only in development: in production the binding silently sets nothing.
- **Pick one style per component:** bindings, or `setInput()`. Mixing them throws NG0317.
- **NG0317 and NG0303 are development-mode checks.** The production build of this site stays silent for both, so the demo labels them. Worse, in production the `setInput()` call goes through: the bound widget showed "Changed" while the parent's label still said "Rate Naruto", until the next change of the signal. Catch these mistakes while developing, because users will never see an error.
- `createComponent()` also takes `directives`, to add [[directive|directives]] to the new component's host, each with its own bindings. Angular 22.2 adds an `onError` callback (developer preview) for errors in the component's change detection or hooks.

## Say it like this

"For a dynamic component, the classic way to pass data is componentRef.setInput, called every time a value changes. It also marks the component for checking, which is why assigning instance properties directly doesn't update an OnPush component. Since Angular 20, createComponent takes bindings: inputBinding connects an input to a signal, outputBinding listens to an output, and twoWayBinding connects a model to a writable signal, and they stay in sync for the component's whole life. I pick one style per component, because calling setInput on a component that uses bindings throws NG0317 in development."
