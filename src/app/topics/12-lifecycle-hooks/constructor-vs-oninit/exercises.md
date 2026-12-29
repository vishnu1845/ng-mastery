# Fix: The input that isn't there yet

The card crashes with NG0950: it reads its input in the constructor. Fix it without changing the page.

## Code

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-hero',
  template: `<p>{{ greeting }}</p>`,
})
export class Hero {
  readonly name = input.required<string>();
  greeting = '';

  constructor() {
    this.greeting = `Hello, ${this.name()}`;
  }
}

@Component({
  selector: 'app-root',
  imports: [Hero],
  template: `<app-hero name="Mikasa" />`,
})
export class App {}
```

## Solution

```ts
import { Component, input, OnInit } from '@angular/core';

@Component({
  selector: 'app-hero',
  template: `<p>{{ greeting }}</p>`,
})
export class Hero implements OnInit {
  readonly name = input.required<string>();
  greeting = '';

  ngOnInit() {
    this.greeting = `Hello, ${this.name()}`;
  }
}

@Component({
  selector: 'app-root',
  imports: [Hero],
  template: `<app-hero name="Mikasa" />`,
})
export class App {}
```

## Checks

- The card greets Mikasa | see "Hello, Mikasa" | no errors

## Hint

Angular creates the class first and sets the inputs after that. Which hook runs right after the inputs are set?

## Why

The constructor runs before any input has a value, `ngOnInit` runs right after. Even better here is `greeting = computed(() => …)`: it needs no hook, and it follows when the name changes.
