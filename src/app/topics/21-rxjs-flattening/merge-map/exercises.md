# Predict: All at once

What does the console show?

## Code

```ts
import { delay, from, mergeMap, of } from 'rxjs';

const upload = (file: string, ms: number) => of(`${file} done`).pipe(delay(ms));

from([
  { file: 'film', ms: 120 },
  { file: 'song', ms: 60 },
  { file: 'text', ms: 10 },
])
  .pipe(mergeMap(({ file, ms }) => upload(file, ms)))
  .subscribe((text) => console.log(text));
```

## Answers

- [ ] film done, song done, text done
- [x] text done, song done, film done
- [ ] text done

## Checks

- wait 300 | log "text done, song done, film done"

## Why

`mergeMap` starts everything at once and sends each answer when it comes, so the fastest is first. Nothing is dropped. When the order matters, use `concatMap`.
