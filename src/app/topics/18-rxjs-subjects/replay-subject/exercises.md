# Predict: ReplaySubject(2)

What does the late subscriber see?

## Code

```ts
import { ReplaySubject } from 'rxjs';

const chat$ = new ReplaySubject<string>(2);

chat$.next('Hi');
chat$.next('Anybody here?');
chat$.next('Hello?');

chat$.subscribe((message) => console.log(message));
chat$.next('I am here');
```

## Answers

- [ ] I am here
- [ ] Hello?, I am here
- [x] Anybody here?, Hello?, I am here
- [ ] Hi, Anybody here?, Hello?, I am here

## Checks

- log "Anybody here?, Hello?, I am here"

## Why

`ReplaySubject(2)` keeps the last two values and plays them to every new subscriber, then goes on live. Unlike a `BehaviorSubject`, it has no start value and no `.value`.
