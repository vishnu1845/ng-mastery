## Definition

**Event Binding** handles user actions (click, input, keyup...) using `(event)="method()"`.

**`$event`** is a built-in object that carries the **event data** from [[template|template]] to TS (event type, target element, value, key pressed...).

## Example

```html
<button (click)="onSubmit('Data')">Submit</button>
<input (input)="name.set($event.target.value)" />

<!-- on a component output, $event is the emitted value -->
<app-emoji-picker (picked)="mood.set($event)" />
```

```ts
onSubmit(data: string) {
  console.log(data);
}
```

## `$event` is fully typed

With `strictTemplates` (on by default), the compiler knows the exact type. Checked against Angular 22:

| Binding                                  | `$event` type                    |
| ---------------------------------------- | -------------------------------- |
| `(click)`                                | `PointerEvent`                   |
| `(input)`                                | `InputEvent`                     |
| `(keyup)` / `(keydown)`                  | `KeyboardEvent`                  |
| `(keydown.enter)`                        | `Event` (key filters lose it)    |
| `(picked)` on a [[component\|component]] | whatever its `output<T>()` emits |

Since v20.2, even `$event.target` is typed, but only on **void elements** like `<input>`, where the target can only be the element itself. So on an `<input>`, `$event.target.value` is a `string` with **no cast**.

On elements with children, like `<select>` or `<textarea>`, `$event.target` stays `EventTarget | null`. There we use a template ref (`#box` then `box.value`) or a cast in TS: `(event.target as HTMLSelectElement).value`.

## Key points

- An event binding can hold several statements: `(click)="count.set(0); log('reset')"`.
- Event binding is the only binding where assignments are allowed. Since v22.3 that includes `++` and `--`: `(click)="quantity++"` works on a plain field. A [[signal|signal]] still needs `count.update(n => n + 1)`, and `{{ count++ }}` in a property binding or interpolation fails with "Bindings cannot contain assignments".
- For a DOM event, `$event` is the real browser event. For a component `output()`, it's the plain value, so it has no `target`.

## Say it like this

**Q: What is event binding, and what is $event?**

"Event binding uses parentheses to listen to an action, like (click) or (input), and call a method in the component. $event carries the data: for a DOM event it's the browser event, and for a component's output it's the emitted value. It is fully typed, so on an input I can read $event.target.value without a cast."
