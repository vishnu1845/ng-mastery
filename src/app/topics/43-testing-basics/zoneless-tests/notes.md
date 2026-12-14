## Definition

New Angular apps are **[[zoneless|zoneless]]**, and [[testbed|TestBed]] is zoneless by default too. Without [[zone-js|Zone.js]] nothing tells the test "an async task finished, check the view". Instead the fixture works like the real app: it has **`autoDetect`** on, so [[signal|signal]] changes, inputs set with `setInput()`, and events schedule a render, and **`await fixture.whenStable()`** waits until that render ran and every **pending task** (HTTP calls, `PendingTasks.run()`) is done. `fixture.detectChanges()` still exists and runs a render at once.

## Example

```ts
it('waits for pending tasks: whenStable() resolves after the save', async () => {
  const fixture = TestBed.createComponent(OrderStatus);
  fixture.componentInstance.save(); // 200 ms inside PendingTasks.run()
  await fixture.whenStable();

  expect(fixture.nativeElement.querySelector('.status').textContent).toBe('Status: saved');
});
```

## Key points

- **Measured in the demo** (`OrderStatus` is [[onpush|OnPush]], with a `status` signal and a plain `note` field):

  | Measured                                                           | Result                                                                                                                     |
  | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
  | A fresh fixture                                                    | zoneless: true, `autoDetect`: true, nothing rendered yet: `""`                                                             |
  | `status.set('paid')`: right away / after `whenStable()`            | `"Status: new"` / `"Status: paid"`                                                                                         |
  | A plain field changed, then `whenStable()`, then `detectChanges()` | `"Note: none"` both times: nothing marked the OnPush view dirty                                                            |
  | `whenStable()` with nothing pending / during `save()`              | resolves `false` at once / resolves `true` after the save, `"Status: saved"`                                               |
  | `save()` then `whenStable()` (live demo)                           | right after `save()`: still `"Status: new"` (the signal says saving, no render yet), `isStable()` false; then about 200 ms |
  | `fixture.autoDetectChanges(false)`                                 | throws `Cannot set autoDetect to false with zoneless change detection.`                                                    |
  | `status.set('paid')` then `detectChanges()`, no await              | `"Status: paid"` at once: it runs a full `appRef.tick()`                                                                   |

- **Read the screen after `await fixture.whenStable()`.** A read right after a change sees the old text, as the real app would for a moment.
- **Zoneless tests catch real bugs.** A plain field change that nothing announces stays invisible in the test, just like in the zoneless app. Use a signal, `markForCheck()`, or an input. Even `detectChanges()` does not refresh an OnPush view that is not dirty.
- `whenStable()` resolves `false` when there was nothing to wait for and `true` after waiting. It waits for Angular's [[pending-tasks|**pending tasks**]]: [[http-client|`HttpClient`]] requests, `httpResource`, router navigations, and your own `PendingTasks.run()`.
- **`fakeAsync` and `tick()` need Zone.js.** In zoneless tests use real waits through `whenStable()`, or [[vitest|Vitest]]'s `vi.useFakeTimers()` with `vi.advanceTimersByTime()`.
- Zone-based projects can still test the old way: add `provideZoneChangeDetection()` to the [[provider|providers]]; then `autoDetect` is off by default and you call `fixture.detectChanges()` yourself.

## Say it like this

"TestBed is zoneless by default, like new apps. The fixture has autoDetect on, so signal changes and events schedule a render, and I await fixture.whenStable before I read the DOM. It also waits for pending tasks like HTTP calls. In the demo, a status signal set to paid still showed new right away and showed paid after whenStable. A save that took 200 milliseconds was finished when whenStable resolved. A plain field in an OnPush component never updated, which is exactly the bug the real app would have."
