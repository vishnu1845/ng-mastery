## Definition

A **dashboard** needs several independent API calls. Send them **in parallel** with **[[fork-join|`forkJoin`]]**: it subscribes to every call at once and emits **one** object with all the answers when the last one completes, so the page waits for the slowest call, not the sum of all of them. The catch: if any call fails, `forkJoin` fails and **cancels the others**. Wrap each call in [[catch-error|`catchError`]] (a `tile()` helper) so one broken widget shows an error while the rest still load.

## Example

```ts
/** A failed call becomes a failed tile instead of failing the whole forkJoin. */
export function tile<T>(request: Observable<T>): Observable<Tile<T>> {
  return request.pipe(
    map((data) => ({ data, error: '' })),
    catchError((error: unknown) => of({ data: null, error: errorText(error) })),
  );
}

async load() {
  this.loading.set(true);
  this.data.set(
    await firstValueFrom(
      forkJoin({
        users: tile(this.http.get<User[]>('api/users')),
        products: tile(this.http.get<Product[]>('api/products')),
        posts: tile(this.http.get<Post[]>('api/posts')),
        todos: tile(this.http.get<Todo[]>('api/todos')),
      }),
    ),
  );
  this.loading.set(false);
}
```

## Key points

- **Measured in the demo** (users 200 ms, products 400 ms, posts 600 ms, todos 100 ms):

  | Measured                                       | Result                                                                        |
  | ---------------------------------------------- | ----------------------------------------------------------------------------- |
  | `forkJoin` of the 4 calls                      | 4 running at once · done in under 900 ms (slowest 600, sum 1300)              |
  | The same calls one after another (`concatMap`) | 1 at a time · took at least 1300 ms                                           |
  | posts fails after 50 ms, no `catchError`       | `forkJoin` failed: 500 · **3 calls cancelled**                                |
  | posts fails, each call wrapped in `tile()`     | users 8 · products 10 · posts: 500 Forced 500 error · todos 4                 |
  | Arrival order: `forkJoin` vs `merge`           | `forkJoin`: 1 emission with all 4 · `merge`: todos → users → products → posts |
  | `forkJoin({ users, cached: EMPTY })`           | `next()` called **0** times · complete                                        |

- **Parallel = the slowest call; serial = the sum.** Only chain calls when one needs the other's answer (then use `switchMap`); otherwise send them together.
- **One failure kills `forkJoin`.** It errors at once and unsubscribes from the rest, so the user sees nothing. Catch errors **inside**, per call, to get a partial dashboard.
- **A source that completes without a value** (`EMPTY`, a cache miss, a `filter` that drops everything) makes `forkJoin` complete with **no value**: the page waits forever on a `loading` flag. Make sure every source emits, or add `defaultIfEmpty()`.
- **`forkJoin` needs sources that complete.** HTTP calls do; a store [[ngrx-selector|selector]] or [[value-changes|`valueChanges`]] never does, so use [[combine-latest|`combineLatest`]] for those.
- **Show widgets as they arrive?** Use `merge` (or one [[http-resource|`httpResource`]] per widget) and let each tile have its own loading state. `forkJoin` is right when the page only makes sense with all the data.
- **The object form** `forkJoin({ users, posts })` gives named results, which is easier to read than an array of positions.
- The [[signal|signal]] way: one `httpResource` per widget loads in parallel by itself, each with its own `isLoading()` and `error()`.

## Say it like this

"For a dashboard I send independent calls in parallel with forkJoin, using the object form so the results have names. It waits for the slowest call, not the sum. But one error fails the whole forkJoin and cancels the others, so I wrap each call in catchError and show a failed tile instead. In the demo, four calls finished in under nine hundred milliseconds instead of thirteen hundred, a failing posts call cancelled three others without the wrapper, and an EMPTY source meant forkJoin never emitted at all."
