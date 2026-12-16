## Definition

A **shopping cart** is a small **[[signal-store|signal store]]**: a [[service]] that keeps the cart lines in one [[signal]] and derives everything else with [[computed]]: item count, subtotal, discount and total. Methods like `add()` and `setQuantity()` hold the rules (stock limits, remove at 0) and update the lines **[[immutability|immutably]]**. An [[effect]] saves the lines to `localStorage` after changes, and the constructor restores them, safely, so a reload keeps the cart and broken saved data doesn't crash the app.

## Example

```ts
@Service()
export class CartStore {
  private readonly storage = inject(BrowserStorage); // localStorage, safe on the server
  readonly lines = signal<CartLine[]>(this.restore());
  readonly message = signal('');

  readonly count = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));
  readonly subtotal = computed(() =>
    this.lines().reduce((sum, line) => sum + line.price * line.quantity, 0),
  );
  readonly discount = computed(() =>
    this.subtotal() >= 20000 ? Math.round(this.subtotal() / 10) : 0,
  );
  readonly total = computed(() => this.subtotal() - this.discount());

  constructor() {
    // One write after the changes settle, not one per click
    effect(() => this.storage.set('cart', JSON.stringify(this.lines())));
  }

  add(product: Product) {
    const line = this.lines().find((item) => item.id === product.id);
    const quantity = (line?.quantity ?? 0) + 1;
    if (product.stock === 0) return this.message.set(`${product.name} is out of stock`);
    if (quantity > product.stock) return this.message.set(`Only ${product.stock} in stock`);
    this.message.set('');
    this.lines.update((lines) =>
      line
        ? lines.map((item) => (item.id === product.id ? { ...item, quantity } : item))
        : [
            ...lines,
            {
              id: product.id,
              name: product.name,
              price: product.price,
              stock: product.stock,
              quantity,
            },
          ],
    );
  }

  private restore(): CartLine[] {
    try {
      const saved: unknown = JSON.parse(this.storage.get('cart') ?? '[]');
      return Array.isArray(saved) ? (saved as CartLine[]) : [];
    } catch {
      return []; // broken data: start empty instead of crashing
    }
  }
}
```

## Key points

- **Measured in the demo** (each case gets a new store on an in-memory storage):

  | Measured                                                 | Result                                                                      |
  | -------------------------------------------------------- | --------------------------------------------------------------------------- |
  | `add(Studio Headphones)` twice, `add(Fitness Band)` once | 2 lines · count 3 · subtotal ₹20,997 · discount ₹2,100 · total ₹18,897      |
  | `add(Bluetooth Speaker)`, stock 0                        | "Bluetooth Speaker is out of stock" · 0 lines                               |
  | `add(Gaming Laptop 16)` four times, stock 3              | quantity 3 · "Only 3 in stock"                                              |
  | `setQuantity(1, 0)` and `setQuantity(9, 99)`             | line 1 removed · Fitness Band × 31 (capped at the stock)                    |
  | Three `add()` calls: when does the effect save?          | writes: 1 at start · still 1 right after the 3 calls · **2** after the tick |
  | A new store on the same storage (a reload)               | count 3 · total ₹15,997 (restored)                                          |
  | Storage holds `'[{oops'`                                 | count 0 · no error thrown                                                   |
  | `0.1 + 0.2` vs `(10 + 20) / 100` paise                   | `0.30000000000000004` vs `0.3`                                              |

- **Store the inputs, compute the rest.** Only `lines` is state. Count, subtotal, discount and total are `computed()`, so they can never disagree with the lines and they recompute only when read after a change.
- **The effect batches writes.** Three quick changes caused **one** save: the effect runs once after the changes, in the next [[change-detection|change detection]]. Saving inside every method would write three times.
- **Never trust saved data.** `localStorage` can hold old formats or junk; wrap `JSON.parse` in `try/catch` and check the shape. Also check `typeof localStorage` (or use a wrapper) because it doesn't exist during [[ssr]].
- **Money as integers.** Floating point can't store 0.1 exactly. Real shops keep paise or cents as integers and format with the [[pipe|`currency` pipe]] at the end (`| currency: 'INR'`).
- **The rules live in the store**, not in the [[template|template]]: stock checks, caps and "0 removes the line" are tested once and used by every button.
- **The server has the last word:** prices and stock in the browser can be old or edited. The checkout API must recheck them.
- In bigger apps the same shape is an [[ngrx]] `signalStore` with `withState`, `withComputed` and `withMethods`, or a classic store with [[ngrx-selector|selectors]].

## Say it like this

"I'd build the cart as a signal store: one signal holds the lines, and count, subtotal, discount and total are computed from it, so they always agree. The add and setQuantity methods keep the rules, like stock limits and removing a line at zero, with immutable updates. An effect saves to localStorage and the constructor restores it inside a try-catch. In the demo, three quick adds caused one storage write, a reload restored three items, and broken saved data just gave an empty cart instead of a crash."
