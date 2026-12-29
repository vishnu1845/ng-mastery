# Predict: An array, an object and nothing

What does the page show?

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<p>{{ team }} / {{ hero }} / {{ nobody }} / {{ done }}</p>`,
})
export class App {
  team = ['Naruto', 'Sakura'];
  hero = { name: 'Goku' };
  nobody = null;
  done = true;
}
```

## Answers

- [ ] Naruto,Sakura / {"name":"Goku"} / null / true
- [x] Naruto,Sakura / [object Object] / / true
- [ ] An error: `null` can't be shown

## Checks

- "p" says "Naruto,Sakura / [object Object] / / true"

## Why

Interpolation turns every value into a string, as `String(value)` does: an array gets commas, an object becomes `[object Object]`. Only `null` and `undefined` are special: they show nothing. While debugging, use the `json` pipe.
