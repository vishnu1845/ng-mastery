# Fix: takeUntilDestroyed() in a method

It crashes with NG0203 when you click: the method runs outside the injection context. Give the operator what it needs.

## Code

```ts
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, take } from 'rxjs';

@Component({
  selector: 'app-root',
  template: `<button (click)="start()">Start</button>`,
})
export class App {
  start() {
    interval(30)
      .pipe(take(2), takeUntilDestroyed())
      .subscribe((n) => console.log('tick', n));
  }
}
```

## Solution

```ts
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, take } from 'rxjs';

@Component({
  selector: 'app-root',
  template: `<button (click)="start()">Start</button>`,
})
export class App {
  private readonly destroyRef = inject(DestroyRef);

  start() {
    interval(30)
      .pipe(take(2), takeUntilDestroyed(this.destroyRef))
      .subscribe((n) => console.log('tick', n));
  }
}
```

## Checks

- The ticks arrive, without an error | click "Start" | wait 200 | log "tick 0, tick 1" | no errors

## Hint

In a field, `inject(DestroyRef)` works. The operator takes it as an argument.

## Why

Without an argument, `takeUntilDestroyed()` injects `DestroyRef` itself, and that works only in the constructor or a field. In a method or `ngOnInit` you hand it over.
