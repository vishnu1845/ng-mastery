## Definition

A typical **details page**: a list on the left, the selected item's details on the right, and data that depends on the item (its posts) below. With [[resource|resources]], each part is one [[http-resource|`httpResource()`]], and the dependent one uses **`chain()`** in its params: it waits while the parent loads, loads when the parent has a value, and fails when the parent fails. No `subscribe()`, no [[effect|`effect()`]], no loading flags.

## Example

```ts
export class PeoplePage {
  // THE LIST: loads once
  readonly users = httpResource<User[]>(() => 'api/users', { defaultValue: [] });

  // THE SELECTION: in a real app, a route param (topic 29)
  readonly selectedId = signal<number | undefined>(undefined);

  // THE DETAILS: loads again when the selection changes
  readonly user = httpResource<User>(() => {
    const id = this.selectedId();
    return id === undefined ? undefined : `api/users/${id}`;
  });

  // THE POSTS: chained to the user
  readonly posts = httpResource<Post[]>(
    ({ chain }) => {
      const user = chain(this.user); // idle, loading or error? so is this one
      return user && `api/posts?userId=${user.id}`;
    },
    { defaultValue: [] },
  );
}
```

<!-- prettier-ignore -->
```html
@switch (user.status()) {
  @case ('idle') { <p>Pick someone on the left.</p> }
  @case ('loading') { <div class="skeleton"></div> }
  @case ('error') { <button (click)="user.reload()">Try again</button> }
  @default { <h4>{{ user.value()?.name }}</h4> }
}

@if (posts.isLoading()) {
  <p>Loading posts…</p>
} @else if (posts.error()) {
  <p>No posts: the person could not be loaded.</p>
} @else {
  @for (post of posts.value(); track post.id) { <li>{{ post.title }}</li> }
}
```

## Key points

- **Measured in the demo** (each request takes 500 ms):

  | Moment                   | Details                               | `posts.status()` | Posts                                                                |
  | ------------------------ | ------------------------------------- | ---------------- | -------------------------------------------------------------------- |
  | Itachi clicked           | skeleton                              | `loading`        | Loading posts…                                                       |
  | after 500 ms             | Itachi Uchiha, Pune                   | `loading`        | Loading posts…                                                       |
  | after 1000 ms            | Itachi Uchiha, Pune                   | `resolved`       | "Signals changed how I write components", "Lazy loading in one line" |
  | "A deleted person" (404) | Could not load this person. Try again | `error`          | No posts: the person could not be loaded.                            |

- **`chain(parent)` copies the parent's state:** idle → idle, loading → loading, error → error. Only when the parent has a value does it return that value, and only then is the request sent.
- **A chained error is a `ResourceDependencyError`** ("Dependency error"). Reading `posts.value()` then **throws**, even with a `defaultValue`. The demo first rendered `posts.value()` without checking and got that error, so check `posts.error()` before the `@for`.
- **Requests run one after another**, which is correct here (the posts need the user's id). If two resources don't depend on each other, don't chain them; they load in parallel.
- **"Try again" is `user.reload()`.** When the user loads, the posts follow by themselves.

## Say it like this

**Q: How would you load dependent data with resources?**

"I use one httpResource per piece: the selected user from a route param, then that user's posts. The posts resource reads the user resource in its params, so it waits while the user loads, loads when the user arrives, and fails when the user fails. No subscribe, no effect, no loading flags."
