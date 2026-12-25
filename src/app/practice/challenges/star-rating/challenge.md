## Task

Build a star rating that any page can use as `<app-stars [(value)]="rating" />`.

- Five buttons, named "1 star", "2 stars" … "5 stars" for screen readers (`aria-label`).
- Stars up to the value are filled (`★`), the others are empty (`☆`).
- Clicking the star that is already the value clears the rating to 0.

## Starter

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-stars',
  template: ``,
})
export class Stars {}

@Component({
  selector: 'app-root',
  imports: [Stars],
  template: `
    <h1>Rate this episode</h1>
    <app-stars />
    <p>Your rating: {{ rating() }}</p>
    <button (click)="rating.set(5)">Perfect!</button>
  `,
})
export class App {
  readonly rating = signal(3);
}
```

## Solution

```ts
import { Component, model, signal } from '@angular/core';

@Component({
  selector: 'app-stars',
  template: `
    @for (star of stars; track star) {
      <button
        [attr.aria-label]="star === 1 ? '1 star' : star + ' stars'"
        [attr.aria-pressed]="star <= value()"
        (click)="rate(star)"
      >
        {{ star <= value() ? '★' : '☆' }}
      </button>
    }
  `,
})
export class Stars {
  readonly value = model(0);
  readonly stars = [1, 2, 3, 4, 5];

  rate(star: number): void {
    this.value.update((value) => (value === star ? 0 : star));
  }
}

@Component({
  selector: 'app-root',
  imports: [Stars],
  template: `
    <h1>Rate this episode</h1>
    <app-stars [(value)]="rating" />
    <p>Your rating: {{ rating() }}</p>
    <button (click)="rating.set(5)">Perfect!</button>
  `,
})
export class App {
  readonly rating = signal(3);
}
```

## Hints

1. `readonly value = model(0);` creates an input and its change event in one line. The parent writes `[(value)]="rating"`, without brackets after `rating`.
2. Loop over `[1, 2, 3, 4, 5]` and compare: `star <= value() ? '★' : '☆'`.
3. The accessible name needs an attribute binding: `[attr.aria-label]="star + ' stars'"`.

## Why it works

`model()` is a signal the child can also write to: `value.update(…)` changes the child and the parent's signal together. That is all two-way binding is: an input `value` plus an output `valueChange`.
