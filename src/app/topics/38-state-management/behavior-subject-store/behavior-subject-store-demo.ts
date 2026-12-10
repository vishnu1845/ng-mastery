import { Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { KEYBOARD, MOUSE } from '../_shared/catalog';
import { inStoreApp } from '../_shared/store-app';
import { LeakyBadge, received, SafeBadge } from './probes';
import { RxCartStore } from './rx-cart-store';
import { RxCartBadge, RxCartPanel, RxProductList } from './rx-shop-parts';

/** A service with a BehaviorSubject as a store: measured. */
@Component({
  imports: [CaseList, RxCartBadge, RxCartPanel, RxProductList],
  selector: 'app-behavior-subject-store-demo',
  styleUrl: '../_shared/state-lesson.scss',
  templateUrl: './behavior-subject-store-demo.html',
})
export default class BehaviorSubjectStoreDemo {
  protected readonly cases: Case[] = [
    {
      code: 'add(Keyboard), add(Mouse), THEN count$.subscribe(): what does the late subscriber get?',
      run: () =>
        inStoreApp([], (app) => {
          const cart = app.get(RxCartStore);
          cart.add(KEYBOARD);
          cart.add(MOUSE);
          const got: number[] = [];
          cart.count$.subscribe((count) => got.push(count)).unsubscribe();
          return `it gets [${got.join(', ')}] at once, without waiting`;
        }),
    },
    {
      code: 'state$ = this.state.asObservable(): can a component call state$.next()?',
      run: () =>
        inStoreApp([], (app) => {
          const state$ = app.get(RxCartStore).state$;
          return `'next' in state$: ${'next' in state$} · instanceof Subject: ${state$ instanceof Subject}`;
        }),
    },
    {
      code: 'Subscribe to state$ and count$, then add(Keyboard), applyCoupon("SAVE10"), applyCoupon("SAVE20")',
      run: () =>
        inStoreApp([], (app) => {
          const cart = app.get(RxCartStore);
          const state: unknown[] = [];
          const count: number[] = [];
          const subs = [
            cart.state$.subscribe((value) => state.push(value)),
            cart.count$.subscribe((value) => count.push(value)),
          ];
          cart.add(KEYBOARD);
          cart.applyCoupon('SAVE10');
          cart.applyCoupon('SAVE20');
          subs.forEach((sub) => sub.unsubscribe());
          return `state$ emitted ${state.length} times · count$ (distinctUntilChanged) emitted ${count.length} times: [${count.join(', ')}]`;
        }),
    },
    {
      code: 'subscribe() in ngOnInit with no unsubscribe vs pipe(takeUntilDestroyed()). Destroy both, then add 3 products',
      run: () =>
        inStoreApp([], (app) => {
          received.leaky = 0;
          received.safe = 0;
          const leaky = app.mount(LeakyBadge);
          const safe = app.mount(SafeBadge);
          leaky.destroy();
          safe.destroy();
          const cart = app.get(RxCartStore);
          cart.add(KEYBOARD);
          cart.add(MOUSE);
          cart.add(KEYBOARD);
          return `values after destroy: no unsubscribe ${received.leaky} · takeUntilDestroyed ${received.safe}`;
        }),
    },
    {
      code: 'count = toSignal(cart.count$, { requireSync: true }): add(Mouse), read count()',
      run: () =>
        inStoreApp([], (app) => {
          const cart = app.get(RxCartStore);
          const count = toSignal(cart.count$, { requireSync: true, injector: app.appRef.injector });
          const before = count();
          cart.add(MOUSE);
          return `before: ${before} · after: ${count()} (no async pipe, no subscribe)`;
        }),
    },
  ];
}
