# Predict: Change the inside of an object

You click "Birthday". Does `ngOnChanges` run again?

## Code

```ts
import { Component, Input, OnChanges } from '@angular/core';

@Component({ selector: 'app-hero', template: `` })
export class Hero implements OnChanges {
  @Input() hero!: { age: number };

  ngOnChanges() {
    console.log('changed');
  }
}

@Component({
  selector: 'app-root',
  imports: [Hero],
  template: `
    <app-hero [hero]="hero" />
    <button (click)="birthday()">Birthday</button>
  `,
})
export class App {
  hero = { age: 17 };

  birthday() {
    this.hero.age++;
    console.log('now', this.hero.age);
  }
}
```

## Answers

- [ ] Yes: `changed`, `now 18`, `changed`
- [x] No: `changed`, `now 18`
- [ ] It never runs: only `now 18`

## Checks

- click "Birthday" | log "changed, now 18"

## Why

`ngOnChanges` runs when the parent passes a **new value**. `age++` changes the same object, so for Angular nothing was passed. Give the child a new object: `this.hero = { ...this.hero, age: 18 }`.
