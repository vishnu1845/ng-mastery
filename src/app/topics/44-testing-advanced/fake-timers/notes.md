## Definition

**Fake timers** replace `setTimeout`, `setInterval` and `Date` with a clock the test controls. After **`vi.useFakeTimers()`**, a 300 ms [[debouncing|debounce]] does not wait 300 ms: the test calls **`vi.advanceTimersByTime(300)`** and the timer fires at once. **`vi.setSystemTime()`** sets "now" for `new Date()`. Always switch back with `vi.useRealTimers()`. In [[zoneless|zoneless]] apps this replaces Angular's old `fakeAsync()` and `tick()`, which need [[zone-js|Zone.js]].

## Example

```ts
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('calls once, 300 ms after the last call', () => {
  const search = vi.fn();
  const typed = debounce(search, 300);
  typed('R');
  typed('Ra');
  typed('Ram');

  vi.advanceTimersByTime(299);
  expect(search).not.toHaveBeenCalled();

  vi.advanceTimersByTime(1);
  expect(search).toHaveBeenCalledExactlyOnceWith('Ram');
});
```

## Key points

- **Measured in the demo** ([[vitest|Vitest]]'s real fake timers):

  | Measured                                                  | Result                                                                              |
  | --------------------------------------------------------- | ----------------------------------------------------------------------------------- |
  | Type R, Ra, Ram; advance 299 ms, then 1 ms                | 1 timer pending; 0 calls at 299 ms; one call with `"Ram"` at 300 ms                 |
  | `setTimeout(done, 60_000)`, `advanceTimersByTime(60_000)` | it fired; real time spent under 50 ms                                               |
  | `vi.setSystemTime(new Date('2030-04-01T09:00:00Z'))`      | `new Date()` is `2030-04-01T09:00:00.000Z`                                          |
  | After `vi.useRealTimers()`                                | `new Date()` is the real time again                                                 |
  | `vi.useFakeTimers()` outside the Vitest runner            | `Vitest failed to access its internal state.`: it needs `ng test`                   |
  | `fakeAsync(() => …)()` without Zone.js                    | `zone-testing.js is needed for the fakeAsync() test helper but could not be found.` |

- **Timers make tests slow and flaky;** fake timers make them instant and exact. A real 60-second wait took under 50 ms of test time.
- `advanceTimersByTime(ms)` moves the clock; `runAllTimers()` runs everything (careful with intervals); `runOnlyPendingTimers()` runs what is queued now; the `…Async` versions also await promises between timers.
- Limit what you fake with `toFake: ['setTimeout', 'Date']` when a [[library|library]] needs real `requestAnimationFrame` or microtasks.
- **Zoneless apps:** `fakeAsync`, `tick()` and `flush()` from `@angular/core/testing` need `zone.js/testing`. Use Vitest's fake timers, or real waits with `whenStable()`.
- RxJS has its own virtual time for streams: `TestScheduler` with marble tests (`debounceTime`, `delay`).

## Say it like this

"Code with timers, like a 300 millisecond debounce, makes tests slow and flaky, so I use Vitest's fake timers: useFakeTimers, then advanceTimersByTime moves the clock instantly, and useRealTimers in afterEach. In the demo, after three keystrokes nothing was called at 299 milliseconds and exactly one search for Ram at 300. A 60-second timer fired in under 50 milliseconds, and setSystemTime made new Date return 2030. Angular's own fakeAsync helper needs Zone.js, so in a zoneless app it fails with a clear message."
