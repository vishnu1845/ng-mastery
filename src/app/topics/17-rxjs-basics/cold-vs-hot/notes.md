## Definition

A **[[cold-observable|cold]]** observable is **unicast**: it creates a new producer for each subscriber, so every subscriber gets its own independent execution from scratch. A **[[hot-observable|hot]]** observable is **multicast**: it has one shared producer, so all subscribers get the same values at the same time, and late subscribers miss what already happened.

## Example

```ts
// COLD: the producer is created INSIDE, once per subscribe()
const random$ = new Observable<number>((subscriber) => {
  subscriber.next(Math.random());
});
random$.subscribe((v) => console.log('A:', v)); // A: 0.42
random$.subscribe((v) => console.log('B:', v)); // B: 0.91 ← a different value

// HOT: ONE producer OUTSIDE, shared by every subscriber
const live = new Subject<number>();
live.subscribe((v) => console.log('A:', v));
live.next(1); // A: 1
live.subscribe((v) => console.log('B:', v)); // B subscribes late
live.next(2); // A: 2, B: 2 ← B missed 1
```

## Key points

- **Measured in the demo**: subscribe A, wait about 1.5 s, subscribe B (one run; both sources tick every 600 ms):

  |                 | A got   | B got   | Producer started |
  | --------------- | ------- | ------- | ---------------- |
  | Cold `counter$` | 0 1 2 3 | **0** 1 | **2** times      |
  | Hot broadcast   | 1 2 3 4 | **3** 4 | **1** time       |

  Cold: B started again from 0, with its own timer. Hot: B joined in the middle and never saw 1 or 2. The broadcast was already at 1 when A joined, because it runs whether anyone listens or not.

- **HttpClient is cold:** two `subscribe()` calls on one `http.get()` sent **2** requests in the demo. The same happens with two [[async-pipe|`async` pipes]] on one `users$` in a [[template|template]].

  | Aspect          | Cold 🧊 (unicast)                  | Hot 🔥 (multicast)                      |
  | --------------- | ---------------------------------- | --------------------------------------- |
  | Producer        | New, per subscriber                | Shared, one for all                     |
  | Late subscriber | Gets all values from the start     | Misses earlier values                   |
  | Examples        | `of()`, `interval()`, `http.get()` | `Subject`, `fromEvent()`, router events |
  | Analogy         | A recorded video: starts at 0:00   | Live TV: you join mid-show              |

- **By default, [[observable|Observables]] are cold.** We make one hot by sharing a single producer: a `Subject` (topic 18), or `share()` / `shareReplay()` (topic 22), which also fixes the double HTTP request.
- **`fromEvent` counts as hot:** the clicks happen whether we listen or not, and a late listener misses the earlier ones.

## Say it like this

"A cold observable is unicast: it creates a new producer for each subscriber, so every subscriber gets its own independent execution from scratch, like a recorded video. A hot observable is multicast: it has one shared producer, so all subscribers get the same values at the same time, and late subscribers miss what already happened, like live TV. In my demo, a late subscriber to a cold counter started again from zero and the producer ran twice, while a late subscriber to the live broadcast joined at three and the producer ran once. HttpClient is cold, so subscribing twice sends two requests. By default observables are cold, and we make them hot by sharing a single producer, with a Subject or with shareReplay."
