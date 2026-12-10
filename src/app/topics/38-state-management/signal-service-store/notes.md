## Definition

A **[[signal|signal]] store [[service|service]]** is the simplest store in Angular: a root service that keeps the state in a **private writable signal**, shows it to [[component|components]] as **read-only signals** (`asReadonly()` and [[computed|`computed()`]]), and changes it only through its own **methods**. Components never set the state directly; they call `cart.add(product)`. Every change makes a **new** object or array, so signals and [[onpush|OnPush]] notice it.

## Example

```ts
@Service()
export class CartStore {
  private readonly lines = signal<CartLine[]>([]); // private, writable

  readonly items = this.lines.asReadonly(); // public, read-only
  readonly count = computed(() => this.lines().reduce((sum, l) => sum + l.quantity, 0));

  add(product: Product): void {
    this.lines.update((lines) => addTo(lines, product)); // a new array every time
  }
}
```

## Key points

- **Measured in the demo:**

  | What                                                                    | Result                                                      |
  | ----------------------------------------------------------------------- | ----------------------------------------------------------- |
  | `add(Keyboard)`, `add(Keyboard)`, `add(Mouse)`                          | 2 lines · count 3 · total $123.00                           |
  | `items = lines.asReadonly()`: does it have `set` or `update`?           | `'set' in items`: false · `'update' in items`: false        |
  | `computed` total: 5 reads, one `add()`, 5 more reads                    | **computed 2 times** for 10 reads                           |
  | `(cart.items() as CartLine[]).push(Mouse)`: change the array in place   | the array has 2 lines · total **still $49.00** (stale)      |
  | `@Service()` vs `providers: [CartStore]` on a component, two components | root: same store true · component providers: **same false** |
  | `effect()` saves to `localStorage`; start a new app                     | the new app starts with: 1 × Keyboard                       |

- **Private writable, public read-only** is the whole pattern. `asReadonly()` removes `set` and `update` at runtime too, not only in [[typescript|TypeScript]] (measured).
- **Never change state in place.** `push` on the array keeps the same reference, so `computed` and the screen don't see it (measured: the total stayed at $49.00). Use `update()` with a new array.
- **`computed` is cached:** it runs again only after a signal it reads has changed, however often you read it.
- **Where it is provided decides how many copies exist.** `@Service()` (root) means one for the app. `providers: [CartStore]` on a component means one per component instance, destroyed with it: good for a wizard or an editor.
- **Persist with [[effect|`effect()`]]:** read `localStorage` once to start, and write it in an effect after every change.
- This is enough for most apps. Reach for a [[library|library]] when you need an [[action|action]] log, DevTools, or a lot of async logic.

## Say it like this

"My default store is a root service with a private writable signal. Components get read-only views, asReadonly and computed signals, and change the state only through methods like add or remove, which always create a new array. That keeps one place for the rules and makes changes visible to OnPush. In my demo, asReadonly really had no set method, the computed total ran only twice for ten reads, and pushing into the array in place left the total stuck at 49 dollars."
