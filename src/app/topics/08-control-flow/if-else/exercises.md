# Write: Free shipping, or almost

Show `Free shipping!` when the total is 500 or more, `Almost there` from 300 on, and `Keep shopping` below that. Use one `@if` with `@else if` and `@else`.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Total: {{ total() }}</p>
    <button (click)="total.set(total() + 200)">Add 200</button>
    <!-- your @if here -->
  `,
})
export class App {
  total = signal(0);
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Total: {{ total() }}</p>
    <button (click)="total.set(total() + 200)">Add 200</button>
    @if (total() >= 500) {
      <p>Free shipping!</p>
    } @else if (total() >= 300) {
      <p>Almost there</p>
    } @else {
      <p>Keep shopping</p>
    }
  `,
})
export class App {
  total = signal(0);
}
```

## Checks

- Below 300: keep shopping | see "Keep shopping" | click "Add 200" | see "Keep shopping"
- From 300 on: almost there | click "Add 200" 2 times | see "Almost there" | don't see "Keep shopping"
- From 500 on: free | click "Add 200" 3 times | see "Free shipping!" | don't see "Almost there"

## Hint

The first condition that is true wins, so start with the highest number.

## Why

`@if` checks its conditions from the top and shows exactly one block. The other blocks are not hidden, they are not on the page at all.

# Predict: What happens to the counter?

You click "+" three times, then "Hide", then "Show". What does the counter say?

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: `<button (click)="count.set(count() + 1)">+</button> Count: {{ count() }}`,
})
export class Counter {
  count = signal(0);
}

@Component({
  selector: 'app-root',
  imports: [Counter],
  template: `
    @if (open()) {
      <app-counter />
    }
    <button (click)="open.set(!open())">{{ open() ? 'Hide' : 'Show' }}</button>
  `,
})
export class App {
  open = signal(true);
}
```

## Answers

- [ ] Count: 3
- [x] Count: 0
- [ ] Count: 1

## Checks

- click "+" 3 times | see "Count: 3" | click "Hide" | don't see "Count" | click "Show" | see "Count: 0"

## Why

`@if` **destroys** the component when the condition turns false, and creates a new one later. The new one starts at 0. To keep the state, keep it in the parent or a service, or hide the element with `[hidden]`.
