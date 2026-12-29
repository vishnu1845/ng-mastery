# Fix: A search on every letter

Three letters, three searches. Search only when the typing has stopped for 100 ms.

## Code

```ts
import { debounceTime, Subject } from 'rxjs';

const typing$ = new Subject<string>();

typing$.subscribe((text) => console.log('search', text));

typing$.next('n');
typing$.next('na');
typing$.next('nar');
```

## Solution

```ts
import { debounceTime, Subject } from 'rxjs';

const typing$ = new Subject<string>();

typing$.pipe(debounceTime(100)).subscribe((text) => console.log('search', text));

typing$.next('n');
typing$.next('na');
typing$.next('nar');
```

## Checks

- One search, for the last text | wait 300 | log "search nar"

## Hint

The operator is already imported. It takes the pause in milliseconds.

## Why

`debounceTime` starts its clock again with every value and lets only the last one through, after the silence. `throttleTime` is the opposite: the first one goes through, then it is quiet for a while.
