# Predict: Late for the party

What does the console show?

## Code

```ts
import { Subject } from 'rxjs';

const news$ = new Subject<string>();

news$.next('one');
news$.subscribe((text) => console.log('A', text));
news$.next('two');
news$.subscribe((text) => console.log('B', text));
news$.next('three');
```

## Answers

- [ ] A one, A two, B two, A three, B three
- [x] A two, A three, B three
- [ ] A two, B two, A three, B three

## Checks

- log "A two, A three, B three"

## Why

A Subject remembers nothing. You get only what is sent **after** you subscribed: A misses "one", B misses "one" and "two". Good for events, wrong for state.
