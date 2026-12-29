# Predict: Set an equal object

How often does the effect run?

## Code

```ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="hero.set({ name: 'Saitama' })">Same hero</button>
    <button (click)="power.set(100)">Same power</button>
  `,
})
export class App {
  hero = signal({ name: 'Saitama' });
  power = signal(100);

  constructor() {
    effect(() => console.log('hero', this.hero().name));
    effect(() => console.log('power', this.power()));
  }
}
```

## Answers

- [ ] After both clicks, no new line: nothing really changed
- [x] "Same hero" logs again, "Same power" does not
- [ ] Both buttons log again

## Checks

- click "Same hero" | click "Same power" | log "hero Saitama, power 100, hero Saitama"

## Why

A signal compares with `Object.is`. Two numbers `100` are the same value. Two objects are two different things, even when they look alike. To compare the content, give the signal its own rule: `signal(hero, { equal: (a, b) => a.name === b.name })`.
