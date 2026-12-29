# Predict: Which one is it?

The two letters are sent right after each other. Which operator stands at `???`, when the console shows `a done` and nothing else?

## Code

```ts
import { delay, exhaustMap, from, of } from 'rxjs';

const work = (letter: string) => of(`${letter} done`).pipe(delay(50));
const mystery = exhaustMap; // <- the answer; run it with the others too

from(['a', 'b'])
  .pipe(mystery((letter: string) => work(letter)))
  .subscribe((text) => console.log(text));
```

## Answers

- [ ] `switchMap`
- [ ] `concatMap`
- [ ] `mergeMap`
- [x] `exhaustMap`

## Checks

- wait 200 | log "a done"

## Why

Only `exhaustMap` keeps the first and ignores the second. `switchMap` keeps the last ("b done"), `concatMap` gives both in order, `mergeMap` both at once. Say it as one line: switch cancels, concat waits, merge runs all, exhaust ignores.
