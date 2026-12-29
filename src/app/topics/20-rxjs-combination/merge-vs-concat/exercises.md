# Predict: merge or concat?

What does the console show?

## Code

```ts
import { concat, delay, of } from 'rxjs';

const slow$ = of('slow').pipe(delay(100));
const fast$ = of('fast').pipe(delay(20));

concat(slow$, fast$).subscribe((text) => console.log(text));
```

## Answers

- [ ] fast, slow
- [x] slow, fast
- [ ] Only slow

## Checks

- wait 300 | log "slow, fast"

## Why

`concat` starts the second stream only when the first one has completed, so the order never changes. `merge` starts both at once, and the fast one would come first.
