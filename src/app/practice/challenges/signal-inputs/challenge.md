## Task

`Price` is an old-style component: `@Input()`, `@Output()` with an `EventEmitter`, and `ngOnChanges()` to work out the final price. Move it to `input()`, `output()` and `computed()`. The parent's template stays the same.

## Starter

```ts
import { Component, EventEmitter, Input, OnChanges, Output, signal } from '@angular/core';

@Component({
  selector: 'app-price',
  template: `
    <p>{{ name }}: {{ final }}</p>
    <button (click)="buy.emit(name)">Buy</button>
  `,
})
export class Price implements OnChanges {
  @Input({ required: true }) name!: string;
  @Input() amount = 0;
  @Input() discount = 0;
  @Output() buy = new EventEmitter<string>();

  final = 0;

  ngOnChanges(): void {
    this.final = this.amount - (this.amount * this.discount) / 100;
  }
}

@Component({
  selector: 'app-root',
  imports: [Price],
  template: `
    <app-price name="Katana" [amount]="1000" [discount]="discount()" (buy)="bought.set($event)" />
    <button (click)="discount.set(50)">Half price</button>
    <p>Bought: {{ bought() }}</p>
  `,
})
export class App {
  readonly discount = signal(10);
  readonly bought = signal('nothing');
}
```

## Solution

```ts
import { Component, computed, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-price',
  template: `
    <p>{{ name() }}: {{ final() }}</p>
    <button (click)="buy.emit(name())">Buy</button>
  `,
})
export class Price {
  readonly name = input.required<string>();
  readonly amount = input(0);
  readonly discount = input(0);
  readonly buy = output<string>();

  readonly final = computed(() => this.amount() - (this.amount() * this.discount()) / 100);
}

@Component({
  selector: 'app-root',
  imports: [Price],
  template: `
    <app-price name="Katana" [amount]="1000" [discount]="discount()" (buy)="bought.set($event)" />
    <button (click)="discount.set(50)">Half price</button>
    <p>Bought: {{ bought() }}</p>
  `,
})
export class App {
  readonly discount = signal(10);
  readonly bought = signal('nothing');
}
```

## Hints

1. `@Input({ required: true }) name!: string` becomes `name = input.required<string>()`, and an optional one becomes `input(0)`.
2. Inputs are now signals: read them with brackets, also in the template: `name()`.
3. `ngOnChanges()` only existed to work out `final`. A `computed()` does the same and can't be forgotten.

## Why it works

With signal inputs, "when an input changes, work this out again" is just a `computed()`. There is no lifecycle hook, no `!`, and no moment when `final` is still the old value. For a whole project there are schematics: `ng generate @angular/core:signal-input-migration`.
