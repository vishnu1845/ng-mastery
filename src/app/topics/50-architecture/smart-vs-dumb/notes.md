## Definition

Split a screen into **smart** and **dumb** [[component|components]]. A **smart component** (also called a container) knows where the data comes from: it injects [[service|services]], holds state, and decides what each click means. A **presentational component** (dumb) only shows what it gets through **inputs** and reports what the user did through **outputs**; it injects nothing about the app. Dumb components are easy to reuse, test and reason about, and with [[onpush|`OnPush`]] they re-render only when their own inputs change.

## Example

```ts
// Dumb: inputs in, outputs out, no services
@Component({
  selector: 'app-order-row',
  template: `
    <span>{{ order().guest }}: {{ order().dish }}</span>
    <span>{{ order().status }}</span>
    <button type="button" (click)="served.emit(order().id)">Serve</button>
  `,
})
export class OrderRow {
  readonly order = input.required<Order>();
  readonly served = output<number>();
}

// Smart: owns the data and decides what "served" means
@Component({
  selector: 'app-orders-page',
  imports: [OrderRow],
  providers: [OrderBook],
  template: `
    @for (order of book.orders(); track order.id) {
      <app-order-row [order]="order" (served)="book.serve($event)" />
    }
  `,
})
export class OrdersPage {
  protected readonly book = inject(OrderBook);
}
```

```ts
// OrderBook: a new array and a new object for the changed order only
serve(id: number): void {
  this.orders.update((orders) =>
    orders.map((order) => (order.id === id ? { ...order, status: 'served' } : order)),
  );
}
```

## Key points

- **Measured in the demo:**

  | Measured                                                             | Result                                                                              |
  | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
  | `OrderRow` alone with `[order]="naruto"`, no providers anywhere      | renders "Naruto: Miso ramen", status cooking                                        |
  | Clicking Serve on the lone row                                       | `served` emitted `[1]` · the row still says cooking (only the parent can change it) |
  | `book.serve(2)`: a new array and a new order 2                       | renders: page 1 → 2, rows `1 1 1` → `1 2 1` (only row 2 re-rendered)                |
  | Typing a kitchen note (page state the rows never see)                | page 1 → 2, rows stay `1 1 1`                                                       |
  | `book.serveInPlace(3)`: `order.status = 'served'` on the same object | the data says served · row 3 still shows cooking (OnPush saw the same input object) |
  | Clicking row 1's Serve button inside the page                        | the page logs `served(1)` · row 1 now shows served                                  |

- **Data down, events up.** The dumb row never changes its input; it emits an output and the smart parent changes the data. That is why the lone row still said cooking after the click.
- **Immutable updates make `OnPush` cheap.** A new object for the changed order (and the same objects for the rest) re-renders one row. Mutating an object in place keeps the same reference, so an `OnPush` child shows stale data, as row 3 did.
- **Not every component must be one or the other.** A dumb component can keep small UI state (open or closed, hover), and a big page can have several smart children. The rule is about where the app's data and decisions live.
- **How to spot a smart component:** it injects services, reads the router or the store, and calls the API. A dumb one has only [[input|`input()`]], [[output|`output()`]], [[model|`model()`]] and maybe [[computed|`computed()`]].
- **Testing:** dumb components need no fakes, only inputs; smart components are tested with a fake service.

## Say it like this

"A smart component, or container, owns the data: it injects services, keeps state and decides what an action means. A dumb component only gets inputs and emits outputs, so it's easy to reuse and test without any fake services. Data goes down, events go up, and the parent updates the data immutably so OnPush children re-render only when needed. In the demo, serving order two re-rendered only row two, while a mutated order kept its OnPush row stuck on cooking."
