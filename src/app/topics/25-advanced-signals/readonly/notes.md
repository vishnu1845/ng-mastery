## Definition

**`asReadonly()`** returns a **read-only view** of a writable [[signal|signal]]: it can be read, but has no `set()` or `update()`. A [[service|service]] keeps the writable signal **private** and exposes the read-only one, so **only the service can change its state**, through its own methods.

## Example

```ts
@Injectable({ providedIn: 'root' })
export class CartStore {
  // PRIVATE: writable
  private readonly _items = signal<string[]>([]);

  // PUBLIC: read-only views
  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);

  // THE ONLY WAYS TO CHANGE IT
  add(item: string): void {
    this._items.update((items) => [...items, item]);
  }
}
```

## Key points

- **Measured in the demo:**

  | Code                                          | Result                                                       |
  | --------------------------------------------- | ------------------------------------------------------------ |
  | `typeof store.items.set`                      | `undefined`: no `set()`, no `update()`                       |
  | `store.add('Cable')`, then `store.items()`    | ends with "Cable": the view is **live**, not a copy          |
  | `_items.asReadonly() === _items.asReadonly()` | `true`: Angular reuses one read-only function                |
  | ❌ `store.items().push('Hacked')`             | items has 2, `count()` says **1**: the change went unnoticed |

- **[[typescript|TypeScript]] catches the write:** `store.items.set([])` fails with **TS2339** "Property 'set' does not exist on type 'Signal<string[]>'".
- **Read-only is shallow.** It blocks `set()`, not mutation of the object inside. Pushing into the array changed the store's data **without notifying** anyone, so `count()` went stale. Use `readonly string[]` or `ReadonlyArray` in the type to make TypeScript stop that too.
- **[[computed|`computed()`]] is read-only already**, so derived values need no `asReadonly()`.
- **Same idea as `asObservable()`** on a [[subject|Subject]] (topic 18): the owner writes, everyone else reads.

## Say it like this

"asReadonly returns a read-only view of a writable signal. In a service I keep the writable signal private and expose the read-only one, so only the service's own methods can change the state. In my demo the read-only view had no set at all, and it stayed live when the store added items. But it's shallow: pushing into the array it returned changed the data without telling anyone, and count went stale. So I also type it as a readonly array."
