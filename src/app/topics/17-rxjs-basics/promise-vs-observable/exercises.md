# Predict: Lazy or eager?

What does the console show?

## Code

```ts
import { Observable } from 'rxjs';

const promise = new Promise((resolve) => {
  console.log('promise runs');
  resolve(1);
});

const observable$ = new Observable((subscriber) => {
  console.log('observable runs');
  subscriber.next(1);
});

console.log('end');

export { observable$, promise };
```

## Answers

- [ ] promise runs, observable runs, end
- [x] promise runs, end
- [ ] end
- [ ] end, promise runs

## Checks

- log "promise runs, end"

## Why

A Promise starts working the moment you create it, whether somebody waits for it or not. An Observable waits for `subscribe()`. That is also why an `HttpClient` call without `subscribe()` sends nothing.
