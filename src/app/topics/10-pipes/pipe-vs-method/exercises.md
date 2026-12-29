# Predict: How often does the method run?

The page opens, then you click "Other" once. `Other` has nothing to do with `price`. What does the console show?

## Code

```ts
import { Component, Pipe, PipeTransform, signal } from '@angular/core';

@Pipe({ name: 'tax' })
export class TaxPipe implements PipeTransform {
  transform(price: number) {
    console.log('pipe');
    return price * 1.2;
  }
}

@Component({
  selector: 'app-root',
  imports: [TaxPipe],
  template: `
    <p>{{ price | tax }} {{ other() }}</p>
    <button (click)="other.set(1)">Other</button>
  `,
})
export class App {
  price = 100;
  other = signal(0);
}
```

## Answers

- [x] `pipe`, one time
- [ ] `pipe`, two times
- [ ] `pipe`, again and again

## Checks

- see "120 0" | click "Other" | see "120 1" | log "pipe"

## Why

The click refreshes the page, but `price` is the same number, so Angular reuses the pipe's last answer. A method in the template, `{{ withTax(price) }}`, would run on every refresh.
