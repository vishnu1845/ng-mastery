# Predict: Pairs with zip

What does the console show?

## Code

```ts
import { of, zip } from 'rxjs';

const ninja$ = of('Naruto', 'Sasuke', 'Sakura');
const element$ = of('wind', 'lightning');

zip(ninja$, element$).subscribe(([ninja, element]) => console.log(ninja, element));
```

## Answers

- [ ] Naruto wind, Sasuke lightning, Sakura undefined
- [x] Naruto wind, Sasuke lightning
- [ ] Naruto lightning, Sasuke lightning, Sakura lightning

## Checks

- log "Naruto wind, Sasuke lightning"

## Why

`zip` builds pairs by position: first with first, second with second. When one stream ends, there are no more pairs, so Sakura stays alone. `combineLatest` would pair the **latest** values instead.
