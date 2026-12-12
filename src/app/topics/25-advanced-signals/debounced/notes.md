## Definition

**`debounced(source, ms)`** (experimental in Angular 22) follows a [[signal|signal]], but only takes its new value after it **stops changing** for `ms` milliseconds. It returns a **`Resource`**: read the settled value with **`value()`**, and **`status()`** is `'loading'` while it waits and `'resolved'` once the value has settled. It is the signal version of RxJS `debounceTime`.

## Example

```ts
import { debounced, signal } from '@angular/core';

export class PackageSearch {
  // EVERY KEY
  readonly query = signal('');

  // 300 MS AFTER THE LAST KEY
  readonly search = debounced(this.query, 300);

  readonly results = computed(() => filterPackages(this.search.value()));
}
```

<!-- prettier-ignore -->
```html
<input [value]="query()" (input)="query.set($any($event.target).value)" />
@if (search.isLoading()) {
  <small>Waiting for you to stop typing…</small>
}
```

## Key points

- **Measured in the demo**, typing "angular" with 60 ms between keys:

  | Counter                  | While typing           | 300 ms after the last key |
  | ------------------------ | ---------------------- | ------------------------- |
  | `query()` changed        | 8 (first run + 7 keys) | 8                         |
  | `search.value()` changed | **1** (first run only) | **2**                     |
  | `search.status()`        | `loading`              | `resolved`                |

- **The value stays the old one while waiting** (`status()` is `'loading'`, `value()` is the last settled value), so the screen doesn't flicker to empty.
- **The first value is not delayed**: it starts `resolved` with the source's current value.
- **Equal values are skipped**: typing a letter and deleting it before 300 ms leaves the value unchanged. An `equal` option changes what "equal" means.
- **It needs an [[injection-context|injection context]]** (a field or the constructor), or `{ injector }`. It is cleaned up with its [[component|component]].
- **Experimental:** the API may change in a minor version. For production today, the stable route is RxJS: `toObservable(query).pipe(debounceTime(300))` (topic 26), or a `resource()` whose loader waits.
- Pair it with `resource()` or `httpResource()` (topic 27) to search a server: their params read `search.value()`, so only settled text triggers a request.

## Say it like this

"debounced, new and experimental in Angular 22, follows a signal but only takes its value once it stops changing for the given time, like debounceTime for signals. It returns a resource, so I read value, and status says loading while it waits. In my demo, typing 'angular' changed the query signal eight times, but the debounced value changed once, 300 milliseconds after the last key. Since it's experimental, for production I'd still use toObservable with debounceTime."
