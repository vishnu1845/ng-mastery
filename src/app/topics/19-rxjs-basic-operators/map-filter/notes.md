## Definition

**`map`** transforms **each emitted value** by applying a function to it. One value in, one transformed value out. Same as `Array.map` but for streams.

**`filter`** emits only the values that **pass a given condition**. Values failing the predicate are discarded. Same as `Array.filter`.

## Example

```ts
import { filter, map } from 'rxjs';

numbers$.pipe(
  filter((n) => n % 2 === 0), // 2, 4, 6, 8
  map((n) => n * 10), // 20, 40, 60, 80
);

// HTTP: the response is ONE value, the whole array
this.http.get<User[]>('/api/users').pipe(
  map((users) => users.filter((u) => u.active)), // Array.filter inside RxJS map
  map((users) => users.map((u) => u.name)), // Array.map inside RxJS map
);
```

## Key points

- **Measured in the demo**, `numbers$` emits 1 to 8, one every 300 ms:

  | Pipe                            | Output                  |
  | ------------------------------- | ----------------------- |
  | `map((n) => n * 10)`            | 10 20 30 40 50 60 70 80 |
  | `filter((n) => n % 2 === 0)`    | 2 4 6 8                 |
  | `filter(even)`, then `map(×10)` | 20 40 60 80             |
  | `map((n, index) => index)`      | 0 1 2 3 4 5 6 7         |

  The values come out at the same moment they go in: neither [[operator|operator]] waits.

- ⚠️ **A stream of arrays is one value.** `http.get<User[]>()` emits **one** array, so RxJS `map` gets the whole list. Measured on `users$` (3 users):

  | Code                                            | Emitted                                  |
  | ----------------------------------------------- | ---------------------------------------- |
  | `map((users) => users.length)`                  | `3`                                      |
  | `map((users) => users.map((u) => u.name))`      | `["Asha","Ravi","Meera"]`                |
  | `map((users) => users.filter((u) => u.active))` | 2 users                                  |
  | `filter((users) => users.length > 5)`           | **nothing**: the whole array was dropped |

  Writing `map((user) => user.name)` on it fails the build with [TS2339](/errors/ts2339): "Property 'name' does not exist on type 'User[]'."

- **`filter` narrows the type.** On `Observable<number | null>`, `filter((v) => v !== null)` gives `Observable<number>`. Since [[typescript|TypeScript]] 5.5 the arrow function is understood as a type guard by itself; in older code you'll see `filter((v): v is number => v !== null)`.
- **Both get the index** as a second argument: `map((value, index) => …)`.
- **Order matters:** `filter` first means `map` does less work.

## Say it like this

"map transforms each emitted value by applying a function to it: one value in, one transformed value out, same as Array.map but for streams. filter emits only the values that pass a condition and drops the rest, same as Array.filter. The trap is a stream of arrays: an HTTP call emits one array, so RxJS map receives the whole list, and inside it I use Array.map or Array.filter. If I write filter on that stream, it keeps or drops the entire array. And filter narrows the type, so filtering out null turns an Observable of number or null into an Observable of number."
