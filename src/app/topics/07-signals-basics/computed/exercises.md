# Fix: The total never changes

The buttons work, but the total stays at 100. Find out why, and fix it.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Bowls of ramen: {{ qty() }}</p>
    <p>Total: {{ total }}</p>
    <button (click)="qty.set(qty() + 1)">One more</button>
  `,
})
export class App {
  price = signal(100);
  qty = signal(1);
  total = this.price() * this.qty();
}
```

## Solution

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Bowls of ramen: {{ qty() }}</p>
    <p>Total: {{ total() }}</p>
    <button (click)="qty.set(qty() + 1)">One more</button>
  `,
})
export class App {
  price = signal(100);
  qty = signal(1);
  total = computed(() => this.price() * this.qty());
}
```

## Checks

- The total follows the number of bowls | see "Total: 100" | click "One more" 2 times | see "Bowls of ramen: 3" | see "Total: 300"
- The total is a computed signal | code has "computed("

## Hint

`this.price() * this.qty()` runs once, when the class is created. Wrap it in `computed(() => …)`, and read it with brackets in the template.

## Why

The old `total` was a plain number, worked out once. A `computed()` remembers which signals it read, so it works the total out again when one of them changes.

# Predict: How often does it compute?

How many times does the console show "computing"?

## Code

```ts
import { computed, signal } from '@angular/core';

const price = signal(10);
const total = computed(() => {
  console.log('computing');
  return price() * 2;
});

price.set(20);
price.set(30);

console.log(total());
console.log(total());
```

## Answers

- [ ] 3 times: once for every value of `price`
- [ ] 2 times: once for every `total()`
- [x] 1 time
- [ ] 0 times

## Checks

- log "computing, 60, 60"

## Why

A computed signal is **lazy**: the two `set()` calls run nothing, because nobody has read `total` yet. And it is **cached**: the first `total()` computes 60, the second one gets the saved answer.
