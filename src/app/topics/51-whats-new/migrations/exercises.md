# Write: One file, four old habits

This component is from Angular 15. Write it the modern way: `input()`, `output()`, `inject()` and `@if`. It must do the same.

## Code

```ts
import { NgIf } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  input,
  Input,
  output,
  Output,
  Service,
} from '@angular/core';

@Service()
export class Shop {
  readonly name = 'Weapon shop';
}

@Component({
  selector: 'app-offer',
  imports: [NgIf],
  template: `
    <p *ngIf="price < 100">Cheap at {{ shop.name }}: {{ price }}</p>
    <button (click)="bought.emit(price)">Buy</button>
  `,
})
export class Offer {
  @Input() price = 0;
  @Output() bought = new EventEmitter<number>();

  constructor(protected readonly shop: Shop) {}
}

@Component({
  selector: 'app-root',
  imports: [Offer],
  template: `<app-offer [price]="80" (bought)="log($event)" />`,
})
export class App {
  log(price: number) {
    console.log('paid', price);
  }
}
```

## Solution

```ts
import { Component, inject, input, output, Service } from '@angular/core';

@Service()
export class Shop {
  readonly name = 'Weapon shop';
}

@Component({
  selector: 'app-offer',
  template: `
    @if (price() < 100) {
      <p>Cheap at {{ shop.name }}: {{ price() }}</p>
    }
    <button (click)="bought.emit(price())">Buy</button>
  `,
})
export class Offer {
  readonly price = input(0);
  readonly bought = output<number>();
  protected readonly shop = inject(Shop);
}

@Component({
  selector: 'app-root',
  imports: [Offer],
  template: `<app-offer [price]="80" (bought)="log($event)" />`,
})
export class App {
  log(price: number) {
    console.log('paid', price);
  }
}
```

## Checks

- It works as before | see "Cheap at Weapon shop: 80" | click "Buy" | log "paid 80"
- Nothing old is left | code has no "@Input" | code has no "@Output" | code has no "*ngIf" | code has no "constructor"

## Hint

Go one by one, and run it after each: `price = input(0)`, `bought = output<number>()`, `shop = inject(Shop)`, `@if (…) { … }`. An input is a signal now, so read it with brackets.

## Why

Angular can do most of this for you: `ng generate @angular/core:signal-input-migration`, `output-migration`, `inject` and `control-flow`. Do one per pull request, so each change is easy to check.
