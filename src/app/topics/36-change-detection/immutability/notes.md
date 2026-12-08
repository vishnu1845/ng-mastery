## Definition

**[[immutability|Immutability]]** means never changing an object or array in place: you make a **new** one with the change. Angular decides "did this change?" by **reference** (`Object.is`), for [[onpush|OnPush]] inputs and for [[signal|signals]] alike. A mutated array is the same reference, so Angular sees no change: the OnPush child is not refreshed, the signal does not notify, [[computed|`computed()`]] keeps its old value. A new array is a new reference, so everything updates.

## Example

```ts
// INPUT on an OnPush child: <app-item-list [items]="names" />
this.names.push('Sasuke'); // ✗ same array: the child keeps showing 2 names
this.names = [...this.names, 'Sasuke']; // ✓ new array: the child shows 3

// SIGNAL: update() must return a new value too
names.update((list) => {
  list.push('Sasuke');
  return list; // ✗ same array: no notification
});
names.update((list) => [...list, 'Sasuke']); // ✓

// NESTED: copy every level on the path to the change
ninja.update((n) => ({ ...n, address: { ...n.address, city: 'Suna' } }));
```

## Key points

- **Measured in the demo:**

  | What                                                                  | Result                                                 |
  | --------------------------------------------------------------------- | ------------------------------------------------------ |
  | Input: `this.names.push('Sasuke')`, refresh the parent                | parent has 3 · child shows **2** names                 |
  | Input: `this.names = [...this.names, 'Sasuke']`                       | child shows 3                                          |
  | Signal: `update(list => { list.push(x); return list; })`              | same array **true** · `count()` **2** · screen 2 names |
  | Signal: `update(list => [...list, x])`                                | `count()` 3 · screen 3 names                           |
  | Nested: `ninja().address.city = 'Suna'; ninja.set(ninja())`           | screen still "Konoha"                                  |
  | Nested: `update(n => ({ ...n, address: { ...n.address, city } }))`    | screen "Suna" · the old object still says "Konoha"     |
  | Mutate and return the same array: default vs `{ equal: () => false }` | `count()` 1 vs **2**: every `set()` notifies           |

- **Why references:** comparing two references is instant; comparing contents deeply would cost time on every check. Immutability makes "is it different?" a one-step question.
- **Copy the path, not the world.** The spread [[operator|operator]] copies one level; nested objects need a copy at every level down to the change. Unchanged branches are shared, so it stays cheap.
- **Handy immutable helpers:** `[...list, x]`, `list.filter(...)`, `list.map(...)`, `list.toSorted()`, `list.with(i, x)`, `{ ...obj, key: value }`, `structuredClone()` for a full deep copy.
- **`equal: () => false`** is an escape hatch for huge objects you must mutate; prefer new references.
- The same rule drives [[track|`@for` track]], [[pure-pipe|pure pipes]] and [[signal-forms|Signal Forms]]' model, so it pays off everywhere.

## Say it like this

"Immutability means I never change an array or object in place; I create a new one with the change. Angular checks changes by reference, for OnPush inputs and for signals, so a mutated array looks unchanged. In my demo, pushing into the parent's array left the OnPush child showing two names, while a new array showed three. A signal update that pushed and returned the same array didn't notify, and computed kept the old count. For nested data I copy every level down to the change with the spread operator."
