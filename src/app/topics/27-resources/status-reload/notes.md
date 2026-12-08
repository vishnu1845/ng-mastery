## Definition

A [[resource|resource]] is always in one of **six statuses**: `idle` (no params), `loading` (first load, or new params), `reloading` (`reload()` on the same params), `resolved` (has a loaded value), `error` (the loader failed) and `local` (you set the value yourself). **`reload()`** runs the loader again with the **same params**, keeping the current value on screen while it works.

## Example

```ts
readonly person = resource({
  params: () => this.id(),
  loader: ({ params, abortSignal }) => fetchPerson(params, abortSignal),
});

refresh(): void {
  this.person.reload(); // same params, keeps the value while it loads
}
```

<!-- prettier-ignore -->
```html
@switch (person.status()) {
  @case ('idle') { <p>Pick someone.</p> }
  @case ('loading') { <p>Loading…</p> }
  @case ('error') { <button (click)="person.reload()">Try again</button> }
  @default { <p>{{ person.value()?.name }}</p> } <!-- resolved, reloading, local -->
}
```

## Key points

- **Measured in the demo**, clicking load 1, `reload()`, `set()`, load 4, clear:

  `idle → loading → resolved → reloading → resolved → local → loading → error → idle`

- **`reload()` vs new params**, 50 ms into the next load:

  | What started the load             | `status()`  | `value()`     |
  | --------------------------------- | ----------- | ------------- |
  | `reload()` after person 1 loaded  | `reloading` | Naruto (kept) |
  | `id.set(2)` after person 1 loaded | `loading`   | `undefined`   |

  New params mean a different thing, so the old value goes. Reload means the same thing again, so it stays.

- **`reload()` returns a boolean:** `false` when it can't reload (status `idle` or already `loading`), `true` when it started a load. The demo showed "reload() returned false" when clicked during a load.
- **`isLoading()` is `true` for both** `loading` and `reloading`. Use `status()` when the UI should tell them apart (a full skeleton vs a small spinner).
- **`hasValue()`** is `true` when there is no error and `value()` is not `undefined` (so also while `reloading`). In the [[template|template]] it narrows the type, so `value()` is no longer `T | undefined`.
- **"Try again" is `reload()`.** After an error, it runs the loader with the same params.

## Say it like this

"A resource has six statuses: idle when there are no params, loading, reloading, resolved, error, and local when I set the value myself. reload() runs the loader again with the same params. In my demo it kept the old value with status reloading, but changing the params gave status loading and an undefined value. reload() returns false when it's idle or already loading. isLoading is true for both loading and reloading, so I use status() when I need a different UI."
