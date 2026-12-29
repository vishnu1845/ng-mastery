# Fix: The effect that throws NG0203

This page should log every step, but the console shows an error instead. Make it work.

## Code

```ts
import { Component, effect, OnInit, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Steps: {{ steps() }}</p>
    <button (click)="steps.set(steps() + 1)">Walk</button>
  `,
})
export class App implements OnInit {
  steps = signal(0);

  ngOnInit() {
    effect(() => console.log('steps', this.steps()));
  }
}
```

## Solution

```ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Steps: {{ steps() }}</p>
    <button (click)="steps.set(steps() + 1)">Walk</button>
  `,
})
export class App {
  steps = signal(0);

  constructor() {
    effect(() => console.log('steps', this.steps()));
  }
}
```

## Checks

- The page opens without an error | no errors
- Every step is logged | click "Walk" 2 times | see "Steps: 2" | log has "steps 0" | log has "steps 2"

## Hint

`effect()` works in the constructor and in a field. In `ngOnInit` it needs help: `effect(…, { injector: this.injector })`.

## Why

`effect()` must know which component it belongs to, so it can stop when that component is gone. Angular knows that only while it creates the component: in the constructor and in fields. `ngOnInit` runs after that.

# Predict: inject() in a click handler

What happens when you click the button?

## Code

```ts
import { Component, inject, Service } from '@angular/core';

@Service()
export class Team {
  name = 'Team 7';
}

@Component({
  selector: 'app-root',
  template: `<button (click)="show()">Show</button>`,
})
export class App {
  show() {
    const team = inject(Team);
    console.log(team.name);
  }
}
```

## Answers

- [ ] The console shows `Team 7`
- [x] Angular throws NG0203
- [ ] Nothing: the button does nothing

## Checks

- click "Show" | error "NG0203"

## Why

`inject()` works only while Angular creates something. A click comes much later. Write `private team = inject(Team)` as a field, and use `this.team` in the handler.
