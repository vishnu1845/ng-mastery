## Definition

**`HttpParams`** builds the **query string** (`?page=2&limit=3`), and **`HttpHeaders`** builds the request **headers**. Both are **[[immutability|immutable]]**: `set()` and `append()` return a **new** object. For simple cases, pass a plain object instead: `{ params: { page: 2 } }`, `{ headers: { Authorization: '...' } }`.

## Example

```ts
// 1. PLAIN OBJECTS: the simplest way
this.http.get<User[]>('api/users', {
  params: { q: 'pune', page: 2 },
  headers: { 'X-Request-Id': '42' },
});

// 2. BUILDING THEM STEP BY STEP: reassign, because each call returns a new object
let params = new HttpParams().set('page', 2);
if (this.city()) params = params.set('q', this.city());
this.http.get<User[]>('api/users', { params });

// 3. THE SAME KEY TWICE
new HttpParams().append('tag', 'rxjs').append('tag', 'http'); // ?tag=rxjs&tag=http
```

## Key points

- **Measured in the demo.** The mock server's `api/echo` sends back what it received:

  | Code                                                       | Sent                                |
  | ---------------------------------------------------------- | ----------------------------------- |
  | `{ params: { q: 'pune', page: 2 } }`                       | `api/echo?q=pune&page=2`            |
  | `new HttpParams().set('page', 2).set('limit', 3)`          | `api/echo?page=2&limit=3`           |
  | ❌ `params.set('page', 2)` without reassigning             | `api/echo`: **no params**           |
  | `.append('tag', 'rxjs').append('tag', 'http')`             | `?tag=rxjs&tag=http`                |
  | `{ params: { q: 'rock & roll' } }`                         | `?q=rock%20%26%20roll` (encoded)    |
  | `{ headers: { Authorization: 'Bearer abc123' } }`          | `{"Authorization":"Bearer abc123"}` |
  | ❌ `headers.set('X-Request-Id', '42')` without reassigning | `{}`: **no headers**                |

- **The immutability trap** is the classic bug: `params.set(...)` on its own line does nothing. Chain the calls, or write `params = params.set(...)`.
- **Encoding is automatic.** Never build `?q=${term}` by hand: a `&` in the user's text would start a new parameter.
- `set` replaces a key; `append` adds another value for the same key.
- **Auth headers belong in an [[interceptor|interceptor]]** (topic 24), not in every call.
- **`Content-Type`** is set for you: an object body goes as `application/json`. Header names are case-insensitive: `headers.get('authorization')` finds `Authorization`.

## Say it like this

"HttpParams builds the query string and HttpHeaders builds the headers. Both are immutable, so set and append return a new object. That's the classic bug: in my demo, calling params.set on its own line sent the URL with no params at all, and the same happened with headers. So I chain the calls or reassign. For simple cases I just pass a plain object. Angular encodes values for me: 'rock & roll' went out as rock%20%26%20roll."
