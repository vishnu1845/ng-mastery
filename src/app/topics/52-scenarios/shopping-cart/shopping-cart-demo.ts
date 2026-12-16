import {
  ApplicationRef,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
} from '@angular/core';
import { MOCK_DATA, Product } from '@core/mock-api/mock-data';
import { BrowserStorage } from '@core/platform/browser-storage';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { CartStore } from './cart-store';
import { ShopCart } from './shop-cart';

/** localStorage stand-in for the cases: the real one keeps the live cart. */
class MemoryStorage {
  readonly saved = new Map<string, string>();
  writes = 0;

  get(key: string): string | null {
    return this.saved.get(key) ?? null;
  }

  set(key: string, value: string): void {
    this.writes++;
    this.saved.set(key, value);
  }
}

const product = (id: number) => MOCK_DATA.products.find((item) => item.id === id) as Product;
const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

@Component({
  selector: 'app-shopping-cart-demo',
  imports: [CaseList, ShopCart],
  templateUrl: './shopping-cart-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class ShoppingCartDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);

  /** A fresh CartStore on its own storage; destroyed after the case. */
  private async cart(
    run: (cart: CartStore, storage: MemoryStorage) => string | Promise<string>,
    storage = new MemoryStorage(),
  ): Promise<string> {
    const injector = createEnvironmentInjector(
      [{ provide: BrowserStorage, useValue: storage }, CartStore],
      this.env,
    );
    try {
      return await run(injector.get(CartStore), storage);
    } finally {
      injector.destroy();
    }
  }

  protected readonly cases: Case[] = [
    {
      code: 'add(Studio Headphones) twice, add(Fitness Band) once',
      run: () =>
        this.cart((cart) => {
          cart.add(product(1));
          cart.add(product(1));
          cart.add(product(9));
          return `lines: ${cart.lines().length} · count: ${cart.count()} · subtotal ${rupees(cart.subtotal())} · discount ${rupees(cart.discount())} · total ${rupees(cart.total())}`;
        }),
    },
    {
      code: 'add(Bluetooth Speaker): stock 0',
      run: () =>
        this.cart((cart) => {
          cart.add(product(3));
          return `message: ${cart.message()} · lines: ${cart.lines().length}`;
        }),
    },
    {
      code: 'add(Gaming Laptop 16) four times: stock 3',
      run: () =>
        this.cart((cart) => {
          for (let click = 0; click < 4; click++) cart.add(product(5));
          return `quantity: ${cart.lines()[0].quantity} · message: ${cart.message()}`;
        }),
    },
    {
      code: 'setQuantity(1, 0) and setQuantity(9, 99) (stock 31)',
      run: () =>
        this.cart((cart) => {
          cart.add(product(1));
          cart.add(product(9));
          cart.setQuantity(1, 0);
          cart.setQuantity(9, 99);
          return `lines: ${cart
            .lines()
            .map((line) => `${line.name} × ${line.quantity}`)
            .join(', ')}`;
        }),
    },
    {
      code: 'Three add() calls: when does the effect write to storage?',
      run: () =>
        this.cart(async (cart, storage) => {
          await this.appRef.whenStable();
          const start = storage.writes;
          cart.add(product(1));
          cart.add(product(2));
          cart.add(product(2));
          const before = storage.writes;
          await this.appRef.whenStable();
          return `writes: ${start} at start · ${before} right after the 3 calls · ${storage.writes} after the tick`;
        }),
    },
    {
      code: 'A new CartStore on the same storage (a page reload)',
      run: async () => {
        const storage = new MemoryStorage();
        await this.cart(async (cart) => {
          cart.add(product(1));
          cart.add(product(2));
          cart.add(product(2));
          await this.appRef.whenStable();
          return '';
        }, storage);
        return this.cart(
          (cart) => `count after the reload: ${cart.count()} · total ${rupees(cart.total())}`,
          storage,
        );
      },
    },
    {
      code: "Saved data is broken: storage holds '[{oops'",
      run: () => {
        const storage = new MemoryStorage();
        storage.set('ng-mastery:cart', '[{oops');
        return this.cart((cart) => `count: ${cart.count()} · no error thrown`, storage);
      },
    },
    {
      code: 'Money as decimals vs integers: 0.1 + 0.2 and 10 + 20 paise',
      run: () => `0.1 + 0.2 = ${0.1 + 0.2} · (10 + 20) / 100 = ${(10 + 20) / 100}`,
    },
  ];
}
