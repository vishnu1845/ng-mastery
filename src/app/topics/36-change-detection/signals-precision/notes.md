## Definition

Each [[template|template]] is a reactive consumer of the [[signal|signals]] it reads. When one of them changes, Angular marks **only that view** for refresh, and marks its ancestors just for **traversal**: the [[tick|tick]] walks down through them without re-running their templates. So a signal change refreshes exactly the [[component|components]] that read it. A template event or `markForCheck()` works differently: it marks the whole path **up to the root** for refresh. Signals plus [[onpush|OnPush]] give the most precise, cheapest [[change-detection|change detection]] Angular has.

## Example

```ts
@Injectable()
export class TreeStore {
  readonly count = signal(0);
  readonly title = signal('Team 7');
  readonly parity = computed(() => (this.count() % 2 === 0 ? 'even' : 'odd'));
}

// App reads parity → Panel reads title → Leaf A reads count, Leaf B has a button, Leaf C is Eager
store.count.set(2); // only Leaf A's template runs (parity is still "even")
store.count.set(1); // Leaf A and App (parity changed to "odd")
```

## Key points

- **Measured in the demo** (how many times each template ran; every component is OnPush except Leaf C):

  | What                                                 | App   | Panel | Leaf A | Leaf B | Leaf C (Eager) |
  | ---------------------------------------------------- | ----- | ----- | ------ | ------ | -------------- |
  | `count.set(2)`: only Leaf A reads it                 | 0     | 0     | **1**  | 0      | 0              |
  | `count.set(1)`: the `computed` parity changes too    | 1     | 0     | 1      | 0      | 0              |
  | `count.set(0)`: the value it already has             | 0     | 0     | 0      | 0      | 0              |
  | `title.set(…)`: read by the Panel                    | 0     | 1     | 0      | 0      | **1**          |
  | Click the button in Leaf B (a template event)        | **1** | **1** | 0      | 1      | 1              |
  | Timer: Leaf B's field changes, then `markForCheck()` | 1     | 1     | 0      | 1      | 1              |

- **Ancestors are walked, not refreshed.** After `count.set(2)` the App and the Panel ran 0 times, yet Leaf A, two levels down, refreshed.
- **[[computed|`computed()`]] cuts work.** App reads `parity`, not `count`: counts 0 → 2 didn't touch it; only a change of the computed value did.
- **Equal values are free.** Setting a signal to the value it has notifies nobody.
- **Events and `markForCheck()` go up to the root.** Every OnPush ancestor on the path refreshes, and so does every Eager child of a refreshed view (Leaf C).
- **Eager children follow their parent.** Leaf C ran whenever the Panel ran, and never otherwise.
- This is why the v22 defaults ([[zoneless|zoneless]], OnPush, signals) are fast without tuning: work is proportional to what changed, not to the size of the app.

## Say it like this

"Every template tracks the signals it reads. When a signal changes, Angular refreshes only the views that read it, and just walks through their ancestors without re-running them. In my demo, setting a count read by one leaf ran only that leaf's template, two levels down. A computed parity in the root ran only when its value actually changed, and setting an equal value ran nothing. A click or markForCheck is different: it refreshes the whole path to the root, plus any Eager children on the way."
