import { Component, DestroyRef, inject, signal } from '@angular/core';
import { reduce, scan, Subject, Subscription } from 'rxjs';
import { MarblePlayer } from '../_shared/marble-player';
import { emitEvery, LaneSpec } from '../_shared/marbles';

interface Item {
  name: string;
  price: number;
}

interface Cart {
  count: number;
  total: number;
}

const EMPTY_CART: Cart = { count: 0, total: 0 };
const addToCart = (cart: Cart, item: Item): Cart => ({
  count: cart.count + 1,
  total: cart.total + item.price,
});

/** scan gives every running total, reduce only the final one. */
@Component({
  imports: [MarblePlayer],
  selector: 'app-scan-reduce-demo',
  styleUrl: './scan-reduce-demo.scss',
  templateUrl: './scan-reduce-demo.html',
})
export default class ScanReduceDemo {
  protected readonly lanes = (): LaneSpec[] => {
    const numbers$ = emitEvery([1, 2, 3, 4, 5], 400);
    return [
      { code: 'numbers$', source$: numbers$, input: true },
      {
        code: 'scan((total, n) => total + n, 0)',
        source$: numbers$.pipe(scan((total, n) => total + n, 0)),
      },
      {
        code: 'reduce((total, n) => total + n, 0)',
        source$: numbers$.pipe(reduce((total, n) => total + n, 0)),
      },
      {
        code: 'scan((count) => count + 1, 0)',
        source$: numbers$.pipe(scan((count) => count + 1, 0)),
      },
    ];
  };

  // A CART: every "Add" goes into a Subject
  protected readonly items: Item[] = [
    { name: 'Book', price: 250 },
    { name: 'Pen', price: 40 },
    { name: 'Bag', price: 900 },
  ];
  protected readonly live = signal<Cart | null>(null);
  protected readonly final = signal<Cart | null>(null);
  protected readonly checkedOut = signal(false);
  private adds = new Subject<Item>();
  private subscription = new Subscription();

  constructor() {
    this.connect();
    inject(DestroyRef).onDestroy(() => this.subscription.unsubscribe());
  }

  protected add(item: Item): void {
    this.adds.next(item);
  }

  protected checkout(): void {
    this.adds.complete();
    this.checkedOut.set(true);
  }

  protected reset(): void {
    this.subscription.unsubscribe();
    this.subscription = new Subscription();
    this.adds = new Subject<Item>();
    this.live.set(null);
    this.final.set(null);
    this.checkedOut.set(false);
    this.connect();
  }

  private connect(): void {
    this.subscription.add(
      this.adds.pipe(scan(addToCart, EMPTY_CART)).subscribe((cart) => this.live.set(cart)),
    );
    this.subscription.add(
      this.adds.pipe(reduce(addToCart, EMPTY_CART)).subscribe((cart) => this.final.set(cart)),
    );
  }
}
