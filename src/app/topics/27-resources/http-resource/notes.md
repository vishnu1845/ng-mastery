## Definition

**`httpResource()`** is a [[resource|resource]] whose loader is an **HttpClient GET**. You give it a function that returns a **URL** (or a request object) built from [[signal|signals]]; when those signals change, it sends a new request. It goes through [[http-client|`HttpClient`]], so [[interceptor|interceptors]] run, and it adds **`headers()`**, **`statusCode()`** and **`progress()`** to the usual resource signals. It is stable (`@publicApi`) since Angular 22.

## Example

```ts
import { httpResource } from '@angular/common/http';

export class UsersPage {
  readonly userId = signal<number | null>(null);
  readonly page = signal(1);

  // A URL FROM SIGNALS: undefined means "don't send"
  readonly user = httpResource<User>(() => {
    const id = this.userId();
    return id === null ? undefined : `api/users/${id}`;
  });

  // A REQUEST OBJECT, plus a default value so value() is never undefined
  readonly users = httpResource<User[]>(
    () => ({ url: 'api/users', params: { page: this.page(), limit: 3 } }),
    { defaultValue: [] },
  );
  readonly total = computed(() => this.users.headers()?.get('X-Total-Count'));
}
```

## Key points

- **Measured in the demo:**

  | Code                                                      | Result                                                       |
  | --------------------------------------------------------- | ------------------------------------------------------------ |
  | user 1                                                    | `resolved`, `statusCode()` **200**                           |
  | user 99                                                   | `error`, `statusCode()` **404**                              |
  | page 1 with `{ defaultValue: [] }`                        | 3 users, `X-Total-Count`: **8**                              |
  | page 2, while it loads                                    | **0 users**: `value()` falls back to `defaultValue`          |
  | `httpResource.text(() => 'demo-data/not-json.txt')`       | a string: "Hello, I am plain text, not JSON."                |
  | `httpResource<User>(() => 'api/products/1')`              | `resolved`, `email` is `undefined`: **wrong data, no error** |
  | `httpResource(() => 'api/products/1', { parse: toUser })` | `error`: "The response is not a user"                        |

- **`<User>` checks nothing at runtime.** It only tells [[typescript|TypeScript]] what to expect. To really check the JSON, pass **`parse`**: a function that returns the typed value or throws (a hand-written guard or a Zod schema).
- **Other response types:** `httpResource.text()`, `.blob()` and `.arrayBuffer()`. Plain `httpResource()` parses JSON.
- **Options:** `defaultValue`, `parse`, `equal`, `injector`, `debugName`. The request object takes `url`, `method`, `params`, `headers`, `body`, `context`, `reportProgress`, `withCredentials` and more.
- **For reading, not saving.** It loads again whenever its signals change, which is right for GET. For POST, PUT, PATCH and DELETE, call `HttpClient` from a click handler (lesson "Local updates").

## Say it like this

"httpResource is a resource whose loader is an HttpClient GET, stable since Angular 22. I return a URL or a request object built from signals, and when they change it sends a new request; returning undefined sends nothing. Interceptors still run, and I get headers, statusCode and progress too. Two things I measured: the generic type checks nothing, a product loaded as a User resolved with no error, so I use parse to validate. And while the next page loads, value falls back to defaultValue."
