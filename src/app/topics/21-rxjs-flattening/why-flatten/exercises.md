# Fix: [object Object] instead of the user

`map` returns the request itself, not its answer. Use a flattening operator, so the name arrives.

## Code

```ts
import { delay, map, of } from 'rxjs';

const getUser = (id: number) => of(`user ${id}`).pipe(delay(50));

of(7)
  .pipe(map((id) => getUser(id)))
  .subscribe((user) => console.log(typeof user === 'string' ? user : 'an Observable'));
```

## Solution

```ts
import { delay, of, switchMap } from 'rxjs';

const getUser = (id: number) => of(`user ${id}`).pipe(delay(50));

of(7)
  .pipe(switchMap((id) => getUser(id)))
  .subscribe((user) => console.log(typeof user === 'string' ? user : 'an Observable'));
```

## Checks

- The user arrives, not a stream | wait 200 | log "user 7"

## Hint

`map` puts whatever you return into the stream. You returned an Observable, and somebody has to subscribe to it.

## Why

The four flattening operators call your function **and** subscribe to what it returns. They differ in one thing only: what happens when a new value comes while the old request still runs.
