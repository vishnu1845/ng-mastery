## Definition

A **[[subject|Subject]] store** is a [[service|service]] that keeps state in a **private [[behavior-subject|BehaviorSubject]]**, exposes it as **read-only [[observable|Observables]]** (selectors), and changes it only through its own **methods** (actions), always by sending a **new** state object. It was the standard way to share state before [[signal|signals]], and it's still common.

## Example

```ts
@Service()
export class TaskStore {
  // STATE: private, only this store can call next()
  private readonly state = new BehaviorSubject<TaskState>({ tasks: [] });

  // SELECTORS: read-only streams for components
  readonly tasks$ = this.state.pipe(
    map((state) => state.tasks),
    distinctUntilChanged(),
  );
  readonly remaining$ = this.tasks$.pipe(map((tasks) => tasks.filter((t) => !t.done).length));

  // ACTIONS: a new state every time, never a changed one
  add(title: string): void {
    const state = this.state.value;
    this.state.next({ ...state, tasks: [...state.tasks, { id: Date.now(), title, done: false }] });
  }
}
```

<!-- prettier-ignore -->
```html
@let tasks = store.tasks$ | async;
<p>{{ store.remaining$ | async }} left</p>
@for (task of tasks; track task.id) {
  <li>{{ task.title }}</li>
}
```

## Key points

- **Measured in the demo**, starting with 3 tasks, on both stores:

  | Action                 | BehaviorSubject store           | Signal store                    |
  | ---------------------- | ------------------------------- | ------------------------------- |
  | `add(title)`           | 4 on screen, store has 4        | 4 on screen, store has 4        |
  | `addByMutating(title)` | ⚠️ **4 on screen, store has 5** | ⚠️ **4 on screen, store has 5** |
  | `add(title)` again     | 6 on screen, store has 6        | 6 on screen, store has 6        |

- ⚠️ **Why mutating breaks it:** `state.value.tasks.push(task)` changes the array in place, and `next(state.value)` sends the **same** object again. `distinctUntilChanged()` sees the same array and lets nothing through, so the screen stays old. A signal does the same: `set()` with the same object is skipped (`Object.is`). The next correct `add()` makes a new array, and the lost task suddenly appears.
- **The rules of a store:**
  - keep the Subject **private**, expose `asObservable()` or piped selectors (calling `next()` from outside fails with [TS2339](/errors/ts2339))
  - change state only in the store's methods
  - always make a **new** object or array: spread (`{ ...state }`, `[...tasks]`), `map`, `filter`
  - `distinctUntilChanged()` on selectors, so [[component|components]] only update when their slice changes
- **The same store with a signal** is shorter: `signal()` for the state, [[computed|`computed()`]] for selectors, `update()` for actions, no [[async-pipe|`async` pipe]] and no unsubscribing. Both versions are in the Code tab.
- **Which one?** New Angular code usually uses signals for state. A BehaviorSubject store still fits when the state feeds RxJS [[operator|operators]] (`switchMap` to HTTP, `debounceTime`), and most existing apps have them. NgRx (topic 38) grows the same idea into actions, reducers and effects.

## Say it like this

**Q: How do you build a simple store with a BehaviorSubject?**

"I write a service with a private BehaviorSubject holding the state, expose read-only selectors with map and distinctUntilChanged, and change the state only in its methods, always with a new object. Components read it with the async pipe. The classic bug is mutating the state, which skips the update. Today I'd often use signals instead."
