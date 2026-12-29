# Predict: Typing faster than the server

What does the console show?

## Code

```ts
import { delay, of, Subject, switchMap } from 'rxjs';

const search = (text: string) => of(`results for ${text}`).pipe(delay(50));
const typing$ = new Subject<string>();

typing$.pipe(switchMap((text) => search(text))).subscribe((text) => console.log(text));

typing$.next('one');
typing$.next('one p');
typing$.next('one piece');
```

## Answers

- [ ] All three results, in order
- [x] Only `results for one piece`
- [ ] Only `results for one`

## Checks

- wait 200 | log "results for one piece"

## Why

`switchMap` drops the running request when a new value comes. With `HttpClient`, the old request is really cancelled in the browser. That is what you want for a search, and the last thing you want for "Save".
