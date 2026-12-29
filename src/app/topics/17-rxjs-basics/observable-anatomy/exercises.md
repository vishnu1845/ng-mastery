# Predict: Nobody subscribed

What does the console show?

## Code

```ts
import { Observable } from 'rxjs';

const rasengan$ = new Observable<string>((subscriber) => {
  console.log('charging');
  subscriber.next('hit');
});

console.log('ready');
```

## Answers

- [ ] charging, ready
- [ ] charging, hit, ready
- [x] ready

## Checks

- log "ready"

## Why

An Observable is only a recipe. The function inside runs when somebody calls `subscribe()`, once for every subscriber. No subscriber, no work.
