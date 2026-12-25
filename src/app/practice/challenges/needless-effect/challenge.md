## Task

Click "Add gift wrap and pay": the total becomes **150**, but the customer pays only **100**. The code looks right: it adds the 50 first and then reads the total.

Find out why `total()` is still the old one at that moment, and fix it where the problem starts. Leave `payWithGiftWrap()` as it is.

## Starter

```ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Total: {{ total() }}</p>
    <p>{{ message() }}</p>
    <button (click)="addBook()">Add a book (100)</button>
    <button (click)="payWithGiftWrap()">Add gift wrap (50) and pay</button>
    <p>Paid: {{ paid() }}</p>
  `,
})
export class App {
  readonly prices = signal([100]);
  readonly paid = signal(0);
  readonly total = signal(0);
  readonly message = signal('');

  constructor() {
    effect(() => {
      this.total.set(this.prices().reduce((sum, price) => sum + price, 0));
    });
    effect(() => {
      this.message.set(this.total() >= 300 ? 'Free delivery!' : 'Delivery: 40');
    });
  }

  addBook(): void {
    this.prices.update((prices) => [...prices, 100]);
  }

  payWithGiftWrap(): void {
    this.prices.update((prices) => [...prices, 50]);
    this.paid.set(this.total());
  }
}
```

## Solution

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Total: {{ total() }}</p>
    <p>{{ message() }}</p>
    <button (click)="addBook()">Add a book (100)</button>
    <button (click)="payWithGiftWrap()">Add gift wrap (50) and pay</button>
    <p>Paid: {{ paid() }}</p>
  `,
})
export class App {
  readonly prices = signal([100]);
  readonly paid = signal(0);

  readonly total = computed(() => this.prices().reduce((sum, price) => sum + price, 0));
  readonly message = computed(() => (this.total() >= 300 ? 'Free delivery!' : 'Delivery: 40'));

  addBook(): void {
    this.prices.update((prices) => [...prices, 100]);
  }

  payWithGiftWrap(): void {
    this.prices.update((prices) => [...prices, 50]);
    this.paid.set(this.total());
  }
}
```

## Hints

1. An effect doesn't run at once. Angular runs it a moment later, after your method has finished.
2. Ask: "can this value be worked out from other signals?" The total can, so it is a `computed()`, not a signal that somebody has to set.
3. `total = computed(() => this.prices().reduce(…))`, the same for `message`. Then the constructor and the `effect` import can go.

## Why it works

An effect runs **later**, so between `prices.update()` and the effect the total is out of step, and any code in between reads the old value. A `computed()` is worked out at the moment you read it, so it is never behind. Keep effects for the outside world: storage, the tab title, a chart library.
