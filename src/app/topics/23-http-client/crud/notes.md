## Definition

[[http-client|`HttpClient`]] has one method per **HTTP method**: **`get`** reads, **`post`** creates, **`put`** replaces a whole record, **`patch`** changes some fields, and **`delete`** removes. Each returns a **cold** [[observable|Observable]]: the request is sent only when you subscribe, and it completes after one response. The generic, like `get<User[]>`, types the response for the compiler.

## Example

```ts
export class UsersApi {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<User[]>('api/users'); // READ
  }
  create(user: NewUser) {
    return this.http.post<User>('api/users', user); // CREATE: the body is the 2nd argument
  }
  replace(id: number, user: NewUser) {
    return this.http.put<User>(`api/users/${id}`, user); // REPLACE the whole record
  }
  update(id: number, changes: Partial<User>) {
    return this.http.patch<User>(`api/users/${id}`, changes); // CHANGE some fields
  }
  remove(id: number) {
    return this.http.delete<void>(`api/users/${id}`); // DELETE
  }
}

// NOTHING IS SENT until someone subscribes
this.api.create(user).subscribe((saved) => this.users.update((list) => [...list, saved]));
```

## Key points

- **Measured in the demo**, against the mock users API:

  | Request                                | Status  | Response body                                               |
  | -------------------------------------- | ------- | ----------------------------------------------------------- |
  | `GET api/users`                        | 200     | 8 users                                                     |
  | `POST api/users`                       | **201** | the new user, with `id: 9` from the server                  |
  | `PATCH api/users/1 { city: 'Nagpur' }` | 200     | user 1, **email and role kept**, city changed               |
  | `PUT api/users/1 { name, city }`       | 200     | user 1 with **only name and city**: email and role are gone |
  | `DELETE api/users/9`                   | **204** | `null` (No Content)                                         |

- **PUT vs PATCH:** PUT sends the **whole** record, and whatever you leave out is lost. PATCH sends only what changes. Most update forms want PATCH.
- **The type is a promise, not a check.** `http.get<User[]>('api/products')` compiled fine and returned products. Measured: `users[0].email` was `undefined`, with **no error**. Angular does not validate JSON against your interface.
- **Cold:** `http.post('api/users', user)` without `subscribe()` sent **nothing**. Measured: 8 users before, 8 after. Each `subscribe()` sends a **new** request, so two subscribers make two POSTs ([[share-replay|`shareReplay`]] in topic 22 shares one).
- **No unsubscribe needed** for a normal request: it completes after the response. Unsubscribing early **cancels** it.
- `delete` and `get` take no body. `post`, `put` and `patch` take the body as the second argument; objects are sent as JSON.
- **New in v22.3: `http.query(url, body)`** sends the HTTP `QUERY` method: a safe, repeatable read like `GET`, but with a body, for searches too big or too structured for a URL. The server must support `QUERY`.

## Say it like this

**Q: What is the difference between PUT and PATCH?**

"HttpClient has a method for each verb: get reads, post creates, put replaces, patch updates and delete removes. PUT replaces the whole record, so fields I don't send are wiped, while PATCH changes only the fields I send. Each method returns a cold Observable, so nothing is sent until someone subscribes."
