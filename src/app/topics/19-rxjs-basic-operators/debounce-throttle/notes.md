## Definition

**`debounceTime(ms)`** waits for a **pause** in emissions ([[debouncing|debouncing]]). It emits a value only if `ms` time has passed without another emission. Classic use: search input, to avoid firing API calls on every keystroke.

**`throttleTime(ms)`** emits the **first** value, then **ignores** everything for `ms` ([[throttling|throttling]]). **`auditTime(ms)`** waits `ms` after a value, then emits the **latest** one. **`delay(ms)`** postpones emissions by a given time: the whole stream is shifted forward by that duration.

## Example

```ts
import { debounceTime, distinctUntilChanged, throttleTime } from 'rxjs';

// SEARCH: one request per pause, not per key
this.searchControl.valueChanges.pipe(
  debounceTime(400),
  distinctUntilChanged(),
  switchMap((term) => this.api.search(term)), // topic 21
);

// SCROLL: at most one update every 200 ms while it keeps firing
fromEvent(window, 'scroll').pipe(throttleTime(200));
```

## Key points

- **Measured in the demo**, the burst: keys a b c d e f 150 ms apart, a pause, then g h at 1800 and 1950 ms:

  | Operator            | Output          | Why                                             |
  | ------------------- | --------------- | ----------------------------------------------- |
  | `debounceTime(500)` | **f h**         | the last key before each pause, 500 ms after it |
  | `throttleTime(500)` | **a e g**       | the first key, then nothing for 500 ms          |
  | `auditTime(500)`    | **d f h**       | 500 ms after a key, the latest one              |
  | `delay(500)`        | a b c d e f g h | every key, 500 ms later                         |

- **The search box, measured:** typing "angular" (7 keys, 60 ms apart) sent **7** requests without debounce, and **1** ("angular") with `debounceTime(400)` + `distinctUntilChanged()`.
- **Which one?**

  | Need                                                       | Use            |
  | ---------------------------------------------------------- | -------------- |
  | Wait until the user stops (search, autosave, resize end)   | `debounceTime` |
  | React at once, then calm down (button spam, scroll)        | `throttleTime` |
  | A steady rate with the newest value (mouse move, progress) | `auditTime`    |
  | Just later (a toast that hides, a fake slow API)           | `delay`        |

- ⚠️ **`debounceTime` can wait forever:** if values never pause, it never emits. And when the source completes, it emits the pending value at once.
- **`throttleTime(ms, undefined, { leading, trailing })`** can also emit the last value of each window (`trailing: true`).
- **`delay` keeps the order and the gaps** between values. A `complete` waits until the last delayed value is out.

## Say it like this

"debounceTime waits for a pause: it only emits a value if no new value came for the given time, so in a search box it fires one request after the user stops typing. In my demo, typing 'angular' sent seven requests without it and one with it. throttleTime is the opposite idea: it emits the first value right away and then ignores everything for the window, which suits button spam or scroll events. auditTime waits for the window and then emits the latest value, and delay just shifts every value later. On the same burst of keys, debounce gave f and h, throttle gave a, e and g, and audit gave d, f and h."
