# Fix: The page that waits forever

The page needs the user and the theme. `forkJoin` never answers, because one of the streams never completes. We only need the theme **as it is now**.

## Code

```ts
import { BehaviorSubject, delay, forkJoin, of } from 'rxjs';

const user$ = of('Shoto').pipe(delay(50));
const theme$ = new BehaviorSubject('dark');

forkJoin({ user: user$, theme: theme$ }).subscribe(({ user, theme }) => console.log(user, theme));
```

## Solution

```ts
import { BehaviorSubject, delay, forkJoin, of, take } from 'rxjs';

const user$ = of('Shoto').pipe(delay(50));
const theme$ = new BehaviorSubject('dark');

forkJoin({ user: user$, theme: theme$.pipe(take(1)) }).subscribe(({ user, theme }) =>
  console.log(user, theme),
);
```

## Checks

- Both arrive together | wait 200 | log "Shoto dark"

## Hint

`forkJoin` wants the last value of every stream, and a `BehaviorSubject` never says "that was the last one". Which operator completes a stream after one value?

## Why

`forkJoin` is for streams that **end**, like HTTP requests: it waits until all complete, then sends one result. `take(1)` ends the theme stream after its current value.
