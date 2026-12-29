# Fix: The status page that shows nothing

The order moves on, but for "shipped" the page is empty. Show `On its way`, and show `Unknown status` for everything the template doesn't know.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    @switch (status()) {
      @case ('new') {
        <p>We got your order</p>
      }
      @case ('Shipped') {
        <p>On its way</p>
      }
    }
    <button (click)="status.set('shipped')">Ship</button>
    <button (click)="status.set('lost')">Lose</button>
  `,
})
export class App {
  status = signal('new');
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    @switch (status()) {
      @case ('new') {
        <p>We got your order</p>
      }
      @case ('shipped') {
        <p>On its way</p>
      }
      @default {
        <p>Unknown status</p>
      }
    }
    <button (click)="status.set('shipped')">Ship</button>
    <button (click)="status.set('lost')">Lose</button>
  `,
})
export class App {
  status = signal('new');
}
```

## Checks

- "Ship" shows "On its way" | see "We got your order" | click "Ship" | see "On its way"
- A status nobody knows is not an empty page | click "Lose" | see "Unknown status"

## Hint

`@switch` compares with `===`, so capital letters count. The block for "everything else" is `@default`.

## Why

When no `@case` is equal to the value, `@switch` shows nothing and says nothing. `@default` turns that silent hole into something you can see.
