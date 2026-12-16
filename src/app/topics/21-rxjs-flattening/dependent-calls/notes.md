## Definition

**Dependent API calls** are calls where one needs the **result of another**, like loading a user, then that user's orders. We chain them with a **flattening [[operator|operator]]** ([[switch-map|`switchMap`]] for reads) instead of nesting `subscribe`, and run the calls that **don't** depend on each other **in parallel** with `forkJoin`.

## Example

```ts
// THE SECOND NEEDS THE FIRST
this.api.getUser().pipe(switchMap((user) => this.api.getOrders(user.id)));

// KEEP BOTH: map inside the inner Observable, where `user` is still in scope
this.api
  .getUser()
  .pipe(switchMap((user) => this.api.getOrders(user.id).pipe(map((orders) => ({ user, orders })))));

// THEN TWO CALLS IN PARALLEL: both only need the user
this.api.getUser().pipe(
  switchMap((user) =>
    forkJoin({
      orders: this.api.getOrders(user.id),
      address: this.api.getAddress(user.id),
    }).pipe(map((rest) => ({ user, ...rest }))),
  ),
);
```

## Key points

- **Measured in the demo**: `getUser()` takes 300 ms, `getOrders()` 500 ms, `getAddress()` 400 ms:

  | Approach                                    | Requests (timeline)           | Total       |
  | ------------------------------------------- | ----------------------------- | ----------- |
  | user → orders                               | 0–300, 300–800                | **801 ms**  |
  | user → orders, keep both                    | the same                      | **801 ms**  |
  | user → `forkJoin(orders, address)`          | 0–300, then **both** from 300 | **801 ms**  |
  | user → orders → address (one after another) | 0–300, 300–800, 800–1200      | **1202 ms** |

  Orders and address only need the user, not each other: running them in parallel saved **400 ms**, and the result is the same.

- **Keeping earlier results:** the inner `map` sees `user` because it's inside the `switchMap` callback. That's the usual way; avoid storing it in a [[component|component]] field "for later".
- ⚠️ **Don't nest subscribes** for this: you can't cancel the inner calls, an error in the second call is easy to miss, and a destroyed component still gets the data ([Why flatten?](/rxjs-flattening/why-flatten)).
- **Which flattening operator?** For a one-off chain (one user, one time) they all behave the same. Pick by what should happen if the **outer** emits again, e.g. route params: `switchMap` to cancel the old user's calls.
- **Waterfall rule:** chain only what truly depends on the previous result; put the rest in a `forkJoin`.
- **Errors:** one failed call fails the whole chain. `catchError` on a single inner call keeps the rest (topic 22).

## Say it like this

**Q: How do you make dependent API calls in RxJS?**

"I chain them with switchMap instead of nesting subscribes, like loading a user and then that user's orders. If I need both results, I map inside the inner Observable, where the user is still in scope. When two calls depend only on the first, I run them in parallel with forkJoin inside the switchMap."
