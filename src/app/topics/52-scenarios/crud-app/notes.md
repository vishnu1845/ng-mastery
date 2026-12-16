## Definition

The **[[crud]] app** is the most common machine test: show a list from a [[rest-api]], then **add** (POST), **edit** (PATCH or PUT), **toggle** and **delete** (DELETE) rows. A clean answer has three parts: a small **API [[service]]** with one method per call, a [[component|component]] that keeps the list in a [[signal]], and an update of that signal from **each server answer** instead of reloading the whole list after every change. Handle the boring cases too: loading, errors on screen, and a double click that must not create two rows.

## Example

```ts
@Service()
export class TodoApi {
  private readonly http = inject(HttpClient);
  list() {
    return this.http.get<Todo[]>('api/todos');
  }
  create(title: string) {
    return this.http.post<Todo>('api/todos', { title, done: false });
  }
  update(id: number, changes: Partial<Omit<Todo, 'id'>>) {
    return this.http.patch<Todo>(`api/todos/${id}`, changes); // only the changed fields
  }
  remove(id: number) {
    return this.http.delete<void>(`api/todos/${id}`);
  }
}
```

```ts
// In the component: update the signal from the server's answer, no reload
add() {
  return this.save(async () => {
    const created = await firstValueFrom(this.api.create(this.draft().trim()));
    this.todos.update((list) => [...list, created]); // the server's row, with its new id
  });
}

/** One write at a time: a double click sends one request. Errors show on screen. */
private async save(work: () => Promise<void>) {
  if (this.busy()) return;
  this.busy.set(true);
  this.error.set('');
  try {
    await work();
  } catch (error) {
    this.error.set(errorText(error));
  } finally {
    this.busy.set(false);
  }
}
```

## Key points

- **Measured in the demo** (a fresh mock server with 4 todos for each case):

  | Measured                                          | Result                                                                                          |
  | ------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
  | `load()`                                          | 4 todos on screen · one `GET api/todos`                                                         |
  | `add()` with "Learn signals"                      | new id 5 · 5 on screen · `POST api/todos {"title":"Learn signals","done":false}`, no second GET |
  | `toggle(todo 2)`                                  | `PATCH api/todos/2 {"done":true}` · checked · 2 left                                            |
  | `remove(todo 1)`                                  | `DELETE api/todos/1` · 3 on screen · `GET api/todos/1` is now a 404                             |
  | Deleting a row another tab already deleted        | error on screen: 404 todos/1 not found · the list is unchanged (4 rows)                         |
  | A double click: `add()` twice at once             | 1 POST · 5 on screen                                                                            |
  | After `toggle()` swaps in the server's new object | `track todo.id`: the same `<li>` · `track todo`: a new `<li>`                                   |

- **Use the server's answer.** The new id comes from the server, so add the row it returns, not the one you sent. The same for PATCH: replace the row with the answer.
- **PATCH vs PUT:** PATCH sends only the changed fields (`{"done":true}`); PUT replaces the whole object. Most machine tests accept either; say which one you picked and why.
- **[[immutability|Immutable updates]]:** `update(list => [...list, created])`, `map()` to replace, `filter()` to delete. A new array makes the signal notify; pushing into the same array does not.
- **[[track|`track todo.id`]], not `track todo`.** After a toggle the row is a new object. Tracking by id keeps the same [[dom|DOM]] row (and its focus); tracking by object throws the row away and builds a new one.
- **A busy flag** (or [[exhaust-map|`exhaustMap`]] in RxJS code) stops the double-click bug. Disable the button too, but don't rely on that alone: Enter in the input also calls `add()`.
- **Errors belong on the screen**, not in the console. A failed delete keeps the row and says why.
- **Load in `afterNextRender()`** so the server-rendered or [[prerendering|prerendered]] page doesn't fetch data that would be stale anyway.
- **Interview follow-ups:** "how do you avoid reloading the list?" (update from the answer), "what if two users edit the same row?" (the server decides; reload on a 409), "how do you make it feel faster?" (see the optimistic-update lesson).

## Say it like this

"For a CRUD machine test I put every call in a small API service: list, create, patch and delete. The component keeps the list in a signal and updates it from each server answer: append the created row with its new id, replace the patched row, filter out the deleted one. A busy flag stops double submits and errors show on screen. In the demo, adding sent one POST and no second GET, a double click still sent one POST, and tracking by id kept the same row element."
