# Write: Your own operator

`shout()` should turn every text into capital letters with a `!`. An operator is only a function that returns a `pipe`-able function.

## Code

```ts
import { map, Observable, of } from 'rxjs';

function shout() {
  return (source$: Observable<string>) => source$;
}

of('go', 'plus ultra')
  .pipe(shout())
  .subscribe((text) => console.log(text));
```

## Solution

```ts
import { map, Observable, of } from 'rxjs';

function shout() {
  return (source$: Observable<string>) => source$.pipe(map((text) => `${text.toUpperCase()}!`));
}

of('go', 'plus ultra')
  .pipe(shout())
  .subscribe((text) => console.log(text));
```

## Checks

- Every text is shouted | log "GO!, PLUS ULTRA!"

## Hint

You get `source$`. Return `source$.pipe(…)` with the operators you already know.

## Why

An operator takes an Observable and returns another one. Most custom operators are just a few known ones with a good name, so the same `pipe` isn't copied from place to place.
