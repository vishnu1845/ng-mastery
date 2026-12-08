import { Component, DestroyRef, inject, signal } from '@angular/core';
import { forkJoin, map, Observable, Subscription, switchMap } from 'rxjs';
import { RequestTimeline, RequestTracker } from '../_shared/request-tracker';

interface User {
  id: number;
  name: string;
}

interface Approach {
  title: string;
  code: string;
  run: () => Observable<unknown>;
}

/** Three calls: the user first, then two calls that need the user's id. */
@Component({
  imports: [RequestTimeline],
  selector: 'app-dependent-calls-demo',
  styleUrl: './dependent-calls-demo.scss',
  templateUrl: './dependent-calls-demo.html',
})
export default class DependentCallsDemo {
  protected readonly tracker = new RequestTracker();
  protected readonly active = signal<number | null>(null);
  protected readonly result = signal<string | null>(null);
  protected readonly total = signal<number | null>(null);
  private subscription?: Subscription;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription?.unsubscribe());
  }

  // THE API: user 300 ms, orders 500 ms, address 400 ms
  private getUser(): Observable<User> {
    return this.tracker.request('getUser()', 300, { id: 7, name: 'Naruto' });
  }

  private getOrders(userId: number): Observable<string[]> {
    return this.tracker.request(`getOrders(${userId})`, 500, ['#101', '#102']);
  }

  private getAddress(userId: number): Observable<string> {
    return this.tracker.request(`getAddress(${userId})`, 400, 'Pune');
  }

  protected readonly approaches: Approach[] = [
    {
      title: 'The second call needs the first',
      code: `getUser().pipe(
  switchMap((user) => getOrders(user.id)),
)`,
      run: () => this.getUser().pipe(switchMap((user) => this.getOrders(user.id))),
    },
    {
      title: 'Keep both results',
      code: `getUser().pipe(
  switchMap((user) =>
    getOrders(user.id).pipe(map((orders) => ({ user, orders }))),
  ),
)`,
      run: () =>
        this.getUser().pipe(
          switchMap((user) =>
            this.getOrders(user.id).pipe(map((orders) => ({ user: user.name, orders }))),
          ),
        ),
    },
    {
      title: 'Then two calls in parallel',
      code: `getUser().pipe(
  switchMap((user) =>
    forkJoin({ orders: getOrders(user.id), address: getAddress(user.id) })
      .pipe(map((rest) => ({ user, ...rest }))),
  ),
)`,
      run: () =>
        this.getUser().pipe(
          switchMap((user) =>
            forkJoin({ orders: this.getOrders(user.id), address: this.getAddress(user.id) }).pipe(
              map((rest) => ({ user: user.name, ...rest })),
            ),
          ),
        ),
    },
    {
      title: 'All three one after another (slower)',
      code: `getUser().pipe(
  switchMap((user) => getOrders(user.id).pipe(
    switchMap((orders) => getAddress(user.id).pipe(
      map((address) => ({ user, orders, address })),
    )),
  )),
)`,
      run: () =>
        this.getUser().pipe(
          switchMap((user) =>
            this.getOrders(user.id).pipe(
              switchMap((orders) =>
                this.getAddress(user.id).pipe(
                  map((address) => ({ user: user.name, orders, address })),
                ),
              ),
            ),
          ),
        ),
    },
  ];

  protected start(index: number): void {
    this.subscription?.unsubscribe(); // a new run cancels the old one
    this.tracker.reset();
    this.active.set(index);
    this.result.set(null);
    this.total.set(null);
    const started = performance.now();
    this.subscription = this.approaches[index].run().subscribe((value) => {
      this.result.set(JSON.stringify(value));
      this.total.set(Math.round(performance.now() - started));
    });
  }
}
