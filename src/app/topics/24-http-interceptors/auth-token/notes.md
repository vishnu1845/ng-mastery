## Definition

An **HTTP Interceptor** in Angular is middleware that sits between your application and the backend, intercepting every outgoing HTTP request and incoming response globally, so you can handle cross-cutting concerns like auth tokens, logging, and error handling in one place.

The most common one is the **auth [[interceptor|interceptor]]**: it adds `Authorization: Bearer <token>` to every request for your API, so no [[service|service]] has to remember it.

## Example

```ts
// auth-interceptor.ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthStore).token();

  // ONLY OUR API: never send the token to another site
  if (!token || !req.url.startsWith('/api/')) return next(req);

  // REQUESTS ARE IMMUTABLE: clone with the new header
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

// app.config.ts
provideHttpClient(withInterceptors([authInterceptor]));
```

## Key points

- **The shape:** a functional interceptor (`HttpInterceptorFn`) is a function of `(req, next)`. It can change the request, then **must return `next(req)`** to pass it on, and can `pipe()` [[operator|operators]] onto the response. `inject()` works inside it.
- **Measured in the demo**, after logging in. The mock server answers `api/me` with 401 unless the request has a valid Bearer token:

  | Request                                     | Result                                       |
  | ------------------------------------------- | -------------------------------------------- |
  | `api/me`, no interceptor                    | **401** Missing token                        |
  | `api/me`, `authInterceptor`                 | **200** `{"name":"vishnu"}`                  |
  | another site, `authInterceptor`             | 200, headers sent: `{}`: **no token leaked** |
  | ❌ `req.headers.set(...)`, then `next(req)` | **401** Missing token                        |

- **Requests are [[immutability|immutable]].** `req.headers.set()` returns a **new** `HttpHeaders` and changes nothing, so the last line sent no token. Use `req.clone({ setHeaders })`, `clone({ setParams })`, `clone({ url })` or `clone({ body })`.
- **Check the URL.** An interceptor sees **every** request, including calls to other sites. Sending your token to a third-party API leaks it.
- **Only [[http-client|`HttpClient`]] requests** go through interceptors. A manual `fetch()` or `XMLHttpRequest` skips them.
- **Register once**, in `provideHttpClient(withInterceptors([...]))`. The request still shows in the browser's Network tab, with the header the interceptor added.

## Say it like this

"An HTTP interceptor is middleware between my app and the backend: every request and response passes through it, so auth tokens, logging and errors are handled in one place. My auth interceptor reads the token and adds a Bearer header, but only for my own API, so the token never leaks to other sites. Requests are immutable, so I use req.clone with setHeaders. In my demo, calling req.headers.set without cloning sent no token, and the server answered 401."
