## Definition

An **AsyncSubject** is a [[subject|Subject]] that sends **nothing until it completes**, then sends **only its last value**, to every subscriber, early or late. If it errors, nobody gets a value.

## Example

```ts
import { AsyncSubject } from 'rxjs';

// LOAD THE CONFIG ONCE, for every caller
@Service()
export class ConfigLoader {
  private readonly http = inject(HttpClient);
  private result?: AsyncSubject<AppConfig>;

  load(): Observable<AppConfig> {
    if (!this.result) {
      this.result = new AsyncSubject<AppConfig>();
      this.http.get<AppConfig>('/config').subscribe(this.result);
    }
    return this.result.asObservable();
  }
}
```

## Key points

- **Measured in the demo**, a subscriber joins first, then:

  | Steps                               | Got                             |
  | ----------------------------------- | ------------------------------- |
  | `next(1)`, `next(2)`, `next(3)`     | **nothing**                     |
  | …then `complete()`                  | **3**, complete                 |
  | `complete()` with no `next()`       | complete only                   |
  | `next(1)`, `next(2)`, `error(boom)` | error only, the values are lost |

  A subscriber that joins **after** `complete()` still gets 3 and complete.

- **The cache, measured:** three [[component|components]] called `load()` at 0, 200 and 900 ms. The fake request took 400 ms. All three got the same config (the first two at 415 ms, the third at once), and **1** request was sent.
- **It works like a [[promise|Promise]]:** one final result, kept for everyone who asks later. `lastValueFrom()` (topic 17) gives the same "last value on complete", as a Promise.
- **Rare in Angular code today.** The usual way to cache one result is `shareReplay(1)` (topic 22). It's still asked in interviews, as the fourth Subject type.

## Say it like this

**Q: What is an AsyncSubject?**

"An AsyncSubject sends nothing until it completes, and then sends only its last value to every subscriber, even ones that subscribe later. If it errors, nobody gets a value. It works like a Promise for a final result. It's rarely used now, because shareReplay(1) does the same caching more simply."
