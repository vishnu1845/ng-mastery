# Predict: of or from?

What does the console show?

## Code

```ts
import { from, of } from 'rxjs';

const team = ['Naruto', 'Sakura', 'Sasuke'];

of(team).subscribe((value) => console.log('of', value.length));
from('Lee').subscribe((value) => console.log('from', value));
```

## Answers

- [ ] of 1, of 1, of 1, from Lee
- [x] of 3, from L, from e, from e
- [ ] of 3, from Lee

## Checks

- log "of 3, from L, from e, from e"

## Why

`of` sends its arguments as they are, so the whole array is **one** value. `from` takes something you can walk through, like an array, a string or a promise, and sends what is **inside**, piece by piece.
