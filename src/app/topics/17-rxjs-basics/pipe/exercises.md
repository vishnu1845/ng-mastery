# Write: From cents to a price tag

The stream sends prices in cents. Use `pipe()` with `map()`, so the console shows `$5` and `$12`.

## Code

```ts
import { map, of } from 'rxjs';

const cents$ = of(500, 1200);

cents$.subscribe((price) => console.log(price));
```

## Solution

```ts
import { map, of } from 'rxjs';

const cents$ = of(500, 1200);

cents$.pipe(map((cents) => `$${cents / 100}`)).subscribe((price) => console.log(price));
```

## Checks

- The prices are in dollars | log "$5, $12"
- The work is done in the stream | code has ".pipe(" | code has "map("

## Hint

`cents$.pipe(map((cents) => …)).subscribe(…)`. The function in `map` returns the new value.

## Why

`pipe()` doesn't change `cents$`: it returns a **new** Observable. So one source can feed many different streams, and each reader takes the one it needs.
