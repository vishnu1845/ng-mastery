# Fix: Saves that overtake each other

The user saves three times. The first save is the slowest, so it arrives last and overwrites the newest text. Every save must arrive, **in order**.

## Code

```ts
import { delay, from, mergeMap, of } from 'rxjs';

const save = (text: string, ms: number) => of(`saved ${text}`).pipe(delay(ms));

from([
  { text: 'v1', ms: 80 },
  { text: 'v2', ms: 40 },
  { text: 'v3', ms: 5 },
])
  .pipe(mergeMap(({ text, ms }) => save(text, ms)))
  .subscribe((text) => console.log(text));
```

## Solution

```ts
import { concatMap, delay, from, of } from 'rxjs';

const save = (text: string, ms: number) => of(`saved ${text}`).pipe(delay(ms));

from([
  { text: 'v1', ms: 80 },
  { text: 'v2', ms: 40 },
  { text: 'v3', ms: 5 },
])
  .pipe(concatMap(({ text, ms }) => save(text, ms)))
  .subscribe((text) => console.log(text));
```

## Checks

- All three, in order | wait 400 | log "saved v1, saved v2, saved v3"

## Hint

You need a queue: the next one starts when the one before it is finished.

## Why

`concatMap` starts a request only when the previous one has completed. Nothing is lost and nothing overtakes. The price is time: the queue takes as long as all of them together.
