import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { combineLatest, interval, map, Subject, Subscription, withLatestFrom } from 'rxjs';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { emitEvery, LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';
import { joined } from '../_shared/requests';

interface Order {
  at: string;
  price: number;
}

/** The clicks decide WHEN; the other stream only gives its latest value. */
@Component({
  imports: [MarblePlayer],
  selector: 'app-with-latest-from-demo',
  styleUrl: './with-latest-from-demo.scss',
  templateUrl: './with-latest-from-demo.html',
})
export default class WithLatestFromDemo {
  protected readonly lanes = (): LaneSpec[] => {
    const clicks$ = emitEvery(['c1', 'c2', 'c3', 'c4'], 400);
    const prices$ = emitEvery(['p1', 'p2', 'p3', 'p4', 'p5'], 500);
    return [
      { code: 'clicks$ (every 400 ms)', source$: clicks$, input: true },
      { code: 'prices$ (every 500 ms)', source$: prices$, input: true },
      {
        code: 'clicks$.pipe(withLatestFrom(prices$))',
        source$: clicks$.pipe(withLatestFrom(prices$)),
        show: joined,
      },
      {
        code: 'combineLatest([clicks$, prices$])   // for comparison',
        source$: combineLatest([clicks$, prices$]),
        show: joined,
      },
    ];
  };

  // BUY AT THE CURRENT PRICE: a live ticker, and a button
  protected readonly price = signal<number | null>(null);
  protected readonly orders = signal<Order[]>([]);
  protected readonly clicks = signal(0);
  private readonly buys = new Subject<void>();
  private readonly subscription = new Subscription();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription.unsubscribe());
    // Browser only: a ticker on the server would keep the page from finishing
    afterNextRender(() => this.startTicker());
  }

  protected buy(): void {
    this.clicks.update((count) => count + 1);
    this.buys.next();
  }

  private startTicker(): void {
    let current = 2450;
    const prices = new Subject<number>(); // ONE ticker, shared by the display and the orders
    this.subscription.add(prices.subscribe((price) => this.price.set(price)));
    this.subscription.add(
      this.buys.pipe(withLatestFrom(prices)).subscribe(([, price]) => {
        const at = new Date().toLocaleTimeString();
        this.orders.update((orders) => [{ at, price }, ...orders].slice(0, 5));
      }),
    );
    this.subscription.add(
      interval(1000)
        .pipe(map(() => (current += Math.round(Math.random() * 40 - 20))))
        .subscribe(prices),
    );
  }
}
