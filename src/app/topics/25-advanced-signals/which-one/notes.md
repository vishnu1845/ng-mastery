## Definition

Three tools react to [[signal|signals]], and each has one job. **[[computed|`computed()`]]**: a **value** derived from signals, read-only. **[[linked-signal|`linkedSignal()`]]**: a derived value the user can **also set**, which resets when its source changes. **[[effect|`effect()`]]**: **do something** when signals change (a side effect), and return nothing.

## Example

```ts
export class Shop {
  readonly items = signal<CartItem[]>([]);
  readonly product = input.required<Product>();

  // A VALUE: computed
  readonly total = computed(() => this.items().reduce((sum, item) => sum + item.price, 0));

  // A DEFAULT THE USER CAN CHANGE: linkedSignal
  readonly size = linkedSignal(() => this.product().sizes[0]);

  // A SIDE EFFECT: effect
  constructor() {
    effect(() => localStorage.setItem('cart', JSON.stringify(this.items())));
  }
}
```

## Key points

- **Measured in the demo**, the same "full name" two ways, after `first.set('Itachi')`:

  | Approach                                   | `fullName()` right after | 50 ms later     |
  | ------------------------------------------ | ------------------------ | --------------- |
  | `computed()`                               | ✅ "Itachi Uchiha"       | "Itachi Uchiha" |
  | `signal` + `effect(() => fullName.set(…))` | ❌ "Naruto Uchiha"       | "Itachi Uchiha" |

  And with nobody reading it, after 3 `set()`s: the `computed` ran **0** times (lazy), the effect ran **1** time.

- **The decision:**

  | Need                                                   | Use                                        |
  | ------------------------------------------------------ | ------------------------------------------ |
  | a value from other signals                             | `computed()`                               |
  | that value, but the user can override it               | `linkedSignal()`                           |
  | data from the server based on signals                  | `resource()` / `httpResource()` (topic 27) |
  | something outside signals: storage, a library, logging | `effect()`                                 |
  | a DOM measurement after render                         | `afterRenderEffect()` (topic 12)           |

- **An effect that only sets another signal** is a `computed` or `linkedSignal` in disguise: it runs late, so code reading right after a change sees the old value, and it costs an extra pass.
- **The signal-based [[component|component]] APIs** fit the same picture: [[input|`input()`]] and [[view-child|`viewChild()`]] / `contentChild()` are read-only signals like `computed`, while [[model|`model()`]] is a writable signal the parent can also change, like `linkedSignal` (topics 11 and 13).

## Say it like this

"I pick by the job. computed for a value derived from signals, read-only and lazy. linkedSignal when that derived value should also be writable, like a default selection the user can change. effect only for side effects outside signals, like localStorage or a third-party library. In my demo, a full name built with an effect was still the old name right after the change, while computed was correct immediately; and with nobody reading it, computed didn't run at all. An effect that only sets a signal should be a computed."
