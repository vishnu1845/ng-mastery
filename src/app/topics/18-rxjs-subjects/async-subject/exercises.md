# Predict: The subject that waits

What does the console show?

## Code

```ts
import { AsyncSubject } from 'rxjs';

const result$ = new AsyncSubject<number>();

result$.subscribe((value) => console.log('got', value));

result$.next(1);
result$.next(2);
console.log('almost');
result$.complete();
```

## Answers

- [ ] got 1, got 2, almost
- [ ] almost, got 1, got 2
- [x] almost, got 2

## Checks

- log "almost, got 2"

## Why

An `AsyncSubject` sends only its **last** value, and only when it completes. It behaves like a Promise, and in real apps you see it rarely.
