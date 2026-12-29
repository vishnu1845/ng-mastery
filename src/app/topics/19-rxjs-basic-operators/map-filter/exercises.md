# Write: Only the strong ones

Send on only fighters with a power over 9000, and only their **names**.

## Code

```ts
import { filter, from, map } from 'rxjs';

const fighters$ = from([
  { name: 'Goku', power: 9500 },
  { name: 'Krillin', power: 1700 },
  { name: 'Vegeta', power: 9100 },
]);

fighters$.subscribe((fighter) => console.log(fighter));
```

## Solution

```ts
import { filter, from, map } from 'rxjs';

const fighters$ = from([
  { name: 'Goku', power: 9500 },
  { name: 'Krillin', power: 1700 },
  { name: 'Vegeta', power: 9100 },
]);

fighters$
  .pipe(
    filter(({ power }) => power > 9000),
    map(({ name }) => name),
  )
  .subscribe((name) => console.log(name));
```

## Checks

- Only the two names arrive | log "Goku, Vegeta"
- It is done with operators | code has "filter(" | code has "map("

## Hint

The order matters: after `map` to the name, the power is gone. So filter first.

## Why

`filter` lets a value through or not, `map` changes it. Each operator gets what the one before it sends, like stations on a belt.
