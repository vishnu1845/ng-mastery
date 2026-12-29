# Predict: Can tap change a value?

What does the console show?

## Code

```ts
import { map, of, tap } from 'rxjs';

of(1, 2)
  .pipe(
    tap((n) => n * 100),
    map((n) => n + 1),
  )
  .subscribe((n) => console.log(n));
```

## Answers

- [ ] 101, 201
- [x] 2, 3
- [ ] 1, 2

## Checks

- log "2, 3"

## Why

`tap` looks at a value and lets it pass; what its function returns is thrown away. Use it for logging and other side effects, and `map` to change something.
