# Fix: One error, and the search is dead

The second search fails. After that, the third one does nothing: the whole stream has ended. Move `catchError` to the right place.

## Code

```ts
import { catchError, of, Subject, switchMap, throwError } from 'rxjs';

const search = (text: string) =>
  text === 'bad' ? throwError(() => new Error('500')) : of(`found ${text}`);

const typing$ = new Subject<string>();

typing$
  .pipe(
    switchMap((text) => search(text)),
    catchError(() => of('nothing')),
  )
  .subscribe((text) => console.log(text));

typing$.next('Luffy');
typing$.next('bad');
typing$.next('Nami');
```

## Solution

```ts
import { catchError, of, Subject, switchMap, throwError } from 'rxjs';

const search = (text: string) =>
  text === 'bad' ? throwError(() => new Error('500')) : of(`found ${text}`);

const typing$ = new Subject<string>();

typing$
  .pipe(switchMap((text) => search(text).pipe(catchError(() => of('nothing')))))
  .subscribe((text) => console.log(text));

typing$.next('Luffy');
typing$.next('bad');
typing$.next('Nami');
```

## Checks

- After an error, the search goes on | log "found Luffy, nothing, found Nami"

## Hint

An error ends the stream it passes through. So catch it on the **inner** stream, before it reaches the typing.

## Why

`catchError` replaces the broken stream with a new one. Outside, it replaces the whole search with `of('nothing')`, and that completes at once. Inside `switchMap`, only this one request is replaced.
