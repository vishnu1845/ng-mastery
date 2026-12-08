## Definition

**`shareReplay(1)`** shares one HTTP response across all subscribers instead of triggering a fresh call for each. It **caches the last emitted value and replays it**, so I avoid duplicate network requests when multiple [[component|components]] need the same data. **`share()`** also shares one execution, but **without a cache**: a subscriber who comes after the request finished starts a new one.

## Example

```ts
import { shareReplay } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);

  // ONE REQUEST, CACHED: every component that subscribes gets the same user
  readonly user$ = this.http.get<User>('/api/user').pipe(shareReplay(1));
}

// header.ts, sidebar.ts, footer.ts: all subscribe, only one request goes out
user = toSignal(inject(UserService).user$);
```

## Key points

- **Measured in the demo.** Three widgets subscribe to the same `user$` at 0, 100 and 900 ms; the request takes 400 ms:

  | `user$`                 | Requests | Who got what                                                |
  | ----------------------- | -------- | ----------------------------------------------------------- |
  | plain                   | **3**    | each widget made its own request                            |
  | `.pipe(share())`        | **2**    | Header and Sidebar shared one; **Footer started a new one** |
  | `.pipe(shareReplay(1))` | **1**    | Footer got the cached user **at once**, at 901 ms           |

  `share()` only helps subscribers who arrive **while** the request is running. Once it completes, the next subscriber starts again. `shareReplay(1)` keeps the answer.

- **Why:** an `HttpClient` call is a [[cold-observable|cold Observable]]: every `subscribe` sends a new request. `share` and `shareReplay` make it [[hot-observable|hot]]. Under the hood, `shareReplay` is `share()` with a [[replay-subject|`ReplaySubject`]].
- ⚠️ **The leak:** with a stream that never ends, plain `shareReplay(1)` **keeps the source running after every subscriber has left**. Measured with `interval(100)`: **10 ticks** in the second after everyone unsubscribed. With `shareReplay({ bufferSize: 1, refCount: true })`: **0**. For HTTP it does not matter, because the request completes.
- **Errors are not cached.** A failed request is dropped, so the next subscriber tries again. Measured: "first: error HTTP 500, second: "Naruto". The request ran 2 times". Good: one failure does not stick forever.
- **The cache lives as long as the [[observable|Observable]].** In a root [[service|service]] that is the whole app session. To refresh, make a new Observable (or use a [[subject|Subject]] as a refresh trigger with a [[switch-map|`switchMap`]]).
- Use `share()` for a **live stream** many parts watch at once (WebSocket, timer). Use `shareReplay(1)` for **data to load once and reuse**.

## Say it like this

"shareReplay(1) shares one HTTP response across all subscribers instead of triggering a fresh call for each. It caches the last emitted value and replays it, so I avoid duplicate network requests when multiple components need the same data. share() also shares one execution, but has no cache. In my demo, three widgets subscribed at 0, 100 and 900 milliseconds: without sharing that was three requests, with share it was two, because the footer came after the request had finished, and with shareReplay(1) it was one, and the footer got the cached value instantly. For streams that never complete, I use refCount: true, otherwise the source keeps running after everyone unsubscribes; in my test it kept ticking ten times a second. And errors aren't cached, so a failed request is retried by the next subscriber."
