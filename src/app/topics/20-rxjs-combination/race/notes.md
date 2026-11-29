## Definition

**`race`** subscribes to several observables and **mirrors the first one to emit** (a value, an error or complete). The moment one wins, all the others are **unsubscribed**.

## Example

```ts
import { map, race, timer } from 'rxjs';

// THE FASTEST SERVER WINS
race([this.api.fromMumbai(), this.api.fromPune(), this.api.fromDelhi()]);

// A SIMPLE TIMEOUT: whichever comes first
race([this.api.load(), timer(5000).pipe(map(() => 'timeout'))]);
```

## Key points

- **Measured in the demo**: Mumbai answers at 700 ms, Pune at 300, Delhi at 500. `race` emitted **Pune** at 301 ms, then completed.
- **The losers are cancelled**, measured: Cancelled: **mumbai$, delhi$**. Their requests are aborted, not left running.
- ⚠️ **An error can win too.** `race([ok$ (300 ms), fails$ (100 ms)])` gave **error: HTTP 503**, because the error came first. `race` doesn't wait for a successful one.
- **The timeout pattern, measured:** a 1200 ms request raced against `timer(1000)` gave **"timeout"**. For real timeouts the `timeout()` [[operator|operator]] (topic 22) is clearer and throws a proper error.
- **Only the first event counts**, not the "best" one. After that, `race` is just the winning source.
- **Rare in app code.** Typical uses: several mirrors or CDNs, cache vs network ("whichever answers first"), or a request vs a timeout.

## Say it like this

"race subscribes to several observables and mirrors whichever one emits first, then unsubscribes from all the others. In my demo, three servers answered at 300, 500 and 700 milliseconds; race returned the 300 one, and the other two requests were cancelled. Two things to remember: an error counts as emitting, so a fast failure wins the race; and it's about the first event, not the best one. I'd use it for several mirrors, or a request against a timer, though for timeouts the timeout operator is usually clearer."
