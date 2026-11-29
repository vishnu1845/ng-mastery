## Definition

**`exhaustMap`** **ignores new outer values while the current inner observable is still running**. Once it completes, it accepts the next one. Best for **login buttons** and **preventing double submits**.

## Example

```ts
import { exhaustMap } from 'rxjs';

// PAY ONCE, HOWEVER MANY TIMES THE BUTTON IS CLICKED
this.payClicks$.pipe(exhaustMap(() => this.api.pay(this.order)));

// LOGIN: a second Enter press while signing in does nothing
this.submit$.pipe(exhaustMap(() => this.auth.login(this.form.value)));
```

## Key points

- **Measured in the demo**, clicks at 0, 300, 600 and 1600 ms, every request takes 500 ms:

  | Click | What happened                                                |
  | ----- | ------------------------------------------------------------ |
  | 1     | ✓ request started at 0, finished at 500                      |
  | 2     | **ignored**: request 1 was still running (no request at all) |
  | 3     | ✓ started at 600 (request 1 was done by then)                |
  | 4     | ✓ started at 1600                                            |

  Output **r1 r3 r4**. Only **3** requests were started for 4 clicks.

- **The Pay button, measured:** 5 clicks 60 ms apart → **1** payment sent, **4** ignored.
- **Ignored, not queued.** Unlike `concatMap`, the dropped clicks are gone for good. That's exactly right for "do this once", and wrong for "save every change".
- **Not a replacement for disabling the button.** Do both: the disabled button tells the user, `exhaustMap` protects against the click that sneaks in before the UI updates (and against keyboard Enter).
- **Use it for:** pay, login, submit, "refresh" buttons, and polling (`exhaustMap` on an `interval` skips a tick if the last request is still running).

## Say it like this

"exhaustMap ignores new values while the current inner observable is still running, and only accepts the next one once it completes. The ignored values aren't queued, they're just dropped. That's exactly what I want for a pay or login button: in my demo, five fast clicks on Pay sent one payment and ignored the other four. Compared to the others: switchMap would cancel the first payment, mergeMap would send five, and concatMap would send five one after another. I still disable the button too, but exhaustMap guarantees no double submit."
