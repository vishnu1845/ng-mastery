# Predict: take(2), then complete

What does the console show?

## Code

```ts
import { of, take } from 'rxjs';

of('Genin', 'Chunin', 'Jonin')
  .pipe(take(2))
  .subscribe({
    next: (rank) => console.log(rank),
    complete: () => console.log('done'),
  });
```

## Answers

- [ ] Genin, Chunin
- [x] Genin, Chunin, done
- [ ] Genin, Chunin, Jonin, done

## Checks

- log "Genin, Chunin, done"

## Why

After the second value, `take(2)` completes the stream and unsubscribes from the source. So a stream with `take(1)` or `first()` cleans up after itself.
