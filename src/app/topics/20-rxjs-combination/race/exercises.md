# Predict: The first one wins

What does the console show?

## Code

```ts
import { interval, map, race, take } from 'rxjs';

const tokyo$ = interval(60).pipe(
  map((n) => `tokyo ${n}`),
  take(2),
);
const paris$ = interval(25).pipe(
  map((n) => `paris ${n}`),
  take(2),
);

race(tokyo$, paris$).subscribe((text) => console.log(text));
```

## Answers

- [ ] paris 0
- [x] paris 0, paris 1
- [ ] paris 0, paris 1, tokyo 0, tokyo 1

## Checks

- wait 300 | log "paris 0, paris 1"

## Why

`race` listens to everybody until the first value arrives. Then it stays with the winner and unsubscribes from the others. You get all the winner's values, not only the first.
