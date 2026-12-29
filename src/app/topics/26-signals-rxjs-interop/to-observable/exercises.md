# Predict: How many values arrive?

You click once. What does the console show?

## Code

```ts
import { Component, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  template: `<button (click)="jump()">Jump</button>`,
})
export class App {
  level = signal(1);

  constructor() {
    toObservable(this.level).subscribe((level) => console.log(level));
  }

  jump() {
    this.level.set(2);
    this.level.set(3);
    this.level.set(4);
  }
}
```

## Answers

- [ ] 1, 2, 3, 4
- [x] 1, 4
- [ ] 4

## Checks

- click "Jump" | log "1, 4"

## Why

`toObservable` watches the signal with an effect, and effects run after your code has finished. So you see the last value of each round, not every step. When every single event counts, use a `Subject`.
