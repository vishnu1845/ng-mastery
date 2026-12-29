# Predict: Two subscribers, how many requests?

What does the console show?

## Code

```ts
import { Observable } from 'rxjs';

const heroes$ = new Observable<string>((subscriber) => {
  console.log('request');
  subscriber.next('Goku');
});

heroes$.subscribe((hero) => console.log('A', hero));
heroes$.subscribe((hero) => console.log('B', hero));
```

## Answers

- [ ] request, A Goku, B Goku
- [x] request, A Goku, request, B Goku
- [ ] request, A Goku

## Checks

- log "request, A Goku, request, B Goku"

## Why

This Observable is **cold**: every subscriber starts it again, so there are two requests. `HttpClient` is cold too. To share one request between many readers, use `shareReplay(1)`.
