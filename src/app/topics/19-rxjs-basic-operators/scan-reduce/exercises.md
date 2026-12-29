# Write: A running total

Coins arrive one by one. Show the total **after every coin**: 5, 15, 35.

## Code

```ts
import { of, scan } from 'rxjs';

const coins$ = of(5, 10, 20);

coins$.subscribe((coin) => console.log(coin));
```

## Solution

```ts
import { of, scan } from 'rxjs';

const coins$ = of(5, 10, 20);

coins$.pipe(scan((total, coin) => total + coin, 0)).subscribe((total) => console.log(total));
```

## Checks

- The total grows with every coin | log "5, 15, 35"

## Hint

`scan((total, coin) => …, 0)` works like an array's `reduce`, but it sends every step.

## Why

`scan` sends the result after every value, so it works on streams that never end. `reduce` sends only one result, when the stream completes: 35.
