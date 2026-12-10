## Definition

A **facade** is a [[service|service]] that stands between [[component|components]] and the state layer. Components call simple methods (`cart.add(product)`) and read [[signal|signals]] (`cart.count()`); only the facade knows whether there is an [[ngrx|NgRx]] Store with [[action|actions]] and [[ngrx-selector|selectors]] behind it, a [[signal-store|SignalStore]], or a plain service. An **abstract class** works well as the facade: it is the DI token and the type, and each implementation is swapped in with `{ provide: CartFacade, useClass: ... }`.

## Example

```ts
export abstract class CartFacade {
  abstract readonly count: Signal<number>;
  abstract readonly total: Signal<number>;
  abstract add(product: Product): void;
}

@Injectable()
export class NgrxCartFacade implements CartFacade {
  private readonly store = inject(Store);
  readonly count = this.store.selectSignal(cartFeature.selectCount);
  readonly total = this.store.selectSignal(cartFeature.selectTotal);
  add(product: Product): void {
    this.store.dispatch(CartActions.addItem({ product }));
  }
}

// app.config.ts
providers: [{ provide: CartFacade, useClass: NgrxCartFacade }];

// any component: no Store, no actions
readonly cart = inject(CartFacade);
```

## Key points

- **Measured in the demo:**

  | What                                                                  | Result                                                        |
  | --------------------------------------------------------------------- | ------------------------------------------------------------- |
  | `CartWidget` with NgRx Store behind `CartFacade`: Keyboard ×2, Mouse  | 3 items · $123.00                                             |
  | The same widget with SignalStore behind it                            | 3 items · $123.00                                             |
  | A test: `{ provide: CartFacade, useValue: fake }` and no store at all | the widget shows "7 items · $123.45" · Store in the app: none |
  | `NgrxCartFacade.add(Keyboard)`                                        | the store got: [Cart] Add Item                                |

- **One place knows NgRx:** components don't import `Store`, actions or selectors, so moving from NgRx Store to SignalStore (or back) changes the facade, not every component (measured: the same widget gave the same output over both).
- **Tests get easy:** provide a fake facade with fixed signals; there is no `provideMockStore` and no [[reducer|reducer]] setup (measured).
- **Keep it thin:** one method per user intent (`add`, `checkout`), no business logic. The logic stays in reducers, [[ngrx-effect|effects]] or store methods.
- **The cost:** one more layer, and it hides the action log from components. Critics say it turns "dispatch events" back into "call methods". For a small app with a signal service store, the store already is the facade.
- **Abstract class vs InjectionToken:** an abstract class needs no separate interface and can be used as `inject(CartFacade)` directly. Use `@Injectable()` on each implementation, not `providedIn: 'root'`, so the choice stays in `providers`.

## Say it like this

"A facade is a service that hides the state library from components. Components inject CartFacade, call add, and read count and total signals. Only the facade dispatches actions or uses selectors. I make it an abstract class, so it is both the DI token and the type, and choose the implementation in providers. In my demo, the same widget showed three items and 123 dollars with NgRx Store and with SignalStore behind it, and a test with a fake facade needed no store at all."
