## Definition

A **resource** loads async data into [[signal|signals]]. You give it **`params`** (what to load, read from signals) and a **`loader`** (an async function that returns a [[promise|Promise]]). Whenever the params change, it calls the loader again and puts the result in **`value()`**, with **`status()`**, **`error()`**, **`isLoading()`** and **`hasValue()`** next to it. Think of it as a [[computed|`computed()`]] for async work.

## Example

```ts
import { resource, signal } from '@angular/core';

export class PersonCard {
  readonly id = signal<number | null>(null);

  readonly person = resource({
    // WHAT TO LOAD: undefined means "nothing yet" (status idle, no call)
    params: () => {
      const id = this.id();
      return id === null ? undefined : { id };
    },
    // HOW TO LOAD IT: runs again every time params change
    loader: ({ params, abortSignal }) => fetchPerson(params.id, abortSignal),
  });
}
```

<!-- prettier-ignore -->
```html
@if (person.isLoading()) {
  <p>Loading…</p>
} @else if (person.error()) {
  <p>{{ person.error()?.message }}</p>
} @else if (person.hasValue()) {
  <p>{{ person.value().name }}</p>
}
```

## Key points

- **Why it exists:** before resources, loading data from a signal meant an [[effect|`effect()`]] that subscribes, plus your own `loading` and `error` signals, plus code to drop old answers. A resource does all of that in one object, and the [[template|template]] reads plain signals.
- **Measured in the demo** (the fake API takes 600 ms; person 4 does not exist):

  | Picked          | `status()` | `isLoading()` | `value()` / `error()`                     |
  | --------------- | ---------- | ------------- | ----------------------------------------- |
  | none            | `idle`     | `false`       | `undefined` (loader not called)           |
  | 1, at once      | `loading`  | `true`        | `undefined`                               |
  | 1, after 600 ms | `resolved` | `false`       | `{ id: 1, name: 'Naruto', city: 'Pune' }` |
  | 4               | `error`    | `false`       | `error()`: "Person 4 not found"           |

- **Reading `value()` in the error state throws.** In dev the demo got "Resource is currently in an error state (see Error.cause for details): Person 4 not found". So check first: `hasValue()` was `false` and `error()?.message` was "Person 4 not found".
- **The loader gets** `params`, an [[abort-signal|`abortSignal`]] (lesson "Cancellation") and `previous.status`. It must return a Promise; for an [[observable|Observable]] use [[rx-resource|`rxResource()`]], for HTTP use [[http-resource|`httpResource()`]].
- **`params` is tracked, the loader is not.** Signals read inside the loader don't trigger a reload; put everything that should into `params`.
- **Needs an [[injection-context|injection context]]** (a field or the constructor), or pass `{ injector }`. It is destroyed with its [[component|component]].

## Say it like this

"A resource loads async data into signals. I give it params, read from signals, and a loader that returns a Promise. When the params change it loads again and gives me value, status, error and isLoading. If params return undefined it stays idle and doesn't call the loader. One catch I measured: reading value() when the status is error throws, so I check error() or hasValue() first. It replaces the old effect plus subscribe plus loading-flag pattern."
