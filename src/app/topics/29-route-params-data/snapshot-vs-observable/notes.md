## Definition

**`ActivatedRoute`** describes the [[route|route]] a [[component|component]] is on. **`route.snapshot`** holds its params **at one moment**; **`route.paramMap`** and **`route.queryParamMap`** are **[[observable|Observables]]** that emit every time they change. The difference matters because the router **reuses the component** when only the params change (`/users/1` → `/users/2`): its constructor doesn't run again, so a value copied once goes stale.

## Example

```ts
export class UserProfile {
  private readonly route = inject(ActivatedRoute);

  // ❌ STALE after users/1 → users/2: read once
  readonly copied = this.route.snapshot.paramMap.get('id');

  // ✅ FOLLOWS THE URL
  readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id'))));

  // ✅ SIMPLEST: withComponentInputBinding()
  readonly userId = input<string>();
}
```

## Key points

- **Measured in the demo**, opening users/1, 2, 3, then leaving and opening users/2:

  | After          | Instance | snapshot copied in constructor | `paramMap` → `toSignal` | `input()` | `route.snapshot` read on click |
  | -------------- | -------- | ------------------------------ | ----------------------- | --------- | ------------------------------ |
  | users/1        | #1       | 1                              | 1                       | 1         |                                |
  | users/2        | #1       | **1** ❌                       | 2                       | 2         |                                |
  | users/3        | #1       | **1** ❌                       | 3                       | 3         | 3                              |
  | leave, users/2 | **#2**   | 2                              | 2                       | 2         |                                |

- **The same instance served users 1, 2 and 3.** Leaving the route and coming back created instance #2, which is why snapshot bugs often hide: they only show when you go from one user straight to another (a "next user" link, a related-items list, Back).
- **`route.snapshot` itself is not frozen.** The router replaces it on every navigation, so reading `this.route.snapshot` later (on a click) gave 3. Only the value copied in the constructor was stale.
- **When the snapshot is fine:** values that can't change while the page is open, or pages you never navigate to from themselves. When in doubt, use an input.
- **`paramMap` vs `params`:** `paramMap.get('id')` returns `string | null` and has `getAll()` and `has()`; `params['id']` is a plain object. Same for `queryParamMap` and `queryParams`.
- **Other Observables on `ActivatedRoute`:** `queryParamMap`, `fragment`, `data`, `url`, and `title`.

## Say it like this

"ActivatedRoute gives the current route's params two ways: a snapshot, which is the value at one moment, and Observables like paramMap that emit on every change. It matters because the router reuses the component when only the params change. In my demo, going from users/1 to users/2 to users/3 kept instance #1, so an id copied from the snapshot in the constructor stayed 1, while paramMap and the input showed 3. So I use an input, or paramMap with toSignal, for anything that can change."
