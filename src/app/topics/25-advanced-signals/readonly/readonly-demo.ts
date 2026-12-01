import { Component, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { CartStore } from './cart-store';

const PRODUCTS = ['Keyboard', 'Mouse', 'Monitor', 'Headphones'];

/** A store that hands out read-only signals: what can a component do with them? */
@Component({
  imports: [CaseList],
  providers: [CartStore],
  selector: 'app-readonly-demo',
  styleUrl: './readonly-demo.scss',
  templateUrl: './readonly-demo.html',
})
export default class ReadonlyDemo {
  protected readonly store = inject(CartStore);
  protected readonly products = PRODUCTS;

  protected readonly cases: Case[] = [
    {
      code: 'typeof store.items.set',
      run: () =>
        `${typeof (this.store.items as unknown as { set?: unknown }).set}: no set(), no update()`,
    },
    {
      code: "store.add('Cable');\nstore.items().at(-1)",
      run: () => {
        this.store.add('Cable');
        return `"${this.store.items().at(-1)}": the read-only view is live, not a copy`;
      },
    },
    {
      code: '_items.asReadonly() === _items.asReadonly()',
      run: () => {
        const writable = (this.store as unknown as { _items: { asReadonly(): unknown } })._items;
        return `${writable.asReadonly() === writable.asReadonly()}: Angular reuses the same read-only function`;
      },
    },
    {
      code: "store.items().push('Hacked');   // ❌ mutate the array inside\nstore.items().length, store.count()",
      run: () => {
        void this.store.count(); // make sure count() is up to date first
        (this.store.items() as string[]).push('Hacked');
        return `items has ${this.store.items().length}, count() says ${this.store.count()}: read-only is shallow, and the change went unnoticed`;
      },
    },
  ];
}
