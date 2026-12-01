## Definition

**`rxResource()`** is a [[resource|resource]] whose loader returns an **[[observable|Observable]]** instead of a [[promise|Promise]]. The option is called **`stream`**. Every value the Observable emits becomes the new `value()`, and when the params change, the old Observable is **unsubscribed** and a new one starts, like `switchMap`. It comes from `@angular/core/rxjs-interop`.

## Example

```ts
import { rxResource } from '@angular/core/rxjs-interop';

export class UserCard {
  private readonly http = inject(HttpClient);
  readonly userId = signal<number | null>(null);

  readonly user = rxResource({
    params: () => {
      const id = this.userId();
      return id === null ? undefined : { id };
    },
    // AN OBSERVABLE: an existing service method that returns one works as-is
    stream: ({ params }) => this.http.get<User>(`api/users/${params.id}`),
  });
}
```

## Key points

- **Measured in the demo:**

  | Picked                                     | `status()` | `value()` / `error()`                                                     |
  | ------------------------------------------ | ---------- | ------------------------------------------------------------------------- |
  | user 2                                     | `resolved` | Sakura Haruno                                                             |
  | user 99                                    | `error`    | "Http failure response for api/users/99: 404 users/99 not found"          |
  | INFY, then TCS 900 ms later (5 ticks each) | `resolved` | "TCS ₹2428": **7** emissions, **2** streams ended (INFY was unsubscribed) |

- **Many values are fine.** Each emission updates `value()`; the status stays `resolved` between them. INFY gave 2 prices before it was switched off; TCS gave all 5.
- **An error emitted by the stream** puts the resource in the `error` state, and the next params change starts a fresh stream, so it recovers (unlike [[to-signal|`toSignal()`]], see "Resource vs subscribe() vs toSignal()").
- **Use it when you already have Observables**: an existing [[service|service]] that returns `Observable<T>`, or a stream you want to shape with [[operator|operators]]. For a plain GET, [[http-resource|`httpResource()`]] is shorter.
- **Same API as `resource()`**: `value`, `status`, `error`, `isLoading`, `hasValue`, `reload()`, `set()`.

## Say it like this

"rxResource is resource for Observables: the stream option returns an Observable instead of a Promise, so my existing HttpClient services work as they are. Every emission becomes the new value, and when the params change it unsubscribes the old stream, like switchMap. In my demo I picked INFY, then TCS: INFY was unsubscribed after 2 prices, TCS gave all 5, so 7 emissions and 2 streams ended. A 404 put it in the error state, and the next pick recovered."
