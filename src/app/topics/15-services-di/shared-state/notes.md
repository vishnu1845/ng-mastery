## Definition

Two unrelated [[component|components]] communicate through a **shared [[service|service]]**: a [[singleton|singleton]] holding the state in a **[[signal|signal]]** (or a [[behavior-subject|`BehaviorSubject`]]). One component updates it, and every component that reads it updates automatically.

## Example

```ts
@Service()
export class UsersStore {
  private readonly http = inject(HttpClient);

  // STATE: writable inside, read-only outside
  private readonly list = signal<User[]>([]);
  readonly users = this.list.asReadonly();
  readonly count = computed(() => this.list().length);

  private loaded = false;

  load(): void {
    if (this.loaded) return; // every component may call it, only the first fetches
    this.loaded = true;
    this.http.get<User[]>('api/users').subscribe((users) => this.list.set(users));
  }

  remove(id: number): void {
    this.list.update((users) => users.filter((user) => user.id !== id));
  }
}
```

## Key points

- **Measured in the demo:**

  |                                | API calls for two components | Remove a user in the list |
  | ------------------------------ | ---------------------------- | ------------------------- |
  | Each component fetches its own | **2**                        | Only that copy changes    |
  | Both read `UsersStore`         | **1**                        | The count updates too     |

- **One source of truth:** the list and the count read the same signal, so they can never disagree. The store also works as a cache: `load()` fetches once, however many components call it.
- **Keep the writable signal private.** Components get `asReadonly()` signals and call methods like `remove()`. A component can't `set()` the state by mistake (the type has no `set`), and every change goes through one place.
- **Derived values belong in the store** as [[computed|`computed()`]]: `count`, `admins`. Every component then shows the same number.
- **Before signals,** the same pattern used a private `BehaviorSubject`, `asObservable()` for components, and the [[async-pipe|`async` pipe]] (compared in [Siblings / unrelated components](/component-communication/shared-service)).
- **When a store grows** (many entities, undo, devtools), NgRx Signal Store gives the same pattern with more structure (see the State Management topic).

## Say it like this

"Components that aren't parent and child share data through a service. I make it a singleton store that keeps the state in a private writable signal, exposes it with asReadonly, derives values with computed, and changes it only through methods. Every component injects the same store, so when one changes the state, the others update automatically. It also acts as a cache: two components asked for the users, and the store made one API call instead of two. Before signals we did the same with a BehaviorSubject and the async pipe."
