## Definition

A **ReplaySubject** is a [[subject|Subject]] that **remembers values** and **replays** them to every new subscriber: the last N values (`bufferSize`), and optionally only the ones from the last N milliseconds (`windowTime`). It needs no initial value.

## Example

```ts
import { ReplaySubject } from 'rxjs';

const recent = new ReplaySubject<string>(2); // keep the last 2
recent.next('a');
recent.next('b');
recent.next('c');
recent.subscribe((v) => console.log(v)); // b, c

const fresh = new ReplaySubject<number>(Infinity, 1000); // all values, but only for 1 s
```

## Key points

- **Measured in the demo**, after `next(1)`, `next(2)`, `next(3)`, a late subscriber gets:

  | Subject                                                                             | Late subscriber got   |
  | ----------------------------------------------------------------------------------- | --------------------- |
  | `new ReplaySubject(2)`                                                              | 2 3                   |
  | `new ReplaySubject()` (keep all), then `complete()`                                 | 1 2 3 ✓               |
  | `new ReplaySubject(Infinity, 1000)`: `next(1)`, wait 700 ms, `next(2)`, wait 500 ms | **2** (1 was too old) |

- **ReplaySubject(1) vs [[behavior-subject|BehaviorSubject]](0)**, measured, a late subscriber joins after:

  | Steps                    | ReplaySubject(1) | BehaviorSubject(0) |
  | ------------------------ | ---------------- | ------------------ |
  | nothing sent yet         | **nothing**      | 0                  |
  | `next(1)`                | 1                | 1                  |
  | `next(1)`, `complete()`  | **1, complete**  | complete only      |
  | `next(1)`, `error(boom)` | **1, error**     | error only         |

  So `ReplaySubject(1)` is "a BehaviorSubject without a starting value", and it keeps replaying after the end.

- ⚠️ **`new ReplaySubject()` with no size keeps every value forever.** On a stream that runs all day that's a [[memory-leak|memory leak]]. Always give a buffer size.
- **The time window** is checked when a value is sent or someone subscribes, so old values are dropped then, not on a timer.
- **Real uses:** "the last few notifications", or a cache that a late [[component|component]] can still read. For caching an HTTP result, `shareReplay(1)` (topic 22) does the same thing with less code; it uses a ReplaySubject inside.

## Say it like this

"A ReplaySubject remembers values and replays them to every new subscriber: the last N values, and optionally only the ones from the last N milliseconds. Unlike a BehaviorSubject it needs no initial value, so a subscriber that comes before the first value gets nothing. Another difference I measured: after complete or error, a ReplaySubject still replays its buffer to a late subscriber, while a BehaviorSubject only sends the complete or error. I always give it a buffer size, because without one it keeps every value forever. For caching an HTTP call, shareReplay(1) is the shorter way, and it's built on a ReplaySubject."
