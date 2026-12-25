## Task

This template works, but it is written the old way. Rewrite it with `@if`, `@else`, `@for` and `@empty`, and remove `CommonModule`. The page must behave the same.

## Starter

```ts
import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [CommonModule],
  template: `
    <button (click)="loggedIn.set(!loggedIn())">Switch</button>
    <button (click)="orders.set([])">Clear orders</button>

    <div *ngIf="loggedIn(); else guest">
      <h1>Your orders</h1>
      <ul *ngIf="orders().length > 0; else none">
        <li *ngFor="let order of orders(); let i = index; trackBy: byId">
          {{ i + 1 }}. {{ order.name }}
        </li>
      </ul>
      <ng-template #none><p>No orders yet</p></ng-template>
    </div>
    <ng-template #guest><p>Please log in</p></ng-template>
  `,
})
export class App {
  readonly loggedIn = signal(true);
  readonly orders = signal([
    { id: 7, name: 'Kunai set' },
    { id: 9, name: 'Headband' },
  ]);

  byId(_index: number, order: { id: number }): number {
    return order.id;
  }
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="loggedIn.set(!loggedIn())">Switch</button>
    <button (click)="orders.set([])">Clear orders</button>

    @if (loggedIn()) {
      <h1>Your orders</h1>
      <ul>
        @for (order of orders(); track order.id) {
          <li>{{ $index + 1 }}. {{ order.name }}</li>
        } @empty {
          <li>No orders yet</li>
        }
      </ul>
    } @else {
      <p>Please log in</p>
    }
  `,
})
export class App {
  readonly loggedIn = signal(true);
  readonly orders = signal([
    { id: 7, name: 'Kunai set' },
    { id: 9, name: 'Headband' },
  ]);
}
```

## Hints

1. `*ngIf="x; else y"` with an `<ng-template #y>` becomes `@if (x) { … } @else { … }`. The template next to it goes away.
2. `trackBy: byId` becomes `track order.id`, so the `byId` method isn't needed any more.
3. The index is always there as `$index`, and `@empty` replaces the check for `length > 0`.

## Why it works

The new blocks are part of the template language, so there is nothing to import and the compiler narrows types inside them. `track` is required in `@for`, which removes the most common performance mistake of `*ngFor`. `ng generate @angular/core:control-flow` does this for a whole project.
