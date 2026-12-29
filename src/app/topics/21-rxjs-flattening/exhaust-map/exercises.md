# Fix: Five clicks, five payments

An impatient user clicks "Pay" five times. While a payment is running, more clicks must be **ignored**.

## Code

```ts
import { Component } from '@angular/core';
import { delay, mergeMap, of, Subject } from 'rxjs';

const pay = () => of('paid').pipe(delay(400));

@Component({
  selector: 'app-root',
  template: `<button (click)="clicks$.next()">Pay</button>`,
})
export class App {
  protected readonly clicks$ = new Subject<void>();

  constructor() {
    this.clicks$.pipe(mergeMap(() => pay())).subscribe((text) => console.log(text));
  }
}
```

## Solution

```ts
import { Component } from '@angular/core';
import { delay, exhaustMap, of, Subject } from 'rxjs';

const pay = () => of('paid').pipe(delay(400));

@Component({
  selector: 'app-root',
  template: `<button (click)="clicks$.next()">Pay</button>`,
})
export class App {
  protected readonly clicks$ = new Subject<void>();

  constructor() {
    this.clicks$.pipe(exhaustMap(() => pay())).subscribe((text) => console.log(text));
  }
}
```

## Checks

- Fast clicks pay once | click "Pay" 5 times | wait 900 | log "paid"
- After it is done, you can pay again | click "Pay" | wait 700 | click "Pay" | wait 700 | log "paid, paid"

## Hint

One of the four operators says "I am busy" while a request runs.

## Why

`exhaustMap` ignores new values until the running request has completed. That is right for "Pay", "Login" and "Submit". A `disabled` button helps too, but it can be too slow for a double click.
