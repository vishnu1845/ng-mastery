# Predict: Only different values

What does the console show?

## Code

```ts
import { distinctUntilChanged, of } from 'rxjs';

of('a', 'a', 'b', 'a', 'a')
  .pipe(distinctUntilChanged())
  .subscribe((key) => console.log(key));
```

## Answers

- [ ] a, b
- [x] a, b, a
- [ ] a, a, b, a, a

## Checks

- log "a, b, a"

## Why

It compares each value only with the one **right before** it, so the later "a" is new again. `distinct()` remembers everything and would give a, b. For objects, pass a compare function: two equal-looking objects are not `===`.
