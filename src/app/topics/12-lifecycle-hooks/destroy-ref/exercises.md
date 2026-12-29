# Fix: A subscription that outlives its page

After "Leave", the stream still logs. Stop it with one operator: no `Subscription`, no `ngOnDestroy`.

## Code

```ts
import { Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({ selector: 'app-live', template: `<p>Live prices</p>` })
export class Live {
  constructor() {
    interval(400).subscribe(() => console.log('price'));
  }
}

@Component({
  selector: 'app-root',
  imports: [Live],
  template: `
    @if (open()) {
      <app-live />
    }
    <button (click)="leave()">Leave</button>
  `,
})
export class App {
  open = signal(true);

  leave() {
    console.log('left');
    this.open.set(false);
  }
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({ selector: 'app-live', template: `<p>Live prices</p>` })
export class Live {
  constructor() {
    interval(400)
      .pipe(takeUntilDestroyed())
      .subscribe(() => console.log('price'));
  }
}

@Component({
  selector: 'app-root',
  imports: [Live],
  template: `
    @if (open()) {
      <app-live />
    }
    <button (click)="leave()">Leave</button>
  `,
})
export class App {
  open = signal(true);

  leave() {
    console.log('left');
    this.open.set(false);
  }
}
```

## Checks

- Prices arrive while the page is open | wait 900 | log has "price"
- After "Leave" nothing arrives | click "Leave" | wait 900 | log "left"

## Hint

The operator is already imported. It goes into `pipe()`, as the last operator.

## Why

`takeUntilDestroyed()` finds the component's `DestroyRef` by itself, because the constructor is an injection context. When the component goes, it completes the stream. Outside the constructor, pass it a `DestroyRef`.
