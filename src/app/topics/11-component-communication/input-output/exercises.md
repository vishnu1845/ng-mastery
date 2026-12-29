# Write: The child that asks for one more

`Item` shows a name and has a "+" button. Give it an **input** `name` and an **output** `added`, so the parent can count.

## Code

```ts
import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-item',
  template: `
    <span>???</span>
    <button>+</button>
  `,
})
export class Item {
  // name and added
}

@Component({
  selector: 'app-root',
  imports: [Item],
  template: `
    <app-item />
    <p>In the cart: {{ count() }}</p>
  `,
})
export class App {
  count = signal(0);

  addOne() {
    this.count.update((count) => count + 1);
  }
}
```

## Solution

```ts
import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-item',
  template: `
    <span>{{ name() }}</span>
    <button (click)="added.emit()">+</button>
  `,
})
export class Item {
  readonly name = input.required<string>();
  readonly added = output();
}

@Component({
  selector: 'app-root',
  imports: [Item],
  template: `
    <app-item name="Ramen" (added)="addOne()" />
    <p>In the cart: {{ count() }}</p>
  `,
})
export class App {
  count = signal(0);

  addOne() {
    this.count.update((count) => count + 1);
  }
}
```

## Checks

- The parent gives the name "Ramen" | see "Ramen" | don't see "???"
- "+" counts in the parent | see "In the cart: 0" | click "+" 2 times | see "In the cart: 2"

## Hint

Data goes down with `name = input.required<string>()`, events go up with `added = output()` and `added.emit()`. The parent listens with `(added)="…"`.

## Why

The child doesn't know what a cart is. It only says "somebody pressed plus", and the parent decides what that means. That is why the same child works on any page.
