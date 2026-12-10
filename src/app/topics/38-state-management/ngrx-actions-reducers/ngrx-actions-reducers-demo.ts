import { Component, inject, isDevMode } from '@angular/core';
import { Action, createReducer, on, provideStore, State, Store } from '@ngrx/store';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { CATALOG, KEYBOARD, money, MOUSE, totalOf } from '../_shared/catalog';
import { inStoreApp, StoreApp } from '../_shared/store-app';
import { ActionLog } from './action-log';
import { CartActions } from './cart.actions';
import { cartReducer, CartState } from './cart.reducer';

interface AppState {
  cart: CartState;
}

/** The whole state of a store, right now. */
function stateOf(app: StoreApp): AppState {
  return (app.get(State) as State<AppState>).value;
}

/** A store with only the cart reducer. */
const withCart = [provideStore({ cart: cartReducer })];

/** Actions and reducers, measured. The live demo uses the store this lesson's route provides. */
@Component({
  imports: [CaseList, ActionLog],
  selector: 'app-ngrx-actions-reducers-demo',
  styleUrl: '../_shared/state-lesson.scss',
  templateUrl: './ngrx-actions-reducers-demo.html',
})
export default class NgrxActionsReducersDemo {
  private readonly store = inject(Store<AppState>);

  // LIVE: the cart slice as a signal
  protected readonly cart = this.store.selectSignal((state: AppState) => state.cart);
  protected readonly products = CATALOG;
  protected readonly money = money;
  protected readonly totalOf = totalOf;

  protected add(index: number): void {
    this.store.dispatch(CartActions.addItem({ product: CATALOG[index] }));
  }

  protected coupon(): void {
    this.store.dispatch(CartActions.applyCoupon({ coupon: 'SAVE10' }));
  }

  protected clear(): void {
    this.store.dispatch(CartActions.clear());
  }

  protected readonly cases: Case[] = [
    {
      code: 'CartActions.addItem({ product: Keyboard }): what is an action?',
      run: () => {
        const action = CartActions.addItem({ product: KEYBOARD });
        return `a plain object: { type: "${action.type}", product: { id: ${action.product.id}, … } } · the group has: ${Object.keys(CartActions).join(', ')}`;
      },
    },
    {
      code: 'store.dispatch(addItem(Keyboard)), then read the state on the very next line',
      run: () =>
        inStoreApp(withCart, (app) => {
          app.get(Store).dispatch(CartActions.addItem({ product: KEYBOARD }));
          const lines = stateOf(app).cart.lines;
          return `already ${lines.length} line: ${lines[0].quantity} × ${lines[0].name} (dispatch runs the reducer synchronously)`;
        }),
    },
    {
      code: "dispatch({ type: '[Chat] Send Message' }): an action no on() handles",
      run: () =>
        inStoreApp(withCart, (app) => {
          const before = stateOf(app).cart;
          app.get(Store).dispatch({ type: '[Chat] Send Message' });
          return `the cart state is the same object: ${stateOf(app).cart === before}`;
        }),
    },
    {
      code: 'dispatch(addItem(Mouse)): compare the state before and after',
      run: () =>
        inStoreApp(withCart, (app) => {
          const before = stateOf(app).cart;
          app.get(Store).dispatch(CartActions.addItem({ product: MOUSE }));
          const after = stateOf(app).cart;
          return `new object: ${after !== before} · the old state still has ${before.lines.length} lines · the new one ${after.lines.length}`;
        }),
    },
    {
      code: 'provideStore({ cart: cartReducer, user: userReducer }): dispatch(addItem(Mouse)). Which reducers run?',
      run: async () => {
        const calls: string[] = [];
        const counting = (name: string) => (state: unknown, action: Action) => {
          if (action.type === CartActions.addItem.type) calls.push(name);
          return name === 'cart'
            ? cartReducer(state as CartState, action)
            : userReducer(state as { name: string }, action);
        };
        const userReducer = createReducer(
          { name: 'Naruto' },
          on(CartActions.clear, (s) => s),
        );
        await inStoreApp(
          [provideStore({ cart: counting('cart'), user: counting('user') })],
          (app) => app.get(Store).dispatch(CartActions.addItem({ product: MOUSE })),
        );
        return `reducers that received "[Cart] Add Item": ${calls.join(', ')}`;
      },
    },
    {
      code: 'Read the state, then state.cart.lines.push(Mouse): changing the store from outside',
      run: () =>
        inStoreApp(withCart, (app) => {
          app.get(Store).dispatch(CartActions.addItem({ product: KEYBOARD }));
          const build = isDevMode() ? 'development' : 'production';
          try {
            stateOf(app).cart.lines.push({ ...MOUSE, quantity: 1 });
            return `${build}: no error · the line was pushed, and the store has ${stateOf(app).cart.lines.length} lines without any action`;
          } catch (error) {
            return `${build}: ${(error as Error).name}: ${(error as Error).message}`;
          }
        }),
    },
  ];
}
