import { Component } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { CartLine, KEYBOARD, money, MOUSE } from '../_shared/catalog';
import { inStoreApp } from '../_shared/store-app';
import { CartStore } from './cart-store';
import { CountingCart, OwnUser, RootUser, SavedCart } from './probes';
import { CartBadge, CartPanel, ProductList } from './shop-parts';

/** A service with signals as a store: measured. */
@Component({
  imports: [CaseList, CartBadge, CartPanel, ProductList],
  selector: 'app-signal-service-store-demo',
  styleUrl: '../_shared/state-lesson.scss',
  templateUrl: './signal-service-store-demo.html',
})
export default class SignalServiceStoreDemo {
  protected readonly cases: Case[] = [
    {
      code: 'add(Keyboard), add(Keyboard), add(Mouse): read items, count and total',
      run: () =>
        inStoreApp([], (app) => {
          const cart = app.get(CartStore);
          cart.add(KEYBOARD);
          cart.add(KEYBOARD);
          cart.add(MOUSE);
          return `${cart.items().length} lines · count ${cart.count()} · total ${money(cart.total())}`;
        }),
    },
    {
      code: 'readonly items = this.lines.asReadonly(): can a component call items.set()?',
      run: () =>
        inStoreApp([], (app) => {
          const items = app.get(CartStore).items;
          return `'set' in items: ${'set' in items} · 'update' in items: ${'update' in items}`;
        }),
    },
    {
      code: 'computed total: read it 5 times, add a product, read it 5 more times',
      run: () =>
        inStoreApp([], (app) => {
          const cart = app.get(CountingCart);
          for (let i = 0; i < 5; i++) cart.total();
          cart.add(KEYBOARD);
          for (let i = 0; i < 5; i++) cart.total();
          return `10 reads · the total was computed ${cart.runs} times`;
        }),
    },
    {
      code: '(cart.items() as CartLine[]).push(Mouse): changing the array in place',
      run: () =>
        inStoreApp([], (app) => {
          const cart = app.get(CountingCart);
          cart.add(KEYBOARD);
          const before = money(cart.total());
          (cart.items() as CartLine[]).push({ ...MOUSE, quantity: 1 });
          return `the array has ${cart.items().length} lines · total still ${before}: ${money(cart.total()) === before}`;
        }),
    },
    {
      code: '@Service() vs providers: [CartStore] on a component: two components, same store?',
      run: () =>
        inStoreApp([], (app) => {
          const root = [app.mount(RootUser), app.mount(RootUser)];
          const own = [app.mount(OwnUser), app.mount(OwnUser)];
          const same = (pair: { instance: { cart: CartStore } }[]) =>
            pair[0].instance.cart === pair[1].instance.cart;
          return `root (@Service): same store ${same(root)} · providers on the component: same store ${same(own)}`;
        }),
    },
    {
      code: 'effect(() => localStorage.setItem(...)): add Keyboard, then start a new app',
      run: async () => {
        localStorage.removeItem(SavedCart.KEY);
        await inStoreApp([], async (app) => {
          app.get(SavedCart).add(KEYBOARD);
          await app.settle(); // the effect runs here
        });
        const restored = await inStoreApp([], (app) => app.get(SavedCart).items());
        localStorage.removeItem(SavedCart.KEY);
        return `the new app starts with: ${restored.map((line) => `${line.quantity} × ${line.name}`).join(', ')}`;
      },
    },
  ];
}
