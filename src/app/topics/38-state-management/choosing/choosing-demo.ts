import { Component } from '@angular/core';
import { ActionsSubject, provideStore, Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { KEYBOARD, money, MOUSE, Product } from '../_shared/catalog';
import { inStoreApp } from '../_shared/store-app';
import { RxCartStore } from '../behavior-subject-store/rx-cart-store';
import { CartActions } from '../ngrx-actions-reducers/cart.actions';
import { cartFeature } from '../ngrx-selectors/cart.feature';
import { CartSignalStore } from '../ngrx-signal-store/cart.store';
import { CartStore } from '../signal-service-store/cart-store';
import { StatePicker } from './state-picker';

/** The same three clicks for every approach. */
const CLICKS: Product[] = [KEYBOARD, KEYBOARD, MOUSE];

/** The same cart, four ways. */
@Component({
  imports: [CaseList, StatePicker],
  selector: 'app-choosing-demo',
  styleUrl: '../_shared/state-lesson.scss',
  templateUrl: './choosing-demo.html',
})
export default class ChoosingDemo {
  protected readonly cases: Case[] = [
    {
      code: 'Service with signals: add(Keyboard), add(Keyboard), add(Mouse)',
      run: () =>
        inStoreApp([], (app) => {
          const cart = app.get(CartStore);
          CLICKS.forEach((product) => cart.add(product));
          return `${cart.count()} items · ${money(cart.total())}`;
        }),
    },
    {
      code: 'Service with a BehaviorSubject: the same 3 calls',
      run: () =>
        inStoreApp([], async (app) => {
          const cart = app.get(RxCartStore);
          CLICKS.forEach((product) => cart.add(product));
          const [count, total] = await Promise.all([
            firstValueFrom(cart.count$),
            firstValueFrom(cart.total$),
          ]);
          return `${count} items · ${money(total)}`;
        }),
    },
    {
      code: 'NgRx Store: dispatch(addItem(…)) 3 times',
      run: () =>
        inStoreApp([provideStore({ cart: cartFeature.reducer })], (app) => {
          const store = app.get(Store);
          const types: string[] = [];
          app.get(ActionsSubject).subscribe((action) => types.push(action.type));
          CLICKS.forEach((product) => store.dispatch(CartActions.addItem({ product })));
          const count = store.selectSignal(cartFeature.selectCount)();
          const total = store.selectSignal(cartFeature.selectSubtotal)();
          return `${count} items · ${money(total)} · and a log of ${types.length - 1} actions to replay`;
        }),
    },
    {
      code: 'NgRx SignalStore: add(…) 3 times',
      run: () =>
        inStoreApp([CartSignalStore], (app) => {
          const store = app.get(CartSignalStore);
          CLICKS.forEach((product) => store.add(product));
          return `${store.count()} items · ${money(store.total())}`;
        }),
    },
  ];
}
