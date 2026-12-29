# Write: Stop after three ticks

The interval never stops. Unsubscribe when the third tick has arrived.

## Code

```ts
import { interval } from 'rxjs';

let ticks = 0;

interval(50).subscribe(() => {
  ticks++;
  console.log('tick', ticks);
});
```

## Solution

```ts
import { interval } from 'rxjs';

let ticks = 0;

const subscription = interval(50).subscribe(() => {
  ticks++;
  console.log('tick', ticks);
  if (ticks === 3) subscription.unsubscribe();
});
```

## Checks

- Exactly three ticks arrive | wait 400 | log "tick 1, tick 2, tick 3"

## Hint

`subscribe()` returns a `Subscription`. Keep it in a variable, and call `unsubscribe()` on it.

## Why

An interval never completes by itself, so it runs until you unsubscribe or the page closes. In a component, `takeUntilDestroyed()` does this for you, and `take(3)` is the shorter way to count.
