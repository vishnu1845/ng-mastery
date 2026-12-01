## Definition

A **path param** is a part of the URL that changes, declared with a colon: **`users/:id`** matches `/users/1`, `/users/2` and so on, and the router gives the page **`id`** as a **string**. One [[route|route]] then serves every user. You read it as an **[[input|`input()`]]** (with [[component-input-binding|`withComponentInputBinding()`]]) or from **[[activated-route|`ActivatedRoute`]]**.

## Example

```ts
export const routes: Routes = [
  { path: 'users/:id', component: UserCard },
  { path: 'users/:id/posts/:postId', component: UserPost },
];

// app.config.ts
provideRouter(routes, withComponentInputBinding());
```

```ts
export class UserCard {
  // THE :id FROM THE URL, always a string
  readonly id = input.required<string>();

  // LOAD WHAT IT POINTS TO: reloads when the id changes
  readonly user = httpResource<User>(() => `api/users/${this.id()}`);
}
```

```html
<a [routerLink]="['/users', user.id]">{{ user.name }}</a>
```

## Key points

- **Measured in the demo:**

  | URL               | `id`                  | `typeof` | Page                  |
  | ----------------- | --------------------- | -------- | --------------------- |
  | `users/1`         | `"1"`                 | string   | Itachi Uchiha, Pune   |
  | `users/2`         | `"2"`                 | string   | Sakura Haruno, Mumbai |
  | `users/abc`       | `"abc"`               | string   | "No user abc: 404"    |
  | `users/3/posts/1` | `"3"`, `postId` `"1"` | string   | the post page         |

  The route matched `abc` just like a number: a param matches **any one segment**. Checking it is your job (here, the API answered 404).

- **Measured in a test app:**

  | URL                  | Params                                       |
  | -------------------- | -------------------------------------------- |
  | `/users/2/posts/7`   | `{ id: '2', postId: '7' }`                   |
  | `/users/a%20b`       | `{ id: 'a b' }` (decoded)                    |
  | `/users/2;tab=posts` | `{ id: '2', tab: 'posts' }` (a matrix param) |
  | `/users`             | throws **NG04002**: a param is required      |

- **Always a string.** Convert it yourself: `input(0, { transform: numberAttribute })` gives a number, and `NaN` for `abc` (lesson "Params as input()").
- **Build links with an array**, `['/users', user.id]`, so values are encoded for you.
- **A param can't be optional.** For `/users` and `/users/2`, write two routes, or use a [[query-param|query param]] (next lesson).
- **Matrix params** (`;tab=posts`) belong to one segment. They're rare; query params are the usual choice.

## Say it like this

"A path param is a variable part of the URL, declared with a colon, like users/:id. One route then serves every user, and the router gives me the id as a string. I read it as an input with withComponentInputBinding and load the data from it, for example with httpResource. In my demo, users/2 gave the string "2", and users/abc matched too, giving "abc", so validating it is my job. A URL without the id didn't match at all and threw NG04002."
