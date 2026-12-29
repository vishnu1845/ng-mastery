# Fix: The late listener sees no user

The user logs in, and the page that opens later never hears about it. Change the type of the subject, so a late listener gets the current value. At the start, nobody is logged in (`null`).

## Code

```ts
import { Subject } from 'rxjs';

const user$ = new Subject<string | null>();

user$.next('Levi');

user$.subscribe((user) => console.log('page:', user));
```

## Solution

```ts
import { BehaviorSubject } from 'rxjs';

const user$ = new BehaviorSubject<string | null>(null);

user$.next('Levi');

user$.subscribe((user) => console.log('page:', user));
```

## Checks

- The page gets the user that is logged in now | log "page: Levi"

## Hint

There is a subject that always has a current value. It wants a start value in the brackets.

## Why

A `BehaviorSubject` keeps the last value and gives it to every new subscriber at once. That is why it was the classic choice for state in services, before signals.
