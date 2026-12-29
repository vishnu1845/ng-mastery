# Fix: The store everybody can write to

Anybody can call `cart.items$.next([])` and empty the cart. Keep the subject private, and give the outside only an Observable. `add()` keeps working.

## Code

```ts
import { BehaviorSubject } from 'rxjs';

class Cart {
  readonly items$ = new BehaviorSubject<string[]>([]);

  add(item: string) {
    this.items$.next([...this.items$.value, item]);
  }
}

const cart = new Cart();
cart.items$.subscribe((items) => console.log(items.length));
cart.add('Shuriken');
cart.add('Kunai');
```

## Solution

```ts
import { BehaviorSubject } from 'rxjs';

class Cart {
  private readonly state$ = new BehaviorSubject<string[]>([]);
  readonly items$ = this.state$.asObservable();

  add(item: string) {
    this.state$.next([...this.state$.value, item]);
  }
}

const cart = new Cart();
cart.items$.subscribe((items) => console.log(items.length));
cart.add('Shuriken');
cart.add('Kunai');
```

## Checks

- Adding still works | log "0, 1, 2"
- The outside gets an Observable, not the subject | code has "asObservable()" | code has "private"

## Hint

Two fields: `private readonly state$` for the subject, and a public one made with `asObservable()`.

## Why

`asObservable()` hides `next()`. Now `add()` is the only way in, so every change is easy to find. A signal store does the same with `asReadonly()`.
