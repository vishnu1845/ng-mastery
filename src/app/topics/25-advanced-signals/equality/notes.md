## Definition

A [[signal|signal]] **notifies** its readers only when its value **changes**. By default, "changed" means **`Object.is(old, new)` is false**, so a new object with the same data counts as a change. The **`equal`** option replaces that check: `signal(value, { equal: (a, b) => ... })` or `computed(fn, { equal })`.

## Example

```ts
// SAME USER = SAME ID, even if it is a new object
readonly user = signal<User>(naruto, { equal: (a, b) => a.id === b.id });

// A COMPUTED that builds a new object each run, but only notifies when the city really changes
readonly filters = computed(() => ({ city: this.query().city }), {
  equal: (a, b) => a.city === b.city,
});
```

## Key points

- **Measured in the demo**, counting the runs of an effect that reads the signal:

  | Action                                   | Default (`Object.is`) | `equal` by id / city |
  | ---------------------------------------- | --------------------- | -------------------- |
  | (first run)                              | 1                     | 1                    |
  | reload the same user twice (new objects) | **3**                 | **1**                |
  | pick the other user                      | 4                     | 2                    |
  | next page twice (city unchanged)         | **3**                 | **1**                |
  | switch city                              | 4                     | 2                    |

- **Why it matters:** every notification re-runs what depends on the signal: computeds, effects, [[template|templates]], and a `resource()` or `httpResource()` would even **fetch again**. A good `equal` stops that work when nothing meaningful changed.
- **The flip side:** with `equal`, an update that the function calls "equal" is **dropped**. If the user's name changed but the id didn't, the by-id signal keeps the **old** object. Compare everything you show.
- **Mutation is invisible.** `Object.is` on the same array is `true`, so `list.push(x); return list;` notifies nobody (topic 07, [[immutability|immutable]] updates). Always return a new array or object.
- `equal` must be **pure and fast**: it runs on every `set()`.

## Say it like this

**Q: How does signal equality work, and when do you customize it?**

"A signal notifies only when its value changes, checked with Object.is by default, so a new object with the same data still counts as a change. The equal option lets me define what same means, like comparing ids for server objects. I use it carefully, because anything considered equal is dropped."
