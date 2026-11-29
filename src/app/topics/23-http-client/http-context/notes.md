## Definition

**`HttpContext`** carries **extra information with one request**, for the [[interceptor|interceptors]] to read. It is never sent to the server. You create an **`HttpContextToken`** with a default value, set it on a request with `new HttpContext().set(TOKEN, value)`, and read it in an interceptor with `req.context.get(TOKEN)`.

## Example

```ts
// THE TOKEN: off unless a request turns it on
export const CACHE = new HttpContextToken<boolean>(() => false);

// THE INTERCEPTOR reads it
export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.context.get(CACHE)) return next(req); // no flag: do nothing
  const cached = cache.get(req.urlWithParams);
  return cached ? of(cached.clone()) : next(req).pipe(tap(/* store the response */));
};

// THE REQUEST sets it
this.http.get<User[]>('api/users', { context: new HttpContext().set(CACHE, true) });
```

## Key points

- **Measured in the demo:** 3 loads with `CACHE: true`, then 2 loads without a context:

  | Counter                 | Value                                             |
  | ----------------------- | ------------------------------------------------- |
  | Reached the server      | **3** (the first cached load + 2 without context) |
  | Answered from the cache | **2**                                             |

- **Reading tokens, measured:**

  | Code                                                  | Result                                                 |
  | ----------------------------------------------------- | ------------------------------------------------------ |
  | `new HttpContext().get(CACHE)`                        | `false`: the token's default                           |
  | `new HttpContext().set(CACHE, true).get(CACHE)`       | `true`                                                 |
  | another token with the same default, `get(SAME_NAME)` | `false`: tokens are matched by **object**, not by name |

- **Context vs headers:** a header goes to the server. Context stays in the browser, only for your own code. Use it for flags like "skip the auth token", "don't show the spinner", "cache this" or "retry 3 times".
- **Export the token** from one file and import it everywhere, because a second `new HttpContextToken(...)` is a different key.
- Interceptors get the full story in topic 24, including `SKIP_LOADER`-style tokens.

## Say it like this

"HttpContext carries extra information with one request, only for interceptors; it's never sent to the server. I create an HttpContextToken with a default value, set it on a request, and read it in the interceptor with req.context.get. In my demo a CACHE token let one interceptor cache only the requests that asked for it: three cached loads reached the server once. Tokens are matched by object, so I export one token and import it everywhere."
