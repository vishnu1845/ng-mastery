# Fix: A promise that never ends

`lastValueFrom` waits forever, because this stream never completes. We only need the **first** price.

## Code

```ts
import { interval, lastValueFrom, map } from 'rxjs';

const price$ = interval(50).pipe(map((n) => 100 + n));

const price = await lastValueFrom(price$);
console.log('price', price);
```

## Solution

```ts
import { firstValueFrom, interval, map } from 'rxjs';

const price$ = interval(50).pipe(map((n) => 100 + n));

const price = await firstValueFrom(price$);
console.log('price', price);
```

## Checks

- The first price arrives | wait 300 | log "price 100"

## Hint

There is a sister function that takes the first value and unsubscribes at once.

## Why

`lastValueFrom` can only know the last value when the stream completes. An interval, a form or a route never does. `firstValueFrom` resolves with the first value and leaves.
