# Fix: The method that runs too often

`total()` in the template runs again when you type a note, although the cart didn't change. Make it run only when it must.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Total: {{ total() }}</p>
    <label>Note <input (input)="note.set($event.target.value)" /></label>
    <p>{{ note() }}</p>
    <button (click)="prices.set([10, 20, 30])">Add 30</button>
  `,
})
export class App {
  prices = signal([10, 20]);
  note = signal('');

  total() {
    console.log('sum');
    return this.prices().reduce((sum, price) => sum + price, 0);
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
    <label>Note <input (input)="note.set($event.target.value)" /></label>
    <p>{{ note() }}</p>
    <button (click)="prices.set([10, 20, 30])">Add 30</button>
  `,
})
export class App {
  prices = signal([10, 20]);
  note = signal('');

  total = computed(() => {
    console.log('sum');
    return this.prices().reduce((sum, price) => sum + price, 0);
  });
}
```

## Checks

- Typing doesn't work it out again | type "a gift" in "Note" | see "a gift" | log "sum"
- New prices do | click "Add 30" | see "Total: 60" | log "sum, sum"

## Hint

The template can stay as it is: a computed signal is read with brackets too.

## Why

Angular calls a method in the template on every refresh of the page. A `computed()` remembers its answer until one of its signals changes. With a long list, that is the difference between smooth and slow typing.
