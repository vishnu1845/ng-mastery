## Task

An impatient user clicks "Pay" three times and pays three times. While a payment is running, more clicks must be **ignored**. After it finishes, paying again works.

Solve it in the stream, with the right operator. The button has to stay enabled.

## Starter

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { mergeMap, Subject } from 'rxjs';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="pay$.next()">Pay</button>
    <p>Payments: {{ payments() }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);

  readonly pay$ = new Subject<void>();
  readonly payments = signal(0);

  constructor() {
    this.pay$
      .pipe(
        mergeMap(() => this.http.post('/api/payments', { amount: 100 })),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.payments.update((count) => count + 1));
  }
}
```

## Solution

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { exhaustMap, Subject } from 'rxjs';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="pay$.next()">Pay</button>
    <p>Payments: {{ payments() }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);

  readonly pay$ = new Subject<void>();
  readonly payments = signal(0);

  constructor() {
    this.pay$
      .pipe(
        exhaustMap(() => this.http.post('/api/payments', { amount: 100 })),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.payments.update((count) => count + 1));
  }
}
```

## Hints

1. Say what should happen with a click while a request runs. Cancel the old one? Wait? Ignore the new one?
2. `switchMap` cancels the old, `concatMap` waits, `mergeMap` runs all of them, `exhaustMap` ignores the new.
3. `switchMap` is dangerous here: the browser stops listening, but the server may already have taken the money.

## Why it works

`exhaustMap` is busy until its request finishes, and drops everything that comes in the meantime. That makes it the operator for pay, submit and login buttons. An easy way to remember the four: switch = latest, concat = queue, merge = all, exhaust = first.
