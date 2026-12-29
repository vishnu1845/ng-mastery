# Write: Save with the current theme

Only `save$` may start something. When it does, log the theme that is active at that moment: `saved in dark`.

## Code

```ts
import { BehaviorSubject, map, Subject, withLatestFrom } from 'rxjs';

const theme$ = new BehaviorSubject('light');
const save$ = new Subject<void>();

save$.subscribe(() => console.log('saved in ???'));

theme$.next('dark');
save$.next();
theme$.next('blue');
```

## Solution

```ts
import { BehaviorSubject, map, Subject, withLatestFrom } from 'rxjs';

const theme$ = new BehaviorSubject('light');
const save$ = new Subject<void>();

save$
  .pipe(
    withLatestFrom(theme$),
    map(([, theme]) => theme),
  )
  .subscribe((theme) => console.log(`saved in ${theme}`));

theme$.next('dark');
save$.next();
theme$.next('blue');
```

## Checks

- One save, with the theme of that moment | log "saved in dark"

## Hint

`withLatestFrom(theme$)` gives you a pair: the value of `save$` and the latest theme.

## Why

With `combineLatest`, every change of the theme would save again. `withLatestFrom` has one boss: only `save$` starts something, and the theme is just looked up.
