## Definition

There are three ways to load data for a [[component|component]]. **Manual `subscribe()`**: you keep the value, the loading flag and the error in your own [[signal|signals]], and nothing cancels old requests. **[[to-signal|`toSignal()`]] + `switchMap`**: cancels old requests, but an error **ends the stream for good**. A **[[resource|resource]]** (`httpResource`, `rxResource`, `resource`): status, error, cancelling and recovery are built in. For loading data from signals, a resource is the default choice now.

## Example

```ts
// 1. MANUAL: three signals, and the slowest answer wins
loading = signal(false);
user = signal<User | null>(null);
load(id: number) {
  this.loading.set(true);
  this.http.get<User>(`api/users/${id}`).subscribe((user) => {
    this.user.set(user);
    this.loading.set(false);
  });
}

// 2. toSignal + switchMap: cancels, but one error and it is dead
user = toSignal(toObservable(this.id).pipe(switchMap((id) => this.http.get<User>(`api/users/${id}`))));

// 3. RESOURCE: one line
user = httpResource<User>(() => `api/users/${this.id()}`);
```

## Key points

- **Measured in the demo** (user 1 takes 900 ms, others 200 ms; user 99 is a 404):

  | Scenario                     | Manual `subscribe()`          | `toSignal` + `switchMap`           | `httpResource()` |
  | ---------------------------- | ----------------------------- | ---------------------------------- | ---------------- |
  | pick 1, then 2 after 100 ms  | ❌ **Itachi Uchiha** (user 1) | ✅ Sakura Haruno                   | ✅ Sakura Haruno |
  | pick 99, then 2 after 400 ms | ✅ Sakura Haruno              | ❌ **error: the stream has ended** | ✅ Sakura Haruno |

  Manual: user 1's slow answer arrived last and overwrote user 2. `toSignal`: the 404 killed the stream, so picking 2 did nothing.

- **What each gives you:**

  | Feature                      | Manual `subscribe()` | `toSignal` + `switchMap`                   | Resource    |
  | ---------------------------- | -------------------- | ------------------------------------------ | ----------- |
  | loading / error state        | by hand              | by hand                                    | ✅ built in |
  | cancels old requests         | ❌                   | ✅                                         | ✅          |
  | keeps working after an error | ✅                   | ❌ (needs `catchError` inside `switchMap`) | ✅          |
  | `reload()`, local `set()`    | by hand              | ❌                                         | ✅          |

- **When to still use the others:** `subscribe()` (or [[http-client|`HttpClient`]] calls) for **saving**: POST, PUT, DELETE on a click. `toSignal()` for streams that aren't "load X for params Y": router events, a store, a WebSocket you combine with [[operator|operators]].
- **Fixing the `toSignal` version** means `catchError` inside the `switchMap`, plus extra signals for loading and error, which is what a resource already is.

## Say it like this

"I compared three ways to load a user by id. With manual subscribe, a slow first request finished last and showed the wrong user, and I have to track loading and error myself. toSignal with switchMap cancelled that, but a 404 ended the stream, so the next pick did nothing. httpResource handled both: it cancelled the old request, showed the error, and recovered on the next id. So for loading data from signals I use a resource, and HttpClient directly for saving."
