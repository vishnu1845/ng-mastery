# Predict: When does the total appear?

What does the console show?

## Code

```ts
import { combineLatest, Subject } from 'rxjs';

const price$ = new Subject<number>();
const qty$ = new Subject<number>();

combineLatest([price$, qty$]).subscribe(([price, qty]) => console.log(price * qty));

price$.next(10);
price$.next(20);
qty$.next(3);
qty$.next(4);
```

## Answers

- [ ] 30, 60, 80
- [x] 60, 80
- [ ] 80

## Checks

- log "60, 80"

## Why

`combineLatest` stays silent until **every** stream has sent something. The first `qty` arrives when the price is already 20, so 10 is never used. After that, every change gives a new result.
