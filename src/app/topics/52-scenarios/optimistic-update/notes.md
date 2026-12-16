## Definition

An **[[optimistic-update]]** changes the screen **before** the server answers, because the request almost always succeeds: check a todo and it's done at once, then the PATCH goes out. If the server says no, **roll back** and tell the user. The careful part is the rollback: undo **only the item that failed** (its old value, or a deleted row back at its old position), never by restoring a snapshot of the whole list, which would also throw away other changes that did succeed.

## Example

```ts
async toggle(todo: Todo) {
  const done = !todo.done;
  this.patchOne(todo.id, { done }); // 1. the screen changes now
  try {
    await firstValueFrom(this.http.patch<Todo>(`api/todos/${todo.id}`, { done })); // 2. then the server
  } catch (error) {
    this.patchOne(todo.id, { done: todo.done }); // 3. undo only this todo
    this.error.set(`Couldn't save "${todo.title}": ${errorText(error)}`);
  }
}

async remove(todo: Todo) {
  const index = this.todos().findIndex((item) => item.id === todo.id);
  this.todos.update((list) => list.filter((item) => item.id !== todo.id));
  try {
    await firstValueFrom(this.http.delete(`api/todos/${todo.id}`));
  } catch (error) {
    this.todos.update((list) => [...list.slice(0, index), todo, ...list.slice(index)]); // back in place
    this.error.set(`Couldn't delete "${todo.title}": ${errorText(error)}`);
  }
}

private patchOne(id: number, changes: Partial<Todo>) {
  this.todos.update((list) => list.map((item) => (item.id === id ? { ...item, ...changes } : item)));
}
```

## Key points

- **Measured in the demo** (the server takes 200 ms; the screen is read 10 ms after the click):

  | Measured                                                      | Result                                                             |
  | ------------------------------------------------------------- | ------------------------------------------------------------------ |
  | Optimistic `toggle(todo 2)`                                   | done at 10 ms: **true** · after the answer: true                   |
  | Pessimistic toggle (the CRUD lesson)                          | done at 10 ms: **false** · after the answer: true                  |
  | Optimistic toggle, the server answers 500                     | true at 10 ms · false after the 500 · "Couldn't save … 500"        |
  | Optimistic `remove(todo 2)`, the server answers 500           | 3 rows at 10 ms · 4 after the 500, todo 2 back at position 2       |
  | Tick todo 2 (fails) and todo 3 (works) at once, per-item undo | todo 2: false · todo 3: true (matches the server)                  |
  | The same two ticks, undo by restoring a whole-list snapshot   | todo 2: false · todo 3 on screen **false**, on the server **true** |

- **When to be optimistic:** quick, likely-to-succeed [[action|actions]] where waiting feels slow (likes, checkboxes, reorders, renames). Be **pessimistic** (wait for the server) for payments, orders, anything hard to undo or where the server decides the result (a new id, a price).
- **The snapshot bug:** `const before = todos(); … catch { todos.set(before) }` looks simple, but two requests in flight share the list. When the first fails, its snapshot erases the second, successful change, and the screen now disagrees with the server (todo 3 above).
- **Undo per item, by id:** put back the old field value, or reinsert a deleted row at its index. For many fields, keep the old item and swap it back in.
- **Tell the user.** A silent rollback looks like a bug ("I ticked it and it unticked itself"). Show a message, and maybe a Retry button.
- **When the answer has new data** (an `updatedAt`, a server-made field), replace the optimistic row with the server's row on success.
- **Same item, two quick clicks:** either disable it while saving, or send only the last state (`switchMap` per item id). Otherwise answers can arrive in a different order.
- In [[ngrx]], the same idea is an action that updates the state at once and an [[ngrx-effect|effect]] that sends a "failed" action to undo; [[resource|resources]] can do it with `value.update()` and `reload()` on error (topic 33).

## Say it like this

"An optimistic update changes the screen first and then calls the server, because it almost always succeeds. If the server fails, I roll back only that item, its old value or the deleted row at its old index, and show a message. I don't restore a snapshot of the whole list, because other requests may have succeeded meanwhile. In the demo, the optimistic tick showed at ten milliseconds while the pessimistic one didn't, and the whole-list rollback left todo three unticked on screen though the server had saved it."
