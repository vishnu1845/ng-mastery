import { Component, inject, isDevMode } from '@angular/core';
import { getState, patchState } from '@ngrx/signals';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { CATALOG, CartLine, KEYBOARD, money, MOUSE } from '../_shared/catalog';
import { inStoreApp, plural, wait } from '../_shared/store-app';
import { CartSignalStore } from './cart.store';
import { DraftEditor, hookLog } from './probes';

/** A store for each case: provided in the case's own app. */
const withStore = [CartSignalStore];

/** NgRx SignalStore, measured. The live demo gets its own store from the component's providers. */
@Component({
  imports: [CaseList],
  selector: 'app-ngrx-signal-store-demo',
  providers: [CartSignalStore],
  styleUrl: '../_shared/state-lesson.scss',
  templateUrl: './ngrx-signal-store-demo.html',
})
export default class NgrxSignalStoreDemo {
  protected readonly store = inject(CartSignalStore);
  protected readonly products = CATALOG;
  protected readonly money = money;

  protected search(event: Event): void {
    this.store.setQuery((event.target as HTMLInputElement).value);
  }

  protected readonly cases: Case[] = [
    {
      code: 'withState({ lines: [], coupon: null, … }): what is store.lines? (its type is Signal, without set)',
      run: () =>
        inStoreApp(withStore, (app) => {
          const store = app.get(CartSignalStore);
          return `a ${typeof store.lines} (a signal): store.lines() is ${JSON.stringify(store.lines())} · 'set' in store.lines at runtime: ${'set' in store.lines}`;
        }),
    },
    {
      code: 'add(Keyboard), add(Keyboard), add(Mouse), applyCoupon("SAVE10"): read count() and total()',
      run: () =>
        inStoreApp(withStore, (app) => {
          const store = app.get(CartSignalStore);
          store.add(KEYBOARD);
          store.add(KEYBOARD);
          store.add(MOUSE);
          const before = money(store.total());
          store.applyCoupon('SAVE10');
          return `count ${store.count()} · total ${before} → ${money(store.total())}`;
        }),
    },
    {
      code: 'patchState(store, { coupon }): is lines still the same array?',
      run: () =>
        inStoreApp(withStore, (app) => {
          const store = app.get(CartSignalStore);
          store.add(KEYBOARD);
          const lines = store.lines();
          store.applyCoupon('SAVE10');
          return `same lines array: ${store.lines() === lines} · getState(store) keys: ${Object.keys(getState(store)).join(', ')}`;
        }),
    },
    {
      code: "rxMethod + a signal: setQuery('p'), setQuery('ph'), setQuery('phone') in one go, wait 400ms",
      run: () =>
        inStoreApp(withStore, async (app) => {
          const store = app.get(CartSignalStore);
          store.setQuery('p');
          store.setQuery('ph');
          store.setQuery('phone');
          await app.settle();
          await wait(400);
          await app.settle();
          return `${plural(app.requests.length, 'request')}: ${app.requests.join(', ')} · ${store.results().length} results`;
        }),
    },
    {
      code: "patchState(store, { coupon: 'HACK' }) from OUTSIDE the store (TypeScript forbids it: protectedState)",
      run: () =>
        inStoreApp(withStore, (app) => {
          const store = app.get(CartSignalStore);
          // the cast skips the type check, to see what the runtime does
          (patchState as (target: unknown, partial: object) => void)(store, { coupon: 'HACK' });
          return `at runtime, coupon() is now "${store.coupon()}"`;
        }),
    },
    {
      code: '(store.lines() as CartLine[]).push(Mouse): changing the state in place',
      run: () =>
        inStoreApp(withStore, (app) => {
          const store = app.get(CartSignalStore);
          store.add(KEYBOARD);
          store.count(); // computed once, with 1 line
          const build = isDevMode() ? 'development' : 'production';
          try {
            (store.lines() as CartLine[]).push({ ...MOUSE, quantity: 1 });
            return `${build}: no error · lines has ${store.lines().length} items, but count() still says ${store.count()}`;
          } catch (error) {
            return `${build}: ${(error as Error).name}: ${(error as Error).message}`;
          }
        }),
    },
    {
      code: 'providers: [DraftStore] on a component: create 2 editors, destroy them',
      run: () =>
        inStoreApp([], (app) => {
          hookLog.length = 0;
          const a = app.mount(DraftEditor);
          const b = app.mount(DraftEditor);
          const same = a.instance.draft === b.instance.draft;
          a.destroy();
          b.destroy();
          return `same store: ${same} · hooks: ${hookLog.join(', ')}`;
        }),
    },
  ];
}
