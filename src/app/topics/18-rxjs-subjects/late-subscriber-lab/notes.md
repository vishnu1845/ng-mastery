## Definition

The four [[subject|Subject]] types differ in **one thing: what a late subscriber gets**. `Subject` gives only future values, [[behavior-subject|`BehaviorSubject`]] gives the current value, [[replay-subject|`ReplaySubject`]] gives the last N values, and [[async-subject|`AsyncSubject`]] gives only the final value, on complete.

## Example

The classic interview question, played in the demo on all four at once:

```ts
// A subscribes
subject.next(1);
subject.next(2);
// B subscribes
subject.next(3);
subject.complete();
// C subscribes
```

## Key points

- **Measured in the demo**, the same script on all four:

  | Subscriber         | `Subject` | `BehaviorSubject(0)` | `ReplaySubject(2)` | `AsyncSubject` |
  | ------------------ | --------- | -------------------- | ------------------ | -------------- |
  | A (from the start) | 1 2 3 ✓   | **0** 1 2 3 ✓        | 1 2 3 ✓            | **3** ✓        |
  | B (after 2)        | 3 ✓       | **2** 3 ✓            | **1 2** 3 ✓        | **3** ✓        |
  | C (after complete) | ✓         | ✓                    | **2 3** ✓          | **3** ✓        |

  (✓ = complete)

- **How to read it:**
  - `Subject`: B missed 1 and 2. C only heard that it ended.
  - `BehaviorSubject`: A got the starting **0**. B got the current value **2** at once. C got no value at all, because a completed BehaviorSubject doesn't replay.
  - `ReplaySubject(2)`: B got the last two, **1 2**. C still got **2 3**, even after the end.
  - `AsyncSubject`: nobody got anything until `complete()`, then everyone got **3**, even C.
- ⚠️ **The two surprises** interviewers like: a completed BehaviorSubject gives a late subscriber **no value**, and a completed ReplaySubject and AsyncSubject **still do**.
- **Try your own order** in the demo: send values before anyone subscribes, unsubscribe B in the middle, or end with `error()`. With an error, ReplaySubject replays its buffer and then the error; the other three send only the error.

| Type              | Late subscriber gets              | Typical use             |
| ----------------- | --------------------------------- | ----------------------- |
| `Subject`         | Nothing, only future values       | Events, an event bus    |
| `BehaviorSubject` | Current/latest value immediately  | Shared state, a store   |
| `ReplaySubject`   | Last N buffered values            | Recent history, a cache |
| `AsyncSubject`    | Only the final value, on complete | One final result (rare) |

## Say it like this

**Q: What does a late subscriber get from each Subject type?**

"A plain Subject gives only future values. A BehaviorSubject gives the current value right away. A ReplaySubject replays the last N values. An AsyncSubject gives only the final value, once it completes. After completion, a BehaviorSubject gives a late subscriber no value, while ReplaySubject and AsyncSubject still give theirs."
