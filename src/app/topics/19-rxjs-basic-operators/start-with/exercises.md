# Write: Say "Loading" first

The list needs a moment. Until it is there, the stream should say `Loading…`.

## Code

```ts
import { delay, of, startWith } from 'rxjs';

const film$ = of('Spirited Away').pipe(delay(500));

film$.subscribe((text) => console.log(text));
```

## Solution

```ts
import { delay, of, startWith } from 'rxjs';

const film$ = of('Spirited Away').pipe(delay(500), startWith('Loading…'));

film$.subscribe((text) => console.log(text));
```

## Checks

- First "Loading…", then the film | log "Loading…" | wait 900 | log "Loading…, Spirited Away"

## Hint

Put it **after** `delay`. Before it, the word would be late too.

## Why

`startWith` sends its value at once, on subscribe, before the source has anything. It is also how `combineLatest` gets a first value from a form field.
